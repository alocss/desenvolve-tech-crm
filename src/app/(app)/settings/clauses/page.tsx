import { db } from "@/lib/db";
import { termsAction } from "@/app/commercial-actions";
import { fieldKeys } from "@/lib/commercial";
export default async function Page() {
  const t = await db.template.findUniqueOrThrow({ where: { id: "terms-21" } });
  return (
    <form className="stack mx-auto max-w-3xl" action={termsAction}>
      <p className="eyebrow">Configurações</p>
      <h1 className="text-3xl">Cláusulas do contrato</h1>
      <p>
        Coloque o título na primeira linha e o texto nas seguintes. As mudanças valem para os próximos
        contratos.
      </p>
      <details>
        <summary>Variáveis</summary>
        {fieldKeys(true).map((k) => (
          <span className="tag" key={k}>
            {"{{" + k + "}}"}
          </span>
        ))}
      </details>
      {t.body.map((s, i) => (
        <label key={i}>
          Cláusula {i + 1}
          <textarea name="terms" required maxLength={6000} rows={5} defaultValue={s} />
        </label>
      ))}
      <button className="btn">Salvar cláusulas</button>
    </form>
  );
}
