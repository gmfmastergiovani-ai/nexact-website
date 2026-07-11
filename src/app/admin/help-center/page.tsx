import type { Metadata } from "next";

import { AdminModulePage } from "@/components/admin/AdminModulePage";
import { adminModules } from "@/data/admin";

export const metadata: Metadata = { title: "Help Center" };

export default function AdminHelpCenterPage() {
  return (
    <AdminModulePage
      module={adminModules.find(
        (module) => module.href === "/admin/help-center",
      )!}
    />
  );
}
