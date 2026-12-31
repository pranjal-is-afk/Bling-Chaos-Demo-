import Link from "next/link";
import { BlingChaosLogo } from "@/components/BlingChaosLogo";
import { SITE_CONFIG } from "@/config/site";

export function Footer() {
  return (
    <footer className="border-t border-hairline px-4 py-10 sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
        <div className="space-y-2">
          <BlingChaosLogo className="h-7 w-auto text-ink" />
          <p className="text-[13px] text-ink-muted">
            WhatsApp orders on {SITE_CONFIG.whatsapp.display}
          </p>
        </div>

        <nav aria-label="Footer" className="flex flex-wrap items-center gap-6">
          {SITE_CONFIG.nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="focus-ring rounded-full text-[14px] text-ink-muted transition-colors duration-150 hover:text-deep-rose"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
