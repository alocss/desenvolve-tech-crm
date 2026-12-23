"use client";
import { useState } from "react";
import type { Template, Document } from "@prisma/client";
import { documentAction } from "@/app/work";
import { documentText } from "@/lib/document-text";
import type { Contact } from "@/lib/personalize";
import { money, shortDate } from "@/lib/constants";
type LeadInfo = Contact & { id: string; client: { service: string; amountCents: number } | null };
export function DocumentForm({
  lead,
  template,
  proposals,
}: {
  lead: LeadInfo;
  template: Template;
  proposals: Pick<
    Document,
    "id" | "service" | "amountCents" | "createdAt" | "conditions" | "description" | "customer"
  >[];
}) {
  const contract = template.category === "contract";
  const [customer, setCustomer] = useState(lead.businessName);
  const [service, setService] = useState(lead.client?.service || lead.offer || "");
  const [description, setDescription] = useState("");
  const [conditions, setConditions] = useState("");
  const [deadline, setDeadline] = useState("");
  const [validity, setValidity] = useState("");
  const [amount, setAmount] = useState(lead.client ? (lead.client.amountCents / 100).toFixed(2) : "");
  const [clauses, setClauses] = useState(template.body[0]);
  const amountCents = Math.round(Number(amount) * 100);
  const preview = documentText(template.body[0], lead, {
    customer,
    service,
    description,
    conditions,
    deadline,
    validity,
    amountCents,
    clauses,
  });
  return (
    <form action={documentAction} className="stack">
      <h2 className="section-title">
        {template.title} · {lead.businessName}
      </h2>
      <input type="hidden" name="leadId" value={lead.id} />
      <input type="hidden" name="template" value={template.id} />
      <div className="grid gap-6 items-start lg:grid-cols-2">
        <div className="grid gap-3 min-w-0">
          {template.id === "acceptance" && proposals.length > 0 && (
            <label>
              Preencher com proposta
              <select
                defaultValue=""
                onChange={(e) => {
                  const p = proposals.find((x) => x.id === e.target.value);
                  if (!p) return;
                  setCustomer(p.customer);
                  setService(p.service);
                  setAmount((p.amountCents / 100).toFixed(2));
                  setDescription(
                    "Proposta de " + shortDate(p.createdAt) + " · " + p.id + "\n" + p.description,
                  );
                  setConditions(p.conditions);
                }}
              >
                <option value="" disabled>
                  Escolha uma proposta
                </option>
                {proposals.map((p) => (
                  <option key={p.id} value={p.id}>
                    {shortDate(p.createdAt)} · {p.service} · {money(p.amountCents)}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label>
            Cliente
            <input name="customer" required value={customer} onChange={(e) => setCustomer(e.target.value)} />
          </label>
          <label>
            Serviço
            <input name="service" required value={service} onChange={(e) => setService(e.target.value)} />
          </label>
          <label>
            Valor (R$)
            <input
              name="amount"
              required
              type="number"
              min="0"
              step="0.01"
              max="21474836.47"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </label>
          {contract ? (
            <label>
              Prazo ou vigência
              <input
                required
                name="deadline"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                placeholder="Ex. 30 dias após a aprovação"
              />
            </label>
          ) : (
            <label>
              Validade
              <input
                name="validity"
                required
                type="date"
                value={validity}
                onChange={(e) => setValidity(e.target.value)}
              />
            </label>
          )}
          <label>
            Descrição
            <textarea
              name="description"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </label>
          <label>
            Condições
            <textarea
              name="conditions"
              required
              value={conditions}
              onChange={(e) => setConditions(e.target.value)}
            />
          </label>
          <label>
            {contract ? "Cláusulas deste contrato" : "Texto desta proposta"}
            <textarea
              rows={12}
              name="clauses"
              required
              value={clauses}
              onChange={(e) => setClauses(e.target.value)}
            />
          </label>
          <p className="text-sm text-slate-500">
            As edições valem apenas para este documento. Confira a prévia antes de salvar.
          </p>
        </div>
        <aside className="card space-y-4 lg:sticky lg:top-24" aria-label="Prévia do documento">
          <p className="eyebrow">DT · Desenvolve Tech</p>
          <h3 className="section-title">
            {contract ? "Contrato · " : ""}
            {template.title}
          </h3>
          <p className="font-bold">
            {customer} / {service}
          </p>
          <p className="text-teal-700 font-semibold">
            {money(amountCents)}
            {contract
              ? deadline && " · Prazo " + deadline
              : preview.validity && " · Validade " + preview.validity}
          </p>
          <p className="whitespace-pre-wrap text-sm leading-relaxed">{preview.body}</p>
          {contract && (
            <div className="grid grid-cols-2 gap-4 pt-8 text-xs">
              <span className="border-t pt-2">Contratante</span>
              <span className="border-t pt-2">Desenvolve Tech</span>
            </div>
          )}
        </aside>
      </div>
      <button className="btn">Salvar e disponibilizar PDF</button>
    </form>
  );
}
