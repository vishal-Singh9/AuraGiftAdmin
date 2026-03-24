"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useRouter, usePathname } from "next/navigation";

type AdminMe =
  | { authenticated: true; configured: true; email?: string }
  | { authenticated: false; configured: true }
  | { authenticated: false; configured: false; message?: string };

type Status = "loading" | "authed" | "guest" | "misconfigured";

interface AdminAuthContextType {
  status: Status;
  email: string | undefined;
  misconfiguredMessage: string | undefined;
  refresh: () => Promise<void>;
  logout: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

async function fetchMe(): Promise<AdminMe> {
  const res = await fetch("/api/auth/me", { credentials: "include" });
  const data = (await res.json()) as {
    authenticated?: boolean;
    configured?: boolean;
    email?: string;
    message?: string;
  };
  if (res.status === 503) {
    return {
      authenticated: false,
      configured: false,
      message: data.message ?? "Admin environment is not configured",
    };
  }
  if (data.configured === false) {
    return {
      authenticated: false,
      configured: false,
      message: data.message,
    };
  }
  if (data.authenticated) {
    return { authenticated: true, configured: true, email: data.email };
  }
  return { authenticated: false, configured: true };
}

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>("loading");
  const [email, setEmail] = useState<string | undefined>();
  const [misconfiguredMessage, setMisconfiguredMessage] = useState<string | undefined>();

  const refresh = useCallback(async () => {
    setStatus("loading");
    try {
      const me = await fetchMe();
      if ("configured" in me && me.configured === false) {
        setMisconfiguredMessage(me.message);
        setStatus("misconfigured");
        setEmail(undefined);
        return;
      }
      if ("authenticated" in me && me.authenticated) {
        setStatus("authed");
        setEmail(me.email);
        setMisconfiguredMessage(undefined);
        return;
      }
      setStatus("guest");
      setEmail(undefined);
      setMisconfiguredMessage(undefined);
    } catch {
      setStatus("guest");
      setEmail(undefined);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "include",
    });
    setStatus("guest");
    setEmail(undefined);
  }, []);

  return (
    <AdminAuthContext.Provider
      value={{ status, email, misconfiguredMessage, refresh, logout }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error("useAdminAuth must be used within AdminAuthProvider");
  }
  return ctx;
}

export function AdminRouteGuard({ children }: { children: ReactNode }) {
  const { status, misconfiguredMessage, refresh } = useAdminAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (status === "guest") {
      router.replace(`/login?next=${encodeURIComponent(pathname ?? "/")}`);
    }
  }, [status, router, pathname]);

  if (status === "misconfigured") {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[var(--background)]">
        <div className="max-w-md w-full rounded-2xl border border-[var(--border)] bg-[var(--card)] p-8 shadow-xl text-center space-y-3">
          <h1 className="text-xl font-display font-bold text-[var(--foreground)]">
            Admin is not configured
          </h1>
          <p className="text-sm text-[var(--muted-foreground)]">
            {misconfiguredMessage ??
              "Add ADMIN_EMAIL, ADMIN_PASSWORD, and ADMIN_SESSION_SECRET to your environment."}
          </p>
          <p className="text-xs text-[var(--muted-foreground)]">
            See <code className="rounded bg-[var(--input-bg)] px-1.5 py-0.5">.env.example</code> in
            giftadmin.
          </p>
          <button
            type="button"
            onClick={() => void refresh()}
            className="mt-4 w-full rounded-xl btn-primary py-3 text-sm font-semibold"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (status === "loading" || status === "guest") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--background)]">
        <div className="flex flex-col items-center gap-4">
          <div
            className="h-10 w-10 rounded-full border-2 border-[var(--primary)] border-t-transparent animate-spin"
            aria-hidden
          />
          <p className="text-sm text-[var(--muted-foreground)]">Checking session…</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
