import { db } from "@/lib/db";
import { Copy } from "@/components/copy";
import { promptAction } from "@/app/form-actions";
import Link from "next/link";
export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const list = await db.template.findMany({
    where: {
      kind: "prompt",
      OR: ["title", "niche", "category"].map((k) => ({ [k]: { contains: q, mode: "insensitive" } })),
    },
    orderBy: { id: "asc" },
  });
  return (
    <div className="space-y-5">
      <Link href="/content" className="eyebrow">
        ← Conteúdo
      </Link>
      <h1 className="text-3xl">
        Templates de <em>prompts</em>
      </h1>
      <p>
        Envie no ChatGPT a arte do template e um print do projeto. Em banners, a segunda imagem é a foto da
        pessoa.
      </p>
      <form className="actions">
        <input
          className="flex-1"
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Nome, categoria ou nicho"
        />
        <button className="btn">Buscar</button>
      </form>
      {["Post de feed", "Banner"].map((cat) => (
        <section key={cat}>
          <h2 className="section-title mb-3">
            {cat} · {list.filter((p) => p.category === cat).length}
          </h2>
          <div className="tiles">
            {list
              .filter((p) => p.category === cat)
              .map((p) => (
                <article key={p.id} className="card space-y-3">
                  <span className="tag">{p.niche}</span>
                  <h3 className="font-bold">{p.title}</h3>
                  {p.body[0] ? (
                    <>
                      <p className="whitespace-pre-wrap max-h-48 overflow-y-auto">{p.body[0]}</p>
                      <Copy text={p.body[0]} />
                    </>
                  ) : (
                    <p className="text-sm text-slate-500">Prompt em branco</p>
                  )}
                  <details>
                    <summary>Editar prompt</summary>
                    <form className="stack" action={promptAction.bind(null, p.id)}>
                      <label>
                        Nome
                        <input name="title" required defaultValue={p.title} />
                      </label>
                      <label>
                        Categoria
                        <select name="category" defaultValue={cat}>
                          <option>Post de feed</option>
                          <option>Banner</option>
                        </select>
                      </label>
                      <label>
                        Nicho
                        <input name="niche" required defaultValue={p.niche} />
                      </label>
                      <label>
                        Prompt
                        <textarea rows={7} name="prompt" maxLength={50000} defaultValue={p.body[0]} />
                      </label>
                      <button className="btn">Salvar prompt</button>
                    </form>
                  </details>
                </article>
              ))}
          </div>
        </section>
      ))}
    </div>
  );
}
