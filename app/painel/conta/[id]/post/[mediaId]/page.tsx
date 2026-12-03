import { notFound } from "next/navigation";
import { SubmitButton } from "@/app/components/submit-button";
import { Field, Flash, Metrics, Toggle, Topbar, fmt, timeAgo } from "@/app/components/ui";
import { requireAdmin } from "@/lib/auth";
import { getAccountWithToken, getDispatchSummary, getPostRule, summarize } from "@/lib/db";
import { getMedia, mediaPreview } from "@/lib/instagram";
import { deletePostRuleAction, logoutAction, savePostRuleAction } from "../../../../actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Automação do post – ManyFlow", robots: { index: false } };

type Params = { id: string; mediaId: string };

export default async function PostPage({
  params,
  searchParams,
}: {
  params: Promise<Params>;
  searchParams: Promise<{ ok?: string; erro?: string }>;
}) {
  await requireAdmin();
  const { id, mediaId } = await params;
  const { ok, erro } = await searchParams;

  const account = await getAccountWithToken(id);
  if (!account) notFound();
  const [media, rule, summary] = await Promise.all([
    getMedia(account.token, mediaId),
    getPostRule(id, mediaId),
    getDispatchSummary(id),
  ]);
  const stats = summarize(summary, (r) => r.media_id === mediaId);
  if (!media && !rule) notFound();

  const image = media ? mediaPreview(media) : rule?.thumbnail_url;
  const caption = media?.caption ?? rule?.caption ?? "";
  const permalink = media?.permalink ?? rule?.permalink ?? "";
  const when = media?.timestamp ? new Date(media.timestamp).toLocaleDateString("pt-BR", { dateStyle: "medium" }) : null;

  return (
    <>
      <Topbar
        crumbs={[
          { href: "/painel", label: "Contas" },
          { href: `/painel/conta/${id}`, label: `@${account.username ?? id}` },
          { label: "Post" },
        ]}
        actions={
          <form action={logoutAction}>
            <button className="btn btn-ghost btn-sm" type="submit">Sair</button>
          </form>
        }
      />
      <main className="shell">
        <div className="page-head">
          <div>
            <span className="eyebrow">Automação por post</span>
            <h1>Comentou, recebeu no direct</h1>
            <p>Quem comentar neste post (com as palavras-chave, se houver) recebe a mensagem abaixo no direct.</p>
          </div>
          {rule ? (
            <span className={`pill ${rule.active ? "on" : ""}`}>{rule.active ? "Ativa" : "Pausada"}</span>
          ) : (
            <span className="pill">Sem automação</span>
          )}
        </div>

        <Flash ok={ok} erro={erro} />
        <Metrics
          items={[
            { label: "DMs enviadas", value: fmt(stats.dms), tone: "accent" },
            { label: "Últimos 7 dias", value: fmt(stats.dms7d) },
            { label: "Respostas públicas", value: fmt(stats.replies) },
            { label: "Falhas", value: fmt(stats.failed), tone: stats.failed ? "danger" : "muted" },
            { label: "Último disparo", value: timeAgo(stats.lastAt), tone: "muted" },
          ]}
        />

        {!media && <p className="flash warn">Não foi possível carregar o post na Meta agora. Exibindo os dados salvos.</p>}

        <div className="split">
          <aside className="preview">
            {image ? <img src={image} alt="" referrerPolicy="no-referrer" /> : null}
            <div className="body">
              <div className="row between">
                <span className="label">{when ?? "Post"}</span>
                {typeof media?.comments_count === "number" && <span className="hint mono">{media.comments_count} comentários</span>}
              </div>
              {caption && <p className="caption">{caption}</p>}
              {permalink && (
                <a className="btn btn-ghost btn-sm" href={permalink} target="_blank" rel="noreferrer">Abrir no Instagram ↗</a>
              )}
            </div>
          </aside>

          <section className="stack">
            <form action={savePostRuleAction} className="card stack">
              <input type="hidden" name="account_id" value={id} />
              <input type="hidden" name="media_id" value={mediaId} />
              <input type="hidden" name="permalink" value={permalink} />
              <input type="hidden" name="caption" value={caption.slice(0, 500)} />
              <input type="hidden" name="thumbnail_url" value={image ?? ""} />

              <Toggle name="active" label="Automação ativa neste post" defaultChecked={rule?.active ?? true} />
              <hr className="divider" style={{ margin: "4px 0" }} />
              <Field label="Palavras-chave" hint="Separadas por vírgula, sem diferenciar acentos. Vazio = qualquer comentário.">
                <input name="keywords" defaultValue={rule?.keywords.join(", ") ?? ""} placeholder="eu quero, link, preço" />
              </Field>
              <Field label="Mensagem no direct" hint="Enviada como resposta privada ao comentário (1 por comentário, até 7 dias).">
                <textarea
                  name="dm_message"
                  rows={5}
                  required
                  maxLength={1000}
                  defaultValue={rule?.dm_message ?? ""}
                  placeholder="Oi! Aqui está o link que você pediu: https://…"
                />
              </Field>
              <Field label="Resposta pública no comentário" hint="Opcional. Ex.: “Te mandei no direct!”">
                <input name="comment_reply" maxLength={300} defaultValue={rule?.comment_reply ?? ""} />
              </Field>
              <div className="row">
                <SubmitButton className="btn btn-solid">{rule ? "Salvar automação" : "Criar automação"}</SubmitButton>
              </div>
            </form>

            {rule && (
              <form action={deletePostRuleAction}>
                <input type="hidden" name="account_id" value={id} />
                <input type="hidden" name="media_id" value={mediaId} />
                <SubmitButton className="btn btn-danger btn-sm" pendingText="Removendo…">Remover automação deste post</SubmitButton>
              </form>
            )}
          </section>
        </div>
      </main>
    </>
  );
}
