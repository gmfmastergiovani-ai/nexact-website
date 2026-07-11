import Link from "next/link";

import { cn } from "@/lib/cn";

export type BreadcrumbItem = {
  href?: string;
  label: string;
};

type BreadcrumbProps = {
  className?: string;
  items: readonly BreadcrumbItem[];
  inverse?: boolean;
};

export function Breadcrumb({
  className,
  inverse = false,
  items,
}: BreadcrumbProps) {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex flex-wrap items-center gap-2 text-sm">
        <li>
          <Link
            className={cn(
              "rounded-xs transition hover:text-brand-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-400",
              inverse
                ? "text-slate-400 hover:text-white"
                : "text-content-muted",
            )}
            href="/"
          >
            Home
          </Link>
        </li>
        {items.map((item, index) => {
          const isCurrent = index === items.length - 1;
          return (
            <li
              className="flex items-center gap-2"
              key={`${item.label}-${index}`}
            >
              <span
                aria-hidden="true"
                className={inverse ? "text-slate-600" : "text-slate-400"}
              >
                /
              </span>
              {item.href && !isCurrent ? (
                <Link
                  className={cn(
                    "rounded-xs transition hover:text-brand-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-400",
                    inverse
                      ? "text-slate-400 hover:text-white"
                      : "text-content-muted",
                  )}
                  href={item.href}
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current="page"
                  className={
                    inverse
                      ? "font-medium text-slate-200"
                      : "font-medium text-content-primary"
                  }
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
