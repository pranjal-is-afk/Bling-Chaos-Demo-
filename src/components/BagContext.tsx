"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
  type RefObject,
} from "react";
import { getProductBySlug, type FinishOption, type Product } from "@/data/catalog";
import { BASE_PATH } from "@/lib/assets";
import {
  BAG_STORAGE_KEY,
  addBagEntry,
  getBagCount,
  getBagSubtotal,
  hydrateBagLines,
  parseStoredBag,
  removeBagEntry,
  type StoredBagEntry,
} from "@/lib/bag";
import type { BagLine } from "@/lib/whatsapp";

export interface RectSnapshot {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

export interface FlyItem {
  readonly id: number;
  readonly image: string;
  readonly from: RectSnapshot;
  readonly to: RectSnapshot;
}

interface BagContextValue {
  readonly items: readonly BagLine[];
  readonly count: number;
  readonly subtotal: number;
  readonly isOpen: boolean;
  readonly bagOrigin: RectSnapshot | null;
  readonly flyItems: readonly FlyItem[];
  readonly bagButtonRef: RefObject<HTMLButtonElement | null>;
  readonly activeProduct: Product | null;
  readonly openBag: () => void;
  readonly closeBag: () => void;
  readonly addToBag: (
    product: Product,
    finish: FinishOption,
    sourceEl?: HTMLElement | null,
  ) => void;
  readonly removeFromBag: (slug: string, finishId: FinishOption["id"]) => void;
  readonly clearFlyItem: (id: number) => void;
  readonly restoreTileFocus: (slug: string) => void;
  readonly openProductModal: (slug: string) => void;
  readonly closeProductModal: (options?: { skipHistoryBack?: boolean }) => void;
}

const BagContext = createContext<BagContextValue | null>(null);
const bagListeners = new Set<() => void>();
let fallbackBagRaw = "[]";

function subscribeBagStore(onStoreChange: () => void): () => void {
  bagListeners.add(onStoreChange);
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === BAG_STORAGE_KEY) {
      onStoreChange();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    bagListeners.delete(onStoreChange);
    window.removeEventListener("storage", onStorage);
  };
}

function readBagSnapshot(): string {
  try {
    return window.localStorage.getItem(BAG_STORAGE_KEY) ?? "[]";
  } catch {
    return fallbackBagRaw;
  }
}

function writeBagEntries(next: readonly StoredBagEntry[]): void {
  const serialized = JSON.stringify(next);
  fallbackBagRaw = serialized;
  try {
    window.localStorage.setItem(BAG_STORAGE_KEY, serialized);
  } catch {
    // Keep bag functional in memory when storage is blocked.
  }
  for (const listener of bagListeners) {
    listener();
  }
}

