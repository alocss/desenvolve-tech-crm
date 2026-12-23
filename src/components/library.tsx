import type { Template } from "@prisma/client";
import { deleteLibraryItem, libraryAction } from "@/app/work";
import { Rows } from "./rows";
import { categories } from "@/lib/personalize";
import { segmentLabels } from "@/lib/constants";
export function Editor({ kind, t }: { kind: string; t?: Template }) {
  const opts = kind === "brief" ? Object.entries(segmentLabels) : categories.map((v) => [v, v]);
  return (
    <details className={t ? "mt-3" : "card"}>
      <summary>{t ? "Editar" : "＋ " + (kind === "story" ? "Nova sequência" : "Novo modelo")}</summary>
      <form className="stack" action={libraryAction}>
        <input type="hidden" name="kind" value={kind} />
        <input type="hidden" name="id" value={t?.id ?? ""} />
        {kind !== "doc" && (
          <>
            <label>
              Título
              <input name="title" required defaultValue={t?.title} />
            </label>
            {kind === "story" ? (
              <label>
                Objetivo
                <input name="category" required defaultValue={t?.category} />
              </label>
            ) : (
              <label>
                {kind === "brief" ? "Segmento" : "Categoria"}
                <select name="category" defaultValue={t?.category}>
                  {opts.map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </>
        )}
        {kind === "story" || kind === "brief" ? (
          <Rows values={t?.body} label={kind === "brief" ? "Pergunta" : "Story"} />
        ) : (
          <label>
            Texto
            <textarea required name="body" rows={8} defaultValue={t?.body[0]} />
          </label>
        )}
        <div className="actions">
          <button className="btn">Salvar</button>
        </div>
      </form>
      {t && kind !== "doc" && (
        <form action={deleteLibraryItem.bind(null, t.id, kind)} className="mt-3">
          <button className="btn-light">Excluir</button>
        </form>
      )}
    </details>
  );
}
