import type { Section } from "@/lib/commercial";
export function CommercialView({ blocks, contract }: { blocks: Section[]; contract: boolean }) {
  return (
    <article className="card space-y-6" aria-label="Prévia formatada">
      <p className="eyebrow">Desenvolve Tech</p>
      {contract && <h2 className="section-title">Contrato de prestação de serviços</h2>}
      {blocks.map(({ title, text }, i) => (
        <section
          key={i}
          className={
            contract
              ? "space-y-2"
              : i === 0 || i === 8
                ? "rounded-xl bg-[var(--night)] text-[var(--paper)] p-5 space-y-3"
                : "space-y-2 border-t border-slate-200 pt-4"
          }
        >
          <h3
            className={
              contract
                ? "font-bold"
                : i === 0 || i === 8
                  ? "section-title text-[var(--gold)]"
                  : "section-title"
            }
          >
            {title}
          </h3>
          {!contract && i === 6 ? (
            text.split(/\r?\n/).map((line, j) =>
              /^https:\/\//i.test(line.trim()) ? (
                <a
                  key={j}
                  className="block text-teal-700 underline"
                  target="_blank"
                  rel="noreferrer"
                  href={line.trim()}
                >
                  Trabalho {j + 1} ↗ · {line}
                </a>
              ) : (
                <span key={j}>{line}</span>
              ),
            )
          ) : (
            <p className="whitespace-pre-wrap leading-relaxed text-sm">
              {!contract && i === 11 ? text.split("\n").slice(0, -1).join("\n") : text}
            </p>
          )}
          {!contract && i === 11 && (
            <a className="btn" rel="noreferrer" target="_blank" href={text.split("\n").at(-1)}>
              Conversar no WhatsApp
            </a>
          )}
        </section>
      ))}
      {contract && (
        <div className="grid grid-cols-2 gap-4 pt-8 text-xs">
          <span className="border-t pt-2">Contratante</span>
          <span className="border-t pt-2">Contratado</span>
        </div>
      )}
    </article>
  );
}
