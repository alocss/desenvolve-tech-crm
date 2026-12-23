import { Signals } from "./signals";
import { Lead } from "@prisma/client";
import { segmentLabels, stageLabels } from "@/lib/constants";
export function LeadFields({ lead }: { lead?: Lead }) {
  const fields: { name: keyof Lead; label: string; type?: string }[] = [
    { name: "businessName", label: "Nome do negócio" },
    { name: "decisionMaker", label: "Responsável/decisor" },
    { name: "category", label: "Profissão/categoria" },
    { name: "city", label: "Cidade" },
    { name: "neighborhood", label: "Bairro" },
    { name: "instagramUsername", label: "Instagram (@)" },
    { name: "instagramUrl", label: "Link do Instagram", type: "url" },
    { name: "followerCount", label: "Seguidores", type: "number" },
    { name: "whatsapp", label: "WhatsApp" },
    { name: "phone", label: "Telefone" },
    { name: "secondaryWhatsapp", label: "Segundo WhatsApp" },
    { name: "demoUrl", label: "Link da demonstração", type: "url" },
    { name: "currentWebsite", label: "Site atual", type: "url" },
    { name: "currentTool", label: "Ferramenta atual" },
    { name: "hook", label: "Gancho da abordagem" },
    { name: "offer", label: "Oferta relacionada" },
  ];
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {fields.slice(0, 2).map((f) => (
        <label key={f.name}>
          {f.label}
          <input
            className="mt-1"
            name={f.name}
            type={f.type ?? "text"}
            required={f.name === "businessName"}
            defaultValue={String(lead?.[f.name] ?? "")}
          />
        </label>
      ))}
      <label>
        Segmento
        <select name="segment" defaultValue={lead?.segment ?? "OTHER"} className="mt-1">
          {Object.entries(segmentLabels).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </label>
      {lead && (
        <label>
          Etapa
          <select name="stage" defaultValue={lead.stage} className="mt-1">
            {Object.entries(stageLabels).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
      )}
      {fields.slice(2).map((f) => (
        <label key={f.name}>
          {f.label}
          <input
            className="mt-1"
            name={f.name}
            type={f.type ?? "text"}
            min={f.type === "number" ? 0 : undefined}
            defaultValue={String(lead?.[f.name] ?? "")}
          />
        </label>
      ))}
      <Signals initial={lead?.signals ?? []} />
      <label>
        Próximo follow-up
        <input
          className="mt-1"
          name="nextFollowupAt"
          type="datetime-local"
          defaultValue={
            lead?.nextFollowupAt
              ? new Date(lead.nextFollowupAt.getTime() - 3 * 3600000).toISOString().slice(0, 16)
              : ""
          }
        />
      </label>
      <label className="sm:col-span-2">
        Observações
        <textarea className="mt-1 min-h-24" name="notes" defaultValue={lead?.notes ?? ""} />
      </label>
    </div>
  );
}
