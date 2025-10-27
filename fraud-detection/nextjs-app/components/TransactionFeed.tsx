"use client";
import { useEffect, useState } from "react";

type Txn = {
  id: string;
  amount: number;
  merchant: string;
  location: string;
  status: "Fraud" | "Normal";
  reason?: string;
  timestamp: number;
};

export default function TransactionFeed({ search = "", maxItems = 10 }: { search?: string; maxItems?: number }) {
  const [txns, setTxns] = useState<Txn[]>([]);
  const [loading, setLoading] = useState(false);

  async function refresh() {
    setLoading(true);
    try {
      const res = await fetch("/api/transactions", { cache: "no-store" });
      const data = await res.json();
      setTxns(data);
    } catch (e) {
      // ignore
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
    const t = setInterval(refresh, 3000);
    return () => clearInterval(t);
  }, []);

  const filtered = txns.filter((t) => {
    if (!search) return true;
    const s = search.toLowerCase();
    return (
      t.id.toLowerCase().includes(s) ||
      (t.merchant || "").toLowerCase().includes(s) ||
      (t.location || "").toLowerCase().includes(s) ||
      String(t.amount).includes(s)
    );
  }).slice(0, maxItems);

  return (
    <div>
      <div className="space-y-2">
        {loading && <div className="text-sm opacity-70">Refreshing…</div>}
        {filtered.length === 0 && !loading && <div className="text-sm opacity-60 p-4">No transactions found.</div>}
        {filtered.map((t) => (
          <div key={t.id} className="flex items-center justify-between p-3 rounded hover:bg-white/3">
            <div>
              <div className="text-sm font-medium">{t.merchant} <span className="text-xs opacity-60">· {t.location}</span></div>
              <div className="text-xs opacity-70">{new Date(t.timestamp).toLocaleString()}</div>
            </div>
            <div className="text-right">
              <div className={`${t.status === "Fraud" ? "text-red-400" : "text-green-400"} font-semibold`}>
                {t.status}
              </div>
              <div className="text-sm opacity-70">${t.amount}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}