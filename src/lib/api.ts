import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { ZodError } from "zod";
import { hasApiKey } from "@/lib/auth";

export async function authorize(request: Request) {
  if (await hasApiKey(request)) return null;
  return NextResponse.json({ error: "Não autorizado" }, { status: 401, headers: { "WWW-Authenticate": "Bearer" } });
}
export function apiError(error: unknown) {
  if (error instanceof ZodError) return NextResponse.json({ error: "Dados inválidos", details: error.flatten() }, { status: 422 });
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2025") return NextResponse.json({ error: "Registro não encontrado" }, { status: 404 });
    if (error.code === "P2002") return NextResponse.json({ error: "Registro duplicado" }, { status: 409 });
  }
  console.error(error);
  return NextResponse.json({ error: "Erro interno" }, { status: 500 });
}
export async function jsonBody(request: Request) {
  try { return await request.json(); } catch { throw new SyntaxError("JSON inválido"); }
}
export function badJson(error: unknown) {
  if (error instanceof SyntaxError) return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  return apiError(error);
}
