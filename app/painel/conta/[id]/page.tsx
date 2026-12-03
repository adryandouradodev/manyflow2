import Link from "next/link";
import { notFound } from "next/navigation";
import { SubmitButton } from "@/app/components/submit-button";
import { Field, Flash, Metrics, Toggle, Topbar, fmt, initials, timeAgo } from "@/app/components/ui";
import { requireAdmin } from "@/lib/auth";
import { getAccount, getAccountWithToken, getDispatchSummary, listPostRules, summarize, type PostRule } from "@/lib/db";
import { listMedia, mediaPreview, type Media } from "@/lib/instagram";
import { logoutAction, removeAccountAction, saveAccountAction } from "../../actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Conta – ManyFlow", robots: { index: false } };

type Params = { id: string };
type Search = { ok?: string; erro?: string; after?: string };

function PostTile({
  accountId,
  media,
  rule,
  saved,
  sent,
}: {
  accountId: string;
  media: Pick<Media, "id" | "caption" | "media_type" | "media_url" | "thumbnail_url" | "comments_count">;
  rule?: PostRule;
  /** Miniatura vinda da regra salva (sem dados atualizados da Meta). */
  saved?: boolean;
  /** DMs enviadas a partir deste post. */
  sent?: number;
}) {
  const img = mediaPreview(media);
  return (
    <Link prefetch={false} href={`/painel/conta/${accountId}/post/${media.id}`} className={`post ${rule?.active ? "ruled" : ""}`}>
      {img ? <img src={img} alt="" decoding="async" referrerPolicy="no-referrer" /> : <div className="noimg">sem prévia</div>}
      <div className="shade" />
      {rule && <span className={`pill tag ${rule.active ? "on" : ""}`}>{rule.active ? "Automação" : "Pausada"}</span>}
      {!!sent && <span className="count-badge" title="DMs enviadas a partir deste post">{fmt(sent)} DMs</span>}
      <div className="meta">
        <p>{media.caption || "Sem legenda"}</p>
        <span>
          {saved
            ? (rule?.keywords.length ? rule.keywords.join(", ") : "qualquer comentário")
            : media.media_type === "VIDEO" ? "Reel / vídeo" : media.media_type === "CAROUSEL_ALBUM" ? "Carrossel" : "Imagem"}
          {!saved && typeof media.comments_count === "number" ? ` · ${media.comments_count} coment.` : ""}
        </span>
      </div>
    </Link>
  );
}

