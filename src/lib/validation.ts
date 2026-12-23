import { z } from "zod";

const optionalText = z.string().trim().max(2000).nullish();
const optionalUrl = z.union([z.string().url().max(500), z.literal(""), z.null()]).optional();
const optionalDate = z.union([z.string().datetime({ offset: true }), z.null()]).optional();
export const leadCreateSchema = z.object({
  signals: z.array(z.string().trim().min(1).max(50)).max(50).transform(values=>Array.from(new Set(values))).optional(),
  businessName: z.string().trim().min(1).max(160),
  decisionMaker: optionalText, segment: z.enum(["BARBERSHOP", "PROFESSIONAL", "REALTOR", "OTHER"]).default("OTHER"),
  category: optionalText, city: optionalText, neighborhood: optionalText,
  instagramUsername: optionalText, instagramUrl: optionalUrl, followerCount: z.number().int().nonnegative().nullish(),
  whatsapp: optionalText, secondaryWhatsapp: optionalText, demoUrl: optionalUrl, phone: optionalText, currentWebsite: optionalUrl,
  currentTool: optionalText, hook: optionalText, offer: optionalText, notes: optionalText,
  stage: z.enum(["NEW", "QUALIFIED", "CONTACTED", "REPLIED", "INTERESTED", "DEMO_SENT", "MEETING", "PROPOSAL", "WON", "LOST", "SEED", "FOLLOWUP"]).default("NEW"),
  nextFollowupAt: optionalDate
});
export const leadUpdateSchema = leadCreateSchema.partial();
export const interactionSchema = z.object({
  type: z.enum(["WHATSAPP", "SCREENSHOT", "LINK", "CALL", "VISIT", "INSTAGRAM", "EMAIL"]),
  occurredAt: z.string().datetime({ offset: true }).optional(),
  summary: z.string().trim().min(1).max(10000),
  replyType: z.enum(["NONE", "AUTOMATIC", "HUMAN"]).default("NONE"),
  replyText: optionalText, nextAction: optionalText,
  nextFollowupAt: optionalDate
});
export const clientSchema = z.object({
  createProject:z.boolean().default(true), briefingId:z.string().nullish(),
  leadId: z.string().min(1), service: z.string().trim().min(1).max(160),
  amountCents: z.number().int().nonnegative(), billingType: z.enum(["ONE_TIME", "MONTHLY"]),
  startedAt: z.string().datetime({ offset: true }), nextDueAt: optionalDate,
  subscriptionMonth: z.number().int().positive().default(1)
});
export const paymentSchema = z.object({
  amountCents: z.number().int().nonnegative(), dueAt: z.string().datetime({ offset: true }),
  paidAt: optionalDate, status: z.enum(["PENDING", "PAID", "OVERDUE"]).default("PENDING"), notes: optionalText
});
