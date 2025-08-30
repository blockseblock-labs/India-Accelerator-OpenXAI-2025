// components/StatCard.tsx
"use client";
import React from "react";

export default function StatCard({
  title,
  value,
  subtitle,
  accent = "pink",
}: {
  title: string;
  value: React.ReactNode;
  subtitle?: string;
  accent?: "pink" | "green" | "blue";
}) {
  const accentColor =
    accent === "pink" ? "text-[var(--neon-pink)]" : accent === "green" ? "text-[var(--neon-green)]" : "text-[var(--neon-blue)]";
  return (
    <div className="glass p-4 flex flex-col">
      <div className="flex items-center justify-between">
        <div className="text-xs opacity-80">{title}</div>
        <div className={`${accentColor} font-semibold`}>•</div>
      </div>
      <div className="mt-2 text-2xl font-bold">{value}</div>
      {subtitle && <div className="text-xs opacity-70 mt-1">{subtitle}</div>}
    </div>
  );
}