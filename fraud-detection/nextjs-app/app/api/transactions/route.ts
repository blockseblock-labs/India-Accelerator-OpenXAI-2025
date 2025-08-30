import { NextResponse } from "next/server";
import { addTxn, allTxns, Txn } from "@/lib/db";
import { checkFraud } from "@/lib/llama";

export async function GET() {
  return NextResponse.json(allTxns());
}

export async function POST(req: Request) {
  const body = await req.json();
  const id = body.id || `TXN${Math.floor(Math.random() * 100000)}`;
  const amount = Number(body.amount) || Math.floor(Math.random() * 5000);
  const merchant = body.merchant || "Generic Store";
  const location = body.location || ["NY", "CA", "TX", "FL", "NJ"][Math.floor(Math.random() * 5)];

  const { status, reason } = await checkFraud({ id, amount, merchant, location });

  const txn: Txn = {
    id,
    amount,
    merchant,
    location,
    status: status as "Fraud" | "Normal",
    reason,
    timestamp: Date.now(),
  };

  addTxn(txn);
  return NextResponse.json(txn, { status: 201 });
}