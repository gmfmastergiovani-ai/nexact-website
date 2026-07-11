import Link from "next/link";

import { Container } from "@/components/ui/Container";
import { companyProfile, socialLinks } from "@/data/institutional";
import { footerNavigation } from "@/data/navigation";

import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-navy-950 text-slate-400">
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-0 h-px w-[min(48rem,80vw)] -translate-x-1/2 bg-gradient-to-r from-transparent via-cyan-300/50 to-transparent"
      />
      <div
        aria-hidden="true"
        className="absolute -right-24 top-10 size-80 rounded-full bg-brand-500/10 blur-3xl"
      />
      <Container className="relative py-14 lg:py-18">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.45fr_repeat(5,1fr)]">
          <div>
            <Logo />
            <p className="mt-5 max-w-xs text-sm leading-relaxed">
              {companyProfile.description}
            </p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-500">
              {companyProfile.positioning}
            </p>
            <ul className="mt-6 flex flex-wrap gap-2 text-xs">
              {socialLinks.map((social) => (
                <li key={social.label}>
                  <a
                    aria-label={`${social.label} da NEXACT (${social.status})`}
                    className="inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-1.5 transition hover:border-white/25 hover:bg-white/5 hover:text-white"
                    href={social.href}
                  >
                    {social.label}
                    <span className="text-slate-600">·</span>
                    <span>{social.status}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {footerNavigation.map((group) => (
            <div key={group.label}>
              <p className="text-sm font-semibold text-white">{group.label}</p>
              <ul className="mt-4 space-y-3 text-sm">
                {group.items.map((item) => (
                  <li key={item.href}>
                    {item.href.startsWith("mailto:") ? (
                      <a
                        className="transition hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300"
                        href={item.href}
                      >
                        {item.label}
                      </a>
                    ) : (
                      <Link
                        className="transition hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300"
                        href={item.href}
                      >
                        {item.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Container>

      <div className="border-t border-white/10">
        <Container className="flex flex-col gap-3 py-6 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} NEXACT. Todos os direitos reservados.
          </p>
          <div className="flex items-center gap-3">
            <span>{companyProfile.location}</span>
            <span aria-hidden="true">·</span>
            <span>{companyProfile.version}</span>
          </div>
        </Container>
      </div>
    </footer>
  );
}
