import { config, redirectUri } from "@/lib/config";

export const dynamic = "force-dynamic";

export default function Home() {
  const authUrl = new URL(`https://www.facebook.com/${config.graphVersion}/dialog/oauth`);
  authUrl.searchParams.set("client_id", config.appId);
  authUrl.searchParams.set("redirect_uri", redirectUri());
  authUrl.searchParams.set("config_id", config.loginConfigId);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("override_default_response_type", "true");

  const ready = Boolean(config.appId && config.appUrl && config.loginConfigId);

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
        <p>Configure META_APP_ID, META_LOGIN_CONFIG_ID e APP_URL na Vercel para liberar o login.</p>
      )}
      <p style={{ marginTop: 40, fontSize: 14 }}>
        <a href="/privacidade">Política de Privacidade</a> · <a href="/exclusao-de-dados">Exclusão de dados</a>
      </p>
    </main>
  );
}
