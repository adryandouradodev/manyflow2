// Todas as configurações vêm das variáveis de ambiente da Vercel.
export const config = {
  appUrl: (process.env.APP_URL ?? "").replace(/\/$/, ""),
  igAppId: process.env.IG_APP_ID ?? "",
  igAppSecret: process.env.IG_APP_SECRET ?? "",
  verifyToken: process.env.META_VERIFY_TOKEN ?? "",
  accessToken: process.env.IG_ACCESS_TOKEN ?? "",
  graphVersion: process.env.GRAPH_VERSION ?? "v23.0",
  // Palavras-chave separadas por vírgula. Vazio = responde a qualquer comentário.
  keywords: (process.env.KEYWORDS ?? "")
    .split(",")
    .map((k) => k.trim().toLowerCase())
    .filter(Boolean),
  dmMessage:
    process.env.DM_MESSAGE ??
    "Oi! Obrigado pelo comentário 🍕 Te mandei aqui no direct as informações.",
  // Resposta pública opcional no comentário. Vazio = não responde em público.
  commentReply: process.env.COMMENT_REPLY ?? "",
  // Resposta automática a mensagens diretas recebidas. Vazio = desligado.
  dmAutoReply: process.env.DM_AUTO_REPLY ?? "",
};

export const OAUTH_SCOPES = [
  "instagram_business_basic",
  "instagram_business_manage_comments",
  "instagram_business_manage_messages",
].join(",");

export function redirectUri() {
  return `${config.appUrl}/api/oauth/callback`;
}
