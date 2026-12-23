import {extendedPaths} from "@/lib/extended-spec"
import { modulePaths } from "@/lib/module-spec";
import { hasSession } from "@/lib/auth";
const ref = (name: string) => ({ $ref: `#/components/schemas/${name}` });
const response = (schema: object) => ({ description: "Sucesso", content: { "application/json": { schema } } });
const body = (schema: object) => ({ required: true, content: { "application/json": { schema } } });
const byId = [{ name: "id", in: "path", required: true, schema: { type: "string" } }];
const security = [{ bearerAuth: [] }];
const lead = { type: "object", required: ["businessName"], properties: {
  id: { type: "string", readOnly: true }, businessName: { type: "string" }, decisionMaker: { type: "string", nullable: true },
  signals:{type:"array",maxItems:50,items:{type:"string",minLength:1,maxLength:50}},
  cadenceId:{type:["string","null"],readOnly:true},cadenceStep:{type:["integer","null"],readOnly:true},cadenceNextAt:{type:["string","null"],format:"date-time",readOnly:true},
  segment: { type: "string", enum: ["BARBERSHOP", "PROFESSIONAL", "REALTOR", "OTHER"] },
  stage: { type: "string", enum: ["NEW", "QUALIFIED", "CONTACTED", "REPLIED", "INTERESTED", "DEMO_SENT", "MEETING", "PROPOSAL", "WON", "LOST", "SEED", "FOLLOWUP"] },
  secondaryWhatsapp: { type: ["string", "null"], maxLength: 2000 },
  demoUrl: { type: ["string", "null"], format: "uri", maxLength: 500 },
  category: { type: "string" }, city: { type: "string" }, neighborhood: { type: "string" }, instagramUsername: { type: "string" }, instagramUrl: { type: "string", format: "uri" }, followerCount: { type: "integer" }, whatsapp: { type: "string" }, phone: { type: "string" }, currentWebsite: { type: "string", format: "uri" }, currentTool: { type: "string" }, hook: { type: "string" }, offer: { type: "string" }, notes: { type: "string" }, nextFollowupAt: { type: "string", format: "date-time", nullable: true }
} };
const interaction = { type: "object", required: ["type", "summary"], properties: { type: { type: "string", enum: ["WHATSAPP", "SCREENSHOT", "LINK", "CALL", "VISIT", "INSTAGRAM", "EMAIL"] }, occurredAt: { type: "string", format: "date-time" }, summary: { type: "string" }, replyType: { type: "string", enum: ["NONE", "AUTOMATIC", "HUMAN"] }, replyText: { type: "string" }, nextAction: { type: "string" }, nextFollowupAt: { type: "string", format: "date-time", nullable: true } } };
const client = { type: "object", required: ["leadId", "service", "amountCents", "billingType", "startedAt"], properties: { leadId: { type: "string" }, service: { type: "string" }, amountCents: { type: "integer" }, billingType: { type: "string", enum: ["ONE_TIME", "MONTHLY"] }, startedAt: { type: "string", format: "date-time" }, nextDueAt: { type: "string", format: "date-time", nullable: true }, subscriptionMonth: { type: "integer" },createProject:{type:"boolean",default:true},briefingId:{type:["string","null"]} } };
const payment = { type: "object", required: ["amountCents", "dueAt"], properties: { amountCents: { type: "integer" }, dueAt: { type: "string", format: "date-time" }, paidAt: { type: "string", format: "date-time", nullable: true }, status: { type: "string", enum: ["PENDING", "PAID", "OVERDUE"] }, notes: { type: "string" } } };
const leadPatch = { type: "object", properties: lead.properties };
const batchResponse = response({ type: "object", properties: {
  created: { type: "array", items: { type: "object", properties: {
    index: { type: "integer" }, lead: ref("Lead")
  } } },
  errors: { type: "array", items: { type: "object", properties: {
    index: { type: "integer" }, status: { type: "integer" }, error: { type: "string" }, details: { type: "object" }
  } } }
} });
const paymentItem = { type: "object", properties: {
  ...payment.properties, id: { type: "string" }, clientId: { type: "string" },
  notes: { type: ["string","null"] }, paidAt: { type: ["string","null"], format: "date-time" },
  createdAt: { type: "string", format: "date-time" }, updatedAt: { type: "string", format: "date-time" },
  client: { type: "object", properties: {
    id: { type: "string" }, service: { type: "string" },
    lead: { type: "object", properties: {
      id: { type: "string" }, businessName: { type: "string" },
      whatsapp: { type: ["string","null"] }, secondaryWhatsapp: { type: ["string","null"] }
    } }
  } }
} };
const steps={type:"array",minItems:1,maxItems:100,items:{type:"object",required:["day","title"],properties:{day:{type:"integer",minimum:1,maximum:3650},title:{type:"string"},text:{type:["string","null"]}}}}
const sequence={type:"object",properties:{name:{type:"string"},steps}}
const spec = {
  openapi: "3.1.0", info: { title: "Desenvolve Tech CRM API", version: "1.1.0" },
  servers: [{ url: "/" }], security,
  components: { securitySchemes: { bearerAuth: { type: "http", scheme: "bearer" } }, schemas: { Lead: lead, Interaction: interaction, Client: client, Payment: payment } },
  paths: {
    ...modulePaths,...extendedPaths,
    "/api/v1/cadences": {
      get:{summary:"Listar cadências",responses:{200:response({type:"array",items:sequence})}},
      post:{summary:"Criar cadência",requestBody:body({...sequence,required:["name","steps"]}),responses:{201:response(sequence)}}
    },
    "/api/v1/cadences/{id}": {parameters:byId,
      get:{summary:"Detalhar cadência",responses:{200:response(sequence)}},
      patch:{summary:"Editar cadência",requestBody:body(sequence),responses:{200:response(sequence)}},
      delete:{summary:"Excluir cadência livre",responses:{204:{description:"Excluída"},409:{description:"Em uso"}}}
    },
    "/api/v1/cadences/{id}/steps": {parameters:byId,
      get:{summary:"Listar passos",responses:{200:response(steps)}},
      put:{summary:"Substituir passos em ordem crescente",requestBody:body(steps),responses:{200:response(steps)}}
    },
    "/api/v1/cadences/queue": {get:{summary:"Fila de hoje e atrasos",responses:{200:response({type:"array",items:ref("Lead")})}}},
    "/api/v1/cadences/leads/{id}": {post:{summary:"Gerenciar cadência do lead",parameters:byId,requestBody:body({type:"object",required:["action"],properties:{action:{type:"string",enum:["start","done","skip","remove"]},cadenceId:{type:"string",description:"Obrigatório em start"},step:{type:"integer"}}}),responses:{200:response(ref("Lead"))}}},

    "/api/v1/leads/bulk": { post: {
      summary: "Criar leads em lote", description: "Índices começam em zero. Itens inválidos não interrompem o lote.",
      requestBody: body({ type: "array", minItems: 1, items: ref("Lead") }),
      responses: { 201: batchResponse, 200: { ...batchResponse, description: "Lote com erros por item" },
        400: { description: "JSON inválido" }, 401: { description: "Não autorizado" }, 422: { description: "Esperado um array não vazio" } }
    } },
    "/api/v1/payments": { get: {
      summary: "Listar pagamentos por vencimento e ID em ordem crescente",
      parameters: [
        { name: "status", in: "query", schema: payment.properties.status, description: "Status armazenado" },
        { name: "due", in: "query", schema: { type: "string", enum: ["today","overdue","upcoming"] },
          description: "Dia de São Paulo. Hoje, antes de hoje ou a partir de amanhã. overdue sem status exclui pagamentos quitados." },
        { name: "limit", in: "query", schema: { type: "integer", minimum: 1, maximum: 500, default: 100 } },
        { name: "cursor", in: "query", schema: { type: "string" } }
      ],
      responses: { 200: response({ type: "object", properties: {
        items: { type: "array", items: paymentItem }, nextCursor: { type: ["string", "null"] }
      } }), 400: { description: "Filtro inválido" }, 401: { description: "Não autorizado" } }
    } },
    "/api/v1/leads": { get: { summary: "Listar leads", description: "search inclui negócio, decisor, cidade, ambos os WhatsApps e Instagram com ou sem @.", parameters: [...["segment", "stage", "signal", "search", "cursor"].map(name => ({ name, in: "query", schema: { type: "string" } })), { name: "limit", in: "query", schema: { type: "integer", minimum: 1, maximum: 500, default: 100 } }], responses: { 200: response({ type: "object", properties: { items: { type: "array", items: ref("Lead") }, nextCursor: { type: "string", nullable: true } } }) } }, post: { summary: "Criar lead", requestBody: body(ref("Lead")), responses: { 201: response(ref("Lead")) } } },
    "/api/v1/leads/{id}": { delete: {
      summary: "Excluir lead e interações", parameters: byId,
      responses: { 204: { description: "Excluído, sem corpo" }, 401: { description: "Não autorizado" },
        404: { description: "Lead não encontrado" }, 409: { description: "Lead vinculado a cliente" } }
    }, get: { summary: "Detalhar lead", parameters: byId, responses: { 200: response(ref("Lead")) } }, patch: { summary: "Atualizar lead", parameters: byId, requestBody: body(leadPatch), responses: { 200: response(ref("Lead")) } } },
    "/api/v1/leads/{id}/interactions": { get: { summary: "Listar interações", parameters: byId, responses: { 200: response({ type: "array", items: ref("Interaction") }) } }, post: { summary: "Registrar interação", parameters: byId, requestBody: body(ref("Interaction")), responses: { 201: response(ref("Interaction")) } } },
    "/api/v1/followups": { get: { summary: "Listar follow-ups", parameters: [{ name: "due", in: "query", schema: { type: "string", enum: ["today", "overdue"] } }], responses: { 200: response({ type: "array", items: ref("Lead") }) } } },
    "/api/v1/clients": { get: { summary: "Listar clientes", responses: { 200: response({ type: "array", items: ref("Client") }) } }, post: { summary: "Criar cliente", requestBody: body(ref("Client")), responses: { 201: response(ref("Client")) } } },
    "/api/v1/clients/{id}/payments": { get: { summary: "Listar pagamentos", parameters: byId, responses: { 200: response({ type: "array", items: ref("Payment") }) } }, post: { summary: "Registrar pagamento", parameters: byId, requestBody: body(ref("Payment")), responses: { 201: response(ref("Payment")) } } },
    "/api/v1/payments/{id}": { patch: { summary: "Atualizar pagamento", parameters: byId, requestBody: body(ref("Payment")), responses: { 200: response(ref("Payment")) } } },
    "/api/v1/stats": { get: { summary: "Estatísticas", parameters: [{ name: "segment", in: "query", schema: { type: "string" } }], responses: { 200: response({ type: "object" }) } } }
  }
};
export async function GET() {
  if (!await hasSession()) return Response.json({ error: "Não autorizado" }, { status: 401 });
  return Response.json(spec, { headers: { "Cache-Control": "no-store" } });
}
