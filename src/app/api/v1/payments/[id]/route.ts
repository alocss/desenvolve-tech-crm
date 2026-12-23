import { NextResponse } from "next/server";
import { authorize, badJson } from "@/lib/api";
import { updatePayment } from "@/lib/services";
type Context = { params: Promise<{ id: string }> };
export async function PATCH(request: Request, context: Context) {
  const denied = await authorize(request); if (denied) return denied;
  try { return NextResponse.json(await updatePayment((await context.params).id, await request.json())); }
  catch (error) { return badJson(error); }
}
