import { z } from "zod";
import { db } from "./db";
import { documentText } from "./document-text";

const text = z.string().trim().min(1);
export const documentInput = z
  .object({
    leadId: text,
    templateId: text,
    service: text.optional(),
    customer: text.optional(),
    amountCents: z.number().int().min(0).max(2147483647).optional(),
    description: text,
    conditions: text,
    deadline: text.optional(),
    clauses: text.optional(),
    validity: z.string().date().optional(),
  })
  .strict();
export async function issueDocument(input: unknown) {
  const data = documentInput.parse(input);
  const [template, lead] = await Promise.all([
    db.template.findUniqueOrThrow({ where: { id: data.templateId, kind: "doc" } }),
    db.lead.findUniqueOrThrow({ where: { id: data.leadId }, include: { client: true } }),
  ]);
  const contract = template.category === "contract";
  const clientId = contract ? text.parse(lead.client?.id) : null;
  const fields = {
    ...data,
    customer: data.customer ?? lead.businessName,
    service: text.parse(data.service ?? lead.client?.service ?? lead.offer),
    amountCents: z
      .number()
      .int()
      .nonnegative()
      .parse(data.amountCents ?? lead.client?.amountCents),
    deadline: contract ? text.parse(data.deadline) : undefined,
    validity: contract ? undefined : text.parse(data.validity),
    clauses: data.clauses ?? template.body[0],
  };
  const { validity, body } = documentText(template.body[0], lead, fields);
  return db.document.create({ data: { ...fields, validity, body, clientId, title: template.title } });
}
