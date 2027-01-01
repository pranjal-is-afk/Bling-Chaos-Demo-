"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";
import { BagDrawer } from "@/components/BagDrawer";
import { BagProvider } from "@/components/BagContext";
import { FlyToBagLayer } from "@/components/FlyToBagLayer";
import { Header } from "@/components/Header";
import { ProductModalLayer } from "@/components/ProductModal";
import { TransitionProvider } from "@/components/TransitionContext";

interface MotionRootProps {
  readonly children: ReactNode;
  readonly footer: ReactNode;
}

export function MotionRoot({ children, footer }: MotionRootProps) {
  return (
    <MotionConfig reducedMotion="user">
      <TransitionProvider>
        <BagProvider>
          <div className="flex min-h-dvh flex-col">
            <Header />
            <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-20 pt-4 sm:px-6 sm:pt-6">
              {children}
            </main>
            {footer}
          </div>
          <ProductModalLayer />
          <BagDrawer />
          <FlyToBagLayer />
        </BagProvider>
      </TransitionProvider>
    </MotionConfig>
  );
}
