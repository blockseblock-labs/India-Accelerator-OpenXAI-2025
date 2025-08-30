import { NextResponse } from "next/server";
import { last } from "@/lib/db";

export async function GET() {
  const recent = last(50);
  const frauds = recent.filter(t => t.status === "Fraud").length;
  const total = recent.length || 1;
  const fraudPct = Math.round((frauds / total) * 100);
  const alerts = frauds;

  return NextResponse.json({ fraudPct, alerts, sample: recent.length });
}