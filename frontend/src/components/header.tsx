"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export function Header() {
  const pathname = usePathname();

  return (
    <header className="flex items-center justify-between px-8 h-[52px] border-b border-border bg-card">
      <div className="flex items-center gap-6">
        <span className="text-[13px] font-semibold tracking-tight">Salesbrick</span>
        <nav className="flex items-center gap-1">
          <Link
            href="/"
            className={cn(
              "text-[13px] px-2.5 py-1 rounded transition-colors",
              pathname === "/"
                ? "text-foreground bg-muted font-medium"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            New Order
          </Link>
          <Link
            href="/orders"
            className={cn(
              "text-[13px] px-2.5 py-1 rounded transition-colors",
              pathname === "/orders"
                ? "text-foreground bg-muted font-medium"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Orders
          </Link>
        </nav>
      </div>
    </header>
  );
}
