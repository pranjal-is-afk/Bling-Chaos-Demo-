import { BlingChaosLogo } from "@/components/BlingChaosLogo";
import { TransitionLink } from "@/components/TransitionLink";
import { SITE_CONFIG } from "@/config/site";

export function Footer() {
  return (
    <footer className="border-t border-hairline px-4 py-12 sm:px-6">
      <div className="mx-auto grid max-w-6xl gap-10 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-3 sm:col-span-2 lg:col-span-1">
          <TransitionLink
            href="/"
            aria-label={`${SITE_CONFIG.brandName} home`}
            className="focus-ring inline-flex rounded-full text-ink"
          >
            <BlingChaosLogo className="h-8 w-auto" />
          </TransitionLink>
          <p className="max-w-xs text-[13px] leading-relaxed text-ink-muted">
            Affordable, hypoallergenic, anti-tarnish everyday jewellery. Orders
            and custom requests run on WhatsApp.
          </p>
        </div>

        <div className="space-y-3">
          <p className="text-[13px] font-medium text-ink">Shop</p>
          <ul className="space-y-2 text-[14px] text-ink-muted">
            <li>
              <TransitionLink
                href="/shop"
                className="focus-ring rounded transition-colors hover:text-deep-rose"
              >
                All pieces
              </TransitionLink>
            </li>
            {SITE_CONFIG.categoryCards.map((item) => (
              <li key={item.category}>
                <TransitionLink
                  href={`/shop?category=${encodeURIComponent(item.category)}`}
                  className="focus-ring rounded transition-colors hover:text-deep-rose"
                >
                  {item.category}
                </TransitionLink>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-3">
          <p className="text-[13px] font-medium text-ink">Studio</p>
          <ul className="space-y-2 text-[14px] text-ink-muted">
            <li>
              <TransitionLink
                href="/#bestsellers"
                className="focus-ring rounded transition-colors hover:text-deep-rose"
              >
                Bestsellers
              </TransitionLink>
            </li>
            <li>
              <TransitionLink
                href="/custom"
                className="focus-ring rounded transition-colors hover:text-deep-rose"
              >
                Custom orders
              </TransitionLink>
            </li>
            <li>
              <TransitionLink
                href="/contact"
                className="focus-ring rounded transition-colors hover:text-deep-rose"
              >
                Contact
              </TransitionLink>
            </li>
            <li>
              <TransitionLink
                href="/account"
                className="focus-ring rounded transition-colors hover:text-deep-rose"
              >
                Account
              </TransitionLink>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <p className="text-[13px] font-medium text-ink">Orders</p>
          <p className="tabular-nums text-[14px] text-ink-muted">
            WhatsApp: {SITE_CONFIG.whatsapp.display}
          </p>
          <p className="text-[13px] leading-relaxed text-ink-muted">
            Online payment: Under development
          </p>
          <p className="text-[13px] leading-relaxed text-ink-muted">
            {SITE_CONFIG.instagramHandle}
          </p>
        </div>
      </div>
    </footer>
  );
}
