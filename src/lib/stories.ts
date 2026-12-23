import { db } from "@/lib/db";
export async function duplicateSequence(id: string) {
  const { title, category, body } = await db.template.findUniqueOrThrow({ where: { id, kind: "story" } });
  return db.template.create({ data: { kind: "story", title: title + " (cópia)", category, body } });
}
