"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { randomBytes, createHash } from "crypto";
import { db } from "@/lib/db";
import { checkPassword, clearSession, createSession, hasSession } from "@/lib/auth";
import {
  deleteLead,
  addInteraction,
  addPayment,
  createClient,
  createLead,
  updateLead,
  updatePayment,
} from "@/lib/services";
import { Stage } from "@prisma/client";
import { leadCreateSchema } from "@/lib/validation";
import { segmentLabels } from "@/lib/constants";

async function guard() {
  if (!(await hasSession())) redirect("/login");
}
function value(form: FormData, name: string) {
  const v = form.get(name);
  return typeof v === "string" ? v.trim() : "";
}
function maybe(form: FormData, name: string) {
  return value(form, name) || null;
}
function iso(form: FormData, name: string) {
  const v = value(form, name);
  return v ? new Date(`${v}${v.length === 10 ? "T00:00:00" : ":00"}-03:00`).toISOString() : null;
}
function cents(form: FormData, name: string) {
  return Math.round(Number(value(form, name).replace(",", ".")) * 100);
}

export async function loginAction(form: FormData) {
  const principal = await checkPassword(value(form, "email"), value(form, "password")).catch(() => {
    redirect("/login?error=unavailable");
  });
  if (!principal) redirect("/login?error=1");
  await createSession(principal);
  redirect("/");
}
export async function logoutAction() {
  await clearSession();
  redirect("/login");
}
export async function createLeadAction(form: FormData) {
  await guard();
  const lead = await createLead({
    signals: form
      .getAll("signals")
      .map((s) => String(s).trim())
      .filter(Boolean),
    businessName: value(form, "businessName"),
    decisionMaker: maybe(form, "decisionMaker"),
    segment: value(form, "segment"),
    category: maybe(form, "category"),
    city: maybe(form, "city"),
    neighborhood: maybe(form, "neighborhood"),
    instagramUsername: maybe(form, "instagramUsername"),
    instagramUrl: maybe(form, "instagramUrl"),
    followerCount: value(form, "followerCount") ? Number(value(form, "followerCount")) : null,
    secondaryWhatsapp: maybe(form, "secondaryWhatsapp"),
    demoUrl: maybe(form, "demoUrl"),
    whatsapp: maybe(form, "whatsapp"),
    phone: maybe(form, "phone"),
    currentWebsite: maybe(form, "currentWebsite"),
    currentTool: maybe(form, "currentTool"),
    hook: maybe(form, "hook"),
    offer: maybe(form, "offer"),
    notes: maybe(form, "notes"),
    nextFollowupAt: iso(form, "nextFollowupAt"),
  });
  revalidatePath("/");
  redirect(`/leads/${lead.id}`);
}
export async function updateLeadAction(id: string, form: FormData) {
  await guard();
  await updateLead(id, {
    signals: form
      .getAll("signals")
      .map((s) => String(s).trim())
      .filter(Boolean),
    businessName: value(form, "businessName"),
    decisionMaker: maybe(form, "decisionMaker"),
    segment: value(form, "segment"),
    category: maybe(form, "category"),
    city: maybe(form, "city"),
    neighborhood: maybe(form, "neighborhood"),
    instagramUsername: maybe(form, "instagramUsername"),
    instagramUrl: maybe(form, "instagramUrl"),
    followerCount: value(form, "followerCount") ? Number(value(form, "followerCount")) : null,
    secondaryWhatsapp: maybe(form, "secondaryWhatsapp"),
    demoUrl: maybe(form, "demoUrl"),
    whatsapp: maybe(form, "whatsapp"),
    phone: maybe(form, "phone"),
    currentWebsite: maybe(form, "currentWebsite"),
    currentTool: maybe(form, "currentTool"),
    hook: maybe(form, "hook"),
    offer: maybe(form, "offer"),
    notes: maybe(form, "notes"),
    stage: value(form, "stage"),
    nextFollowupAt: iso(form, "nextFollowupAt"),
  });
  revalidatePath(`/leads/${id}`);
  revalidatePath("/");
}
export async function moveLeadAction(id: string, stage: Stage) {
  await guard();
  await updateLead(id, { stage });
  revalidatePath("/");
  revalidatePath(`/leads/${id}`);
}
export async function interactionAction(id: string, form: FormData) {
  await guard();
  await addInteraction(id, {
    type: value(form, "type"),
    occurredAt: iso(form, "occurredAt") ?? undefined,
    summary: value(form, "summary"),
    replyType: value(form, "replyType"),
    replyText: maybe(form, "replyText"),
    nextAction: maybe(form, "nextAction"),
    nextFollowupAt: iso(form, "nextFollowupAt") ?? undefined,
  });
  revalidatePath(`/leads/${id}`);
  revalidatePath("/");
}
export async function followupAction(id: string, form: FormData) {
  await guard();
  await updateLead(id, { nextFollowupAt: iso(form, "nextFollowupAt"), stage: value(form, "stage") });
  revalidatePath("/followups");
  revalidatePath(`/leads/${id}`);
}
export async function clientAction(form: FormData) {
  await guard();
  await createClient({
    createProject: form.has("createProject"),
    briefingId: maybe(form, "briefingId"),
    leadId: value(form, "leadId"),
    service: value(form, "service"),
    amountCents: cents(form, "amount"),
    billingType: value(form, "billingType"),
    startedAt: iso(form, "startedAt"),
    nextDueAt: iso(form, "nextDueAt"),
    subscriptionMonth: Number(value(form, "subscriptionMonth") || 1),
  });
  revalidatePath("/clients");
  revalidatePath("/");
  redirect("/clients");
}
export async function paymentAction(clientId: string, form: FormData) {
  await guard();
  await addPayment(clientId, {
    amountCents: cents(form, "amount"),
    dueAt: iso(form, "dueAt"),
    status: value(form, "status"),
    paidAt: value(form, "status") === "PAID" ? new Date().toISOString() : null,
    notes: maybe(form, "notes"),
  });
  revalidatePath("/clients");
}
export async function markPaidAction(id: string) {
  await guard();
  await updatePayment(id, { status: "PAID", paidAt: new Date().toISOString() });
  revalidatePath("/clients");
  revalidatePath("/");
}
export async function generateApiKeyAction(_previous: string | null, form: FormData): Promise<string> {
  await guard();
  const raw = `dt_${randomBytes(32).toString("hex")}`;
  const hash = createHash("sha256").update(raw).digest("hex");
  await db.apiKey.create({
    data: { label: value(form, "label") || "Integração", prefix: raw.slice(0, 11), hash },
  });
  revalidatePath("/settings");
  return raw;
}
export async function revokeApiKeyAction(id: string) {
  await guard();
  await db.apiKey.update({ where: { id }, data: { revokedAt: new Date() } });
  revalidatePath("/settings");
}
export async function importRows(rows: Record<string, string>[]) {
  await guard();
  if (!rows.length || rows.length > 5000) throw Error("Limite de linhas");
  const clean = (s?: string | null) => s?.trim().toLowerCase().replace(/\s+/g, " ") || "";
  const phone = (s?: string | null) =>
    clean(s)
      .replace(/\D/g, "")
      .replace(/^55(?=\d{10,11}$)/, "");
  const handle = (s?: string | null) =>
    clean(s)
      .replace(/^(?:https?:\/\/)?(?:www\.)?instagram\.com\//, "")
      .replace(/^'?@/, "")
      .split(/[/?#]/)[0];
  const result = await db.$transaction(
    async (tx) => {
      const existing = await tx.lead.findMany({
        select: {
          businessName: true,
          whatsapp: true,
          secondaryWhatsapp: true,
          instagramUsername: true,
          instagramUrl: true,
        },
      });
      const numbers = new Set<string>(),
        names = new Set<string>();
      const pair = (name: string, ig: string) => (ig ? JSON.stringify([clean(name), ig]) : "");
      for (const l of existing) {
        for (const n of [l.whatsapp, l.secondaryWhatsapp]) if (phone(n)) numbers.add(phone(n));
        for (const i of [l.instagramUsername, l.instagramUrl])
          if (handle(i)) names.add(pair(l.businessName, handle(i)));
      }
      const batch = [];
      let duplicates = 0,
        invalid = 0;
      for (const r of rows) {
        const segment =
          Object.entries(segmentLabels).find(([k, v]) =>
            [clean(k), clean(v)].includes(clean(r.segment)),
          )?.[0] ?? (clean(r.segment) ? "INVALID" : "OTHER");
        const parsed = leadCreateSchema.safeParse({
          ...r,
          segment,
          signals: undefined,
          stage: r.stage || "NEW",
          instagramUsername: handle(r.instagramUsername) || null,
          followerCount: r.followerCount ? Number(r.followerCount) : null,
          nextFollowupAt: r.nextFollowupAt || null,
        });
        if (!parsed.success) {
          invalid++;
          continue;
        }
        const l = parsed.data,
          nums = [phone(l.whatsapp), phone(l.secondaryWhatsapp)].filter(Boolean),
          key = pair(l.businessName, handle(l.instagramUsername || l.instagramUrl));
        if (nums.some((n) => numbers.has(n)) || names.has(key)) {
          duplicates++;
          continue;
        }
        nums.forEach((n) => numbers.add(n));
        if (key) names.add(key);
        batch.push(l);
      }
      if (batch.length) await tx.lead.createMany({ data: batch });
      return (
        "Importados " +
        batch.length +
        " · Ignorados " +
        (invalid + duplicates) +
        " (" +
        duplicates +
        " duplicados, " +
        invalid +
        " inválidos)"
      );
    },
    { isolationLevel: "Serializable", timeout: 30000 },
  );
  revalidatePath("/");
  return result;
}

export async function deleteLeadAction(id: string) {
  await guard();
  const status = await deleteLead(id);
  revalidatePath("/");
  revalidatePath("/followups");
  if (status === 409) redirect("/leads/" + id);
  redirect("/");
}
