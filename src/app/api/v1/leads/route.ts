import { NextResponse } from "next/server";
import { authorize, badJson } from "@/lib/api";
import { createLead, listLeads } from "@/lib/services";

export async function GET(request: Request) {
  const denied = await authorize(request); if (denied) return denied;
  const url = new URL(request.url);
  const requested = Number(url.searchParams.get("limit") ?? 100);
  if (!Number.isInteger(requested) || requested < 1 || requested > 500) return NextResponse.json({ error: "limit deve ser inteiro entre 1 e 500" }, { status: 400 });
  try {
    const leads = await listLeads({ signal:url.searchParams.get("signal"), segment: url.searchParams.get("segment"), stage: url.searchParams.get("stage"), search: url.searchParams.get("search"), limit: requested + 1, cursor: url.searchParams.get("cursor") });
    return NextResponse.json({ items: leads.slice(0, requested), nextCursor: leads.length > requested ? leads[requested - 1].id : null });
  }
  catch (error) { return badJson(error); }
}
export async function POST(request: Request) {
  const denied = await authorize(request); if (denied) return denied;
  try { return NextResponse.json(await createLead(await request.json()), { status: 201 }); }
  catch (error) { return badJson(error); }
}
