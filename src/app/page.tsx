import { ArrowRight } from "lucide-react";
import { BrandBanner } from "@/components/BrandBanner";
import { HeroBraceletStage } from "@/components/HeroBraceletStage";
import {
  CategoryShowcase,
  CustomCallout,
  EverydayCraft,
} from "@/components/HomeSections";
import { ProductTile } from "@/components/ProductTile";
import { TransitionLink } from "@/components/TransitionLink";
import { getBestsellers } from "@/data/catalog";

export default function HomePage() {
  const bestsellers = getBestsellers();

  return (
    <div className="space-y-20 sm:space-y-24">
      <HeroBraceletStage />

      <section
        id="bestsellers"
        aria-labelledby="bestsellers-heading"
        className="scroll-mt-28 space-y-8"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <h2
              id="bestsellers-heading"
              className="font-serif text-[32px] font-medium leading-[1.1] tracking-[-0.015em] text-ink sm:text-[38px]"
            >
              Bestsellers
            </h2>
            <p className="text-[14px] text-ink-muted">
              Everyday pieces designed to resist tarnish and sit gently on skin.
            </p>
          </div>

          <TransitionLink
            href="/shop"
            className="focus-ring inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[14px] font-medium text-deep-rose transition-colors duration-150 hover:bg-baby-pink/35"
          >
            <span>View all</span>
            <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
          </TransitionLink>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {bestsellers.map((product, index) => (
            <ProductTile
              key={product.slug}
              product={product}
              priority={index < 2}
              layoutPrefix="product"
            />
          ))}
        </div>
      </section>

      <CategoryShowcase />

      {/* Per PRD: existing model photo banner sits after Bestsellers, rebuilt with live text */}
      <BrandBanner />

      <EverydayCraft />

      <CustomCallout />
    </div>
  );
}
