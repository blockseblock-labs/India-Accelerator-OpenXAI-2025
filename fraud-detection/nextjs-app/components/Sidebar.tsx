"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

function Item({ href, children }: React.PropsWithChildren<{ href: string }>) {
  const pathname = usePathname();
  const active = pathname === href;
  return (
    <Link
      href={href}
      className={`block px-3 py-2 rounded-md transition-colors ${
        active ? "bg-white/10 text-[var(--neon-green)]" : "hover:bg-white/5"
      }`}
    >
      {children}
    </Link>
  );
}

export default function Sidebar() {
  return (
    <aside className="w-60 h-screen p-6 glass fixed left-0 top-0 flex flex-col">
      <h2 className="text-xl font-semibold text-[var(--neon-green)] mb-6">Menu</h2>
      <nav className="space-y-2">
        <Item href="/">🏠 Home</Item>
        <Item href="/dashboard">📊 Dashboard</Item>
        <Item href="/transactions">💳 Transactions</Item>
        <Item href="/analytics">📈 Analytics</Item>
      </nav>
      <div className="mt-auto text-xs opacity-70">
        Built for OpenxAI Hackathon 🚀
      </div>
    </aside>
  );
}