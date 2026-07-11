import type { Metadata } from "next";

import { AdminModulePage } from "@/components/admin/AdminModulePage";
import { adminModules } from "@/data/admin";

export const metadata: Metadata = { title: "Analytics" };

export default function AdminAnalyticsPage() {
  return (
    <AdminModulePage
      module={adminModules.find(
        (module) => module.href === "/admin/analytics",
      )!}
    />
  );
}
