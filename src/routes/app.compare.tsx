import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  COUNTRIES,
  aiRecommendation,
  formatCurrency,
  formatEta,
  getQuotes,
  rankQuotes,
  type Country,
  type RecipientType,
} from "@/lib/corridorx";

export const Route = createFileRoute("/app/compare")({
  component: Compare,
  head: () => ({ meta: [{ title: "Compare routes — CorridorX" }] }),
});

function Compare() {
  const [from, setFrom] = useState<Country>(COUNTRIES[0]);
  const [to, setTo] = useState<Country>(COUNTRIES[1]);
  const [amount, setAmount] = useState(500);
  const [recipient, setRecipient] = useState<RecipientType>("bank");

  const quotes = useMemo(
    () => rankQuotes(getQuotes(from, to, amount || 0, recipient)),
    [from, to, amount, recipient],
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">Compare routes</h1>
        <p className="text-sm text-muted-foreground">
          Aggregated quotes across every provider — ranked by cost, speed, and reliability.
        </p>
      </div>

      <div className="card-glass grid gap-4 p-5 md:grid-cols-4">
        <Select label="From" value={from.code} onChange={(v) => setFrom(COUNTRIES.find((c) => c.code === v)!)}>
          {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.flag} {c.name}</option>)}
        </Select>
        <Select label="To" value={to.code} onChange={(v) => setTo(COUNTRIES.find((c) => c.code === v)!)}>
          {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.flag} {c.name}</option>)}
        </Select>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-muted-foreground">Amount (USD)</span>
          <input type="number" className="input" value={amount} onChange={(e) => setAmount(Number(e.target.value))} />
        </label>
        <Select label="Recipient" value={recipient} onChange={(v) => setRecipient(v as RecipientType)}>
          <option value="bank">Bank account</option>
          <option value="mobile">Mobile money</option>
          <option value="crypto">Crypto wallet</option>
        </Select>
      </div>

      <div className="card-glass flex items-start gap-3 p-4">
        <div className="grid h-9 w-9 flex-none place-items-center rounded-lg bg-primary/10 text-primary">✨</div>
        <div>
          <div className="text-sm font-semibold">AI recommendation</div>
          <p className="text-sm text-muted-foreground">{aiRecommendation(quotes)}</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead className="bg-surface text-left text-xs uppercase text-muted-foreground">
            <tr>
              <th className="p-3">Provider</th>
              <th className="p-3">Fee</th>
              <th className="p-3">FX rate</th>
              <th className="p-3">ETA</th>
              <th className="p-3">Reliability</th>
              <th className="p-3 text-right">Recipient gets</th>
            </tr>
          </thead>
          <tbody>
            {quotes.map((q, i) => (
              <tr key={q.provider.id} className={i === 0 ? "bg-primary/5" : ""}>
                <td className="p-3">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{q.provider.name}</span>
                    {q.tags.map((t) => (
                      <span key={t} className={`rounded-full px-2 py-0.5 text-[10px] ${t === "Best Overall" ? "bg-primary text-primary-foreground" : "border border-primary/40 text-primary"}`}>{t}</span>
                    ))}
                  </div>
                  <div className="text-xs text-muted-foreground">{q.provider.network}</div>
                </td>
                <td className="p-3 font-mono">${q.feeUSD.toFixed(2)}</td>
                <td className="p-3 font-mono">{q.fxRate.toFixed(4)}</td>
                <td className="p-3">{formatEta(q.etaMinutes)}</td>
                <td className="p-3">{Math.round(q.reliability * 100)}%</td>
                <td className="p-3 text-right font-mono font-semibold text-primary">
                  {formatCurrency(q.recipientAmount, q.currency)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <style>{`
        .input { width:100%; padding:.6rem .85rem; border-radius:.6rem; background:var(--color-input); border:1px solid var(--color-border); color:var(--color-foreground); font-size:.9rem; }
        .input:focus { border-color: var(--color-primary); outline:none; }
      `}</style>
    </div>
  );
}

function Select({ label, value, onChange, children }: { label: string; value: string; onChange: (v: string) => void; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-muted-foreground">{label}</span>
      <select className="input" value={value} onChange={(e) => onChange(e.target.value)}>{children}</select>
    </label>
  );
}
