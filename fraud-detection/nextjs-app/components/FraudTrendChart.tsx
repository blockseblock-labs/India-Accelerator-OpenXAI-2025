// components/FraudTrendChart.tsx
"use client";
import { useEffect, useState } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from "recharts";

type Point = { bucket: string; fraud: number; normal: number };

export default function FraudTrendChart({ timeframe = "24h" }: { timeframe?: string }) {
  const [data, setData] = useState<Point[]>([]);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const res = await fetch("/api/analytics", { cache: "no-store" });
        const d: Point[] = await res.json();
        if (mounted) setData(d);
      } catch (e) {}
    }
    load();
    const t = setInterval(load, 5000);
    return () => { mounted = false; clearInterval(t); };
  }, [timeframe]);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#111" />
        <XAxis dataKey="bucket" stroke="#aaa" />
        <YAxis stroke="#aaa" />
        <Tooltip />
        <Line type="monotone" dataKey="fraud" stroke="#ff00ff" strokeWidth={2} />
        <Line type="monotone" dataKey="normal" stroke="#00f7ff" strokeWidth={2} />
      </LineChart>
    </ResponsiveContainer>
  );
}