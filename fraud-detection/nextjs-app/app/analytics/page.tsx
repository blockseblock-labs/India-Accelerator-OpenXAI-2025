"use client";

import MerchantRiskChart from "@/components/MerchantRiskChart";

export default function AnalyticsPage() {
  return (
    <div className="space-y-6 glass p-6">
      <h1 className="text-3xl font-extrabold text-[var(--neon-pink)]">Analytics</h1>

      <div>
        <h3 className="font-semibold text-[var(--neon-blue)] mb-3">Merchant Risk (Detailed)</h3>
        <div className="h-[400px]">
          <MerchantRiskChart />
        </div>
      </div>
    </div>
  );
}