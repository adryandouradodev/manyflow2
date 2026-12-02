import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { config } from "@/lib/config";
import { loginAction } from "../painel/actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Entrar – ManyFlow", robots: { index: false } };

export default async function Entrar({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  if (await isAdmin()) redirect("/painel");
  const { erro } = await searchParams;
  const configured = Boolean(config.adminPassword && config.encryptionKey);

  return (
    <main>
      <h1>Entrar no painel</h1>
      {!configured ? (
        <p className="alert">Configure ADMIN_PASSWORD e TOKEN_ENCRYPTION_KEY na Vercel para liberar o painel.</p>
      ) : (
        <form action={loginAction} className="card">
          {erro && <p className="alert">Senha incorreta.</p>}
          <label>
            Senha
            <input type="password" name="password" required autoFocus autoComplete="current-password" />
          </label>
          <button type="submit">Entrar</button>
        </form>
      )}
    </main>
  );
}
