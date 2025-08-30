// components/MerchantRiskChart.tsx
"use client";
import { useEffect, useMemo, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

type Txn = { merchant: string; status: "Fraud" | "Normal"; amount: number };

export default function MerchantRiskChart() {
  const [txns, setTxns] = useState<Txn[]>([]);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const res = await fetch("/api/transactions", { cache: "no-store" });
        const d = await res.json();
        if (mounted) setTxns(d);
      } catch (e) {}
    }
    load();
    const t = setInterval(load, 4000);
    return () => { mounted = false; clearInterval(t); };
  }, []);

  const data = useMemo(() => {
    const map = new Map<string, { tot: number; fraud: number }>();
    for (const t of txns) {
      const m = t.merchant || "Unknown";
      const cur = map.get(m) || { tot: 0, fraud: 0 };
      cur.tot += 1;
      if (t.status === "Fraud") cur.fraud += 1;
      map.set(m, cur);
    }
    const arr = Array.from(map.entries()).map(([merchant, v]) => ({
      merchant,
      risk: v.tot ? Math.round((v.fraud / v.tot) * 100) : 0,
      tot: v.tot
    }));
    arr.sort((a, b) => b.risk - a.risk || b.tot - a.tot);
    return arr.slice(0, 10);
  }, [txns]);

  if (data.length === 0) {
    return <div className="text-sm opacity-70">No merchant risk data yet.</div>;
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 10, right: 10, left: 10, bottom: 10 }}>
        <XAxis dataKey="merchant" tick={{ fontSize: 12 }} />
        <YAxis unit="%" />
        <Tooltip />
        <Bar dataKey="risk" barSize={18}>
          {data.map((d, i) => (
            <Cell key={d.merchant} fill={d.risk > 50 ? "#ff0066" : d.risk > 20 ? "#ff8a00" : "#00f7ff"} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}