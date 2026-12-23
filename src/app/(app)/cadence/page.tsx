import { sequences, queue } from "@/lib/cadence";
import { shortDate } from "@/lib/constants";
import { fill } from "@/lib/personalize";
import { sequenceAction, touchAction } from "@/app/work";
import { Rows } from "@/components/rows";
import { Copy } from "@/components/copy";
import Link from "next/link";
export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const [list, due] = await Promise.all([sequences(), queue()]);
  function editor(c?: (typeof list)[number]) {
    return (
      <details className="card" key={c?.id ?? "new"}>
        <summary>
          {c
            ? c.name + " · " + c.steps.length + " passos · " + c._count.leads + " leads"
            : "+ Nova sequência"}
        </summary>
        <form action={sequenceAction} className="stack">
          <input type="hidden" name="id" value={c?.id ?? ""} />
          <label>
            Nome
            <input required name="name" maxLength={160} defaultValue={c?.name} />
          </label>
          <Rows label="Passo" steps={c?.steps ?? [{ day: 1, title: "" }]} />
          <div className="actions">
            <button className="btn">Salvar sequência</button>
            {c && !c._count.leads && (
              <button formNoValidate name="delete" className="btn-light">
                Excluir
              </button>
            )}
          </div>
        </form>
      </details>
    );
  }
  return (
    <div className="space-y-5">
      <p className="eyebrow">Cadência</p>
      <h1 className="text-3xl">
        Fila de <em>hoje</em> · {due.length}
      </h1>
      {(await searchParams).error && (
        <p role="alert">
          Confira os dias em ordem crescente. Dias com leads ativos precisam ser mantidos. Se a fila mudou,
          tente novamente.
        </p>
      )}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="space-y-3 min-w-0">
          {!due.length && (
            <p className="card">Nenhum passo pendente hoje. Abra um lead para iniciar uma sequência.</p>
          )}
          {due.map((l) => {
            const s = l.cadence?.steps.find((a) => a.day === l.cadenceStep);
            const text = fill(s?.text || "", l);
            return (
              <article key={l.id} className="card space-y-3">
                <span className="tag">
                  {l.cadence?.name} · Dia {l.cadenceStep} · {shortDate(l.cadenceNextAt)}
                </span>
                <h2 className="section-title">
                  <Link href={"/leads/" + l.id}>{l.businessName}</Link>
                </h2>
                <b>{s?.title}</b>
                <p className="whitespace-pre-wrap">{text}</p>
                <form action={touchAction} className="actions">
                  <input type="hidden" name="id" value={l.id} />
                  <input type="hidden" name="step" value={l.cadenceStep!} />
                  <input type="hidden" name="cadenceId" value={l.cadenceId!} />
                  <button name="action" value="done" className="btn">
                    Feito
                  </button>
                  {text && <Copy text={text} />}
                  <button name="action" value="skip" className="btn-light">
                    Pular
                  </button>
                  <button name="action" value="remove">
                    Remover
                  </button>
                </form>
              </article>
            );
          })}
        </section>
        <section className="space-y-3 min-w-0">
          <h2 className="section-title">Sequências</h2>
          <p className="text-sm text-slate-500">Dia 1 é a data de início. Use dias crescentes.</p>
          {editor()}
          {list.map((c) => editor(c))}
        </section>
      </div>
    </div>
  );
}
