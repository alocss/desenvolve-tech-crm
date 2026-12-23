import { NextResponse } from "next/server";
import { authorize, badJson } from "@/lib/api";
import { db } from "@/lib/db";
import { deleteLead, updateLead } from "@/lib/services";

type Context = { params: Promise<{ id: string }> };
export async function GET(request: Request, context: Context) {
  const denied = await authorize(request); if (denied) return denied;
  const { id } = await context.params;
  const lead = await db.lead.findUnique({ where: { id }, include: { interactions: { orderBy: { occurredAt: "desc" } }, client: { include: { payments: true } } } });
  return lead ? NextResponse.json(lead) : NextResponse.json({ error: "Lead não encontrado" }, { status: 404 });
}
export async function PATCH(request: Request, context: Context) {
  const denied = await authorize(request); if (denied) return denied;
  try { return NextResponse.json(await updateLead((await context.params).id, await request.json())); }
  catch (error) { return badJson(error); }
}

export async function DELETE(request: Request, context: Context) {
  const denied = await authorize(request); if (denied) return denied;
  try {
    const status = await deleteLead((await context.params).id);
    if (status === 204) return new Response(null, { status });
    return NextResponse.json({ error: status === 404 ? "Lead não encontrado" : "Lead vinculado a um cliente" }, { status });
  } catch (error) { return badJson(error); }
}
