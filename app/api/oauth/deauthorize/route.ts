import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/** A Meta chama esta URL quando alguém remove o app da conta do Instagram. */
export async function POST() {
  console.log("[oauth] app desautorizado por um usuário");
  return NextResponse.json({ ok: true });
}
