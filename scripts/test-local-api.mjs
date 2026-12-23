import { PrismaClient } from "@prisma/client";
import { randomBytes, createHash } from "node:crypto";
import assert from "node:assert/strict";
process.loadEnvFile(".env");
const url = new URL(process.env.DATABASE_URL);
assert.equal(url.host, "127.0.0.1:55432");
assert.equal(url.searchParams.get("schema"), "crm_dev");
const db = new PrismaClient();
const key = "dt_" + randomBytes(32).toString("hex");
const marker = randomBytes(8).toString("hex");
const base = "http://127.0.0.1:3001/api/v1";
const token = await db.apiKey.create({ data: { label: marker, prefix: key.slice(0,11), hash: createHash("sha256").update(key).digest("hex") } });
async function call(path, status=200, method="GET", data) {
  const r = await fetch(base + path, { method, headers: { Authorization: "Bearer " + key, "Content-Type":"application/json" }, body: JSON.stringify(data) });
  const text = await r.text();
  assert.equal(r.status,status,method+" "+path+" "+r.status+" "+text.slice(0,120));
  if (status === 204) return assert.equal(text,"");
  return JSON.parse(text);
}
try {
  assert.equal((await fetch(base+"/payments")).status,401);
  const batch = await call("/leads/bulk",200,"POST",[
    { businessName:marker, instagramUsername:"@shop_"+marker, secondaryWhatsapp:"123", demoUrl:"https://example.org" },
    { businessName:"" }, { businessName:marker, instagramUsername:marker }
  ]);
  assert.equal(batch.errors[0].index,1);
  assert.equal(batch.errors[0].status,422);
  const [a,b] = batch.created.map(row=>row.lead);
  assert.equal(a.secondaryWhatsapp,"123");
  assert.equal((await call("/leads/"+a.id,200,"PATCH",{ demoUrl:null })).demoUrl,null);
  for (const q of ["shop_"+marker,"@SHOP_"+marker]) assert.equal((await call("/leads?search="+q)).items[0].id,a.id);
  assert.ok((await call("/leads?search=@"+marker)).items.some(l=>l.id===b.id));
  await call("/leads/"+a.id+"/interactions",201,"POST",{type:"WHATSAPP",summary:"Teste"});
  await call("/leads/"+a.id,204,"DELETE");
  await call("/leads/"+a.id,404,"DELETE");
  assert.equal(await db.interaction.count({where:{leadId:a.id}}),0);
  const now = new Date().toISOString();
  const client = await call("/clients",201,"POST",{leadId:b.id,service:marker,amountCents:7500,billingType:"ONE_TIME",startedAt:now});
  await call("/leads/"+b.id,409,"DELETE");
  for (const [days,status] of [[-2,"PENDING"],[-1,"OVERDUE"],[0,"PENDING"],[2,"PENDING"],[-1,"PAID"]]) {
    await call("/clients/"+client.id+"/payments",201,"POST",{dueAt:new Date(Date.now()+86400000*days).toISOString(),amountCents:7500,status});
  }
  await call("/leads/"+b.id,409,"DELETE");
  for (const [query,count] of [["due=overdue",2],["due=today",1],["due=upcoming",1],["status=PAID",1],["status=PENDING&due=overdue",1]]) {
    const page = await call("/payments?"+query);
    assert.equal(page.items.filter(p=>p.client.lead.id===b.id).length,count);
  }
  const page = await call("/payments?limit=1");
  assert.ok(page.nextCursor);
  assert.notEqual((await call("/payments?limit=1&cursor="+page.nextCursor)).items[0].id,page.items[0].id);
  for (const q of ["limit=0","limit=501","status=BAD","due=bad"]) await call("/payments?"+q,400);
  console.log("OK: lotes, busca, exclusão, restrições e pagamentos");
} finally {
  await db.client.deleteMany({where:{service:marker,lead:{businessName:marker}}});
  await db.lead.deleteMany({where:{businessName:marker}});
  await db.apiKey.delete({where:{id:token.id}});
  await db.$disconnect();
}
