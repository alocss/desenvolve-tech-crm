import { NextResponse } from "next/server";
import { authorize, badJson } from "@/lib/api";
import { db } from "@/lib/db";
import { createClient } from "@/lib/services";
export async function GET(request: Request) {
  const denied = await authorize(request); if (denied) return denied;
  return NextResponse.json(await db.client.findMany({ include: { lead: true, payments: { orderBy: { dueAt: "desc" } } }, orderBy: { createdAt: "desc" } }));
}
export async function POST(request: Request) {
  const denied = await authorize(request); if (denied) return denied;
  try { return NextResponse.json(await createClient(await request.json()), { status: 201 }); }
  catch (error) { return badJson(error); }
}
