"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { checkPassword, endAdminSession, requireAdmin, startAdminSession } from "@/lib/auth";
import { connectAccountsFromToken } from "@/lib/connect";
import { deleteAccount, updateAccountSettings } from "@/lib/db";

export async function loginAction(form: FormData) {
  if (!checkPassword(String(form.get("password") ?? ""))) redirect("/entrar?erro=1");
  await startAdminSession();
  redirect("/painel");
}

export async function logoutAction() {
  await endAdminSession();
  redirect("/entrar");
}

export async function saveAccountAction(form: FormData) {
  await requireAdmin();
  const id = String(form.get("id"));
  await updateAccountSettings(id, {
    keywords: String(form.get("keywords") ?? ""),
    dmMessage: String(form.get("dm_message") ?? ""),
    commentReply: String(form.get("comment_reply") ?? ""),
    dmAutoReply: String(form.get("dm_auto_reply") ?? ""),
    active: form.get("active") === "on",
  });
  revalidatePath("/painel");
  redirect(`/painel?ok=${encodeURIComponent("Configurações salvas.")}`);
}

export async function removeAccountAction(form: FormData) {
  await requireAdmin();
  await deleteAccount(String(form.get("id")));
  revalidatePath("/painel");
  redirect(`/painel?ok=${encodeURIComponent("Conta removida do ManyFlow.")}`);
}

/** Adiciona contas colando um token (ex.: usuário do sistema de outro portfólio). */
export async function addByTokenAction(form: FormData) {
  await requireAdmin();
  const token = String(form.get("token") ?? "").trim();
  let message: string;
  try {
    const connected = token ? await connectAccountsFromToken(token) : [];
    message = connected.length
      ? `ok=${encodeURIComponent(`Conectado: ${connected.map((a) => `@${a.username ?? a.id}`).join(", ")}`)}`
      : `erro=${encodeURIComponent("Esse token não libera nenhuma conta do Instagram.")}`;
  } catch (err) {
    console.error("[painel] falha ao adicionar por token", err);
    message = `erro=${encodeURIComponent("Token inválido ou sem permissão para Instagram.")}`;
  }
  revalidatePath("/painel");
  redirect(`/painel?${message}`);
}
