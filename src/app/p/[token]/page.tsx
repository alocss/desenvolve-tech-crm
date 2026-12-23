import { db } from "@/lib/db";
import { savedSections, structuredProposal } from "@/lib/issuing";
import { CommercialView } from "@/components/commercial-view";
import { notFound } from "next/navigation";
export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false }, referrer: "no-referrer" as const };
export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const d = await db.document.findUnique({
    where: { publicToken: token, templateId: structuredProposal },
    select: { details: true },
  });
  if (!d) notFound();
  return (
    <main className="wrap public-page space-y-4">
      <CommercialView blocks={savedSections(d.details)} contract={false} />
      <a className="btn-light" href={"/p/" + token + "/pdf"}>
        Baixar PDF
      </a>
    </main>
  );
}
