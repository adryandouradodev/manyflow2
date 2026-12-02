import { config, OAUTH_SCOPES, redirectUri } from "@/lib/config";

export const dynamic = "force-dynamic";

export default function Home() {
  const authUrl = new URL("https://www.instagram.com/oauth/authorize");
  authUrl.searchParams.set("enable_fb_login", "0");
  authUrl.searchParams.set("force_authentication", "1");
  authUrl.searchParams.set("client_id", config.igAppId);
  authUrl.searchParams.set("redirect_uri", redirectUri());
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("scope", OAUTH_SCOPES);

  const ready = Boolean(config.igAppId && config.appUrl);

  return (
    <main>
      <h1>ManyFlow</h1>
      <p>Quem comentar nos posts recebe uma mensagem automática no direct.</p>
      <ul>
        <li>Palavras-chave: {config.keywords.length ? config.keywords.join(", ") : "qualquer comentário"}</li>
        <li>Instagram conectado: {config.accessToken ? "sim" : "não"}</li>
      </ul>
      {ready ? (
        <a
          href={authUrl.toString()}
          style={{ display: "inline-block", padding: "10px 16px", background: "#111", color: "#fff", borderRadius: 8, textDecoration: "none" }}
        >
          Conectar Instagram
        </a>
      ) : (
        <p>Configure IG_APP_ID e APP_URL na Vercel para liberar o login.</p>
      )}
      <p style={{ marginTop: 40, fontSize: 14 }}>
        <a href="/privacidade">Política de Privacidade</a> · <a href="/exclusao-de-dados">Exclusão de dados</a>
      </p>
    </main>
  );
}
