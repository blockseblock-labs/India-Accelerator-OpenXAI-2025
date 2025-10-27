"use client";
import { useEffect, useState } from "react";
import { LineChart, Line, Tooltip, ResponsiveContainer } from "recharts";

type Point = { bucket: string; fraud: number; normal: number };

export default function MiniSparkline() {
  const [data, setData] = useState<Point[]>([]);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const res = await fetch("/api/analytics", { cache: "no-store" });
        const d = await res.json();
        if (mounted) setData(d.slice(-12)); // latest 12
      } catch (e) {}
    }
    load();
    const t = setInterval(load, 3000);
    return () => {
      mounted = false;
      clearInterval(t);
    };
  }, []);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data}>
        <Tooltip />
        <Line type="monotone" dataKey="fraud" stroke="#ff00ff" strokeWidth={2} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}