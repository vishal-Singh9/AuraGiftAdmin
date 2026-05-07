/** Reads Mongo URI from env (same pattern as storefront). */
export function getMongoUri(): string | undefined {
  const raw = process.env.MONGODB_URI;
  if (typeof raw !== "string") return undefined;
  let s = raw.trim();
  if (
    (s.startsWith('"') && s.endsWith('"')) ||
    (s.startsWith("'") && s.endsWith("'"))
  ) {
    s = s.slice(1, -1).trim();
  }
  return s.length > 0 ? s : undefined;
}

export function isMongoConfigured(): boolean {
  return Boolean(getMongoUri());
}
