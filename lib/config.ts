// Todas as configurações vêm das variáveis de ambiente da Vercel.
// O app usa a "Configuração da API com login unificado" da Meta (apps novos não têm mais o login do Instagram).
export const config = {
  appUrl: (process.env.APP_URL ?? "").replace(/\/$/, ""),
  appId: process.env.META_APP_ID ?? "",
  // Chave secreta do app (Configurações do app → Básico). Troca o código do login e assina os webhooks.
  appSecret: process.env.META_APP_SECRET ?? "",
  // ID da configuração do Login do Facebook para Empresas (login unificado).
  loginConfigId: process.env.META_LOGIN_CONFIG_ID ?? "",
  verifyToken: process.env.META_VERIFY_TOKEN ?? "",
  // Token de usuário do sistema (não expira), gerado no painel da Meta ou em "Conectar Instagram".
  accessToken: process.env.IG_ACCESS_TOKEN ?? "",
  graphVersion: process.env.GRAPH_VERSION ?? "v26.0",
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

export function redirectUri() {
  return `${config.appUrl}/api/oauth/callback`;
}

export function graphUrl(path: string) {
  return `https://graph.facebook.com/${config.graphVersion}${path}`;
}
