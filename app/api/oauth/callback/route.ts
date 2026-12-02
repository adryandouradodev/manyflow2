import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { config, graphUrl, redirectUri } from "@/lib/config";
import { connectAccountsFromToken } from "@/lib/connect";
import { dbConfigured } from "@/lib/db";
import { STATE_COOKIE, isValidState } from "@/lib/oauth";

export const dynamic = "force-dynamic";

/**
 * Login unificado: confere o state (CSRF) e a sessão do painel, troca o "code" pelo token,
 * salva no banco todas as contas do Instagram liberadas e volta para o painel.
 * Detalhes de erro da Meta vão só para o log da Vercel, nunca para a tela.
 */
export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const back = (status: "ok" | "erro", msg: string) => {
    const url = new URL("/painel", config.appUrl || req.url);
    url.searchParams.set(status, msg);
    const res = NextResponse.redirect(url);
    res.cookies.set(STATE_COOKIE, "", { path: "/api/oauth", maxAge: 0 }); // state é de uso único
    return res;
  };

  if (!(await isAdmin())) return NextResponse.redirect(new URL("/entrar", req.url));

  if (params.get("error")) {
    console.warn("[oauth] login cancelado ou negado:", params.get("error"), params.get("error_description"));
    return back("erro", "O login foi cancelado ou as permissões não foram concedidas.");
  }
  if (!isValidState(params.get("state"), req.cookies.get(STATE_COOKIE)?.value)) {
    console.warn("[oauth] state inválido ou ausente");
    return back("erro", "Sessão de login expirada ou inválida. Tente de novo.");
  }
  const code = params.get("code");
  if (!code) return back("erro", "Código de autorização ausente.");
  if (!dbConfigured()) return back("erro", "Configure o banco (Supabase) antes de conectar contas.");

  const url = new URL(graphUrl("/oauth/access_token"));
  url.searchParams.set("client_id", config.appId);
  url.searchParams.set("client_secret", config.appSecret);
  url.searchParams.set("redirect_uri", redirectUri());
  url.searchParams.set("code", code);

  try {
    const res = await fetch(url, { cache: "no-store" });
    const data = await res.json();
    if (!res.ok || !data.access_token) {
      console.error("[oauth] falha ao trocar code por token", res.status, JSON.stringify(data));
      return back("erro", "Não foi possível concluir a conexão com a Meta.");
    }
    const connected = await connectAccountsFromToken(data.access_token);
    if (connected.length === 0) {
      return back("erro", "Nenhuma conta do Instagram foi liberada na tela de permissão.");
    }
    const names = connected.map((a) => `@${a.username ?? a.id}`).join(", ");
    return back("ok", `Conectado: ${names}`);
  } catch (err) {
    console.error("[oauth] erro ao conectar contas", err);
    return back("erro", "Não foi possível concluir a conexão. Veja os logs da Vercel.");
  }
}
