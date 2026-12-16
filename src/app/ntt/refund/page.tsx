"use client";

import { useState } from "react";
import { getContract } from "../../lib/contract";
import { ethers } from "ethers";
import ConnectWallet from "../../components/ConnectWallet";
import {
  Button,
  Field,
  Notice,
  PageShell,
  Panel,
} from "../../components/ui";

export default function NTTRefundToAdmin() {
  const [signer, setSigner] = useState<ethers.JsonRpcSigner | null>(null);
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");

  const handleRefund = async () => {
    if (!signer || !amount) return;
    try {
      const contract = getContract(signer);
      const tx = await contract.nttRefundAdmin(ethers.parseUnits(amount, 18));
      await tx.wait();
      setMessage("✅ Tokens refunded to Admin");
      setAmount("");
    } catch (err) {
      console.error(err);
      setMessage("❌ Refund failed. Are you a registered NTT?");
    }
  };

  const isError = message.startsWith("❌");

  return (
    <PageShell
      title="Refund to Admin"
      badge={
        <span className="rounded-full border border-orange-500/30 bg-orange-500/10 px-2.5 py-0.5 text-xs font-semibold text-orange-300">
          NTT
        </span>
      }
      subtitle="Return unused CTK from this NTT wallet back to the admin."
    >
      <Panel className="mx-auto max-w-md">
        <ConnectWallet onConnect={setSigner} />

        <div className="mt-6 grid gap-4">
          <Field
            label="Amount to refund (CTK)"
            type="number"
            min="0"
            step="any"
            placeholder="0.0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />

          <Button
            variant="secondary"
            onClick={handleRefund}
            disabled={!amount}
            className="w-full"
          >
            Refund to admin
          </Button>

          {message && (
            <Notice tone={isError ? "error" : "success"}>
              {message.replace(/^[✅❌]\s*/, "")}
            </Notice>
          )}
        </div>
      </Panel>
    </PageShell>
  );
}
