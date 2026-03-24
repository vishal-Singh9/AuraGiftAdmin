"use client";

import { useEffect, useState } from "react";
import { Bell, Crown, Mail, Sparkles, Users } from "lucide-react";
import Link from "next/link";

type Stats = {
  userCount: number;
  premiumCount: number;
  freeCount: number;
  reminderCount: number;
  contactCount: number;
  totalAiUsage: number;
};

function StatCard({
  title,
  value,
  hint,
  icon: Icon,
}: {
  title: string;
  value: string | number;
  hint?: string;
  icon: typeof Users;
}) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-sm hover:border-[var(--primary)]/30 transition">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-[var(--muted-foreground)]">
            {title}
          </p>
          <p className="mt-2 text-2xl sm:text-3xl font-display font-bold tabular-nums">{value}</p>
          {hint ? (
            <p className="mt-1 text-xs text-[var(--muted-foreground)]">{hint}</p>
          ) : null}
        </div>
        <div className="rounded-xl bg-[var(--primary)]/10 p-3 text-[var(--primary)]">
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/stats", { credentials: "include" });
        if (!res.ok) throw new Error("Failed to load");
        const data = (await res.json()) as Stats;
        if (!cancelled) setStats(data);
      } catch {
        if (!cancelled) setError("Could not load dashboard metrics.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-8 fade-in">
      <div>
        <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-[var(--muted-foreground)] text-sm sm:text-base max-w-2xl">
          Overview of AuraGift users, reminders, contact inbox, and aggregate AI usage (same MongoDB
          as the main app).
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Registered users"
          value={stats?.userCount ?? "—"}
          hint={stats ? `${stats.premiumCount} premium · ${stats.freeCount} free` : undefined}
          icon={Users}
        />
        <StatCard
          title="Reminders"
          value={stats?.reminderCount ?? "—"}
          hint="Birthdays & occasions"
          icon={Bell}
        />
        <StatCard
          title="Contact messages"
          value={stats?.contactCount ?? "—"}
          hint="From the public contact form"
          icon={Mail}
        />
        <StatCard
          title="AI generations (usage)"
          value={stats?.totalAiUsage ?? "—"}
          hint="Sum of user usage counters"
          icon={Sparkles}
        />
        <StatCard
          title="Premium members"
          value={stats?.premiumCount ?? "—"}
          hint="Upgraded accounts"
          icon={Crown}
        />
      </div>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6">
        <h2 className="text-lg font-display font-semibold">Quick actions</h2>
        <p className="text-sm text-[var(--muted-foreground)] mt-1 mb-4">
          Jump to common management tasks.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/users" className="rounded-xl btn-secondary px-4 py-2.5 text-sm font-medium">
            Manage users
          </Link>
          <Link
            href="/reminders"
            className="rounded-xl btn-secondary px-4 py-2.5 text-sm font-medium"
          >
            View reminders
          </Link>
          <Link
            href="/contacts"
            className="rounded-xl btn-secondary px-4 py-2.5 text-sm font-medium"
          >
            Open inbox
          </Link>
          <Link href="/system" className="rounded-xl btn-secondary px-4 py-2.5 text-sm font-medium">
            System status
          </Link>
        </div>
      </div>
    </div>
  );
}
