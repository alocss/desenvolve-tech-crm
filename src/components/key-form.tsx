"use client";
import { useActionState } from "react";
import { generateApiKeyAction } from "@/app/actions";
export function KeyForm() {
  const [key, action, pending] = useActionState(generateApiKeyAction, null);
  return <div className="space-y-3"><form action={action} className="flex flex-wrap items-end gap-2"><label className="flex-1">Nome da integração<input name="label" className="mt-1" placeholder="Assistente de prospecção" /></label><button className="btn" disabled={pending}>{pending ? "Gerando..." : "Gerar chave"}</button></form>{key && <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm"><p className="mb-2 font-semibold">Copie a chave agora. Ela não será exibida novamente.</p><code className="block break-all select-all">{key}</code></div>}</div>;
}
