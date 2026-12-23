import { money, shortDate } from "./constants";
import { fill, type Contact } from "./personalize";

export const contracts = ["service", "maintenance", "closed-package", "partnership", "acceptance"];
export type DocumentFields = {
  customer: string;
  service: string;
  description: string;
  conditions: string;
  amountCents: number;
  deadline?: string;
  validity?: string;
  clauses?: string;
};
export function documentText(source: string, lead: Contact, fields: DocumentFields) {
  const validity = fields.validity ? shortDate(fields.validity + "T12:00:00-03:00") : "";
  const body = fill(fields.clauses ?? source, lead, {
    cliente: fields.customer,
    servico: fields.service,
    descricao: fields.description,
    condicoes: fields.conditions,
    valor: money(fields.amountCents),
    prazo: fields.deadline ?? "",
    validade: validity,
  });
  return { body, validity };
}
