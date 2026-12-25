"use client";
import { useEffect, useRef, useState } from "react";
import { countAt } from "@/lib/countup";

const DURATION = 1600;

/**
 * The server renders the real number, so it is correct without JavaScript and
 * before hydration. It only drops to zero once the element is visible and the
 * animation is actually starting, with a timer that forces the final value even
 * if animation frames are throttled.
 */
export function CountUp({ value, suffix = "" }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    setDisplay(value);
    const node = ref.current;
    if (!node || !("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    let timer: number | undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        observer.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const next = countAt(value, now - start, DURATION);
          setDisplay(next);
          if (now - start < DURATION) frame = requestAnimationFrame(tick);
        };
        setDisplay(0);
        frame = requestAnimationFrame(tick);
        timer = window.setTimeout(() => {
          cancelAnimationFrame(frame);
          setDisplay(value);
        }, DURATION + 200);
      },
      { threshold: 0.3 },
    );
    observer.observe(node);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [value]);

  return (
    <span ref={ref} data-countup={value} className="tabular-nums">
      {display.toLocaleString("en-IN")}
      {suffix}
    </span>
  );
}
