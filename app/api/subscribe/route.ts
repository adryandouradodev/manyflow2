import { NextRequest, NextResponse } from "next/server";
import { config } from "@/lib/config";
import { dbConfigured, listAccountsWithToken, setWebhooksOk } from "@/lib/db";
import { listAssignedAccounts, subscribeAccount } from "@/lib/instagram";

export const dynamic = "force-dynamic";

/**
 * Religa os webhooks de todas as contas: as do banco e, no modo antigo, as do IG_ACCESS_TOKEN.
 * Protegido: abra com ?key=<META_VERIFY_TOKEN>.
 */
export async function GET(req: NextRequest) {
  if (!config.verifyToken || req.nextUrl.searchParams.get("key") !== config.verifyToken) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const results: { id: string; username?: string | null; subscribed: boolean }[] = [];

  if (dbConfigured()) {
    for (const a of await listAccountsWithToken()) {
      const sub = await subscribeAccount(a.id, a.token);
      await setWebhooksOk(a.id, sub.ok);
      results.push({ id: a.id, username: a.username, subscribed: sub.ok });
    }
  }

  if (config.accessToken) {
    const assigned = await listAssignedAccounts(config.accessToken);
    for (const a of assigned.accounts) {
      if (results.some((r) => r.id === a.id)) continue;
      const sub = await subscribeAccount(a.id, config.accessToken);
      results.push({ id: a.id, username: a.username, subscribed: sub.ok });
    }
  }

  return NextResponse.json({ accounts: results });
}
