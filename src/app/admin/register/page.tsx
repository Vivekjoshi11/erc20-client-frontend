/* eslint-disable react-hooks/exhaustive-deps */
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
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

export default function RegisterNTT() {
  const [signer, setSigner] = useState<ethers.JsonRpcSigner | null>(null);
  const [name, setName] = useState("");
  const [physicalAddress, setPhysicalAddress] = useState("");
  const [wallet, setWallet] = useState("");
  const [initial, setInitial] = useState("");
  const [ntts, setNtts] = useState<NTT[]>([]);
  const [loading, setLoading] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [message, setMessage] = useState("");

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

  const checkAdminRole = async () => {
    if (!signer) return;
    try {
      const contract = getContract(signer);
      const address = await signer.getAddress();
      const ADMIN_ROLE = ethers.keccak256(ethers.toUtf8Bytes("ADMIN_ROLE"));
      const hasRole = await contract.hasRole(ADMIN_ROLE, address);
      setIsAdmin(hasRole);
    } catch (err) {
      console.error("Error checking admin role:", err);
    }
  };

  const handleRegister = async () => {
    if (!signer || !isAdmin) return;
    try {
      setLoading(true);
      setMessage("");
      const contract = getContract(signer);
      const tx = await contract.registerNTT(
        name,
        physicalAddress,
        wallet,
        ethers.parseUnits(initial, 18)
      );
      await tx.wait();
      setMessage("✅ NTT registered");
      setName("");
      setPhysicalAddress("");
      setWallet("");
      setInitial("");
      fetchNTTs();
    } catch (err) {
      console.error("Registration failed:", err);
      setMessage("❌ Registration failed");
    } finally {
      setLoading(false);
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

  useEffect(() => {
    if (signer) {
      checkAdminRole();
    }
  }, [signer]);

  const isError = message.startsWith("❌");

  return (
    <PageShell
      title="Register NTT"
      subtitle="Create new NTT wallets and manage the ones already on-chain."
    >
      <Panel>
        <ConnectWallet onConnect={setSigner} />

        {!isAdmin && signer && (
          <div className="mt-4">
            <Notice tone="error">
              You are not authorized to register or remove NTTs.
            </Notice>
          </div>
        )}

        {isAdmin && (
          <div className="mt-6 grid gap-4">
            <Field
              label="NTT name"
              placeholder="e.g. Downtown Branch"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Field
              label="Physical address"
              placeholder="Street, city"
              value={physicalAddress}
              onChange={(e) => setPhysicalAddress(e.target.value)}
            />
            <Field
              label="Wallet address"
              placeholder="0x..."
              value={wallet}
              onChange={(e) => setWallet(e.target.value)}
            />
            <Field
              label="Initial tokens (CTK)"
              type="number"
              min="0"
              step="any"
              placeholder="0.0"
              value={initial}
              onChange={(e) => setInitial(e.target.value)}
            />

            <Button
              onClick={handleRegister}
              disabled={loading || !name || !wallet}
              className="w-full"
            >
              {loading ? "Processing..." : "Register NTT"}
            </Button>

            {message && (
              <Notice tone={isError ? "error" : "success"}>
                {message.replace(/^[✅❌]\s*/, "")}
              </Notice>
            )}
          </div>
        )}
      </Panel>

      <div className="mt-10">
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
      </div>
    </PageShell>
  );
}
