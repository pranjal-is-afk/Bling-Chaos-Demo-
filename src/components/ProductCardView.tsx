"use client";

import Image from "next/image";
import { ChevronDown, MessageCircle, ShoppingBag, Sparkles, X } from "lucide-react";
import { AnimatePresence, motion, type PanInfo } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useBag } from "@/components/BagContext";
import { TransitionLink } from "@/components/TransitionLink";
import { formatInr, type Product } from "@/data/catalog";
import { buildProductWhatsAppUrl } from "@/lib/whatsapp";

const EASE_BC = [0.22, 1, 0.36, 1] as const;

interface ProductCardViewProps {
  readonly product: Product;
  readonly isModal: boolean;
  readonly onClose?: () => void;
  readonly layoutPrefix?: string;
}

export function ProductCardView({
  product,
  isModal,
  onClose,
  layoutPrefix = "product",
}: ProductCardViewProps) {
  const { addToBag, closeProductModal } = useBag();
  const [finishIndex, setFinishIndex] = useState(0);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const mediaRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);

  const selectedFinish = product.finishes[finishIndex] ?? product.finishes[0];
  const whatsappUrl = buildProductWhatsAppUrl(product, selectedFinish);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (isModal) {
      closeRef.current?.focus({ preventScroll: true });
    }
    return () => {
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
    };
  }, [isModal]);

  const handleAdd = () => {
    addToBag(product, selectedFinish, mediaRef.current);
    setAddedFeedback(true);
    if (feedbackTimerRef.current !== null) {
      window.clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = window.setTimeout(() => {
      setAddedFeedback(false);
    }, 1200);
  };

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo,
  ) => {
    if (onClose && (info.offset.y > 90 || info.velocity.y > 450)) {
      onClose();
    }
  };

  return (
    <motion.div
      layoutId={isModal ? `${layoutPrefix}-card-${product.slug}` : undefined}
      transition={{ duration: 0.45, ease: EASE_BC }}
      drag={isModal && isMobile ? "y" : false}
      dragConstraints={{ top: 0, bottom: 0 }}
      dragElastic={{ top: 0, bottom: 0.45 }}
      onDragEnd={isModal && isMobile ? handleDragEnd : undefined}
      className={`raised squircle-card relative grid w-full max-w-4xl grid-cols-1 overflow-hidden border border-hairline bg-blush md:h-[560px] md:grid-cols-[55%_45%] ${
        isModal ? "soft-scroll max-h-[92dvh] overflow-y-auto md:overflow-hidden" : "mx-auto"
      }`}
    >
      {isModal && (
        <div
          aria-hidden="true"
          className="flex justify-center pt-3 md:hidden"
        >
          <span className="h-1 w-10 rounded-full bg-ink/20" />
        </div>
      )}

      {/* Locked frame: desktop height stays fixed at 560px and mobile stays square so Details never stretches the photo */}
      <motion.div
        ref={mediaRef}
        layoutId={isModal ? `${layoutPrefix}-media-${product.slug}` : undefined}
        transition={{ duration: 0.45, ease: EASE_BC }}
        className="relative aspect-square w-full shrink-0 bg-blush p-3.5 sm:p-4 md:aspect-auto md:h-[560px]"
      >
        <div className="pressed relative h-full w-full overflow-hidden rounded-[24px] border border-hairline bg-blush">
          <Image
            src={product.image}
            alt={product.imageAlt}
            fill
            sizes="(max-width: 767px) 100vw, 500px"
            priority
            className="object-cover"
          />
        </div>
      </motion.div>

      {/* Details fade in once the card shape settles; only the middle section scrolls so header and CTAs stay visible */}
      <motion.div
        initial={isModal ? { opacity: 0, y: 10 } : false}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: 0.28,
          delay: isModal ? 0.22 : 0,
          ease: EASE_BC,
        }}
        className="relative flex flex-col gap-4 p-6 sm:p-7 md:h-[560px] md:overflow-hidden"
      >
        <div className="flex shrink-0 items-start justify-between gap-4">
          <div className="space-y-1">
            <h1
              id="product-card-title"
              className="font-serif text-[32px] font-medium leading-[1.08] tracking-[-0.015em] text-ink sm:text-[34px]"
            >
              {product.name}
            </h1>
            <p className="tabular-nums text-[17px] text-ink-muted">
              {formatInr(product.price)}
            </p>
          </div>

          {isModal && onClose && (
            <button
              ref={closeRef}
              type="button"
              id="product-card-close"
              onClick={onClose}
              aria-label="Close product details"
              className="focus-ring raised-sm flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink transition-[background-color,transform] duration-150 hover:bg-baby-pink/40 active:scale-[0.97]"
            >
              <X className="h-[18px] w-[18px]" strokeWidth={1.5} />
            </button>
          )}
        </div>

        <div className="soft-scroll min-h-0 flex-1 space-y-4 overflow-y-auto pr-2">
          <div className="space-y-2">
            <div
              role="radiogroup"
              aria-label="Finish"
              className="flex items-center gap-3 pl-1 pt-1"
            >
              {product.finishes.map((finish, index) => {
                const active = index === finishIndex;
                return (
                  <button
                    key={finish.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    aria-label={finish.label}
                    onClick={() => setFinishIndex(index)}
                    className={`focus-ring flex h-9 w-9 items-center justify-center rounded-full transition-[box-shadow,transform] duration-150 active:scale-[0.96] ${
                      active ? "pressed-dot" : "raised-sm"
                    }`}
                  >
                    <span
                      className="h-5 w-5 rounded-full border border-ink/10"
                      style={{ backgroundColor: finish.swatch }}
                    />
                  </button>
                );
              })}
            </div>
            <p className="pl-1 text-[13px] text-ink-muted">
              {selectedFinish.label}
            </p>
          </div>

          <div className="border-t border-hairline pt-3">
            <button
              type="button"
              id="product-details-toggle"
              onClick={() => setDetailsOpen((prev) => !prev)}
              aria-expanded={detailsOpen}
              aria-controls="product-details-panel"
              className="focus-ring flex w-full items-center justify-between rounded-xl py-1 text-[14px] font-medium text-ink transition-colors duration-150 hover:text-deep-rose"
            >
              <span>Details</span>
              <ChevronDown
                className={`h-4 w-4 text-ink-muted transition-transform duration-200 ${
                  detailsOpen ? "rotate-180" : ""
                }`}
                strokeWidth={1.5}
              />
            </button>

            <AnimatePresence initial={false}>
              {detailsOpen && (
                <motion.div
                  id="product-details-panel"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2, ease: EASE_BC }}
                  className="mt-2.5 space-y-2.5 pb-1"
                >
                  <dl className="space-y-2 text-[13px] leading-[1.45] text-ink-muted">
                    <div>
                      <dt className="font-medium text-ink">Material</dt>
                      <dd>{product.details.material}</dd>
                    </div>
                    <div>
                      <dt className="font-medium text-ink">Size</dt>
                      <dd>{product.details.size}</dd>
                    </div>
                    <div>
                      <dt className="font-medium text-ink">Care</dt>
                      <dd>{product.details.care}</dd>
                    </div>
                  </dl>

                  <TransitionLink
                    href={`/custom?ref=${product.slug}`}
                    id="product-customise-link"
                    onClick={() => {
                      if (isModal) {
                        closeProductModal({ skipHistoryBack: true });
                      }
                    }}
                    className="focus-ring inline-flex items-center gap-1.5 rounded-full py-0.5 text-[13px] font-medium text-deep-rose transition-opacity duration-150 hover:opacity-80"
                  >
                    <Sparkles className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>Customise this</span>
                  </TransitionLink>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3 border-t border-hairline pt-3.5">
          <button
            type="button"
            id="product-add-to-bag"
            onClick={handleAdd}
            className="focus-ring flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-deep-rose px-6 text-[15px] font-medium text-white transition-[background-color,transform] duration-150 hover:bg-deep-rose-hover active:scale-[0.98]"
          >
            <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.5} />
            <span>{addedFeedback ? "Added to bag" : "Add to bag"}</span>
          </button>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            id="product-whatsapp-chat"
            aria-label={`Ask about ${product.name} on WhatsApp`}
            className="focus-ring raised-sm flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-hairline text-deep-rose transition-[background-color,transform] duration-150 hover:bg-baby-pink/45 active:scale-[0.97]"
          >
            <MessageCircle className="h-[18px] w-[18px]" strokeWidth={1.5} />
          </a>
        </div>
      </motion.div>
    </motion.div>
  );
}
