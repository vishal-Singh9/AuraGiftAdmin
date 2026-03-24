"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";

type SystemInfo = {
  nodeEnv: string;
  siteUrl: string | null;
  mainAppUrl: string | null;
  mongodbConfigured: boolean;
  openaiOnMainApp: boolean;
  adminPanelConfigured: boolean;
  appFeatures: Record<string, boolean>;
};

function Flag({ ok, label }: { ok: boolean; label: string }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      {ok ? (
        <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
      ) : (
        <XCircle className="h-4 w-4 text-rose-500 shrink-0" />
      )}
      <span className={ok ? "text-[var(--foreground)]" : "text-[var(--muted-foreground)]"}>
        {label}
      </span>
    </div>
  );
}

export default function AdminSystemPage() {
  const [info, setInfo] = useState<SystemInfo | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/system", { credentials: "include" });
        if (!res.ok) throw new Error("Failed");
        const data = (await res.json()) as SystemInfo;
        if (!cancelled) setInfo(data);
      } catch {
        if (!cancelled) setError("Could not load system status.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!info && !error) {
    return (
      <div className="flex items-center justify-center py-24 gap-3 text-[var(--muted-foreground)]">
        <Loader2 className="h-6 w-6 animate-spin text-[var(--primary)]" />
        Loading…
      </div>
    );
  }

  if (error || !info) {
    return (
      <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400">
        {error}
      </div>
    );
  }

  const featureLabels: Record<string, string> = {
    aiGiftSuggestions: "AI gift suggestions (main app)",
    aiMessageGenerator: "AI message generator (main app)",
    aiChat: "Gift chat (main app)",
    imageGeneration: "Image generation (main app)",
    reminders: "Occasion reminders",
    wishlistAndFeedback: "Wishlist & feedback",
    userTiers: "Free / premium usage limits",
    contactFormPersistsToDb: "Contact form persistence",
  };

  return (
    <div className="space-y-8 fade-in max-w-3xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-display font-bold">System</h1>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">
          This admin app connects to the same MongoDB as AuraGift. OpenAI and public URLs typically
          live on the main app; set <code className="text-xs">OPENAI_API_KEY</code> here only if you
          want that flag for documentation.
        </p>
      </div>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 space-y-4">
        <h2 className="font-display font-semibold">Environment</h2>
        <div className="grid gap-2 sm:grid-cols-2">
          <Flag ok={info.mongodbConfigured} label="MongoDB URI configured (this app)" />
          <Flag ok={info.adminPanelConfigured} label="Admin credentials configured" />
          <Flag ok={Boolean(info.mainAppUrl)} label="NEXT_PUBLIC_MAIN_APP_URL set" />
          <Flag ok={Boolean(info.siteUrl)} label="NEXT_PUBLIC_SITE_URL set" />
          <Flag ok={info.openaiOnMainApp} label="OPENAI_API_KEY set (optional, on this process)" />
        </div>
        <p className="text-xs text-[var(--muted-foreground)]">
          Node: <code className="rounded bg-[var(--input-bg)] px-1">{info.nodeEnv}</code>
        </p>
      </div>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 space-y-3">
        <h2 className="font-display font-semibold">Product capabilities</h2>
        <ul className="space-y-2">
          {Object.entries(info.appFeatures).map(([key, ok]) => (
            <li key={key}>
              <Flag ok={Boolean(ok)} label={featureLabels[key] ?? key} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
