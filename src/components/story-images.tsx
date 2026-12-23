"use client";
import { useState, useRef, useEffect } from "react";
import { ChevronLeft, ChevronRight, Heart, Send } from "lucide-react";
import { Copy } from "./copy";
import type { Plan } from "@/lib/plan";
function draw(canvas: HTMLCanvasElement, text: string, index: number) {
  canvas.width = 1080;
  canvas.height = 1920;
  const c = canvas.getContext("2d")!;
  const style = getComputedStyle(document.documentElement);
  const color = (v: string) => style.getPropertyValue("--" + v);
  c.fillStyle = color(index === 1 ? "paper" : "night");
  c.fillRect(0, 0, 1080, 1920);
  c.strokeStyle = color(index === 1 ? "bronze" : "gold");
  c.lineWidth = 2;
  for (let i = 0; i < 20; i++) {
    c.beginPath();
    c.moveTo(0, 250 + i * 12);
    c.bezierCurveTo(460, 100 + i * 8, 740, 500 - i * 8, 1080, 150 + i * 9);
    c.stroke();
  }
  c.fillStyle = color(index === 1 ? "ink" : "paper");
  let lines: string[] = [],
    size = 90;
  for (; size >= 24; size -= 2) {
    c.font = "600 " + size + "px Inter, sans-serif";
    lines = [];
    for (const p of text.replace(/\n{3,}/g, "\n\n").split("\n")) {
      let line = "";
      for (const word of p.split(" ")) {
        if (line && c.measureText(line + " " + word).width > 860) {
          lines.push(line);
          line = "";
        }
        if (line) line += " ";
        for (const char of word) {
          if (c.measureText(line + char).width > 860) {
            lines.push(line);
            line = "";
          }
          line += char;
        }
      }
      lines.push(line);
    }
    if (lines.length * size * 1.3 < 1050) break;
  }
  if (size < 24) {
    draw(canvas, text.replace(/\s+/g, " "), index);
    return;
  }
  lines.forEach((line, i) => c.fillText(line, 110, 1010 + (i - (lines.length - 1) / 2) * size * 1.3));
  c.fillStyle = color(index === 1 ? "bronze" : "gold");
  c.fillRect(110, 1590, 112, 6);
  c.font = "600 34px Inter, sans-serif";
  c.fillText("DESENVOLVE TECH", 110, 1670);
}
function download(bytes: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(bytes);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
export function StoryImages({ stories }: { stories: Plan["stories"] }) {
  const [i, set] = useState(0),
    ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    document.fonts.ready.then(() => {
      if (ref.current) draw(ref.current, stories[i].text, i);
    });
  }, [i, stories]);
  async function save(all: boolean, index = i) {
    await document.fonts.ready;
    const files: Record<string, Uint8Array> = {};
    for (const [k, s] of stories.entries()) {
      if (!all && k !== index) continue;
      const canvas = document.createElement("canvas");
      draw(canvas, s.text, k);
      const blob = await new Promise<Blob>((resolve) => canvas.toBlob((b) => resolve(b!)));
      const name = "story-" + (k + 1) + ".png";
      if (!all) return download(blob, name);
      files[name] = new Uint8Array(await blob.arrayBuffer());
    }
    const { zipSync } = await import("fflate");
    download(
      new Blob([new Uint8Array(zipSync(files, { level: 0 }))], { type: "application/zip" }),
      "stories.zip",
    );
  }
  function preview(index: number) {
    set(index);
    ref.current?.closest("button")?.scrollIntoView({ block: "center" });
  }
  return (
    <div className="story-work">
      <div className="story-device">
        <button className="story-screen" type="button" aria-label="Avançar story" onClick={() => set((i + 1) % stories.length)}>
          <canvas ref={ref} aria-label={stories[i].text} />
          <span className="story-bars" aria-hidden>{stories.map((_,k) => <i key={k} className={k<=i ? "seen" : ""}/>)}</span>
          <span className="story-profile"><b>DT</b> Desenvolve Tech</span>
          <span className="story-reply" aria-hidden><span>Enviar mensagem…</span><Heart size={18}/><Send size={18}/></span>
        </button>
        <div className="actions justify-center my-3">
          <button type="button" className="btn-light" aria-label="Anterior" disabled={!i} onClick={() => set(i-1)}><ChevronLeft size={17}/></button>
          <span aria-live="polite">Story {i+1} de {stories.length}</span>
          <button type="button" className="btn-light" aria-label="Próximo" disabled={i===stories.length-1} onClick={() => set(i+1)}><ChevronRight size={17}/></button>
        </div>
        <button className="btn-light w-full" onClick={() => save(true)}>Baixar as 3 imagens</button>
        <p className="mt-2 text-center text-xs text-slate-500">Toque na tela para avançar.</p>
      </div>
      <div className="space-y-3 min-w-0">
        {stories.map((story,k) => (
          <article className="story-script" key={k} aria-current={k===i ? "step" : undefined}>
            <button type="button" className="actions justify-between w-full" onClick={() => preview(k)}>
              <b className="tag">Story {k+1} de {stories.length}</b>
              <span className="text-xs font-semibold text-teal-700">{k===i ? "Na tela do celular" : "Ver no celular"}</span>
            </button>
            <p className="my-3"><b>O que filmar</b> · {story.film}</p>
            <blockquote className="whitespace-pre-wrap">{story.text}</blockquote>
            <div className="actions mt-3">
              <Copy text={story.text} label="Copiar texto"/>
              <button className="btn-light" onClick={() => save(false,k)}>Baixar imagem</button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
