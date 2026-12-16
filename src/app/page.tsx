/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ethers } from "ethers";
import { getContract } from "./lib/contract";
import ConnectWallet from "./components/ConnectWallet";

type Role = "admin" | "ntt" | "user";

type Action = {
  href: string;
  title: string;
  description: string;
  accent: string;
};

const ADMIN_ACTIONS: Action[] = [
  {
    href: "/admin/register",
    title: "Register NTT",
    description: "Onboard a new NTT entity and grant it the NTT role.",
    accent: "bg-blue-500",
  },
  {
    href: "/admin/credit",
    title: "Credit Tokens",
    description: "Mint and credit CTK to a registered NTT wallet.",
    accent: "bg-blue-500",
  },
  {
    href: "/admin/dashboard",
    title: "Admin Dashboard",
    description: "View all NTTs, balances, and full transaction history.",
    accent: "bg-blue-500",
  },
];

const NTT_ACTIONS: Action[] = [
  {
    href: "/ntt/send",
    title: "Send to User",
    description: "Transfer CTK from this NTT wallet to a user.",
    accent: "bg-purple-500",
  },
  {
    href: "/ntt/refund",
    title: "Refund to Admin",
    description: "Return unused tokens from this NTT back to the admin.",
    accent: "bg-purple-500",
  },
  {
    href: "/ntt/history",
    title: "Transaction History",
    description: "Review every incoming and outgoing transfer, export CSV.",
    accent: "bg-purple-500",
  },
];

const USER_ACTIONS: Action[] = [
  {
    href: "/user/send",
    title: "Send Tokens to NTT",
    description: "Pay a registered NTT with your CTK balance.",
    accent: "bg-green-500",
  },
  {
    href: "/user/dashboard",
    title: "My History",
    description: "Track balances, received and sent tokens across all NTTs.",
    accent: "bg-green-500",
  },
];

const ROLE_META: Record<Role, { label: string; badge: string; ring: string }> = {
  admin: {
    label: "Admin",
    badge: "bg-blue-500/15 text-blue-400 border-blue-500/30",
    ring: "from-blue-500/40",
  },
  ntt: {
    label: "NTT",
    badge: "bg-purple-500/15 text-purple-400 border-purple-500/30",
    ring: "from-purple-500/40",
  },
  user: {
    label: "User",
    badge: "bg-green-500/15 text-green-400 border-green-500/30",
    ring: "from-green-500/40",
  },
};

