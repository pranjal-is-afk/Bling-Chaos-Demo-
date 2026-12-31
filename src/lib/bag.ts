import { getProductBySlug, type FinishOption, type Product } from "@/data/catalog";
import type { BagLine } from "@/lib/whatsapp";

export interface StoredBagEntry {
  readonly slug: string;
  readonly finishId: FinishOption["id"];
  readonly quantity: number;
}

export const BAG_STORAGE_KEY = "bling_chaos_bag_v1";

export function makeBagKey(slug: string, finishId: FinishOption["id"]): string {
  return `${slug}::${finishId}`;
}

export function addBagEntry(
  entries: readonly StoredBagEntry[],
  slug: string,
  finishId: FinishOption["id"],
): StoredBagEntry[] {
  const index = entries.findIndex(
    (entry) => entry.slug === slug && entry.finishId === finishId,
  );
  if (index === -1) {
    return [...entries, { slug, finishId, quantity: 1 }];
  }
  return entries.map((entry, i) =>
    i === index ? { ...entry, quantity: entry.quantity + 1 } : entry,
  );
}

export function removeBagEntry(
  entries: readonly StoredBagEntry[],
  slug: string,
  finishId: FinishOption["id"],
): StoredBagEntry[] {
  return entries.filter(
    (entry) => !(entry.slug === slug && entry.finishId === finishId),
  );
}

function isStoredBagEntry(value: unknown): value is StoredBagEntry {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  const slugOk = typeof candidate.slug === "string" && candidate.slug.length > 0;
  const finishOk =
    candidate.finishId === "gold" ||
    candidate.finishId === "rose-gold" ||
    candidate.finishId === "silver";
  const qtyOk =
    typeof candidate.quantity === "number" &&
    Number.isInteger(candidate.quantity) &&
    candidate.quantity >= 1 &&
    candidate.quantity <= 99;
  return slugOk && finishOk && qtyOk;
}

/** Validates raw localStorage JSON at the browser boundary and drops stale SKUs. */
export function parseStoredBag(raw: string | null): StoredBagEntry[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const valid: StoredBagEntry[] = [];
    for (const item of parsed) {
      if (!isStoredBagEntry(item)) continue;
      const product = getProductBySlug(item.slug);
      if (!product || !product.finishes.some((f) => f.id === item.finishId)) {
        continue;
      }
      const key = makeBagKey(item.slug, item.finishId);
      if (seen.has(key)) continue;
      seen.add(key);
      valid.push(item);
    }
    return valid;
  } catch {
    return [];
  }
}

export function hydrateBagLines(entries: readonly StoredBagEntry[]): BagLine[] {
  const lines: BagLine[] = [];
  for (const entry of entries) {
    const product: Product | undefined = getProductBySlug(entry.slug);
    if (!product) continue;
    const finish = product.finishes.find((item) => item.id === entry.finishId);
    if (!finish) continue;
    lines.push({ product, finish, quantity: entry.quantity });
  }
  return lines;
}

export function getBagCount(entries: readonly StoredBagEntry[]): number {
  return entries.reduce((sum, entry) => sum + entry.quantity, 0);
}

export function getBagSubtotal(lines: readonly BagLine[]): number {
  return lines.reduce(
    (sum, line) => sum + line.product.price * line.quantity,
    0,
  );
}
