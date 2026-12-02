import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { config } from "@/lib/config";
import { STATE_COOKIE, buildAuthUrl, newState } from "@/lib/oauth";

export const dynamic = "force-dynamic";

/** Só o administrador conecta contas. Gera o state, guarda num cookie e manda para o login da Meta. */
export async function GET(req: NextRequest) {
  if (!(await isAdmin())) return NextResponse.redirect(new URL("/entrar", req.url));
  if (!config.appId || !config.appUrl || !config.loginConfigId) {
    return new NextResponse("Login não configurado.", { status: 503 });
  }
  const state = newState();
  const res = NextResponse.redirect(buildAuthUrl(state));
  res.cookies.set(STATE_COOKIE, state, {
    httpOnly: true,
    secure: true,
    sameSite: "lax", // precisa voltar no redirect vindo do facebook.com
    path: "/api/oauth",
    maxAge: 600,
  });
  return res;
}
