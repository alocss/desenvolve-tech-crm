import { z } from "zod";
import { db } from "./db";
import { saoPauloDayRange } from "./services";
const title = z.string().trim().min(1).max(160);
const steps = z
  .array(z.object({ day: z.number().int().min(1).max(3650), title, text: z.string().max(5000).nullish() }))
  .min(1)
  .max(100)
  .refine(
    (rows) => rows.every((r, i) => !i || r.day > rows[i - 1].day),
    "Use dias crescentes e sem repetição",
  );
export const ordered = { orderBy: { day: "asc" as const } };
export function sequences() {
  return db.cadence.findMany({
    include: { steps: ordered, _count: { select: { leads: true } } },
    orderBy: { name: "asc" },
  });
}
export function queue() {
  return db.lead.findMany({
    where: { cadenceId: { not: null }, cadenceNextAt: { lt: saoPauloDayRange().end } },
    include: { cadence: { include: { steps: ordered } } },
    orderBy: { cadenceNextAt: "asc" },
  });
}
export class Conflict extends Error {}
export async function saveSequence(input: unknown, id?: string) {
  if (!id) {
    const v = z.object({ name: title, steps }).parse(input);
    return db.cadence.create({
      data: { name: v.name, steps: { create: v.steps } },
      include: { steps: ordered },
    });
  }
  const v = z.object({ name: title.optional(), steps: steps.optional() }).parse(input);
  return db.$transaction(
    async (tx) => {
      const active = await tx.lead.findMany({ where: { cadenceId: id }, select: { cadenceStep: true } });
      if (v.steps && active.some((l) => !v.steps!.some((s) => s.day === l.cadenceStep)))
        throw new Conflict(
          "Há leads em um dos dias removidos. Mantenha esse dia ou retire os leads da sequência.",
        );
      return tx.cadence.update({
        where: { id },
        data: { name: v.name, steps: v.steps ? { deleteMany: {}, create: v.steps } : undefined },
        include: { steps: ordered },
      });
    },
    { isolationLevel: "Serializable" },
  );
}
export function touch(id: string, input: unknown) {
  const v = z
    .discriminatedUnion("action", [
      z.object({ action: z.literal("start"), cadenceId: title }),
      z.object({
        action: z.enum(["done", "skip", "remove"]),
        step: z.number().int().optional(),
        cadenceId: title.optional(),
      }),
    ])
    .parse(input);
  return db.$transaction(
    async (tx) => {
      const l = await tx.lead.findUniqueOrThrow({ where: { id } });
      const start = v.action === "start";
      const cadenceId = start ? v.cadenceId : l.cadenceId;
      if (
        !cadenceId ||
        (!start &&
          ((v.step !== undefined && v.step !== l.cadenceStep) || (v.cadenceId && cadenceId !== v.cadenceId)))
      )
        throw new Conflict("Atualize a fila.");
      const day = start ? 0 : l.cadenceStep!;
      const next =
        v.action === "remove"
          ? null
          : await tx.cadenceStep.findFirst({ where: { cadenceId, day: { gt: day } }, ...ordered });
      if (start && !next) throw new Conflict("Sequência indisponível.");
      const base = start ? saoPauloDayRange().start : l.cadenceNextAt!;
      const cadenceNextAt = next ? new Date(base.getTime() + (next.day - (day || 1)) * 86400000) : null;
      return tx.lead.update({
        where: { id, updatedAt: l.updatedAt },
        data: { cadenceId: next ? cadenceId : null, cadenceStep: next?.day ?? null, cadenceNextAt },
      });
    },
    { isolationLevel: "Serializable" },
  );
}
