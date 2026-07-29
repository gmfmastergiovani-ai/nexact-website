import type { Metadata } from "next";

import { AdminModulePage } from "@/components/admin/AdminModulePage";
import { adminModules } from "@/data/admin";

export const metadata: Metadata = { title: "Dispositivos" };

export default function AdminDevicesPage() {
  return (
    <AdminModulePage
      module={adminModules.find((module) => module.href === "/admin/devices")!}
    />
  );
}
