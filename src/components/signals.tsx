"use client";
import { useState } from "react";
const suggestions = [
  "Sem site",
  "Tem site",
  "Insta ativo",
  "Roda anúncio",
  "Link quebrado",
  "Usa concorrente",
  "Sem WhatsApp",
];
export function Signals({ initial }: { initial: string[] }) {
  const [list, set] = useState(initial);
  const [draft, type] = useState("");
  function add() {
    const value = draft.trim();
    if (value && !list.includes(value) && list.length < 50) set([...list, value]);
    type("");
  }
  return (
    <fieldset className="sm:col-span-2 min-w-0 space-y-2">
      <legend className="text-sm font-semibold">Sinais de qualificação</legend>
      <div className="actions">
        {Array.from(new Set([...list, ...suggestions])).map((s) => {
          const selected = list.includes(s);
          return (
            <button
              type="button"
              key={s}
              className={"tag " + (selected ? "border border-current" : "opacity-75")}
              aria-pressed={selected}
              disabled={!selected && list.length >= 50}
              onClick={() => set(selected ? list.filter((v) => v !== s) : [...list, s])}
            >
              {selected ? "✓ " : "+ "}
              {s}
            </button>
          );
        })}
      </div>
      {list.map((s) => (
        <input key={s} type="hidden" name="signals" value={s} />
      ))}
      <div className="actions">
        <input
          aria-label="Novo sinal"
          className="flex-1"
          name="signals"
          placeholder="Novo sinal"
          value={draft}
          disabled={list.length >= 50}
          maxLength={50}
          onChange={(e) => type(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
        />
        <button type="button" className="btn-light" onClick={add}>
          Adicionar
        </button>
      </div>
    </fieldset>
  );
}
