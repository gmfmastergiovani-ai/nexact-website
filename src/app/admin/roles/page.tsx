import type { Metadata } from "next";

import { AdminModulePage } from "@/components/admin/AdminModulePage";
import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import { adminModules, adminPermissions } from "@/data/admin";

export const metadata: Metadata = { title: "Perfis e Permissões" };

export default function AdminRolesPage() {
  return (
    <>
      <AdminModulePage
        module={adminModules.find((module) => module.href === "/admin/roles")!}
      />
      <Card className="mt-8 p-6">
        <Heading as="h2" size="sm">
          Manual de permissões
        </Heading>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {adminPermissions.map(([role, description]) => (
            <div
              className="rounded-2xl border border-slate-200 bg-white p-4"
              key={role}
            >
              <p className="font-bold text-content-primary">{role}</p>
              <p className="mt-2 text-sm text-content-secondary">
                {description}
              </p>
            </div>
          ))}
        </div>
      </Card>
    </>
  );
}
