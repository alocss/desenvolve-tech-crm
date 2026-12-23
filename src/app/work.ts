"use server";
import { duplicateSequence } from "@/lib/stories";
import { hasSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { saveSequence, touch, Conflict } from "@/lib/cadence";
import { Prisma, ProjectStatus, Segment } from "@prisma/client";
import { categories } from "@/lib/personalize";
import { issueDocument } from "@/lib/documents";
import { z } from "zod";
async function guard() {
  if (!(await hasSession())) redirect("/login");
}
function val(f: FormData, k: string) {
  return String(f.get(k) ?? "").trim();
}
const required = z.string().trim().min(1);
function refresh() {
  revalidatePath("/", "layout");
}
export async function sequenceAction(f: FormData) {
  await guard();
  const id = val(f, "id");
  try {
    if (f.has("delete")) await db.cadence.delete({ where: { id } });
    else
      await saveSequence(
        {
          name: val(f, "name"),
          steps: f
            .getAll("day")
            .map((day, i) => ({ day: Number(day), title: f.getAll("title")[i], text: f.getAll("text")[i] })),
        },
        id || undefined,
      );
  } catch (e) {
    if (e instanceof Conflict || e instanceof z.ZodError || e instanceof Prisma.PrismaClientKnownRequestError)
      redirect("/cadence?error=1");
    throw e;
  }
  refresh();
  redirect("/cadence");
}
export async function touchAction(f: FormData) {
  await guard();
  try {
    await touch(val(f, "id"), {
      action: val(f, "action"),
      cadenceId: val(f, "cadenceId"),
      step: Number(val(f, "step")),
    });
  } catch {
    redirect("/cadence?error=1");
  }
  refresh();
}
export async function duplicateStory(id: string) {
  await guard();
  await duplicateSequence(id);
  refresh();
}
export async function deleteLibraryItem(id: string, kind: string) {
  await guard();
  await db.template.delete({ where: { id, kind: z.enum(["story", "message", "brief"]).parse(kind) } });
  refresh();
}
export async function libraryAction(f: FormData) {
  await guard();
  const id = val(f, "id"),
    kind = z.enum(["message", "story", "brief", "doc"]).parse(val(f, "kind"));
  const body = z.array(required).min(1).parse(f.getAll("body"));
  if (kind === "doc") await db.template.update({ where: { id, kind }, data: { body } });
  else {
    const category = required.parse(val(f, "category"));
    if (kind === "message") z.enum(categories as [string, ...string[]]).parse(category);
    if (kind === "brief") z.nativeEnum(Segment).parse(category);
    const data = { kind, title: required.parse(val(f, "title")), category, body };
    if (id) await db.template.update({ where: { id, kind }, data });
    else await db.template.create({ data });
  }
  refresh();
}
export async function briefAction(f: FormData) {
  await guard();
  const id = val(f, "id");
  if (id) {
    const b = await db.brief.findUniqueOrThrow({ where: { id } });
    await db.brief.update({ where: { id }, data: { answers: b.questions.map((_, i) => val(f, "a" + i)) } });
  } else {
    const t = await db.template.findUniqueOrThrow({ where: { id: val(f, "template"), kind: "brief" } });
    await db.brief.create({ data: { title: t.title, questions: t.body, clientId: val(f, "clientId") } });
  }
  refresh();
}
export async function projectAction(f: FormData) {
  await guard();
  const id = val(f, "id");
  const data = {
    title: required.parse(val(f, "title")),
    status: z.nativeEnum(ProjectStatus).parse(val(f, "status")),
    deadline: val(f, "deadline") ? new Date(val(f, "deadline") + "T12:00:00-03:00") : null,
  };
  if (id) await db.project.update({ where: { id }, data });
  else await db.project.create({ data: { ...data, clientId: val(f, "clientId") } });
  refresh();
}
export async function documentAction(f: FormData) {
  await guard();
  await issueDocument({
    leadId: val(f, "leadId"),
    templateId: val(f, "template"),
    customer: val(f, "customer"),
    service: val(f, "service"),
    amountCents: Math.round(Number(required.parse(val(f, "amount"))) * 100),
    description: val(f, "description"),
    conditions: val(f, "conditions"),
    deadline: val(f, "deadline") || undefined,
    validity: val(f, "validity") || undefined,
    clauses: val(f, "clauses") || undefined,
  });
  refresh();
  redirect("/documents");
}
