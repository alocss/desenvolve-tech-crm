import { db } from "@/lib/db";
import { savedSections, structuredProposal } from "@/lib/issuing";
import { publishAction } from "@/app/commercial-actions";
import { CommercialView } from "@/components/commercial-view";
import { ShareLink } from "@/components/share-link";
import { notFound } from "next/navigation";
import Link from "next/link";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const d = await db.document.findUnique({ where: { id } });
  if (!d?.details) notFound();
  const proposal = d.templateId === structuredProposal;
  return (
    <div className="public-page space-y-5">
      <Link className="eyebrow" href="/documents">
        ← Documentos
      </Link>
      <div className="actions">
        <a className="btn-light" href={"/api/documents/" + id}>
          Baixar PDF
        </a>
        {proposal && (
          <form action={publishAction.bind(null, id, !d.publicToken)}>
            <button className="btn">{d.publicToken ? "Desativar link" : "Publicar proposta"}</button>
          </form>
        )}
      </div>
      {d.publicToken && <ShareLink path={"/p/" + d.publicToken} />}
      <CommercialView contract={!proposal} blocks={savedSections(d.details)} />
    </div>
  );
}
