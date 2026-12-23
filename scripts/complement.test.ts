import { test } from "node:test";
import assert from "node:assert/strict";
import { categories, fill } from "../src/lib/personalize";
import { documentText } from "../src/lib/document-text";
import { documentInput } from "../src/lib/documents";
import { modulePaths } from "../src/lib/module-spec";

const lead = {
  businessName: "Empresa",
  decisionMaker: "Ana",
  city: "São Paulo",
  offer: "Página",
  client: { service: "Site" },
};
test("Abordagem usa o serviço contratado, com oferta como alternativa", () => {
  assert.deepEqual(categories, ["Abertura", "Follow-up", "Objeções", "Fechamento"]);
  assert.equal(
    fill("{{nome}} / {{negocio}} / {{cidade}} / {{servico}}", lead),
    "Ana / Empresa / São Paulo / Site",
  );
  assert.equal(fill("{{servico}}", { ...lead, client: null }), "Página");
});
test("Cláusulas personalizadas usam prazo e centavos sem interpolação recursiva", () => {
  const t = documentText("Texto original", lead, {
    customer: "Empresa",
    service: "Site",
    amountCents: 12345,
    description: "{{prazo}}",
    conditions: "À vista",
    deadline: "10 dias",
    clauses: "{{descricao}} · {{prazo}} · {{valor}}",
  });
  assert.equal(t.body.replace(/\u00a0/g, " "), "{{prazo}} · 10 dias · R$ 123,45");
});
test("Documentos exigem valor em centavos inteiros e validade real", () => {
  const input = {
    leadId: "id",
    templateId: "proposal",
    amountCents: 1200,
    conditions: "À vista",
    description: "Site",
    validity: "2027-02-01",
  };
  assert.ok(documentInput.safeParse(input).success);
  assert.ok(!documentInput.safeParse({ ...input, amountCents: 1.5 }).success);
  assert.ok(!documentInput.safeParse({ ...input, validity: "2027-02-30" }).success);
});
test("OpenAPI inclui as cinco coleções e seus detalhes", () => {
  for (const name of ["templates", "content", "briefings", "projects", "documents"]) {
    assert.ok(modulePaths["/api/v1/" + name]);
    assert.ok(modulePaths["/api/v1/" + name + "/{id}"]);
  }
});
