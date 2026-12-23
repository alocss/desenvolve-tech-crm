import Link from "next/link";
import { listPayments, saoPauloDayRange } from "@/lib/services";
import { money, shortDate } from "@/lib/constants";

export async function OpenPayments({ cursor }: { cursor?: string }) {
  const { items, nextCursor } = await listPayments({ limit: 10, cursor }, true);
  const { start } = saoPauloDayRange();
  return <section className="card space-y-4" id="cobrancas">
    <h2 className="section-title">Pagamentos pendentes e vencidos</h2>
    {!items.length && <p className="text-sm text-slate-500">Nenhuma cobrança nesta página.</p>}
    <ul className="divide-y">
      {items.map(payment => {
        const { lead, service } = payment.client;
        const overdue = payment.status === "OVERDUE" || payment.dueAt < start;
        return <li key={payment.id} className="flex flex-wrap justify-between gap-3 py-3 text-sm">
          <div><Link href={`/leads/${lead.id}`} className="font-semibold hover:underline">{lead.businessName}</Link>
            <p className="text-slate-500">{service}</p></div>
          <div className="text-right"><strong>{money(payment.amountCents)}</strong>
            <p className={overdue ? "text-red-700" : "text-slate-500"}>{overdue ? "Vencido" : "Pendente"} · Vencimento {shortDate(payment.dueAt)}</p>
          </div>
        </li>;
      })}
    </ul>
    <div className="flex flex-wrap gap-2">
      {cursor && <Link className="btn-light" href="/clients#cobrancas">Voltar ao início</Link>}
      {nextCursor && <Link className="btn-light" href={`/clients?cursor=${encodeURIComponent(nextCursor)}#cobrancas`}>Próximos pagamentos</Link>}
    </div>
  </section>;
}
