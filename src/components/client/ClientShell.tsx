import Link from "next/link";
import type { ReactNode } from "react";

import { LineIcon } from "@/components/marketing/LineIcon";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { SyncStatusIndicator } from "@/components/client/SyncStatusIndicator";
import { clientNavigation, clientProfile } from "@/data/client-portal";

type ClientShellProps = {
  children: ReactNode;
};

export function ClientShell({ children }: ClientShellProps) {
  return (
    <div className="bg-slate-950 text-white">
      <div className="mx-auto grid min-h-[calc(100svh-4.5rem)] max-w-[112rem] lg:grid-cols-[18rem_1fr]">
        <aside className="border-b border-white/10 bg-white/[0.035] p-5 backdrop-blur-xl lg:sticky lg:top-18 lg:h-[calc(100svh-4.5rem)] lg:border-b-0 lg:border-r">
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3">
            <Avatar
              className="border-cyan-300/30 bg-navy-900 text-cyan-200"
              label={clientProfile.name}
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">
                {clientProfile.name}
              </p>
              <p className="truncate text-xs text-slate-400">
                {clientProfile.role}
              </p>
            </div>
          </div>
          <nav aria-label="Área do Cliente" className="mt-5">
            <ul className="grid gap-1.5">
              {clientNavigation.map((item) => (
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
          <div className="mt-6 rounded-2xl border border-cyan-300/15 bg-cyan-300/[0.04] p-4">
            <Badge className="border-cyan-300/20 bg-cyan-300/10 text-cyan-200">
              Mock Auth
            </Badge>
            <p className="mt-3 text-sm text-slate-300">
              Login, sessão e permissões estão preparados para integração
              futura.
            </p>
          </div>
          <SyncStatusIndicator />
        </aside>
        <section className="relative overflow-hidden bg-slate-50 text-content-primary">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-72 bg-[radial-gradient(circle_at_30%_0%,rgba(37,99,235,0.16),transparent_35%),radial-gradient(circle_at_85%_10%,rgba(6,182,212,0.16),transparent_32%)]"
          />
          <div className="relative px-5 py-8 sm:px-6 lg:px-8 lg:py-10">
            {children}
          </div>
        </section>
      </div>
    </div>
  );
}
