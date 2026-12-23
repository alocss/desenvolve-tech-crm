import { db } from "@/lib/db";
import { dateTime } from "@/lib/constants";
import { revokeApiKeyAction } from "@/app/actions";
import { KeyForm } from "@/components/key-form";
export default async function Settings() {
  const keys = await db.apiKey.findMany({ orderBy: { createdAt: "desc" } });
  return <div className="mx-auto max-w-3xl space-y-5"><div><p className="text-sm font-semibold uppercase tracking-widest text-brand">Integrações</p><h1 className="text-3xl font-bold">Configurações</h1></div><a className="btn-light" href="/settings/clauses">Cláusulas de contratos</a><section className="card space-y-4"><h2 className="section-title">Chaves da API</h2><p className="text-sm text-slate-500">Use uma chave por integração. O sistema só guarda o hash. Revogue imediatamente uma chave comprometida.</p><KeyForm /><div className="divide-y">{keys.map(key => <div key={key.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"><div><b>{key.label}</b> <code className="text-xs text-slate-500">{key.prefix}…</code><p className="text-xs text-slate-500">Criada em {dateTime(key.createdAt)} · Último uso: {dateTime(key.lastUsedAt)}</p></div>{key.revokedAt ? <span className="text-xs text-slate-500">Revogada</span> : <form action={revokeApiKeyAction.bind(null, key.id)}><button className="text-xs font-semibold text-red-700">Revogar</button></form>}</div>)}</div></section><section className="card text-sm"><h2 className="section-title mb-2">Documentação</h2><p>Contrato da API em <a className="font-semibold text-brand" href="/api/docs">/api/docs</a>.</p></section></div>;
}
