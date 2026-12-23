import { NextResponse } from "next/server";
import { authorize, badJson } from "@/lib/api";
import { getStats } from "@/lib/services";
export async function GET(request: Request) {
  const denied = await authorize(request); if (denied) return denied;
  try { return NextResponse.json(await getStats(new URL(request.url).searchParams.get("segment"))); }
  catch (error) { return badJson(error); }
}
