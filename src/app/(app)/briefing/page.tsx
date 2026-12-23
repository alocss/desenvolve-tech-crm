import { shareBriefAction, requestBrief, modelAction } from "@/app/form-actions";
import { ShareLink } from "@/components/share-link";
import Link from "next/link";
import { db } from "@/lib/db";
import { Editor } from "@/components/library";
import { briefAction } from "@/app/work";
import { segmentLabels } from "@/lib/constants";
import type { Segment } from "@prisma/client";
export default async function Page() {
  const [templates, clients, briefs, leads, projects] = await Promise.all([
    db.template.findMany({ where: { kind: "brief" }, orderBy: { id: "asc" } }),
    db.client.findMany({ include: { lead: true } }),
    db.brief.findMany({
      include: { lead: true, project: true, client: { include: { lead: true } } },
      orderBy: { id: "desc" },
    }),
    db.lead.findMany({ select: { id: true, businessName: true, client: true } }),
    db.project.findMany({ include: { client: { include: { lead: true } } } }),
  ]);
  return (
    <div className="space-y-5">
      <p className="eyebrow">Clientes</p>
      <h1 className="text-3xl">Briefing</h1>
      {leads.length && templates.length ? (
        <form action={requestBrief} className="card grid gap-3 sm:grid-cols-3">
          <label>
            Cliente, lead ou projeto
            <select name="target">
              <optgroup label="Clientes">
                {clients.map((c) => (
                  <option key={c.id} value={"client:" + c.id}>
                    {c.lead.businessName}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Leads">
                {leads
                  .filter((l) => !l.client)
                  .map((l) => (
                    <option key={l.id} value={"lead:" + l.id}>
                      {l.businessName}
                    </option>
                  ))}
              </optgroup>
              <optgroup label="Projetos">
                {projects.map((p) => (
                  <option key={p.id} value={"project:" + p.id}>
                    {p.title} · {p.client.lead.businessName}
                  </option>
                ))}
              </optgroup>
            </select>
          </label>
          <label>
            Modelo
            <select name="template">
              {templates.map((t) => (
                <option value={t.id} key={t.id}>
                  {t.title}
                </option>
              ))}
            </select>
          </label>
          <button className="btn self-end">Criar briefing com link</button>
        </form>
      ) : (
        <p>Cadastre um modelo e um lead para começar.</p>
      )}
      <div className="tiles">
        {briefs.map((b) => (
          <details key={b.id} className="card">
            <summary>
              {b.lead?.businessName ?? b.client?.lead.businessName} {b.project?.title} · {b.title} ·{" "}
              {b.answers.filter(Boolean).length}/{b.questions.length}
            </summary>
            <div className="stack">
              {b.leadId && (
                <Link className="underline" href={"/leads/" + b.leadId}>
                  Abrir lead
                </Link>
              )}
              {b.submittedAt ? (
                <span className="tag">Respondido pelo cliente</span>
              ) : (
                <>
                  {b.publicToken && <ShareLink path={"/b/" + b.publicToken} />}
                  <form action={shareBriefAction.bind(null, b.id, !b.publicToken)}>
                    <button className="btn-light">
                      {b.publicToken ? "Desativar link" : "Gerar link público"}
                    </button>
                  </form>
                </>
              )}
            </div>
            <form action={briefAction} className="stack">
              <input type="hidden" name="id" value={b.id} />
              {b.questions.map((q, i) => (
                <label key={i}>
                  {q}
                  <textarea name={"a" + i} defaultValue={b.answers[i]} />
                </label>
              ))}
              <button className="btn">Salvar respostas</button>
            </form>
          </details>
        ))}
      </div>
      <h2 className="section-title">Modelos por segmento</h2>
      <Editor kind="brief" />
      <div className="tiles">
        {templates.map((t) => (
          <article key={t.id} className="card">
            <span className="tag">{segmentLabels[t.category as Segment]}</span>
            <h3 className="mt-2 font-bold">{t.title}</h3>
            {t.controls.length ? (
              <details>
                <summary>Editar modelo · {t.body.length} perguntas</summary>
                <form className="stack" action={modelAction.bind(null, t.id)}>
                  <label>
                    Nome
                    <input name="title" defaultValue={t.title} required />
                  </label>
                  <label>
                    Recado de abertura
                    <textarea name="intro" defaultValue={t.intro} />
                  </label>
                  {t.body.map((q, i) => (
                    <label key={i}>
                      {i + 1}
                      <input required name="q" defaultValue={q} />
                    </label>
                  ))}
                  <button className="btn">Salvar modelo</button>
                </form>
              </details>
            ) : (
              <Editor t={t} kind="brief" />
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
