import type { Metadata } from "next";

import { AdminModulePage } from "@/components/admin/AdminModulePage";
import { adminModules } from "@/data/admin";

export const metadata: Metadata = { title: "Configurações" };

export default function AdminSettingsPage() {
  return (
    <AdminModulePage
      module={adminModules.find((module) => module.href === "/admin/settings")!}
    />
  );
}
