"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Gift,
  LayoutDashboard,
  LogOut,
  Menu,
  Bell,
  Users,
  Mail,
  Settings2,
  X,
  Store,
  ShoppingBag,
  Package,
  ClipboardList,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { AdminThemeToggle } from "./AdminThemeToggle";
import { useAdminAuth } from "@/context/AdminAuthContext";

const MAIN_APP =
  (typeof process !== "undefined" && process.env.NEXT_PUBLIC_MAIN_APP_URL?.replace(/\/$/, "")) ||
  "http://localhost:3000";

const nav = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/users", label: "Users", icon: Users },
  { href: "/vendors", label: "Vendors", icon: Store },
  { href: "/shops", label: "Shops", icon: ShoppingBag },
  { href: "/catalog-products", label: "Products", icon: Package },
  { href: "/marketplace-orders", label: "Orders", icon: ClipboardList },
  { href: "/reminders", label: "Reminders", icon: Bell },
  { href: "/contacts", label: "Contacts", icon: Mail },
  { href: "/system", label: "System", icon: Settings2 },
];

export function AdminPanelLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { email, logout } = useAdminAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    router.push("/login");
    router.refresh();
  };

  const NavLinks = ({ onNavigate }: { onNavigate?: () => void }) => (
    <nav className="flex flex-col gap-1 p-3">
      {nav.map(({ href, label, icon: Icon }) => {
        const active =
          pathname === href || (href !== "/" && pathname?.startsWith(href));
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
              active
                ? "bg-[var(--primary)]/15 text-[var(--primary)] border border-[var(--primary)]/30"
                : "text-[var(--muted-foreground)] hover:bg-[var(--glass-bg)] hover:text-[var(--foreground)]",
            )}
          >
            <Icon className="h-4 w-4 shrink-0 opacity-90" />
            {label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-[var(--background)] text-[var(--foreground)]">
      <aside className="hidden lg:flex lg:flex-col lg:w-64 border-r border-[var(--border)] bg-[var(--card)]/80 backdrop-blur-xl">
        <div className="flex items-center gap-2 px-5 py-5 border-b border-[var(--border)]">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--primary)] to-indigo-600 text-white shadow-lg">
            <Gift className="h-5 w-5" />
          </div>
          <div>
            <p className="font-display font-bold text-sm leading-tight">AuraGift</p>
            <p className="text-[11px] text-[var(--muted-foreground)] uppercase tracking-wider">
              Admin
            </p>
          </div>
        </div>
        <NavLinks />
        <div className="mt-auto p-4 border-t border-[var(--border)] text-xs text-[var(--muted-foreground)]">
          <a href={MAIN_APP} className="text-[var(--primary)] hover:underline">
            ← Back to site
          </a>
        </div>
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          aria-hidden
          onClick={() => setMobileOpen(false)}
        />
      )}

      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] bg-[var(--card)] border-r border-[var(--border)] transition-transform duration-200 lg:hidden",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex items-center justify-between px-4 py-4 border-b border-[var(--border)]">
          <span className="font-display font-semibold">Menu</span>
          <button
            type="button"
            className="rounded-lg p-2 hover:bg-[var(--glass-bg)]"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <NavLinks onNavigate={() => setMobileOpen(false)} />
      </div>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 px-4 py-3 border-b border-[var(--border)] bg-[var(--background)]/80 backdrop-blur-md">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              className="lg:hidden rounded-xl p-2 border border-[var(--glass-border)] bg-[var(--glass-bg)]"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <p className="text-xs text-[var(--muted-foreground)] truncate">Signed in</p>
              <p className="text-sm font-medium truncate">{email ?? "Administrator"}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <AdminThemeToggle />
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--glass-border)] bg-[var(--glass-bg)] px-3 py-2 text-sm font-medium hover:border-red-500/40 hover:text-red-500 transition"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Log out</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
