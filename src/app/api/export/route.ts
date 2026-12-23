import { hasSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { toCsv } from "@/lib/csv";
export async function GET() {
  if (!await hasSession()) return new Response("Não autorizado", { status: 401 });
  const leads = await db.lead.findMany({ orderBy: { createdAt: "asc" } });
  return new Response(toCsv(leads.map(l => ({ ...l, nextFollowupAt: l.nextFollowupAt?.toISOString() ?? "" }))), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": "attachment; filename=leads-desenvolve-tech.csv", "Cache-Control": "no-store" }
  });
}
