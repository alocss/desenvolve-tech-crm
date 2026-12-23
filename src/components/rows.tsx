"use client";
import { useState } from "react";
type Step = { day: number; title: string; text?: string | null };
export function Rows({ steps, values, label }: { steps?: Step[]; values?: string[]; label: string }) {
  const [rows, set] = useState(
    () => steps ?? (values ?? [""]).map((text, i) => ({ day: i + 1, title: "", text })),
  );
  function move(index: number, offset: number) {
    const next = [...rows];
    const [row] = next.splice(index, 1);
    next.splice(index + offset, 0, row);
    set(next);
  }
  return (
    <div className="space-y-3">
      {rows.map((r, i) => (
        <fieldset className="space-y-2 min-w-0" key={i}>
          <legend className="font-bold text-sm">
            {label} {i + 1}
          </legend>
          {steps && (
            <div className="flex gap-2">
              <label className="w-24">
                Dia
                <input
                  required
                  type="number"
                  name="day"
                  min={i ? rows[i - 1].day + 1 : 1}
                  max={3650}
                  value={r.day || ""}
                  onChange={(e) =>
                    set(rows.map((a, j) => (j === i ? { ...a, day: Number(e.target.value) } : a)))
                  }
                />
              </label>
              <label className="flex-1">
                Ação
                <input
                  required
                  name="title"
                  maxLength={160}
                  value={r.title}
                  onChange={(e) => set(rows.map((a, j) => (j === i ? { ...a, title: e.target.value } : a)))}
                />
              </label>
            </div>
          )}
          <textarea
            aria-label={label + " " + (i + 1)}
            name={steps ? "text" : "body"}
            placeholder={steps ? "Texto sugerido (opcional)" : label}
            required={!steps}
            maxLength={5000}
            value={r.text ?? ""}
            onChange={(e) => set(rows.map((a, j) => (j === i ? { ...a, text: e.target.value } : a)))}
          />
          {label === "Story" && rows.length > 1 && (
            <div className="actions">
              <button
                className="btn-light disabled:opacity-40"
                type="button"
                aria-label={"Subir story " + (i + 1)}
                disabled={!i}
                onClick={() => move(i, -1)}
              >
                ↑ Subir
              </button>
              <button
                className="btn-light disabled:opacity-40"
                type="button"
                aria-label={"Descer story " + (i + 1)}
                disabled={i === rows.length - 1}
                onClick={() => move(i, 1)}
              >
                ↓ Descer
              </button>
            </div>
          )}
          {rows.length > 1 && (
            <button
              className="text-sm underline"
              type="button"
              onClick={() => set(rows.filter((_, j) => j !== i))}
            >
              Remover {label.toLowerCase()}
            </button>
          )}
        </fieldset>
      ))}
      <button
        className="btn-light"
        type="button"
        disabled={rows.length >= 100}
        onClick={() => set([...rows, { day: rows[rows.length - 1].day + 1, title: "", text: "" }])}
      >
        + {label}
      </button>
    </div>
  );
}
