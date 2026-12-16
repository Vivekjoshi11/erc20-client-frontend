"use client";

import { useEffect, useState } from "react";
import { getContract } from "../../lib/contract";
import { useParams } from "next/navigation";
import { ethers } from "ethers";
import {
  PageShell,
  Panel,
  SectionTitle,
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
  const params = useParams();
  const nttAddress = params.ntt as string;
  const [txs, setTxs] = useState<Tx[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTx = async () => {
      try {
        const provider = new ethers.BrowserProvider(window.ethereum);
        const contract = getContract(provider);

        const txList = await contract.getNTTTransactions(nttAddress);
        setTxs([...txList].reverse());
      } catch (err) {
        console.error("Failed to fetch transaction history", err);
      } finally {
        setLoading(false);
      }
    };

    if (nttAddress) fetchTx();
  }, [nttAddress]);

  return (
    <PageShell
      title="NTT Transaction History"
      subtitle={
        <span>
          NTT wallet{" "}
          <span className="font-mono text-foreground">{nttAddress}</span>
        </span>
      }
    >
      <Panel>
        <SectionTitle hint={`${txs.length} total`}>Transactions</SectionTitle>

        {loading ? (
          <div className="flex justify-center py-16">
            <span className="h-7 w-7 animate-spin rounded-full border-2 border-border border-t-accent" />
          </div>
        ) : txs.length === 0 ? (
          <p className="py-12 text-center text-muted-foreground">
            No transactions found.
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {txs.map((tx, idx) => (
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
        )}
      </Panel>
    </PageShell>
  );
}
