import { withBasePath } from "@/lib/assets";

export const SITE_CONFIG = {
  brandName: "Bling Chaos",
  taglineLead: "Find your",
  taglineScript: "chaos.",
  taglineSub: "We'll bling it.",
  description:
    "Affordable, hypoallergenic, anti-tarnish everyday jewellery. Order directly on WhatsApp.",
  whatsapp: {
    number: "919685532211",
    display: "+91 96855 32211",
  },
  // Placeholders requested until Bling Chaos supplies final store details
  instagramHandle: "@blingchaos.placeholder",
  email: "hello@blingchaos.example",
  shopAddress: "Studio address placeholder (update in src/config/site.ts)",
  shopHours: "Hours placeholder (e.g. Tue–Sun, 11 am – 7 pm)",
  shippingTerms:
    "Shipping placeholder — dispatch timelines, charges, and tracking details will be added here.",
  returnTerms:
    "Returns placeholder — exchange window and damaged-item policy will be added here.",
  currencySymbol: "₹",
  heroStillImage: withBasePath("/images/aura-cuff.webp"),
  bannerImage: withBasePath("/images/model-banner.webp"),
  nav: [
    { label: "Shop", href: "/shop" },
    { label: "Collections", href: "/#collections" },
    { label: "Custom", href: "/custom" },
    { label: "Contact", href: "/contact" },
  ] as const,
  promises: [
    {
      key: "anti-tarnish",
      label: "Anti-tarnish",
      detail: "PVD and rhodium finishes built to handle daily wear and light moisture.",
    },
    {
      key: "hypoallergenic",
      label: "Hypoallergenic",
      detail: "Nickel-free 316L stainless steel and titanium posts made for sensitive skin.",
    },
    {
      key: "affordable",
      label: "Affordable",
      detail: "Everyday designs priced transparently in rupees without retail mark-ups.",
    },
  ] as const,
  customBudgets: [
    "Under ₹1,000",
    "₹1,000 – ₹2,500",
    "₹2,500 – ₹5,000",
    "₹5,000+",
  ] as const,
  categoryCards: [
    {
      category: "Rings",
      image: withBasePath("/images/mira-wave.webp"),
      alt: "Sculpted gold wave ring",
    },
    {
      category: "Earrings",
      image: withBasePath("/images/noemi-drops.webp"),
      alt: "Gold pearl chain drop earrings",
    },
    {
      category: "Necklaces",
      image: withBasePath("/images/vela-layered.webp"),
      alt: "Layered silver pearl necklace",
    },
    {
      category: "Bracelets",
      image: withBasePath("/images/aura-cuff.webp"),
      alt: "Open gold star cuff bracelet",
    },
  ] as const,
} as const;
