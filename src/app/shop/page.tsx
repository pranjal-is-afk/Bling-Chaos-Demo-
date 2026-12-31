import type { Metadata } from "next";
import { Suspense } from "react";
import { ShopGrid } from "@/components/ShopGrid";

export const metadata: Metadata = {
  title: "Shop",
  description:
    "Browse affordable, hypoallergenic, anti-tarnish rings, earrings, necklaces, and bracelets.",
};

export default function ShopPage() {
  return (
    <section aria-labelledby="shop-heading" className="space-y-8">
      <div className="space-y-1.5">
        <h1
          id="shop-heading"
          className="font-serif text-[36px] font-medium leading-[1.1] tracking-[-0.02em] text-ink sm:text-[44px]"
        >
          Shop
        </h1>
        <p className="text-[15px] text-ink-muted">
          Tap any piece to inspect finishes or start a WhatsApp order.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {[0, 1, 2, 3].map((slot) => (
              <div
                key={slot}
                className="raised squircle-tile aspect-[4/5] border border-hairline"
              />
            ))}
          </div>
        }
      >
        <ShopGrid />
      </Suspense>
    </section>
  );
}
