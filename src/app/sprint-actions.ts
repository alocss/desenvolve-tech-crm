"use server";
import { hasSession } from "@/lib/auth";
import { createRound, editRound, changeDay } from "@/lib/sprints";
import { Conflict } from "@/lib/cadence";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
async function guard() {
  if (!(await hasSession())) redirect("/login");
}
export async function roundAction(f: FormData) {
  await guard();
  const id = String(f.get("id") || ""),
    niches = f.getAll("niches");
  const r = id
    ? await editRound(id, f.has("archive") ? { archived: true } : { niches })
    : await createRound({ start: f.get("start"), niches });
  revalidatePath("/accelerator");
  redirect("/accelerator?round=" + r.id);
}
export async function dayAction(id: string, n: number, input: unknown) {
  await guard();
  try {
    await changeDay(id, n, input);
    revalidatePath("/accelerator", "layout");
    revalidatePath("/");
    return "";
  } catch (e) {
    return e instanceof Conflict
      ? e.message
      : "Não foi possível salvar. Confira os campos e tente novamente.";
  }
}
