import Link from "next/link";
import { SubmitButton } from "@/app/components/submit-button";
import { Flash, Topbar, fmt, initials, timeAgo } from "@/app/components/ui";
import { requireAdmin } from "@/lib/auth";
import { config } from "@/lib/config";
import { dbConfigured, emptyStats, getDispatchSummary, listAccounts, listPostRules, summarize, type Account, type DispatchStats } from "@/lib/db";
import { addByTokenAction, logoutAction } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Painel – ManyFlow", robots: { index: false } };

export default async function Painel({ searchParams }: { searchParams: Promise<{ ok?: string; erro?: string }> }) {
  await requireAdmin();
  const { ok, erro } = await searchParams;

  let accounts: (Account & { rules: number; stats: DispatchStats })[] = [];
  let dbError = "";
  if (dbConfigured()) {
    try {
      const [list, summary] = await Promise.all([listAccounts(), getDispatchSummary()]);
      accounts = await Promise.all(
        list.map(async (a) => ({
          ...a,
          rules: (await listPostRules(a.id).catch(() => [])).filter((r) => r.active).length,
          stats: summary.length ? summarize(summary, (r) => r.account_id === a.id) : emptyStats(),
        })),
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
                    <div className="stat"><b className="accent">{fmt(a.stats.dms)}</b><span>DMs enviadas</span></div>
                    <div className="stat"><b>{fmt(a.stats.dms7d)}</b><span>Últimos 7 dias</span></div>
                    <div className="stat"><b>{a.rules}</b><span>Posts c/ regra</span></div>
                  </div>
                  <div className="row between hint">
                    <span>{a.all_posts ? "Responde em todos os posts" : "Só posts escolhidos"}</span>
                    <span>{a.stats.lastAt ? `Último disparo ${timeAgo(a.stats.lastAt)}` : "Sem disparos ainda"}</span>
                  </div>
                  {!a.webhooks_ok && <span className="pill warn">Webhooks desligados</span>}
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
                <div><SubmitButton pendingText="Conectando…">Adicionar contas</SubmitButton></div>
              </form>
            </details>
          </section>
        </div>
      </main>
    </>
  );
}
