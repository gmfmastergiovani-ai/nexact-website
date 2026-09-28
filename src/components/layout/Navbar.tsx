"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import type { NavigationItem } from "@/data/navigation";

type NavbarProps = { items: readonly NavigationItem[] };

export function Navbar({ items }: NavbarProps) {
  const pathname = usePathname();

  return (
    <nav aria-label="Navegação principal" className="hidden lg:block">
      <ul className="flex items-center gap-0.5">
        {items.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          return (
            <li key={item.href}>
              <Link
                aria-current={active ? "page" : undefined}
                className={`group relative inline-flex min-h-11 items-center rounded-full px-3.5 text-sm font-medium transition duration-250 hover:-translate-y-0.5 active:translate-y-0 ${active ? "bg-white/10 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]" : "text-slate-300 hover:bg-white/5 hover:text-white"}`}
                href={item.href}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-3 -bottom-px h-px origin-center bg-cyan-300 transition duration-300 ${active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"}`}
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
