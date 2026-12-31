import type { Metadata } from "next";
import { MessageCircle } from "lucide-react";
import { buildGeneralWhatsAppUrl } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Custom",
  description: "Request a one-off custom jewellery design over WhatsApp.",
};

export default function CustomPage() {
  const url = buildGeneralWhatsAppUrl(
    "Hi Bling Chaos, I'd like to discuss a custom jewellery design.",
  );

  return (
    <section
      aria-labelledby="custom-heading"
      className="raised squircle-card mx-auto max-w-2xl space-y-6 border border-hairline p-8 sm:p-10"
    >
      <div className="space-y-2">
        <h1
          id="custom-heading"
          className="font-serif text-[36px] font-medium leading-[1.1] tracking-[-0.02em] text-ink sm:text-[42px]"
        >
          Custom orders
        </h1>
        <p className="text-[15px] leading-relaxed text-ink-muted">
          The four-step custom request form arrives in Phase 4. Until then,
          send your idea, reference photos, and budget directly on WhatsApp.
        </p>
      </div>

      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="focus-ring inline-flex h-12 items-center gap-2.5 rounded-full bg-deep-rose px-6 text-[15px] font-medium text-white transition-[background-color,transform] duration-150 hover:bg-deep-rose-hover active:scale-[0.98]"
      >
        <MessageCircle className="h-[18px] w-[18px]" strokeWidth={1.5} />
        <span>Start a custom chat</span>
      </a>
    </section>
  );
}
