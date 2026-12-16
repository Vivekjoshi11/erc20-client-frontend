"use client";

import Link from "next/link";
import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
} from "react";

export function PageShell({
  title,
  subtitle,
  badge,
  actions,
  children,
}: {
  title: string;
  subtitle?: ReactNode;
  badge?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <main className="min-h-screen px-4 py-10 sm:py-14">
      <div className="mx-auto w-full max-w-4xl">
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-sm text-muted-foreground transition hover:text-foreground"
          >
            <span aria-hidden>&larr;</span> Back to dashboard
          </Link>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-2xl font-bold text-transparent sm:text-3xl">
                {title}
              </h1>
              {badge}
            </div>
            {actions}
          </div>
          {subtitle && (
            <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
          )}
        </div>
        {children}
      </div>
    </main>
  );
}

export function Panel({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl border border-border bg-card p-6 shadow-lg ${className}`}
    >
      {children}
    </div>
  );
}

export function SectionTitle({
  children,
  hint,
}: {
  children: ReactNode;
  hint?: ReactNode;
}) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 className="text-lg font-semibold text-card-foreground">{children}</h2>
      {hint && <div className="text-sm text-muted-foreground">{hint}</div>}
    </div>
  );
}

const STAT_TONES = {
  default: "text-foreground",
  green: "text-green-400",
  purple: "text-purple-400",
  orange: "text-orange-400",
  blue: "text-blue-400",
} as const;

export function Stat({
  label,
  value,
  tone = "default",
}: {
  label: string;
  value: ReactNode;
  tone?: keyof typeof STAT_TONES;
}) {
  return (
    <div className="rounded-xl border border-border bg-muted/30 p-4">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <p className={`mt-1 truncate text-lg font-semibold ${STAT_TONES[tone]}`}>
        {value}
      </p>
    </div>
  );
}

const BUTTON_VARIANTS = {
  primary: "bg-accent text-accent-foreground hover:bg-accent/80",
  secondary: "border border-border bg-transparent text-foreground hover:bg-muted",
  danger: "bg-red-600 text-white hover:bg-red-700",
} as const;

export function Button({
  children,
  variant = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof BUTTON_VARIANTS;
}) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${BUTTON_VARIANTS[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Field({
  label,
  hint,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-muted-foreground">
        {label}
      </span>
      <input
        className="w-full rounded-lg border border-border bg-muted px-3 py-2.5 text-foreground placeholder:text-muted-foreground/60 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/40"
        {...props}
      />
      {hint && (
        <span className="mt-1 block text-xs text-muted-foreground">{hint}</span>
      )}
    </label>
  );
}

export function Notice({
  tone = "info",
  children,
}: {
  tone?: "info" | "success" | "error";
  children: ReactNode;
}) {
  const tones = {
    info: "border-blue-500/30 bg-blue-500/10 text-blue-300",
    success: "border-green-500/30 bg-green-500/10 text-green-300",
    error: "border-red-500/30 bg-red-500/10 text-red-300",
  } as const;
  return (
    <div className={`rounded-lg border px-4 py-3 text-sm ${tones[tone]}`}>
      {children}
    </div>
  );
}

const TX_TONES: Record<string, string> = {
  admintontt: "border-blue-500/30 bg-blue-500/10 text-blue-300",
  usertontt: "border-green-500/30 bg-green-500/10 text-green-300",
  ntttouser: "border-purple-500/30 bg-purple-500/10 text-purple-300",
  ntttoadmin: "border-orange-500/30 bg-orange-500/10 text-orange-300",
};

export function TxBadge({ type }: { type: string }) {
  const t = type.toLowerCase();
  let key = "";
  if (t.includes("revoke")) key = "ntttoadmin";
  else if (t.includes("usertontt")) key = "usertontt";
  else if (t.includes("admintontt")) key = "admintontt";
  else if (t.includes("ntttouser")) key = "ntttouser";
  else if (t.includes("ntttoadmin")) key = "ntttoadmin";

  const tone = TX_TONES[key] ?? "border-border bg-muted/40 text-muted-foreground";

  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${tone}`}
    >
      {type}
    </span>
  );
}

export function shortAddr(addr: string, size = 6): string {
  if (!addr || addr.length <= size * 2 + 2) return addr;
  return `${addr.slice(0, size + 2)}...${addr.slice(-size)}`;
}
