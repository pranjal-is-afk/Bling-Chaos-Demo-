import { notFound } from "next/navigation";
import { ProductModal } from "@/components/ProductModal";
import { PRODUCTS, getProductBySlug } from "@/data/catalog";

export function generateStaticParams() {
  return PRODUCTS.map((product) => ({ slug: product.slug }));
}

export default async function InterceptedProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  return <ProductModal product={product} />;
}
