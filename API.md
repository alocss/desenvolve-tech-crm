# API REST — Desenvolve Tech CRM

**Base local da versão 1.1** `http://127.0.0.1:3001/api/v1`. As novidades abaixo ainda não foram publicadas.

**Base de produção:** `https://desenvolve-tech-crm.vercel.app/api/v1`
**Formato:** JSON UTF-8
**Autenticação:** `Authorization: Bearer <chave>` em todas as rotas `/api/v1/*`.

Gere uma chave em **Configurações → Chaves da API** no CRM. Copie-a quando ela aparecer: o sistema guarda apenas o hash e não pode mostrá-la novamente. A chave não é a senha de login. A documentação online em [`/api/docs`](https://desenvolve-tech-crm.vercel.app/api/docs) e o contrato [`/api/openapi`](https://desenvolve-tech-crm.vercel.app/api/openapi) exigem login do dono no navegador.

## Primeira consulta no PowerShell

Defina a variável de ambiente CRM_API_KEY com a chave gerada no CRM. O exemplo consulta até cinco leads sem alterar dados.

```powershell
$headers = @{ Authorization = "Bearer $env:CRM_API_KEY" }
Invoke-RestMethod -Uri 'https://desenvolve-tech-crm.vercel.app/api/v1/leads?limit=5' -Headers $headers
```

Para importar no Postman, use [openapi.json](./openapi.json). O arquivo aponta para o servidor local na porta 3001. Confira a URL antes de alterar dados.

## Convenções

- IDs são strings geradas pelo servidor.
- Datas de entrada usam ISO 8601 **com fuso**, por exemplo `2026-12-22T10:00:00-03:00`. Datas de saída são ISO 8601 em UTC.
- Valores monetários são inteiros em **centavos**: `2990` representa R$ 29,90.
- Campos opcionais podem ser omitidos. Use `null` para limpar campos que aceitam valor nulo.
- Em geral, criação retorna `201`, leitura e atualização retornam `200`.
- Erros: `400` para JSON ou parâmetro inválido; `401` para chave ausente/inválida; `404` para registro ausente; `409` para duplicidade; `422` para dados que falharam na validação; `500` para erro interno. O corpo contém `error`; erros `422` também contêm `details`.

### Códigos de domínio

| Campo | Valores |
| --- | --- |
| `segment` | `BARBERSHOP`, `PROFESSIONAL`, `REALTOR`, `OTHER` |
| `stage` | `NEW`, `QUALIFIED`, `CONTACTED`, `REPLIED`, `INTERESTED`, `DEMO_SENT`, `MEETING`, `PROPOSAL`, `WON`, `LOST`, `SEED`, `FOLLOWUP` |
| `type` da interação | `WHATSAPP`, `SCREENSHOT`, `LINK`, `CALL`, `VISIT`, `INSTAGRAM`, `EMAIL` |
| `replyType` | `NONE`, `AUTOMATIC`, `HUMAN` |
| `billingType` | `ONE_TIME`, `MONTHLY` |
| `status` do pagamento | `PENDING`, `PAID`, `OVERDUE` |

## Leads

### `GET /leads`

Lista leads em ordem de atualização decrescente. Parâmetros opcionais: `segment`, `stage`, `search` (busca em negócio, decisor, cidade, WhatsApp principal e secundário e Instagram com ou sem @), `limit` (1 a 500; padrão 100) e `cursor`.

```json
{
  "items": [
    {
      "id": "ID_DO_LEAD",
      "businessName": "Barbearia Horizonte",
      "segment": "BARBERSHOP",
      "stage": "NEW",
      "nextFollowupAt": null,
      "client": null
    }
  ],
  "nextCursor": null
}
```

Se `nextCursor` vier preenchido, envie esse valor como `cursor` na próxima chamada. Os objetos incluem os demais campos do lead e datas de criação/atualização.

### `POST /leads`

Cria um lead. `businessName` é obrigatório (1 a 160 caracteres). `segment` assume `OTHER` e `stage` assume `NEW` se omitidos.

```json
{
  "businessName": "Barbearia Exemplo",
  "decisionMaker": "Carlos",
  "segment": "BARBERSHOP",
  "category": "Barbearia",
  "city": "Campinas",
  "neighborhood": "Centro",
  "instagramUsername": "@barbeariaexemplo",
  "instagramUrl": "https://instagram.com/barbeariaexemplo",
  "followerCount": 1200,
  "whatsapp": "5511999999999",
  "phone": "1133334444",
  "currentWebsite": null,
  "currentTool": "Agenda manual pelo WhatsApp",
  "hook": "Não tem link de agendamento",
  "offer": "Agendamento online",
  "notes": "Contato indicado por cliente",
  "stage": "NEW",
  "nextFollowupAt": "2026-12-23T10:00:00-03:00"
}
```

### `GET /leads/{id}`

Retorna o lead com `interactions` em ordem decrescente de data e `client` com pagamentos, se houver.

### `PATCH /leads/{id}`

Atualiza apenas os campos enviados. Aceita os campos de `POST /leads`, incluindo `stage` e `nextFollowupAt`.

```json
{ "stage": "CONTACTED", "nextFollowupAt": "2026-12-23T10:00:00-03:00" }
```

## Interações

### `GET /leads/{id}/interactions`

Lista a timeline do lead em ordem decrescente de `occurredAt`.

### `POST /leads/{id}/interactions`

`type` e `summary` são obrigatórios. `replyType` assume `NONE`, e `occurredAt` assume o momento atual. `nextFollowupAt` atualiza o agendamento do lead quando enviado. Se o lead estiver em `CONTACTED` e a resposta for `HUMAN`, sua etapa passa para `REPLIED`.

```json
{
  "type": "WHATSAPP",
  "occurredAt": "2026-12-22T14:30:00-03:00",
  "summary": "Enviei a apresentação do sistema",
  "replyType": "HUMAN",
  "replyText": "Pediu demonstração",
  "nextAction": "Enviar o link da demo",
  "nextFollowupAt": "2026-12-23T10:00:00-03:00"
}
```

## Follow-ups

### `GET /followups?due=today|overdue`

Retorna leads com follow-up agendado, excluindo etapas `WON` e `LOST`. `today` usa o dia atual no fuso `America/Sao_Paulo`; `overdue` retorna datas anteriores ao início desse dia. Sem `due`, retorna todos os agendados. Para concluir ou reagendar, use `PATCH /leads/{id}` com `nextFollowupAt` (ou `null` para limpar).

## Clientes e pagamentos

### `GET /clients`

Lista clientes com `lead` e `payments`, ordenados por criação decrescente.

### `POST /clients`

Converte um lead em cliente e muda sua etapa para `WON`. Todos os campos abaixo, exceto `nextDueAt` e `subscriptionMonth`, são obrigatórios. `subscriptionMonth` assume `1`.

```json
{
  "leadId": "ID_DO_LEAD",
  "service": "Agendamento online",
  "amountCents": 2990,
  "billingType": "MONTHLY",
  "startedAt": "2026-12-22T10:00:00-03:00",
  "nextDueAt": "2026-12-22T10:00:00-03:00",
  "subscriptionMonth": 1
}
```

Para barbearia com cobrança mensal, o sistema calcula o preço pelo mês da assinatura: mês 1 `2990`, meses 2–4 `4990`, mês 5 em diante `7990` centavos. O `amountCents` enviado é ignorado nesse caso. Não há cobrança automática.

### `GET /clients/{id}/payments`

Lista pagamentos do cliente em ordem decrescente de vencimento.

### `POST /clients/{id}/payments`

Registra pagamento. `amountCents` e `dueAt` são obrigatórios. `status` assume `PENDING`.

```json
{
  "amountCents": 2990,
  "dueAt": "2026-12-22T10:00:00-03:00",
  "status": "PAID",
  "paidAt": "2026-12-22T10:05:00-03:00",
  "notes": "Pix"
}
```

Ao registrar o pagamento mensal como `PAID` pela primeira vez, o mês da assinatura e o próximo vencimento avançam; para barbearias, o valor do próximo mês é atualizado. Se `paidAt` for omitido em um pagamento já marcado como `PAID`, o servidor usa o momento atual.

### `PATCH /payments/{id}`

Atualiza campos de um pagamento. Exemplo para marcar como pago:

```json
{ "status": "PAID", "paidAt": "2026-12-22T10:05:00-03:00" }
```

## Indicadores

### `GET /stats?segment=BARBERSHOP`

`segment` é opcional. Retorna `stages` (contagem por etapa), `approached` (leads abordados por WhatsApp no mês), `replied` (desses, quantos tiveram resposta humana no mês), `responseRate` (%), `interested`, `won`, `receivedCents`, `mrrCents`, `pendingCents` e `overdueCents`. O mês e o vencimento usam `America/Sao_Paulo` como referência.

## Exemplos `curl`

Substitua `SUA_CHAVE` por uma chave gerada nas Configurações. Não envie a chave em mensagens ou URLs.

```bash
curl -X POST https://desenvolve-tech-crm.vercel.app/api/v1/leads \
  -H 'Authorization: Bearer SUA_CHAVE' \
  -H 'Content-Type: application/json' \
  -d '{"businessName":"Barbearia Exemplo","segment":"BARBERSHOP"}'

curl 'https://desenvolve-tech-crm.vercel.app/api/v1/leads?segment=BARBERSHOP&limit=50' \
  -H 'Authorization: Bearer SUA_CHAVE'

curl -X PATCH https://desenvolve-tech-crm.vercel.app/api/v1/leads/ID_DO_LEAD \
  -H 'Authorization: Bearer SUA_CHAVE' \
  -H 'Content-Type: application/json' \
  -d '{"stage":"CONTACTED"}'

curl -X POST https://desenvolve-tech-crm.vercel.app/api/v1/leads/ID_DO_LEAD/interactions \
  -H 'Authorization: Bearer SUA_CHAVE' \
  -H 'Content-Type: application/json' \
  -d '{"type":"WHATSAPP","summary":"Enviei a proposta","replyType":"NONE"}'
```

No PowerShell, use `curl.exe` para executar esses exemplos; o alias `curl` pode chamar `Invoke-WebRequest`.

## API 1.1 no ambiente local

Aplique `npm run db:deploy` e `npm run db:generate` antes de iniciar o servidor. Use a mesma base nos exemplos e na geração da chave em **Configurações**. A chave de produção não funciona no banco local. Para executar os exemplos em Bash, ajuste a porta e defina `CRM_API_KEY` no ambiente.

```bash
API=http://127.0.0.1:3001/api/v1
AUTH="Authorization: Bearer $CRM_API_KEY"
```

### Contatos e demonstração

`POST /leads` e `PATCH /leads/{id}` aceitam `secondaryWhatsapp` e `demoUrl`. Ambos são opcionais e podem ser limpos com `null`. As leituras incluem os dois valores. A busca inclui o usuário do Instagram com ou sem @, sem distinguir maiúsculas e minúsculas.

```bash
curl "$API/leads" -H "$AUTH" -H 'Content-Type: application/json' \
  -d '{"businessName":"Loja Sul","instagramUsername":"loja_sul","secondaryWhatsapp":"5511999990000","demoUrl":"https://example.org/demo"}'

curl -G "$API/leads" -H "$AUTH" --data-urlencode 'search=@loja_sul'

curl -X PATCH "$API/leads/ID_DO_LEAD" -H "$AUTH" -H 'Content-Type: application/json' \
  -d '{"demoUrl":null,"secondaryWhatsapp":"5511999991111"}'
```

### `POST /leads/bulk`

Envie um array não vazio. O retorno contém `created` com `{index, lead}` e `errors` com `{index, status, error, details?}`. Os índices começam em zero. Retorna 201 quando todos são criados ou 200 quando há erros por item. JSON malformado retorna 400 e um array vazio ou um corpo de outro tipo retorna 422. Reenvie apenas os itens que falharam para evitar duplicatas.

```bash
curl "$API/leads/bulk" -H "$AUTH" -H 'Content-Type: application/json' \
  -d '[{"businessName":"Loja Norte"},{"businessName":""},{"businessName":"Loja Oeste"}]'
```

### `GET /payments`

- `status` filtra o código armazenado (`PENDING`, `PAID` ou `OVERDUE`).
- `due` filtra por vencimento no fuso de São Paulo. `today` seleciona hoje, `overdue` seleciona datas anteriores a hoje e `upcoming` começa amanhã. Sem status explícito, `overdue` exclui os quitados. Com status explícito, os filtros de data e status são combinados.
- A resposta contém `items` e `nextCursor`. Use o cursor na próxima consulta com os mesmos filtros até receber `null`. A ordem é crescente por vencimento e ID. O limite padrão é 100, entre 1 e 500. Filtros inválidos retornam 400.
- Cada item traz o pagamento completo, inclusive `amountCents` e `dueAt`, e os campos `client.id`, `client.service` e `client.lead` (id, businessName, whatsapp e secondaryWhatsapp).

```bash
curl "$API/payments?due=overdue&limit=20" -H "$AUTH"
curl "$API/payments?status=PENDING&due=today" -H "$AUTH"
curl "$API/payments?due=overdue&limit=20&cursor=CURSOR_RECEBIDO" -H "$AUTH"
```

### `DELETE /leads/{id}`

Exclui permanentemente o lead e suas interações. Retorna 204 sem corpo, 404 se o lead não existe ou 409 se há vínculo com cliente, mesmo sem pagamentos.

```bash
curl -i -X DELETE "$API/leads/ID_DO_LEAD" -H "$AUTH"
```

## Sinais e cadências

POST e PATCH de leads aceitam `signals` com até 50 textos de 1 a 50 caracteres. PATCH substitui a lista. GET /api/v1/leads?signal=Sem%20site filtra pelo texto exato.

- GET e POST /api/v1/cadences listam e criam sequências. Exemplo de criação
  `{"name":"Aquecimento","steps":[{"day":1,"title":"Interagir"},{"day":3,"title":"Enviar mensagem","text":"Olá, {{nome}}!"}]}`
- GET, PATCH e DELETE /api/v1/cadences/{id} consultam, alteram ou excluem uma sequência sem leads ativos.
- GET e PUT /api/v1/cadences/{id}/steps consultam e substituem a lista inteira em ordem crescente. Dias em uso devem permanecer.
- POST /api/v1/cadences/leads/{id} inicia ou reinicia com `{"action":"start","cadenceId":"..."}`. Use action done, skip ou remove para concluir, pular ou remover. Envie step e cadenceId para proteger contra alterações da fila. O campo cadenceStep indica o dia relativo programado. O dia 1 é hoje em São Paulo. Atrasos não deslocam as datas.
- GET /api/v1/cadences/queue retorna leads com passo vencido ou previsto para hoje, com a sequência e os passos.
- POST /api/v1/clients aceita createProject (padrão true) e briefingId (omitido busca o segmento, null desativa).

## Bibliotecas, documentos e entrega

Todas as rotas abaixo usam o prefixo `/api/v1` e Authorization Bearer. GET nas coleções aceita search, limit de 1 a 500 e cursor. Use nextCursor na próxima requisição até receber null. A ordem é por id crescente.

| Coleção | Campos de criação | Filtros adicionais |
| --- | --- | --- |
| templates | title, category (Abertura, Follow-up, Objeções, Fechamento), text | category |
| content | title, objective, steps (1 a 100 textos em ordem) | category corresponde a objective |
| projects | clientId, title, status opcional (TODO, ACTIVE, WAITING, DONE), deadline opcional (ISO ou null) | clientId, status |
| briefings | clientId, templateId ou o par title e questions, answers opcional na ordem das perguntas | clientId |
| documents | leadId, templateId, description, conditions, customer, service, amountCents, clauses, deadline ou validity | leadId, clientId |

- GET /{coleção}/{id} consulta um registro. POST na coleção cria e retorna 201. PATCH e DELETE por id estão disponíveis nas quatro primeiras coleções. PATCH de briefing aceita title e answers. PATCH de projeto mantém clientId. Arrays enviados substituem o conjunto.
- POST /content/{id}/duplicate copia a sequência. Para reordenar, envie steps completo pelo PATCH.
- GET /briefings/templates e GET /documents/templates listam modelos com id, título, categoria e body. Em contratos use service, maintenance, closed-package, partnership ou acceptance como templateId e informe deadline como texto. O lead deve estar vinculado a um cliente. Para proposta use proposal e validity em AAAA-MM-DD.
- Documentos emitidos preservam o histórico. POST /documents cria nova emissão. GET /documents/{id}/pdf baixa o PDF. Na criação, customer vem do negócio, service do cliente ou oferta e amountCents do cliente quando omitidos. Informe os dados caso não existam. clauses é opcional e personaliza o texto apenas nessa emissão. O campo validity da resposta exibe DD/MM/AAAA.
- Variáveis de mensagem e documento incluem {{nome}}, {{negocio}}, {{cidade}} e {{servico}}. Documentos também aceitam {{cliente}}, {{descricao}}, {{condicoes}}, {{valor}}, {{prazo}} e {{validade}}.
