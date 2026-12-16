"use client";

import { useEffect, useState } from "react";
import { getContract } from "../../lib/contract";
import { ethers } from "ethers";
import {
  Button,
  Notice,
  PageShell,
  Panel,
  SectionTitle,
  Stat,
  TxBadge,
  shortAddr,
} from "../../components/ui";

interface Tx {
  txType: string;
  from: string;
  to: string;
  amount: bigint;
  timestamp: number;
}

export default function NTTTransactionHistory() {
  const [txs, setTxs] = useState<Tx[]>([]);
  const [isNTT, setIsNTT] = useState(false);
  const [nttAddress, setNttAddress] = useState("");
  const [nttName, setNttName] = useState("Unknown NTT");
  const [finalBalance, setFinalBalance] = useState<bigint>(BigInt(0));
  const [received, setReceived] = useState<bigint>(BigInt(0));
  const [sentToUsers, setSentToUsers] = useState<bigint>(BigInt(0));
  const [sentToAdmin, setSentToAdmin] = useState<bigint>(BigInt(0));
  const [revoked, setRevoked] = useState<bigint>(BigInt(0));
  const [visibleCount, setVisibleCount] = useState(5);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTx = async () => {
      try {
        const provider = new ethers.BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();
        const wallet = await signer.getAddress();
        setNttAddress(wallet);

        const contract = getContract(signer);
        const allNTTs: string[] = await contract.getAllNTTs();

        const isValidNTT = allNTTs
          .map((a) => a.toLowerCase())
          .includes(wallet.toLowerCase());
        setIsNTT(isValidNTT);

        if (!isValidNTT) {
          setLoading(false);
          return;
        }

        const [name] = await contract.getNTTDetails(wallet);
        setNttName(name);

        const txList = await contract.getNTTTransactions(wallet);
        const reversed = [...txList].reverse();
        setTxs(reversed);

        let totalReceived = BigInt(0);
        let totalToUsers = BigInt(0);
        let totalToAdmin = BigInt(0);
        let totalRevoked = BigInt(0);

        for (const tx of reversed) {
          const from = tx.from.toLowerCase();
          const to = tx.to.toLowerCase();
          const type = tx.txType.toLowerCase();

          if (
            (type.includes("usertontt") || type.includes("admintontt")) &&
            to === wallet.toLowerCase()
          ) {
            totalReceived += BigInt(tx.amount);
          }

          if (type.includes("ntttouser") && from === wallet.toLowerCase()) {
            totalToUsers += BigInt(tx.amount);
          }

          if (type.startsWith("ntttoadmin") && from === wallet.toLowerCase()) {
            totalToAdmin += BigInt(tx.amount);

            if (type.includes("revoke")) {
              totalRevoked += BigInt(tx.amount);
            }
          }
        }

        setReceived(totalReceived);
        setSentToUsers(totalToUsers);
        setSentToAdmin(totalToAdmin);
        setRevoked(totalRevoked);

        const onChainBalance = await contract.balanceOf(wallet);
        setFinalBalance(onChainBalance);
      } catch (err) {
        console.error("Failed to fetch transaction history", err);
      } finally {
        setLoading(false);
      }
    };

    fetchTx();
  }, []);

  const exportToCSV = () => {
    const csv = [
      ["Type", "From", "To", "Amount", "Time"],
      ...txs.map((t) => [
        t.txType,
        t.from,
        t.to,
        ethers.formatUnits(t.amount, 18),
        new Date(Number(t.timestamp) * 1000).toLocaleString(),
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ntt_transactions_${nttAddress}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <PageShell title="Transaction History" subtitle="Reading on-chain data...">
        <Panel className="flex items-center justify-center py-20">
          <span className="h-7 w-7 animate-spin rounded-full border-2 border-border border-t-accent" />
        </Panel>
      </PageShell>
    );
  }

  if (!isNTT) {
    return (
      <PageShell
        title="Transaction History"
        subtitle="Connect the NTT wallet you registered to view its history."
      >
        <Notice tone="error">
          Access denied — this wallet is not a registered NTT.
        </Notice>
      </PageShell>
    );
  }

  return (
    <PageShell
      title="NTT Transaction History"
      badge={
        <span className="rounded-full border border-green-500/30 bg-green-500/10 px-2.5 py-0.5 text-xs font-semibold text-green-300">
          NTT
        </span>
      }
      subtitle={
        <span>
          Wallet{" "}
          <span className="font-mono text-foreground">{nttAddress}</span>
        </span>
      }
      actions={
        <Button variant="secondary" onClick={exportToCSV}>
          Export CSV
        </Button>
      }
    >
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <Stat label="NTT Name" value={nttName} />
        <Stat
          label="Received"
          value={`${ethers.formatUnits(received, 18)} CTK`}
          tone="blue"
        />
        <Stat
          label="To Users"
          value={`${ethers.formatUnits(sentToUsers, 18)} CTK`}
          tone="purple"
        />
        <Stat
          label="To Admin"
          value={`${ethers.formatUnits(sentToAdmin, 18)} CTK`}
          tone="orange"
        />
        <Stat
          label="Final Balance"
          value={`${ethers.formatUnits(finalBalance, 18)} CTK`}
          tone="green"
        />
      </div>

      {revoked > BigInt(0) && (
        <div className="mb-6">
          <Notice tone="info">
            Revoked back to admin:{" "}
            <strong>{ethers.formatUnits(revoked, 18)} CTK</strong>
          </Notice>
        </div>
      )}

      <Panel>
        <SectionTitle hint={`${txs.length} total`}>Transactions</SectionTitle>

        {txs.length === 0 ? (
          <p className="py-12 text-center text-muted-foreground">
            No transactions yet.
          </p>
        ) : (
          <>
            <ul className="divide-y divide-border">
              {txs.slice(0, visibleCount).map((tx, idx) => (
                <li
                  key={idx}
                  className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <TxBadge type={tx.txType} />
                    <span className="text-sm text-muted-foreground">
                      <span className="font-mono text-foreground">
                        {shortAddr(tx.from)}
                      </span>
                      <span className="mx-1">&rarr;</span>
                      <span className="font-mono text-foreground">
                        {shortAddr(tx.to)}
                      </span>
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-4 text-sm sm:justify-end">
                    <span className="font-semibold text-accent">
                      {ethers.formatUnits(tx.amount, 18)} CTK
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(Number(tx.timestamp) * 1000).toLocaleString()}
                    </span>
                  </div>
                </li>
              ))}
            </ul>

            {visibleCount < txs.length && (
              <div className="mt-6 text-center">
                <Button
                  variant="secondary"
                  onClick={() => setVisibleCount((prev) => prev + 10)}
                >
                  Show more
                </Button>
              </div>
            )}
          </>
        )}
      </Panel>
    </PageShell>
  );
}
