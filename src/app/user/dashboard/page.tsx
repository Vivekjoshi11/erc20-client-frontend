/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import { getContract } from "../../lib/contract";
import { ethers } from "ethers";
import {
  PageShell,
  Panel,
  SectionTitle,
  Stat,
  TxBadge,
  shortAddr,
} from "../../components/ui";

// Extend the Window interface to include ethereum
declare global {
  interface Window {
    ethereum?: any;
  }
}

interface AggregatedTx {
  ntt: string;
  name: string;
  received: bigint;
  sent: bigint;
  net: bigint;
  transactions: any[];
}

export default function UserDashboard() {
  const [userAddress, setUserAddress] = useState("");
  const [txSummary, setTxSummary] = useState<AggregatedTx[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalBalance, setTotalBalance] = useState<bigint>(BigInt(0));

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const provider = new ethers.BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();
        const address = await signer.getAddress();
        setUserAddress(address);

        const contract = getContract(provider);
        const allNTTs: string[] = await contract.getAllNTTs();

        const summary: AggregatedTx[] = [];
        let total = BigInt(0);

        for (const nttAddr of allNTTs) {
          const txs = await contract.getNTTTransactions(nttAddr);
          let received = BigInt(0);
          let sent = BigInt(0);
          const filtered: any[] = [];

          for (const tx of txs) {
            const from = tx.from.toLowerCase();
            const to = tx.to.toLowerCase();
            const user = address.toLowerCase();
            const type = tx.txType;

            const isUserToNTT =
              type === "userToNTT" &&
              from === user &&
              to === nttAddr.toLowerCase();
            const isNTTToUser =
              type === "nttToUser" &&
              to === user &&
              from === nttAddr.toLowerCase();

            if (isUserToNTT || isNTTToUser) {
              if (isUserToNTT) sent += BigInt(tx.amount);
              if (isNTTToUser) received += BigInt(tx.amount);
              filtered.push(tx);
            }
          }

          if (filtered.length > 0) {
            const net = received - sent;
            total += net;

            try {
              const [name] = await contract.getNTTDetails(nttAddr);
              summary.push({
                ntt: nttAddr,
                name,
                received,
                sent,
                net,
                transactions: filtered,
              });
            } catch {
              summary.push({
                ntt: nttAddr,
                name: "Unknown NTT",
                received,
                sent,
                net,
                transactions: filtered,
              });
            }
          }
        }

        setTxSummary(summary);
        setTotalBalance(total);
      } catch (err) {
        console.error("Error loading user dashboard:", err);
      }
      setLoading(false);
    };

    load();
  }, []);

  const txCount = txSummary.reduce(
    (sum, t) => sum + t.transactions.length,
    0
  );

  return (
    <PageShell
      title="My History"
      subtitle={
        <span>
          Wallet{" "}
          <span className="font-mono text-foreground">
            {userAddress || "—"}
          </span>
        </span>
      }
    >
      {!loading && txSummary.length > 0 && (
        <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Stat
            label="Total Balance"
            value={`${ethers.formatUnits(totalBalance, 18)} CTK`}
            tone="green"
          />
          <Stat label="NTTs used" value={txSummary.length} tone="blue" />
          <Stat label="Transactions" value={txCount} tone="purple" />
        </div>
      )}

      {loading ? (
        <Panel className="flex items-center justify-center py-16">
          <span className="h-7 w-7 animate-spin rounded-full border-2 border-border border-t-accent" />
        </Panel>
      ) : txSummary.length === 0 ? (
        <Panel className="text-center text-muted-foreground">
          No transactions found.
        </Panel>
      ) : (
        <div className="space-y-4">
          <SectionTitle hint={`${txCount} transactions`}>
            Activity by NTT
          </SectionTitle>

          {txSummary.map((tx, idx) => (
            <Panel key={idx}>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-lg font-semibold text-accent">
                  {tx.name}
                </h3>
                <span
                  className={`text-sm font-semibold ${
                    tx.net >= BigInt(0) ? "text-green-400" : "text-red-400"
                  }`}
                >
                  Net {ethers.formatUnits(tx.net, 18)} CTK
                </span>
              </div>

              <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                <Stat
                  label="Received"
                  value={`${ethers.formatUnits(tx.received, 18)} CTK`}
                  tone="blue"
                />
                <Stat
                  label="Sent"
                  value={`${ethers.formatUnits(tx.sent, 18)} CTK`}
                  tone="orange"
                />
                <Stat
                  label="NTT Wallet"
                  value={<span className="font-mono">{shortAddr(tx.ntt)}</span>}
                />
              </div>

              <details className="group">
                <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-semibold text-accent transition hover:text-accent-foreground">
                  View transactions ({tx.transactions.length})
                  <svg
                    className="h-4 w-4 transition-transform group-open:rotate-180"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </summary>
                <ul className="mt-4 space-y-2">
                  {[...tx.transactions].reverse().map((t, i) => (
                    <li
                      key={i}
                      className="flex flex-col gap-1 rounded-lg border border-border bg-muted/40 p-3 text-sm sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex flex-wrap items-center gap-3">
                        <TxBadge type={t.txType} />
                        <span className="text-muted-foreground">
                          <span className="font-mono text-foreground">
                            {shortAddr(t.from)}
                          </span>
                          <span className="mx-1">&rarr;</span>
                          <span className="font-mono text-foreground">
                            {shortAddr(t.to)}
                          </span>
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-4 sm:justify-end">
                        <span className="font-semibold text-accent">
                          {ethers.formatUnits(t.amount, 18)} CTK
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {new Date(
                            Number(t.timestamp) * 1000
                          ).toLocaleString()}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </details>
            </Panel>
          ))}
        </div>
      )}
    </PageShell>
  );
}
