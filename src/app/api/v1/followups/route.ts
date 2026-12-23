import { NextResponse } from "next/server";
import { authorize } from "@/lib/api";
import { db } from "@/lib/db";
import { saoPauloDayRange } from "@/lib/services";
export async function GET(request: Request) {
  const denied = await authorize(request); if (denied) return denied;
  const due = new URL(request.url).searchParams.get("due");
  const { start, end } = saoPauloDayRange();
  const range = due === "today" ? { gte: start, lt: end } : due === "overdue" ? { lt: start } : { not: null };
  return NextResponse.json(await db.lead.findMany({ where: { nextFollowupAt: range, stage: { notIn: ["WON", "LOST"] } }, orderBy: { nextFollowupAt: "asc" } }));
}
