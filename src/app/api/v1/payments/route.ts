import { authorize, apiError } from "@/lib/api";
import { listPayments, paymentQuery } from "@/lib/services";

export async function GET(request: Request) {
  const denied = await authorize(request); if (denied) return denied;
  const query = paymentQuery.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!query.success) return Response.json({ error: "Parâmetros inválidos", details: query.error.flatten() }, { status: 400 });
  try { return Response.json(await listPayments(query.data)); }
  catch (error) { return apiError(error); }
}
