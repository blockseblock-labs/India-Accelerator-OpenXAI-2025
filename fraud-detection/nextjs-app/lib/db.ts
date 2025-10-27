import fs from "fs";
import path from "path";

export type Txn = {
  id: string;
  amount: number;
  merchant: string;
  location: string;
  status: "Fraud" | "Normal";
  reason?: string;
  timestamp: number;
};

const DB_PATH = path.join(process.cwd(), "db.json");

function readDB(): Txn[] {
  try {
    const data = fs.readFileSync(DB_PATH, "utf8");
    return JSON.parse(data);
  } catch {
    return [];
  }
}

function writeDB(txns: Txn[]) {
  fs.writeFileSync(DB_PATH, JSON.stringify(txns, null, 2));
}

export function allTxns() {
  return readDB().slice().sort((a, b) => b.timestamp - a.timestamp);
}

export function addTxn(t: Txn) {
  const txns = readDB();
  txns.push(t);
  writeDB(txns);
}

export function last(n: number) {
  return allTxns().slice(0, n);
}