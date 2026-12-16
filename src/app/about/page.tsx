import Link from 'next/link';

const roles = [
  {
    number: '01',
    title: 'Admin',
    tone: 'text-blue-400',
    description: 'Registers NTT wallets, credits CTK to them, and reviews portal activity.',
    actions: ['Register or remove an NTT', 'Credit CTK to an NTT', 'Review NTT balances and transactions'],
  },
  {
    number: '02',
    title: 'NTT',
    tone: 'text-violet-400',
    description: 'A registered organization wallet that can receive CTK and make transfers.',
    actions: ['Send CTK to user wallets', 'Refund CTK to the admin wallet', 'Review its transaction history'],
  },
  {
    number: '03',
    title: 'User',
    tone: 'text-emerald-400',
    description: 'A connected wallet without an admin or NTT role.',
    actions: ['Pay a registered NTT with CTK', 'Review activity and balances by NTT'],
  },
];

const steps = [
  ['Register', 'An admin adds an organization name, physical address, wallet, and optional starting CTK amount.'],
  ['Fund', 'An admin can credit additional CTK to a registered NTT wallet.'],
  ['Transfer', 'Users can pay registered NTTs. NTT wallets can send CTK to user wallets or refund the admin.'],
  ['Review', 'The portal reads balances and transaction records from the connected smart contract.'],
];

export default function About() {
  return (
    <main className="min-h-screen px-4 py-12 sm:py-16">
      <div className="mx-auto w-full max-w-5xl">
        <header className="relative mb-10 overflow-hidden rounded-3xl border border-border bg-card px-6 py-10 shadow-xl sm:px-10 sm:py-14">
          <div className="pointer-events-none absolute -right-16 -top-28 h-72 w-72 rounded-full bg-blue-500/10 blur-3xl" />
          <div className="relative max-w-3xl">
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-accent">About the project</p>
            <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">A clearer way to manage CTK transfers</h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
              NTT Token Portal is a wallet-connected interface for managing ClientToken (CTK) around registered NTT organization wallets. Admins manage those wallets, while users and NTTs can make and review supported transfers.
            </p>
            <div className="mt-7 flex flex-wrap gap-3 text-sm">
              <span className="rounded-full border border-border bg-muted px-3 py-1.5 text-foreground">CTK · ERC-20 token</span>
              <span className="rounded-full border border-border bg-muted px-3 py-1.5 text-foreground">Wallet connected</span>
              <span className="rounded-full border border-border bg-muted px-3 py-1.5 text-foreground">Role based</span>
            </div>
          </div>
        </header>

        <div className="grid gap-6 md:grid-cols-[1.15fr_0.85fr]">
          <section className="rounded-2xl border border-border bg-card p-6 shadow-lg sm:p-8">
            <p className="text-sm font-semibold uppercase tracking-widest text-accent">The idea</p>
            <h2 className="mt-2 text-2xl font-semibold text-foreground">What is an NTT here?</h2>
            <p className="mt-4 leading-7 text-muted-foreground">
              In this project, an NTT is a registered organization or location represented by a wallet address. The portal associates that wallet with a name and physical address, and gives it an on-chain NTT role. CTK is the ERC-20 token used in the portal’s payment, distribution, and refund flows.
            </p>
            <p className="mt-4 leading-7 text-muted-foreground">
              “NTT” describes the registered entity in this app. It does not mean the CTK token itself is technically non-transferable: the contract implements CTK as an ERC-20 token.
            </p>
          </section>

          <aside className="rounded-2xl border border-blue-500/20 bg-blue-500/[0.06] p-6 sm:p-8">
            <p className="text-sm font-semibold uppercase tracking-widest text-blue-300">Before you start</p>
            <h2 className="mt-2 text-2xl font-semibold text-foreground">Connect the right wallet</h2>
            <p className="mt-4 leading-7 text-muted-foreground">
              The portal checks the connected wallet’s on-chain role and shows the matching actions. The home page currently asks you to connect on Sepolia. You’ll also need a wallet with Sepolia ETH to submit transactions.
            </p>
            <Link href="/" className="mt-6 inline-flex items-center gap-2 font-semibold text-accent hover:underline">
              Go to the portal <span aria-hidden="true">→</span>
            </Link>
          </aside>
        </div>

        <section className="mt-10">
          <div className="mb-5">
            <p className="text-sm font-semibold uppercase tracking-widest text-accent">Access</p>
            <h2 className="mt-2 text-3xl font-bold text-foreground">Three wallet roles</h2>
            <p className="mt-2 max-w-2xl text-muted-foreground">Roles are checked against the smart contract. A regular wallet is treated as a user when it has no admin or NTT role.</p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {roles.map((role) => (
              <article key={role.title} className="rounded-2xl border border-border bg-card p-6 shadow-lg">
                <div className="flex items-center justify-between">
                  <span className={`text-sm font-bold tracking-widest ${role.tone}`}>{role.number}</span>
                  <span className={`h-2.5 w-2.5 rounded-full ${role.tone.replace('text-', 'bg-')}`} />
                </div>
                <h3 className="mt-4 text-xl font-semibold text-foreground">{role.title}</h3>
                <p className="mt-2 min-h-14 text-sm leading-6 text-muted-foreground">{role.description}</p>
                <ul className="mt-5 space-y-3 border-t border-border pt-5">
                  {role.actions.map((action) => (
                    <li key={action} className="flex gap-2 text-sm text-muted-foreground">
                      <span className="text-accent" aria-hidden="true">•</span>{action}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-10 rounded-2xl border border-border bg-card p-6 shadow-lg sm:p-8">
          <div className="mb-7">
            <p className="text-sm font-semibold uppercase tracking-widest text-accent">The workflow</p>
            <h2 className="mt-2 text-3xl font-bold text-foreground">From registration to review</h2>
          </div>
          <ol className="grid gap-6 sm:grid-cols-2">
            {steps.map(([title, description], index) => (
              <li key={title} className="flex gap-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-sm font-bold text-accent">0{index + 1}</span>
                <div>
                  <h3 className="font-semibold text-foreground">{title}</h3>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">{description}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-6 rounded-2xl border border-border bg-card p-6 sm:p-8">
          <h2 className="text-xl font-semibold text-foreground">Built with</h2>
          <p className="mt-2 leading-7 text-muted-foreground">
            The interface uses Next.js, React, and ethers.js to read from and submit transactions to a Solidity smart contract. The contract uses OpenZeppelin ERC-20 and AccessControl components for CTK balances and admin/NTT permissions. Transactions require a connected wallet’s approval and are recorded on the configured network.
          </p>
        </section>

        <footer className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 text-center sm:flex-row sm:text-left">
          <p className="text-sm text-muted-foreground">Explore the portal and connect a wallet to see available actions.</p>
          <Link href="/" className="inline-flex rounded-xl bg-accent px-5 py-2.5 font-semibold text-accent-foreground transition hover:opacity-90">Open portal</Link>
        </footer>
      </div>
    </main>
  );
}
