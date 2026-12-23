"use client";
import { Trash2 } from "lucide-react";
import { deleteLeadAction } from "@/app/actions";

export function DeleteLead({ id, name }: { id: string; name: string }) {
  return <form action={deleteLeadAction.bind(null, id)} onSubmit={event => {
    if (!window.confirm(`Excluir “${name}” e todas as suas interações? Esta ação é permanente.`)) event.preventDefault();
  }}>
    <button type="submit" className="inline-flex items-center gap-2 text-sm font-semibold text-red-700 hover:underline">
      <Trash2 size={15}/> Excluir lead
    </button>
  </form>;
}
