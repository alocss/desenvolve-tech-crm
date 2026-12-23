"use client";
import { useEffect, useState } from "react";
import { Copy } from "./copy";
export function ShareLink({ path }: { path: string }) {
  const [url, set] = useState("");
  useEffect(() => set(new URL(path, window.location.origin).href), [path]);
  return (
    <div className="actions">
      <a className="underline" href={path} target="_blank" rel="noreferrer">
        Abrir página pública
      </a>
      {url && <Copy label="Copiar link" text={url} />}
    </div>
  );
}
