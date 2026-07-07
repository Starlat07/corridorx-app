import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { formatCurrency, listTransfers, type Transfer } from "@/lib/corridorx";

export const Route = createFileRoute("/app/analytics")({
  component: Analytics,
  head: () => ({ meta: [{ title: "Analytics — CorridorX" }] }),
});

function Analytics() {
  const [transfers, setTransfers] = useState<Transfer[]>([]);

  useEffect(() => {
    const load = () => setTransfers(listTransfers());
    load();
    window.addEventListener("corridorx:update", load);
    return () => window.removeEventListener("corridorx:update", load);
  }, []);

  const byCorridor = new Map<string, { count: number; volume: number }>();
  const byProvider = new Map<string, { count: number; success: number; totalEta: number }>();
  let saved = 0;
  for (const t of transfers) {
    const k = `${t.from.flag} → ${t.to.flag}`;
    const c = byCorridor.get(k) ?? { count: 0, volume: 0 };
    c.count++; c.volume += t.amount; byCorridor.set(k, c);
    const p = byProvider.get(t.quote.provider.name) ?? { count: 0, success: 0, totalEta: 0 };
    p.count++; if (t.status === "completed") p.success++; p.totalEta += t.quote.etaMinutes;
    byProvider.set(t.quote.provider.name, p);
    saved += Math.max(0, 0.03 * t.amount - t.quote.totalCostUSD);
  }
  const topCorridors = [...byCorridor.entries()].sort((a, b) => b[1].volume - a[1].volume).slice(0, 5);
  const providers = [...byProvider.entries()].sort((a, b) => b[1].count - a[1].count);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold">Analytics</h1>
        <p className="text-sm text-muted-foreground">Trends across your CorridorX activity.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Transfers" value={String(transfers.length)} />
        <Stat label="Volume" value={formatCurrency(transfers.reduce((s, t) => s + t.amount, 0), "USD")} />
        <Stat label="Estimated savings" value={formatCurrency(saved, "USD")} />
      </div>

      <section>
        <h2 className="mb-3 text-lg font-semibold">Top corridors</h2>
        {topCorridors.length === 0 ? (
          <Empty />
        ) : (
          <div className="card-glass divide-y divide-border">
            {topCorridors.map(([k, v]) => (
              <div key={k} className="flex items-center justify-between p-4 text-sm">
                <div className="font-medium">{k}</div>
                <div className="text-right">
                  <div className="font-mono">{formatCurrency(v.volume, "USD")}</div>
                  <div className="text-xs text-muted-foreground">{v.count} transfers</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold">Provider performance</h2>
        {providers.length === 0 ? (
          <Empty />
        ) : (
          <div className="card-glass divide-y divide-border">
            {providers.map(([name, p]) => (
              <div key={name} className="flex items-center justify-between p-4 text-sm">
                <div className="font-medium">{name}</div>
                <div className="text-right">
                  <div className="font-mono">{Math.round((p.success / p.count) * 100)}% success</div>
                  <div className="text-xs text-muted-foreground">
                    {p.count} routed · avg {Math.round(p.totalEta / p.count)} min
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="card-glass p-5">
      <div className="text-xs uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className="mt-2 text-3xl font-semibold text-primary">{value}</div>
    </div>
  );
}

function Empty() {
  return (
    <div className="card-glass p-8 text-center text-sm text-muted-foreground">
      No data yet — route some transfers to see analytics.
    </div>
  );
}
