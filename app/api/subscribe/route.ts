import { NextRequest, NextResponse } from "next/server";
import { config } from "@/lib/config";
import { listAssignedAccounts, subscribeAccount } from "@/lib/instagram";

export const dynamic = "force-dynamic";

/**
 * Usa o IG_ACCESS_TOKEN da Vercel para listar as contas do Instagram liberadas
 * e ligar os webhooks de comments e messages de cada uma.
 * Protegido: abra com ?key=<META_VERIFY_TOKEN>.
 */
export async function GET(req: NextRequest) {
  if (!config.verifyToken || req.nextUrl.searchParams.get("key") !== config.verifyToken) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  if (!config.accessToken) {
    return NextResponse.json({ error: "IG_ACCESS_TOKEN não configurado" }, { status: 400 });
  }

  const assigned = await listAssignedAccounts();
  if (!assigned.ok) {
    return NextResponse.json({ error: "falha ao listar contas", detail: assigned.data }, { status: 502 });
  }

  const results = [];
  for (const a of assigned.accounts) {
    const sub = await subscribeAccount(a.id);
    results.push({ id: a.id, username: a.username, subscribed: sub.ok, detail: sub.data });
  }
  return NextResponse.json({ accounts: results });
}
