"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import type { MouseEvent } from "react";
import { useBag } from "@/components/BagContext";
import { formatInr, type Product } from "@/data/catalog";

interface ProductTileProps {
  readonly product: Product;
  readonly priority?: boolean;
  readonly layoutPrefix: string;
}

const EASE_BC = [0.22, 1, 0.36, 1] as const;

export function ProductTile({
  product,
  priority = false,
  layoutPrefix,
}: ProductTileProps) {
  const { openProductModal } = useBag();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    event.preventDefault();
    openProductModal(product.slug);
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.35, ease: EASE_BC }}
      className="h-full"
    >
      <Link
        href={`/products/${product.slug}/`}
        onClick={handleClick}
        data-product-tile={product.slug}
        className="focus-ring group block h-full rounded-[24px]"
      >
        <motion.div
          layoutId={`${layoutPrefix}-card-${product.slug}`}
          transition={{ duration: 0.45, ease: EASE_BC }}
          className="raised squircle-tile flex h-full flex-col overflow-hidden border border-hairline p-3 transition-shadow duration-200 group-hover:shadow-[-10px_-10px_22px_#ffffff,10px_10px_22px_#dfbfc1] sm:p-3.5"
        >
          <motion.div
            layoutId={`${layoutPrefix}-media-${product.slug}`}
            transition={{ duration: 0.45, ease: EASE_BC }}
            className="relative aspect-square w-full overflow-hidden rounded-[16px] bg-blush"
          >
            <Image
              src={product.image}
              alt={product.imageAlt}
              fill
              sizes="(max-width: 1024px) 50vw, 25vw"
              priority={priority}
              className="object-cover"
            />
          </motion.div>

          <div className="flex flex-1 flex-col justify-between gap-1 px-1 pb-1 pt-3">
            <h3 className="font-serif text-[17px] font-medium leading-snug text-ink sm:text-[21px] sm:leading-tight">
              {product.name}
            </h3>
            <p className="tabular-nums text-[14px] text-ink-muted">
              {formatInr(product.price)}
            </p>
          </div>
        </motion.div>
      </Link>
    </motion.article>
  );
}
