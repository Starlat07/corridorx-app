import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { formatCurrency, formatEta, listTransfers, type Transfer } from "@/lib/corridorx";

export const Route = createFileRoute("/app/transfers")({
  component: Transfers,
});

const STATUS_STYLES: Record<string, string> = {
  initiated: "bg-muted text-muted-foreground",
  processing: "bg-warning/15 text-warning",
  awaiting: "bg-warning/15 text-warning",
  completed: "bg-success/15 text-success",
  failed: "bg-destructive/15 text-destructive",
};

function Transfers() {
  const [transfers, setTransfers] = useState<Transfer[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    const load = () => setTransfers(listTransfers());
    load();
    window.addEventListener("corridorx:update", load);
    const i = setInterval(load, 1000);
    return () => {
      window.removeEventListener("corridorx:update", load);
      clearInterval(i);
    };
  }, []);

  const selected = transfers.find((t) => t.id === selectedId) ?? transfers[0];

  if (transfers.length === 0) {
    return (
      <div className="card-glass flex flex-col items-center gap-3 p-16 text-center">
        <h1 className="text-2xl font-semibold">No transfers yet</h1>
        <p className="max-w-md text-sm text-muted-foreground">
          Route your first cross-border payment to see it appear here in real time.
        </p>
        <Link to="/app/send" className="btn-primary mt-2">Send money</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">Transfers</h1>
        <p className="text-sm text-muted-foreground">Live tracking across every corridor.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div className="card-glass divide-y divide-border/60 overflow-hidden">
          {transfers.map((t) => (
            <button
              key={t.id}
              onClick={() => setSelectedId(t.id)}
              className={`flex w-full items-center justify-between gap-3 p-4 text-left text-sm transition hover:bg-surface-elevated ${
                selected?.id === t.id ? "bg-surface-elevated" : ""
              }`}
            >
              <div>
                <div className="font-medium">
                  {t.from.flag} → {t.to.flag} · {formatCurrency(t.amount, "USD")}
                </div>
                <div className="text-xs text-muted-foreground">
                  {t.recipientName} · {new Date(t.createdAt).toLocaleString()}
                </div>
              </div>
              <span className={`rounded-full px-2 py-0.5 text-[11px] capitalize ${STATUS_STYLES[t.status]}`}>
                {t.status}
              </span>
            </button>
          ))}
        </div>

        {selected && (
          <div className="card-glass space-y-5 p-6">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-xs uppercase tracking-wide text-muted-foreground">Transfer</div>
                <div className="font-mono text-xs text-muted-foreground">{selected.id}</div>
              </div>
              <span className={`rounded-full px-2 py-0.5 text-xs capitalize ${STATUS_STYLES[selected.status]}`}>
                {selected.status}
              </span>
            </div>

            <div className="grid grid-cols-3 items-center gap-2 rounded-xl border border-border/60 bg-surface p-4">
              <div className="text-center">
                <div className="text-xl">{selected.from.flag}</div>
                <div className="text-xs text-muted-foreground">{selected.from.currency}</div>
                <div className="mt-1 font-mono text-sm">{formatCurrency(selected.amount, "USD")}</div>
              </div>
              <div className="text-center text-primary">
                <div className="mx-auto h-px w-full bg-gradient-to-r from-transparent via-primary to-transparent" />
                <div className="mt-1 text-[10px] uppercase">via {selected.quote.provider.name}</div>
                <div className="text-[10px] text-muted-foreground">{formatEta(selected.quote.etaMinutes)}</div>
              </div>
              <div className="text-center">
                <div className="text-xl">{selected.to.flag}</div>
                <div className="text-xs text-muted-foreground">{selected.to.currency}</div>
                <div className="mt-1 font-mono text-sm text-gradient">
                  {formatCurrency(selected.quote.recipientAmount, selected.to.currency)}
                </div>
              </div>
            </div>

            <div className="grid gap-2 text-sm">
              <Row k="Recipient" v={`${selected.recipientName} · ${selected.recipientDetails}`} />
              <Row k="Provider" v={`${selected.quote.provider.name} (${selected.quote.provider.network})`} />
              <Row k="Fee" v={formatCurrency(selected.quote.feeUSD, "USD")} />
              <Row k="FX rate" v={`1 USD = ${selected.quote.fxRate.toFixed(4)} ${selected.to.currency}`} />
            </div>

            <div>
              <div className="mb-2 text-sm font-semibold">Timeline</div>
              <ol className="space-y-3">
                {selected.timeline.map((ev, i) => (
                  <li key={i} className="flex gap-3 text-sm">
                    <div className="mt-1.5 h-2 w-2 flex-none rounded-full bg-primary" />
                    <div>
                      <div className="font-medium capitalize">{ev.status}</div>
                      <div className="text-xs text-muted-foreground">
                        {ev.note} · {new Date(ev.at).toLocaleTimeString()}
                      </div>
                    </div>
                  </li>
                ))}
                {["processing", "awaiting", "initiated"].includes(selected.status) && (
                  <li className="flex gap-3 text-sm">
                    <div className="mt-1.5 h-2 w-2 flex-none rounded-full bg-muted pulse-dot" />
                    <div className="text-muted-foreground">Awaiting next update from Rialo Async…</div>
                  </li>
                )}
              </ol>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-center justify-between border-b border-border/40 py-2">
      <span className="text-muted-foreground">{k}</span>
      <span className="text-right font-mono text-xs">{v}</span>
    </div>
  );
}
