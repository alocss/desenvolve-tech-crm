import { SprintGrid } from "@/components/sprint-grid";
import { db } from "@/lib/db";
import { roundAction } from "@/app/sprint-actions";
import { progress } from "@/lib/sprints";
import { niches, today } from "@/lib/plan";
function setup(values: string[], id?: string) {
  return (
    <form className="stack" action={roundAction}>
      {id ? (
        <input type="hidden" name="id" value={id} />
      ) : (
        <label>
          Data de início
          <input name="start" type="date" min="1900-01-01" max="9999-11-30" required defaultValue={today()} />
        </label>
      )}
      <div className="grid sm:grid-cols-2 gap-3">
        {values.map((v, i) => (
          <label key={i}>
            Ciclo {i + 1} · dias {i * 4 + 1} a {Math.min(i * 4 + 4, 31)}
            <input name="niches" defaultValue={v} required maxLength={80} />
          </label>
        ))}
      </div>
      <button className="btn">{id ? "Salvar nichos" : "Iniciar rodada"}</button>
    </form>
  );
}
export default async function Page({ searchParams }: { searchParams: Promise<{ round?: string }> }) {
  const rounds = await db.sprint.findMany({ orderBy: { createdAt: "desc" } });
  const { round } = await searchParams;
  const selected = rounds.find((r) => r.id === round) ?? rounds.find((r) => !r.archived) ?? rounds[0];
  const r = selected && (await progress(selected.id));
  return (
    <div className="space-y-5">
      <p className="eyebrow">Prospecção no Instagram</p>
      <div className="actions justify-between">
        <h1 className="text-3xl">
          Acelerador <em>31 dias</em>
        </h1>
        {r && <b className="tag">{r.completed}/31 dias</b>}
      </div>
      {r && <details key={r.id} className="text-sm">
        <summary>＋ Nova rodada</summary>
        {setup(niches)}
      </details>}
      {r && (
        <>
          <details className="card space-y-3 sprint-options"><summary>Rodada · {r.start.split("-").reverse().join("/")} {r.archived ? " · Arquivada" : " · Configurar"}</summary>
            <form className="actions">
              <label className="flex-1">
                Rodadas
                <select name="round" defaultValue={r.id} key={r.id}>
                  {rounds.map((x, i) => (
                    <option key={x.id} value={x.id}>
                      #{rounds.length - i} · {x.start.split("-").reverse().join("/")}
                      {x.archived ? " · Arquivada" : ""}
                    </option>
                  ))}
                </select>
              </label>
              <button className="btn-light self-end">Abrir</button>
            </form>

            {!r.archived ? (
              <div className="space-y-3">
                <details>
                  <summary>Editar nichos</summary>
                  {setup(r.niches, r.id)}
                </details>
                <details>
                  <summary>Arquivar rodada</summary>
                  <form action={roundAction} className="stack">
                    <p>O histórico ficará disponível para consulta.</p>
                    <input type="hidden" name="id" value={r.id} />
                    <input type="hidden" name="archive" value="1" />
                    <button className="btn-light">Confirmar arquivamento</button>
                  </form>
                </details>
              </div>
            ) : (
              <p>Rodada arquivada · somente leitura</p>
            )}
          </details>
          <div className="text-sm text-slate-500 space-y-2">
            <p>{r.tasksDone} de {r.tasksTotal} tarefas · {r.completed} dias concluídos</p>
            <progress aria-label="Progresso das tarefas" className="sprint-progress" value={r.tasksDone} max={r.tasksTotal} />
          </div>
        </>
      )}
      <SprintGrid key={r?.id ?? "preview"} today={today()} round={r ? {
        id: r.id, start: r.start, niches: r.niches, archived: r.archived,
        completed: r.days.filter(d => d.completedAt).map(d => d.number)
      } : undefined} />
    </div>
  );
}
