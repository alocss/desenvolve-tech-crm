import { authorize, badJson } from "@/lib/api";
import { db } from "@/lib/db";
import { Conflict, ordered, queue, saveSequence, sequences, touch } from "@/lib/cadence";
import { Prisma } from "@prisma/client";
async function handle(req: Request, { params }: { params: Promise<{ path?: string[] }> }) {
  const denied = await authorize(req);
  if (denied) return denied;
  const [id, part, extra] = (await params).path ?? [];
  const method = req.method;
  try {
    if (!extra) {
      if (!id && method === "GET") return Response.json(await sequences());
      if (!id && method === "POST")
        return Response.json(await saveSequence(await req.json()), { status: 201 });
      if (id === "queue" && !part && method === "GET") return Response.json(await queue());
      if (id === "leads" && part && method === "POST")
        return Response.json(await touch(part, await req.json()));
      if (id && (!part || part === "steps")) {
        if (method === "GET") {
          const c = await db.cadence.findUniqueOrThrow({ where: { id }, include: { steps: ordered } });
          return Response.json(part ? c.steps : c);
        }
        if (!part && method === "PATCH") return Response.json(await saveSequence(await req.json(), id));
        if (part && method === "PUT")
          return Response.json((await saveSequence({ steps: (await req.json()) ?? null }, id)).steps);
        if (!part && method === "DELETE") {
          await db.cadence.delete({ where: { id } });
          return new Response(null, { status: 204 });
        }
      }
    }
    return Response.json({ error: "Rota inválida" }, { status: 404 });
  } catch (e) {
    if (
      e instanceof Conflict ||
      (e instanceof Prisma.PrismaClientKnownRequestError && ["P2003", "P2034"].includes(e.code))
    )
      return Response.json(
        { error: e instanceof Conflict ? e.message : "Sequência em uso ou modificada" },
        { status: 409 },
      );
    return badJson(e);
  }
}
export { handle as GET, handle as POST, handle as PATCH, handle as PUT, handle as DELETE };
