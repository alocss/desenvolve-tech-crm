"use client";
import Link from "next/link";
import { useState, useTransition, useEffect } from "react";
import type { Lead, Stage } from "@prisma/client";
import { segmentLabels, shortDate, stageLabels } from "@/lib/constants";
import { moveLeadAction } from "@/app/actions";
type Item = Lead & { cadence: { name: string } | null };
function Links({ l }: { l: Item }) {
  const number = (l.whatsapp || l.secondaryWhatsapp || "").replace(/\D/g, "");
  const links = [
    [
      "Instagram",
      l.instagramUrl ||
        (l.instagramUsername
          ? "https://www.instagram.com/" + encodeURIComponent(l.instagramUsername.replace(/^@/, ""))
          : ""),
    ],
    ["WhatsApp", number ? "https://wa.me/" + (number.length <= 11 ? "55" : "") + number : ""],
    ["Site", l.currentWebsite],
    ["Demo", l.demoUrl],
  ];
  return (
    <div className="actions text-teal-700">
      {links.map(
        ([name, url]) =>
          url &&
          /^https?:\/\//i.test(url) && (
            <a
              key={name}
              className="text-xs font-semibold py-2 hover:underline"
              href={url}
              target="_blank"
              rel="noopener noreferrer"
            >
              {name} ↗
            </a>
          ),
      )}
    </div>
  );
}
export function Kanban({ leads }: { leads: Item[] }) {
  const [view, set] = useState("Pipeline");
  useEffect(() => set(localStorage.getItem("lead-view") || "Pipeline"), []);
  const [items, update] = useState(leads);
  const [busy, run] = useTransition();
  function move(id: string, stage: Stage) {
    if (busy || !items.some((l) => l.id === id)) return;
    update(items.map((l) => (l.id === id ? { ...l, stage } : l)));
    run(async () => {
      try {
        await moveLeadAction(id, stage);
      } catch {
        update(items);
        alert("Não foi possível mover o lead.");
      }
    });
  }
  function row(l: Item) {
    const name = (
      <>
        <Link href={"/leads/" + l.id} className="font-bold hover:text-brand">
          {l.businessName}
        </Link>
        <p className="text-xs text-slate-500 my-1">
          {[segmentLabels[l.segment], l.category, l.city, l.neighborhood].filter(Boolean).join(" · ")}
        </p>
      </>
    );
    const tags = (
      <div className="flex flex-wrap gap-1">
        {l.signals.map((s) => (
          <span className="tag" key={s}>
            {s}
          </span>
        ))}
        {l.cadence && (
          <Link className="tag border border-current" href="/cadence">
            {l.cadence.name} · Dia {l.cadenceStep}
            {l.cadenceNextAt && <span className="block">Próximo toque · {shortDate(l.cadenceNextAt)}</span>}
          </Link>
        )}
      </div>
    );
    const date = (
      <div className="text-xs text-slate-500 my-2">
        Última interação · {shortDate(l.lastInteractionAt)}
        <br />
        <b className={l.nextFollowupAt && l.nextFollowupAt < new Date() ? "text-red-700" : ""}>
          Follow-up · {shortDate(l.nextFollowupAt)}
        </b>
      </div>
    );
    const select = (
      <select
        aria-label={"Mover " + l.businessName}
        disabled={busy}
        value={l.stage}
        onChange={(e) => move(l.id, e.target.value as Stage)}
      >
        {Object.entries(stageLabels).map(([k, v]) => (
          <option key={k} value={k}>
            {v}
          </option>
        ))}
      </select>
    );
    if (view === "Lista")
      return (
        <tr className="border-t border-slate-200" key={l.id}>
          <td className="py-3">
            {name}
            <Links l={l} />
          </td>
          <td>{tags}</td>
          <td>{date}</td>
          <td>{select}</td>
        </tr>
      );
    return (
      <article
        key={l.id}
        className="card p-3"
        draggable={view === "Pipeline"}
        onDragStart={(e) => e.dataTransfer.setData("text/plain", l.id)}
      >
        {name}
        {tags}
        {date}
        <Links l={l} />
        {select}
      </article>
    );
  }
  return (
    <>
      <div className="actions mb-4">
        {["Pipeline", "Cards", "Lista"].map((v) => (
          <button
            aria-pressed={v === view}
            className={v === view ? "btn" : "btn-light"}
            key={v}
            onClick={() => {
              set(v);
              localStorage.setItem("lead-view", v);
            }}
          >
            {v}
          </button>
        ))}
        <span className="ml-auto text-slate-500">{items.length} leads</span>
      </div>
      {view === "Lista" ? (
        <div className="card overflow-auto">
          <table className="text-left text-sm w-full min-w-[740px] table-fixed">
            <thead>
              <tr>
                <th>Negócio</th>
                <th>Sinais e cadência</th>
                <th>Contato</th>
                <th>Etapa</th>
              </tr>
            </thead>
            <tbody>{items.map(row)}</tbody>
          </table>
        </div>
      ) : view === "Cards" ? (
        <div className="tiles">{items.map(row)}</div>
      ) : (
        <div className="board">
          {Object.entries(stageLabels).map(([stage, label]) => {
            const rows = items.filter((l) => l.stage === stage);
            return (
              <section
                className="lane space-y-3"
                key={stage}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  move(e.dataTransfer.getData("text/plain"), stage as Stage);
                }}
              >
                <h3 className="flex justify-between text-sm font-bold">
                  <span>{label}</span>
                  <span>{rows.length}</span>
                </h3>
                {rows.length ? rows.map(row) : <p className="empty-lane">Nenhum lead nesta etapa</p>}
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}
