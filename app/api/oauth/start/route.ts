import { NextResponse } from "next/server";
import { config } from "@/lib/config";
import { STATE_COOKIE, buildAuthUrl, newState } from "@/lib/oauth";

export const dynamic = "force-dynamic";

/** Gera o state, guarda num cookie e manda o usuário para o login da Meta. */
export function GET() {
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
