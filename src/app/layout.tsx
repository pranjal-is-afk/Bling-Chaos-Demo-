import type { Metadata } from "next";
import { Caveat, Cormorant_Garamond, Lato } from "next/font/google";
import { Footer } from "@/components/Footer";
import { MotionRoot } from "@/components/MotionRoot";
import { SITE_CONFIG } from "@/config/site";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const lato = Lato({
  variable: "--font-lato",
  subsets: ["latin"],
  weight: ["400", "700"],
});

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  weight: ["500", "600"],
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  process.env.URL ??
  "https://bling-chaos-store.netlify.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${SITE_CONFIG.brandName} — ${SITE_CONFIG.taglineLead} ${SITE_CONFIG.taglineScript} ${SITE_CONFIG.taglineSub}`,
    template: `%s | ${SITE_CONFIG.brandName}`,
  },
  description: SITE_CONFIG.description,
  openGraph: {
    title: SITE_CONFIG.brandName,
    description: SITE_CONFIG.description,
    type: "website",
    images: [{ url: SITE_CONFIG.bannerImage, width: 1600, height: 900 }],
  },
};

export default function RootLayout({ children, modal }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${lato.variable} ${caveat.variable}`}
    >
      <body className="bg-blush font-sans text-ink antialiased">
        <MotionRoot modal={modal} footer={<Footer />}>
          {children}
        </MotionRoot>
      </body>
    </html>
  );
}
