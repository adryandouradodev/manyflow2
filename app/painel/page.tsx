import { requireAdmin } from "@/lib/auth";
import { config } from "@/lib/config";
import { dbConfigured, listAccounts, type Account } from "@/lib/db";
import { addByTokenAction, logoutAction, removeAccountAction, saveAccountAction } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Painel – ManyFlow", robots: { index: false } };

export default async function Painel({ searchParams }: { searchParams: Promise<{ ok?: string; erro?: string }> }) {
  await requireAdmin();
  const { ok, erro } = await searchParams;

  let accounts: Account[] = [];
  let dbError = "";
  if (dbConfigured()) {
    try {
      accounts = await listAccounts();
    } catch (err) {
      console.error("[painel] erro ao listar contas", err);
      dbError = "Não foi possível ler o banco. Confira se o SQL de supabase/schema.sql foi executado.";
    }
  }

  return (
    <main>
      <header className="row">
        <h1>Contas do Instagram</h1>
        <form action={logoutAction}>
          <button className="ghost" type="submit">Sair</button>
        </form>
      </header>

      {ok && <p className="success">{ok}</p>}
      {erro && <p className="alert">{erro}</p>}
      {!dbConfigured() && (
        <p className="alert">Configure SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY e TOKEN_ENCRYPTION_KEY na Vercel.</p>
      )}
      {dbError && <p className="alert">{dbError}</p>}
      {config.accessToken && (
        <p className="muted">
          Modo antigo ativo: contas do IG_ACCESS_TOKEN que não estão aqui continuam respondendo com as variáveis
          KEYWORDS/DM_MESSAGE.
        </p>
      )}

      <section className="card">
        <h2>Conectar conta</h2>
        <p className="muted">
          Use o login da Meta para escolher o portfólio empresarial e as contas do Instagram. Repita para conectar
          contas de outros portfólios.
        </p>
        <a className="button" href="/api/oauth/start">Conectar Instagram</a>
        <details>
          <summary>Ou adicionar com um token de usuário do sistema</summary>
          <form action={addByTokenAction}>
            <label>
              Token
              <textarea name="token" rows={3} required autoComplete="off" spellCheck={false} />
            </label>
            <button type="submit">Adicionar contas deste token</button>
          </form>
        </details>
      </section>

      {accounts.length === 0 && dbConfigured() && !dbError && <p className="muted">Nenhuma conta conectada ainda.</p>}

      {accounts.map((a) => (
        <section key={a.id} className="card">
          <div className="row">
            <h2>@{a.username ?? a.id}</h2>
            <span className={a.active ? "badge on" : "badge"}>{a.active ? "Ativa" : "Pausada"}</span>
          </div>
          {!a.webhooks_ok && (
            <p className="alert">Webhooks não foram ligados para esta conta. Reconecte ou abra /api/subscribe?key=…</p>
          )}
          <form action={saveAccountAction}>
            <input type="hidden" name="id" value={a.id} />
            <label>
              Palavras-chave (separadas por vírgula; vazio = qualquer comentário)
              <input name="keywords" defaultValue={a.keywords.join(", ")} placeholder="eu quero, link, cardápio" />
            </label>
            <label>
              DM para quem comentar
              <textarea name="dm_message" rows={3} required maxLength={1000} defaultValue={a.dm_message} />
            </label>
            <label>
              Resposta pública no comentário (opcional)
              <input name="comment_reply" maxLength={300} defaultValue={a.comment_reply} />
            </label>
            <label>
              Resposta automática para quem mandar DM (opcional)
              <textarea name="dm_auto_reply" rows={2} maxLength={1000} defaultValue={a.dm_auto_reply} />
            </label>
            <label className="inline">
              <input type="checkbox" name="active" defaultChecked={a.active} /> Automação ativa
            </label>
            <button type="submit">Salvar</button>
          </form>
          <form action={removeAccountAction} className="remove">
            <input type="hidden" name="id" value={a.id} />
            <button className="danger" type="submit">Remover conta</button>
          </form>
        </section>
      ))}
    </main>
  );
}
