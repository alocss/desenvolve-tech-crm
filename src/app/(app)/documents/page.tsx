import Link from "next/link";
import { db } from "@/lib/db";
import { Editor } from "@/components/library";
import { money, shortDate } from "@/lib/constants";
import { DocumentForm } from "@/components/document-form";
import { contracts } from "@/lib/document-text";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ lead?: string; template?: string }>;
}) {
  const params = await searchParams;
  const [list, leads, docs] = await Promise.all([
    db.template.findMany({ where: { kind: "doc" }, orderBy: { category: "desc" } }),
    db.lead.findMany({ include: { client: true }, orderBy: { businessName: "asc" } }),
    db.document.findMany({ orderBy: { createdAt: "desc" } }),
  ]);
  const rank = (id: string) =>
    id === "proposal" ? -1 : contracts.includes(id) ? contracts.indexOf(id) : contracts.length;
  list.sort((a, b) => rank(a.id) - rank(b.id));
  const l = leads.find((a) => a.id === params.lead);
  const t = list.find((a) => a.id === params.template) ?? list[0];
  const contract = t?.category === "contract";
  return (
    <div className="space-y-5">
      <p className="eyebrow">Documentos</p>
      <h1 className="text-3xl">
        Propostas e <em>contratos</em>
      </h1>
      <div className="actions">
        <Link
          href={{ pathname: "/documents/new", query: { type: "contract", lead: params.lead } }}
          className="btn"
        >
          Novo contrato · 21 cláusulas
        </Link>
        <Link
          href={{ pathname: "/documents/new", query: { type: "proposal", lead: params.lead } }}
          className="btn-light"
        >
          Nova proposta compartilhável
        </Link>
      </div>
      <section className="card">
        <h2 className="section-title mb-3">Gerar documento</h2>
        <form className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <label>
            Lead ou cliente
            <select required name="lead" defaultValue={l?.id ?? ""}>
              <option value="">Selecione</option>
              {leads.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.businessName}
                  {a.client ? " · Cliente" : ""}
                </option>
              ))}
            </select>
          </label>
          <label>
            Modelo
            <select name="template" defaultValue={t?.id}>
              {["Propostas", "Contratos", "Outros modelos de contrato"].map((group, i) => (
                <optgroup label={group} key={group}>
                  {list
                    .filter((a) =>
                      i === 0
                        ? a.category === "proposal"
                        : i === 1
                          ? contracts.includes(a.id)
                          : a.category === "contract" && !contracts.includes(a.id),
                    )
                    .map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.title}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
          </label>
          <button className="btn self-end">Preparar</button>
        </form>
        {l &&
          t &&
          (contract && !l.client ? (
            <p className="mt-3">Para gerar contrato, escolha um cliente convertido.</p>
          ) : (
            <DocumentForm
              key={l.id + t.id}
              lead={{
                id: l.id,
                businessName: l.businessName,
                decisionMaker: l.decisionMaker,
                city: l.city,
                offer: l.offer,
                client: l.client ? { service: l.client.service, amountCents: l.client.amountCents } : null,
              }}
              template={t}
              proposals={docs
                .filter((d) => d.leadId === l.id && !d.clientId && d.templateId !== "contract-21")
                .map(({ id, service, amountCents, createdAt, conditions, description, customer }) => ({
                  id,
                  service,
                  amountCents,
                  createdAt,
                  conditions,
                  description,
                  customer,
                }))}
            />
          ))}
      </section>
      <details className="card">
        <summary>Modelos editáveis</summary>
        <p className="text-sm mt-3">
          {
            "{{cliente}}, {{nome}}, {{negocio}}, {{cidade}}, {{servico}}, {{descricao}}, {{valor}}, {{condicoes}}, {{validade}}, {{prazo}}"
          }
        </p>
        {list.map((a) => (
          <div className="mt-4 border-t pt-3" key={a.id}>
            <b>{a.title}</b>
            <Editor t={a} kind="doc" />
          </div>
        ))}
      </details>
      <h2 className="section-title">Documentos gerados</h2>
      {!docs.length && <p>Escolha um lead e um modelo para gerar o primeiro PDF.</p>}
      {docs.map((d) => (
        <article className="card actions justify-between" key={d.id}>
          <div>
            <span className="tag">
              {d.clientId || d.templateId === "contract-21" ? "Contrato" : "Proposta"} ·{" "}
              {shortDate(d.createdAt)}
            </span>
            <h3 className="font-bold mt-2">
              {d.customer} · {d.service}
            </h3>
            {d.title}
          </div>
          <b>{money(d.amountCents)}</b>
          {!!d.details && (
            <Link className="btn-light" href={"/documents/view/" + d.id}>
              {d.publicToken ? "Link publicado" : "Visualizar"}
            </Link>
          )}
          <a className="btn" href={"/api/documents/" + d.id}>
            Baixar PDF
          </a>
        </article>
      ))}
    </div>
  );
}
