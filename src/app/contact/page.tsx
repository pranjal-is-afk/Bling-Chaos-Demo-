import type { Metadata } from "next";
import { AtSign, Mail, MapPin, MessageCircle, Truck } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { buildGeneralWhatsAppUrl } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Contact",
  description: "Reach Bling Chaos on WhatsApp, Instagram, or email.",
};

export default function ContactPage() {
  const whatsappUrl = buildGeneralWhatsAppUrl();

  return (
    <section
      aria-labelledby="contact-heading"
      className="mx-auto max-w-3xl space-y-8"
    >
      <div className="space-y-1.5">
        <h1
          id="contact-heading"
          className="font-serif text-[36px] font-medium leading-[1.1] tracking-[-0.02em] text-ink sm:text-[44px]"
        >
          Contact
        </h1>
        <p className="text-[15px] text-ink-muted">
          Orders, sizing questions, and custom enquiries are handled directly on
          WhatsApp.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="focus-ring flex flex-col justify-between gap-8 rounded-[24px] bg-deep-rose p-6 text-white transition-[background-color,transform] duration-150 hover:bg-deep-rose-hover active:scale-[0.98]"
        >
          <MessageCircle className="h-5 w-5" strokeWidth={1.5} />
          <div className="space-y-1">
            <p className="text-[17px] font-medium">WhatsApp</p>
            <p className="tabular-nums text-[13px] text-white/90">
              {SITE_CONFIG.whatsapp.display}
            </p>
          </div>
        </a>

        <div className="raised squircle-tile flex flex-col justify-between gap-8 border border-hairline p-6">
          <AtSign className="h-5 w-5 text-ink-muted" strokeWidth={1.5} />
          <div className="space-y-1">
            <p className="text-[17px] font-medium text-ink">Instagram</p>
            <p className="break-all text-[13px] text-ink-muted">
              {SITE_CONFIG.instagramHandle}
            </p>
          </div>
        </div>

        <div className="raised squircle-tile flex flex-col justify-between gap-8 border border-hairline p-6">
          <Mail className="h-5 w-5 text-ink-muted" strokeWidth={1.5} />
          <div className="space-y-1">
            <p className="text-[17px] font-medium text-ink">Email</p>
            <p className="break-all text-[13px] text-ink-muted">
              {SITE_CONFIG.email}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="raised squircle-tile flex items-start gap-4 border border-hairline p-6">
          <MapPin
            className="mt-0.5 h-5 w-5 shrink-0 text-ink-muted"
            strokeWidth={1.5}
          />
          <div className="space-y-1.5">
            <p className="text-[15px] font-medium text-ink">Shop location</p>
            <p className="text-[14px] leading-relaxed text-ink-muted">
              {SITE_CONFIG.shopAddress}
            </p>
            <p className="text-[13px] text-ink-muted">{SITE_CONFIG.shopHours}</p>
          </div>
        </div>

        <div className="raised squircle-tile flex items-start gap-4 border border-hairline p-6">
          <Truck
            className="mt-0.5 h-5 w-5 shrink-0 text-ink-muted"
            strokeWidth={1.5}
          />
          <div className="space-y-1.5">
            <p className="text-[15px] font-medium text-ink">
              Shipping and returns
            </p>
            <p className="text-[13px] leading-relaxed text-ink-muted">
              {SITE_CONFIG.shippingTerms}
            </p>
            <p className="text-[13px] leading-relaxed text-ink-muted">
              {SITE_CONFIG.returnTerms}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