function toRectSnapshot(el: HTMLElement | null): RectSnapshot | null {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { left: r.left, top: r.top, width: r.width, height: r.height };
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function BagProvider({ children }: { children: ReactNode }) {
  const rawBag = useSyncExternalStore(
    subscribeBagStore,
    readBagSnapshot,
    () => "[]",
  );
  const entries = useMemo(() => parseStoredBag(rawBag), [rawBag]);
  const [isOpen, setIsOpen] = useState(false);
  const [bagOrigin, setBagOrigin] = useState<RectSnapshot | null>(null);
  const [flyItems, setFlyItems] = useState<FlyItem[]>([]);
  const [activeProductSlug, setActiveProductSlug] = useState<string | null>(null);

  const bagButtonRef = useRef<HTMLButtonElement | null>(null);
  const flySeqRef = useRef(0);
  const pushedHistoryRef = useRef(false);
  const prevHistoryRef = useRef<{ url: string; state: unknown } | null>(null);

  const restoreTileFocus = useCallback((slug: string) => {
    requestAnimationFrame(() => {
      const tile = document.querySelector<HTMLElement>(
        `[data-product-tile="${CSS.escape(slug)}"]`,
      );
      tile?.focus({ preventScroll: true });
    });
  }, []);

  const openProductModal = useCallback((slug: string) => {
    const product = getProductBySlug(slug);
    if (!product) return;
    setActiveProductSlug(slug);
    if (typeof window !== "undefined") {
      if (!pushedHistoryRef.current) {
        prevHistoryRef.current = {
          url: window.location.href,
          state: window.history.state,
        };
      }
      window.history.pushState(
        { blingProductModal: slug },
        "",
        `${BASE_PATH}/products/${slug}/`,
      );
      pushedHistoryRef.current = true;
    }
  }, []);

  const closeProductModal = useCallback(
    (options?: { skipHistoryBack?: boolean }) => {
      const slugToFocus = activeProductSlug;
      setActiveProductSlug(null);

      if (pushedHistoryRef.current) {
        pushedHistoryRef.current = false;
        const previous = prevHistoryRef.current;
        prevHistoryRef.current = null;
        if (typeof window !== "undefined") {
          if (options?.skipHistoryBack) {
            if (previous) {
              window.history.replaceState(previous.state, "", previous.url);
            }
          } else {
            window.history.back();
          }
        }
      }

      if (slugToFocus) {
        restoreTileFocus(slugToFocus);
      }
    },
    [activeProductSlug, restoreTileFocus],
  );

  // Sync modal with browser Back/Forward buttons cleanly in static export mode
  useEffect(() => {
    const onPopState = (event: PopStateEvent) => {
      const state = event.state as { blingProductModal?: string } | null;
      if (state && typeof state.blingProductModal === "string") {
        setActiveProductSlug(state.blingProductModal);
        pushedHistoryRef.current = true;
      } else {
        setActiveProductSlug((prev) => {
          if (prev) restoreTileFocus(prev);
          return null;
        });
        pushedHistoryRef.current = false;
      }
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [restoreTileFocus]);

  const openBag = useCallback(() => {
    setBagOrigin(toRectSnapshot(bagButtonRef.current));
    setIsOpen(true);
  }, []);

  const closeBag = useCallback(() => {
    setBagOrigin(toRectSnapshot(bagButtonRef.current));
    setIsOpen(false);
  }, []);

  const addToBag = useCallback(
    (product: Product, finish: FinishOption, sourceEl?: HTMLElement | null) => {
      const current = parseStoredBag(readBagSnapshot());
      writeBagEntries(addBagEntry(current, product.slug, finish.id));

      if (prefersReducedMotion()) return;
      const from = toRectSnapshot(sourceEl ?? null);
      const to = toRectSnapshot(bagButtonRef.current);
      if (!from || !to) return;

      flySeqRef.current += 1;
      const id = flySeqRef.current;
      setFlyItems((prev) => [...prev, { id, image: product.image, from, to }]);
    },
    [],
  );

  const removeFromBag = useCallback(
    (slug: string, finishId: FinishOption["id"]) => {
      const current = parseStoredBag(readBagSnapshot());
      writeBagEntries(removeBagEntry(current, slug, finishId));
    },
    [],
  );

  const clearFlyItem = useCallback((id: number) => {
    setFlyItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const items = useMemo(() => hydrateBagLines(entries), [entries]);
  const count = useMemo(() => getBagCount(entries), [entries]);
  const subtotal = useMemo(() => getBagSubtotal(items), [items]);
  const activeProduct = useMemo(
    () => (activeProductSlug ? getProductBySlug(activeProductSlug) ?? null : null),
    [activeProductSlug],
  );

  const value = useMemo<BagContextValue>(
    () => ({
      items,
      count,
      subtotal,
      isOpen,
      bagOrigin,
      flyItems,
      bagButtonRef,
      activeProduct,
      openBag,
      closeBag,
      addToBag,
      removeFromBag,
      clearFlyItem,
      restoreTileFocus,
      openProductModal,
      closeProductModal,
    }),
    [
      items,
      count,
      subtotal,
      isOpen,
      bagOrigin,
      flyItems,
      activeProduct,
      openBag,
      closeBag,
      addToBag,
      removeFromBag,
      clearFlyItem,
      restoreTileFocus,
      openProductModal,
      closeProductModal,
    ],
  );

  return <BagContext.Provider value={value}>{children}</BagContext.Provider>;
}

export function useBag(): BagContextValue {
  const ctx = useContext(BagContext);
  if (!ctx) {
    throw new Error("useBag must be used inside BagProvider");
  }
  return ctx;
}
