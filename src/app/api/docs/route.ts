import { hasSession } from "@/lib/auth";
const endpoints = [
  ["GET, POST", "/api/v1/leads", "Listar/criar leads. Campos opcionais secondaryWhatsapp e demoUrl. Filtros segment, stage e search (inclui Instagram com ou sem @). Paginação: limit e cursor."],
  ["POST", "/api/v1/leads/bulk", "Array de leads. Retorna created e errors com index a partir de zero. 201 se todos forem criados, 200 com erros por item."],
  ["DELETE", "/api/v1/leads/{id}", "Exclui lead e interações. 204 sem corpo, 404 ausente, 409 se houver cliente."],
  ["GET", "/api/v1/payments", "Pagamentos com client e client.lead. Filtros status (PENDING, PAID, OVERDUE), due (today, overdue, upcoming) em São Paulo. limit de 1 a 500 e cursor. Retorna items e nextCursor."],
  ["GET, PATCH", "/api/v1/leads/{id}", "Consultar/atualizar lead e etapa."],
  ["GET, POST", "/api/v1/leads/{id}/interactions", "Timeline e novas interações."],
  ["GET", "/api/v1/followups?due=today|overdue", "Follow-ups do dia ou vencidos."],
  ["GET, POST", "/api/v1/clients", "Listar/criar clientes."],
  ["GET, POST", "/api/v1/clients/{id}/payments", "Listar/registrar pagamentos."],
  ["PATCH", "/api/v1/payments/{id}", "Atualizar pagamento."],
  ["GET", "/api/v1/stats", "Métricas; filtro segment. Resposta em centavos."],
];
export async function GET() {
  if (!await hasSession()) return new Response("Não autorizado", { status: 401 });
  const rows = endpoints.map(([method, path, desc]) => `<tr><td>${method}</td><td><code>${path}</code></td><td>${desc}</td></tr>`).join("");
  return new Response(`<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>API Desenvolve Tech</title><style>body{font:16px system-ui;max-width:960px;margin:3rem auto;padding:0 1rem;color:#11232d}table{width:100%;border-collapse:collapse}td,th{padding:.8rem;border-bottom:1px solid #ddd;text-align:left}code,pre{background:#f1f5f4;padding:.2rem .4rem;border-radius:5px}pre{padding:1rem;overflow:auto}</style><h1>API Desenvolve Tech</h1><p>Especificação OpenAPI: <a href="/api/openapi">/api/openapi</a>.</p><p>Autentique com <code>Authorization: Bearer dt_...</code>. Gere a chave em Configurações. A chave aparece uma única vez.</p><table><thead><tr><th>Método</th><th>Caminho</th><th>Descrição</th></tr></thead><tbody>${rows}</tbody></table><h2>Exemplo</h2><pre>curl -X POST https://SEU-DOMINIO/api/v1/leads \\\n  -H 'Authorization: Bearer SUA_CHAVE' \\\n  -H 'Content-Type: application/json' \\\n  -d '{"businessName":"Barbearia Exemplo","segment":"BARBERSHOP"}'</pre><p>Datas devem estar em ISO 8601 com fuso, por exemplo <code>2026-12-22T15:00:00-03:00</code>. Valores monetários usam centavos inteiros.</p></html>`, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}
