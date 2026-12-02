import { NextRequest, NextResponse } from "next/server";
import { config, graphUrl, redirectUri } from "@/lib/config";
import { listAssignedAccounts, subscribeAccount } from "@/lib/instagram";

export const dynamic = "force-dynamic";

/**
 * Login unificado: recebe o "code", troca pelo token de usuário do sistema (não expira),
 * liga os webhooks das contas liberadas e mostra o token para colar em IG_ACCESS_TOKEN.
 */
export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const error = req.nextUrl.searchParams.get("error_description");
  if (!code) return html(`<h1>Erro no login</h1><p>${escape(error ?? "Código ausente.")}</p>`, 400);

  const url = new URL(graphUrl("/oauth/access_token"));
  url.searchParams.set("client_id", config.appId);
  url.searchParams.set("client_secret", config.appSecret);
  url.searchParams.set("redirect_uri", redirectUri());
  url.searchParams.set("code", code);

  const res = await fetch(url);
  const data = await res.json();
  if (!res.ok || !data.access_token) {
    return html(`<h1>Falha ao obter token</h1><pre>${escape(JSON.stringify(data, null, 2))}</pre>`, 400);
  }
  const token: string = data.access_token;

  const { accounts } = await listAssignedAccounts(token);
  const rows: string[] = [];
  for (const a of accounts) {
    const sub = await subscribeAccount(a.id, token);
    rows.push(`<li>@${escape(a.username ?? "?")} (ID ${escape(a.id)}): webhooks ${sub.ok ? "ligados ✅" : "falharam ❌"}</li>`);
  }

  return html(`
    <h1>Instagram conectado ✅</h1>
    <ul>${rows.join("") || "<li>Nenhuma conta do Instagram foi liberada na tela de permissão.</li>"}</ul>
    <p>Copie o token abaixo e cole na variável <code>IG_ACCESS_TOKEN</code> da Vercel (tipo Secret). Depois faça um redeploy.</p>
    <textarea readonly rows="6" style="width:100%">${escape(token)}</textarea>
  `);
}

function html(content: string, status = 200) {
  return new NextResponse(
    `<!doctype html><meta charset="utf-8"><body style="font-family:system-ui;max-width:640px;margin:40px auto;padding:0 16px">${content}</body>`,
    { status, headers: { "Content-Type": "text/html; charset=utf-8" } },
  );
}

function escape(s: string) {
  return s.replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
}
