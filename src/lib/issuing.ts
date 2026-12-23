import { db } from "./db";
import { checkFields, sections, display, type Section } from "./commercial";
import { shortDate } from "./constants";
import { token } from "./forms";
import { z } from "zod";

export const structuredContract = "contract-21",
  structuredProposal = "proposal-page";
export async function generate(contract: boolean, input: unknown) {
  const data = z.object({ leadId: z.string().min(1), fields: z.unknown() }).parse(input);
  const v = checkFields(contract, data.fields);
  const lead = await db.lead.findUniqueOrThrow({
    where: { id: data.leadId },
    select: { client: { select: { id: true } } },
  });
  const clauses = contract ? (await db.template.findUniqueOrThrow({ where: { id: "terms-21" } })).body : [];
  const createdAt = new Date();
  const blocks = sections(contract, v, clauses, shortDate(createdAt));
  return db.document.create({
    data: {
      leadId: data.leadId,
      clientId: contract ? lead.client?.id : null,
      title: contract ? "Prestação de serviços · " + v.serviceType : v.project,
      templateId: contract ? structuredContract : structuredProposal,
      customer: v.customer,
      service: contract ? v.serviceType : v.project,
      amountCents: +v.amountCents,
      deadline: v.deadline,
      conditions: v.payment,
      validity: contract ? "" : display(v, "validity"),
      description: v.included,
      body: blocks.map((s) => s.title + "\n" + s.text).join("\n\n"),
      details: { sections: blocks, fields: v },
      createdAt,
    },
  });
}
export async function publish(id: string, enabled: boolean) {
  return db.document.update({
    where: { id, templateId: structuredProposal },
    data: { publicToken: enabled ? token() : null },
  });
}
export async function changeTerms(input: unknown) {
  const body = z
    .array(
      z
        .string()
        .trim()
        .min(1)
        .max(6000)
        .transform((s) => (s.includes("\n") ? s : "Condições\n" + s)),
    )
    .length(21)
    .parse(input);
  return db.template.update({ where: { id: "terms-21" }, data: { body } });
}
export function savedSections(details: unknown): Section[] {
  return z.object({ sections: z.array(z.object({ title: z.string(), text: z.string() })) }).parse(details)
    .sections;
}
