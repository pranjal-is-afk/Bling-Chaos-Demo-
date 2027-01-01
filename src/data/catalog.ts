import { withBasePath } from "@/lib/assets";

export const CATEGORIES = [
  "All",
  "Rings",
  "Earrings",
  "Necklaces",
  "Bracelets",
] as const;

export type FilterCategory = (typeof CATEGORIES)[number];
export type ProductCategory = Exclude<FilterCategory, "All">;

export interface FinishOption {
  readonly id: "gold" | "rose-gold" | "silver";
  readonly label: string;
  readonly swatch: string;
}

export interface Product {
  readonly slug: string;
  readonly name: string;
  readonly price: number;
  readonly category: ProductCategory;
  readonly image: string;
  readonly imageAlt: string;
  readonly isBestseller: boolean;
  readonly finishes: readonly [FinishOption, ...FinishOption[]];
  readonly details: {
    readonly material: string;
    readonly size: string;
    readonly care: string;
  };
}

const FINISH_GOLD: FinishOption = {
  id: "gold",
  label: "Gold",
  swatch: "#D5B16D",
};

const FINISH_ROSE_GOLD: FinishOption = {
  id: "rose-gold",
  label: "Rose gold",
  swatch: "#C8817F",
};

const FINISH_SILVER: FinishOption = {
  id: "silver",
  label: "Silver",
  swatch: "#C7C9CE",
};

export const PRODUCTS: readonly Product[] = [
  {
    slug: "aura-star-cuff",
    name: "Aura Star Cuff",
    price: 899,
    category: "Bracelets",
    image: withBasePath("/images/aura-cuff.webp"),
    imageAlt: "Aura Star Cuff open gold bangle bracelet with a four-point star accent",
    isBestseller: true,
    finishes: [FINISH_GOLD, FINISH_ROSE_GOLD, FINISH_SILVER],
    details: {
      material: "18k PVD gold-plated stainless steel, hypoallergenic",
      size: "Open cuff, 58 mm inner diameter (adjustable)",
      care: "Wipe with a soft dry cloth after wear. Safe for daily moisture.",
    },
  },
  {
    slug: "mira-wave-ring",
    name: "Mira Wave Ring",
    price: 549,
    category: "Rings",
    image: withBasePath("/images/mira-wave.webp"),
    imageAlt: "Mira Wave Ring minimalist sculpted gold band",
    isBestseller: true,
    finishes: [FINISH_GOLD, FINISH_ROSE_GOLD, FINISH_SILVER],
    details: {
      material: "316L stainless steel with anti-tarnish plating",
      size: "Available in US sizes 6, 7 and 8",
      care: "Store separately to avoid hairline scratches.",
    },
  },
  {
    slug: "celine-pearl-twist",
    name: "Celine Pearl Twist",
    price: 649,
    category: "Rings",
    image: withBasePath("/images/celine-pearl.webp"),
    imageAlt: "Celine Pearl Twist silver ring with pavé twist band and solitaire pearl",
    isBestseller: true,
    finishes: [FINISH_SILVER, FINISH_GOLD],
    details: {
      material: "Rhodium-finished steel, freshwater pearl and cubic zirconia",
      size: "Available in US sizes 6, 7 and 8",
      care: "Keep away from direct perfume spray to protect pearl lustre.",
    },
  },
  {
    slug: "vela-layered-pearl",
    name: "Vela Layered Pearl",
    price: 949,
    category: "Necklaces",
    image: withBasePath("/images/vela-layered.webp"),
    imageAlt: "Vela Layered Pearl triple-strand silver necklace with single pearl pendant",
    isBestseller: true,
    finishes: [FINISH_SILVER, FINISH_GOLD],
    details: {
      material: "Anti-tarnish plated steel with freshwater pearl drop",
      size: "38 / 42 / 46 cm layered strands with 5 cm extender",
      care: "Clasp shut before storing to keep chains tangle-free.",
    },
  },
  {
    slug: "solace-tennis-bracelet",
    name: "Solace Tennis Bracelet",
    price: 1199,
    category: "Bracelets",
    image: withBasePath("/images/solace-tennis.webp"),
    imageAlt: "Solace Tennis Bracelet silver chain set with clear solitaire stones",
    isBestseller: false,
    finishes: [FINISH_SILVER, FINISH_ROSE_GOLD, FINISH_GOLD],
    details: {
      material: "Hypoallergenic plated steel with bezel-set cubic zirconia",
      size: "17 cm length with box clasp and safety latch",
      care: "Buff stones gently with a damp microfiber cloth and pat dry.",
    },
  },
  {
    slug: "noemi-chain-drops",
    name: "Noemi Chain Drops",
    price: 699,
    category: "Earrings",
    image: withBasePath("/images/noemi-drops.webp"),
    imageAlt: "Noemi Chain Drops elongated double-link gold earrings with pearl drops",
    isBestseller: false,
    finishes: [FINISH_GOLD, FINISH_SILVER],
    details: {
      material: "18k PVD plated titanium posts with freshwater pearls",
      size: "5.2 cm total drop length, lightweight 2.4 g per earring",
      care: "Avoid sleeping in chain drops to prevent kinking.",
    },
  },
  {
    slug: "lira-filigree-drops",
    name: "Lira Filigree Drops",
    price: 649,
    category: "Earrings",
    image: withBasePath("/images/lira-filigree.webp"),
    imageAlt: "Lira Filigree Drops silver openwork teardrop earrings with pavé accents",
    isBestseller: false,
    finishes: [FINISH_SILVER, FINISH_ROSE_GOLD],
    details: {
      material: "Nickel-free rhodium-plated alloy steel and cubic zirconia",
      size: "4.0 cm drop length on French hook ear wires",
      care: "Wipe dry after wear and store flat in a soft pouch.",
    },
  },
  {
    slug: "solenne-star-chain",
    name: "Solenne Star Chain",
    price: 849,
    category: "Necklaces",
    image: withBasePath("/images/solenne-star.webp"),
    imageAlt: "Solenne Star Chain rose gold and gold herringbone necklace with star charm",
    isBestseller: false,
    finishes: [FINISH_ROSE_GOLD, FINISH_GOLD, FINISH_SILVER],
    details: {
      material: "Anti-tarnish plated steel with pavé four-point star charm",
      size: "40 cm flat herringbone chain with 5 cm extender",
      care: "Lay flat when storing so the herringbone links stay smooth.",
    },
  },
];

export function isFilterCategory(value: string): value is FilterCategory {
  return CATEGORIES.some((category) => category === value);
}

export function filterProducts(category: FilterCategory): readonly Product[] {
  if (category === "All") return PRODUCTS;
  return PRODUCTS.filter((product) => product.category === category);
}

export function getBestsellers(): readonly Product[] {
  return PRODUCTS.filter((product) => product.isBestseller);
}

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((product) => product.slug === slug);
}

const INR_FORMATTER = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function formatInr(amount: number): string {
  return INR_FORMATTER.format(amount);
}
