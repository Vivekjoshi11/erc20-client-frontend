"use client";

import { useEffect, useState } from "react";
import { getContract } from "../../lib/contract";
import { ethers } from "ethers";
import {
  Button,
  Field,
  Notice,
  PageShell,
  Panel,
  shortAddr,
} from "../../components/ui";

export default function AdminCreditPage() {
  const [ntts, setNtts] = useState<string[]>([]);
  const [selected, setSelected] = useState("");
  const [amount, setAmount] = useState("");
  const [status, setStatus] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const init = async () => {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = getContract(signer);

      const userAddress = await signer.getAddress();
      const ADMIN_ROLE = ethers.keccak256(ethers.toUtf8Bytes("ADMIN_ROLE"));
      const isAdmin = await contract.hasRole(ADMIN_ROLE, userAddress);
      setIsAdmin(isAdmin);

      const all = await contract.getAllNTTs();
      setNtts(all);
    };
    init();
  }, []);

  const credit = async () => {
    try {
      if (!selected || !amount) return;
      setBusy(true);
      setStatus("");
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = getContract(signer);
      const tx = await contract.adminCreditNTT(
        selected,
        ethers.parseUnits(amount, 18)
      );
      await tx.wait();
      setStatus("✅ Tokens credited successfully.");
      setAmount("");
    } catch (err) {
      const reason =
        (err as { reason?: string; message?: string }).reason ||
        (err as Error).message;
      console.error(err);
      setStatus("❌ Error: " + reason);
    } finally {
      setBusy(false);
    }
  };

  if (!isAdmin) {
    return (
      <PageShell title="Credit Tokens">
        <Notice tone="error">
          You must be the admin to access this page.
        </Notice>
      </PageShell>
    );
  }

  const isError = status.startsWith("❌");

  return (
    <PageShell
      title="Credit Tokens"
      badge={
        <span className="rounded-full border border-blue-500/30 bg-blue-500/10 px-2.5 py-0.5 text-xs font-semibold text-blue-300">
          Admin
        </span>
      }
      subtitle="Mint CTK from the admin wallet into an NTT wallet."
    >
      <Panel className="mx-auto max-w-md">
        <div className="grid gap-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-muted-foreground">
              Select NTT wallet
            </label>
            <select
              className="w-full rounded-lg border border-border bg-muted px-3 py-2.5 text-foreground focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/40"
              onChange={(e) => setSelected(e.target.value)}
              value={selected}
            >
              <option value="">-- Select NTT --</option>
              {ntts.map((addr) => (
                <option key={addr} value={addr}>
                  {shortAddr(addr, 6)}
                </option>
              ))}
            </select>
          </div>

          <Field
            label="Amount (CTK)"
            type="number"
            min="0"
            step="any"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Enter amount"
          />

          <Button
            onClick={credit}
            disabled={!selected || !amount || busy}
            className="w-full"
          >
            {busy ? "Processing..." : "Credit tokens"}
          </Button>

          {status && (
            <Notice tone={isError ? "error" : "success"}>
              {status.replace(/^[✅❌]\s*/, "")}
            </Notice>
          )}
        </div>
      </Panel>
    </PageShell>
  );
}
