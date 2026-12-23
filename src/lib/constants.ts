import { Segment, Stage, InteractionType, ReplyType, BillingType, PaymentStatus } from "@prisma/client";

export const stageLabels: Record<Stage, string> = {
  NEW: "Novo", QUALIFIED: "Qualificado", CONTACTED: "Abordagem enviada",
  REPLIED: "Respondeu", INTERESTED: "Interessado", DEMO_SENT: "Demonstração enviada",
  MEETING: "Ligação/Reunião", PROPOSAL: "Proposta enviada", WON: "Fechado (ganho)",
  LOST: "Perdido", SEED: "Semente", FOLLOWUP: "Follow-up agendado"
};
export const mainStages: Stage[] = ["NEW", "QUALIFIED", "CONTACTED", "REPLIED", "INTERESTED", "DEMO_SENT", "MEETING", "PROPOSAL", "WON", "LOST"];
export const sideStages: Stage[] = ["SEED", "FOLLOWUP"];
export const segmentLabels: Record<Segment, string> = {
  BARBERSHOP: "Barbearia", PROFESSIONAL: "Profissional liberal", REALTOR: "Corretor", OTHER: "Outro"
};
export const interactionLabels: Record<InteractionType, string> = {
  WHATSAPP: "WhatsApp", SCREENSHOT: "Print enviado", LINK: "Link enviado", CALL: "Ligação",
  VISIT: "Visita presencial", INSTAGRAM: "DM Instagram", EMAIL: "E-mail"
};
export const replyLabels: Record<ReplyType, string> = { NONE: "Nenhuma", AUTOMATIC: "Automática", HUMAN: "Humana" };
export const billingLabels: Record<BillingType, string> = { ONE_TIME: "Único", MONTHLY: "Mensal" };
export const paymentLabels: Record<PaymentStatus, string> = { PENDING: "Pendente", PAID: "Pago", OVERDUE: "Atrasado" };
export const money = (cents: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(cents / 100);
export const shortDate = (value?: Date | string | null) => value ? new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeZone: "America/Sao_Paulo" }).format(new Date(value)) : "—";
export const dateTime = (value?: Date | string | null) => value ? new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" }).format(new Date(value)) : "—";
export function subscriptionAmount(month: number) { return month <= 1 ? 2990 : month <= 4 ? 4990 : 7990; }
