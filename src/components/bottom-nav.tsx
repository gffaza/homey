"use client";

import { Bell, House, Menu, Plus, Receipt } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { useTransactionComposer } from "@/features/transactions/composer";
import { cn } from "@/lib/utils";

const items = [
  { href: "/", label: "Beranda", icon: House },
  { href: "/transaksi", label: "Transaksi", icon: Receipt },
  { href: "/reminder", label: "Reminder", icon: Bell },
  { href: "/lainnya", label: "Lainnya", icon: Menu },
] as const;

export function BottomNav() {
  const pathname = usePathname();
  const { openCreate } = useTransactionComposer();

  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed bottom-0 left-1/2 z-40 w-full max-w-[480px] -translate-x-1/2 border-t bg-background pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid h-16 grid-cols-5 items-end px-1">
        <NavItem item={items[0]} active={pathname === items[0].href} />
        <NavItem item={items[1]} active={pathname === items[1].href} />
        <div className="flex justify-center">
          <button
            type="button"
            aria-label="Tambah"
            onClick={openCreate}
            className={cn(
              "mb-3 flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md",
              "focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
            )}
          >
            <Plus className="size-6" aria-hidden />
          </button>
        </div>
        <NavItem item={items[2]} active={pathname === items[2].href} />
        <NavItem item={items[3]} active={pathname === items[3].href} />
      </div>
    </nav>
  );
}

function NavItem({
  item,
  active,
}: {
  item: (typeof items)[number];
  active: boolean;
}) {
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-lg px-1 text-[11px] font-medium",
        active ? "text-foreground" : "text-muted-foreground",
      )}
    >
      <Icon className="size-5" aria-hidden />
      {item.label}
    </Link>
  );
}
