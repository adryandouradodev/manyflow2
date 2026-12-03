import { redirect } from "next/navigation";
import { SubmitButton } from "@/app/components/submit-button";
import { Topbar } from "@/app/components/ui";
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
    <>
      <Topbar />
      <main className="shell narrow" style={{ paddingTop: "8vh" }}>
        <div className="stack-lg">
          <div>
            <span className="eyebrow">Acesso restrito</span>
            <h1 style={{ marginTop: 8 }}>Entrar no painel</h1>
          </div>
          {!configured ? (
            <p className="flash warn">Configure ADMIN_PASSWORD e TOKEN_ENCRYPTION_KEY na Vercel para liberar o painel.</p>
          ) : (
            <form action={loginAction} className="card stack">
              {erro && <p className="flash err" style={{ margin: 0 }}>Senha incorreta.</p>}
              <label className="field">
                <span className="label">Senha</span>
                <input type="password" name="password" required autoFocus autoComplete="current-password" />
              </label>
              <SubmitButton className="btn btn-solid" pendingText="Entrando…">Entrar</SubmitButton>
            </form>
          )}
        </div>
      </main>
    </>
  );
}
