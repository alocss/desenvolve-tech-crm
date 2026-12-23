"use client";
import { useState, useTransition } from "react";
import {
  checkFields,
  contractGroups,
  proposalGroups,
  dates,
  isNumeric,
  sections,
  services,
  type Fields,
} from "@/lib/commercial";
import { generateAction } from "@/app/commercial-actions";
import { shortDate } from "@/lib/constants";
import { today } from "@/lib/plan";
type Lead = {
  id: string;
  businessName: string;
  decisionMaker: string | null;
  whatsapp: string | null;
  category: string | null;
  offer: string | null;
  segment: string;
  client: { amountCents: number; service: string } | null;
};
export function CommercialForm({
  contract,
  leads,
  clauses,
  chosen,
}: {
  contract: boolean;
  leads: Lead[];
  clauses: string[];
  chosen?: string;
}) {
  const [id, setId] = useState(chosen || "");
  const lead = leads.find((l) => l.id === id);
  return (
    <div className="stack">
      <label>
        Lead ou cliente
        <select value={id} onChange={(e) => setId(e.target.value)}>
          <option value="">Escolha um negócio</option>
          {leads.map((l) => (
            <option key={l.id} value={l.id}>
              {l.businessName}
              {l.client ? " · Cliente" : ""}
            </option>
          ))}
        </select>
      </label>
      {lead && <Draft key={id} lead={lead} contract={contract} clauses={clauses} />}
    </div>
  );
}
function Draft({ lead, contract, clauses }: { lead: Lead; contract: boolean; clauses: string[] }) {
  const [v, set] = useState<Fields>({
    customer: lead.decisionMaker || lead.businessName,
    company: lead.businessName,
    segment: lead.category || lead.segment,
    phone: lead.whatsapp || "",
    amountCents: lead.client ? String(lead.client.amountCents) : "",
    depositCents: "0",
    installments: "1",
    serviceType: services[0],
    scope: lead.client?.service || lead.offer || "",
    project: lead.client?.service || lead.offer || "",
    signDate: today(),
    provider: "Desenvolve Tech",
    about: "A Desenvolve Tech conduz o projeto com validações por etapa e acompanhamento direto.",
    portfolio: "Somente com autorização escrita do cliente.",
  });
  const [custom, setCustom] = useState(false),
    [error, fail] = useState(""),
    [busy, run] = useTransition();
  function change(k: string, value: string) {
    set((old) => ({ ...old, [k]: value }));
  }
  return (
    <form
      className="grid gap-5 items-start lg:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault();
        try {
          const fields = checkFields(contract, v);
          fail("");
          run(async () => {
            await generateAction(contract, { leadId: lead.id, fields });
          });
        } catch {
          fail("Revise os dados, a entrada, as datas e os links HTTPS. O WhatsApp deve incluir o DDD.");
        }
      }}
    >
      <div className="space-y-4 min-w-0">
        {Object.entries(contract ? contractGroups : proposalGroups).map(([group, fields]) => (
          <fieldset className="card stack" key={group}>
            <legend className="font-bold">{group}</legend>
            {Object.entries(fields as Record<string, string>).map(([k, title]) => {
              const numeric = isNumeric(k),
                currency = k.endsWith("Cents");
              return (
                <label key={k}>
                  {title}
                  {k === "serviceType" && (
                    <select
                      value={custom ? "Outros serviços" : v.serviceType}
                      onChange={(e) => {
                        const free = e.target.value === "Outros serviços";
                        setCustom(free);
                        change(k, free ? "" : e.target.value);
                      }}
                    >
                      {services.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  )}
                  {k === "serviceType" && !custom ? null : [
                      "included",
                      "excluded",
                      "about",
                      "proof",
                      "pain",
                      "scope",
                      "payment",
                      "license",
                      "penalty",
                      "promise",
                    ].includes(k) ? (
                    <textarea
                      name={k}
                      maxLength={5000}
                      required
                      value={v[k] ?? ""}
                      onChange={(e) => change(k, e.target.value)}
                    />
                  ) : (
                    <input
                      key={k}
                      name={k}
                      required
                      placeholder={k === "serviceType" ? "Descreva o serviço" : undefined}
                      type={
                        numeric
                          ? "number"
                          : dates.includes(k)
                            ? "date"
                            : k.toLowerCase().endsWith("email")
                              ? "email"
                              : "text"
                      }
                      min={numeric ? (k === "installments" ? 1 : 0) : undefined}
                      step={numeric ? (currency ? "0.01" : "1") : undefined}
                      defaultValue={currency && v[k] ? (+v[k] / 100).toFixed(2) : (v[k] ?? "")}
                      onChange={(e) =>
                        change(
                          k,
                          currency && e.target.value
                            ? String(Math.round(Number(e.target.value) * 100))
                            : e.target.value,
                        )
                      }
                    />
                  )}
                </label>
              );
            })}
          </fieldset>
        ))}
      </div>
      <div className="space-y-4 min-w-0 lg:sticky lg:top-24">
        <h2 className="section-title">Prévia</h2>
        <div className="lg:max-h-[65vh] lg:overflow-y-auto">
          <CommercialView
            contract={contract}
            blocks={sections(contract, v, clauses, shortDate(new Date()))}
          />
        </div>
        {error && <p role="alert">{error}</p>}
        <button disabled={busy} className="btn">
          {contract ? "Gerar e salvar contrato" : "Gerar proposta"}
        </button>
      </div>
    </form>
  );
}
import { CommercialView } from "./commercial-view";
