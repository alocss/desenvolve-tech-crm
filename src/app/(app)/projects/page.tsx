import { BriefAnswers } from "@/components/brief-answers";
import { db } from "@/lib/db";
import { projectAction } from "@/app/work";
import { shortDate } from "@/lib/constants";
import type { Project } from "@prisma/client";
const labels = { TODO: "A fazer", ACTIVE: "Em produção", WAITING: "Aguardando cliente", DONE: "Entregue" };
export default async function Page() {
  const clients = await db.client.findMany({ include: { lead: true } });
  const projects = await db.project.findMany({
    include: { briefs: true, client: { include: { lead: true } } },
    orderBy: { deadline: "asc" },
  });
  function form(p?: Project) {
    return (
      <form action={projectAction} className="stack">
        {p ? (
          <input type="hidden" name="id" value={p.id} />
        ) : (
          <label>
            Cliente
            <select name="clientId">
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.lead.businessName}
                </option>
              ))}
            </select>
          </label>
        )}
        <label>
          Título
          <input required name="title" defaultValue={p?.title} />
        </label>
        <label>
          Prazo
          <input type="date" name="deadline" defaultValue={p?.deadline?.toISOString().slice(0, 10)} />
        </label>
        <label>
          Status
          <select name="status" defaultValue={p?.status}>
            {Object.entries(labels).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <button className="btn">Salvar projeto</button>
      </form>
    );
  }
  return (
    <div className="space-y-5">
      <p className="eyebrow">Clientes</p>
      <h1 className="text-3xl">Projetos</h1>
      {clients.length ? (
        <details className="card">
          <summary>＋ Novo projeto</summary>
          {form()}
        </details>
      ) : (
        <p>Converta um lead para iniciar um projeto.</p>
      )}
      <div className="board">
        {Object.entries(labels).map(([k, v]) => {
          const rows = projects.filter((p) => p.status === k);
          return (
            <section key={k} className="lane space-y-3">
              <h3 className="font-bold">
                <span>
                  {v} · {rows.length}
                </span>
              </h3>
              {rows.map((p) => (
                <details className="card" key={p.id}>
                  <summary>
                    {p.title}
                    <p className="text-sm text-slate-500">
                      {p.client.lead.businessName} · {shortDate(p.deadline)}
                    </p>
                  </summary>
                  <BriefAnswers items={p.briefs} />
                  {form(p)}
                </details>
              ))}
              {!rows.length && <p className="empty-lane">Sem projetos</p>}
            </section>
          );
        })}
      </div>
    </div>
  );
}
