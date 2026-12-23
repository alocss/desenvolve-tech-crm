import test from "node:test";
import assert from "node:assert/strict";
import { hashSync } from "bcryptjs";
import { randomBytes } from "node:crypto";
import { db } from "../src/lib/db";
import { checkPassword } from "../src/lib/auth";

test("login administrativo preserva o proprietário e rejeita contas inativas", async (t) => {
  const ownerKey = randomBytes(20).toString("hex");
  const adminKey = randomBytes(20).toString("hex");
  const previous = { ...process.env };
  t.after(() => { process.env = previous; });
  process.env.OWNER_EMAIL = "owner@example.test";
  process.env.OWNER_PASSWORD_HASH = hashSync(ownerKey, 4);
  const admin = { id: "test", version: 2, active: true, passwordHash: hashSync(adminKey, 4) };
  const lookup = t.mock.fn( async ({ where }: {where: {email:string}}) =>
    where.email === "admin@example.test" ? admin : null
  );
  const original = db.administrator.findUnique;
  Object.assign(db.administrator, { findUnique: lookup });
  t.after(() => { Object.assign(db.administrator, { findUnique: original }); });
  assert.deepEqual(await checkPassword("OWNER@example.test", ownerKey), { role: "owner" });
  assert.equal(await checkPassword("owner@example.test", adminKey), null);
  assert.equal(lookup.mock.callCount(), 0);
  assert.deepEqual(await checkPassword(" Admin@example.test ", adminKey),
    { role: "admin", sub: "test", version: 2 });
  assert.equal(await checkPassword("admin@example.test", ownerKey), null);
  assert.equal(await checkPassword("nobody@example.test", ownerKey), null);
  admin.active = false;
  assert.equal(await checkPassword("admin@example.test", adminKey), null);
});
