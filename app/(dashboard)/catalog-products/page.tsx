"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, Package, Search } from "lucide-react";
import { formatInr } from "@/lib/currency";

type Row = {
  id: string;
  name: string;
  price: number;
  stock: number;
  category: string;
  shop: { name: string; location: string } | null;
};

export default function AdminCatalogProductsPage() {
  const [products, setProducts] = useState<Row[]>([]);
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
      params.set("limit", "25");
      if (q) params.set("q", q);
      const res = await fetch(`/api/products?${params}`, { credentials: "include" });
      if (!res.ok) throw new Error("fail");
      const data = (await res.json()) as { products: Row[]; totalPages?: number };
      setProducts(data.products);
      setTotalPages(data.totalPages ?? 1);
    } catch {
      setError("Could not load products.");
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
            <Package className="h-7 w-7 text-[var(--primary)]" /> Products
          </h1>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">
            Marketplace SKUs (INR) across all shops.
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
              placeholder="Search name, category"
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

      {loading && products.length === 0 ? (
        <div className="flex justify-center py-24">
          <Loader2 className="h-8 w-8 animate-spin text-[var(--primary)]" />
        </div>
      ) : (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--glass-bg)]">
                  <th className="px-4 py-3 font-semibold">Product</th>
                  <th className="px-4 py-3 font-semibold">Shop</th>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold">Price</th>
                  <th className="px-4 py-3 font-semibold">Stock</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr
                    key={p.id}
                    className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--glass-bg)]/50"
                  >
                    <td className="px-4 py-3 font-medium max-w-[220px]">{p.name}</td>
                    <td className="px-4 py-3 text-xs text-[var(--muted-foreground)]">
                      {p.shop ? (
                        <>
                          {p.shop.name}
                          <br />
                          {p.shop.location}
                        </>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-4 py-3">{p.category}</td>
                    <td className="px-4 py-3 font-semibold tabular-nums">
                      {formatInr(p.price)}
                    </td>
                    <td className="px-4 py-3 tabular-nums">{p.stock}</td>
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
