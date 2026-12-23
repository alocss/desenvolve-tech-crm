import { NextResponse } from "next/server";
import { authorize, badJson } from "@/lib/api";
import { db } from "@/lib/db";
import { addInteraction } from "@/lib/services";
type Context = { params: Promise<{ id: string }> };
export async function GET(request: Request, context: Context) {
  const denied = await authorize(request); if (denied) return denied;
  return NextResponse.json(await db.interaction.findMany({ where: { leadId: (await context.params).id }, orderBy: { occurredAt: "desc" } }));
}
export async function POST(request: Request, context: Context) {
  const denied = await authorize(request); if (denied) return denied;
  try { return NextResponse.json(await addInteraction((await context.params).id, await request.json()), { status: 201 }); }
  catch (error) { return badJson(error); }
}
