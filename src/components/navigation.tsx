"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  AlarmClock, CalendarCheck, ChevronDown, ClipboardList, FileSignature, Files,
  FileText, FolderKanban, GalleryVerticalEnd, House, Import, LogOut, Menu,
  MessagesSquare, PanelLeftClose, PanelLeftOpen, Plus, Settings, Sparkles,
  TrendingUp, Trophy, Users, X, type LucideIcon,
} from "lucide-react";
import { logoutAction } from "@/app/actions";

type Counts = { completed: number; cadence: number; followups: number };
type Item = [string, string, LucideIcon, string?];

function revealCurrent(panel: HTMLElement | null) {
  const list = panel?.querySelector<HTMLElement>(".rail-links");
  const current = list?.querySelector<HTMLElement>('[aria-current="page"]');
  if (!list || !current) return;
  const bounds = list.getBoundingClientRect();
  const item = current.getBoundingClientRect();
  if (item.bottom > bounds.bottom || item.top < bounds.top) {
    list.scrollTop += item.top - bounds.top - list.clientHeight / 2 + item.height / 2;
  }
}

export function Navigation({ completed, cadence, followups }: Counts) {
  const path = usePathname();
  const query = useSearchParams();
  const sidebar = useRef<HTMLElement>(null);
  const drawer = useRef<HTMLDialogElement>(null);
  const [compact, setCompact] = useState(false);
  const [closed, setClosed] = useState<string[]>([]);
  const groups: [string, Item[]][] = [
    ["Começar aqui", [
      ["/", "Painel", House],
      ["/accelerator", "Acelerador 31 dias", Trophy, completed + "/31"],
      ["/import", "Importar leads", Import],
    ]],
    ["Meu dia", [
      ["/cadence", "Cadência", CalendarCheck, cadence ? String(cadence) : undefined],
      ["/followups", "Follow-ups", AlarmClock, followups ? String(followups) : undefined],
      ["/clients", "Clientes", Users],
      ["/templates", "Modelos de abordagem", MessagesSquare],
      ["/?stage=WON", "Vendas fechadas", TrendingUp],
      ["/projects", "Projetos", FolderKanban],
      ["/briefing", "Briefing", ClipboardList],
    ]],
    ["Comercial", [
      ["/documents", "Documentos", Files],
      ["/documents/new?type=contract", "Contratos", FileSignature],
      ["/documents/new?type=proposal", "Propostas comerciais", FileText],
    ]],
    ["Conteúdo", [
      ["/content", "Sequências de stories", GalleryVerticalEnd],
      ["/content/prompts", "Templates de prompts", Sparkles],
    ]],
  ];
  const active = path === "/documents/new"
    ? path + "?type=" + (query.get("type") === "contract" ? "contract" : "proposal")
    : path === "/" && query.get("stage") === "WON" ? "/?stage=WON"
    : path.startsWith("/leads/") ? "/"
    : path === "/content/prompts" ? path
    : "/" + path.split("/")[1];

  useEffect(() => {
    try { setCompact(localStorage.getItem("dt.sidebar") === "compact"); } catch {}
    const desktop = window.matchMedia("(min-width: 1024px)");
    function resize() {
      if (desktop.matches) drawer.current?.close();
    }
    desktop.addEventListener("change", resize);
    return () => desktop.removeEventListener("change", resize);
  }, []);

  const activeGroup = groups.find(([,items]) => items.some(([href]) => href === active))?.[0];
  useEffect(() => {
    drawer.current?.close();
    setClosed(prev => prev.filter(name => name !== activeGroup));
    const frame = requestAnimationFrame(() => revealCurrent(sidebar.current));
    return () => cancelAnimationFrame(frame);
  }, [active, activeGroup]);

  function toggle() {
    setCompact(!compact);
    try { localStorage.setItem("dt.sidebar", compact ? "expanded" : "compact"); } catch {}
  }
  function close() { drawer.current?.close(); }
  const brand = <Link className="mark" href="/" onClick={close} aria-label="Desenvolve Tech CRM">DT<span>CRM</span></Link>;
  const create = <Link className="new-lead" href="/leads/new" onClick={close} title="Novo lead" aria-label="Novo lead">
    <Plus size={17}/><span>Novo lead</span>
  </Link>;

  function panel(mobile: boolean) {
    const mini = !mobile && compact;
    const toggleLabel = mini ? "Expandir menu" : "Recolher menu";
    function item([href, label, Icon, badge]: Item) {
      return (
        <Link key={href} className="rail-item" href={href} onClick={close}
          aria-current={active === href ? "page" : undefined}
          aria-label={badge ? label + " · " + badge : label}
          title={mini ? label + (badge ? " · " + badge : "") : undefined}>
          <Icon size={18} strokeWidth={1.7} aria-hidden/>
          <span>{label}</span>
          {badge && <b>{badge}</b>}
        </Link>
      );
    }
    return (
      <>
        <div className="rail-top">
          <div className="rail-brand">{brand}
            {mobile && <button aria-label="Fechar menu" onClick={close}><X size={21}/></button>}
          </div>
          {!mobile && <button className="rail-toggle" title={toggleLabel} aria-label={toggleLabel}
            aria-expanded={!mini} onClick={toggle}>
            {mini ? <PanelLeftOpen size={18}/> : <><PanelLeftClose size={17}/>Recolher menu</>}
          </button>}
          {create}
        </div>
        <nav aria-label="Principal" className="rail-links">
          {groups.map(([name, items]) => {
            const expanded = mini || !closed.includes(name);
            return <div key={name} className="rail-group">
              {!mini && <button aria-expanded={expanded} onClick={() => setClosed(prev =>
                prev.includes(name) ? prev.filter(v => v !== name) : [...prev, name]
              )}>{name}<ChevronDown size={14}/></button>}
              {expanded && items.map(item)}
            </div>;
          })}
        </nav>
        <div className="rail-footer">
          {item(["/settings", "Configurações", Settings])}
          <form action={logoutAction}>
            <button className="rail-item" aria-label="Sair" title="Sair"><LogOut size={18}/><span>Sair</span></button>
          </form>
        </div>
      </>
    );
  }
  return (
    <>
      <aside ref={sidebar} className={"rail" + (compact ? " compact" : "")}>{panel(false)}</aside>
      <header className="mobile-bar">
        <button aria-label="Abrir menu" aria-haspopup="dialog" onClick={() => { drawer.current?.showModal(); revealCurrent(drawer.current); }}><Menu/></button>
        {brand}{create}
      </header>
      <dialog ref={drawer} aria-label="Navegação do CRM" className="rail-drawer"
        onClick={e => { if (e.target === e.currentTarget) close(); }}>
        <div className="rail">{panel(true)}</div>
      </dialog>
    </>
  );
}
