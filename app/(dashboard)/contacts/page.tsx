"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, Mail } from "lucide-react";

type ContactRow = {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string | null;
};

export default function AdminContactsPage() {
  const [contacts, setContacts] = useState<ContactRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/contacts", { credentials: "include" });
      if (!res.ok) throw new Error("Failed");
      const data = (await res.json()) as { contacts: ContactRow[] };
      setContacts(data.contacts);
    } catch {
      setError("Could not load contact messages.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading && contacts.length === 0) {
    return (
      <div className="flex items-center justify-center py-24 gap-3 text-[var(--muted-foreground)]">
        <Loader2 className="h-6 w-6 animate-spin text-[var(--primary)]" />
        Loading inbox…
      </div>
    );
  }

  return (
    <div className="space-y-6 fade-in">
      <div>
        <h1 className="text-2xl sm:text-3xl font-display font-bold">Contact inbox</h1>
        <p className="mt-1 text-sm text-[var(--muted-foreground)] max-w-2xl">
          Messages submitted from the main app&apos;s contact page (same database).
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      <div className="space-y-3">
        {contacts.map((c) => {
          const expanded = openId === c.id;
          return (
            <div
              key={c.id}
              className="rounded-2xl border border-[var(--border)] bg-[var(--card)] overflow-hidden shadow-sm"
            >
              <button
                type="button"
                className="w-full flex items-start gap-3 p-4 text-left hover:bg-[var(--glass-bg)]/50 transition"
                onClick={() => setOpenId(expanded ? null : c.id)}
              >
                <div className="rounded-xl bg-[var(--primary)]/10 p-2 text-[var(--primary)] mt-0.5">
                  <Mail className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold">{c.name}</span>
                    <span className="text-xs text-[var(--muted-foreground)] break-all">
                      {c.email}
                    </span>
                  </div>
                  {c.createdAt ? (
                    <p className="text-[11px] text-[var(--muted-foreground)] mt-1 tabular-nums">
                      {new Date(c.createdAt).toLocaleString()}
                    </p>
                  ) : null}
                  {!expanded ? (
                    <p className="text-sm text-[var(--muted-foreground)] mt-2 line-clamp-2">
                      {c.message}
                    </p>
                  ) : null}
                </div>
              </button>
              {expanded ? (
                <div className="px-4 pb-4 pt-0 sm:pl-[4.25rem]">
                  <p className="text-sm whitespace-pre-wrap rounded-xl bg-[var(--glass-bg)] border border-[var(--border)] p-4">
                    {c.message}
                  </p>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      {!loading && contacts.length === 0 ? (
        <p className="text-sm text-[var(--muted-foreground)]">No contact messages yet.</p>
      ) : null}
    </div>
  );
}
