/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { ethers } from "ethers";

const SEPOLIA_CHAIN_ID = "0xaa36a7";

const SEPOLIA_PARAMS = {
  chainId: SEPOLIA_CHAIN_ID,
  chainName: "Sepolia",
  nativeCurrency: { name: "SepoliaETH", symbol: "ETH", decimals: 18 },
  rpcUrls: ["https://ethereum-sepolia-rpc.publicnode.com"],
  blockExplorerUrls: ["https://sepolia.etherscan.io"],
};

async function ensureSepolia(ethereum: any) {
  const current = await ethereum.request({ method: "eth_chainId" });
  if (String(current).toLowerCase() === SEPOLIA_CHAIN_ID) return;

  try {
    await ethereum.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: SEPOLIA_CHAIN_ID }],
    });
  } catch (err: any) {
    if (err?.code === 4902 || err?.data?.originalError?.code === 4902) {
      await ethereum.request({
        method: "wallet_addEthereumChain",
        params: [SEPOLIA_PARAMS],
      });
    } else {
      throw err;
    }
  }
}

export default function ConnectWallet({
  onConnect,
}: {
  onConnect: (signer: ethers.JsonRpcSigner) => void;
}) {
  const [address, setAddress] = useState<string | null>(null);
  const [status, setStatus] = useState<string>("");

  const connect = async () => {
    if (typeof window.ethereum === "undefined") {
      alert("MetaMask not detected");
      return;
    }

    try {
      setStatus("Connecting...");
      await window.ethereum.request({ method: "eth_requestAccounts" });

      setStatus("Switching to Sepolia...");
      await ensureSepolia(window.ethereum);

      const provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await provider.send("eth_accounts", []);
      const signer = await provider.getSigner();

      setAddress(accounts[0]);
      setStatus("");
      onConnect(signer);
    } catch (err: any) {
      const msg = err?.message || "Failed to connect / switch network";
      setStatus(msg);
      alert(msg);
    }
  };

  return (
    <div className="p-4">
      <button
        className="px-6 py-3 bg-accent hover:bg-accent/80 text-accent-foreground font-semibold rounded-xl shadow-lg transition-all duration-200 hover:shadow-xl hover:scale-105"
        onClick={connect}
      >
        {address ? `Connected: ${address.slice(0, 6)}...` : "Connect Wallet"}
      </button>
      {status && <p className="mt-2 text-sm text-amber-400">{status}</p>}
    </div>
  );
}
