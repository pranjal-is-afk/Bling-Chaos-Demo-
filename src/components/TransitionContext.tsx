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

const CLOSED_R = 48;
const CLOSE_MS = 460;
const FLICK_SPIN_MS = 380;
const FLICK_PAUSE_MS = 140;
const OPEN_MS = 560;
const ROSE_GOLD = "#c8817f";

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeOutQuart(t: number): number {
  return 1 - Math.pow(1 - t, 4);
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function preloadImage(src: string, timeoutMs = 1100): Promise<void> {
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

function normalizeRoutePath(href: string): string {
  const [withoutHash] = href.split("#");
  const [pathOnly] = (withoutHash ?? "").split("?");
  const cleaned = pathOnly?.replace(/\/+$/, "") ?? "";
  return cleaned.length > 0 ? cleaned : "/";
}

function readViewport(): { width: number; height: number } {
  if (typeof window === "undefined") return { width: 1440, height: 900 };
  return { width: window.innerWidth, height: window.innerHeight };
}

export function TransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [phase, setPhase] = useState<TransitionPhase>("idle");
  const [reducedFade, setReducedFade] = useState(false);
  const [viewport, setViewport] = useState({ width: 1440, height: 900 });

  const busyRef = useRef(false);
  const bootRanRef = useRef(false);
  const runIdRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const viewportRef = useRef({ width: 1440, height: 900 });

  const maskCircleRef = useRef<SVGCircleElement | null>(null);
  const ringCircleRef = useRef<SVGCircleElement | null>(null);
  const sparkleRef = useRef<SVGPathElement | null>(null);
  const ringGroupRef = useRef<SVGGElement | null>(null);

  const stopRaf = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  // Writes directly to the single SVG mask + bangle + rim sparkle for crisp 60fps frames with constant stroke width.
  const applyFrame = useCallback((radius: number, angleDeg: number, opacity = 1) => {
    const { width, height } = viewportRef.current;
    const cx = width / 2;
    const cy = height / 2;
    const r = Math.max(0, radius);
    const rad = (angleDeg * Math.PI) / 180;
    const sx = cx + r * Math.sin(rad);
    const sy = cy - r * Math.cos(rad);

    if (maskCircleRef.current) {
      maskCircleRef.current.setAttribute("cx", String(cx));
      maskCircleRef.current.setAttribute("cy", String(cy));
      maskCircleRef.current.setAttribute("r", r.toFixed(2));
    }
    if (ringCircleRef.current) {
      ringCircleRef.current.setAttribute("cx", String(cx));
      ringCircleRef.current.setAttribute("cy", String(cy));
      ringCircleRef.current.setAttribute("r", r.toFixed(2));
    }
    if (sparkleRef.current) {
      sparkleRef.current.setAttribute(
        "transform",
        `translate(${sx.toFixed(2)} ${sy.toFixed(2)}) rotate(${angleDeg.toFixed(2)})`,
      );
    }
    if (ringGroupRef.current) {
      ringGroupRef.current.style.opacity = opacity.toFixed(3);
    }
  }, []);

  const tween = useCallback(
    (
      runId: number,
      durationMs: number,
      onProgress: (t: number) => void,
    ): Promise<boolean> => {
      return new Promise((resolve) => {
        const start = performance.now();
        const step = (now: number) => {
          if (runIdRef.current !== runId) {
            resolve(false);
            return;
          }
          const t = Math.min(1, (now - start) / durationMs);
          onProgress(t);
          if (t < 1) {
            rafRef.current = window.requestAnimationFrame(step);
          } else {
            rafRef.current = null;
            resolve(true);
          }
        };
        rafRef.current = window.requestAnimationFrame(step);
      });
    },
    [],
  );

  const waitFrames = useCallback(
    (runId: number, count = 1): Promise<boolean> => {
      return new Promise((resolve) => {
        let remaining = count;
        const tick = () => {
          if (runIdRef.current !== runId) {
            resolve(false);
            return;
          }
          remaining -= 1;
          if (remaining <= 0) {
            resolve(true);
          } else {
            rafRef.current = window.requestAnimationFrame(tick);
          }
        };
        rafRef.current = window.requestAnimationFrame(tick);
      });
    },
    [],
  );

  const syncViewport = useCallback(() => {
    const next = readViewport();
    viewportRef.current = next;
    setViewport(next);
    return next;
  }, []);

  const getMaxRadius = useCallback(() => {
    const { width, height } = viewportRef.current;
    return Math.hypot(width, height) / 2 + 48;
  }, []);

  useEffect(() => {
    if (phase === "idle") return;
    const onResize = () => {
      syncViewport();
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [phase, syncViewport]);

  // First-load ring loader: waits for page + still bracelet photo while completing full turns without snapping.
  useEffect(() => {
    if (bootRanRef.current) return;
    bootRanRef.current = true;
    if (prefersReducedMotion()) return;

    const runId = ++runIdRef.current;
    busyRef.current = true;

    let heroLoaded = false;
    void preloadImage(SITE_CONFIG.heroStillImage).then(() => {
      heroLoaded = true;
    });

    const runBoot = async () => {
      syncViewport();
      setPhase("spinning");
      const mounted = await waitFrames(runId, 1);
      if (!mounted) return;
      applyFrame(CLOSED_R, 0, 1);

      let turns = 0;
      while (runIdRef.current === runId) {
        const okSpin = await tween(runId, FLICK_SPIN_MS, (t) => {
          applyFrame(CLOSED_R, easeOutQuart(t) * 360, 1);
        });
        if (!okSpin) return;
        turns += 1;

        const okPause = await tween(runId, FLICK_PAUSE_MS, () => {
          applyFrame(CLOSED_R, 0, 1);
        });
        if (!okPause) return;

        if (heroLoaded || turns >= 2) break;
      }

      setPhase("opening");
      const maxR = getMaxRadius();
      const okOpen = await tween(runId, OPEN_MS, (t) => {
        const e = easeOutCubic(t);
        const radius = CLOSED_R + (maxR - CLOSED_R) * e;
        const opacity = t > 0.65 ? Math.max(0, 1 - (t - 0.65) / 0.35) : 1;
        applyFrame(radius, e * 42, opacity);
      });
      if (!okOpen) return;

      setPhase("idle");
      busyRef.current = false;
    };

    queueMicrotask(() => {
      if (runIdRef.current === runId) {
        void runBoot();
      }
    });

    return () => {
      runIdRef.current += 1;
      stopRaf();
      busyRef.current = false;
    };
  }, [applyFrame, getMaxRadius, stopRaf, syncViewport, tween, waitFrames]);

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

      const runId = ++runIdRef.current;
      busyRef.current = true;
      syncViewport();
      const maxR = getMaxRadius();

      const runNav = async () => {
        setPhase("closing");
        const mounted = await waitFrames(runId, 1);
        if (!mounted) return;
        applyFrame(maxR, -42, 0.35);

        const okClose = await tween(runId, CLOSE_MS, (t) => {
          const e = easeInOutCubic(t);
          const radius = maxR - (maxR - CLOSED_R) * e;
          const opacity = Math.min(1, 0.35 + t * 1.4);
          applyFrame(radius, -42 * (1 - e), opacity);
        });
        if (!okClose) return;

        setPhase("spinning");
        router.push(href);

        const okSpin = await tween(runId, FLICK_SPIN_MS, (t) => {
          applyFrame(CLOSED_R, easeOutQuart(t) * 360, 1);
        });
        if (!okSpin) return;

        const okPause = await tween(runId, FLICK_PAUSE_MS, () => {
          applyFrame(CLOSED_R, 0, 1);
        });
        if (!okPause) return;

        setPhase("opening");
        const openMaxR = getMaxRadius();
        const okOpen = await tween(runId, OPEN_MS, (t) => {
          const e = easeOutCubic(t);
          const radius = CLOSED_R + (openMaxR - CLOSED_R) * e;
          const opacity = t > 0.65 ? Math.max(0, 1 - (t - 0.65) / 0.35) : 1;
          applyFrame(radius, e * 42, opacity);
        });
        if (!okOpen) return;

        setPhase("idle");
        busyRef.current = false;
      };

      void runNav();
    },
    [applyFrame, getMaxRadius, pathname, router, syncViewport, tween, waitFrames],
  );

  const value = useMemo<TransitionContextValue>(
    () => ({ navigate, isTransitioning: phase !== "idle" || reducedFade }),
    [navigate, phase, reducedFade],
  );

  const cx = viewport.width / 2;
  const cy = viewport.height / 2;
  const initialR =
    phase === "closing" ? Math.hypot(viewport.width, viewport.height) / 2 + 48 : CLOSED_R;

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

      {/* Single full-viewport SVG mask + constant-width white bangle + rim-riding sparkle */}
      {phase !== "idle" && (
        <div
          aria-hidden="true"
          className={`fixed inset-0 z-[90] overflow-hidden ${
            phase === "opening" ? "pointer-events-none" : "pointer-events-auto"
          }`}
        >
          <svg
            className="block h-full w-full"
            viewBox={`0 0 ${viewport.width} ${viewport.height}`}
            preserveAspectRatio="xMidYMid slice"
          >
            <defs>
              <mask id="bc-ring-aperture">
                <rect
                  x="0"
                  y="0"
                  width={viewport.width}
                  height={viewport.height}
                  fill="white"
                />
                <circle
                  ref={maskCircleRef}
                  cx={cx}
                  cy={cy}
                  r={initialR}
                  fill="black"
                />
              </mask>
            </defs>

            <rect
              x="0"
              y="0"
              width={viewport.width}
              height={viewport.height}
              fill={ROSE_GOLD}
              mask="url(#bc-ring-aperture)"
            />

            <g ref={ringGroupRef} style={{ opacity: phase === "closing" ? 0.35 : 1 }}>
              <circle
                ref={ringCircleRef}
                cx={cx}
                cy={cy}
                r={initialR}
                fill="none"
                stroke="#ffffff"
                strokeWidth="2.5"
              />
              <path
                ref={sparkleRef}
                d="M0 -9 Q1.8 -1 10 0 Q1.8 1 0 9 Q-1.8 1 -10 0 Q-1.8 -1 0 -9 Z"
                fill="#ffffff"
                transform={`translate(${cx} ${cy - initialR})`}
              />
            </g>
          </svg>
        </div>
      )}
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
