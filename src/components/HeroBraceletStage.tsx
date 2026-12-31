"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { TransitionLink } from "@/components/TransitionLink";
import { SITE_CONFIG } from "@/config/site";

gsap.registerPlugin(ScrollTrigger);

const BraceletCanvas = dynamic(
  () => import("@/components/BraceletCanvas").then((mod) => mod.BraceletCanvas),
  { ssr: false },
);

const PROMISE_STEPS = [
  { key: "anti-tarnish", label: "Anti-tarnish" },
  { key: "hypoallergenic", label: "Hypoallergenic" },
  { key: "affordable", label: "Affordable" },
] as const;

export function HeroBraceletStage() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const pinRef = useRef<HTMLDivElement | null>(null);
  const headlineRef = useRef<HTMLDivElement | null>(null);
  const visualWrapRef = useRef<HTMLDivElement | null>(null);
  const stillFallbackRef = useRef<HTMLDivElement | null>(null);
  const promiseRefs = useRef<(HTMLParagraphElement | null)[]>([]);
  const scrollHintRef = useRef<HTMLParagraphElement | null>(null);
  const scrollProgressRef = useRef(0);

  const [webglReady, setWebglReady] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const handleReady = useCallback(() => setWebglReady(true), []);
  const handleUnavailable = useCallback(() => setWebglUnavailable(true), []);

  useEffect(() => {
    const section = sectionRef.current;
    const pin = pinRef.current;
    if (!section || !pin) return;

    const mm = gsap.matchMedia();

    mm.add(
      {
        motionOk: "(prefers-reduced-motion: no-preference)",
        isDesktop: "(min-width: 768px)",
      },
      (context) => {
        const { motionOk, isDesktop } = context.conditions ?? {};
        if (!motionOk) {
          scrollProgressRef.current = 0;
          return;
        }

        const headline = headlineRef.current;
        const visual = visualWrapRef.current;
        const hint = scrollHintRef.current;
        const [p0, p1, p2] = promiseRefs.current;

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.65,
            onUpdate: (self) => {
              scrollProgressRef.current = self.progress;
              // Mirror smooth subtle transforms onto the still fallback if WebGL isn't active
              const still = stillFallbackRef.current;
              if (still) {
                const p = self.progress;
                const scale = p < 0.75 ? 1 + p * 0.22 : 1.165 - (p - 0.75) * 1.9;
                const rot = p * 22;
                gsap.set(still, { scale, rotation: rot });
              }
            },
          },
        });

        if (hint) {
          tl.to(hint, { opacity: 0, y: -8, duration: 0.1 }, 0);
        }

        if (headline) {
          tl.to(headline, { opacity: 0, y: -24, duration: 0.22 }, 0.08);
        }

        if (visual) {
          // Moves from right column (desktop) or top (mobile) into the dead center without clipping
          tl.to(
            visual,
            {
              xPercent: isDesktop ? -46 : 0,
              y: isDesktop ? 0 : "8vh",
              scale: isDesktop ? 1.04 : 1.0,
              duration: 0.28,
              ease: "power2.inOut",
            },
            0.12,
          );
          // Hand off toward the first bestseller tile at the bottom of the sequence
          tl.to(
            visual,
            {
              xPercent: isDesktop ? -68 : -22,
              y: isDesktop ? "34vh" : "30vh",
              scale: isDesktop ? 0.56 : 0.48,
              opacity: 0.12,
              duration: 0.22,
              ease: "power2.in",
            },
            0.78,
          );
        }

        // One at a time with full-opacity plateaus: Anti-tarnish -> Hypoallergenic -> Affordable
        if (p0) {
          tl.fromTo(
            p0,
            { opacity: 0, y: 12 },
            { opacity: 1, y: 0, duration: 0.04 },
            0.38,
          )
            .to(p0, { opacity: 1, duration: 0.08 }, 0.42)
            .to(p0, { opacity: 0, y: -10, duration: 0.04 }, 0.5);
        }
        if (p1) {
          tl.fromTo(
            p1,
            { opacity: 0, y: 12 },
            { opacity: 1, y: 0, duration: 0.04 },
            0.53,
          )
            .to(p1, { opacity: 1, duration: 0.08 }, 0.57)
            .to(p1, { opacity: 0, y: -10, duration: 0.04 }, 0.65);
        }
        if (p2) {
          tl.fromTo(
            p2,
            { opacity: 0, y: 12 },
            { opacity: 1, y: 0, duration: 0.04 },
            0.68,
          )
            .to(p2, { opacity: 1, duration: 0.08 }, 0.72)
            .to(p2, { opacity: 0, y: -10, duration: 0.04 }, 0.8);
        }

        return () => {
          tl.kill();
        };
      },
    );

    return () => {
      mm.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="Hero showcase"
      className="relative -mt-4 h-[240svh] sm:-mt-6 motion-reduce:h-auto"
    >
      <div
        ref={pinRef}
        className="sticky top-20 flex h-[calc(100svh-88px)] flex-col justify-start overflow-hidden pb-6 pt-2 motion-reduce:static motion-reduce:h-auto motion-reduce:py-10 md:top-0 md:h-[100svh] md:flex-row md:items-center md:justify-center md:pt-14"
      >
        {/* Text block sits left on desktop and below the bracelet on mobile */}
        <div
          ref={headlineRef}
          className="relative z-10 order-2 flex flex-col items-start gap-4 px-2 pt-0 md:order-1 md:w-[48%] md:gap-6 md:pr-8"
        >
          <div className="space-y-1">
            <h1 className="font-serif text-[46px] font-medium leading-[0.94] tracking-[-0.025em] text-ink sm:text-[64px] lg:text-[78px]">
              <span className="block">{SITE_CONFIG.taglineLead}</span>
              <span className="font-script block pl-1 text-[58px] font-medium leading-[0.86] tracking-normal text-deep-rose sm:text-[78px] lg:text-[94px]">
                {SITE_CONFIG.taglineScript}
              </span>
            </h1>
            <p className="pt-2 text-[16px] tracking-[0.02em] text-ink-muted sm:pt-3 sm:text-[19px]">
              {SITE_CONFIG.taglineSub}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <TransitionLink
              href="/shop"
              id="hero-shop-cta"
              className="focus-ring inline-flex h-12 items-center gap-2 rounded-full bg-deep-rose px-7 text-[15px] font-medium text-white transition-[background-color,transform] duration-150 hover:bg-deep-rose-hover active:scale-[0.98]"
            >
              <span>Shop</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </TransitionLink>

            <TransitionLink
              href="/custom"
              className="focus-ring raised-sm inline-flex h-12 items-center rounded-full px-6 text-[15px] font-medium text-ink transition-[background-color,transform] duration-150 hover:bg-baby-pink/35 active:scale-[0.98]"
            >
              Custom order
            </TransitionLink>
          </div>

          {/* Static promises fallback solely under reduced motion */}
          <ul className="hidden flex-wrap gap-x-5 gap-y-2 pt-2 text-[14px] text-ink-muted motion-reduce:flex">
            {PROMISE_STEPS.map((item) => (
              <li key={item.key}>{item.label}</li>
            ))}
          </ul>
        </div>

        {/* Gold bracelet visual stage: sits on top on mobile and right half on desktop */}
        <div
          ref={visualWrapRef}
          className="relative order-1 flex h-[36svh] w-full items-center justify-center md:order-2 md:h-[72svh] md:w-[52%]"
        >
          {/* Still bracelet photo renders immediately for fast LCP while 3D hydrates */}
          <div
            ref={stillFallbackRef}
            className={`pointer-events-none absolute inset-0 flex items-center justify-center transition-opacity duration-500 ${
              webglReady && !webglUnavailable ? "opacity-0" : "opacity-100"
            }`}
          >
            <div className="raised squircle-card relative aspect-square w-[min(78vw,340px)] overflow-hidden border border-hairline md:w-[min(42vw,420px)]">
              <Image
                src={SITE_CONFIG.heroStillImage}
                alt="Aura Star Cuff gold bracelet"
                fill
                sizes="(max-width: 767px) 340px, 420px"
                priority
                className="object-cover"
              />
            </div>
          </div>

          {!webglUnavailable && (
            <div
              className={`relative h-full w-full transition-opacity duration-500 ${
                webglReady ? "opacity-100" : "opacity-0"
              }`}
            >
              <BraceletCanvas
                scrollProgressRef={scrollProgressRef}
                onReady={handleReady}
                onUnavailable={handleUnavailable}
              />
            </div>
          )}
        </div>

        {/* Single-at-a-time promise callouts during the tilted bracelet scroll phase */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-[14svh] z-20 flex justify-center px-6 motion-reduce:hidden"
        >
          {PROMISE_STEPS.map((step, index) => (
            <p
              key={step.key}
              ref={(el) => {
                promiseRefs.current[index] = el;
              }}
              className="absolute font-serif text-[36px] font-medium leading-none tracking-[-0.02em] text-ink opacity-0 sm:text-[48px]"
            >
              {step.label}
            </p>
          ))}
        </div>

        <p
          ref={scrollHintRef}
          className="pointer-events-none absolute bottom-6 left-1/2 z-10 -translate-x-1/2 text-[12px] text-ink-muted motion-reduce:hidden"
        >
          Scroll to turn
        </p>
      </div>
    </section>
  );
}
