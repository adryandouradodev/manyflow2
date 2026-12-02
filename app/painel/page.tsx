import Link from "next/link";
import { Flash, Topbar, initials } from "@/app/components/ui";
import { requireAdmin } from "@/lib/auth";
import { config } from "@/lib/config";
import { dbConfigured, listAccounts, listPostRules, type Account } from "@/lib/db";
import { addByTokenAction, logoutAction } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Painel – ManyFlow", robots: { index: false } };

export default async function Painel({ searchParams }: { searchParams: Promise<{ ok?: string; erro?: string }> }) {
  await requireAdmin();
  const { ok, erro } = await searchParams;

  let accounts: (Account & { rules: number })[] = [];
  let dbError = "";
  if (dbConfigured()) {
    try {
      const list = await listAccounts();
      accounts = await Promise.all(
        list.map(async (a) => ({ ...a, rules: (await listPostRules(a.id).catch(() => [])).filter((r) => r.active).length })),
      );
    } catch (err) {
      console.error("[painel] erro ao listar contas", err);
      dbError = "Não foi possível ler o banco. Confira se os SQLs da pasta supabase/ foram executados.";
    }
  }

  return (
    <>
      <Topbar
        actions={
          <form action={logoutAction}>
            <button className="btn btn-ghost btn-sm" type="submit">Sair</button>
          </form>
        }
      />
      <main className="shell">
        <div className="page-head">
          <div>
            <span className="eyebrow">Painel</span>
            <h1>Contas conectadas</h1>
            <p>Cada conta tem suas próprias regras. Abra uma conta para escolher posts e definir o que enviar no direct.</p>
          </div>
          <a className="btn btn-solid" href="/api/oauth/start">Conectar Instagram</a>
        </div>

        <Flash ok={ok} erro={erro} />
        {!dbConfigured() && (
          <p className="flash warn">Configure SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY e TOKEN_ENCRYPTION_KEY na Vercel.</p>
        )}
        {dbError && <p className="flash err">{dbError}</p>}
        {config.accessToken && (
          <p className="flash warn">
            Modo antigo ativo: contas do IG_ACCESS_TOKEN que não estão aqui respondem com as variáveis KEYWORDS/DM_MESSAGE.
          </p>
        )}

        <div className="stack-lg">
          {accounts.length === 0 && dbConfigured() && !dbError ? (
            <div className="empty">
              <h2>Nenhuma conta ainda</h2>
              <p style={{ marginTop: 6 }}>Conecte pelo login da Meta ou adicione com um token de usuário do sistema.</p>
            </div>
          ) : (
            <div className="grid-2">
              {accounts.map((a) => (
                <Link key={a.id} href={`/painel/conta/${a.id}`} className="card account-card">
                  <div className="row">
                    <span className="avatar">{initials(a.username ?? a.id)}</span>
                    <div className="grow">
                      <h2>@{a.username ?? a.id}</h2>
                      <span className="hint mono">ID {a.id}</span>
                    </div>
                    <span className={`pill ${a.active ? "on" : ""}`}>{a.active ? "Ativa" : "Pausada"}</span>
                  </div>
                  <div className="stats">
                    <div className="stat"><b>{a.rules}</b><span>Posts c/ regra</span></div>
                    <div className="stat"><b>{a.all_posts ? "Todos" : "Só regras"}</b><span>Escopo</span></div>
                    <div className="stat"><b>{a.webhooks_ok ? "OK" : "—"}</b><span>Webhooks</span></div>
                  </div>
                </Link>
              ))}
            </div>
          )}

          <section className="card">
            <details>
              <summary>Adicionar com token de usuário do sistema</summary>
              <form action={addByTokenAction} className="stack" style={{ marginTop: 16 }}>
                <label className="field">
                  <span className="label">Token</span>
                  <textarea name="token" rows={3} required autoComplete="off" spellCheck={false} placeholder="EAA…" />
                  <span className="hint">Gerado na Business Suite → Usuários do sistema. Todas as contas do Instagram atribuídas a ele serão adicionadas.</span>
                </label>
                <div><button className="btn btn-primary" type="submit">Adicionar contas</button></div>
              </form>
            </details>
          </section>
        </div>
      </main>
    </>
  );
}
