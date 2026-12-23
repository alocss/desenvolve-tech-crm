import Link from "next/link";
import { CommercialForm } from "@/components/commercial-form";
import { db } from "@/lib/db";
import { segmentLabels } from "@/lib/constants";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; lead?: string }>;
}) {
  const { type, lead } = await searchParams,
    contract = type === "contract";
  const leads = await db.lead.findMany({
    orderBy: { businessName: "asc" },
    select: {
      id: true,
      businessName: true,
      decisionMaker: true,
      whatsapp: true,
      category: true,
      segment: true,
      offer: true,
      client: { select: { amountCents: true, service: true } },
    },
  });
  const terms = contract ? await db.template.findUniqueOrThrow({ where: { id: "terms-21" } }) : null;
  return (
    <div className="space-y-4">
      <Link className="eyebrow" href="/documents">
        ← Documentos
      </Link>
      <h1 className="text-3xl">{contract ? "Contrato de serviços" : "Proposta comercial"}</h1>
      {contract && (
        <p>
          Revise a minuta antes de assinar.{" "}
          <Link href="/settings/clauses" className="underline">
            Configurar 21 cláusulas
          </Link>
        </p>
      )}
      <CommercialForm
        contract={contract}
        chosen={lead}
        clauses={terms?.body ?? []}
        leads={leads.map((l) => ({ ...l, segment: segmentLabels[l.segment] }))}
      />
    </div>
  );
}
