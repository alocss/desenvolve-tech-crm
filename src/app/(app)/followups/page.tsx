import Link from "next/link";
import { db } from "@/lib/db";
import { saoPauloDayRange } from "@/lib/services";
import { dateTime, stageLabels } from "@/lib/constants";
import { followupAction } from "@/app/actions";
export default async function Followups() {
  const { start, end } = saoPauloDayRange();
  const leads = await db.lead.findMany({ where: { nextFollowupAt: { lt: end }, stage: { notIn: ["WON", "LOST"] } }, orderBy: { nextFollowupAt: "asc" } });
  return <div className="space-y-5"><div><p className="text-sm font-semibold uppercase tracking-widest text-brand">Agenda</p><h1 className="text-3xl font-bold">Follow-ups</h1><p className="text-sm text-slate-500">Vencidos e agendados para hoje.</p></div>{leads.length === 0 ? <div className="card text-sm text-slate-500">Nenhum follow-up pendente para hoje.</div> : <div className="grid gap-3">{leads.map(lead => <article key={lead.id} className="card flex flex-col justify-between gap-4 md:flex-row md:items-center"><div><span className={`text-xs font-bold ${lead.nextFollowupAt! < start ? "text-red-700" : "text-brand"}`}>{lead.nextFollowupAt! < start ? "Vencido" : "Hoje"} · {dateTime(lead.nextFollowupAt)}</span><h2 className="font-bold"><Link href={`/leads/${lead.id}`} className="hover:text-brand">{lead.businessName}</Link></h2><p className="text-xs text-slate-500">{stageLabels[lead.stage]} · {lead.whatsapp ?? "Sem WhatsApp"}</p></div><form action={followupAction.bind(null, lead.id)} className="flex flex-wrap items-end gap-2"><input type="hidden" name="stage" value={lead.stage} /><label className="text-xs">Agendar próximo<input type="datetime-local" name="nextFollowupAt" className="mt-1" /></label><button className="btn">Concluir</button></form></article>)}</div>}</div>;
}
