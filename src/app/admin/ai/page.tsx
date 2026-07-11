import type { Metadata } from "next";

import { AdminAIPanel } from "@/components/admin/AdminAIPanel";
import { AdminModulePage } from "@/components/admin/AdminModulePage";
import { adminModules } from "@/data/admin";

export const metadata: Metadata = { title: "IA" };

export default function AdminAIPage() {
  return (
    <>
      <AdminModulePage
        module={adminModules.find((module) => module.href === "/admin/ai")!}
      />
      <div className="mt-8">
        <AdminAIPanel />
      </div>
    </>
  );
}
