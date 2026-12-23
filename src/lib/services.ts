import { Prisma, Segment, Stage } from "@prisma/client";
import { db } from "@/lib/db";
import { subscriptionAmount } from "@/lib/constants";
import { leadCreateSchema, leadUpdateSchema, interactionSchema, clientSchema, paymentSchema } from "@/lib/validation";
import { z } from "zod";

function leadDates<T extends { nextFollowupAt?: string | null }>(data: T) {
  return { ...data, nextFollowupAt: data.nextFollowupAt ? new Date(data.nextFollowupAt) : data.nextFollowupAt };
}
export async function listLeads(params: { signal?: string|null; segment?: string | null; stage?: string | null; search?: string | null; limit?: number; cursor?: string | null }) {
  const where: Prisma.LeadWhereInput = {};
  if(params.signal) where.signals={has:params.signal};
  if (params.segment && Object.values(Segment).includes(params.segment as Segment)) where.segment = params.segment as Segment;
  if (params.stage && Object.values(Stage).includes(params.stage as Stage)) where.stage = params.stage as Stage;
  if (params.search) {
    where.OR = ["businessName", "decisionMaker", "city", "whatsapp", "secondaryWhatsapp"].map(k => ({ [k]: { contains: params.search, mode: "insensitive" } }));
    const handle = params.search.trim().replace(/^@/, "");
    if (handle) where.OR.push({instagramUrl:{contains:handle.replace(/[\\%_]/g,"\\$&"),mode:"insensitive"}},{ instagramUsername: { contains: handle.replace(/[\\%_]/g, "\\$&"), mode: "insensitive" } });
  }
  return db.lead.findMany({ where, orderBy: [{ updatedAt: "desc" }, { id: "desc" }], take: Math.min(params.limit ?? 500, 501),
    ...(params.cursor ? { cursor: { id: params.cursor }, skip: 1 } : {}), include: { client: true, cadence:{select:{name:true}} } });
}
export async function createLead(input: unknown) {
  const data = leadCreateSchema.parse(input);
  return db.lead.create({ data: leadDates(data) as Prisma.LeadCreateInput });
}
export async function updateLead(id: string, input: unknown) {
  const data = leadUpdateSchema.parse(input);
  return db.lead.update({ where: { id }, data: leadDates(data) as Prisma.LeadUpdateInput });
}
export async function addInteraction(id: string, input: unknown) {
  const data = interactionSchema.parse(input);
  return db.$transaction(async tx => {
    const lead = await tx.lead.findUniqueOrThrow({ where: { id } });
    const interaction = await tx.interaction.create({ data: {
      leadId: id, type: data.type, occurredAt: data.occurredAt ? new Date(data.occurredAt) : new Date(),
      summary: data.summary, replyType: data.replyType, replyText: data.replyText, nextAction: data.nextAction
    } });
    await tx.lead.update({ where: { id }, data: {
      lastInteractionAt: interaction.occurredAt,
      ...(data.nextFollowupAt !== undefined ? { nextFollowupAt: data.nextFollowupAt ? new Date(data.nextFollowupAt) : null } : {}),
      ...(data.replyType === "HUMAN" && lead.stage === "CONTACTED" ? { stage: "REPLIED" as Stage } : {})
    } });
    return interaction;
  });
}
export async function createClient(input: unknown) {
  const data = clientSchema.parse(input);
  const lead = await db.lead.findUniqueOrThrow({ where: { id: data.leadId } });
  const amountCents = lead.segment === "BARBERSHOP" && data.billingType === "MONTHLY" ? subscriptionAmount(data.subscriptionMonth) : data.amountCents;
  return db.$transaction(async tx => {
    const client = await tx.client.create({ data: {
      leadId: data.leadId, service: data.service, amountCents, billingType: data.billingType,
      startedAt: new Date(data.startedAt), nextDueAt: data.nextDueAt ? new Date(data.nextDueAt) : null,
      subscriptionMonth: data.subscriptionMonth
    } });
    await tx.lead.update({ where: { id: data.leadId }, data: { stage: "WON" } });
    const project=data.createProject?await tx.project.create({data:{clientId:client.id,title:data.service}}):null
    const template=data.briefingId===null?null:data.briefingId?await tx.template.findFirstOrThrow({where:{id:data.briefingId,kind:"brief"}}):await tx.template.findFirst({where:{kind:"brief",category:lead.segment,controls:{isEmpty:true}}})
    if(template) await tx.brief.create({data:{clientId:client.id,leadId:lead.id,projectId:project?.id,intro:template.intro,controls:template.controls,title:template.title,questions:template.body}})
    return client;
  });
}
export async function addPayment(clientId: string, input: unknown) {
  const data = paymentSchema.parse(input);
  return db.$transaction(async tx => {
    const payment = await tx.payment.create({ data: {
      clientId, amountCents: data.amountCents, dueAt: new Date(data.dueAt),
      paidAt: data.paidAt ? new Date(data.paidAt) : data.status === "PAID" ? new Date() : null,
      status: data.status, notes: data.notes
    } });
    if (payment.status === "PAID") await advanceSubscription(tx, clientId, payment.dueAt);
    return payment;
  });
}
export async function updatePayment(id: string, input: unknown) {
  const data = paymentSchema.partial().parse(input);
  return db.$transaction(async tx => {
    const previous = await tx.payment.findUniqueOrThrow({ where: { id } });
    const payment = await tx.payment.update({ where: { id }, data: {
      ...data,
      ...(data.dueAt !== undefined ? { dueAt: new Date(data.dueAt) } : {}),
      ...(data.paidAt !== undefined ? { paidAt: data.paidAt ? new Date(data.paidAt) : null } : data.status === "PAID" ? { paidAt: new Date() } : {})
    } });
    if (previous.status !== "PAID" && payment.status === "PAID") await advanceSubscription(tx, payment.clientId, payment.dueAt);
    return payment;
  });
}
function nextMonth(date: Date) {
  const year = date.getUTCFullYear(), month = date.getUTCMonth() + 1;
  const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return new Date(Date.UTC(year, month, Math.min(date.getUTCDate(), lastDay), date.getUTCHours(), date.getUTCMinutes()));
}
async function advanceSubscription(tx: Prisma.TransactionClient, clientId: string, paidDueAt: Date) {
  const client = await tx.client.findUniqueOrThrow({ where: { id: clientId }, include: { lead: true } });
  if (client.billingType !== "MONTHLY" || (client.nextDueAt && paidDueAt < client.nextDueAt)) return;
  const month = client.subscriptionMonth + 1;
  await tx.client.update({ where: { id: clientId }, data: {
    subscriptionMonth: month,
    nextDueAt: nextMonth(client.nextDueAt ?? paidDueAt),
    amountCents: client.lead.segment === "BARBERSHOP" ? subscriptionAmount(month) : client.amountCents
  } });
}
export function saoPauloDayRange(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
  const start = new Date(`${parts}T00:00:00-03:00`);
  const end = new Date(start.getTime() + 86400000);
  return { start, end };
}
export async function getStats(segment?: string | null) {
  const leadWhere: Prisma.LeadWhereInput = segment && Object.values(Segment).includes(segment as Segment) ? { segment: segment as Segment } : {};
  const { start: today } = saoPauloDayRange();
  const monthStart = new Date(`${new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit" }).format(today)}-01T00:00:00-03:00`);
  const [stages, approachedLeads, interested, won, clients, payments, pending] = await Promise.all([
    db.lead.groupBy({ by: ["stage"], where: leadWhere, _count: true }),
    db.interaction.groupBy({ by: ["leadId"], where: { lead: leadWhere, occurredAt: { gte: monthStart }, type: "WHATSAPP" } }),
    db.lead.count({ where: { ...leadWhere, stage: "INTERESTED" } }),
    db.lead.count({ where: { ...leadWhere, stage: "WON" } }),
    db.client.findMany({ where: { lead: leadWhere, billingType: "MONTHLY" }, select: { amountCents: true } }),
    db.payment.aggregate({ where: { client: { lead: leadWhere }, status: "PAID", paidAt: { gte: monthStart } }, _sum: { amountCents: true } }),
    db.payment.findMany({ where: { client: { lead: leadWhere }, status: { in: ["PENDING", "OVERDUE"] } }, select: { amountCents: true, dueAt: true } })
  ]);
  const repliedLeads = approachedLeads.length ? await db.interaction.groupBy({ by: ["leadId"], where: {
    leadId: { in: approachedLeads.map(item => item.leadId) }, occurredAt: { gte: monthStart }, replyType: "HUMAN"
  } }) : [];
  const approached = approachedLeads.length, replied = repliedLeads.length;
  return {
    stages: Object.fromEntries(stages.map(s => [s.stage, s._count])), approached, replied,
    responseRate: approached ? Math.round(replied / approached * 100) : 0,
    interested, won, receivedCents: payments._sum.amountCents ?? 0,
    mrrCents: clients.reduce((sum, c) => sum + c.amountCents, 0),
    pendingCents: pending.filter(p => p.dueAt >= today).reduce((sum, p) => sum + p.amountCents, 0),
    overdueCents: pending.filter(p => p.dueAt < today).reduce((sum, p) => sum + p.amountCents, 0)
  };
}
export type LeadInput = z.infer<typeof leadCreateSchema>;

