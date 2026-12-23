import { createBrief, shareBrief, updateModel } from "./forms";
import { Conflict } from "./cadence";
import { duplicateSequence } from "./stories";
import { z } from "zod";
import { Prisma, ProjectStatus, type Template } from "@prisma/client";
import { authorize, badJson, jsonBody } from "@/lib/api";
import { db } from "@/lib/db";
import { categories } from "@/lib/personalize";
import { issueDocument } from "@/lib/documents";
import { documentPdf } from "@/lib/document-pdf";

const nonempty = z.string().trim().min(1);
const lines = z.array(nonempty).min(1);
const message = z
  .object({ title: nonempty, category: z.enum(categories as [string, ...string[]]), text: nonempty })
  .strict();
const story = z
  .object({ title: nonempty, objective: nonempty, steps: z.array(nonempty.max(5000)).min(1).max(100) })
  .strict();
const project = z
  .object({
    clientId: nonempty,
    title: nonempty,
    status: z.nativeEnum(ProjectStatus).optional(),
    deadline: z
      .union([
        z
          .string()
          .date()
          .transform((v) => new Date(v + "T12:00:00-03:00")),
        z
          .string()
          .datetime({ offset: true })
          .transform((v) => new Date(v)),
      ])
      .nullish(),
  })
  .strict();
const briefing = z
  .object({ clientId: nonempty, title: nonempty, questions: lines, answers: z.array(z.string()).optional() })
  .strict();
const query = z.object({
  cursor: nonempty.optional(),
  limit: z.coerce.number().int().min(1).max(500).default(100),
  search: z.string().trim().max(300).optional(),
  category: nonempty.optional(),
  clientId: nonempty.optional(),
  leadId: nonempty.optional(),
  status: z.nativeEnum(ProjectStatus).optional(),
});
type Module = "templates" | "content" | "documents" | "briefings" | "projects";
type Context = { params: Promise<{ path?: string[] }> };
const kinds = { templates: "message", content: "story" } as const;
const json = (data: unknown, status = 200) => Response.json(data, { status });
const missing = () => json({ error: "Registro não encontrado" }, 404);
const invalid = (error: string) => json({ error }, 422);
function view(t: Template) {
  const { id, title, category, body } = t;
  return t.kind === "story"
    ? { id, title, objective: category, steps: body }
    : { id, title, category, text: body[0] };
}
async function list(resource: Module, params: URLSearchParams, models: boolean) {
  const { limit, cursor, search, clientId, leadId, category, status } = query.parse(
    Object.fromEntries(params),
  );
  const page = {
    take: limit + 1,
    orderBy: { id: "asc" as const },
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
  };
  function result<T extends { id: string }>(rows: T[]) {
    return json({ items: rows.slice(0, limit), nextCursor: rows.length > limit ? rows[limit - 1].id : null });
  }
  const title = search ? { contains: search, mode: "insensitive" as const } : undefined;
  if (models)
    return result(
      await db.template.findMany({
        ...page,
        where: { kind: resource === "documents" ? "doc" : "brief", category, title },
      }),
    );
  if (resource === "projects")
    return result(await db.project.findMany({ ...page, where: { clientId, title, status } }));
  if (resource === "briefings")
    return result(await db.brief.findMany({ ...page, where: { clientId, leadId, title } }));
  if (resource === "documents")
    return result(await db.document.findMany({ ...page, where: { clientId, leadId, title } }));
  // Substring search inside ordered text arrays without loading the whole library.
  const rows = await db.$queryRaw<Template[]>`SELECT id, kind, title, category, body FROM "Template"
 WHERE kind=${kinds[resource]}
 ${cursor ? Prisma.sql`AND id > ${cursor}` : Prisma.empty}
 ${category ? Prisma.sql`AND category = ${category}` : Prisma.empty}
 ${search ? Prisma.sql`AND strpos(lower(concat_ws(' ',title,category,array_to_string(body,' '))),lower(${search}))>0` : Prisma.empty}
 ORDER BY id ASC LIMIT ${limit + 1}`;
  return result(rows.map(view));
}
async function get(resource: Module, id: string) {
  switch (resource) {
    case "documents":
      return db.document.findUniqueOrThrow({ where: { id } });
    case "projects":
      return db.project.findUniqueOrThrow({ where: { id } });
    case "briefings":
      return db.brief.findUniqueOrThrow({ where: { id } });
    default:
      return view(await db.template.findUniqueOrThrow({ where: { id, kind: kinds[resource] } }));
  }
}
async function remove(resource: Exclude<Module, "documents">, id: string) {
  if (resource === "projects") await db.project.delete({ where: { id } });
  else if (resource === "briefings") await db.brief.delete({ where: { id } });
  else await db.template.delete({ where: { id, kind: kinds[resource] } });
  return new Response(null, { status: 204 });
}
async function write(resource: Module, input: unknown, id?: string) {
  const status = id ? 200 : 201;
  if (resource === "documents") return json(await issueDocument(input), 201);
  if (resource === "projects") {
    if (id)
      return json(
        await db.project.update({
          where: { id },
          data: project.omit({ clientId: true }).partial().parse(input),
        }),
      );
    return json(await db.project.create({ data: project.parse(input) }), 201);
  }
  if (resource === "briefings") {
    if (id) {
      const data = briefing.pick({ answers: true, title: true }).partial().parse(input);
      const old = await db.brief.findUniqueOrThrow({ where: { id } });
      if (data.answers && data.answers.length > old.questions.length)
        return invalid("Há mais respostas que perguntas.");
      return json(await db.brief.update({ where: { id }, data }));
    }
    return json(await createBrief(input), 201);
  }
  const kind = kinds[resource];
  if (id) {
    const where = { id, kind };
    if (kind === "message") {
      const { title, category, text } = message.partial().parse(input);
      return json(
        view(await db.template.update({ where, data: { title, category, body: text ? [text] : undefined } })),
      );
    }
    const { title, objective, steps } = story.partial().parse(input);
    return json(view(await db.template.update({ where, data: { title, category: objective, body: steps } })));
  }
  if (kind === "message") {
    const { title, category, text } = message.parse(input);
    return json(view(await db.template.create({ data: { kind, title, category, body: [text] } })), 201);
  }
  const { title, objective, steps } = story.parse(input);
  return json(
    view(await db.template.create({ data: { kind, title, category: objective, body: steps } })),
    201,
  );
}

