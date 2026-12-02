import { randomBytes, timingSafeEqual } from "crypto";
import { config, redirectUri } from "./config";

/** Cookie que guarda o "state" entre o clique em Conectar e a volta do Facebook. */
export const STATE_COOKIE = "mf_oauth_state";

export function newState() {
  return randomBytes(24).toString("base64url");
}

/** Proteção CSRF: o state que voltou da Meta precisa ser igual ao do cookie deste navegador. */
export function isValidState(received: string | null, stored: string | undefined) {
  if (!received || !stored) return false;
  const a = Buffer.from(received);
  const b = Buffer.from(stored);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function buildAuthUrl(state: string) {
  const url = new URL(`https://www.facebook.com/${config.graphVersion}/dialog/oauth`);
  url.searchParams.set("client_id", config.appId);
  url.searchParams.set("redirect_uri", redirectUri());
  url.searchParams.set("config_id", config.loginConfigId);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("override_default_response_type", "true");
  url.searchParams.set("state", state);
  return url.toString();
}
