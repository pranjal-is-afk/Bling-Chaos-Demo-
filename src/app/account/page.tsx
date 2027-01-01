import type { Metadata } from "next";
import { Heart, MessageCircle, Package, ShieldCheck } from "lucide-react";
import { buildGeneralWhatsAppUrl } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Account",
  description:
    "Sign in, order tracking, and saved wishlist are currently under development.",
};

const UPCOMING_FEATURES = [
  {
    key: "auth",
    icon: ShieldCheck,
    title: "Sign in & authentication",
    detail:
      "Customer login, saved addresses, and one-tap reordering are under development.",
  },
  {
    key: "orders",
    icon: Package,
    title: "Order tracking",
    detail:
      "Live dispatch and delivery history inside your account are under development.",
  },
  {
    key: "wishlist",
    icon: Heart,
    title: "Saved wishlist",
    detail:
      "Cloud-synced favourites across devices are under development.",
  },
] as const;

export default function AccountPage() {
  const whatsappUrl = buildGeneralWhatsAppUrl(
    "Hi Bling Chaos, I'd like to check on an order or saved piece.",
  );

  return (
    <section
      aria-labelledby="account-heading"
      className="mx-auto max-w-3xl space-y-8"
    >
      <div className="space-y-1.5">
        <h1
          id="account-heading"
          className="font-serif text-[36px] font-medium leading-[1.1] tracking-[-0.02em] text-ink sm:text-[44px]"
        >
          Account
        </h1>
        <p className="text-[15px] text-ink-muted">
          This section requires backend services that are currently under
          development. Orders and support are available directly on WhatsApp.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {UPCOMING_FEATURES.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.key}
              className="raised squircle-tile flex flex-col justify-between gap-5 border border-hairline p-6"
            >
              <span className="pressed inline-flex h-10 w-10 items-center justify-center rounded-full text-ink-muted">
                <Icon className="h-[18px] w-[18px]" strokeWidth={1.5} />
              </span>
              <div className="space-y-2">
                <h2 className="font-serif text-[22px] font-medium leading-tight text-ink">
                  {item.title}
                </h2>
                <p className="text-[13px] leading-relaxed text-ink-muted">
                  {item.detail}
                </p>
                <p className="pt-1 text-[12px] font-medium text-deep-rose">
                  Under development
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="raised squircle-card flex flex-col items-start justify-between gap-4 border border-hairline p-6 sm:flex-row sm:items-center sm:p-8">
        <div className="space-y-1">
          <p className="text-[16px] font-medium text-ink">
            Need help with an existing order?
          </p>
          <p className="text-[14px] text-ink-muted">
            Message us on WhatsApp and we&apos;ll share your status right away.
          </p>
        </div>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="focus-ring inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-deep-rose px-6 text-[14px] font-medium text-white transition-[background-color,transform] duration-150 hover:bg-deep-rose-hover active:scale-[0.98]"
        >
          <MessageCircle className="h-[18px] w-[18px]" strokeWidth={1.5} />
          <span>Ask on WhatsApp</span>
        </a>
      </div>
    </section>
  );
}
