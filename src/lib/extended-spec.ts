import { fieldKeys, isNumeric } from "./commercial";
const string = { type: "string" };
const body = (schema: object) => ({ required: true, content: { "application/json": { schema } } });
const paths: Record<string, Record<string, unknown>> = {};
function op(path: string, method: string, summary: string, schema?: object, status = 200) {
  const key = "/api/v1/" + path;
  const parameters = [...path.matchAll(/{(\w+)}/g)].map((m) => ({
    name: m[1],
    in: "path",
    required: true,
    schema: string,
  }));
  const list = method === "get" && !path.includes("/");
  const query = list
    ? [
        { name: "cursor", in: "query", schema: string },
        { name: "limit", in: "query", schema: { type: "integer", minimum: 1, maximum: 500 } },
      ]
    : [];
  paths[key] ??= {};
  paths[key][method] = {
    summary,
    parameters: [...parameters, ...query],
    ...(schema ? { requestBody: body(schema) } : {}),
    responses: {
      [status]: {
        description: "Sucesso",
        content: path.endsWith("/pdf")
          ? { "application/pdf": { schema: { type: "string", format: "binary" } } }
          : { "application/json": { schema: {} } },
      },
    },
  };
}
const obj = (properties: object, required: string[] = []) => ({ type: "object", properties, required });
const strings = { type: "array", items: string };
const round = { start: { ...string, format: "date" }, niches: { ...strings, minItems: 8, maxItems: 8 } };
for (const [path, label] of Object.entries({
  accelerator: "rodadas",
  contracts: "contratos",
  proposals: "propostas",
  prompts: "prompts",
})) {
  op(path, "get", "Listar " + label);
  op(path + "/{id}", "get", "Detalhes de " + label);
}
op("accelerator", "post", "Iniciar rodada", obj(round, ["start"]), 201);
op(
  "accelerator/{id}",
  "patch",
  "Arquivar ou editar nichos",
  obj({ niches: round.niches, archived: { const: true } }),
);
op("accelerator/{id}/progress", "get", "Progresso da rodada");
op("accelerator/{id}/days", "get", "Dias da rodada");
op("accelerator/{id}/days/{number}", "get", "Abrir qualquer dia da rodada");
op(
  "accelerator/{id}/days/{number}",
  "patch",
  "Marcar tarefa, editar dia, vincular lead ou concluir",
  obj(
    {
      action: { enum: ["task", "edit", "link", "unlink", "createLead", "finish"] },
      index: { type: "integer", minimum: 0 },
      done: { type: "boolean" },
      leadId: string,
      lead: { type: "object" },
      plan: { type: "object" },
      notes: string,
      count: { type: "integer" },
      applyCadence: { type: "boolean" },
    },
    ["action"],
  ),
);
op(
  "prompts/{id}",
  "patch",
  "Editar prompt",
  obj({ title: string, niche: string, prompt: string, category: { enum: ["Post de feed", "Banner"] } }),
);
op(
  "briefings/templates/{id}",
  "patch",
  "Editar perguntas e abertura",
  obj({ title: string, intro: string, questions: strings, controls: strings }),
);
op("briefings/{id}/responses", "get", "Consultar respostas");
for (const m of ["post", "delete"]) {
  op("briefings/{id}/link", m, m === "post" ? "Gerar link" : "Revogar link");
  op("proposals/{id}/publish", m, m === "post" ? "Publicar página" : "Despublicar");
}
op("contracts/clauses", "get", "Ler cláusulas");
op("contracts/clauses", "put", "Atualizar 21 cláusulas", { ...strings, minItems: 21, maxItems: 21 });
for (const path of ["contracts", "proposals"]) {
  const keys = fieldKeys(path === "contracts");
  op(
    path,
    "post",
    "Gerar e salvar documento",
    obj(
      {
        leadId: string,
        fields: obj(
          Object.fromEntries(keys.map((k) => [k, isNumeric(k) ? { type: "integer" } : string])),
          keys,
        ),
      },
      ["leadId", "fields"],
    ),
    201,
  );
  op(path + "/{id}/pdf", "get", "Exportar PDF");
}
const dayPath = paths["/api/v1/accelerator/{id}/days/{number}"];
dayPath.post = dayPath.patch;
export const extendedPaths = paths;
