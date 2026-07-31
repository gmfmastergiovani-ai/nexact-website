import Link from "next/link";

import { cn } from "@/lib/cn";

const items = [
  { href: "/desenvolvedores", label: "Visão geral" },
  { href: "/desenvolvedores/api", label: "APIs" },
  { href: "/desenvolvedores/sdk", label: "SDK NEXACT" },
  { href: "/desenvolvedores/guias", label: "Guias" },
  { href: "/desenvolvedores/arquitetura", label: "Arquitetura" },
] as const;

type DeveloperNavProps = {
  active: (typeof items)[number]["href"];
};

export function DeveloperNav({ active }: DeveloperNavProps) {
  return (
    <nav
      aria-label="Navegação do Portal do Desenvolvedor"
      className="flex flex-wrap gap-2"
    >
      {items.map((item) => (
        <Link
          className={cn(
            "rounded-full border px-4 py-2 text-sm font-bold transition",
            active === item.href
              ? "border-brand-200 bg-brand-50 text-brand-700"
              : "border-slate-200 bg-white text-content-secondary hover:border-brand-200 hover:text-brand-700",
          )}
          href={item.href}
          key={item.href}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
