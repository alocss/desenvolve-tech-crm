"use client";
import { useActionState } from "react";
import { submitAnswers } from "@/app/form-actions";
export function PublicBrief({
  token,
  questions,
  controls,
}: {
  token: string;
  questions: string[];
  controls: string[];
}) {
  const [result, submit, busy] = useActionState(submitAnswers.bind(null, token), "");
  if (result === "ok") return <p className="card">Respostas recebidas. Obrigado!</p>;
  return (
    <form
      action={submit}
      className="card stack"
      onSubmit={(e) => {
        const groups = e.currentTarget.querySelectorAll("fieldset");
        for (const group of Array.from(groups))
          if (!group.querySelector(":checked")) {
            e.preventDefault();
            const first = group.querySelector("input")!;
            first.setCustomValidity("Escolha ao menos uma opção.");
            first.reportValidity();
            return;
          }
      }}
    >
      {questions.map((q, i) => {
        const [type, ...options] = (controls[i] || "long").split("|");
        const name = "a" + i;
        if (type === "many")
          return (
            <fieldset key={i} onChange={(e) => e.currentTarget.querySelector("input")!.setCustomValidity("")}>
              <legend className="font-semibold">
                {i + 1}. {q} · Marque uma ou mais
              </legend>
              {options.map((opt) => (
                <label key={opt}>
                  <input type="checkbox" name={name} value={opt} />
                  {opt}
                </label>
              ))}
            </fieldset>
          );
        return (
          <label key={i}>
            {i + 1}. {q}
            {type === "one" ? (
              <select name={name} required>
                <option value="">Selecione</option>
                {options.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            ) : type === "long" ? (
              <textarea name={name} required maxLength={6000} />
            ) : (
              <input
                type={type}
                name={name}
                maxLength={6000}
                pattern={type === "url" ? "https?://.*" : undefined}
                required
              />
            )}
          </label>
        );
      })}
      {result && <p role="alert">{result}</p>}
      <button disabled={busy} className="btn">
        Enviar respostas
      </button>
    </form>
  );
}
