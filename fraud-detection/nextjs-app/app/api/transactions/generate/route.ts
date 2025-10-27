import { NextResponse } from "next/server";
import { addTxn, Txn } from "@/lib/db";
import { checkFraud } from "@/lib/llama";

const merchants = ["Amazon", "Walmart", "Starbucks", "Luxury Cars", "CryptoX", "BestBuy"];
const locations = ["NY", "CA", "TX", "FL", "NJ", "WA"];

export async function POST() {
  const id = `TXN${Math.floor(Math.random() * 100000)}`;
  const amount = Math.floor(Math.random() * 8000); // 0–7999
  const merchant = merchants[Math.floor(Math.random() * merchants.length)];
  const location = locations[Math.floor(Math.random() * locations.length)];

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