import Link from "next/link";
import type { ReactNode } from "react";

import { LineIcon } from "@/components/marketing/LineIcon";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { adminNavigation, adminProfile } from "@/data/admin";

type AdminShellProps = {
  children: ReactNode;
};

export function AdminShell({ children }: AdminShellProps) {
  return (
    <div className="bg-slate-950 text-white">
      <div className="mx-auto grid min-h-[calc(100svh-4.5rem)] max-w-[120rem] xl:grid-cols-[19rem_1fr]">
        <aside className="border-b border-white/10 bg-slate-950/95 p-5 backdrop-blur-xl xl:sticky xl:top-18 xl:h-[calc(100svh-4.5rem)] xl:overflow-y-auto xl:border-b-0 xl:border-r">
          <div className="rounded-3xl border border-cyan-300/15 bg-white/[0.04] p-4">
            <div className="flex items-center gap-3">
              <Avatar
                className="border-cyan-300/30 bg-navy-900 text-cyan-200"
                label={adminProfile.name}
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-bold">
                  {adminProfile.workspace}
                </p>
                <p className="truncate text-xs text-slate-400">
                  {adminProfile.role}
                </p>
              </div>
            </div>
            <Badge className="mt-4 border-cyan-300/20 bg-cyan-300/10 text-cyan-100">
              Admin · RBAC
            </Badge>
          </div>

          <nav aria-label="Painel administrativo" className="mt-5">
            <ul className="grid gap-1">
              {adminNavigation.map((item) => (
                <li key={item.href}>
                  <Link
                    className="group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-300 transition hover:-translate-y-0.5 hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
                    href={item.href}
                  >
                    <LineIcon
                      className="size-4 shrink-0 text-cyan-300/80 transition group-hover:text-cyan-200"
                      name={item.icon}
                    />
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        <section className="relative overflow-hidden bg-slate-50 text-content-primary">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-80 bg-[radial-gradient(circle_at_25%_0%,rgba(37,99,235,0.18),transparent_35%),radial-gradient(circle_at_90%_10%,rgba(6,182,212,0.16),transparent_30%)]"
          />
          <main className="relative px-5 py-8 sm:px-6 lg:px-8 lg:py-10">
            {children}
          </main>
        </section>
      </div>
    </div>
  );
}
