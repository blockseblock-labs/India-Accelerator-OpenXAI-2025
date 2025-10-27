"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

function NavLink({ href, label }: { href: string; label: string }) {
  const pathname = usePathname();
  const active = pathname === href;
  return (
    <Link
      href={href}
      className={`px-3 py-1 rounded-md transition-colors ${
        active
          ? "text-black bg-[var(--neon-blue)]"
          : "link"
      }`}
    >
      {label}
    </Link>
  );
}

export default function Navbar() {
  return (
    <nav className="flex items-center justify-between px-6 py-3 border-b border-[var(--neon-blue)] shadow-[0_0_10px_var(--neon-blue)]">
      <h1 className="text-2xl font-bold text-[var(--neon-pink)]">⚡ FraudShield</h1>
      <div className="flex gap-2">
        <NavLink href="/" label="Home" />
        <NavLink href="/dashboard" label="Dashboard" />
        <NavLink href="/transactions" label="Transactions" />
        <NavLink href="/analytics" label="Analytics" />
      </div>
    </nav>
  );
}