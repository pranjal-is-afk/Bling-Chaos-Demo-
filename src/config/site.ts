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
  instagramUrl: "",
  email: "hello@blingchaos.example",
  shopAddress: "Studio address placeholder (update in src/config/site.ts)",
  shopHours: "Hours placeholder (e.g. Tue–Sun, 11 am – 7 pm)",
  currencySymbol: "₹",
  nav: [
    { label: "Shop", href: "/shop" },
    { label: "Custom", href: "/custom" },
    { label: "Contact", href: "/contact" },
  ] as const,
  promises: [
    { key: "hypoallergenic", label: "Hypoallergenic" },
    { key: "affordable", label: "Affordable" },
    { key: "anti-tarnish", label: "Anti-tarnish" },
  ] as const,
  bannerImage: "/images/model-banner.webp",
} as const;
