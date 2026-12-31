"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";
import { BagDrawer } from "@/components/BagDrawer";
import { BagProvider } from "@/components/BagContext";
import { FlyToBagLayer } from "@/components/FlyToBagLayer";
import { Header } from "@/components/Header";

interface MotionRootProps {
  readonly children: ReactNode;
  readonly modal: ReactNode;
  readonly footer: ReactNode;
}

export function MotionRoot({ children, modal, footer }: MotionRootProps) {
  return (
    <MotionConfig reducedMotion="user">
      <BagProvider>
        <div className="flex min-h-dvh flex-col">
          <Header />
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-20 pt-8 sm:px-6 sm:pt-10">
            {children}
          </main>
          {footer}
        </div>
        {modal}
        <BagDrawer />
        <FlyToBagLayer />
      </BagProvider>
    </MotionConfig>
  );
}
