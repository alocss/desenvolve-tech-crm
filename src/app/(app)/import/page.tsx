import { Importer } from "@/components/importer";
export default function Page() {
  return (
    <div className="space-y-5">
      <p className="eyebrow">Leads</p>
      <h1 className="text-3xl">
        Importar e <em>exportar</em>
      </h1>
      <Importer />
      <a className="btn-light" href="/api/export">
        Baixar base em CSV
      </a>
    </div>
  );
}
