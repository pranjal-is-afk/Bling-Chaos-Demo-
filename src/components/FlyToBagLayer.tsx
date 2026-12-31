"use client";

import { motion, AnimatePresence } from "motion/react";
import { useBag } from "@/components/BagContext";

const EASE_BC = [0.22, 1, 0.36, 1] as const;

export function FlyToBagLayer() {
  const { flyItems, clearFlyItem } = useBag();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[70] overflow-hidden"
    >
      <AnimatePresence>
        {flyItems.map((item) => {
          const startSize = Math.min(84, Math.max(48, item.from.width * 0.28));
          const startX = item.from.left + item.from.width / 2 - startSize / 2;
          const startY = item.from.top + item.from.height / 2 - startSize / 2;
          const endX = item.to.left + item.to.width / 2 - startSize / 2;
          const endY = item.to.top + item.to.height / 2 - startSize / 2;
          const arcLift = Math.min(startY, endY) - 48;

          return (
            <motion.img
              key={item.id}
              src={item.image}
              alt=""
              initial={{
                x: startX,
                y: startY,
                scale: 1,
                opacity: 0.96,
              }}
              animate={{
                x: [startX, (startX + endX) / 2, endX],
                y: [startY, arcLift, endY],
                scale: [1, 0.72, 0.28],
                opacity: [0.96, 1, 0.2],
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: EASE_BC }}
              onAnimationComplete={() => clearFlyItem(item.id)}
              style={{
                width: startSize,
                height: startSize,
                borderRadius: 16,
                objectFit: "cover",
              }}
              className="fixed left-0 top-0 shadow-[0_8px_20px_rgba(63,35,39,0.18)]"
            />
          );
        })}
      </AnimatePresence>
    </div>
  );
}
