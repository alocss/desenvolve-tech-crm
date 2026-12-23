export const categories = ["Abertura", "Follow-up", "Objeções", "Fechamento"];
export type Contact = {
  businessName: string;
  decisionMaker: string | null;
  city: string | null;
  offer?: string | null;
  client?: { service: string } | null;
};
export function fill(text: string, l: Contact, extra: Record<string, string> = {}) {
  const values: Record<string, string> = {
    nome: l.decisionMaker || l.businessName,
    negocio: l.businessName,
    cidade: l.city || "",
    servico: l.client?.service || l.offer || "",
    ...extra,
  };
  return text.replace(/{{\s*(\w+)\s*}}/g, (token, k) => (Object.hasOwn(values, k) ? values[k] : token));
}
