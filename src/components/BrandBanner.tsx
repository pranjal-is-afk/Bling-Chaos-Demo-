import Image from "next/image";
import { ArrowRight, Droplets, Sparkles, Tag } from "lucide-react";
import { TransitionLink } from "@/components/TransitionLink";
import { SITE_CONFIG } from "@/config/site";

const PROMISE_ICONS = {
  hypoallergenic: Droplets,
  affordable: Tag,
  "anti-tarnish": Sparkles,
} as const;

interface BrandBannerProps {
  /** Home hero uses h1; secondary section placement renders h2 to keep one h1 per page. */
  readonly asHero?: boolean;
}

export function BrandBanner({ asHero = false }: BrandBannerProps) {
  const Heading = asHero ? "h1" : "h2";

  return (
    <section
      aria-label="Bling Chaos brand banner"
      className="raised squircle-card overflow-hidden border border-hairline"
    >
      <div className="relative bg-[linear-gradient(180deg,#b06564_0%,#9d5354_100%)] md:h-[490px] md:bg-[#a35a5a] lg:h-[520px]">
        {/* Mobile places models cleanly below text; desktop keeps full edge-to-edge editorial crop */}
        <Image
          src={SITE_CONFIG.bannerImage}
          alt="Three models wearing Bling Chaos silver and gold everyday jewellery"
          fill
          sizes="(max-width: 1152px) 100vw, 1152px"
          priority={asHero}
          className="hidden object-cover object-[78%_22%] md:block"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden bg-[linear-gradient(90deg,rgba(63,35,39,0.62)_0%,rgba(63,35,39,0.34)_38%,rgba(63,35,39,0)_64%)] md:block"
        />

        <div className="relative z-10 flex flex-col justify-center gap-5 px-6 pb-4 pt-10 md:absolute md:inset-y-0 md:left-0 md:w-[46%] md:px-12 md:py-10 lg:px-14">
          <div className="space-y-1 text-white">
            <Heading className="font-serif text-[48px] font-medium leading-[0.94] tracking-[-0.02em] sm:text-[60px] lg:text-[68px]">
              <span className="block">{SITE_CONFIG.taglineLead}</span>
              <span className="font-script block pl-1 text-[58px] font-medium leading-[0.86] tracking-normal sm:text-[72px] lg:text-[82px]">
                {SITE_CONFIG.taglineScript}
              </span>
            </Heading>
            <p className="pt-3 text-[16px] font-normal tracking-[0.04em] text-white/95 sm:text-[18px]">
              {SITE_CONFIG.taglineSub}
            </p>
          </div>

          <div>
            <TransitionLink
              href="/shop"
              className="focus-ring inline-flex h-12 items-center gap-2 rounded-full bg-deep-rose px-6 text-[15px] font-medium text-white transition-[background-color,transform] duration-150 hover:bg-deep-rose-hover active:scale-[0.98]"
            >
              <span>Shop</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </TransitionLink>
          </div>
        </div>

        <div className="relative aspect-[16/10] w-full md:hidden">
          <Image
            src={SITE_CONFIG.bannerImage}
            alt="Three models wearing Bling Chaos silver and gold everyday jewellery"
            fill
            sizes="100vw"
            priority={asHero}
            className="object-cover object-[80%_20%]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-[linear-gradient(180deg,#9d5354_0%,rgba(157,83,84,0)_100%)]"
          />
        </div>
      </div>

      <ul className="grid grid-cols-1 divide-y divide-ink/10 bg-baby-pink px-6 py-4 text-ink sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-8 sm:py-5">
        {SITE_CONFIG.promises.map((promise) => {
          const Icon = PROMISE_ICONS[promise.key];
          return (
            <li
              key={promise.key}
              className="flex items-center justify-center gap-2.5 py-2 sm:py-0"
            >
              <Icon className="h-[18px] w-[18px] shrink-0 text-ink" strokeWidth={1.5} />
              <span className="text-[14px] font-medium">{promise.label}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
