"use client";

import { usePathname } from "next/navigation";
import { Menu, ShoppingBag, User, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { useBag } from "@/components/BagContext";
import { BlingChaosLogo } from "@/components/BlingChaosLogo";
import { TransitionLink } from "@/components/TransitionLink";
import { SITE_CONFIG } from "@/config/site";

const EASE_BC = [0.22, 1, 0.36, 1] as const;

export function Header() {
  const pathname = usePathname();
  const { count, openBag, bagButtonRef, isOpen } = useBag();
  const [menuOpenPath, setMenuOpenPath] = useState<string | null>(null);
  const menuOpen = menuOpenPath === pathname;

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpenPath(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 bg-gradient-to-b from-blush via-blush/90 to-transparent px-4 pb-3 pt-4 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="raised flex h-16 items-center justify-between gap-4 rounded-full border border-hairline px-4 sm:px-6">
          <TransitionLink
            href="/"
            aria-label={`${SITE_CONFIG.brandName} home`}
            className="focus-ring flex shrink-0 items-center rounded-full py-1 text-ink transition-opacity duration-150 hover:opacity-80"
          >
            <BlingChaosLogo className="h-9 w-auto sm:h-10" />
          </TransitionLink>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-1.5 md:flex"
          >
            {SITE_CONFIG.nav.map((item) => {
              const active =
                !item.href.includes("#") &&
                (pathname.startsWith(item.href) ||
                  (item.href === "/shop" && pathname.startsWith("/products/")));
              return (
                <TransitionLink
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`focus-ring rounded-full px-4 py-2 text-[15px] leading-none transition-[background-color,color,box-shadow] duration-150 ${
                    active
                      ? "pressed-active font-medium text-deep-rose"
                      : "text-ink hover:bg-baby-pink/35"
                  }`}
                >
                  {item.label}
                </TransitionLink>
              );
            })}
          </nav>

          <div className="flex items-center gap-1">
            <TransitionLink
              href="/account"
              id="header-account-link"
              aria-label="Account (under development)"
              aria-current={pathname.startsWith("/account") ? "page" : undefined}
              className={`focus-ring hidden h-11 w-11 items-center justify-center rounded-full transition-[background-color,color,transform] duration-150 active:scale-[0.97] md:flex ${
                pathname.startsWith("/account")
                  ? "pressed-active text-deep-rose"
                  : "text-ink hover:bg-baby-pink/35"
              }`}
            >
              <User className="h-[18px] w-[18px]" strokeWidth={1.5} />
            </TransitionLink>

            <button
              ref={bagButtonRef}
              type="button"
              id="header-bag-button"
              onClick={openBag}
              aria-label={`Open bag, ${count} ${count === 1 ? "item" : "items"}`}
              aria-expanded={isOpen}
              aria-controls="bag-drawer"
              className="focus-ring relative flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-full px-3 text-ink transition-[background-color,transform] duration-150 hover:bg-baby-pink/35 active:scale-[0.97]"
            >
              <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.5} />
              <span className="tabular-nums text-[13px] font-medium">
                {count}
              </span>
            </button>

            <button
              type="button"
              id="header-menu-button"
              onClick={() =>
                setMenuOpenPath((prev) => (prev === pathname ? null : pathname))
              }
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-menu"
              className="focus-ring flex h-11 w-11 items-center justify-center rounded-full text-ink transition-[background-color,transform] duration-150 hover:bg-baby-pink/35 active:scale-[0.97] md:hidden"
            >
              {menuOpen ? (
                <X className="h-[18px] w-[18px]" strokeWidth={1.5} />
              ) : (
                <Menu className="h-[18px] w-[18px]" strokeWidth={1.5} />
              )}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {menuOpen && (
            <motion.nav
              id="mobile-nav-menu"
              aria-label="Mobile navigation"
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.2, ease: EASE_BC }}
              className="raised mt-3 flex flex-col gap-1 rounded-[24px] border border-hairline p-2 md:hidden"
            >
              {[...SITE_CONFIG.nav, { label: "Account", href: "/account" }].map(
                (item) => {
                  const active =
                    !item.href.includes("#") &&
                    (pathname.startsWith(item.href) ||
                      (item.href === "/shop" &&
                        pathname.startsWith("/products/")));
                  return (
                    <TransitionLink
                      key={item.href}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setMenuOpenPath(null)}
                      className={`focus-ring flex h-11 items-center rounded-2xl px-4 text-[15px] transition-[background-color,color] duration-150 ${
                        active
                          ? "pressed-active font-medium text-deep-rose"
                          : "text-ink hover:bg-baby-pink/35"
                      }`}
                    >
                      {item.label}
                    </TransitionLink>
                  );
                },
              )}
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
