import { money, shortDate } from "./constants";
import { z } from "zod";
export const services = ["Site institucional", "Landing page", "Loja virtual", "Outros serviços"];
export const contractGroups = {
  Serviço: {
    serviceType: "Tipo de serviço",
    scope: "O que será feito",
    included: "O que está incluído",
    excluded: "O que não está incluído",
  },
  Cliente: {
    customer: "Nome do cliente",
    taxId: "CPF/CNPJ do cliente",
    address: "Endereço do cliente",
    email: "E-mail do cliente",
    phone: "Telefone do cliente",
  },
  Contratado: {
    provider: "Nome do contratado",
    providerTax: "CPF/CNPJ do contratado",
    registration: "Inscrição municipal",
    providerAddress: "Endereço do contratado",
    providerEmail: "E-mail do contratado",
  },
  "Valores e prazos": {
    amountCents: "Valor total (R$)",
    depositCents: "Entrada (R$)",
    payment: "Forma de pagamento",
    deadline: "Prazo de entrega",
    approvalDays: "Dias para resposta ou aprovação",
    warrantyDays: "Garantia em dias",
  },
  Fechamento: {
    license: "Licença de uso",
    revisions: "Rodadas de revisão incluídas",
    portfolio: "Autorização de portfólio",
    penalty: "Multa de rescisão",
    forum: "Cidade do foro",
    signCity: "Cidade de assinatura",
    signDate: "Data de assinatura",
  },
};
export const proposalGroups = {
  Cliente: { customer: "Nome do cliente", company: "Empresa", segment: "Segmento" },
  Projeto: {
    project: "Projeto",
    promise: "Promessa da capa",
    validity: "Validade",
    pain: "O que entendi da conversa",
    included: "O que entra no projeto",
    excluded: "O que não está incluído",
  },
  Números: {
    amountCents: "Valor total (R$)",
    depositCents: "Entrada (R$)",
    installments: "Parcelas do saldo",
    deadline: "Prazo",
    payment: "Formas de pagamento",
  },
  "Trabalhos e contato": {
    proof: "Trabalhos ou imagens · um link HTTPS por linha",
    about: "Quem vai fazer e como trabalhamos",
    whatsapp: "Seu WhatsApp com DDD",
  },
};
export const counters = ["approvalDays", "warrantyDays", "revisions", "installments"];
export const dates = ["validity", "signDate"];
export const isNumeric = (k: string) => k.endsWith("Cents") || counters.includes(k);
export function fieldKeys(contract: boolean) {
  return Object.values(contract ? contractGroups : proposalGroups).flatMap((group) => Object.keys(group));
}
export type Fields = Record<string, string>;
export type Section = { title: string; text: string };
export function checkFields(contract: boolean, input: unknown) {
  const data = z.record(z.union([z.string(), z.number()])).parse(input);
  const values: Fields = {};
  for (const k of fieldKeys(contract)) {
    const v = z
      .string()
      .trim()
      .min(1)
      .max(5000)
      .parse(String(data[k] ?? ""));
    if (isNumeric(k))
      z.coerce
        .number()
        .int()
        .min(k === "installments" ? 1 : 0)
        .max(2147483647)
        .parse(v);
    if (dates.includes(k)) z.string().date().parse(v);
    if (k === "email" || k === "providerEmail") z.string().email().parse(v);
    if (k === "proof")
      for (const line of v.split(/\r?\n/))
        z.string()
          .url()
          .regex(/^https:\/\//i)
          .parse(line.trim());
    if (k === "whatsapp")
      z.string()
        .regex(/^\d{10,15}$/)
        .parse(v.replace(/\D/g, ""));
    values[k] = v;
  }
  if (+values.depositCents > +values.amountCents)
    throw new z.ZodError([{ path: ["depositCents"], code: "custom", message: "Entrada maior que o total" }]);
  return values;
}
export function display(values: Fields, key: string) {
  const v = values[key];
  if (!v) return "…";
  if (key.endsWith("Cents")) return money(Number(v));
  if (dates.includes(key)) return shortDate(v + "T12:00:00-03:00");
  return v;
}
export function contactNumber(v: string) {
  const digits = v.replace(/\D/g, "");
  return (digits.length <= 11 ? "55" : "") + digits;
}
export function sections(contract: boolean, v: Fields, clauses: string[], date: string): Section[] {
  const f = (k: string) => display(v, k);
  if (contract)
    return [
      {
        title: "Partes",
        text: [
          "Cliente · " + [f("customer"), f("taxId"), f("address"), f("email"), f("phone")].join(" · "),
          "Contratado · " +
            [
              f("provider"),
              f("providerTax"),
              "IM " + f("registration"),
              f("providerAddress"),
              f("providerEmail"),
            ].join(" · "),
        ].join("\n\n"),
      },
      ...clauses.map((clause, i) => {
        const [title, ...body] = clause.split("\n");
        return {
          title: i + 1 + ". " + title.replace(/{{\s*(\w+)\s*}}/g, (_, key) => f(key)),
          text: body.join("\n").replace(/{{\s*(\w+)\s*}}/g, (_, key) => f(key)),
        };
      }),
    ];
  return [
    { title: f("project"), text: f("promise") + "\nProposta válida até " + f("validity") },
    { title: "Preparada para " + f("company"), text: [f("customer"), f("segment"), date].join(" · ") },
    { title: "O que entendi da conversa", text: f("pain") },
    {
      title: "Números do projeto",
      text:
        "4 etapas · " +
        f("included").split("\n").filter(Boolean).length +
        (f("included").split("\n").filter(Boolean).length === 1
          ? " item de entrega · Prazo de "
          : " itens de entrega · Prazo de ") +
        f("deadline"),
    },
    { title: "O que será entregue", text: f("included") },
    {
      title: "Como vai funcionar",
      text: "Semana 1 · Levantamento de objetivos e materiais\nSemana 2 · Layout e aprovação visual\nSemanas 3 e 4 · Construção e revisões\nEntrega · Testes, publicação e orientação de uso",
    },
    { title: "Trabalhos realizados", text: f("proof") },
    { title: "Quem vai fazer e como trabalhamos", text: f("about") },
    {
      title: "Investimento",
      text:
        "Total de " +
        f("amountCents") +
        "\nEntrada de " +
        f("depositCents") +
        " e saldo em " +
        f("installments") +
        " parcela(s).\n" +
        f("payment") +
        "\nA entrada reserva a agenda. O prazo começa após a confirmação da entrada e o recebimento dos materiais.",
    },
    {
      title: "Domínio e hospedagem",
      text: "O registro do domínio e a contratação da hospedagem ficam por conta do cliente.",
    },
    { title: "O que não está incluído", text: f("excluded") },
    {
      title: "Próximos passos",
      text:
        "1. Confirme o escopo pelo WhatsApp.\n2. Assine o contrato e confirme a entrada.\n3. Envie os materiais para iniciarmos.\nhttps://wa.me/" +
        contactNumber(v.whatsapp || ""),
    },
  ];
}
