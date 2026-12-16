"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getContract } from "../../lib/contract";
import { ethers } from "ethers";
import {
  Notice,
  PageShell,
  Panel,
  SectionTitle,
  Stat,
  shortAddr,
} from "../../components/ui";

interface Tx {
  txType: string;
  from: string;
  to: string;
  amount: bigint;
  timestamp: number;
}
interface NTT {
  address: string;
  name: string;
  physicalAddress: string;
  balance: string;
}

export default function AdminTransactionDashboard() {
  const [signer, setSigner] = useState<ethers.JsonRpcSigner | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [adminAddress, setAdminAddress] = useState<string>("");

  const [mintedTotal, setMintedTotal] = useState<bigint>(BigInt(0));
  const [revokedTotal, setRevokedTotal] = useState<bigint>(BigInt(0));
  const [ntts, setNtts] = useState<NTT[]>([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const provider = new ethers.BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();
        const address = await signer.getAddress();
        setAdminAddress(address);
        setSigner(signer);

        const contract = getContract(signer);
        const ADMIN_ROLE = ethers.keccak256(ethers.toUtf8Bytes("ADMIN_ROLE"));
        const isAdmin = await contract.hasRole(ADMIN_ROLE, address);
        setIsAdmin(isAdmin);

        if (!isAdmin) {
          setLoading(false);
          return;
        }

        const allNTTs = await contract.getAllNTTs();
        const allTxs: Tx[] = [];

        for (const ntt of allNTTs) {
          const nttTxs: Tx[] = await contract.getNTTTransactions(ntt);
          allTxs.push(...nttTxs);
        }

        const sortedTxs = allTxs.sort(
          (a, b) => Number(b.timestamp) - Number(a.timestamp)
        );

        let minted = BigInt(0);
        let revoked = BigInt(0);

        for (const tx of sortedTxs) {
          const type = tx.txType.toLowerCase();

          if (type === "admintontt") {
            minted += BigInt(tx.amount);
          }

          if (type === "ntttoadmin" || type === "ntttoadmin (revoke)") {
            revoked += BigInt(tx.amount);
          }
        }

        setMintedTotal(minted);
        setRevokedTotal(revoked);
      } catch (err) {
        console.error("Failed to fetch admin data", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const fetchNTTs = async () => {
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const contract = getContract(provider);
      const addresses: string[] = await contract.getAllNTTs();
      const details = await Promise.all(
        addresses.map(async (addr: string) => {
          const [name, physical, balance] = await contract.getNTTDetails(addr);
          return {
            address: addr,
            name,
            physicalAddress: physical,
            balance: ethers.formatUnits(balance, 18),
          };
        })
      );
      setNtts(details);
    } catch (error) {
      console.error("Error fetching NTTs:", error);
    }
  };

  const handleDeleteNTT = async (nttAddress: string) => {
    if (!signer || !isAdmin) return;
    if (
      !confirm(
        "Are you sure you want to remove this NTT? Tokens will be returned to admin."
      )
    )
      return;

    try {
      setLoading(true);
      setMessage("");
      const contract = getContract(signer);
      const tx = await contract.removeNTT(nttAddress);
      await tx.wait();
      setMessage("✅ NTT removed successfully");
      fetchNTTs();
    } catch (err) {
      console.error("Remove failed:", err);
      setMessage("❌ Failed to remove NTT");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNTTs();
  }, []);

  if (loading) {
    return (
      <PageShell title="Admin Dashboard" subtitle="Loading on-chain data...">
        <Panel className="flex items-center justify-center py-20">
          <span className="h-7 w-7 animate-spin rounded-full border-2 border-border border-t-accent" />
        </Panel>
      </PageShell>
    );
  }

  if (!isAdmin) {
    return (
      <PageShell title="Admin Dashboard">
        <Notice tone="error">
          Access denied — you are not an Admin.
        </Notice>
      </PageShell>
    );
  }

  return (
    <PageShell
      title="Admin Dashboard"
      badge={
        <span className="rounded-full border border-blue-500/30 bg-blue-500/10 px-2.5 py-0.5 text-xs font-semibold text-blue-300">
          Admin
        </span>
      }
      subtitle={
        <span>
          Wallet{" "}
          <span className="font-mono text-foreground">{adminAddress}</span>
        </span>
      }
    >
      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Stat
          label="Tokens minted to NTTs"
          value={`${ethers.formatUnits(mintedTotal, 18)} CTK`}
          tone="blue"
        />
        <Stat
          label="Tokens revoked from NTTs"
          value={`${ethers.formatUnits(revokedTotal, 18)} CTK`}
          tone="orange"
        />
        <Stat label="Registered NTTs" value={ntts.length} tone="green" />
      </div>

      {message && (
        <div className="mb-6">
          <Notice tone={message.startsWith("❌") ? "error" : "success"}>
            {message.replace(/^[✅❌]\s*/, "")}
          </Notice>
        </div>
      )}

      <SectionTitle hint={`${ntts.length} registered`}>
        NTTs and balances
      </SectionTitle>

      {ntts.length === 0 ? (
        <Panel className="text-center text-muted-foreground">
          No NTTs registered yet.
        </Panel>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {ntts.map((ntt) => (
            <Panel key={ntt.address} className="flex flex-col">
              <div className="mb-3 flex items-center justify-between gap-3">
                <h3 className="font-semibold text-accent">{ntt.name}</h3>
                <span className="rounded-full border border-green-500/30 bg-green-500/10 px-2 py-0.5 text-xs font-semibold text-green-300">
                  {ntt.balance} CTK
                </span>
              </div>
              <dl className="space-y-1 text-sm text-muted-foreground">
                <div className="flex justify-between gap-3">
                  <dt>Wallet</dt>
                  <dd className="font-mono text-foreground">
                    {shortAddr(ntt.address, 6)}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt>Address</dt>
                  <dd className="truncate text-foreground">
                    {ntt.physicalAddress}
                  </dd>
                </div>
              </dl>
              <div className="mt-4 flex items-center gap-4">
                <Link
                  href={`/history/${ntt.address}`}
                  className="text-sm font-semibold text-accent hover:underline"
                >
                  View history
                </Link>
                {isAdmin && (
                  <button
                    onClick={() => handleDeleteNTT(ntt.address)}
                    className="ml-auto text-sm font-semibold text-red-400 hover:underline"
                  >
                    Remove
                  </button>
                )}
              </div>
            </Panel>
          ))}
        </div>
      )}
    </PageShell>
  );
}
