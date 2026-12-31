"use client";

import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ProductTile } from "@/components/ProductTile";
import {
  CATEGORIES,
  filterProducts,
  isFilterCategory,
  type FilterCategory,
} from "@/data/catalog";

const EASE_BC = [0.22, 1, 0.36, 1] as const;

export function ShopGrid() {
  const searchParams = useSearchParams();
  const rawCategory = searchParams.get("category") ?? "";
  const urlCategory: FilterCategory = isFilterCategory(rawCategory)
    ? rawCategory
    : "All";

  const [selectedOverride, setSelectedOverride] = useState<{
    fromUrl: FilterCategory;
    value: FilterCategory;
  } | null>(null);

  const selected =
    selectedOverride && selectedOverride.fromUrl === urlCategory
      ? selectedOverride.value
      : urlCategory;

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
              onClick={() =>
                setSelectedOverride({ fromUrl: urlCategory, value: category })
              }
              className={`focus-ring relative h-11 rounded-full px-5 text-[14px] leading-none transition-[color,transform,background-color] duration-150 active:scale-[0.97] ${
                active
                  ? "font-medium text-deep-rose"
                  : "raised-sm text-ink hover:bg-baby-pink/35"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="shop-active-chip"
                  transition={{ duration: 0.28, ease: EASE_BC }}
                  className="pressed-active pointer-events-none absolute inset-0 rounded-full"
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
