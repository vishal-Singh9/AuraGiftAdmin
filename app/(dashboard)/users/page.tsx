"use client";

import { useCallback, useEffect, useState } from "react";
import { Crown, Loader2, Save, Search } from "lucide-react";
import { cn } from "@/lib/utils";

type UserRow = {
  id: string;
  name: string;
  email: string;
  role?: string;
  isPremium: boolean;
  usageCount: number;
  usageLimit: number;
  wishlistCount: number;
  likedGifts: string[];
  dislikedGifts: string[];
  createdAt: string | null;
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [qInput, setQInput] = useState("");
  const [q, setQ] = useState("");
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [drafts, setDrafts] = useState<
    Record<string, { usageLimit: string; usageCount: string; isPremium: boolean }>
  >({});

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", "15");
      if (q) params.set("q", q);
      const res = await fetch(`/api/users?${params}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to load users");
      const data = (await res.json()) as {
        users: UserRow[];
        totalPages?: number;
        total?: number;
      };
      setUsers(data.users);
      setTotalPages(data.totalPages ?? 1);
      setTotal(data.total ?? data.users.length);
      const d: typeof drafts = {};
      for (const u of data.users) {
        d[u.id] = {
          usageLimit: String(u.usageLimit),
          usageCount: String(u.usageCount),
          isPremium: u.isPremium,
        };
      }
      setDrafts(d);
    } catch {
      setError("Could not load users.");
    } finally {
      setLoading(false);
    }
  }, [page, q]);

  useEffect(() => {
    void load();
  }, [load]);

  const saveUser = async (id: string) => {
    const d = drafts[id];
    if (!d) return;
    setSavingId(id);
    setError(null);
    try {
      const res = await fetch(`/api/users/${id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isPremium: d.isPremium,
          usageLimit: d.usageLimit,
          usageCount: d.usageCount,
        }),
      });
      if (!res.ok) throw new Error("Update failed");
      await load();
    } catch {
      setError("Save failed. Check values and try again.");
    } finally {
      setSavingId(null);
    }
  };

  if (loading && users.length === 0) {
    return (
      <div className="flex items-center justify-center py-24 gap-3 text-[var(--muted-foreground)]">
        <Loader2 className="h-6 w-6 animate-spin text-[var(--primary)]" />
        Loading users…
      </div>
    );
  }

  return (
    <div className="space-y-6 fade-in">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold">Users</h1>
          <p className="mt-1 text-sm text-[var(--muted-foreground)] max-w-2xl">
            App accounts in the shared MongoDB database ({total} total).
          </p>
        </div>
        <form
          className="flex gap-2 w-full sm:w-auto"
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            setQ(qInput.trim());
          }}
        >
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted-foreground)]" />
            <input
              value={qInput}
              onChange={(e) => setQInput(e.target.value)}
              placeholder="Search name or email"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--input-bg)] pl-9 pr-3 py-2 text-sm"
            />
          </div>
          <button type="submit" className="rounded-xl btn-primary px-4 py-2 text-sm font-semibold">
            Search
          </button>
        </form>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] overflow-hidden">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--glass-bg)]">
                <th className="px-4 py-3 font-semibold whitespace-nowrap">User</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">Role</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">Premium</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">Usage</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">Limit</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">Wishlist</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">Feedback</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const d = drafts[u.id];
                return (
                  <tr
                    key={u.id}
                    className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--glass-bg)]/50"
                  >
                    <td className="px-4 py-3 align-top min-w-[200px]">
                      <p className="font-medium text-[var(--foreground)]">{u.name}</p>
                      <p className="text-xs text-[var(--muted-foreground)] break-all">{u.email}</p>
                      {u.createdAt ? (
                        <p className="text-[10px] text-[var(--muted-foreground)] mt-1 tabular-nums">
                          Joined {new Date(u.createdAt).toLocaleDateString()}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 align-top">
                      <span className="text-xs font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">
                        {u.role ?? "customer"}
                      </span>
                    </td>
                    <td className="px-4 py-3 align-top">
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={d?.isPremium ?? false}
                          onChange={(e) =>
                            setDrafts((prev) => ({
                              ...prev,
                              [u.id]: {
                                ...(prev[u.id] ?? {
                                  usageLimit: String(u.usageLimit),
                                  usageCount: String(u.usageCount),
                                  isPremium: u.isPremium,
                                }),
                                isPremium: e.target.checked,
                              },
                            }))
                          }
                          className="rounded border-[var(--border)]"
                        />
                        <span className="inline-flex items-center gap-1">
                          {d?.isPremium ? (
                            <>
                              <Crown className="h-3.5 w-3.5 text-amber-500" /> Premium
                            </>
                          ) : (
                            "Free"
                          )}
                        </span>
                      </label>
                    </td>
                    <td className="px-4 py-3 align-top w-28">
                      <input
                        type="number"
                        min={0}
                        value={d?.usageCount ?? ""}
                        onChange={(e) =>
                          setDrafts((prev) => ({
                            ...prev,
                            [u.id]: {
                              ...(prev[u.id] ?? {
                                usageLimit: String(u.usageLimit),
                                usageCount: String(u.usageCount),
                                isPremium: u.isPremium,
                              }),
                              usageCount: e.target.value,
                            },
                          }))
                        }
                        className="w-full rounded-lg glass-input px-2 py-1.5 text-sm tabular-nums"
                      />
                    </td>
                    <td className="px-4 py-3 align-top w-28">
                      <input
                        type="number"
                        min={0}
                        value={d?.usageLimit ?? ""}
                        onChange={(e) =>
                          setDrafts((prev) => ({
                            ...prev,
                            [u.id]: {
                              ...(prev[u.id] ?? {
                                usageLimit: String(u.usageLimit),
                                usageCount: String(u.usageCount),
                                isPremium: u.isPremium,
                              }),
                              usageLimit: e.target.value,
                            },
                          }))
                        }
                        className="w-full rounded-lg glass-input px-2 py-1.5 text-sm tabular-nums"
                      />
                    </td>
                    <td className="px-4 py-3 align-top tabular-nums">{u.wishlistCount}</td>
                    <td className="px-4 py-3 align-top text-xs text-[var(--muted-foreground)]">
                      <span className="text-emerald-600 dark:text-emerald-400">
                        +{u.likedGifts?.length ?? 0}
                      </span>
                      {" · "}
                      <span className="text-rose-600 dark:text-rose-400">
                        −{u.dislikedGifts?.length ?? 0}
                      </span>
                    </td>
                    <td className="px-4 py-3 align-top text-right">
                      <button
                        type="button"
                        onClick={() => void saveUser(u.id)}
                        disabled={savingId === u.id}
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold btn-primary",
                          savingId === u.id && "opacity-70",
                        )}
                      >
                        {savingId === u.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Save className="h-3.5 w-3.5" />
                        )}
                        Save
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
          <p className="text-[var(--muted-foreground)]">
            Page {page} of {totalPages}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-xl border border-[var(--border)] px-4 py-2 font-medium disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages || loading}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-xl border border-[var(--border)] px-4 py-2 font-medium disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
