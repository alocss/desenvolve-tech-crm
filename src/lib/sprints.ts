import { db } from "./db";
import { z } from "zod";
import { niches, plan, dayDate, phase, today, type Plan } from "./plan";
import { leadCreateSchema } from "./validation";
import { Conflict } from "./cadence";
const text = z.string().trim().min(1).max(2000);
const names = z.array(text.max(80)).length(8);
const content = z.object({
  description: text,
  why: text,
  lesson: text,
  url: z.union([
    z.literal(""),
    z
      .string()
      .url()
      .regex(/^https?:\/\//i),
  ]),
  support: text,
  message: text,
  topic: text.max(90),
  tasks: z.array(text),
  stories: z.array(z.object({ text: text.max(360), film: text })).length(3),
});
const create = z.object({
  start: z
    .string()
    .date()
    .refine((s) => s < "9999-12-01"),
  niches: names.default(niches),
});
export async function createRound(input: unknown) {
  const data = create.parse(input);
  return db.sprint.create({
    data: {
      ...data,
      days: { create: Array.from({ length: 31 }, (_, i) => ({ number: i + 1, plan: plan(i + 1) })) },
    },
  });
}
export async function editRound(id: string, input: unknown) {
  const data = z.object({ niches: names.optional(), archived: z.literal(true).optional() }).parse(input);
  return db.sprint.update({ where: { id, archived: false }, data });
}
export async function progress(id: string) {
  const round = await db.sprint.findUniqueOrThrow({
    where: { id },
    include: {
      days: {
        orderBy: { number: "asc" },
        select: { number: true, checked: true, completedAt: true, count: true, enrolled: true },
      },
    },
  });
  const days = round.days.map((d) => {
    const date = dayDate(round.start, d.number);
    return { ...d, date, locked: false, total: plan(d.number).tasks.length };
  });
  return {
    ...round,
    days,
    completed: days.filter((d) => d.completedAt).length,
    tasksDone: days.reduce((a, b) => a + b.checked.length, 0),
    tasksTotal: days.reduce((a, b) => a + b.total, 0),
  };
}
export async function getDay(id: string, n: number) {
  const day = await db.sprintDay.findUniqueOrThrow({
    where: { sprintId_number: { sprintId: id, number: n } },
    include: {
      sprint: true,
      links: {
        select: {
          lead: {
            select: {
              id: true,
              businessName: true,
              decisionMaker: true,
              city: true,
              offer: true,
              cadenceId: true,
            },
          },
        },
      },
    },
  });
  return { ...day, date: dayDate(day.sprint.start, n), plan: content.parse(day.plan) };
}
const action = z.discriminatedUnion("action", [
  z.object({ action: z.literal("task"), index: z.number().int().nonnegative(), done: z.boolean() }),
  z.object({ action: z.literal("edit"), plan: content.partial() }),
  z.object({ action: z.literal("link"), leadId: text }),
  z.object({ action: z.literal("unlink"), leadId: text }),
  z.object({ action: z.literal("createLead"), lead: leadCreateSchema }),
  z.object({
    action: z.literal("finish"),
    notes: z.string().max(10000).default(""),
    count: z.number().int().nonnegative().max(100000).optional(),
    applyCadence: z.boolean().default(false),
  }),
]);
export async function changeDay(id: string, n: number, input: unknown) {
  const op = action.parse(input);
  return db.$transaction(
    async (tx) => {
      const day = await tx.sprintDay.findUniqueOrThrow({
        where: { sprintId_number: { sprintId: id, number: n } },
        include: { sprint: true, links: true },
      });
      if (day.sprint.archived) throw new Conflict("Rodada arquivada.");
      const dayId = day.id,
        where = { id: dayId },
        current = content.parse(day.plan);
      if (op.action === "task") {
        if (op.index >= current.tasks.length) throw new Conflict("Atividade inválida.");
        const checked = new Set(day.checked);
        if (op.done) checked.add(op.index);
        else checked.delete(op.index);
        return tx.sprintDay.update({ where, data: { checked: Array.from(checked) } });
      }
      if (op.action === "edit") {
        const next: Plan = { ...current, ...op.plan };
        if (next.tasks.length !== current.tasks.length) throw new Conflict("Mantenha o número de tarefas.");
        return tx.sprintDay.update({ where, data: { plan: next } });
      }
      if (op.action === "unlink")
        return tx.sprintLead.delete({ where: { dayId_leadId: { dayId, leadId: op.leadId } } });
      if (op.action === "link" || op.action === "createLead") {
        const leadId = op.action === "link" ? op.leadId : (await tx.lead.create({ data: op.lead })).id;
        return tx.sprintLead.upsert({
          where: { dayId_leadId: { dayId, leadId } },
          create: { dayId, leadId },
          update: {},
        });
      }
      if (day.completedAt) throw new Conflict("Dia já finalizado.");
      if (phase(n) === 3 && (op.count ?? day.links.length) > 15)
        throw new Conflict("O máximo é 15 abordagens.");
      let enrolled = 0;
      if (op.applyCadence && phase(n) === 3) {
        const step = await tx.cadenceStep.findFirst({
          where: { cadenceId: "warm" },
          orderBy: { day: "asc" },
        });
        if (!step) throw new Conflict("Cadência padrão indisponível. Desmarque a opção para finalizar.");
        enrolled = (
          await tx.lead.updateMany({
            where: { id: { in: day.links.map((l) => l.leadId) }, cadenceId: null },
            data: {
              cadenceId: "warm",
              cadenceStep: step.day,
              cadenceNextAt: new Date(dayDate(today(), step.day) + "T00:00:00-03:00"),
            },
          })
        ).count;
      }
      return tx.sprintDay.update({
        where,
        data: { notes: op.notes, count: op.count ?? day.links.length, enrolled, completedAt: new Date() },
      });
    },
    { isolationLevel: "Serializable" },
  );
}