export default async function ContaPage({ params, searchParams }: { params: Promise<Params>; searchParams: Promise<Search> }) {
  await requireAdmin();
  const { id } = await params;
  const { ok, erro, after } = await searchParams;

  const account = await getAccount(id);
  if (!account) notFound();

  const [rules, withToken, summary] = await Promise.all([listPostRules(id), getAccountWithToken(id), getDispatchSummary(id)]);
  const total = summarize(summary);
  const sentByMedia = new Map<string, number>();
  for (const r of summary) if (r.kind === "dm" && r.ok && r.media_id) sentByMedia.set(r.media_id, (sentByMedia.get(r.media_id) ?? 0) + r.total);
  const ruleByMedia = new Map(rules.map((r) => [r.media_id, r]));
  const feed = withToken ? await listMedia(withToken.token, id, after) : { ok: false, media: [], next: undefined };

  return (
    <>
      <Topbar
        crumbs={[{ href: "/painel", label: "Contas" }, { label: `@${account.username ?? id}` }]}
        actions={
          <form action={logoutAction}>
            <button className="btn btn-ghost btn-sm" type="submit">Sair</button>
          </form>
        }
      />
      <main className="shell">
        <div className="page-head">
          <div className="row">
            <span className="avatar">{initials(account.username ?? id)}</span>
            <div>
              <span className="eyebrow">Conta do Instagram</span>
              <h1>@{account.username ?? id}</h1>
            </div>
          </div>
          <span className={`pill ${account.active ? "on" : ""}`}>{account.active ? "Automação ativa" : "Pausada"}</span>
        </div>

        <Flash ok={ok} erro={erro} />

        <Metrics
          items={[
            { label: "DMs enviadas", value: fmt(total.dms), tone: "accent" },
            { label: "Últimos 7 dias", value: fmt(total.dms7d) },
            { label: "Respostas públicas", value: fmt(total.replies) },
            { label: "Respostas a DMs", value: fmt(total.dmAuto) },
            { label: "Falhas", value: fmt(total.failed), tone: total.failed ? "danger" : "muted" },
            { label: "Último disparo", value: timeAgo(total.lastAt), tone: "muted" },
          ]}
        />

        <div className="split posts-first">
          <aside className="stack">
            <form action={saveAccountAction} className="card stack">
              <input type="hidden" name="id" value={id} />
              <div>
                <h2>Regra geral</h2>
                <p className="hint" style={{ marginTop: 4 }}>Vale para posts sem automação própria.</p>
              </div>
              <Toggle name="active" label="Conta ativa" hint="Desligado = nada é enviado." defaultChecked={account.active} />
              <Toggle
                name="all_posts"
                label="Responder em todos os posts"
                hint="Desligado = só nos posts escolhidos ao lado."
                defaultChecked={account.all_posts}
              />
              <hr className="divider" style={{ margin: "4px 0" }} />
              <Field label="Palavras-chave" hint="Separadas por vírgula. Vazio = qualquer comentário.">
                <input name="keywords" defaultValue={account.keywords.join(", ")} placeholder="eu quero, link" />
              </Field>
              <Field label="DM para quem comentar">
                <textarea name="dm_message" rows={3} required maxLength={1000} defaultValue={account.dm_message} />
              </Field>
              <Field label="Resposta pública" hint="Opcional.">
                <input name="comment_reply" maxLength={300} defaultValue={account.comment_reply} />
              </Field>
              <Field label="Resposta a quem mandar DM" hint="Opcional. Vale para a conta toda.">
                <textarea name="dm_auto_reply" rows={2} maxLength={1000} defaultValue={account.dm_auto_reply} />
              </Field>
              <SubmitButton>Salvar regra geral</SubmitButton>
            </form>

            {!account.webhooks_ok && (
              <p className="flash warn">Webhooks não foram ligados. Reconecte a conta ou abra /api/subscribe.</p>
            )}

            <form action={removeAccountAction}>
              <input type="hidden" name="id" value={id} />
              <SubmitButton className="btn btn-danger btn-sm" pendingText="Removendo…">Remover conta do ManyFlow</SubmitButton>
            </form>
          </aside>

          <section className="stack-lg">
            {rules.length > 0 && (
              <div className="stack">
                <div className="row between">
                  <h2>Posts com automação</h2>
                  <span className="pill violet">{rules.filter((r) => r.active).length} ativas</span>
                </div>
                <div className="post-grid">
                  {rules.map((r) => (
                    <PostTile
                      key={r.media_id}
                      accountId={id}
                      rule={r}
                      saved
                      sent={sentByMedia.get(r.media_id)}
                      media={{ id: r.media_id, caption: r.caption ?? undefined, media_type: "IMAGE", media_url: r.thumbnail_url ?? undefined }}
                    />
                  ))}
                </div>
              </div>
            )}

            <div className="stack">
              <div className="row between wrap">
                <div>
                  <h2>Escolha um post</h2>
                  <p className="hint" style={{ marginTop: 4 }}>Clique num post para disparar DMs a partir dos comentários dele.</p>
                </div>
                {after && <Link className="btn btn-ghost btn-sm" href={`/painel/conta/${id}`}>← Mais recentes</Link>}
              </div>

              {!feed.ok ? (
                <p className="flash err">Não foi possível carregar os posts. O token pode ter perdido a permissão instagram_basic.</p>
              ) : feed.media.length === 0 ? (
                <div className="empty">Nenhum post encontrado nesta conta.</div>
              ) : (
                <div className="post-grid">
                  {feed.media.map((m) => (
                    <PostTile key={m.id} accountId={id} media={m} rule={ruleByMedia.get(m.id)} sent={sentByMedia.get(m.id)} />
                  ))}
                </div>
              )}

              {feed.next && (
                <div className="row" style={{ justifyContent: "center" }}>
                  <Link className="btn" href={`/painel/conta/${id}?after=${encodeURIComponent(feed.next)}`}>Carregar mais posts</Link>
                </div>
              )}
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