export async function deleteLead(id: string) {
  try {
    // The foreign key also protects against concurrent client creation.
    await db.lead.delete({ where: { id }, select: { id: true } });
    return 204;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2025") return 404;
      if (error.code === "P2003") return 409;
    }
    throw error;
  }
}

export const paymentQuery = z.object({
  status: z.enum(["PENDING", "PAID", "OVERDUE"]).optional(),
  due: z.enum(["today", "overdue", "upcoming"]).optional(),
  limit: z.coerce.number().int().min(1).max(500).default(100),
  cursor: z.string().min(1).optional()
});

export async function listPayments({ status, due, limit, cursor }: z.infer<typeof paymentQuery>, openOnly = false) {
  const { start, end } = saoPauloDayRange();
  const dueAt = due === "today" ? { gte: start, lt: end } :
    due === "overdue" ? { lt: start } : due === "upcoming" ? { gte: end } : undefined;
  const rows = await db.payment.findMany({
    where: { dueAt, status: openOnly ? { in: ["PENDING", "OVERDUE"] } :
      status ?? (due === "overdue" ? { not: "PAID" } : undefined) },
    orderBy: [{ dueAt: "asc" }, { id: "asc" }],
    take: limit + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    include: { client: { select: { id: true, service: true, lead: {
      select: { id: true, businessName: true, whatsapp: true, secondaryWhatsapp: true }
    } } } }
  });
  return { items: rows.slice(0, limit), nextCursor: rows.length > limit ? rows[limit - 1].id : null };
}
