import { Editor } from "@/components/library";
import { Copy } from "@/components/copy";
import { categories, fill } from "@/lib/personalize";
import { db } from "@/lib/db";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ lead?: string; q?: string }>;
}) {
  const { lead, q = "" } = await searchParams;
  const leads = await db.lead.findMany({
    select: {
      id: true,
      businessName: true,
      decisionMaker: true,
      city: true,
      offer: true,
      client: { select: { service: true } },
    },
    orderBy: { businessName: "asc" },
  });
  const l = leads.find((a) => a.id === lead);
  const all = await db.template.findMany({ where: { kind: "message" }, orderBy: { title: "asc" } });
  const list = all.filter((t) =>
    [t.title, t.body[0], l ? fill(t.body[0], l) : ""].some((value) =>
      value.toLocaleLowerCase("pt-BR").includes(q.trim().toLocaleLowerCase("pt-BR")),
    ),
  );
  return (
    <div className="space-y-5">
      <p className="eyebrow">Biblioteca</p>
      <h1 className="text-3xl">
        Modelos de <em>abordagem</em>
      </h1>
      <form className="grid gap-3 md:grid-cols-[1fr_1fr_auto]">
        <label>
          Buscar modelos
          <input type="search" name="q" defaultValue={q} placeholder="Título ou texto" />
        </label>
        <label className="flex-1">
          Personalizar para
          <select name="lead" defaultValue={lead}>
            <option value="">Texto original</option>
            {leads.map((a) => (
              <option key={a.id} value={a.id}>
                {a.businessName}
              </option>
            ))}
          </select>
        </label>
        <button className="btn self-end">Buscar</button>
      </form>
      <p className="text-sm text-slate-500">
        {"Variáveis disponíveis · {{nome}}, {{negocio}}, {{cidade}}, {{servico}}"}
      </p>
      <Editor kind="message" />
      {!list.length && <p>Nenhum modelo encontrado para essa busca.</p>}
      {categories
        .filter((c) => !q.trim() || list.some((t) => t.category === c))
        .map((c) => (
          <section key={c}>
            <h2 className="section-title mb-3">{c}</h2>
            <div className="tiles">
              {list
                .filter((t) => t.category === c)
                .map((t) => {
                  const text = l ? fill(t.body[0], l) : t.body[0];
                  return (
                    <article className="card" key={t.id}>
                      <h3 className="font-bold">{t.title}</h3>
                      <p className="whitespace-pre-wrap my-4">{text}</p>
                      <Copy text={text} />
                      <Editor kind="message" t={t} />
                    </article>
                  );
                })}
            </div>
            {!list.some((t) => t.category === c) && (
              <p className="text-slate-500">Nenhum modelo nesta categoria.</p>
            )}
          </section>
        ))}
    </div>
  );
}
