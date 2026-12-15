"use client";

import { animate, domAnimation, LazyMotion, useInView, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import * as motion from "framer-motion/m";
import { useEffect, useRef } from "react";
import { formatJpy, formatUsd } from "@/lib/pricing";

const formatters = {
  usd: formatUsd,
  jpy: formatJpy,
  integer: new Intl.NumberFormat("en-US").format,
};

export function CountUp({ value, format = "integer" }: { value: number; format?: keyof typeof formatters }) {
  const ref = useRef<HTMLSpanElement>(null);
  const played = useRef(false);
  const visible = useInView(ref);
  const reduced = useReducedMotion();
  const amount = useMotionValue(value);
  const formatNumber = formatters[format];
  const display = useTransform(amount, (current) => formatNumber(Math.round(current)));
  const finalValue = formatNumber(value);

  useEffect(() => {
    if (reduced || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      amount.jump(value);
      return;
    }
    if (!visible) return;
    if (!played.current) {
      played.current = true;
      amount.jump(0);
    }
    // Keep decreasing estimates accurate immediately and reserve space for the final value.
    if (value <= amount.get()) {
      amount.jump(value);
      return;
    }
    const playback = animate(amount, value, { duration: 0.72, ease: [0.22, 0.63, 0.33, 1] });
    return () => playback.stop();
  }, [amount, reduced, value, visible]);

  return (
    <span className="count-up" ref={ref} data-final={finalValue}>
      <span className="sr-only">{finalValue}</span>
      <LazyMotion features={domAnimation} strict>
        <motion.span className="count-up-display" aria-hidden="true">{display}</motion.span>
      </LazyMotion>
    </span>
  );
}
