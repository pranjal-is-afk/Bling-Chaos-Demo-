"use client";

import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { SITE_CONFIG } from "@/config/site";

type TransitionPhase = "idle" | "closing" | "spinning" | "opening";

interface TransitionContextValue {
  readonly navigate: (href: string) => void;
  readonly isTransitioning: boolean;
}

const TransitionContext = createContext<TransitionContextValue | null>(null);

const EASE_BC = [0.22, 1, 0.36, 1] as const;
const CLOSE_MS = 450;
const FLICK_SPIN_MS = 320;
const FLICK_PAUSE_MS = 180;
const OPEN_MS = 550;
// Aperture diameter = 96px; SVG viewBox 120x120 with r=48 renders an exact 96px bangle hugging the edge.
const APERTURE_SIZE = 96;
const EXPANDED_SCALE = 30;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function preloadImage(src: string, timeoutMs = 1200): Promise<void> {
  return new Promise((resolve) => {
    const img = new window.Image();
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      resolve();
    };
    const timer = window.setTimeout(finish, timeoutMs);
    img.onload = finish;
    img.onerror = finish;
    img.src = src;
    if (img.complete) finish();
  });
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function normalizeRoutePath(href: string): string {
  const [withoutHash] = href.split("#");
  const [pathOnly] = (withoutHash ?? "").split("?");
  const cleaned = pathOnly?.replace(/\/+$/, "") ?? "";
  return cleaned.length > 0 ? cleaned : "/";
}

export function TransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [phase, setPhase] = useState<TransitionPhase>("idle");
  const [reducedFade, setReducedFade] = useState(false);
  const busyRef = useRef(false);
  const bootRanRef = useRef(false);

  // First-load ring loader: waits for page + still bracelet photo (not the 3D scene)
  useEffect(() => {
    if (bootRanRef.current) return;
    bootRanRef.current = true;

    if (prefersReducedMotion()) {
      return;
    }

    let cancelled = false;
    busyRef.current = true;

    queueMicrotask(() => {
      if (!cancelled) setPhase("spinning");
    });

    const minSpin = delay(FLICK_SPIN_MS + FLICK_PAUSE_MS + 220);
    const heroReady = preloadImage(SITE_CONFIG.heroStillImage);

    Promise.all([minSpin, heroReady]).then(() => {
      if (cancelled) return;
      setPhase("opening");
      window.setTimeout(() => {
        if (cancelled) return;
        setPhase("idle");
        busyRef.current = false;
      }, OPEN_MS);
    });

    return () => {
      cancelled = true;
      busyRef.current = false;
    };
  }, []);

  const navigate = useCallback(
    (href: string) => {
      if (
        href.startsWith("http") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:")
      ) {
        window.location.href = href;
        return;
      }

      const targetPath = normalizeRoutePath(href);
      const currentPath = normalizeRoutePath(pathname);
      const hasHash = href.includes("#");
      const samePath = targetPath === currentPath;

      if (samePath && hasHash) {
        const hashId = href.split("#")[1];
        const target = hashId ? document.getElementById(hashId) : null;
        target?.scrollIntoView({
          behavior: prefersReducedMotion() ? "auto" : "smooth",
        });
        return;
      }

      if (samePath && !href.includes("?")) {
        window.scrollTo({
          top: 0,
          behavior: prefersReducedMotion() ? "auto" : "smooth",
        });
        return;
      }

      if (busyRef.current) return;

      if (prefersReducedMotion()) {
        setReducedFade(true);
        window.setTimeout(() => {
          router.push(href);
          window.setTimeout(() => setReducedFade(false), 180);
        }, 120);
        return;
      }

      busyRef.current = true;
      setPhase("closing");

      window.setTimeout(() => {
        router.push(href);
        setPhase("spinning");

        window.setTimeout(() => {
          setPhase("opening");
          window.setTimeout(() => {
            setPhase("idle");
            busyRef.current = false;
          }, OPEN_MS);
        }, FLICK_SPIN_MS + FLICK_PAUSE_MS);
      }, CLOSE_MS);
    },
    [pathname, router],
  );

  const value = useMemo<TransitionContextValue>(
    () => ({ navigate, isTransitioning: phase !== "idle" || reducedFade }),
    [navigate, phase, reducedFade],
  );

  const targetScale = phase === "closing" || phase === "spinning" ? 1 : EXPANDED_SCALE;
  const apertureDuration =
    phase === "closing"
      ? CLOSE_MS / 1000
      : phase === "opening"
        ? OPEN_MS / 1000
        : 0.01;

  return (
    <TransitionContext.Provider value={value}>
      {children}

      {/* Reduced-motion cross-fade */}
      <AnimatePresence>
        {reducedFade && (
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="pointer-events-none fixed inset-0 z-[90] bg-blush"
          />
        )}
      </AnimatePresence>

      {/* Single seamless rose-gold aperture + one aligned white bangle/sparkle ring */}
      <AnimatePresence>
        {phase !== "idle" && (
          <div
            aria-hidden="true"
            className={`fixed inset-0 z-[90] overflow-hidden ${
              phase === "opening" ? "pointer-events-none" : "pointer-events-auto"
            }`}
          >
            {/* Pure borderless rose-gold hole cutout so no second inner circle or fat border appears */}
            <motion.div
              initial={{ scale: phase === "spinning" ? 1 : EXPANDED_SCALE }}
              animate={{ scale: targetScale }}
              transition={{ duration: apertureDuration, ease: EASE_BC }}
              style={{
                width: APERTURE_SIZE,
                height: APERTURE_SIZE,
                boxShadow: "0 0 0 160vmax #c8817f",
              }}
              className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
            />

            {/* Single crisp bangle ring (r=48 in 120px box = exact 96px diameter) scaling in lockstep */}
            <motion.div
              initial={{ scale: phase === "spinning" ? 1 : EXPANDED_SCALE }}
              animate={{ scale: targetScale }}
              transition={{ duration: apertureDuration, ease: EASE_BC }}
              className="pointer-events-none fixed left-1/2 top-1/2 h-[120px] w-[120px] -translate-x-1/2 -translate-y-1/2"
            >
              <motion.svg
                viewBox="0 0 120 120"
                className="h-full w-full text-white"
                fill="none"
                animate={
                  phase === "spinning" ? { rotate: [0, 360, 360] } : { rotate: 0 }
                }
                transition={
                  phase === "spinning"
                    ? {
                        duration: (FLICK_SPIN_MS + FLICK_PAUSE_MS) / 1000,
                        times: [
                          0,
                          FLICK_SPIN_MS / (FLICK_SPIN_MS + FLICK_PAUSE_MS),
                          1,
                        ],
                        ease: [EASE_BC, "linear"],
                        repeat: Infinity,
                      }
                    : { duration: 0.2 }
                }
              >
                <circle
                  cx="60"
                  cy="60"
                  r="48"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  vectorEffect="non-scaling-stroke"
                />
                {/* Single four-point sparkle from the Bling Chaos logo resting on the rim */}
                <path
                  d="M60 3 Q61.8 11 70 12 Q61.8 13 60 21 Q58.2 13 50 12 Q58.2 11 60 3 Z"
                  fill="currentColor"
                />
              </motion.svg>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </TransitionContext.Provider>
  );
}

export function useRingTransition(): TransitionContextValue {
  const ctx = useContext(TransitionContext);
  if (!ctx) {
    throw new Error("useRingTransition must be used inside TransitionProvider");
  }
  return ctx;
}
