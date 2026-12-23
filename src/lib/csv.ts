const columns = ["businessName", "decisionMaker", "segment", "category", "city", "neighborhood", "instagramUsername", "instagramUrl", "followerCount", "whatsapp", "secondaryWhatsapp", "demoUrl", "phone", "currentWebsite", "currentTool", "hook", "offer", "notes", "stage", "nextFollowupAt"] as const;
export const csvColumns = [...columns];
export function readSheet(text:string){
 const first=text.split(/\r?\n/)[0].replace(/"(?:[^"]|"")*"/g,"")
 const delimiter=["\t",";",","].sort((a,b)=>first.split(b).length-first.split(a).length)[0]
  const rows: string[][] = [];
  let row: string[] = [], field = "", quoted = false;
  text = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) { if (ch === '"' && text[i+1] === '"') { field += '"'; i++; } else if (ch === '"') quoted = false; else field += ch; }
    else if (ch === '"') quoted = true;
    else if (ch === delimiter) { row.push(field); field = ""; }
    else if (ch === "\n") { row.push(field.replace(/\r$/, "")); if (row.some(Boolean)) rows.push(row); row = []; field = ""; }
    else field += ch;
  }
  if (quoted) throw new Error("CSV com aspas não fechadas");
  row.push(field.replace(/\r$/, "")); if (row.some(Boolean)) rows.push(row);
  if(rows.some(r=>r.length!==rows[0].length))throw Error("Há linhas com números diferentes de colunas.")
  return rows
}
export function parseCsv(text:string): Record<string,string>[] {
 const rows=readSheet(text)
  if (!rows.length) return [];
  const header = rows.shift()!;
  if (!header.includes("businessName")) throw new Error("CSV precisa da coluna businessName");
  return rows.map((cells, index) => {
    if (cells.length !== header.length) throw new Error(`Linha ${index + 2}: número de colunas inválido`);
    return Object.fromEntries(header.map((name, i) => [name, cells[i]]));
  });
}
export function toCsv(rows: Record<string, unknown>[]) {
  const escape = (value: unknown) => {
    const raw = String(value ?? "");
    const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
    return `"${safe.replaceAll('"', '""')}"`;
  };
  return "\uFEFF" + columns.join(",") + "\r\n" + rows.map(row => columns.map(k => escape(row[k])).join(",")).join("\r\n") + "\r\n";
}
