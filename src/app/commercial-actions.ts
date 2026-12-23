"use server";
import { hasSession } from "@/lib/auth";
import { generate, changeTerms, publish } from "@/lib/issuing";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
async function guard() {
  if (!(await hasSession())) redirect("/login");
}
export async function generateAction(contract: boolean, data: unknown) {
  await guard();
  const doc = await generate(contract, data);
  revalidatePath("/documents");
  redirect("/documents/view/" + doc.id);
}
export async function publishAction(id: string, enabled: boolean) {
  await guard();
  await publish(id, enabled);
  revalidatePath("/documents", "layout");
}
export async function termsAction(f: FormData) {
  await guard();
  await changeTerms(f.getAll("terms"));
  revalidatePath("/documents", "layout");
  redirect("/documents/new?type=contract");
}
