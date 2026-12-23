import { documentPdf } from "@/lib/document-pdf";
import { structuredProposal } from "@/lib/issuing";
import { db } from "@/lib/db";
export async function GET(_: Request, { params }: { params: Promise<{ token: string }> }) {
  const d = await db.document.findUnique({
    where: { publicToken: (await params).token, templateId: structuredProposal },
    select: { id: true },
  });
  return d ? documentPdf(d.id) : new Response(null, { status: 404 });
}
