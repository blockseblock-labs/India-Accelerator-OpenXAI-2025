"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ColumnDef,
  getCoreRowModel,
  useReactTable,
  flexRender,
} from "@tanstack/react-table";

type Transaction = {
  id: string;
  amount: number;
  merchant: string;
  location: string;
  status: "Fraud" | "Normal";
  reason?: string;
  timestamp: number;
};

export default function TransactionsTable() {
  const [data, setData] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);

  const columns = useMemo<ColumnDef<Transaction>[]>(
    () => [
      { accessorKey: "id", header: "ID" },
      { accessorKey: "amount", header: "Amount ($)" },
      { accessorKey: "merchant", header: "Merchant" },
      { accessorKey: "location", header: "Location" },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ getValue }) => {
          const v = getValue<string>();
          return (
            <span className={v === "Fraud" ? "text-red-400 font-semibold" : "text-green-400"}>
              {v}
            </span>
          );
        },
      },
      { accessorKey: "reason", header: "Reason" },
    ],
    []
  );

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  async function refresh() {
    setLoading(true);
    const res = await fetch("/api/transactions", { cache: "no-store" });
    const json = await res.json();
    setData(json);
    setLoading(false);
  }

  async function generateOne() {
    setLoading(true);
    await fetch("/api/transactions/generate", { method: "POST" });
    await refresh();
  }

  useEffect(() => {
    refresh();
    const t = setInterval(refresh, 3000); // light polling
    return () => clearInterval(t);
  }, []);

  return (
    <div className="glass p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-[var(--neon-blue)]">Transactions</h2>
        <div className="flex gap-2">
          <button
            onClick={refresh}
            className="px-3 py-1 rounded-md border border-[var(--neon-blue)] hover:bg-[var(--neon-blue)] hover:text-black transition"
          >
            {loading ? "Refreshing…" : "Refresh"}
          </button>
          <button
            onClick={generateOne}
            className="px-3 py-1 rounded-md border border-[var(--neon-pink)] hover:bg-[var(--neon-pink)] hover:text-black transition"
          >
            + Simulate Txn
          </button>
        </div>
      </div>

      <table className="w-full text-left">
        <thead>
          {table.getHeaderGroups().map((hg) => (
            <tr key={hg.id}>
              {hg.headers.map((header) => (
                <th key={header.id} className="px-3 py-2 border-b border-gray-700">
                  {flexRender(header.column.columnDef.header, header.getContext())}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr key={row.id} className="hover:bg-white/5">
              {row.getVisibleCells().map((cell) => (
                <td key={cell.id} className="px-3 py-2">
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
          {data.length === 0 && (
            <tr>
              <td className="px-3 py-6 opacity-70" colSpan={6}>
                No transactions yet. Click “+ Simulate Txn”.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}