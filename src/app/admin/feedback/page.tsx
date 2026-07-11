import type { Metadata } from "next";

import { AdminModulePage } from "@/components/admin/AdminModulePage";
import { adminModules } from "@/data/admin";

export const metadata: Metadata = { title: "Feedback" };

export default function AdminFeedbackPage() {
  return (
    <AdminModulePage
      module={adminModules.find((module) => module.href === "/admin/feedback")!}
    />
  );
}
