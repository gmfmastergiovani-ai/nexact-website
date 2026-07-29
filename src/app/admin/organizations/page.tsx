import type { Metadata } from "next";

import { AdminModulePage } from "@/components/admin/AdminModulePage";
import { adminModules } from "@/data/admin";

export const metadata: Metadata = { title: "Organizações" };

export default function AdminOrganizationsPage() {
  return (
    <AdminModulePage
      module={adminModules.find(
        (module) => module.href === "/admin/organizations",
      )!}
    />
  );
}
