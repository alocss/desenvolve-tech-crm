"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, FileText, Flame, ListChecks, RefreshCw, Trophy, Zap } from "lucide-react";
import { Day } from "./day";
import { cycle, dayDate, niches, phase, phases, plan } from "@/lib/plan";
import { roundAction } from "@/app/sprint-actions";

type Round = {
  id: string;
  start: string;
  niches: string[];
  completed: number[];
  archived: boolean;
};
const extras = ["briefing", "reforço da lista", "proposta comercial", "follow-up"];
const icons = [FileText, ListChecks, FileText, RefreshCw];
const weekdays = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

export function SprintGrid({ round, today }: { round?: Round; today: string }) {
  const [preview, setPreview] = useState(0);
  const [filter, setFilter] = useState("Todos");
  const [start, setStart] = useState(today.slice(0, 8) + "01");
  const [names, setNames] = useState(niches);
  const days = Array.from({ length: 31 }, (_, i) => {
    const n = i + 1;
    const date = dayDate(round?.start ?? start, n);
    const done = round?.completed.includes(n) ?? false;
    return { n, date, done };
  });
  const groups = {
    Todos: days,
    Abertos: days.filter(d => !d.done && !round?.archived),
    Concluídos: days.filter(d => d.done),
  };
  const visible = groups[filter as keyof typeof groups];
  if (!round && preview) {
    return <Day onBack={() => { setPreview(0); window.scrollTo(0,0); }} day={{
      id:"preview", sprintId:"preview", number:preview, date:days[preview-1].date, links:[],
      sprint:{id:"preview", niches:names, start, archived:false, createdAt:new Date(start)},
      plan:plan(preview), checked:[], completedAt:null, notes:"", count:null, enrolled:0
    }} messages={[]} leads={[]}/>;
  }
  return (
    <>
      {!round && (
        <form className="card sprint-setup" action={roundAction}>
          <div className="flex-1 min-w-[180px]">
            <strong>Prévia da rodada</strong>
            <p className="text-sm text-slate-500">Abra um dia para conhecer as tarefas. Inicie a rodada para salvar.</p>
          </div>
          <label>Data de início
            <input name="start" type="date" min="1900-01-01" max="9999-11-30" required
              defaultValue={start} onChange={e => {
                if (e.target.validity.valid) setStart(e.target.value);
              }} />
          </label>
          <button className="btn">Iniciar rodada</button>
          <details className="w-full">
            <summary>Editar nichos</summary>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-3">
              {names.map((name, i) => (
                <label key={i}>Ciclo {i+1} · dias {i*4+1} a {Math.min(31,i*4+4)}
                  <input required maxLength={80} name="niches" value={name}
                    onChange={e => setNames(names.map((v,j) => i === j ? e.target.value : v))} />
                </label>
              ))}
            </div>
          </details>
        </form>
      )}
      <div className="sprint-filters" role="group" aria-label="Filtrar dias">
        {Object.entries(groups).map(([label, items]) => (
          <button type="button" key={label} aria-pressed={filter === label} onClick={() => setFilter(label)}>
            {label} <b>{items.length}</b>
          </button>
        ))}
      </div>
      {!visible.length && <p className="card text-sm" role="status">
        {filter === "Concluídos" ? "Nenhum dia concluído nesta rodada." : "Nenhum dia aberto nesta rodada."}
      </p>}
      <div className="sprint-grid">
        {visible.map(({n, date, done}) => {
          const c = cycle(n), approach = phase(n) === 3, current = date === today && !round?.archived;
          const Icon = n === 31 ? Trophy : approach ? icons[c % 4] : Flame;
          const short = date.slice(8) + "/" + date.slice(5, 7);
          const name = (round?.niches ?? names)[c].trim() || "Ciclo " + (c+1);
          const style = "card sprint-day" + (current ? " today-card" : "");
          const content = (
            <>
              <header>
                <strong><span className="sr-only">Dia </span>{String(n).padStart(2,"0")}</strong>
                <time dateTime={date}>{weekdays[new Date(date+"T12:00:00Z").getUTCDay()]}<br/>{short}</time>
                <Icon size={17} strokeWidth={1.6} aria-hidden />
              </header>
              <h2>{phases[phase(n)]} · {name}{approach && " e " + extras[c % 4]}</h2>
              <span className="tag">
                {done ? <><Check size={14}/>Concluído</> :
                  round?.archived ? "Arquivado" :
                  current ? <><Zap size={14}/>É hoje</> : "Aberto"}
              </span>
            </>
          );
          return !round ? (
            <button className={style+" text-left"} key={n} type="button" onClick={() => {
              setPreview(n); window.scrollTo(0,0);
            }}>{content}</button>
          ) : (
            <Link className={style} key={n} href={"/accelerator/"+round.id+"/"+n}
              aria-current={current ? "date" : undefined}>{content}</Link>
          );
        })}
      </div>
    </>
  );
}
