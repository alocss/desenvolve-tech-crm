import { db } from "@/lib/db";
import Link from "next/link";
import {
  ArrowDownUp,
  Search,
  Send,
  MessagesSquare,
  Star,
  Trophy,
  Wallet,
  Repeat2,
  Clock,
  CircleAlert,
} from "lucide-react";
import { Kanban } from "@/components/kanban";
import { Threads } from "@/components/threads";
import { getStats, listLeads } from "@/lib/services";
import { money, segmentLabels, stageLabels } from "@/lib/constants";

export default async function Dashboard({
  searchParams,
}: {
  searchParams: Promise<{
    segment?: string;
    search?: string;
    stage?: string;
    signal?: string;
    cursor?: string;
  }>;
}) {
  const { segment, search, stage, signal, cursor } = await searchParams;
  const [stats, results, tags] = await Promise.all([
    getStats(segment),
    listLeads({ segment, search, stage, signal, cursor, limit: 501 }),
    db.$queryRaw<{ signal: string }[]>`SELECT DISTINCT unnest(signals) AS signal FROM "Lead" ORDER BY signal`,
  ]);
  const leads = results.slice(0, 500);
  const cards = [
    ["Abordagens no mês", stats.approached, Send],
    ["Respostas humanas", stats.replied, MessagesSquare],
    ["Interessados", stats.interested, Star],
    ["Vendas fechadas", stats.won, Trophy],
    ["Recebido no mês", money(stats.receivedCents), Wallet],
    ["MRR previsto", money(stats.mrrCents), Repeat2],
    ["Pendente", money(stats.pendingCents), Clock],
    ["Atrasado", money(stats.overdueCents), CircleAlert],
  ] as const;
  return (
    <>
      <section className="intro">
        <Threads />
        <div className="wrap">
          <p className="eyebrow">DesenvolveTech CRM</p>
          <h1>
            Painel de <em>prospecção</em>
          </h1>
        </div>
      </section>
      <section className="metrics" aria-label="Indicadores">
        {cards.map(([label, value, Icon], i) => (
          <div key={label}>
            <p>
              <Icon size={16} />
              {label}
            </p>
            <b className={i === 7 && stats.overdueCents > 0 ? "text-red-700" : ""}>{value}</b>
            {i === 1 && <small>{stats.responseRate}%</small>}
          </div>
        ))}
      </section>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="section-title">Funil de vendas</h2>
        <Link href="/import" className="btn-light">
          <ArrowDownUp size={15} />
          Importar / exportar
        </Link>
      </div>
      <form className="filters">
        <label className="relative">
          <span className="sr-only">Buscar leads</span>
          <Search size={17} />
          <input name="search" placeholder="Nome, cidade, WhatsApp ou @" defaultValue={search} />
        </label>
        <select aria-label="Segmento" name="segment" defaultValue={segment ?? ""}>
          <option value="">Todos os segmentos</option>
          {Object.entries(segmentLabels).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
        <select name="stage" defaultValue={stage} aria-label="Etapa">
          <option value="">Todas as etapas</option>
          {Object.entries(stageLabels).map(([k, v]) => (
            <option value={k} key={k}>
              {v}
            </option>
          ))}
        </select>
        <select name="signal" defaultValue={signal} aria-label="Sinal">
          <option value="">Todos os sinais</option>
          {tags.map((t) => (
            <option key={t.signal}>{t.signal}</option>
          ))}
        </select>
        <button className="btn">Filtrar</button>
        {(search || segment || stage || signal || cursor) && (
          <Link className="btn-light" href="/">
            Limpar
          </Link>
        )}
      </form>
      <details className="stages">
        <summary>Leads por etapa</summary>
        <div className="flex flex-wrap gap-2 py-3">
          {Object.entries(stageLabels).map(([stage, label]) => (
            <span key={stage} className="rounded-full bg-white px-3 py-1 text-xs">
              {label} <b>{stats.stages[stage] ?? 0}</b>
            </span>
          ))}
        </div>
      </details>
      <Kanban key={JSON.stringify([segment, search, leads.map((l) => [l.id, l.updatedAt])])} leads={leads} />
      {results.length > 500 && (
        <Link
          className="btn-light"
          href={{ pathname: "/", query: { segment, search, stage, signal, cursor: leads[499].id } }}
        >
          Próxima página
        </Link>
      )}
    </>
  );
}
