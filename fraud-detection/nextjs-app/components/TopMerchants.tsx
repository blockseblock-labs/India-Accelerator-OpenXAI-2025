// components/TopMerchants.tsx
"use client";
import { useEffect, useMemo, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

type Txn = { merchant: string; status: "Fraud" | "Normal"; amount: number };

export default function TopMerchants({ limit = 5 }: { limit?: number }) {
  const [txns, setTxns] = useState<Txn[]>([]);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const res = await fetch("/api/transactions", { cache: "no-store" });
        const data = await res.json();
        if (mounted) setTxns(data);
      } catch (e) { /* ignore */ }
    }
    load();
    const t = setInterval(load, 4000);
    return () => {
      mounted = false;
      clearInterval(t);
    };
  }, []);

  const buckets = useMemo(() => {
    const m = new Map<string, { total: number; fraud: number }>();
    for (const t of txns) {
      const name = t.merchant || "Unknown";
      const cur = m.get(name) || { total: 0, fraud: 0 };
      cur.total += 1;
      if (t.status === "Fraud") cur.fraud += 1;
      m.set(name, cur);
    }
    const arr = Array.from(m.entries()).map(([merchant, v]) => ({
      merchant,
      total: v.total,
      fraudRate: v.total ? Math.round((v.fraud / v.total) * 100) : 0,
    }));
    arr.sort((a, b) => b.total - a.total);
    return arr.slice(0, limit);
  }, [txns, limit]);

  return (
    <div className="mt-2">
      {buckets.length === 0 && <div className="text-sm opacity-70">No merchant data yet.</div>}
      {buckets.length > 0 && (
        <div style={{ height: 200 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={buckets} layout="vertical" margin={{ top: 0, right: 10, left: 10, bottom: 0 }}>
              <XAxis type="number" hide />
              <YAxis dataKey="merchant" type="category" width={130} />
              <Tooltip />
              <Bar dataKey="total" barSize={12}>
                {buckets.map((row, i) => (
                  <Cell key={row.merchant} fill={row.fraudRate > 30 ? "#ff0066" : "#00f7ff"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}