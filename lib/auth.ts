import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { config } from "./config";
import { hmac, safeEqual } from "./crypto";

const COOKIE = "mf_admin";
const TTL_SECONDS = 60 * 60 * 24 * 7;

/** Sessão do painel: "expiração.assinatura". Trocar ADMIN_PASSWORD derruba todas as sessões. */
export async function startAdminSession() {
  const exp = String(Date.now() + TTL_SECONDS * 1000);
  (await cookies()).set(COOKIE, `${exp}.${hmac(exp)}`, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: TTL_SECONDS,
  });
}

export async function endAdminSession() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin() {
  if (!config.adminPassword || !config.encryptionKey) return false;
  const value = (await cookies()).get(COOKIE)?.value ?? "";
  const [exp, sig] = value.split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  return safeEqual(sig, hmac(exp));
}

export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/entrar");
}

export function checkPassword(attempt: string) {
  return Boolean(config.adminPassword) && safeEqual(attempt, config.adminPassword);
}
