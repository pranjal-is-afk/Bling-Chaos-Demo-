import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { ProductCardView } from "@/components/ProductCardView";
import { TransitionLink } from "@/components/TransitionLink";
import { SITE_CONFIG } from "@/config/site";
import { PRODUCTS, formatInr, getProductBySlug } from "@/data/catalog";

export function generateStaticParams() {
  return PRODUCTS.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) {
    return { title: "Piece not found" };
  }

  const summary = `${formatInr(product.price)} · ${product.details.material}`;
  return {
    title: product.name,
    description: summary,
    openGraph: {
      title: `${product.name} — ${SITE_CONFIG.brandName}`,
      description: summary,
      type: "website",
      images: [
        {
          url: product.image,
          width: 960,
          height: 960,
          alt: product.imageAlt,
        },
      ],
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  return (
    <div className="space-y-6">
      <TransitionLink
        href="/shop"
        className="focus-ring inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[14px] text-ink-muted transition-colors duration-150 hover:bg-baby-pink/35 hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
        <span>Back to shop</span>
      </TransitionLink>

      <ProductCardView product={product} isModal={false} />
    </div>
  );
}
