import type { ReactNode } from "react";
import { AdminAuthProvider, AdminRouteGuard } from "@/context/AdminAuthContext";
import { AdminPanelLayout } from "@/components/AdminPanelLayout";

export default function DashboardGroupLayout({ children }: { children: ReactNode }) {
  return (
    <AdminAuthProvider>
      <AdminRouteGuard>
        <AdminPanelLayout>{children}</AdminPanelLayout>
      </AdminRouteGuard>
    </AdminAuthProvider>
  );
}
