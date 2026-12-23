import { BriefAnswers } from "@/components/brief-answers";
import { touchAction } from "@/app/work";
import { DeleteLead } from "@/components/delete-lead";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { LeadFields } from "@/components/lead-fields";
import { updateLeadAction, interactionAction, clientAction } from "@/app/actions";
import { billingLabels, dateTime, interactionLabels, money, replyLabels, stageLabels } from "@/lib/constants";
export default async function LeadPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const lead = await db.lead.findUnique({
    where: { id },
    include: {
      briefs: true,
      _count: { select: { documents: true } },
      interactions: { orderBy: { occurredAt: "desc" } },
      client: { include: { payments: true } },
    },
  });
  if (!lead) notFound();
  const [briefs, cadences] = await Promise.all([
    db.template.findMany({ where: { kind: "brief" } }),
    db.cadence.findMany(),
  ]);
  return (
    <div className="space-y-6">
      <Link href="/" className="text-sm text-brand">
        ← Voltar ao painel
      </Link>
      <div>
        <p className="text-sm font-semibold uppercase tracking-widest text-brand">
          {stageLabels[lead.stage]}
        </p>
        <h1 className="text-3xl font-bold">{lead.businessName}</h1>
        <p className="text-sm text-slate-500">
          Última interação: {dateTime(lead.lastInteractionAt)} · Próximo follow-up:{" "}
          {dateTime(lead.nextFollowupAt)}
        </p>
      </div>
      <div className="actions">
        <Link className="btn-light" href={"/templates?lead=" + id}>
          Modelos
        </Link>
        <Link className="btn-light" href={"/documents?lead=" + id}>
          Proposta{lead.client ? " ou contrato" : ""}
        </Link>
      </div>
      <BriefAnswers items={lead.briefs} />
      <form action={touchAction} className="card actions">
        <input type="hidden" name="id" value={id} />
        {lead.cadenceId ? (
          <>
            <input type="hidden" name="cadenceId" value={lead.cadenceId} />
            <input type="hidden" name="step" value={lead.cadenceStep!} />
            <Link href="/cadence" className="tag">
              {cadences.find((c) => c.id === lead.cadenceId)?.name} · Dia {lead.cadenceStep} ·{" "}
              {dateTime(lead.cadenceNextAt)}
            </Link>
            <button className="btn-light" name="action" value="remove">
              Remover da cadência
            </button>
          </>
        ) : cadences.length ? (
          <>
            <select aria-label="Cadência" name="cadenceId" className="sm:w-auto">
              {cadences.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <button className="btn" name="action" value="start">
              Iniciar cadência
            </button>
          </>
        ) : (
          <Link href="/cadence">Criar cadência</Link>
        )}
      </form>
      {lead.client || lead.briefs.length || lead._count.documents ? (
        <p className="text-sm text-slate-500">
          Exclusão bloqueada para preservar o histórico de clientes e documentos.
        </p>
      ) : (
        <DeleteLead id={id} name={lead.businessName} />
      )}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <section className="card">
            <h2 className="section-title mb-4">Dados do lead</h2>
            <form action={updateLeadAction.bind(null, id)} className="space-y-5">
              <LeadFields lead={lead} />
              <button className="btn">Salvar alterações</button>
            </form>
          </section>
          {!lead.client && (
            <section className="card">
              <h2 className="section-title mb-4">Converter em cliente</h2>
              <form action={clientAction} className="grid gap-4 sm:grid-cols-2">
                <input type="hidden" name="leadId" value={id} />
                <label className="sm:col-span-2">
                  Serviço contratado
                  <input name="service" required className="mt-1" defaultValue={lead.offer ?? ""} />
                </label>
                <label>
                  Valor (R$)
                  <input name="amount" type="number" step="0.01" min="0" required className="mt-1" />
                </label>
                <label>
                  Cobrança
                  <select name="billingType" className="mt-1">
                    {Object.entries(billingLabels).map(([k, v]) => (
                      <option value={k} key={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Início
                  <input
                    type="date"
                    name="startedAt"
                    required
                    defaultValue={new Date().toISOString().slice(0, 10)}
                    className="mt-1"
                  />
                </label>
                <label>
                  Próximo vencimento
                  <input type="date" name="nextDueAt" className="mt-1" />
                </label>
                <label>
                  Mês da assinatura
                  <input type="number" name="subscriptionMonth" min="1" defaultValue="1" className="mt-1" />
                </label>
                <label>
                  Briefing
                  <select
                    name="briefingId"
                    defaultValue={
                      briefs.find((t) => !t.controls.length && t.category === lead.segment)?.id ?? ""
                    }
                  >
                    <option value="">Sem briefing</option>
                    {briefs.map((t) => (
                      <option value={t.id} key={t.id}>
                        {t.title}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="actions">
                  <input className="w-auto" type="checkbox" name="createProject" defaultChecked />
                  Criar projeto
                </label>
                <div className="sm:col-span-2">
                  <button className="btn">Converter</button>
                </div>
              </form>
              <p className="mt-3 text-xs text-slate-500">
                Para barbearias mensais, o valor é calculado pelo mês do plano.
              </p>
            </section>
          )}
          {lead.client && (
            <section className="card">
              <h2 className="section-title">Cliente</h2>
              <p className="mt-2">
                {lead.client.service} · {money(lead.client.amountCents)} /{" "}
                {billingLabels[lead.client.billingType]}
              </p>
              <Link className="mt-3 inline-block text-sm font-semibold text-brand" href="/clients">
                Ver financeiro →
              </Link>
            </section>
          )}
        </div>
        <div className="space-y-6">
          <section className="card">
            <h2 className="section-title mb-4">Registrar interação</h2>
            <form action={interactionAction.bind(null, id)} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label>
                  Tipo
                  <select name="type" className="mt-1">
                    {Object.entries(interactionLabels).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Data e hora
                  <input name="occurredAt" type="datetime-local" className="mt-1" />
                </label>
              </div>
              <label>
                Resumo
                <textarea name="summary" required className="mt-1 min-h-24" />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label>
                  Tipo de resposta
                  <select name="replyType" className="mt-1">
                    {Object.entries(replyLabels).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Próximo follow-up
                  <input name="nextFollowupAt" type="datetime-local" className="mt-1" />
                </label>
              </div>
              <label>
                Texto da resposta
                <textarea name="replyText" className="mt-1" />
              </label>
              <label>
                Próxima ação
                <input name="nextAction" className="mt-1" />
              </label>
              <button className="btn">Registrar</button>
            </form>
          </section>
          <section className="card">
            <h2 className="section-title mb-4">Linha do tempo</h2>
            {lead.interactions.length === 0 ? (
              <p className="text-sm text-slate-500">Nenhuma interação registrada.</p>
            ) : (
              <ol className="space-y-4 border-l-2 border-teal-100 pl-4">
                {lead.interactions.map((item) => (
                  <li key={item.id}>
                    <p className="text-xs font-bold text-brand">
                      {interactionLabels[item.type]} · {dateTime(item.occurredAt)}
                    </p>
                    <p className="mt-1 whitespace-pre-wrap text-sm">{item.summary}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      Resposta: {replyLabels[item.replyType]}
                      {item.replyText ? ` — ${item.replyText}` : ""}
                    </p>
                    {item.nextAction && (
                      <p className="mt-1 text-xs font-medium">Próxima ação: {item.nextAction}</p>
                    )}
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
