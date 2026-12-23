import { test } from "node:test";
import assert from "node:assert/strict";
import { cycle, phase, plan, dayDate, niches } from "../src/lib/plan";
import { fieldKeys, sections } from "../src/lib/commercial";
import { validateAnswers } from "../src/lib/forms";
test("31 dias, oito nichos, 93 stories e sete abordagens", () => {
  const days = Array.from({ length: 31 }, (_, i) => plan(i + 1));
  assert.equal(niches.length, 8);
  assert.equal(new Set(days.map((d) => d.topic)).size, 31);
  assert.equal(days.flatMap((d) => d.stories).length, 93);
  assert.equal(days.filter((_, i) => phase(i + 1) === 3).length, 7);
  assert.equal(phase(31), 2);
  assert.equal(cycle(31), 7);
  assert.equal(days[3].tasks.at(-1), days[19].tasks.at(-1));
  assert.equal(days[15].lesson, "Follow-up sem parecer insistente");
  assert.equal(
    days.reduce((sum, d) => sum + d.tasks.length, 0),
    200,
  );
  assert.equal(dayDate("2028-02-01", 31), "2028-03-02");
});
test("27 variáveis e preço restrito ao investimento da proposta", () => {
  assert.equal(fieldKeys(true).length, 27);
  const v = sections(
    false,
    { amountCents: "12345", depositCents: "999", whatsapp: "11999999999" },
    [],
    "01/01/2027",
  );
  assert.equal(v.length, 12);
  assert.deepEqual(
    v.filter((b) => b.text.includes("R$")).map((b) => b.title),
    ["Investimento"],
  );
  assert.match(v.at(-1)!.text, /wa.me\/5511999999999/);
});
test("briefing rejeita campo vazio, opção desconhecida e links inválidos", () => {
  assert.throws(() => validateAnswers(["long"], [[" "]]));
  assert.throws(() => validateAnswers(["one|Sim|Não"], [["Talvez"]]));
  assert.throws(() => validateAnswers(["url"], [["javascript:alert(0)"]]));
  assert.deepEqual(validateAnswers(["many|Pix|Cartão"], [["Pix", "Cartão"]]), ["Pix, Cartão"]);
});
