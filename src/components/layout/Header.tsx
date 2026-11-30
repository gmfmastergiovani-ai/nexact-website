import { Container } from "@/components/ui/Container";
import { LinkButton } from "@/components/ui/LinkButton";
import { getMainNavigation } from "@/data/navigation";
import { isNexactToolsEnabled } from "@/server/config/feature-flags";

import { Logo } from "./Logo";
import { MobileMenu } from "./MobileMenu";
import { Navbar } from "./Navbar";

export function Header() {
  const navigation = getMainNavigation(isNexactToolsEnabled());

  return (
    <header className="supports-[backdrop-filter]:bg-navy-950/72 sticky top-0 z-40 border-b border-white/10 bg-navy-950/80 text-white shadow-[0_1px_0_rgba(255,255,255,0.04),0_20px_60px_-45px_rgba(6,182,212,0.65)] backdrop-blur-xl">
      <Container className="flex h-18 items-center justify-between">
        <Logo />
        <div className="flex items-center gap-3">
          <Navbar items={navigation} />
          <span
            aria-hidden="true"
            className="hidden h-6 w-px bg-white/10 lg:block"
          />
          <LinkButton
            className="hidden shadow-[0_12px_30px_rgba(37,99,235,0.22)] lg:inline-flex"
            href="/downloads/nexactcad"
            size="sm"
          >
            Baixar NexactCAD
          </LinkButton>
          <MobileMenu items={navigation} />
        </div>
      </Container>
    </header>
  );
}
