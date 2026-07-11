import type { Metadata } from "next";

import { AdminModulePage } from "@/components/admin/AdminModulePage";
import { adminModules } from "@/data/admin";

export const metadata: Metadata = { title: "Usuários" };

export default function AdminUsersPage() {
  return (
    <AdminModulePage
      module={adminModules.find((module) => module.href === "/admin/users")!}
    />
  );
}
