import { listAssignedAccounts, subscribeAccount } from "./instagram";
import { saveConnectedAccount } from "./db";

export interface ConnectResult {
  id: string;
  username?: string;
  webhooksOk: boolean;
}

/**
 * Salva no banco todas as contas do Instagram liberadas para o token e liga os webhooks.
 * Usado pelo login da Meta e pelo "adicionar por token" do painel.
 */
export async function connectAccountsFromToken(token: string): Promise<ConnectResult[]> {
  const assigned = await listAssignedAccounts(token);
  if (!assigned.ok) throw new Error("A Meta recusou o token ao listar as contas do Instagram.");

  const results: ConnectResult[] = [];
  for (const a of assigned.accounts) {
    const sub = await subscribeAccount(a.id, token);
    await saveConnectedAccount({ id: a.id, username: a.username, token, webhooksOk: sub.ok });
    results.push({ id: a.id, username: a.username, webhooksOk: sub.ok });
  }
  return results;
}
