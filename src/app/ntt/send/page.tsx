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

export default function NTTPayToUser() {
  const [signer, setSigner] = useState<ethers.JsonRpcSigner | null>(null);
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");

  const handleSend = async () => {
    if (!signer || !recipient || !amount) return;
    try {
      const contract = getContract(signer);
      const tx = await contract.nttPayToUser(
        recipient,
        ethers.parseUnits(amount, 18)
      );
      await tx.wait();
      setMessage("✅ Payment successful");
      setRecipient("");
      setAmount("");
    } catch (err) {
      console.error(err);
      setMessage("❌ Transaction failed. Ensure the wallet is a User, not an NTT.");
    }
  };

  const isError = message.startsWith("❌");

  return (
    <PageShell
      title="Pay a User"
      badge={
        <span className="rounded-full border border-green-500/30 bg-green-500/10 px-2.5 py-0.5 text-xs font-semibold text-green-300">
          NTT
        </span>
      }
      subtitle="Send CTK from this NTT wallet to a user's wallet."
    >
      <Panel className="mx-auto max-w-xl">
        <ConnectWallet onConnect={setSigner} />

        <div className="mt-6 grid gap-4">
          <Field
            label="Recipient wallet"
            type="text"
            placeholder="0x..."
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
          />
          <Field
            label="Amount (CTK)"
            type="number"
            min="0"
            step="any"
            placeholder="0.0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />

          <Button
            onClick={handleSend}
            disabled={!recipient || !amount}
            className="w-full"
          >
            Send tokens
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
