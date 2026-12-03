"use client";

import { useFormStatus } from "react-dom";
import type { ReactNode } from "react";

/** Botão de envio com estado de carregamento: evita clique duplo e dá retorno imediato. */
export function SubmitButton({
  children,
  pendingText = "Salvando…",
  className = "btn btn-primary",
}: {
  children: ReactNode;
  pendingText?: string;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button className={className} type="submit" disabled={pending} aria-busy={pending}>
      {pending && <span className="spinner" aria-hidden />}
      {pending ? pendingText : children}
    </button>
  );
}
