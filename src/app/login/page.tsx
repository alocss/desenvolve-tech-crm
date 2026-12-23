import { loginAction } from "@/app/actions";
import { hasSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Threads } from "@/components/threads";

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await hasSession()) redirect("/");
  const { error } = await searchParams;
  const localLogin = process.env.NODE_ENV === "development" && process.env.OWNER_EMAIL === "admin@crm.local";
  return <main className="login">
    <section className="identity">
      <div className="mark">DT<span>CRM</span></div>
      <Threads/>
      <p>DESENVOLVE<br/><strong>TECH</strong></p>
    </section>
    <section className="access">
      <form action={loginAction} className="space-y-6">
        <div><p className="eyebrow">Acesso administrativo</p><h1>Entrar no <em>CRM</em></h1></div>
        {error && <p role="alert" className="text-sm text-red-700">
          {error === "unavailable" ? "Não foi possível verificar o acesso agora. Tente novamente em instantes." : "E-mail ou senha inválidos."}
        </p>}
        {localLogin && <p className="text-sm">
          Ambiente local · Use a senha da segunda linha de <code>.local-login.txt</code> na pasta do CRM.
        </p>}
        <label>E-mail<input name="email" type="email" autoComplete="username" defaultValue={localLogin ? "admin@crm.local" : undefined} placeholder="seu@email.com" required className="mt-2"/></label>
        <label>Senha<input name="password" type="password" autoComplete="current-password" required className="mt-2"/></label>
        <button className="btn w-full">Entrar <ArrowRight size={17}/></button>
      </form>
    </section>
  </main>;
}
