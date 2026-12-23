import { test } from "node:test";
import assert from "node:assert/strict";
import { readSheet } from "../src/lib/csv";
import { fill } from "../src/lib/personalize";
import { clientSchema, leadUpdateSchema } from "../src/lib/validation";

test("CSV e planilhas preservam acentos, aspas, quebras de linha e células vazias", () => {
  assert.deepEqual(readSheet('\ufeffNome;Cidade\r\n"A; ""B""";"São\nPaulo"'), [
    ["Nome", "Cidade"],
    ['A; "B"', "São\nPaulo"],
  ]);
  assert.deepEqual(readSheet("Nome\tCidade\nLoja\t"), [
    ["Nome", "Cidade"],
    ["Loja", ""],
  ]);
  assert.throws(() => readSheet('Nome,Cidade\n"A'));
});
test("PATCH mantém sinais omitidos, normaliza repetidos e aceita limpar", () => {
  assert.deepEqual(leadUpdateSchema.parse({}), {});
  assert.deepEqual(leadUpdateSchema.parse({ signals: [" Sem site ", "Sem site"] }).signals, ["Sem site"]);
  assert.deepEqual(leadUpdateSchema.parse({ signals: [] }).signals, []);
  assert(!leadUpdateSchema.safeParse({ signals: [" "] }).success);
});
test("Conversão cria projeto por padrão e respeita a opção de desativar", () => {
  const input = {
    leadId: "lead",
    service: "Serviço",
    billingType: "ONE_TIME",
    amountCents: 12345,
    startedAt: "2026-12-23T14:00:00Z",
  };
  assert.equal(clientSchema.parse(input).createProject, true);
  assert.equal(clientSchema.parse({ ...input, createProject: false }).createProject, false);
});
test("Variáveis usam o negócio sem decisor e não expandem texto do cliente", () => {
  assert.equal(
    fill(
      "{{nome}} / {{cidade}} / {{valor}}",
      { businessName: "A {{valor}}", decisionMaker: null, city: "São Paulo" },
      { valor: "R$ 10,00" },
    ),
    "A {{valor}} / São Paulo / R$ 10,00",
  );
});
