"use client";

import { useCallback, useEffect, useState } from "react";
import { getContract } from "../../lib/contract";
import { ethers } from "ethers";
import ConnectWallet from "../../components/ConnectWallet";
import {
  Button,
  Field,
  Notice,
  PageShell,
  Panel,
  SectionTitle,
  shortAddr,
} from "../../components/ui";

interface NTT {
  address: string;
  name: string;
  physicalAddress: string;
  balance: string;
}

export default function UserPayToNTT() {
  const [signer, setSigner] = useState<ethers.JsonRpcSigner | null>(null);
  const [ntts, setNtts] = useState<NTT[]>([]);
  const [selected, setSelected] = useState<string>("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(true);
  const [roleAllowed, setRoleAllowed] = useState<boolean | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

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
    } catch (err) {
      console.error("Failed to fetch NTTs", err);
    }
  };

  const handlePay = async () => {
    if (!signer || !selected || !amount) return;
    try {
      setBusy(true);
      setMessage("");
      const contract = getContract(signer);
      const tx = await contract.userPayToNTT(
        selected,
        ethers.parseUnits(amount, 18)
      );
      await tx.wait();
      setMessage("✅ Payment successful!");
      setAmount("");
      fetchNTTs();
    } catch (err) {
      console.error(err);
      setMessage("❌ Payment failed. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const checkRole = useCallback(async (signer: ethers.JsonRpcSigner) => {
    try {
      const contract = getContract(signer);
      const address = await signer.getAddress();
      const NTT_ROLE = ethers.keccak256(ethers.toUtf8Bytes("NTT_ROLE"));

      const isNTT = await contract.hasRole(NTT_ROLE, address);

      if (isNTT) {
        setRoleAllowed(false);
      } else {
        setRoleAllowed(true);
        fetchNTTs();
      }
    } catch (err) {
      console.error("Failed to check role:", err);
      setRoleAllowed(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (signer) {
      checkRole(signer);
    }
  }, [signer, checkRole]);

  if (loading || roleAllowed === null) {
    return (
      <PageShell title="Pay an NTT" subtitle="Connect your wallet to continue.">
        <Panel className="mx-auto max-w-md text-center">
          <p className="mb-4 animate-pulse text-muted-foreground">
            Connecting wallet...
          </p>
          <ConnectWallet onConnect={setSigner} />
        </Panel>
      </PageShell>
    );
  }

  if (!roleAllowed) {
    return (
      <PageShell title="Pay an NTT">
        <Notice tone="error">
          Access denied — only Users or Admins can pay an NTT.
        </Notice>
      </PageShell>
    );
  }

  const isError = message.startsWith("❌");

  return (
    <PageShell
      title="Pay an NTT"
      subtitle="Choose a registered NTT and send CTK to it."
    >
      <Panel className="mx-auto mb-8 max-w-2xl">
        <ConnectWallet onConnect={setSigner} />

        <div className="mt-6 space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-muted-foreground">
              Select NTT
            </label>
            <select
              className="w-full rounded-lg border border-border bg-muted px-3 py-2.5 text-foreground focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/40"
              value={selected}
              onChange={(e) => setSelected(e.target.value)}
            >
              <option value="">-- Select NTT --</option>
              {ntts.map((ntt) => (
                <option key={ntt.address} value={ntt.address}>
                  {ntt.name} ({shortAddr(ntt.address, 4)})
                </option>
              ))}
            </select>
          </div>

          <Field
            label="Amount (CTK)"
            type="number"
            min="0"
            step="any"
            placeholder="Enter amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />

          <Button
            onClick={handlePay}
            disabled={!selected || !amount || busy}
            className="w-full"
          >
            {busy ? "Processing..." : "Pay NTT"}
          </Button>

          {message && (
            <Notice tone={isError ? "error" : "success"}>
              {message.replace(/^[✅❌]\s*/, "")}
            </Notice>
          )}
        </div>
      </Panel>

      <SectionTitle hint={`${ntts.length} registered`}>
        Registered NTTs
      </SectionTitle>

      {ntts.length === 0 ? (
        <Panel className="text-center text-muted-foreground">
          No NTTs registered yet.
        </Panel>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {ntts.map((ntt) => (
            <div
              key={ntt.address}
              className="rounded-2xl border border-border bg-card p-5 shadow-lg transition hover:border-accent/60"
            >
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
                  <dt>Physical</dt>
                  <dd className="truncate text-foreground">
                    {ntt.physicalAddress}
                  </dd>
                </div>
              </dl>
            </div>
          ))}
        </div>
      )}
    </PageShell>
  );
}
