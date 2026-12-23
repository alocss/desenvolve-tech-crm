import { categories } from "./personalize";

const string = { type: "string" };
const strings = { type: "array", items: string };
const byId = [{ name: "id", in: "path", required: true, schema: string }];
const ok = (schema: object) => ({ description: "Sucesso", content: { "application/json": { schema } } });
const request = (properties: object, required: string[] = []) => ({
  required: true,
  content: { "application/json": { schema: { type: "object", properties, required } } },
});
const routes: Record<string, object> = {};
function collection(
  path: string,
  name: string,
  properties: Record<string, object>,
  required: string[],
  filters: string[],
  changes?: string[],
) {
  const schema = { type: "object", properties: { id: string, ...properties } };
  const list = {
    type: "object",
    properties: { items: { type: "array", items: schema }, nextCursor: { type: ["string", "null"] } },
  };
  routes["/api/v1/" + path] = {
    get: {
      summary: "Listar " + name,
      parameters: [
        ...["cursor", "search", ...filters].map((name) => ({ name, in: "query", schema: string })),
        { name: "limit", in: "query", schema: { type: "integer", minimum: 1, maximum: 500, default: 100 } },
      ],
      responses: { 200: ok(list) },
    },
    ...(required.length
      ? {
          post: {
            summary: "Criar registro em " + name,
            requestBody: request(properties, path === "briefings" ? [] : required),
            responses: { 201: ok(schema) },
          },
        }
      : {}),
  };
  if (!required.length) return;
  routes["/api/v1/" + path + "/{id}"] = {
    parameters: byId,
    get: { summary: "Consultar registro em " + name, responses: { 200: ok(schema) } },
    ...(changes
      ? {
          patch: {
            summary: "Atualizar registro em " + name,
            requestBody: request(Object.fromEntries(changes.map((k) => [k, properties[k]]))),
            responses: { 200: ok(schema) },
          },
          delete: { summary: "Excluir registro em " + name, responses: { 204: { description: "Excluído" } } },
        }
      : {}),
  };
}
const message = ["title", "category", "text"];
collection(
  "templates",
  "modelos de abordagem",
  { title: string, category: { ...string, enum: categories }, text: string },
  message,
  ["category"],
  message,
);
const sequence = ["title", "objective", "steps"];
collection(
  "content",
  "sequências de stories",
  { title: string, objective: string, steps: { ...strings, minItems: 1, maxItems: 100 } },
  sequence,
  ["category"],
  sequence,
);
routes["/api/v1/content/{id}/duplicate"] = {
  parameters: byId,
  post: { summary: "Duplicar sequência", responses: { 201: ok({ type: "object" }) } },
};
collection(
  "projects",
  "projetos",
  {
    title: string,
    clientId: string,
    status: { ...string, enum: ["TODO", "ACTIVE", "WAITING", "DONE"] },
    deadline: { type: ["string", "null"], description: "Data ou data e hora ISO" },
  },
  ["clientId", "title"],
  ["clientId", "status"],
  ["title", "status", "deadline"],
);
collection(
  "briefings",
  "briefings",
  {
    clientId: string,
    leadId: string,
    projectId: string,
    share: { type: "boolean" },
    templateId: { ...string, description: "Use o modelo ou envie title e questions" },
    title: string,
    questions: strings,
    answers: strings,
  },
  ["clientId"],
  ["clientId", "leadId"],
  ["title", "answers"],
);
collection(
  "documents",
  "documentos",
  {
    leadId: string,
    templateId: string,
    customer: string,
    service: string,
    description: string,
    conditions: string,
    amountCents: { type: "integer", minimum: 0 },
    validity: { ...string, format: "date", description: "Obrigatória em propostas" },
    deadline: { ...string, description: "Obrigatório em contratos" },
    clauses: string,
  },
  ["leadId", "templateId", "description", "conditions"],
  ["leadId", "clientId"],
);
for (const resource of ["documents", "briefings"])
  collection(
    resource + "/templates",
    "modelos de " + resource,
    { title: string, category: string, body: strings },
    [],
    ["category"],
  );
routes["/api/v1/documents/{id}/pdf"] = {
  parameters: byId,
  get: {
    summary: "Baixar PDF",
    responses: {
      200: {
        description: "PDF do documento",
        content: { "application/pdf": { schema: { type: "string", format: "binary" } } },
      },
    },
  },
};
export const modulePaths = routes;
