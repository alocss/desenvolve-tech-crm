import { randomBytes } from "crypto";
import { db } from "./db";
import { z } from "zod";
import { Conflict } from "./cadence";
export const token = () => randomBytes(32).toString("hex");
const nonempty = z.string().trim().min(1);
export async function createBrief(input: unknown) {
  const v = z
    .object({
      clientId: nonempty.optional(),
      leadId: nonempty.optional(),
      projectId: nonempty.optional(),
      templateId: nonempty.optional(),
      title: nonempty.optional(),
      questions: z.array(nonempty).min(1).optional(),
      answers: z.array(z.string()).optional(),
      share: z.boolean().optional(),
    })
    .strict()
    .parse(input);
  const project = v.projectId ? await db.project.findUniqueOrThrow({ where: { id: v.projectId } }) : null;
  const clientId = v.clientId ?? project?.clientId;
  const lead = await db.lead.findFirstOrThrow({
    where: {
      id: nonempty.parse(
        v.leadId ??
          (clientId ? (await db.client.findUniqueOrThrow({ where: { id: clientId } })).leadId : undefined),
      ),
    },
    include: { client: true },
  });
  if ((clientId && lead.client?.id !== clientId) || (project && project.clientId !== lead.client?.id))
    throw new Conflict("O projeto precisa pertencer ao mesmo cliente.");
  const model = v.templateId
    ? await db.template.findUniqueOrThrow({ where: { id: v.templateId, kind: "brief" } })
    : null;
  const questions = model?.body ?? z.array(nonempty).min(1).parse(v.questions);
  if (v.answers && v.answers.length > questions.length)
    throw new Conflict("Há mais respostas que perguntas.");
  return db.brief.create({
    data: {
      title: model?.title ?? nonempty.parse(v.title),
      questions,
      intro: model?.intro,
      controls: model?.controls,
      clientId: lead.client?.id,
      leadId: lead.id,
      projectId: v.projectId,
      answers: v.answers,
      publicToken: v.share ? token() : null,
    },
  });
}
export function shareBrief(id: string, enabled: boolean) {
  return db.brief.update({
    where: { id, submittedAt: null },
    data: { publicToken: enabled ? token() : null },
  });
}
export function validateAnswers(controls: string[], answers: string[][]) {
  return answers.map((raw, i) => {
    const [type, ...choices] = (controls[i] || "long").split("|");
    const a = z
      .array(nonempty.max(6000))
      .min(1)
      .max(type === "many" ? choices.length : 1)
      .parse(raw);
    if (choices.length && a.some((t) => !choices.includes(t))) throw new Conflict("Resposta inválida");
    if (type === "email") z.string().email().parse(a[0]);
    if (type === "url")
      z.string()
        .url()
        .regex(/^https?:\/\//i)
        .parse(a[0]);
    return Array.from(new Set(a)).join(", ");
  });
}
export async function updateModel(id: string, input: unknown) {
  const v = z
    .object({
      title: nonempty.optional(),
      intro: z.string().optional(),
      questions: z.array(nonempty).min(1).optional(),
      controls: z.array(nonempty).optional(),
    })
    .strict()
    .parse(input);
  const model = await db.template.findUniqueOrThrow({ where: { id, kind: "brief" } });
  const controls = v.controls ?? model.controls;
  const body = v.questions ?? model.body;
  if (controls.length && controls.length !== body.length) throw new Conflict("Confira perguntas e tipos.");
  for (const c of controls)
    if (!/^(text|long|tel|url|email|(one|many)(\|[^|]+)+)$/.test(c))
      throw new Conflict("Tipo de campo inválido.");
  return db.template.update({
    where: { id, kind: "brief" },
    data: { body, controls, intro: v.intro, title: v.title },
  });
}
export async function updatePrompt(id: string, input: unknown) {
  const v = z
    .object({
      prompt: z.string().max(50000).optional(),
      title: nonempty.optional(),
      niche: nonempty.optional(),
      category: z.enum(["Post de feed", "Banner"]).optional(),
    })
    .strict()
    .parse(input);
  return db.template.update({
    where: { id, kind: "prompt" },
    data: {
      niche: v.niche,
      title: v.title,
      category: v.category,
      body: v.prompt === undefined ? undefined : [v.prompt],
    },
  });
}
