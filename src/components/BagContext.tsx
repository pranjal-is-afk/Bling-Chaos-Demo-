"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
  type RefObject,
} from "react";
import type { FinishOption, Product } from "@/data/catalog";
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

  const bagButtonRef = useRef<HTMLButtonElement | null>(null);
  const flySeqRef = useRef(0);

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

  const restoreTileFocus = useCallback((slug: string) => {
    requestAnimationFrame(() => {
      const tile = document.querySelector<HTMLElement>(
        `[data-product-tile="${CSS.escape(slug)}"]`,
      );
      tile?.focus({ preventScroll: true });
    });
  }, []);

  const items = useMemo(() => hydrateBagLines(entries), [entries]);
  const count = useMemo(() => getBagCount(entries), [entries]);
  const subtotal = useMemo(() => getBagSubtotal(items), [items]);

  const value = useMemo<BagContextValue>(
    () => ({
      items,
      count,
      subtotal,
      isOpen,
      bagOrigin,
      flyItems,
      bagButtonRef,
      openBag,
      closeBag,
      addToBag,
      removeFromBag,
      clearFlyItem,
      restoreTileFocus,
    }),
    [
      items,
      count,
      subtotal,
      isOpen,
      bagOrigin,
      flyItems,
      openBag,
      closeBag,
      addToBag,
      removeFromBag,
      clearFlyItem,
      restoreTileFocus,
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
