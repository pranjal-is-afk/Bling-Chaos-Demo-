import { SITE_CONFIG } from "@/config/site";
import { formatInr, type FinishOption, type Product } from "@/data/catalog";

export interface BagLine {
  readonly product: Product;
  readonly finish: FinishOption;
  readonly quantity: number;
}

function toWhatsAppUrl(message: string): string {
  return `https://wa.me/${SITE_CONFIG.whatsapp.number}?text=${encodeURIComponent(message)}`;
}

export function buildProductWhatsAppUrl(
  product: Product,
  finish: FinishOption,
): string {
  const lines = [
    `Hi ${SITE_CONFIG.brandName}, I'd like to ask about:`,
    `${product.name} (${finish.label}) - ${formatInr(product.price)}`,
  ];
  return toWhatsAppUrl(lines.join("\n"));
}

export function buildBagWhatsAppUrl(items: readonly BagLine[]): string {
  if (items.length === 0) {
    return toWhatsAppUrl(`Hi ${SITE_CONFIG.brandName}, I'd like to place an order.`);
  }

  const lines = items.map((item) => {
    const lineTotal = item.product.price * item.quantity;
    const qtySuffix = item.quantity > 1 ? ` x${item.quantity}` : "";
    return `- ${item.product.name} (${item.finish.label})${qtySuffix} - ${formatInr(lineTotal)}`;
  });

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  );

  return toWhatsAppUrl(
    [
      `Hi ${SITE_CONFIG.brandName}, I'd like to order:`,
      "",
      ...lines,
      "",
      `Total: ${formatInr(subtotal)}`,
    ].join("\n"),
  );
}

export function buildGeneralWhatsAppUrl(note?: string): string {
  return toWhatsAppUrl(
    note ?? `Hi ${SITE_CONFIG.brandName}, I have a question about your jewellery.`,
  );
}
