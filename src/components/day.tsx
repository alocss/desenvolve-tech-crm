"use client";
import Link from "next/link";
import { useState, useTransition } from "react";
import type { getDay } from "@/lib/sprints";
import { phase, cycle, phases, plan } from "@/lib/plan";
import { dayAction } from "@/app/sprint-actions";
import { fill } from "@/lib/personalize";
import { Copy } from "./copy";
import { StoryImages } from "./story-images";
import { Check, ExternalLink, Flame, GraduationCap, Lightbulb, Play, Send, Sunrise, Sunset, Sun } from "lucide-react";
function ShareSummary({ text }: { text: string }) {
  const [feedback, setFeedback] = useState("");
  async function share() {
    try {
      if (navigator.share) await navigator.share({ text });
      else {
        await navigator.clipboard.writeText(text);
        setFeedback("Resumo copiado. Cole no grupo que escolher.");
      }
    } catch (e) {
      if (!(e instanceof Error && e.name === "AbortError")) setFeedback("Não foi possível compartilhar. Selecione e copie o resumo abaixo.");
    }
  }
  return <div className="space-y-2">
    <button type="button" className="btn-light w-full" onClick={share}><Send size={15}/>Compartilhar resumo</button>
    {feedback && <p role="status">{feedback}</p>}
    <details><summary>Ver resumo para o grupo</summary><p className="whitespace-pre-wrap mt-2">{text}</p></details>
  </div>;
}
type Props = {
  onBack?: () => void;
  day: Awaited<ReturnType<typeof getDay>>;
  leads: { id: string; businessName: string }[];
  messages: { id: string; title: string; body: string[] }[];
};
export function Day({ day, leads, messages, onBack }: Props) {
  const { sprint, plan: p, number: n, links } = day,
    idx = phase(n),
    outreach = idx === 3,
    locked = sprint.archived;
  const [checked, setChecked] = useState(day.checked),
    [busy, run] = useTransition(),
    [error, setError] = useState("");
  const [who, setWho] = useState(""),
    [model, setModel] = useState(messages.find((m) => /dia 1/i.test(m.title))?.id ?? messages[0]?.id ?? "");
  const lead = links.find((l) => l.lead.id === who)?.lead;
  const message = (outreach && messages.find((m) => m.id === model)?.body[0]) || p.message;
  const left = p.tasks.length - checked.length;
  const niche = sprint.niches[cycle(n)];
  const preview = !!onBack;
  const [notes, setNotes] = useState(day.notes);
  const [amount, setAmount] = useState<string | null>(null);
  const count = amount ?? String(day.count ?? Math.min(links.length, outreach ? 15 : 100000));
  const summary = [
    "Dia " + n + " · " + niche,
    checked.length + " de " + p.tasks.length + " tarefas feitas",
    (count || 0) + (outreach ? " contatos abordados" : " perfis trabalhados"),
    day.completedAt && outreach ? day.enrolled + " contatos incluídos na cadência" : "",
    notes.trim()
  ].filter(Boolean).join("\n");
  const date = new Date(day.date + "T12:00:00Z");
  const weekday = date.toLocaleDateString("pt-BR", { weekday: "long", timeZone: "UTC" }).replace("-feira", "");
  function save(input: unknown) {
    if (preview) return;
    setError("");
    run(async () => {
      try {
        const result = await dayAction(sprint.id, n, input);
        if (result) {
          setError(result);
          setChecked(day.checked);
        }
      } catch {
        setError("Falha ao salvar. Tente de novo.");
        setChecked(day.checked);
      }
    });
  }
  return (
    <div className="day-guide">
      {onBack ? <button className="text-teal-700" onClick={onBack}>← Voltar aos 31 dias</button> :
      <Link className="text-teal-700" href={"/accelerator?round=" + sprint.id}>← Voltar aos 31 dias</Link>}
      <div className="day-heading">
        <b className="tag">DIA {String(n).padStart(2,"0")}</b>
        {outreach ? <Send size={20}/> : <Flame size={22}/>}
        <h1>{phases[idx]} · <em>{niche}</em></h1>
        <time className="tag" dateTime={day.date}>{weekday[0].toUpperCase()+weekday.slice(1)}, {day.date.split("-").reverse().join("/")}</time>
        {locked && "Arquivada"}
        {day.completedAt && <span className="tag">Finalizado</span>}
        {busy && "Salvando…"}
      </div>
      {preview && <p className="day-note">Prévia · Você pode experimentar as tarefas aqui. Inicie uma rodada na grade para salvar o progresso.</p>}
      {error && (
        <p role="alert" className="card sticky top-28 z-10">
          {error}
        </p>
      )}
      <section className="day-step card space-y-3">
        <span className="step-index">1</span>
        <div className="actions"><h2 className="section-title">Entenda o dia</h2><span className="tag">Leitura rápida</span></div>
        <p>{p.description}</p>
        <details className="day-note">
          <summary>Por que isso funciona</summary>
          <p className="mt-2">{p.why}</p>
        </details>
        <div className="day-lesson">
          <div className="lesson-art">
            <Play size={26} />
          </div>
          <div className="space-y-2"><b className="flex items-center gap-2 text-xs uppercase text-teal-700"><GraduationCap size={16}/> Aula de apoio</b><strong className="block">{p.lesson}</strong>
          {p.url ? (
            <a href={p.url} target="_blank" rel="noopener noreferrer" className="btn">
              Assistir à aula <ExternalLink size={14}/>
            </a>
          ) : (
            <span className="block text-sm text-slate-500">{locked || preview ? "Aula sem link cadastrado" : "Adicione o link em Editar dia e aula."}</span>
          )}
        </div></div>
        {!locked && !preview && (
          <details>
            <summary>Editar dia e aula</summary>
            <form
              className="stack"
              action={(f) =>
                save({ action: "edit", plan: { ...Object.fromEntries(f), tasks: f.getAll("task") } })
              }
            >
              {(
                [
                  ["description", "Descrição"],
                  ["why", "Por que funciona"],
                  ["lesson", "Título da aula"],
                  ["url", "Link da aula"],
                  ["support", "Apoio"],
                  ["message", "Mensagem própria"],
                ] as const
              ).map(([key, label]) => (
                <label key={key}>
                  {label}
                  <textarea name={key} required={key !== "url"} maxLength={2000} defaultValue={p[key]} />
                </label>
              ))}
              {p.tasks.map((task, i) => (
                <label key={i}>
                  Tarefa {i + 1}
                  <input required name="task" defaultValue={task} />
                </label>
              ))}
              <button disabled={busy} className="btn">
                Salvar dia
              </button>
            </form>
          </details>
        )}
      </section>
      <section className={"day-step card space-y-4" + (!left ? " step-complete" : "")}>
        <span className="step-index">{left ? 2 : <Check />}</span>
        <div className="actions"><h2 className="section-title">Faça as tarefas</h2>
        <span className="tag" aria-live="polite">
          {checked.length} de {p.tasks.length} feitas
        </span></div>
        <div className="space-y-2">
        {p.tasks.map((task, i) => (
          <label key={i} className="day-task">
            <input
              disabled={busy || locked}
              className="w-5 h-5 shrink-0 accent-[var(--bronze)]"
              type="checkbox"
              checked={checked.includes(i)}
              onChange={(e) => {
                const done = e.target.checked;
                setChecked(done ? [...checked, i] : checked.filter((x) => x !== i));
                save({ action: "task", index: i, done });
              }}
            />
            <span>{task}</span>
          </label>
        ))}
        </div>
        {!preview && <>
        <h3 className="font-bold">Leads do dia · {links.length}</h3>
        {links.map(({ lead: l }) => (
          <div className="actions justify-between" key={l.id}>
            <Link href={"/leads/" + l.id} className="underline">
              {l.businessName}
            </Link>
            {!locked && (
              <button disabled={busy} onClick={() => save({ action: "unlink", leadId: l.id })}>
                Desvincular
              </button>
            )}
          </div>
        ))}
        {!locked && (
          <>
            <form className="actions" action={(f) => save({ action: "link", leadId: f.get("leadId") })}>
              <select aria-label="Lead existente" className="flex-1" name="leadId" required>
                <option value="">Selecione um lead</option>
                {leads
                  .filter((l) => !links.some((x) => x.lead.id === l.id))
                  .map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.businessName}
                    </option>
                  ))}
              </select>
              <button className="btn-light" disabled={busy}>
                Vincular
              </button>
            </form>
            <details>
              <summary>＋ Criar lead neste dia</summary>
              <form
                className="stack"
                action={(f) =>
                  save({
                    action: "createLead",
                    lead: { ...Object.fromEntries(f), category: sprint.niches[cycle(n)] },
                  })
                }
              >
                <label>
                  Negócio
                  <input required maxLength={160} name="businessName" />
                </label>
                <label>
                  Instagram
                  <input name="instagramUsername" />
                </label>
                <label>
                  Observação
                  <textarea name="notes" />
                </label>
                <button className="btn" disabled={busy}>
                  Criar e vincular
                </button>
              </form>
            </details>
          </>
        )}
        </>}
        <h3 className="font-bold">Para usar nas tarefas</h3>
        <div className="day-pair">
          <div className="day-box"><h3><Sunrise size={18}/>Divisão sugerida</h3>
            <p><Sunrise size={15}/> Manhã · 5 contatos</p>
            <p><Sun size={15}/> Após o almoço · 5 contatos</p>
            <p><Sunset size={15}/> Fim da tarde · 5 contatos</p>
          </div>
          <div className="day-box"><h3><Lightbulb size={18}/>Quem chamar primeiro</h3>
            <ul className="list-disc pl-5 space-y-2">
              <li>Perfis com 3 mil seguidores ou mais.</li>
              <li>Negócios com anúncios ativos nas redes ou no Google.</li>
              <li>Quem publica regularmente e responde ao público.</li>
            </ul>
          </div>
        </div>
        <div className="day-note space-y-3">
          {p.support !== plan(n).support && <p className="whitespace-pre-wrap">{p.support}</p>}
          <h3 className="font-bold">Mensagem sugerida</h3>
          {outreach && (
            <label>
              Mensagem de Dia 1
              <select value={model} onChange={(e) => setModel(e.target.value)}>
                <option value="">Mensagem própria</option>
                {messages.map((m) => (
                  <option value={m.id} key={m.id}>
                    {m.title}
                  </option>
                ))}
              </select>
            </label>
          )}
          {links.length > 0 && (
            <select aria-label="Personalizar mensagem" value={who} onChange={(e) => setWho(e.target.value)}>
              <option value="">Personalizar para um lead</option>
              {links.map(({ lead: l }) => (
                <option value={l.id} key={l.id}>
                  {l.businessName}
                </option>
              ))}
            </select>
          )}
          <p>{lead ? fill(message, lead) : message}</p>
          <Copy text={lead ? fill(message, lead) : message} />
        </div>
      </section>
      <section className="day-step card space-y-4">
        <span className="step-index">3</span>
        <div className="actions"><h2 className="section-title">Poste os stories</h2><span className="tag">3 prontos para copiar</span></div>
        <div className="day-note"><strong className="text-teal-700">Não mencione o desafio nos stories.</strong>
        <p className="mt-1">Tema de hoje · {p.topic}. Mostre um exemplo do seu trabalho e explique o que ele muda para o cliente.</p></div>
        <details className="day-note"><summary>Abertura do dia (opcional)</summary>
          <p className="my-3">Hoje quero mostrar um detalhe que faz diferença quando o assunto é {p.topic.toLowerCase()}. Já reparou nisso?</p>
          <Copy text={"Hoje quero mostrar um detalhe que faz diferença quando o assunto é " + p.topic.toLowerCase() + ". Já reparou nisso?"}/>
        </details>
        <StoryImages stories={p.stories} />
        {!locked && !preview && (
          <details>
            <summary>Editar stories</summary>
            <form
              className="stack"
              action={(f) =>
                save({
                  action: "edit",
                  plan: {
                    topic: f.get("topic"),
                    stories: p.stories.map((_, i) => ({ text: f.get("text" + i), film: f.get("film" + i) })),
                  },
                })
              }
            >
              <label>
                Tema
                <input name="topic" required maxLength={90} defaultValue={p.topic} />
              </label>
              {p.stories.map((s, i) => (
                <div key={i}>
                  <label>
                    Story {i + 1} · O que filmar
                    <textarea required maxLength={2000} name={"film" + i} defaultValue={s.film} />
                  </label>
                  <label>
                    Texto
                    <textarea required maxLength={360} name={"text" + i} defaultValue={s.text} />
                  </label>
                </div>
              ))}
              <button disabled={busy} className="btn">
                Salvar stories
              </button>
            </form>
          </details>
        )}
      </section>
      <section className={"day-step card" + (day.completedAt ? " step-complete" : "")}>
        <span className="step-index">{day.completedAt ? <Check/> : 4}</span>
        <div className="actions"><h2 className="section-title">Feche o dia</h2><span className="tag">{day.completedAt ? "Concluído" : "Último passo"}</span></div>
        {day.completedAt || locked ? (
          <div className="stack">
            <p className="whitespace-pre-wrap">{day.notes}</p>{day.completedAt && <ShareSummary text={summary}/>}
            <p>
              {day.completedAt
                ? day.count + " contatos registrados · " + day.enrolled + " incluídos na cadência"
                : "Dia não finalizado"}
            </p>
          </div>
        ) : (
          <form
            className="day-pair mt-4"
            onSubmit={(event) => {
              event.preventDefault();
              const f = new FormData(event.currentTarget);
              save({
                action: "finish",
                notes: f.get("notes"),
                count: Number(f.get("count")),
                applyCadence: f.has("applyCadence"),
              });
            }}
          >
            <div className="day-box"><label>
              Conte como foi
              <textarea name="notes" value={notes} onChange={e => setNotes(e.target.value)} rows={3} maxLength={10000} />
            </label><ShareSummary text={summary}/></div>
            <div className="day-box"><h3>Terminou por hoje?</h3>
            <label>
              {outreach ? "Contatos abordados" : "Perfis trabalhados"}
              <input
                type="number"
                key={links.length}
                min="0"
                max={outreach ? 15 : 100000}
                name="count"
                value={count} onChange={e => setAmount(e.target.value)}
                required
              />
            </label>
            {outreach && (
              <label className="flex items-center gap-2">
                <input className="w-5 h-5 shrink-0" type="checkbox" name="applyCadence" />
                Aplicar a cadência padrão aos {links.filter((x) => !x.lead.cadenceId).length} leads sem
                cadência
              </label>
            )}
            {left > 0 && (
              <p role="status">
                {left === 1 ? "Falta 1 tarefa" : "Faltam " + left + " tarefas"}. Dá para finalizar assim
                mesmo.
              </p>
            )}
            {!left && <p role="status">Todas as tarefas estão marcadas.</p>}
            <button disabled={busy || preview} className="btn">
              Finalizar dia {n} →
            </button>
            {preview && <small>Inicie uma rodada para concluir o dia.</small>}</div>
          </form>
        )}
      </section>
    </div>
  );
}
