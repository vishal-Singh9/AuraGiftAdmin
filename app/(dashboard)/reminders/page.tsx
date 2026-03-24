"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, Trash2 } from "lucide-react";

type ReminderRow = {
  id: string;
  userId: string;
  name: string;
  type: string;
  date: string;
  notified: boolean;
  createdAt: string | null;
};

export default function AdminRemindersPage() {
  const [reminders, setReminders] = useState<ReminderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/reminders", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to load");
      const data = (await res.json()) as { reminders: ReminderRow[] };
      setReminders(data.reminders);
    } catch {
      setError("Could not load reminders.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const remove = async (id: string) => {
    if (!confirm("Delete this reminder? This cannot be undone.")) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/reminders/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Delete failed");
      setReminders((prev) => prev.filter((r) => r.id !== id));
    } catch {
      setError("Delete failed.");
    } finally {
      setDeletingId(null);
    }
  };

  if (loading && reminders.length === 0) {
    return (
      <div className="flex items-center justify-center py-24 gap-3 text-[var(--muted-foreground)]">
        <Loader2 className="h-6 w-6 animate-spin text-[var(--primary)]" />
        Loading reminders…
      </div>
    );
  }

  return (
    <div className="space-y-6 fade-in">
      <div>
        <h1 className="text-2xl sm:text-3xl font-display font-bold">Reminders</h1>
        <p className="mt-1 text-sm text-[var(--muted-foreground)] max-w-2xl">
          Occasion reminders stored in MongoDB.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {reminders.map((r) => (
          <div
            key={r.id}
            className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 flex flex-col gap-3 shadow-sm"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-[var(--foreground)]">{r.name}</p>
                <p className="text-xs text-[var(--muted-foreground)] mt-0.5">{r.type}</p>
              </div>
              <span
                className={
                  r.notified
                    ? "text-[10px] uppercase tracking-wide px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                    : "text-[10px] uppercase tracking-wide px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-400"
                }
              >
                {r.notified ? "Notified" : "Pending"}
              </span>
            </div>
            <p className="text-sm tabular-nums text-[var(--muted-foreground)]">
              {new Date(r.date).toLocaleString()}
            </p>
            <p className="text-xs break-all text-[var(--muted-foreground)]">
              Owner: <span className="text-[var(--foreground)] font-medium">{r.userId}</span>
            </p>
            <div className="mt-auto pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => void remove(r.id)}
                disabled={deletingId === r.id}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/30 px-3 py-2 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-500/10 disabled:opacity-60"
              >
                {deletingId === r.id ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Trash2 className="h-3.5 w-3.5" />
                )}
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {!loading && reminders.length === 0 ? (
        <p className="text-sm text-[var(--muted-foreground)]">No reminders yet.</p>
      ) : null}
    </div>
  );
}
