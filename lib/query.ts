export function escapeRegex(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function parsePagination(req: Request, defaults = { limit: 20 }) {
  const url = new URL(req.url);
  const page = Math.max(1, parseInt(url.searchParams.get("page") || "1", 10));
  const limit = Math.min(
    100,
    Math.max(1, parseInt(url.searchParams.get("limit") || String(defaults.limit), 10)),
  );
  const q = url.searchParams.get("q")?.trim() || "";
  return { page, limit, q, skip: (page - 1) * limit };
}
