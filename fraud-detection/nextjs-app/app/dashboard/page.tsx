"use client";

import { useEffect, useState } from "react";
import FraudTrendChart from "@/components/FraudTrendChart";
import MerchantRiskChart from "@/components/MerchantRiskChart";
import AlertsPanel from "@/components/AlertsPanel";

export default function DashboardPage() {
  const [timeframe, setTimeframe] = useState<"1h" | "6h" | "24h">("24h");

  // timeframe is UI-only in this minimal version; FraudTrendChart can accept it later
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-extrabold text-[var(--neon-green)]">Operator Dashboard</h1>
        <div className="flex items-center gap-2">
          <div className="text-sm opacity-80">Timeframe:</div>
          <select
            value={timeframe}
            onChange={(e) => setTimeframe(e.target.value as any)}
            className="bg-black/20 border border-white/5 px-3 py-1 rounded"
          >
            <option value="1h">Last 1 hour</option>
            <option value="6h">Last 6 hours</option>
            <option value="24h">Last 24 hours</option>
          </select>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass p-6">
          <h3 className="font-semibold text-[var(--neon-pink)] mb-3">Fraud Trend</h3>
          <div className="h-[360px]">
            <FraudTrendChart timeframe={timeframe} />
          </div>

          <div className="mt-6">
            <h3 className="font-semibold text-[var(--neon-blue)] mb-3">Merchant Risk (detailed)</h3>
            <div className="h-[260px]">
              <MerchantRiskChart />
            </div>
          </div>
        </div>

        <div className="glass p-6">
          <h3 className="font-semibold text-[var(--neon-green)]">Live Alerts</h3>
          <div className="mt-3">
            <AlertsPanel />
          </div>
        </div>
      </div>

    </div>
  );
}