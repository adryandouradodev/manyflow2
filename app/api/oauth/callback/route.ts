import { NextRequest, NextResponse } from "next/server";
import { config, graphUrl, redirectUri } from "@/lib/config";
import { listAssignedAccounts, subscribeAccount } from "@/lib/instagram";
import { STATE_COOKIE, isValidState } from "@/lib/oauth";

export const dynamic = "force-dynamic";

/**
 * Login unificado: confere o state (CSRF), troca o "code" pelo token de usuário do sistema,
 * liga os webhooks das contas liberadas e mostra o token para colar em IG_ACCESS_TOKEN.
 * Detalhes de erro da Meta vão só para o log da Vercel, nunca para a tela.
 */
export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;

  if (params.get("error")) {
    console.warn("[oauth] login cancelado ou negado:", params.get("error"), params.get("error_description"));
    return fail("O login foi cancelado ou as permissões não foram concedidas.");
  }

  if (!isValidState(params.get("state"), req.cookies.get(STATE_COOKIE)?.value)) {
    console.warn("[oauth] state inválido ou ausente");
    return fail("Sessão de login expirada ou inválida.");
  }

  const code = params.get("code");
  if (!code) return fail("Código de autorização ausente.");

  const url = new URL(graphUrl("/oauth/access_token"));
  url.searchParams.set("client_id", config.appId);
  url.searchParams.set("client_secret", config.appSecret);
  url.searchParams.set("redirect_uri", redirectUri());
  url.searchParams.set("code", code);

  let token: string;
  try {
    const res = await fetch(url, { cache: "no-store" });
    const data = await res.json();
    if (!res.ok || !data.access_token) {
      console.error("[oauth] falha ao trocar code por token", res.status, JSON.stringify(data));
      return fail("Não foi possível concluir a conexão com a Meta.");
    }
    token = data.access_token;
  } catch (err) {
    console.error("[oauth] erro de rede ao obter token", err);
    return fail("Não foi possível falar com a Meta agora.");
  }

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
    <p><strong>Não compartilhe este token</strong>: ele permite enviar mensagens pela sua conta.</p>
    <textarea readonly rows="6" style="width:100%">${escape(token)}</textarea>
  `);
}

function fail(message: string) {
  return html(
    `<h1>Não foi possível conectar</h1><p>${escape(message)}</p><p><a href="/">Voltar e tentar de novo</a></p>`,
    400,
  );
}

function html(content: string, status = 200) {
  const res = new NextResponse(
    `<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><body style="font-family:system-ui;max-width:640px;margin:40px auto;padding:0 16px">${content}</body>`,
    {
      status,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
        "Referrer-Policy": "no-referrer",
      },
    },
  );
  // state é de uso único
  res.cookies.set(STATE_COOKIE, "", { path: "/api/oauth", maxAge: 0 });
  return res;
}

function escape(s: string) {
  return s.replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
}
