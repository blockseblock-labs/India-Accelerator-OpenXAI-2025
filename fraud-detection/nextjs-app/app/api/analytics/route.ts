import { NextResponse } from "next/server";
import { allTxns } from "@/lib/db";

// Return last 24 time-buckets (minute-based) aggregated as fraud/normal counts
export async function GET() {
  const txns = allTxns();
  const now = Date.now();
  const bucketSizeMs = 60 * 1000; // 1 min
  const buckets = new Map<string, { fraud: number; normal: number }>();

  // Initialize 24 buckets
  for (let i = 23; i >= 0; i--) {
    const start = now - i * bucketSizeMs;
    const key = new Date(start).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    buckets.set(key, { fraud: 0, normal: 0 });
  }

  txns.forEach(t => {
    const idx = Math.floor((now - t.timestamp) / bucketSizeMs);
    const minutesAgo = Math.max(0, Math.min(23, idx));
    const ts = new Date(now - minutesAgo * bucketSizeMs).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    const slot = buckets.get(ts);
    if (!slot) return;
    if (t.status === "Fraud") slot.fraud += 1;
    else slot.normal += 1;
  });

  const data = Array.from(buckets.entries()).map(([bucket, v]) => ({ bucket, ...v }));
  return NextResponse.json(data);
}