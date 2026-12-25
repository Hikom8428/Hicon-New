"use client";
import { LazyMotion, m, MotionConfig, type Variants } from "framer-motion";
import type { ReactNode } from "react";

const item: Variants = { hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" } } };
const viewport = { once: true, amount: 0.15 } as const;
// The animation engine is a separate chunk; use `m.*` (not `motion.*`) under this provider.
const loadFeatures = () => import("./motion-features").then((mod) => mod.default);

export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}

export function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <m.div className={className} variants={item} initial="hidden" whileInView="show" viewport={viewport}>
      {children}
    </m.div>
  );
}

export function Stagger({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <m.div className={className} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.05 }} transition={{ staggerChildren: 0.07 }}>
      {children}
    </m.div>
  );
}

export function StaggerItem({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <m.div className={className} variants={item}>
      {children}
    </m.div>
  );
}
