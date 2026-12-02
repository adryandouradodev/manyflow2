import Link from "next/link";
import type { ReactNode } from "react";

export function Brand() {
  return (
    <Link href="/" className="brand">
      <span className="brand-mark" aria-hidden />
      ManyFlow
    </Link>
  );
}

/** Barra superior do painel, com trilha de navegação. */
export function Topbar({ crumbs = [], actions }: { crumbs?: { href?: string; label: string }[]; actions?: ReactNode }) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Brand />
        {crumbs.length > 0 && (
          <nav className="crumbs grow" aria-label="Navegação">
            {crumbs.map((c, i) => (
              <span key={i} className="row" style={{ gap: 8 }}>
                <span className="sep">/</span>
                {c.href ? <Link href={c.href}>{c.label}</Link> : <span>{c.label}</span>}
              </span>
            ))}
          </nav>
        )}
        {crumbs.length === 0 && <span className="grow" />}
        {actions}
      </div>
    </header>
  );
}

export function Flash({ ok, erro }: { ok?: string; erro?: string }) {
  if (!ok && !erro) return null;
  return <p className={`flash ${ok ? "ok" : "err"}`}>{ok ?? erro}</p>;
}

export function Toggle({ name, label, hint, defaultChecked }: { name: string; label: string; hint?: string; defaultChecked?: boolean }) {
  return (
    <label className="toggle">
      <span className="text">
        <strong>{label}</strong>
        {hint && <span>{hint}</span>}
      </span>
      <input type="checkbox" name={name} defaultChecked={defaultChecked} />
    </label>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="field">
      <span className="label">{label}</span>
      {children}
      {hint && <span className="hint">{hint}</span>}
    </label>
  );
}

export function initials(name: string) {
  return name.replace(/[^a-z0-9]/gi, "").slice(0, 2) || "IG";
}