export function resourceRoute(resource: Module) {
  return async function handle(req: Request, { params }: Context) {
    const denied = await authorize(req);
    if (denied) return denied;
    const { method } = req;
    const [id, sub, extra] = (await params).path ?? [];
    try {
      if (extra) return missing();
      if (resource === "briefings" && id && sub) {
        if (id === "templates" && method === "PATCH")
          return json(await updateModel(sub, await jsonBody(req)));
        if (sub === "link" && (method === "POST" || method === "DELETE"))
          return json(await shareBrief(id, method === "POST"));
        if (sub === "responses" && method === "GET")
          return json(
            await db.brief.findUniqueOrThrow({
              where: { id },
              select: {
                leadId: true,
                clientId: true,
                projectId: true,
                questions: true,
                answers: true,
                submittedAt: true,
              },
            }),
          );
      }
      if (sub) {
        if (id && resource === "documents" && sub === "pdf" && method === "GET") return await documentPdf(id);
        if (id && resource === "content" && sub === "duplicate" && method === "POST") {
          const t = await duplicateSequence(id);
          return json(view(t), 201);
        }
        return missing();
      }
      const models = id === "templates" && (resource === "documents" || resource === "briefings");
      if (method === "GET")
        return !id || models
          ? await list(resource, new URL(req.url).searchParams, models)
          : json(await get(resource, id));
      if (!id && method === "POST") return await write(resource, await jsonBody(req));
      if (id && !models && resource !== "documents") {
        if (method === "PATCH") return await write(resource, await jsonBody(req), id);
        if (method === "DELETE") return await remove(resource, id);
      }
      return json({ error: "Método não permitido" }, 405);
    } catch (e) {
      if (e instanceof Conflict) return json({ error: e.message }, 409);
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2003")
        return invalid("Vínculo inválido");
      return badJson(e);
    }
  };
}
