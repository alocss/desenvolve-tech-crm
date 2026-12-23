import { savedSections, structuredContract } from "./issuing";
import { db } from "@/lib/db";
import { money, shortDate } from "@/lib/constants";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
export async function documentPdf(id: string) {
  const d = await db.document.findUnique({ where: { id } });
  if (!d) return new Response(null, { status: 404 });
  const pdf = await PDFDocument.create(),
    regular = await pdf.embedFont(StandardFonts.Helvetica),
    bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const chars = new Set(regular.getCharacterSet());
  const ink = rgb(34 / 255, 30 / 255, 26 / 255),
    bronze = rgb(129 / 255, 88 / 255, 21 / 255);
  const issued = shortDate(d.createdAt);
  function sheet() {
    const page = pdf.addPage([595, 842]);
    page.drawText("DT   /   DESENVOLVE TECH", { x: 50, y: 780, size: 12, font: bold, color: bronze });
    page.drawLine({ start: { x: 50, y: 764 }, end: { x: 545, y: 764 }, color: bronze, thickness: 1 });
    page.drawText(issued + "     /     " + pdf.getPageCount(), {
      x: 50,
      y: 36,
      size: 10,
      font: regular,
      color: bronze,
    });
    return page;
  }
  let page = sheet(),
    y = 726;
  function paragraph(text: string, size = 12, font = regular) {
    const clean = Array.from(text.replace(/\r/g, "").replace(/\t/g, "    "), (c) =>
      c === "\n" || chars.has(c.codePointAt(0)!) ? c : "?",
    ).join("");
    function line(value: string) {
      if (y < 64) {
        page = sheet();
        y = 726;
      }
      page.drawText(value, { font, size, color: ink, x: 50, y });
      y -= size * 1.55;
    }
    for (const part of clean.split("\n")) {
      let buffer = "";
      for (const word of part.split(/ +/)) {
        if (font.widthOfTextAtSize(buffer + " " + word, size) > 495 && buffer) {
          line(buffer);
          buffer = "";
        }
        if (buffer) buffer += " ";
        for (const c of word) {
          if (font.widthOfTextAtSize(buffer + c, size) > 495) {
            line(buffer);
            buffer = "";
          }
          buffer += c;
        }
      }
      line(buffer);
    }
    y -= 10;
  }
  const contract = d.clientId || d.templateId === structuredContract;
  if (d.details) {
    if (contract) paragraph("Contrato de prestação de serviços", 21, bold);
    for (const [i, section] of savedSections(d.details).entries()) {
      if (y < 150) {
        page = sheet();
        y = 726;
      }
      paragraph(section.title, !i && !contract ? 21 : 14, bold);
      paragraph(section.text);
    }
  } else {
    paragraph((d.clientId ? "Contrato · " : "") + d.title, 21, bold);
    paragraph(d.customer + "   /   " + d.service, 14, bold);
    paragraph(
      money(d.amountCents) +
        (d.deadline ? "   ·   Prazo " + d.deadline : "") +
        (d.validity ? "   ·   Validade " + d.validity : ""),
      12,
      bold,
    );
    paragraph(d.body);
  }
  if (contract) {
    if (y < 140) {
      page = sheet();
      y = 726;
    }
    for (const [i, label] of ["Contratante", d.details ? "Contratado" : "Desenvolve Tech"].entries()) {
      const x = 50 + i * 265;
      page.drawLine({ start: { x, y: y - 44 }, end: { x: x + 225, y: y - 44 }, color: ink, thickness: 0.8 });
      page.drawText(label, { x, y: y - 62, size: 11, font: regular, color: ink });
    }
  }
  return new Response(Buffer.from(await pdf.save()), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="documento-' + d.id + '.pdf"',
      "Cache-Control": "private, no-store",
    },
  });
}
