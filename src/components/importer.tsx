"use client";
import { useState, useTransition } from "react";
import { csvColumns, readSheet } from "@/lib/csv";
import { importRows } from "@/app/actions";
const fields = {
  businessName: ["Nome do negócio", "nome", "empresa", "negocio"],
  decisionMaker: ["Decisor", "responsavel"],
  whatsapp: ["WhatsApp", "celular", "telefone"],
  instagramUsername: ["Instagram", "insta", "@"],
  city: ["Cidade"],
  segment: ["Segmento"],
};
const normalize = (v: string) =>
  v
    .normalize("NFD")
    .toLowerCase()
    .replace(/[^a-z@]/g, "");
export function Importer() {
  const [text, set] = useState(""),
    [rows, show] = useState<string[][]>([]),
    [message, say] = useState(""),
    [busy, start] = useTransition();
  const [header, setHeader] = useState(true);
  function change(t: string) {
    set(t);
    show([]);
    say("");
  }
  function preview() {
    try {
      const data = readSheet(text);
      if (data.length <= Number(header) || data.length > 5000 + Number(header))
        throw Error("Informe entre 1 e 5.000 linhas de dados.");
      show(data);
      say("");
    } catch (e) {
      say((e as Error).message);
    }
  }
  const columns = header ? rows[0] : rows[0]?.map((_, i) => "Coluna " + (i + 1));
  return (
    <section className="card space-y-4">
      <label>
        CSV ou TSV
        <input
          type="file"
          accept=".csv,.tsv,.txt"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (file) change(await file.text());
          }}
        />
      </label>
      <label>
        Ou cole a planilha
        <textarea
          rows={5}
          value={text}
          placeholder="Negócio, Decisor, WhatsApp, Instagram, Cidade, Segmento"
          onChange={(e) => change(e.target.value)}
        />
      </label>
      <label className="actions">
        <input
          className="w-auto"
          type="checkbox"
          checked={header}
          onChange={(e) => {
            setHeader(e.target.checked);
            show([]);
          }}
        />
        A primeira linha contém títulos
      </label>
      <button className="btn-light" onClick={preview}>
        Mapear colunas
      </button>
      {rows.length > 0 && (
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const map = Object.keys(fields)
              .map((k) => [k, Number(f.get(k))] as const)
              .filter(([, i]) => i >= 0);
            if (new Set(map.map(([, i]) => i)).size !== map.length)
              return say("Escolha uma coluna diferente para cada campo.");
            const data = rows
              .slice(Number(header))
              .map((r) => ({
                ...Object.fromEntries(
                  columns.flatMap((c, i) =>
                    Object.keys(fields).includes(c) || !csvColumns.some((k) => k === c) ? [] : [[c, r[i]]],
                  ),
                ),
                ...Object.fromEntries(map.map(([k, i]) => [k, r[i]])),
              }));
            start(async () => {
              try {
                const result = await importRows(data);
                say(result);
                show([]);
              } catch {
                say("A importação falhou. Confira o tamanho e os dados do arquivo.");
              }
            });
          }}
        >
          <div className="grid gap-3 sm:grid-cols-2">
            {Object.entries(fields).map(([k, aliases]) => (
              <label key={k}>
                {aliases[0]}
                <select
                  name={k}
                  required={k === "businessName"}
                  defaultValue={
                    columns.findIndex((c) => [k, ...aliases].some((a) => normalize(a) === normalize(c))) ===
                      -1 && k === "businessName"
                      ? ""
                      : columns.findIndex((c) => [k, ...aliases].some((a) => normalize(a) === normalize(c)))
                  }
                >
                  <option value={k === "businessName" ? "" : "-1"}>
                    {k === "businessName" ? "Selecione" : "Ignorar"}
                  </option>
                  {columns.map((c, i) => (
                    <option key={i} value={i}>
                      {c} · {rows[Number(header)][i]}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          <button className="btn" disabled={busy}>
            {busy ? "Importando…" : "Importar " + (rows.length - Number(header)) + " linhas"}
          </button>
        </form>
      )}
      <p role="status">{message}</p>
    </section>
  );
}
