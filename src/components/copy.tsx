"use client";
import { useState } from "react";
export function Copy({
  text,
  label = "Copiar",
  compact = false,
}: {
  text: string;
  label?: string;
  compact?: boolean;
}) {
  const [state, set] = useState("");
  return (
    <button
      type="button"
      className={compact ? "btn-light" : "btn"}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          set("Copiado!");
        } catch {
          set("Selecione e copie o texto acima");
        }
        setTimeout(() => set(""), 2300);
      }}
    >
      {state || label}
    </button>
  );
}
