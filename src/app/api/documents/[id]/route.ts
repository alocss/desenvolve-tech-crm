import { hasSession } from "@/lib/auth";
import { documentPdf } from "@/lib/document-pdf";
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await hasSession())) return new Response(null, { status: 401 });
  return documentPdf((await params).id);
}
