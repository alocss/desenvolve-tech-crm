"use server";
import { hasSession } from "@/lib/auth";
import { createBrief, updateModel, updatePrompt, shareBrief, validateAnswers } from "@/lib/forms";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
async function guard() {
  if (!(await hasSession())) redirect("/login");
}
export async function shareBriefAction(id: string, enabled: boolean) {
  await guard();
  await shareBrief(id, enabled);
  revalidatePath("/briefing");
}
export async function requestBrief(f: FormData) {
  await guard();
  const [type, id] = String(f.get("target")).split(":");
  await createBrief({
    [type === "project" ? "projectId" : type === "client" ? "clientId" : "leadId"]: id,
    templateId: f.get("template"),
    share: true,
  });
  revalidatePath("/briefing");
}
export async function modelAction(id: string, f: FormData) {
  await guard();
  await updateModel(id, { intro: f.get("intro"), title: f.get("title"), questions: f.getAll("q") });
  revalidatePath("/briefing");
}
export async function promptAction(id: string, f: FormData) {
  await guard();
  await updatePrompt(
    id,
    Object.fromEntries(["title", "niche", "category", "prompt"].map((k) => [k, f.get(k)])),
  );
  revalidatePath("/content/prompts");
}
export async function submitAnswers(key: string, _previous: string, f: FormData) {
  const b = await db.brief.findUnique({
    where: { publicToken: key },
    select: { id: true, submittedAt: true, questions: true, controls: true },
  });
  if (!b || b.submittedAt) return "Este link já foi utilizado ou desativado.";
  let answers: string[];
  try {
    answers = validateAnswers(
      b.controls,
      b.questions.map((_, i) => f.getAll("a" + i).map(String)),
    );
  } catch {
    return "Preencha todos os campos e selecione ao menos uma opção em cada grupo.";
  }
  const result = await db.brief.updateMany({
    where: { id: b.id, publicToken: key, submittedAt: null },
    data: { answers, submittedAt: new Date() },
  });
  if (!result.count) return "Link indisponível.";
  revalidatePath("/briefing");
  revalidatePath("/b/" + key);
  return "ok";
}
