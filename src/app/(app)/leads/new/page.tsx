import Link from "next/link";
import { createLeadAction } from "@/app/actions";
import { LeadFields } from "@/components/lead-fields";
export default function NewLead() { return <div className="mx-auto max-w-3xl space-y-4"><Link href="/" className="text-sm text-brand">← Voltar ao painel</Link><h1 className="text-3xl font-bold">Novo lead</h1><form action={createLeadAction} className="card space-y-5"><LeadFields /><button className="btn">Salvar lead</button></form></div>; }
