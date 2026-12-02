"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { checkPassword, endAdminSession, requireAdmin, startAdminSession } from "@/lib/auth";
import { connectAccountsFromToken } from "@/lib/connect";
import { deleteAccount, deletePostRule, savePostRule, updateAccountSettings } from "@/lib/db";

const flash = (path: string, kind: "ok" | "erro", msg: string) => `${path}?${kind}=${encodeURIComponent(msg)}`;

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
    allPosts: form.get("all_posts") === "on",
  });
  revalidatePath(`/painel/conta/${id}`);
  redirect(flash(`/painel/conta/${id}`, "ok", "Configurações da conta salvas."));
}

export async function removeAccountAction(form: FormData) {
  await requireAdmin();
  await deleteAccount(String(form.get("id")));
  revalidatePath("/painel");
  redirect(flash("/painel", "ok", "Conta removida do ManyFlow."));
}

/** Cria ou atualiza a automação de um post específico. */
export async function savePostRuleAction(form: FormData) {
  await requireAdmin();
  const accountId = String(form.get("account_id"));
  const mediaId = String(form.get("media_id"));
  const dmMessage = String(form.get("dm_message") ?? "").trim();
  const base = `/painel/conta/${accountId}/post/${mediaId}`;
  if (!dmMessage) redirect(flash(base, "erro", "Escreva a mensagem que será enviada no direct."));

  await savePostRule({
    accountId,
    mediaId,
    permalink: String(form.get("permalink") ?? "") || null,
    caption: String(form.get("caption") ?? "") || null,
    thumbnailUrl: String(form.get("thumbnail_url") ?? "") || null,
    keywords: String(form.get("keywords") ?? ""),
    dmMessage,
    commentReply: String(form.get("comment_reply") ?? ""),
    active: form.get("active") === "on",
  });
  revalidatePath(`/painel/conta/${accountId}`);
  redirect(flash(base, "ok", "Automação do post salva."));
}

export async function deletePostRuleAction(form: FormData) {
  await requireAdmin();
  const accountId = String(form.get("account_id"));
  await deletePostRule(accountId, String(form.get("media_id")));
  revalidatePath(`/painel/conta/${accountId}`);
  redirect(flash(`/painel/conta/${accountId}`, "ok", "Automação do post removida."));
}

/** Adiciona contas colando um token (ex.: usuário do sistema de outro portfólio). */
export async function addByTokenAction(form: FormData) {
  await requireAdmin();
  const token = String(form.get("token") ?? "").trim();
  let target: string;
  try {
    const connected = token ? await connectAccountsFromToken(token) : [];
    target = connected.length
      ? flash("/painel", "ok", `Conectado: ${connected.map((a) => `@${a.username ?? a.id}`).join(", ")}`)
      : flash("/painel", "erro", "Esse token não libera nenhuma conta do Instagram.");
  } catch (err) {
    console.error("[painel] falha ao adicionar por token", err);
    target = flash("/painel", "erro", "Token inválido ou sem permissão para Instagram.");
  }
  revalidatePath("/painel");
  redirect(target);
}
