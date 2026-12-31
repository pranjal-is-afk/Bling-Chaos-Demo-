import type { Metadata } from "next";
import { Suspense } from "react";
import { CustomWizard } from "@/components/CustomWizard";

export const metadata: Metadata = {
  title: "Custom",
  description: "Request a one-off custom jewellery design over WhatsApp.",
};

export default function CustomPage() {
  return (
    <section aria-labelledby="custom-heading" className="space-y-8">
      <div className="mx-auto max-w-2xl space-y-1.5">
        <h1
          id="custom-heading"
          className="font-serif text-[36px] font-medium leading-[1.1] tracking-[-0.02em] text-ink sm:text-[44px]"
        >
          Custom orders
        </h1>
        <p className="text-[15px] text-ink-muted">
          Four short steps to share a one-off design idea on WhatsApp.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="raised squircle-card mx-auto h-96 max-w-2xl border border-hairline" />
        }
      >
        <CustomWizard />
      </Suspense>
    </section>
  );
}
