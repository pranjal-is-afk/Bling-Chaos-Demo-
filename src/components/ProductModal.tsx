"use client";

import { usePathname, useRouter } from "next/navigation";
import { motion } from "motion/react";
import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";
import { useBag } from "@/components/BagContext";
import { ProductCardView } from "@/components/ProductCardView";
import type { Product } from "@/data/catalog";

const EASE_BC = [0.22, 1, 0.36, 1] as const;

interface NavigatorWithMemory extends Navigator {
  deviceMemory?: number;
}

const noopSubscribe = () => () => {};

function isLowPowerDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  const nav = navigator as NavigatorWithMemory;
  const lowCores =
    typeof navigator.hardwareConcurrency === "number" &&
    navigator.hardwareConcurrency <= 4;
  const lowMem = typeof nav.deviceMemory === "number" && nav.deviceMemory <= 4;
  return lowCores || lowMem;
}

export function ProductModal({ product }: { readonly product: Product }) {
  const router = useRouter();
  const pathname = usePathname();
  const { restoreTileFocus } = useBag();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const liteBackdrop = useSyncExternalStore(
    noopSubscribe,
    isLowPowerDevice,
    () => false,
  );

  // Next.js keeps parallel @modal slots mounted across soft navigations to sibling routes.
  const isProductRoute = pathname.startsWith("/products/");

  const handleClose = useCallback(() => {
    restoreTileFocus(product.slug);
    router.back();
  }, [product.slug, restoreTileFocus, router]);

  useEffect(() => {
    if (!isProductRoute) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        handleClose();
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [handleClose, isProductRoute]);

  if (!isProductRoute) return null;

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-card-title"
      className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:p-6 md:items-center"
    >
      <motion.button
        type="button"
        aria-label="Close product dialog"
        onClick={handleClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25, ease: EASE_BC }}
        className={`absolute inset-0 ${
          liteBackdrop ? "modal-backdrop-lite" : "modal-backdrop"
        }`}
      />

      <div className="relative z-10 flex w-full justify-center">
        <ProductCardView
          product={product}
          isModal
          onClose={handleClose}
          layoutPrefix="product"
        />
      </div>
    </div>
  );
}
