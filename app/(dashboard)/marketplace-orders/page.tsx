"use client";

import { useCallback, useEffect, useState } from "react";
import { ClipboardList, Loader2, Save, Search } from "lucide-react";
import { formatInr } from "@/lib/currency";
import { cn } from "@/lib/utils";

type Row = {
  id: string;
  userId: string;
  customer: { name: string; email: string } | null;
  status: string;
  subtotal: number;
  provider?: string;
  itemCount: number;
  trackingNumber?: string;
  shippingCity?: string;
  createdAt: string | null;
};

const STATUSES = [
  "pending_payment",
  "paid",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
] as const;

export default function AdminMarketplaceOrdersPage() {
  const [orders, setOrders] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [qInput, setQInput] = useState("");
  const [q, setQ] = useState("");
  const [totalPages, setTotalPages] = useState(1);
  const [saving, setSaving] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<
    Record<string, { status: string; tracking: string }>
  >({});

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", "20");
      if (q) params.set("q", q);
      const res = await fetch(`/api/orders?${params}`, { credentials: "include" });
      if (!res.ok) throw new Error("fail");
      const data = (await res.json()) as { orders: Row[]; totalPages?: number };
      setOrders(data.orders);
      setTotalPages(data.totalPages ?? 1);
      const d: typeof drafts = {};
      for (const o of data.orders) {
        d[o.id] = {
          status: o.status,
          tracking: o.trackingNumber || "",
        };
      }
      setDrafts(d);
    } catch {
      setError("Could not load orders.");
    } finally {
      setLoading(false);
    }
  }, [page, q]);

  useEffect(() => {
    void load();
  }, [load]);

  const save = async (id: string) => {
    const d = drafts[id];
    if (!d) return;
    setSaving(id);
    setError(null);
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: d.status,
          trackingNumber: d.tracking || undefined,
        }),
      });
      if (!res.ok) throw new Error("save");
      await load();
    } catch {
      setError("Update failed.");
    } finally {
      setSaving(null);
    }
  };

  return (
    <div className="space-y-6 fade-in">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold flex items-center gap-2">
            <ClipboardList className="h-7 w-7 text-[var(--primary)]" /> Orders
          </h1>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">
            Checkout orders from the storefront (Stripe & Razorpay).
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
              placeholder="Customer name / email"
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

      {loading && orders.length === 0 ? (
        <div className="flex justify-center py-24">
          <Loader2 className="h-8 w-8 animate-spin text-[var(--primary)]" />
        </div>
      ) : (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] overflow-hidden">
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left text-sm min-w-[900px]">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--glass-bg)]">
                  <th className="px-4 py-3 font-semibold">Order</th>
                  <th className="px-4 py-3 font-semibold">Customer</th>
                  <th className="px-4 py-3 font-semibold">Total</th>
                  <th className="px-4 py-3 font-semibold">Items</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Tracking</th>
                  <th className="px-4 py-3 font-semibold text-right">Save</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => {
                  const d = drafts[o.id];
                  return (
                    <tr
                      key={o.id}
                      className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--glass-bg)]/50 align-top"
                    >
                      <td className="px-4 py-3">
                        <p className="font-mono text-[11px] text-[var(--muted-foreground)] break-all max-w-[140px]">
                          {o.id}
                        </p>
                        <p className="text-[10px] text-[var(--muted-foreground)] mt-1">
                          {o.provider} · {o.shippingCity ?? "—"}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {o.customer ? (
                          <>
                            <span className="font-medium">{o.customer.name}</span>
                            <br />
                            <span className="text-[var(--muted-foreground)] break-all">
                              {o.customer.email}
                            </span>
                          </>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="px-4 py-3 font-bold tabular-nums">
                        {formatInr(o.subtotal)}
                      </td>
                      <td className="px-4 py-3 tabular-nums">{o.itemCount}</td>
                      <td className="px-4 py-3 w-36">
                        <select
                          value={d?.status ?? o.status}
                          onChange={(e) =>
                            setDrafts((prev) => ({
                              ...prev,
                              [o.id]: {
                                ...(prev[o.id] ?? {
                                  status: o.status,
                                  tracking: o.trackingNumber || "",
                                }),
                                status: e.target.value,
                              },
                            }))
                          }
                          className="w-full rounded-lg border border-[var(--border)] bg-[var(--input-bg)] px-2 py-1.5 text-xs"
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s.replace(/_/g, " ")}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3 w-40">
                        <input
                          value={d?.tracking ?? ""}
                          onChange={(e) =>
                            setDrafts((prev) => ({
                              ...prev,
                              [o.id]: {
                                ...(prev[o.id] ?? {
                                  status: o.status,
                                  tracking: "",
                                }),
                                tracking: e.target.value,
                              },
                            }))
                          }
                          placeholder="Tracking #"
                          className="w-full rounded-lg border border-[var(--border)] bg-[var(--input-bg)] px-2 py-1.5 text-xs"
                        />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          disabled={saving === o.id}
                          onClick={() => void save(o.id)}
                          className={cn(
                            "inline-flex items-center gap-1 rounded-xl btn-primary px-3 py-2 text-xs font-semibold",
                            saving === o.id && "opacity-60",
                          )}
                        >
                          {saving === o.id ? (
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
