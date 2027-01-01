"use client";

import Image from "next/image";
import { CreditCard, MessageCircle, ShoppingBag, Trash2, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useBag } from "@/components/BagContext";
import { TransitionLink } from "@/components/TransitionLink";
import { formatInr } from "@/data/catalog";
import { makeBagKey } from "@/lib/bag";
import { buildBagWhatsAppUrl } from "@/lib/whatsapp";

const EASE_BC = [0.22, 1, 0.36, 1] as const;

export function BagDrawer() {
  const {
    items,
    count,
    subtotal,
    isOpen,
    bagOrigin,
    bagButtonRef,
    closeBag,
    removeFromBag,
  } = useBag();
  const [paymentNoteOpen, setPaymentNoteOpen] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;
      closeButtonRef.current?.focus({ preventScroll: true });
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";

      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") closeBag();
      };
      window.addEventListener("keydown", onKeyDown);

      return () => {
        document.body.style.overflow = prevOverflow;
        window.removeEventListener("keydown", onKeyDown);
      };
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      bagButtonRef.current?.focus({ preventScroll: true });
    }
  }, [isOpen, closeBag, bagButtonRef]);

  const originY = bagOrigin
    ? `${Math.max(16, Math.round(bagOrigin.top + bagOrigin.height / 2))}px`
    : "48px";
  const whatsappUrl = buildBagWhatsAppUrl(items);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          id="bag-drawer"
          role="dialog"
          aria-modal="true"
          aria-labelledby="bag-drawer-title"
          className="fixed inset-0 z-50 flex justify-end"
        >
          <motion.button
            type="button"
            aria-label="Close bag"
            onClick={closeBag}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: EASE_BC }}
            className="modal-backdrop absolute inset-0"
          />

          <motion.aside
            initial={{ opacity: 0, scale: 0.14, x: -24, y: -12 }}
            animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
            exit={{ opacity: 0, scale: 0.14, x: -24, y: -12 }}
            transition={{ duration: 0.36, ease: EASE_BC }}
            style={{ transformOrigin: `calc(100% - 36px) ${originY}` }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-hairline bg-blush p-6 shadow-[-16px_0_40px_rgba(63,35,39,0.12)] sm:rounded-l-[36px]"
          >
            <div className="flex items-center justify-between gap-4 border-b border-hairline pb-4">
              <div className="flex items-baseline gap-2.5">
                <h2
                  id="bag-drawer-title"
                  className="font-serif text-[28px] font-medium leading-none tracking-[-0.01em] text-ink"
                >
                  Your bag
                </h2>
                <span className="tabular-nums text-[13px] text-ink-muted">
                  {count} {count === 1 ? "item" : "items"}
                </span>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeBag}
                aria-label="Close bag"
                className="focus-ring raised-sm flex h-10 w-10 items-center justify-center rounded-full text-ink transition-[transform,background-color] duration-150 hover:bg-baby-pink/40 active:scale-[0.97]"
              >
                <X className="h-[18px] w-[18px]" strokeWidth={1.5} />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
                <span className="pressed flex h-14 w-14 items-center justify-center rounded-full text-ink-muted">
                  <ShoppingBag className="h-5 w-5" strokeWidth={1.5} />
                </span>
                <div className="space-y-1">
                  <p className="text-[16px] font-medium text-ink">
                    Your bag is empty
                  </p>
                  <p className="text-[14px] text-ink-muted">
                    Add a piece from the shop to start a WhatsApp order.
                  </p>
                </div>
                <TransitionLink
                  href="/shop"
                  onClick={closeBag}
                  className="focus-ring mt-2 inline-flex h-11 items-center rounded-full bg-deep-rose px-6 text-[14px] font-medium text-white transition-[background-color,transform] duration-150 hover:bg-deep-rose-hover active:scale-[0.97]"
                >
                  Browse shop
                </TransitionLink>
              </div>
            ) : (
              <>
                <ul className="soft-scroll flex-1 space-y-4 overflow-y-auto py-5 pr-2">
                  {items.map((line) => (
                    <li
                      key={makeBagKey(line.product.slug, line.finish.id)}
                      className="raised-sm squircle-tile flex items-center gap-4 p-3"
                    >
                      <Image
                        src={line.product.image}
                        alt={line.product.imageAlt}
                        width={80}
                        height={80}
                        className="h-20 w-20 shrink-0 rounded-[16px] object-cover"
                      />

                      <div className="min-w-0 flex-1 space-y-1">
                        <p className="truncate font-serif text-[20px] font-medium leading-tight text-ink">
                          {line.product.name}
                        </p>
                        <p className="text-[13px] text-ink-muted">
                          {line.finish.label}
                          {line.quantity > 1 ? ` · Qty ${line.quantity}` : ""}
                        </p>
                        <p className="tabular-nums text-[14px] font-medium text-ink">
                          {formatInr(line.product.price * line.quantity)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          removeFromBag(line.product.slug, line.finish.id)
                        }
                        aria-label={`Remove ${line.product.name} (${line.finish.label})`}
                        className="focus-ring flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink-muted transition-[background-color,color,transform] duration-150 hover:bg-baby-pink/45 hover:text-deep-rose active:scale-[0.97]"
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                      </button>
                    </li>
                  ))}
                </ul>

                <div className="space-y-3 border-t border-hairline pt-4">
                  <div className="flex items-baseline justify-between pb-1">
                    <span className="text-[14px] text-ink-muted">Subtotal</span>
                    <span className="tabular-nums font-serif text-[24px] font-medium text-ink">
                      {formatInr(subtotal)}
                    </span>
                  </div>

                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    id="bag-order-whatsapp"
                    className="focus-ring flex h-12 w-full items-center justify-center gap-2.5 rounded-full bg-deep-rose px-6 text-[15px] font-medium text-white transition-[background-color,transform] duration-150 hover:bg-deep-rose-hover active:scale-[0.98]"
                  >
                    <MessageCircle className="h-[18px] w-[18px]" strokeWidth={1.5} />
                    Order on WhatsApp
                  </a>

                  <button
                    type="button"
                    id="bag-pay-online-btn"
                    onClick={() => setPaymentNoteOpen((prev) => !prev)}
                    aria-expanded={paymentNoteOpen}
                    className="focus-ring raised-sm flex h-11 w-full items-center justify-center gap-2 rounded-full px-6 text-[14px] font-medium text-ink-muted transition-[background-color,color,transform] duration-150 hover:bg-baby-pink/30 hover:text-ink active:scale-[0.98]"
                  >
                    <CreditCard className="h-4 w-4" strokeWidth={1.5} />
                    <span>Pay online (under development)</span>
                  </button>

                  {paymentNoteOpen && (
                    <p
                      role="status"
                      className="rounded-2xl bg-baby-pink/35 px-4 py-2.5 text-[12px] leading-relaxed text-ink"
                    >
                      Online payment gateway (UPI and card checkout) is under
                      development. Place your order directly on WhatsApp above.
                    </p>
                  )}
                </div>
              </>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
