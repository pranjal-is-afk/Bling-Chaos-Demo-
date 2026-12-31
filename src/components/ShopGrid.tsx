"use client";

import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { ProductTile } from "@/components/ProductTile";
import {
  CATEGORIES,
  filterProducts,
  type FilterCategory,
} from "@/data/catalog";

interface ShopGridProps {
  readonly initialCategory?: FilterCategory;
}

const EASE_BC = [0.22, 1, 0.36, 1] as const;

export function ShopGrid({ initialCategory = "All" }: ShopGridProps) {
  const [selected, setSelected] = useState<FilterCategory>(initialCategory);
  const products = useMemo(() => filterProducts(selected), [selected]);

  return (
    <div className="space-y-8">
      <div
        role="tablist"
        aria-label="Filter jewellery by category"
        className="flex flex-wrap items-center gap-3"
      >
        {CATEGORIES.map((category) => {
          const active = selected === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelected(category)}
              className={`focus-ring relative h-11 rounded-full px-5 text-[14px] leading-none transition-[color,transform,background-color,box-shadow] duration-150 active:scale-[0.97] ${
                active
                  ? "pressed font-medium text-deep-rose"
                  : "raised-sm text-ink hover:bg-baby-pink/45"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="shop-active-chip"
                  transition={{ duration: 0.28, ease: EASE_BC }}
                  className="pointer-events-none absolute inset-0 rounded-full border-2 border-deep-rose bg-baby-pink/35"
                />
              )}
              <span className="relative z-10">{category}</span>
            </button>
          );
        })}
      </div>

      <motion.div
        layout
        transition={{ duration: 0.35, ease: EASE_BC }}
        className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4"
      >
        <AnimatePresence mode="popLayout">
          {products.map((product, index) => (
            <ProductTile
              key={product.slug}
              product={product}
              priority={index < 4}
              layoutPrefix="product"
            />
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
