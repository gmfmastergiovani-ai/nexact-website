"use client";
import { bdDeployment } from "@/features/beyond-discovery/deployment";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
export function SiteChrome({
  header,
  footer,
  children,
}: {
  header: ReactNode;
  footer: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const independent =
    pathname === bdDeployment.basePath ||
    pathname.startsWith(bdDeployment.basePath + "/");
  if (independent) return children;
  return (
    <>
      <a className="skip-link" href="#conteudo-principal">
        Ir para o conteúdo principal
      </a>
      {header}
      <main id="conteudo-principal" className="flex-1">
        {children}
      </main>
      {footer}
    </>
  );
}
