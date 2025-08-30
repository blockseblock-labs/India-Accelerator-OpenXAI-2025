// components/AlertsPanel.tsx
"use client";
import { useEffect, useState } from "react";

type Txn = {
  id: string;
  merchant: string;
  amount: number;
  location: string;
  status: "Fraud" | "Normal";
  reason?: string;
  timestamp: number;
};

export default function AlertsPanel({ compact = false }: { compact?: boolean }) {
  const [alerts, setAlerts] = useState<Txn[]>([]);

  async function load() {
    try {
      const res = await fetch("/api/transactions", { cache: "no-store" });
      const data: Txn[] = await res.json();
      setAlerts(data.filter(t => t.status === "Fraud").slice(0, 20));
    } catch (e) {
      // ignore
    }
  }

  useEffect(() => {
    load();
    const t = setInterval(load, 3000);
    return () => clearInterval(t);
  }, []);

  if (alerts.length === 0) {
    return <div className="text-sm opacity-70">{compact ? "No recent alerts." : "No fraud alerts in the recent sample."}</div>;
  }

  return (
    <div className={compact ? "space-y-2" : "space-y-3"}>
      {alerts.map(a => (
        <div key={a.id} className="p-3 rounded hover:bg-white/3 flex items-start gap-3">
          <div className="w-2 h-8 rounded bg-red-500/80" />
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <div className="font-medium">{a.merchant} <span className="text-xs opacity-60">· {a.location}</span></div>
              <div className="text-xs text-red-300 font-semibold">{new Date(a.timestamp).toLocaleTimeString()}</div>
            </div>
            <div className="text-sm opacity-80 mt-1">{a.reason ?? "Flagged by model"}</div>
            <div className="text-xs opacity-60 mt-1">Amount: ${a.amount}</div>
          </div>
        </div>
      ))}
    </div>
  );
}