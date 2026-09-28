"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import type { NavigationItem } from "@/data/navigation";

type MobileMenuProps = { items: readonly NavigationItem[] };

export function MobileMenu({ items }: MobileMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  return (
    <div className="relative lg:hidden">
      <button
        aria-controls="mobile-navigation"
        aria-expanded={isOpen}
        aria-label={isOpen ? "Fechar menu" : "Abrir menu"}
        className="grid size-11 place-items-center rounded-full border border-white/15 text-white transition duration-250 hover:-translate-y-0.5 hover:border-white/30 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 active:translate-y-0"
        onClick={() => setIsOpen((open) => !open)}
        type="button"
      >
        <span aria-hidden="true" className="relative block h-4 w-5">
          <span
            className={`absolute left-0 top-0 h-0.5 w-5 bg-current transition duration-250 ${isOpen ? "translate-y-[7px] rotate-45" : ""}`}
          />
          <span
            className={`absolute left-0 top-[7px] h-0.5 w-5 bg-current transition duration-250 ${isOpen ? "opacity-0" : ""}`}
          />
          <span
            className={`absolute bottom-0 left-0 h-0.5 w-5 bg-current transition duration-250 ${isOpen ? "-translate-y-[7px] -rotate-45" : ""}`}
          />
        </span>
      </button>

      {isOpen ? (
        <nav
          aria-label="Navegação móvel"
          className="absolute right-0 top-14 z-50 w-[min(22rem,calc(100vw-2rem))] rounded-2xl border border-white/10 bg-navy-900/95 p-2 shadow-brand backdrop-blur-xl"
          id="mobile-navigation"
        >
          <div className="border-b border-white/10 px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-300">
              Navegação NEXACT
            </p>
            <p className="mt-1 text-sm text-slate-300">
              Explore produtos, soluções e canais oficiais.
            </p>
          </div>
          <ul className="pt-2">
            {items.map((item) => (
              <li key={item.href}>
                <Link
                  aria-current={pathname === item.href ? "page" : undefined}
                  className={`flex min-h-11 items-center justify-between rounded-xl px-4 text-sm font-medium transition duration-250 hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 ${pathname === item.href ? "bg-white/10 text-white" : "text-slate-200"}`}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                >
                  {item.label}
                  <span aria-hidden="true" className="text-slate-500">
                    →
                  </span>
                </Link>
              </li>
            ))}
            <li className="mt-2 border-t border-white/10 pt-2">
              <Link
                className="flex min-h-11 items-center justify-center rounded-xl bg-gradient-to-b from-brand-500 to-brand-700 px-4 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:from-brand-400 hover:to-brand-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 active:translate-y-0"
                href="/downloads/nexactcad"
                onClick={() => setIsOpen(false)}
              >
                Baixar NexactCAD
              </Link>
            </li>
          </ul>
        </nav>
      ) : null}
    </div>
  );
}
