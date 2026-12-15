"use client";

import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, LazyMotion, domAnimation, stagger, useAnimate, useInView, useReducedMotion, useScroll, useTransform } from "framer-motion";
import * as motion from "framer-motion/m";

const INTRO_KEY = "golden-dawn-intro";
const INTRO_TIMEOUT = 1250;

function revealText(animate: ReturnType<typeof useAnimate>[1], region: Element, delay = 0) {
  const phrases = Array.from(region.querySelectorAll("[data-text-reveal]"));
  if (!phrases.length) return [];

  let nextPhrase = delay;
  const animations = phrases.flatMap((phrase) => {
    const words = phrase.querySelectorAll(".reveal-word");
    if (!words.length) return [];
    const heroTitle = phrase.closest("[data-hero-title]");
    const wordStagger = heroTitle ? 0.21 : 0.13;
    const start = nextPhrase;
    nextPhrase += wordStagger * words.length + 0.1;
    return [animate(words, {
      y: [heroTitle ? "0.96em" : "0.8em", "0em"],
      opacity: [0, 1],
      clipPath: ["inset(100% -18% -26% -18%)", "inset(-24% -18% -26% -18%)"],
    }, {
      duration: heroTitle ? 1 : 0.83,
      ease: [0.29, 0.58, 0.2, 1],
      delay: stagger(wordStagger, { startDelay: start }),
    })];
  });

  const supportingText = region.querySelectorAll("[data-text-support]");
  if (supportingText.length) {
    animations.push(animate(supportingText, { opacity: [0.58, 1], y: [15, 0] }, {
      duration: 0.52,
      ease: "easeOut",
      delay: stagger(0.12, { startDelay: nextPhrase - 0.09 }),
    }));
  }
  return animations;
}

export function HeroScene({ brand, photo, children }: { brand: string; photo: ReactNode; children: ReactNode }) {
  const [scope, animate] = useAnimate<HTMLElement>();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const hero = scope.current;
    const photo = hero?.querySelector("img");
    if (!hero || !photo) return;

    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let firstVisit = false;
    try {
      firstVisit = !sessionStorage.getItem(INTRO_KEY);
      if (firstVisit) sessionStorage.setItem(INTRO_KEY, "seen");
    } catch {
      // Private browsing settings can prohibit session storage.
    }

    const animations: Array<{ stop: () => void }> = [];
    function reveal(delay = 0.035) {
      if (preference.matches || !photo || !hero) return;
      // The server-rendered text is visible until the entrance starts.
      animations.push(
        animate(photo, { scale: [1.045, 1] }, { duration: 0.9, ease: "easeOut" }),
        ...revealText(animate, hero, delay),
      );
      const rule = hero.querySelector(".hero-title-rule");
      if (rule) {
        animations.push(animate(rule, { scaleX: [0, 1], opacity: [0, 1] }, {
          duration: 0.72,
          delay: delay + 0.35,
          ease: [0.22, 0.63, 0.33, 1],
        }));
      }
    }

    const deepLink = window.location.hash && window.location.hash !== "#top";
    if (preference.matches || deepLink || window.scrollY > 24) return;
    const pending = !photo.complete || document.fonts.status === "loading";
    if (!firstVisit || !pending || performance.now() > 1000) {
      reveal();
      return () => animations.forEach((animation) => animation.stop());
    }

    let active = true;
    let complete = false;
    function finish() {
      if (complete || !active) return;
      complete = true;
      window.clearTimeout(timeout);
      window.cancelAnimationFrame(frame);
      setLoading(false);
      if (window.scrollY < 24) reveal(0.2);
    }

    const frame = window.requestAnimationFrame(() => {
      if (!complete) setLoading(true);
    });
    const timeout = window.setTimeout(finish, INTRO_TIMEOUT);
    void Promise.allSettled([photo.decode(), document.fonts.ready]).then(finish);
    window.addEventListener("focusin", finish, { once: true });
    window.addEventListener("scroll", finish, { once: true, passive: true });
    preference.addEventListener("change", finish, { once: true });

    return () => {
      active = false;
      window.clearTimeout(timeout);
      window.cancelAnimationFrame(frame);
      window.removeEventListener("focusin", finish);
      window.removeEventListener("scroll", finish);
      preference.removeEventListener("change", finish);
      animations.forEach((animation) => animation.stop());
    };
  }, [animate, scope]);

  return (
    <>
      <section ref={scope} className="hero photo-panel" aria-labelledby="hero-title" id="top">
        {photo}
        {children}
      </section>
      <LazyMotion features={domAnimation} strict>
        <AnimatePresence>
          {loading && (
            <motion.div className="site-preloader" aria-hidden="true" data-testid="site-preloader"
              initial={{ y: 0 }} exit={{ y: "-100%" }} transition={{ duration: 0.32, ease: [0.65, 0, 0.35, 1] }}>
              <motion.div className="preloader-brand" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.24 }}>
                <svg viewBox="0 0 64 42" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
                  <path d="M5 34h54M18 34a14 14 0 0 1 28 0M32 7v6M12 15l4 4m36-4-4 4M8 26l5 1m43-1-5 1" />
                </svg>
                <span className="wordmark">{brand}</span>
                <span className="preloader-track"><span /></span>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </LazyMotion>
    </>
  );
}

export function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const visible = useInView(scope, { once: true, margin: "0px 0px -7% 0px" });
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!visible || reduced || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !scope.current) return;
    const animations = revealText(animate, scope.current, delay);
    if (!animations.length) {
      animations.push(animate(scope.current, { opacity: [0.85, 1], y: [10, 0] }, { duration: 0.45, delay, ease: "easeOut" }));
    }
    return () => animations.forEach((animation) => animation.stop());
  }, [animate, delay, reduced, scope, visible]);

  return <div ref={scope} className={className}>{children}</div>;
}

export function ClosingScene({ photo, children }: { photo: ReactNode; children: ReactNode }) {
  const target = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [-18, 18]);

  return (
    <section ref={target} className="closing photo-panel" aria-labelledby="closing-title">
      <LazyMotion features={domAnimation} strict>
        <motion.div className="closing-image" style={reduced ? undefined : { y }}>{photo}</motion.div>
      </LazyMotion>
      <Reveal className="container">{children}</Reveal>
    </section>
  );
}
