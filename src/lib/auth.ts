import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { compare } from "bcryptjs";
import { createHash, timingSafeEqual } from "crypto";
import { db } from "@/lib/db";

const cookieName = "dt_session";
function secret() {
  const value = process.env.SESSION_SECRET;
  if (!value || value.length < 32) throw new Error("SESSION_SECRET precisa ter pelo menos 32 caracteres");
  return new TextEncoder().encode(value);
}
export type Principal = { role: "owner" } | { role: "admin"; sub: string; version: number };

export async function createSession(principal: Principal) {
  const token = await new SignJWT(principal)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret());
  (await cookies()).set(cookieName, token, {
    httpOnly: true, secure: process.env.NODE_ENV === "production",
    sameSite: "strict", path: "/", maxAge: 60 * 60 * 24 * 7
  });
}

export async function clearSession() { (await cookies()).delete(cookieName); }

export async function hasSession() {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, secret(), { algorithms: ["HS256"], requiredClaims: ["exp"] });
    if (payload.role === "owner") return true;
    if (payload.role !== "admin" || !payload.sub || typeof payload.version !== "number") return false;
    const account = await db.administrator.findUnique({
      where: { id: payload.sub },
      select: { active: true, version: true },
    });
    return !!account?.active && account.version === payload.version;
  } catch {
    return false;
  }
}

export async function checkPassword(email: string, password: string): Promise<Principal | null> {
  const address = email.trim().toLowerCase();
  if (!address || address.length > 254 || !password) return null;
  const owner = process.env.OWNER_EMAIL?.trim().toLowerCase();
  const hash = process.env.OWNER_PASSWORD_HASH;
  if (address === owner) {
    return hash && await compare(password, hash) ? { role: "owner" } : null;
  }
  if (Buffer.byteLength(password, "utf8") > 72) return null;
  const account = await db.administrator.findUnique({
    where: { email: address },
    select: { id: true, passwordHash: true, active: true, version: true },
  });
  // Keep the comparison cost for unknown addresses without granting access.
  const matches = await compare(password, account?.passwordHash ?? hash ?? "");
  if (!account?.active || !matches) return null;
  return { role: "admin", sub: account.id, version: account.version };
}

export async function hasApiKey(request: Request) {
  const match = /^Bearer (dt_[a-f0-9]{64})$/i.exec(request.headers.get("authorization") ?? "");
  if (!match) return false;
  const hash = createHash("sha256").update(match[1]).digest("hex");
  const prefix = match[1].slice(0, 11);
  const key = await db.apiKey.findUnique({ where: { prefix } });
  if (!key || key.revokedAt) return false;
  if (!timingSafeEqual(Buffer.from(hash, "hex"), Buffer.from(key.hash, "hex"))) return false;
  await db.apiKey.update({ where: { id: key.id }, data: { lastUsedAt: new Date() } });
  return true;
}
