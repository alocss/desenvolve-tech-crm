import { db } from "./db";
import { authorize, badJson, jsonBody } from "./api";
import { Conflict } from "./cadence";
import { changeDay, createRound, editRound, getDay, progress } from "./sprints";
import { generate, publish, changeTerms, structuredContract, structuredProposal } from "./issuing";
import { documentPdf } from "./document-pdf";
import { updatePrompt } from "./forms";
import { z } from "zod";
import { Prisma, type Template } from "@prisma/client";

const json = (data: unknown, status = 200) => Response.json(data, { status });
const missing = () => json({ error: "Rota ou registro não encontrado" }, 404);
const prompt = ({ id, title, category, niche, body }: Template) => ({
  id,
  title,
  category,
  niche,
  prompt: body[0],
});
const query = z.object({
  limit: z.coerce.number().int().min(1).max(500).default(100),
  cursor: z.string().min(1).optional(),
  leadId: z.string().optional(),
  clientId: z.string().optional(),
  search: z.string().optional(),
});
export function extendedRoute(area: "accelerator" | "contracts" | "proposals" | "prompts") {
  return async function handle(req: Request, { params }: { params: Promise<{ path?: string[] }> }) {
    const denied = await authorize(req);
    if (denied) return denied;
    try {
      const path = (await params).path ?? [];
      const [id, sub, num] = path,
        method = req.method;
      const { limit, cursor, leadId, clientId, search } = query.parse(
        Object.fromEntries(new URL(req.url).searchParams),
      );
      const page = {
        take: limit + 1,
        orderBy: { id: "asc" as const },
        ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      };
      const results = (items: { id: string }[]) =>
        json({ items: items.slice(0, limit), nextCursor: items.length > limit ? items[limit - 1].id : null });
      if (area === "accelerator") {
        if (!id && method === "GET") return results(await db.sprint.findMany(page));
        if (!id && method === "POST") return json(await createRound(await jsonBody(req)), 201);
        if (id && path.length === 1 && method === "PATCH")
          return json(await editRound(id, await jsonBody(req)));
        if (id && path.length <= 2 && (!sub || sub === "progress" || sub === "days") && method === "GET")
          return json(await progress(id));
        if (id && sub === "days" && path.length === 3) {
          const n = z.coerce.number().int().min(1).max(31).parse(num);
          if (method === "GET") return json(await getDay(id, n));
          if (method === "PATCH" || method === "POST")
            return json(await changeDay(id, n, await jsonBody(req)));
        }
        return missing();
      }
      if (path.length > 2) return missing();
      if (area === "prompts") {
        if (sub) return missing();
        if (!id && method === "GET")
          return results(
            (
              await db.template.findMany({
                ...page,
                where: { kind: "prompt", title: { contains: search ?? "", mode: "insensitive" } },
              })
            ).map(prompt),
          );
        if (id && method === "GET")
          return json(prompt(await db.template.findUniqueOrThrow({ where: { id, kind: "prompt" } })));
        if (id && method === "PATCH") return json(prompt(await updatePrompt(id, await jsonBody(req))));
        return missing();
      }
      const contract = area === "contracts";
      if (contract && id === "clauses" && !sub) {
        if (method === "GET")
          return json((await db.template.findUniqueOrThrow({ where: { id: "terms-21" } })).body);
        if (method === "PUT") return json((await changeTerms(await jsonBody(req))).body);
      }
      const where: Prisma.DocumentWhereInput = contract
        ? { OR: [{ clientId: { not: null } }, { templateId: structuredContract }] }
        : { clientId: null, OR: [{ templateId: null }, { templateId: { not: structuredContract } }] };
      if (!id && method === "GET")
        return results(
          await db.document.findMany({
            ...page,
            where: {
              ...where,
              leadId,
              ...(contract ? { clientId } : {}),
              title: { contains: search ?? "", mode: "insensitive" },
            },
          }),
        );
      if (!id && method === "POST") return json(await generate(contract, await jsonBody(req)), 201);
      if (!id) return missing();
      if (!contract && sub === "publish" && (method === "POST" || method === "DELETE"))
        return json(await publish(id, method === "POST"));
      if (method === "GET") {
        const d = await db.document.findFirstOrThrow({ where: { ...where, id } });
        if (sub === "pdf") return await documentPdf(id);
        if (!sub) return json(d);
      }
      return missing();
    } catch (e) {
      if (e instanceof Conflict) return json({ error: e.message }, 409);
      if (e instanceof Prisma.PrismaClientKnownRequestError && ["P2034", "P2003"].includes(e.code))
        return json({ error: "Conflito de alteração ou vínculo" }, 409);
      return badJson(e);
    }
  };
}
