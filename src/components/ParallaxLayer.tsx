"use client";

import { useRef, type ReactNode } from "react";
import { motion, useScroll, useTransform } from "motion/react";

interface ParallaxLayerProps {
  children: ReactNode;
  offset?: number; // pergeseran vertikal dalam piksel saat di-scroll
  className?: string;
}

/** Efek kedalaman paralaks halus berbasis scroll menggunakan Motion. */
export function ParallaxLayer({ children, offset = 36, className = "" }: ParallaxLayerProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset]);

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y }} className="relative">
        {children}
      </motion.div>
    </div>
  );
}
