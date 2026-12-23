import Link from "next/link";
import { duplicateStory } from "@/app/work";
import { Editor } from "@/components/library";
import { Copy } from "@/components/copy";
import { db } from "@/lib/db";
export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const list = await db.template.findMany({
    where: {
      kind: "story",
      OR: [
        { title: { contains: q ?? "", mode: "insensitive" } },
        { category: { contains: q ?? "", mode: "insensitive" } },
      ],
    },
    orderBy: { title: "asc" },
  });
  return (
    <div className="space-y-5">
      <div className="actions justify-between">
        <p className="eyebrow">Conteúdo</p>
        <Link className="btn-light" href="/content/prompts">
          Templates de prompts
        </Link>
      </div>
      <h1 className="text-3xl">
        Sequências de <em>stories</em>
      </h1>
      <form className="actions">
        <input className="flex-1" name="q" placeholder="Título ou objetivo" defaultValue={q} />
        <button className="btn">Buscar</button>
      </form>
      <Editor key={list.length} kind="story" />
      <div className="tiles">
        {list.map((t) => {
          const text = t.body.map((s, i) => i + 1 + ". " + s).join("\n\n");
          return (
            <article key={t.id} className="card">
              <span className="tag">{t.category}</span>
              <h2 className="section-title mt-2">{t.title}</h2>
              <ol className="my-4 divide-y border-y border-slate-200">
                {t.body.map((s, i) => (
                  <li key={i} className="py-3">
                    <div className="actions justify-between">
                      <b className="text-teal-700">Story {i + 1}</b>
                      <Copy text={s} compact />
                    </div>
                    <p className="whitespace-pre-wrap text-sm mt-2">{s}</p>
                  </li>
                ))}
              </ol>
              <div className="actions">
                <Copy text={text} label="Copiar sequência" />
                <form action={duplicateStory.bind(null, t.id)}>
                  <button className="btn-light">Duplicar</button>
                </form>
              </div>
              <Editor kind="story" t={t} />
            </article>
          );
        })}
      </div>
      {!list.length && <p>Nenhuma sequência encontrada.</p>}
    </div>
  );
}
