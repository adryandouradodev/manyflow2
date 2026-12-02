// Todas as configurações vêm das variáveis de ambiente da Vercel.
// O app usa a "Configuração da API com login unificado" da Meta (Login do Facebook para Empresas).
export const config = {
  appUrl: (process.env.APP_URL ?? "").replace(/\/$/, ""),
  appId: process.env.META_APP_ID ?? "",
  // Chave secreta do app (Configurações do app → Básico). Troca o código do login e assina os webhooks.
  appSecret: process.env.META_APP_SECRET ?? "",
  // ID da configuração do Login do Facebook para Empresas (login unificado).
  loginConfigId: process.env.META_LOGIN_CONFIG_ID ?? "",
  verifyToken: process.env.META_VERIFY_TOKEN ?? "",
  graphVersion: process.env.GRAPH_VERSION ?? "v27.0",

  // Banco (Supabase → Project Settings → API). A service role só é usada no servidor.
  supabaseUrl: process.env.SUPABASE_URL ?? "",
  supabaseServiceKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? "",
  // 32 bytes em base64 (openssl rand -base64 32). Criptografa os tokens no banco.
  encryptionKey: process.env.TOKEN_ENCRYPTION_KEY ?? "",
  // Senha do painel /painel.
  adminPassword: process.env.ADMIN_PASSWORD ?? "",

  // Modo antigo (uma conta só, sem banco). Continua funcionando para contas que não estão no banco.
  accessToken: process.env.IG_ACCESS_TOKEN ?? "",
  keywords: parseKeywords(process.env.KEYWORDS ?? ""),
  dmMessage:
    process.env.DM_MESSAGE ??
    "Oi! Obrigado pelo comentário 🍕 Te mandei aqui no direct as informações.",
  commentReply: process.env.COMMENT_REPLY ?? "",
  dmAutoReply: process.env.DM_AUTO_REPLY ?? "",
};

export function parseKeywords(raw: string) {
  return raw
    .split(",")
    .map((k) => k.trim().toLowerCase())
    .filter(Boolean);
}

export function redirectUri() {
  return `${config.appUrl}/api/oauth/callback`;
}

export function graphUrl(path: string) {
  return `https://graph.facebook.com/${config.graphVersion}${path}`;
}
