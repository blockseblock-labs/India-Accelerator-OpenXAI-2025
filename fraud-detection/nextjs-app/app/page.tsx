// app/page.tsx
"use client";

import Link from "next/link";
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

export default function HomePage() {
  const [stats, setStats] = useState<{ fraudPct: number; alerts: number; sample: number } | null>(null);
  const [feed, setFeed] = useState<Txn[]>([]);
  const [loadingSim, setLoadingSim] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function loadStats() {
      try {
        const res = await fetch("/api/stats", { cache: "no-store" });
        if (!mounted) return;
        const data = await res.json();
        setStats(data);
      } catch {}
    }
    async function loadFeed() {
      try {
        const res = await fetch("/api/transactions?limit=5", { cache: "no-store" });
        if (!mounted) return;
        const d = await res.json();
        setFeed(d.slice(0, 3));
      } catch {}
    }
    loadStats();
    loadFeed();
    const t1 = setInterval(loadStats, 4000);
    const t2 = setInterval(loadFeed, 3500);
    return () => {
      mounted = false;
      clearInterval(t1);
      clearInterval(t2);
    };
  }, []);

  async function simulateTxn() {
    try {
      setLoadingSim(true);
      await fetch("/api/transactions/generate", { method: "POST" });
      // quick refresh
      const res = await fetch("/api/transactions?limit=5", { cache: "no-store" });
      const d = await res.json();
      setFeed(d.slice(0, 3));
      const sres = await fetch("/api/stats", { cache: "no-store" });
      setStats(await sres.json());
    } finally {
      setLoadingSim(false);
    }
  }

  async function handleCSV(file: File | null) {
    if (!file) return;
    setUploading(true);
    const text = await file.text();
    const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const header = lines.shift()?.split(",").map(h => h.trim().toLowerCase()) || [];
    for (const line of lines.slice(0, 20)) { // limit to 20 for demo
      const cols = line.split(",").map(c => c.trim());
      const body: any = {};
      header.forEach((h, i) => body[h] = cols[i]);
      await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: body.id,
          amount: Number(body.amount) || undefined,
          merchant: body.merchant || undefined,
          location: body.location || undefined,
        }),
      });
    }
    // refresh
    const res = await fetch("/api/transactions?limit=5", { cache: "no-store" });
    const d = await res.json();
    setFeed(d.slice(0, 3));
    setUploading(false);
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-start py-20 px-6 relative">
      {/* Subtle background vibe */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -left-20 -top-20 w-96 h-96 rounded-full bg-[var(--neon-pink)] opacity-10 blur-3xl" />
        <div className="absolute -right-32 top-10 w-80 h-80 rounded-full bg-[var(--neon-green)] opacity-10 blur-3xl" />
      </div>

      {/* HERO */}
      <section className="relative z-10 w-full max-w-4xl text-center">
        <h1 className="text-5xl md:text-6xl font-extrabold text-[var(--neon-pink)] leading-tight">
          FraudShield
        </h1>
        <p className="mt-4 text-gray-300 max-w-2xl mx-auto text-lg">
  See risk, get reasons, stop losses.
</p>

        {/* CTA Cluster */}
        <div className="mt-8 flex items-center justify-center gap-4">
          <Link href="/dashboard" className="px-6 py-3 rounded-full bg-[var(--neon-green)] text-black font-semibold shadow hover:scale-[1.03] transition">
            Open Dashboard
          </Link>

          <button
            onClick={simulateTxn}
            disabled={loadingSim}
            className="px-5 py-3 rounded-full bg-white/5 border border-white/5 text-white hover:bg-white/3 transition"
          >
            {loadingSim ? "Simulating…" : "Simulate Txn"}
          </button>

          <label className="cursor-pointer">
            <input type="file" accept=".csv" className="sr-only" onChange={(e) => handleCSV(e.target.files?.[0] ?? null)} />
            <span className="px-5 py-3 rounded-full bg-white/5 border border-white/5 text-white hover:bg-white/3">Upload CSV</span>
          </label>
        </div>
      </section>

      {/* KPIs + tiny live feed */}
      <section className="relative z-10 mt-12 w-full max-w-4xl grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* KPI 1 */}
        <div className="glass p-5 rounded-xl flex flex-col items-start">
          <div className="text-xs text-gray-400">Fraud Probability</div>
          <div className="mt-2 text-3xl font-bold text-[var(--neon-pink)]">
            {stats ? `${stats.fraudPct}%` : "—"}
          </div>
          <div className="text-xs text-gray-400 mt-2">Based on recent transactions</div>
        </div>

        {/* KPI 2 */}
        <div className="glass p-5 rounded-xl flex flex-col items-start">
          <div className="text-xs text-gray-400">Active Alerts</div>
          <div className="mt-2 text-3xl font-bold text-[var(--neon-green)]">
            {stats ? stats.alerts : "—"}
          </div>
          <div className="text-xs text-gray-400 mt-2">High-risk events</div>
        </div>

        {/* Mini Feed */}
        <div className="glass p-4 rounded-xl">
          <div className="flex items-center justify-between">
            <div className="text-xs text-gray-400">Live Feed</div>
            <div className="text-xs text-gray-400">Latest</div>
          </div>

          <div className="mt-3 space-y-2">
            {feed.length === 0 && <div className="text-sm text-gray-400">No activity yet.</div>}
            {feed.map((t) => (
              <div key={t.id} className="flex items-center justify-between p-2 rounded hover:bg-white/3">
                <div>
                  <div className="text-sm font-medium">{t.merchant}</div>
                  <div className="text-xs text-gray-400">{t.location} • {new Date(t.timestamp).toLocaleTimeString()}</div>
                </div>
                <div className={`text-sm font-semibold ${t.status === "Fraud" ? "text-red-400" : "text-green-400"}`}>
                  {t.status}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom micro-status */}
      <footer className="relative z-10 mt-16 text-sm text-gray-500">
  FraudShield  2025 — Smarter, Faster, Transparent Fraud Detection
</footer>
    </div>
  );
}