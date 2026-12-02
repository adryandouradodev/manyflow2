import { createHmac, timingSafeEqual } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { config } from "@/lib/config";

export const dynamic = "force-dynamic";

/** A Meta chama esta URL quando alguém remove o app. O signed_request é conferido com a chave secreta. */
export async function POST(req: NextRequest) {
  const form = await req.formData().catch(() => null);
  const signed = String(form?.get("signed_request") ?? "");
  const [sig, payload] = signed.split(".");
  if (!config.appSecret || !sig || !payload) return new NextResponse("Bad request", { status: 400 });

  const expected = Buffer.from(createHmac("sha256", config.appSecret).update(payload).digest("base64url"));
  const received = Buffer.from(sig);
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) {
    return new NextResponse("Invalid signature", { status: 401 });
  }

  const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { user_id?: string };
  console.log("[oauth] app desautorizado pelo usuário", data.user_id);
  return NextResponse.json({ ok: true });
}
