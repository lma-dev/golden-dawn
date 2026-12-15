"use client";

import { domAnimation, LazyMotion, useAnimate, useInView, useMotionValue, useTransform, type AnimationSequence } from "framer-motion";
import * as motion from "framer-motion/m";
import { BusFront } from "lucide-react";
import { useEffect, type ReactNode } from "react";

type Point = { x: number; y: number };
type Route = [Point, Point, Point];

const origin = { x: 0, y: 0 };
const firstLeg = 0.8;
const highlightDuration = 0.44;
const finalLeg = 0.78;

function interpolate(route: Route, stage: number, axis: keyof Point) {
  const leg = stage < 1 ? 0 : 1;
  const start = route[leg][axis];
  return start + (route[leg + 1][axis] - start) * (stage - leg);
}

export function JourneyMotion({ children }: { children: ReactNode }) {
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const visible = useInView(scope, { once: true, amount: 0.45 });
  const route = useMotionValue<Route>([origin, origin, origin]);
  const stage = useMotionValue(0);
  const x = useTransform(() => interpolate(route.get(), stage.get(), "x"));
  const y = useTransform(() => interpolate(route.get(), stage.get(), "y"));
  const progress = useTransform(() => {
    const [start, , end] = route.get();
    const length = Math.hypot(end.x - start.x, end.y - start.y);
    if (!length) return 0;
    return Math.hypot(x.get() - start.x, y.get() - start.y) / length;
  });

  useEffect(() => {
    const shell = scope.current;
    if (!visible || !shell) return;

    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (preference.matches) return;

    const marker = shell.querySelector("[data-journey-marker]");
    const nodes = shell.querySelectorAll("[data-journey-node]");
    const [pickup, daily, dropoff] = nodes;
    if (!marker || !pickup || !daily || !dropoff) return;

    function measureRoute() {
      const bounds = shell!.getBoundingClientRect();
      function center(node: Element): Point {
        const rect = node.getBoundingClientRect();
        return { x: rect.left - bounds.left + rect.width / 2, y: rect.top - bounds.top + rect.height / 2 };
      }
      route.set([center(pickup), center(daily), center(dropoff)]);
    }

    measureRoute();
    const observer = new ResizeObserver(measureRoute);
    observer.observe(shell);
    const activities = Array.from(shell.querySelectorAll("[data-journey-highlight]"));
    const highlights: AnimationSequence = activities.map((activity, index) => [
      activity,
      { opacity: [0, 1, 1, 0], scaleX: [0.84, 1, 1, 1] },
      { at: firstLeg + 0.13 + index * highlightDuration, duration: highlightDuration, times: [0, 0.25, 0.74, 1] },
    ]);
    const departure = firstLeg + 0.21 + activities.length * highlightDuration;
    const animation = animate([
      [marker, { opacity: [0, 1] }, { at: 0, duration: 0.16 }],
      [stage, [0, 1], { at: 0, duration: firstLeg, ease: "easeInOut" }],
      ...highlights,
      [stage, [1, 2], { at: departure, duration: finalLeg, ease: "easeInOut" }],
      [marker, { opacity: [1, 0] }, { at: departure + finalLeg + 0.13, duration: 0.2 }],
    ]);

    function stopForReducedMotion() {
      if (preference.matches) {
        animation.stop();
        stage.set(2);
      }
    }

    preference.addEventListener("change", stopForReducedMotion);
    return () => {
      preference.removeEventListener("change", stopForReducedMotion);
      observer.disconnect();
      animation.stop();
    };
  }, [animate, route, scope, stage, visible]);

  return (
    <div ref={scope} className="journey-shell">
      <LazyMotion features={domAnimation} strict>
        <div className="journey-track" aria-hidden="true">
          <motion.span className="journey-line-wide" style={{ scaleX: progress }} />
          <motion.span className="journey-line-tall" style={{ scaleY: progress }} />
        </div>
        <motion.span className="journey-marker" data-journey-marker aria-hidden="true" style={{ x, y }}>
          <BusFront aria-hidden="true" />
        </motion.span>
      </LazyMotion>
      {children}
    </div>
  );
}
