"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, Search, ShoppingBag } from "lucide-react";

type ShopRow = {
  id: string;
  name: string;
  location: string;
  ownerId: string | null;
  owner: { name: string; email: string } | null;
  createdAt: string | null;
};

export default function AdminShopsPage() {
  const [shops, setShops] = useState<ShopRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [qInput, setQInput] = useState("");
  const [q, setQ] = useState("");
  const [totalPages, setTotalPages] = useState(1);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", "20");
      if (q) params.set("q", q);
      const res = await fetch(`/api/shops?${params}`, { credentials: "include" });
      if (!res.ok) throw new Error("fail");
      const data = (await res.json()) as {
        shops: ShopRow[];
        totalPages?: number;
      };
      setShops(data.shops);
      setTotalPages(data.totalPages ?? 1);
    } catch {
      setError("Could not load shops.");
    } finally {
      setLoading(false);
    }
  }, [page, q]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="space-y-6 fade-in">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold flex items-center gap-2">
            <ShoppingBag className="h-7 w-7 text-[var(--primary)]" /> Shops
          </h1>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">
            Vendor storefronts from the shared database.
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
              placeholder="Search name or location"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--input-bg)] pl-9 pr-3 py-2 text-sm"
            />
          </div>
          <button type="submit" className="rounded-xl btn-primary px-4 py-2 text-sm font-semibold">
            Search
          </button>
        </form>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {loading && shops.length === 0 ? (
        <div className="flex justify-center py-24">
          <Loader2 className="h-8 w-8 animate-spin text-[var(--primary)]" />
        </div>
      ) : (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--glass-bg)]">
                  <th className="px-4 py-3 font-semibold">Shop</th>
                  <th className="px-4 py-3 font-semibold">Location</th>
                  <th className="px-4 py-3 font-semibold">Owner</th>
                  <th className="px-4 py-3 font-semibold">Created</th>
                </tr>
              </thead>
              <tbody>
                {shops.map((s) => (
                  <tr
                    key={s.id}
                    className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--glass-bg)]/50"
                  >
                    <td className="px-4 py-3 font-medium">{s.name}</td>
                    <td className="px-4 py-3 text-[var(--muted-foreground)]">{s.location}</td>
                    <td className="px-4 py-3 text-xs">
                      {s.owner ? (
                        <>
                          <span className="font-medium">{s.owner.name}</span>
                          <br />
                          <span className="text-[var(--muted-foreground)] break-all">
                            {s.owner.email}
                          </span>
                        </>
                      ) : (
                        <span className="text-[var(--muted-foreground)]">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs tabular-nums text-[var(--muted-foreground)]">
                      {s.createdAt ? new Date(s.createdAt).toLocaleDateString() : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex justify-between text-sm">
          <span className="text-[var(--muted-foreground)]">Page {page}</span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-xl border px-4 py-2 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-xl border px-4 py-2 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
