import Image from "next/image";
import { ArrowRight, Droplets, Sparkles, Tag } from "lucide-react";
import { TransitionLink } from "@/components/TransitionLink";
import { SITE_CONFIG } from "@/config/site";

const CRAFT_ICONS = {
  "anti-tarnish": Sparkles,
  hypoallergenic: Droplets,
  affordable: Tag,
} as const;

export function CategoryShowcase() {
  return (
    <section
      id="collections"
      aria-labelledby="collections-heading"
      className="scroll-mt-28 space-y-8"
    >
      <div className="space-y-1">
        <h2
          id="collections-heading"
          className="font-serif text-[32px] font-medium leading-[1.1] tracking-[-0.015em] text-ink sm:text-[38px]"
        >
          Shop by category
        </h2>
        <p className="text-[14px] text-ink-muted">
          Four everyday staples, each available in multiple finishes.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
        {SITE_CONFIG.categoryCards.map((item) => (
          <TransitionLink
            key={item.category}
            href={`/shop?category=${encodeURIComponent(item.category)}`}
            className="focus-ring group block rounded-[24px]"
          >
            <div className="raised squircle-tile flex h-full flex-col overflow-hidden border border-hairline p-3 transition-shadow duration-200 group-hover:shadow-[-10px_-10px_22px_#ffffff,10px_10px_22px_#dfbfc1] sm:p-3.5">
              <div className="relative aspect-square w-full overflow-hidden rounded-[16px] bg-blush">
                <Image
                  src={item.image}
                  alt={item.alt}
                  fill
                  sizes="(max-width: 1024px) 50vw, 25vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex items-center justify-between px-1 pb-1 pt-3">
                <span className="font-serif text-[19px] font-medium text-ink sm:text-[21px]">
                  {item.category}
                </span>
                <ArrowRight
                  className="h-4 w-4 text-ink-muted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-deep-rose"
                  strokeWidth={1.5}
                />
              </div>
            </div>
          </TransitionLink>
        ))}
      </div>
    </section>
  );
}

export function EverydayCraft() {
  return (
    <section aria-labelledby="craft-heading" className="space-y-8">
      <div className="space-y-1">
        <h2
          id="craft-heading"
          className="font-serif text-[32px] font-medium leading-[1.1] tracking-[-0.015em] text-ink sm:text-[38px]"
        >
          Made for everyday wear
        </h2>
        <p className="text-[14px] text-ink-muted">
          What goes into every Bling Chaos piece.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3 sm:gap-6">
        {SITE_CONFIG.promises.map((item) => {
          const Icon = CRAFT_ICONS[item.key];
          return (
            <div
              key={item.key}
              className="raised squircle-tile space-y-3 border border-hairline p-6"
            >
              <span className="pressed inline-flex h-10 w-10 items-center justify-center rounded-full text-deep-rose">
                <Icon className="h-[18px] w-[18px]" strokeWidth={1.5} />
              </span>
              <h3 className="font-serif text-[24px] font-medium leading-tight text-ink">
                {item.label}
              </h3>
              <p className="text-[14px] leading-relaxed text-ink-muted">
                {item.detail}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function CustomCallout() {
  return (
    <section
      aria-labelledby="custom-callout-heading"
      className="raised squircle-card flex flex-col items-start justify-between gap-6 border border-hairline p-8 sm:flex-row sm:items-center sm:p-10"
    >
      <div className="max-w-xl space-y-2">
        <h2
          id="custom-callout-heading"
          className="font-serif text-[32px] font-medium leading-[1.1] tracking-[-0.015em] text-ink sm:text-[38px]"
        >
          Have a design in mind?
        </h2>
        <p className="text-[15px] leading-relaxed text-ink-muted">
          Share your piece type, reference photos, budget, and date in four
          quick steps, and we&apos;ll continue the design directly on WhatsApp.
        </p>
      </div>

      <TransitionLink
        href="/custom"
        className="focus-ring inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-deep-rose px-7 text-[15px] font-medium text-white transition-[background-color,transform] duration-150 hover:bg-deep-rose-hover active:scale-[0.98]"
      >
        <span>Start custom request</span>
        <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
      </TransitionLink>
    </section>
  );
}
