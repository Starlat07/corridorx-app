import { createFileRoute, Link } from "@tanstack/react-router";
import heroImg from "@/assets/hero.jpg";
import { Logo } from "@/components/Logo";
import { PROVIDERS } from "@/lib/corridorx";

export const Route = createFileRoute("/")({
  component: Landing,
  head: () => ({
    meta: [
      { title: "CorridorX — Intelligent routing for global payments" },
      {
        name: "description",
        content:
          "Compare every cross-border payment route in one place. CorridorX finds the cheapest, fastest, and most reliable corridor automatically.",
      },
    ],
  }),
});

function Landing() {
  return (
    <div className="min-h-screen">
      <header className="container-page flex h-20 items-center justify-between">
        <Logo size={34} />
        <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
          <a href="#how" className="hover:text-foreground">How it works</a>
          <a href="#providers" className="hover:text-foreground">Providers</a>
          <a href="#tech" className="hover:text-foreground">Infrastructure</a>
        </nav>
        <div className="flex items-center gap-2">
          <Link to="/app" className="btn-ghost text-sm">Open app</Link>
          <Link to="/app/send" className="btn-primary text-sm">Send money</Link>
        </div>
      </header>

      {/* Hero */}
      <section className="container-page relative grid gap-10 py-14 md:grid-cols-2 md:py-24">
        <div className="flex flex-col justify-center">
          <span className="mb-5 inline-flex w-fit items-center gap-2 rounded-full border border-border/70 bg-surface/60 px-3 py-1 text-xs text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-primary pulse-dot" />
            Powered by Rialo infrastructure
          </span>
          <h1 className="text-4xl font-semibold leading-[1.05] md:text-6xl">
            The intelligent <span className="text-gradient">routing layer</span> for global payments.
          </h1>
          <p className="mt-5 max-w-xl text-base text-muted-foreground md:text-lg">
            CorridorX aggregates banks, fintech apps, stablecoins, and mobile money — then automatically executes the cheapest, fastest, and most reliable route for your transfer.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/app/send" className="btn-primary">Send $500 to Nigeria →</Link>
            <Link to="/app" className="btn-ghost">See live demo</Link>
          </div>
          <div className="mt-10 grid max-w-md grid-cols-3 gap-4 text-sm">
            {[
              ["120+", "corridors"],
              ["<2 min", "settlement"],
              ["0.3%", "avg. total cost"],
            ].map(([v, l]) => (
              <div key={l}>
                <div className="text-2xl font-semibold text-gradient">{v}</div>
                <div className="text-xs text-muted-foreground">{l}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="relative">
          <div className="card-glass overflow-hidden">
            <img
              src={heroImg}
              width={1600}
              height={1200}
              alt="Global payment network visualization"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="card-glass absolute -bottom-6 -left-6 hidden w-72 p-4 md:block">
            <div className="text-xs text-muted-foreground">Best route right now</div>
            <div className="mt-1 font-semibold">Circle + Rialo</div>
            <div className="mt-2 flex justify-between text-xs">
              <span className="text-muted-foreground">Fee</span>
              <span className="font-mono">$2.00</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Delivery</span>
              <span className="font-mono">2 min</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Recipient</span>
              <span className="font-mono">₦795,000</span>
            </div>
          </div>
        </div>
      </section>

      {/* How */}
      <section id="how" className="container-page py-16">
        <div className="mb-10 max-w-2xl">
          <h2 className="text-3xl font-semibold md:text-4xl">One request. Every corridor.</h2>
          <p className="mt-3 text-muted-foreground">
            Tell CorridorX where the money goes. We do the comparing, routing, and settlement.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { n: "01", t: "Describe the transfer", d: "Sender, recipient, amount, and payout type — that's it." },
            { n: "02", t: "Aggregate & rank routes", d: "We fetch quotes from every provider and score each corridor." },
            { n: "03", t: "Execute automatically", d: "Approve the best route and CorridorX settles end-to-end." },
          ].map((s) => (
            <div key={s.n} className="card-glass p-6">
              <div className="font-mono text-xs text-primary">{s.n}</div>
              <div className="mt-2 text-lg font-semibold">{s.t}</div>
              <p className="mt-2 text-sm text-muted-foreground">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Providers */}
      <section id="providers" className="container-page py-16">
        <div className="mb-8 flex items-end justify-between">
          <h2 className="text-3xl font-semibold md:text-4xl">Every rail in one place</h2>
          <span className="text-xs text-muted-foreground">Live in the MVP</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PROVIDERS.map((p) => (
            <div key={p.id} className="card-glass flex items-center gap-4 p-5">
              <div
                className="grid h-11 w-11 place-items-center rounded-xl text-lg font-bold"
                style={{ background: `${p.color}22`, color: p.color }}
              >
                {p.logo}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{p.name}</span>
                  <span className="rounded-full border border-border/70 px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-muted-foreground">
                    {p.kind}
                  </span>
                </div>
                <div className="truncate text-xs text-muted-foreground">{p.network}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Rialo primitives */}
      <section id="tech" className="container-page py-16">
        <div className="mb-10 max-w-2xl">
          <h2 className="text-3xl font-semibold md:text-4xl">Built on Rialo primitives</h2>
          <p className="mt-3 text-muted-foreground">
            CorridorX composes Edge, Workflow, Async & Reactive Transactions, Interop, Stream, IPC, REX, Read Path, and Cruise into a single routing fabric.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ["Edge", "Fetch quotes and initiate payouts across Flutterwave, Circle, FX and banking APIs."],
            ["Workflow", "Orchestrate the multi-step lifecycle of every transfer end-to-end."],
            ["Async Transactions", "Resume automatically when providers confirm — no polling."],
            ["Reactive Transactions", "Trigger transfers on schedules or favorable FX moves."],
            ["Interop", "Move USDC across chains and settle onto the recipient's rail."],
            ["Stream", "Live FX, liquidity, gas and congestion signals feed the router."],
            ["IPC", "KYC, AML, sanctions screening and jurisdiction policy on every transfer."],
            ["REX", "Confidential execution keeps identity and bank details private."],
            ["Read Path", "Instant balance and transfer queries with zero indexer latency."],
            ["Cruise", "Gasless UX — users never touch a native token."],
          ].map(([t, d]) => (
            <div key={t} className="card-glass p-5">
              <div className="text-sm font-semibold text-primary">Rialo {t}</div>
              <div className="mt-2 text-sm text-muted-foreground">{d}</div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container-page pb-24 pt-8">
        <div className="card-glass flex flex-col items-center gap-4 p-10 text-center">
          <h3 className="text-2xl font-semibold md:text-3xl">Route your first transfer in under 30 seconds.</h3>
          <p className="max-w-xl text-sm text-muted-foreground">
            Try the full CorridorX demo — quotes, ranking, execution, tracking and scheduling.
          </p>
          <Link to="/app/send" className="btn-primary">Launch the demo</Link>
        </div>
      </section>

      <footer className="border-t border-border/50 py-8">
        <div className="container-page flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-2"><Logo size={22} /></div>
          <span>© {new Date().getFullYear()} CorridorX. A universal routing layer for global money movement.</span>
        </div>
      </footer>
    </div>
  );
}
