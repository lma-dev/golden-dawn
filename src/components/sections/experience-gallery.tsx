"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { animate, domAnimation, LazyMotion, useInView, useMotionValue } from "framer-motion";
import * as motion from "framer-motion/m";
import { useEffect, useRef, useState, useSyncExternalStore, type PointerEvent } from "react";
import { Reveal } from "./landing-motion";
import { RevealText } from "./reveal-text";

const ROTATION_INTERVAL = 5500;
const motionQuery = "(prefers-reduced-motion: reduce)";

function subscribeMotion(listener: () => void) {
  const preference = window.matchMedia(motionQuery);
  preference.addEventListener("change", listener);
  return () => preference.removeEventListener("change", listener);
}

type Photo = {
  id: string;
  title: string;
  description: string;
  alt: string;
  image: string;
};

type Gesture = {
  pointerId: number;
  x: number;
  y: number;
  dragging: boolean;
};

function wrappedDistance(index: number, active: number, count: number) {
  const half = Math.floor(count / 2);
  return ((index - active + half + count) % count) - half;
}

export function ExperienceGallery({ items, controls }: {
  items: Photo[];
  controls: { previous: string; next: string; choose: string; view: string; advance: string };
}) {
  const [{ index: active, announce }, setSelection] = useState({ index: 0, announce: false });
  const gesture = useRef<Gesture | null>(null);
  const suppressPhotoClick = useRef(false);
  const viewport = useRef<HTMLDivElement>(null);
  const dragOffset = useMotionValue(0);
  const reduced = useSyncExternalStore(subscribeMotion, () => window.matchMedia(motionQuery).matches, () => false);
  const inView = useInView(viewport, { amount: 0.5 });
  const count = items.length;
  const current = items[active];

  useEffect(() => () => dragOffset.stop(), [dragOffset]);

  useEffect(() => {
    if (reduced || !inView) return;
    let timer: number | undefined;

    function schedule() {
      window.clearTimeout(timer);
      if (document.visibilityState === "visible") {
        timer = window.setTimeout(() => {
          if (window.matchMedia(motionQuery).matches) return;
          if (gesture.current) {
            schedule();
            return;
          }
          setSelection(({ index }) => ({ index: (index + 1) % count, announce: false }));
        }, ROTATION_INTERVAL);
      }
    }

    schedule();
    document.addEventListener("visibilitychange", schedule);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [active, count, inView, reduced]);

  function step(direction: number) {
    setSelection(({ index }) => ({ index: (index + direction + count) % count, announce: true }));
  }

  function choose(index: number) {
    setSelection({ index, announce: true });
  }

  function resetOffset() {
    if (reduced || dragOffset.get() === 0) dragOffset.set(0);
    else void animate(dragOffset, 0, { type: "spring", stiffness: 330, damping: 34 });
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    suppressPhotoClick.current = false;
    gesture.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, dragging: false };
    // Keep a tap's click on the photo button while tracking a drag outside the frame.
    const photo = (event.target as Element).closest(".cover-flow-photo");
    (photo ?? event.currentTarget).setPointerCapture(event.pointerId);
    dragOffset.stop();
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const start = gesture.current;
    if (!start || event.pointerId !== start.pointerId) return;
    const x = event.clientX - start.x;
    const y = event.clientY - start.y;

    if (!start.dragging) {
      if (Math.abs(y) > 8 && Math.abs(y) > Math.abs(x)) {
        gesture.current = null;
        suppressPhotoClick.current = true;
        resetOffset();
        return;
      }
      if (Math.abs(x) < 8) return;
      start.dragging = true;
      suppressPhotoClick.current = true;
    }

    if (!reduced) {
      const limit = event.currentTarget.clientWidth * 0.2;
      dragOffset.set(Math.max(-limit, Math.min(limit, x * 0.65)));
    }
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    const start = gesture.current;
    if (!start || event.pointerId !== start.pointerId) return;
    gesture.current = null;

    if (event.type === "pointerup" && start.dragging) {
      const distance = event.clientX - start.x;
      const threshold = Math.min(54, event.currentTarget.clientWidth * 0.09);
      if (Math.abs(distance) >= threshold) step(distance < 0 ? 1 : -1);
    }
    resetOffset();
  }

  return (
    <div
      className="cover-flow"
      role="group"
      aria-roledescription="carousel"
      aria-labelledby="experience-title"
      tabIndex={-1}
      onKeyDown={(event) => {
        switch (event.key) {
          case "ArrowLeft": event.preventDefault(); step(-1); break;
          case "ArrowRight": event.preventDefault(); step(1); break;
          case "Home": event.preventDefault(); choose(0); break;
          case "End": event.preventDefault(); choose(count - 1); break;
        }
      }}
    >
      <LazyMotion features={domAnimation} strict>
        <div
          ref={viewport}
          className="cover-flow-viewport"
          onPointerDown={startDrag}
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onLostPointerCapture={endDrag}
        >
          <div className="cover-flow-stage">
            <motion.div className="cover-flow-track" style={{ x: dragOffset }}>
              {items.map((photo, index) => {
                const position = wrappedDistance(index, active, count);
                const distance = Math.abs(position);
                return (
                  <motion.div
                    key={photo.id}
                    className="cover-flow-slide"
                    data-position={position}
                    aria-hidden={distance > 1}
                    initial={false}
                    animate={{
                      x: `${position * 57}%`,
                      z: reduced ? 0 : -Math.min(distance, 2) * 85,
                      rotateY: reduced || position === 0 ? 0 : -Math.sign(position) * 35,
                      scale: reduced || position === 0 ? 1 : distance === 1 ? 0.9 : 0.78,
                      opacity: distance === 0 ? 1 : distance === 1 ? 0.84 : 0,
                    }}
                    transition={reduced ? { duration: 0 } : { type: "tween", duration: 0.46, ease: [0.22, 0.61, 0.36, 1] }}
                    style={{ zIndex: count - distance }}
                  >
                    <button
                      className="cover-flow-photo"
                      type="button"
                      tabIndex={-1}
                      disabled={distance > 1}
                      aria-label={position === 0 ? controls.advance : `${controls.view} ${index + 1}: ${photo.title}`}
                      onClick={(event) => {
                        if (event.detail > 0 && suppressPhotoClick.current) return;
                        if (position === 0) step(1);
                        else choose(index);
                      }}
                    >
                      <span className="cover-flow-mat">
                        <Image
                          src={photo.image}
                          alt={photo.alt}
                          fill
                          draggable={false}
                          sizes="(max-width: 680px) 76vw, (max-width: 1150px) 58vw, 670px"
                          className="cover-flow-image"
                        />
                      </span>
                    </button>
                  </motion.div>
                );
              })}
            </motion.div>
          </div>
        </div>
        <div className="cover-flow-caption">
          <span className="sr-only">{active + 1} / {count}</span>
          <Reveal key={current.id}>
            <h3><RevealText>{current.title}</RevealText></h3>
            <p data-text-support>{current.description}</p>
          </Reveal>
        </div>
      </LazyMotion>
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announce ? `${active + 1} / ${count}: ${current.title}. ${current.description}` : ""}
      </div>

      <div className="cover-flow-controls">
        <button className="cover-flow-arrow" type="button" aria-label={controls.previous} onClick={() => step(-1)}>
          <ChevronLeft aria-hidden="true" />
        </button>
        <div className="cover-flow-dots">
          {items.map(({ id, title }, index) => (
            <button
              key={id}
              type="button"
              aria-label={`${controls.choose} ${index + 1}: ${title}`}
              aria-current={index === active ? "true" : undefined}
              onClick={() => choose(index)}
            ><span /></button>
          ))}
        </div>
        <button className="cover-flow-arrow" type="button" aria-label={controls.next} onClick={() => step(1)}>
          <ChevronRight aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
