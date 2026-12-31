import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BrandBanner } from "@/components/BrandBanner";
import { ProductTile } from "@/components/ProductTile";
import { getBestsellers } from "@/data/catalog";

export default function HomePage() {
  const bestsellers = getBestsellers();

  return (
    <div className="space-y-16 sm:space-y-20">
      <BrandBanner asHero />

      <section aria-labelledby="bestsellers-heading" className="space-y-8">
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

          <Link
            href="/shop"
            className="focus-ring inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[14px] font-medium text-deep-rose transition-colors duration-150 hover:bg-baby-pink/40"
          >
            <span>View all</span>
            <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
          </Link>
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
    </div>
  );
}