function Arrow() {
  return (
    <svg
      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function ActionCard({ action }: { action: Action }) {
  return (
    <Link
      href={action.href}
      className="group relative overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-lg transition-all duration-200 hover:-translate-y-1 hover:shadow-2xl"
    >
      <div className={`absolute inset-x-0 top-0 h-1 ${action.accent}`} />
      <h3 className="text-lg font-semibold text-card-foreground">{action.title}</h3>
      <p className="mt-2 text-sm text-muted-foreground">{action.description}</p>
      <span className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-accent">
        Open <Arrow />
      </span>
    </Link>
  );
}

function Section({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle: string;
  actions: Action[];
}) {
  return (
    <section className="w-full">
      <div className="mb-4">
        <h2 className="text-xl font-semibold text-foreground">{title}</h2>
        <p className="text-sm text-muted-foreground">{subtitle}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {actions.map((action) => (
          <ActionCard key={action.href} action={action} />
        ))}
      </div>
    </section>
  );
}

export default function Home() {
  const [signer, setSigner] = useState<ethers.JsonRpcSigner | null>(null);
  const [address, setAddress] = useState<string>("");
  const [role, setRole] = useState<Role | null>(null);
  const [balance, setBalance] = useState<string>("");
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");

  const detectRole = useCallback(async (s: ethers.JsonRpcSigner) => {
    setChecking(true);
    setError("");
    try {
      const contract = getContract(s);
      const addr = await s.getAddress();
      setAddress(addr);

      const ADMIN_ROLE = ethers.keccak256(ethers.toUtf8Bytes("ADMIN_ROLE"));
      const NTT_ROLE = ethers.keccak256(ethers.toUtf8Bytes("NTT_ROLE"));

      const [isAdmin, isNTT, bal] = await Promise.all([
        contract.hasRole(ADMIN_ROLE, addr),
        contract.hasRole(NTT_ROLE, addr),
        contract.balanceOf(addr),
      ]);

      setBalance(ethers.formatUnits(bal, 18));
      setRole(isAdmin ? "admin" : isNTT ? "ntt" : "user");
    } catch (err: any) {
      console.error("Failed to detect role", err);
      setError(err?.shortMessage || err?.message || "Could not read your role on-chain.");
      setRole(null);
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    if (signer) detectRole(signer);
  }, [signer, detectRole]);

  const disconnect = () => {
    setSigner(null);
    setAddress("");
    setRole(null);
    setBalance("");
    setError("");
  };

  const meta = role ? ROLE_META[role] : null;
  const showAdmin = role === "admin";
  const showNTT = role === "admin" || role === "ntt";
  const showUser = role === "admin" || role === "user";

  return (
    <main className="min-h-screen px-4 py-12">
      <div className="mx-auto w-full max-w-5xl">
        <header className="mb-10 text-center">
          <h1 className="bg-gradient-to-r from-blue-400 to-purple-600 bg-clip-text text-5xl font-bold text-transparent">
            NTT Token Portal
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">
            Connect your wallet to access the actions available to your role. Admins manage
            everything, NTTs distribute and refund tokens, users pay NTTs and track history.
          </p>
          <Link
            href="/about"
            className="mt-4 inline-block rounded-lg bg-muted px-4 py-2 text-sm font-semibold text-foreground transition hover:bg-muted/80"
          >
            Learn more about NTTs
          </Link>
        </header>

        {!address && (
          <div className="mx-auto max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-xl">
            <h2 className="text-xl font-semibold text-card-foreground">Connect your wallet</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              We&apos;ll detect your role automatically. Your wallet must be on Sepolia.
            </p>
            <div className="mt-6 flex justify-center">
              <ConnectWallet onConnect={setSigner} />
            </div>
          </div>
        )}

        {address && (
          <div className="mb-8 flex flex-col gap-4 rounded-2xl border border-border bg-card p-6 shadow-lg sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-medium text-muted-foreground">Connected</span>
                {meta && (
                  <span className={`rounded-full border px-3 py-0.5 text-xs font-semibold ${meta.badge}`}>
                    {meta.label}
                  </span>
                )}
                {checking && <span className="text-xs text-muted-foreground">checking role…</span>}
              </div>
              <p className="mt-1 truncate font-mono text-sm text-foreground">{address}</p>
              {balance && (
                <p className="mt-1 text-sm text-muted-foreground">
                  Balance: <span className="font-semibold text-foreground">{balance} CTK</span>
                </p>
              )}
            </div>
            <button
              onClick={disconnect}
              className="shrink-0 rounded-lg border border-border px-4 py-2 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
            >
              Disconnect
            </button>
          </div>
        )}

        {address && error && (
          <div className="mb-8 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
            {error}
          </div>
        )}

        {address && checking && !role && (
          <div className="animate-pulse py-10 text-center text-muted-foreground">
            Reading your role on-chain…
          </div>
        )}

        {address && role && (
          <div className="space-y-10">
            {showAdmin && (
              <Section
                title="Admin"
                subtitle="Full control over NTT registration, funding, and monitoring."
                actions={ADMIN_ACTIONS}
              />
            )}

            {showNTT && (
              <Section
                title="NTT Operations"
                subtitle="Distribute tokens to users or refund them to the admin."
                actions={NTT_ACTIONS}
              />
            )}

            {showUser && (
              <Section
                title="User"
                subtitle="Pay registered NTTs and review your transaction history."
                actions={USER_ACTIONS}
              />
            )}
          </div>
        )}
      </div>
    </main>
  );
}
