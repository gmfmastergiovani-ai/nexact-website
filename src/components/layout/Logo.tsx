import Link from "next/link";
import Image from "next/image";

import { brandAssetIds, type LogoVariant } from "@/data/brand-assets";
import { resolveAssetPath } from "@/lib/assets";
import { cn } from "@/lib/cn";

type LogoProps = {
  className?: string;
  theme?: "dark" | "light" | "monochrome";
  variant?: LogoVariant;
};

const fallbackThemeStyles = {
  dark: "text-white hover:text-cyan-100",
  light: "text-content-primary hover:text-brand-700",
  monochrome: "text-current hover:opacity-80",
};

export function Logo({
  className,
  theme = "dark",
  variant = "horizontal",
}: LogoProps) {
  const themedVariant =
    theme === "dark"
      ? "dark"
      : theme === "light"
        ? "light"
        : theme === "monochrome"
          ? "monochrome"
          : variant;
  const logoSrc = resolveAssetPath(brandAssetIds.logo[themedVariant]);

  return (
    <Link
      aria-label="NEXACT — Página inicial"
      className={cn(
        "inline-flex min-h-11 items-center gap-3 rounded-xs font-bold tracking-[0.14em] transition duration-250",
        fallbackThemeStyles[theme],
        className,
      )}
      href="/"
    >
      {logoSrc ? (
        <Image
          alt=""
          aria-hidden="true"
          className={cn(
            "h-8 w-auto",
            variant === "symbol" || variant === "primary"
              ? "max-w-8"
              : "max-w-36",
          )}
          height={36}
          priority
          src={logoSrc}
          style={{ width: "auto" }}
          width={132}
        />
      ) : (
        <>
          <span
            aria-hidden="true"
            className="relative grid size-8 place-items-center rounded-md border border-cyan-400/50 bg-brand-600/20 shadow-glow"
          >
            <span className="h-3 w-3 rotate-45 border-r-2 border-t-2 border-cyan-400" />
          </span>
          {variant === "symbol" ? (
            <span className="sr-only">NEXACT</span>
          ) : (
            <span>NEXACT</span>
          )}
        </>
      )}
    </Link>
  );
}
