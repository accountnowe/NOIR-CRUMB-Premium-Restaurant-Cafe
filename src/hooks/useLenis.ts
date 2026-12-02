import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger, prefersReducedMotion } from "../animations/gsapConfig";

let instance: Lenis | null = null;
let scrollLocks = 0;

/** Current Lenis instance, or null when smooth scrolling is off. */
export const getLenis = (): Lenis | null => instance;

/** Pause/resume page scrolling while any overlay is open. */
export function lockScroll(lock: boolean): void {
  scrollLocks = lock ? scrollLocks + 1 : Math.max(0, scrollLocks - 1);
  const locked = scrollLocks > 0;
  if (instance) {
    if (locked) instance.stop();
    else instance.start();
  }
  document.body.classList.toggle("ui-lock", locked);
}

/** Smooth-scroll to a section id (or the very top). */
export function scrollToTarget(target: string | number, offset = 0): void {
  if (instance) {
    instance.scrollTo(target, { offset, duration: 1.4 });
    return;
  }
  if (typeof target === "number") {
    window.scrollTo({ top: target, behavior: "smooth" });
    return;
  }
  document.querySelector(target)?.scrollIntoView({ behavior: "smooth" });
}

/**
 * Wire Lenis into the GSAP ticker and keep ScrollTrigger in sync.
 * Skipped entirely when the user prefers reduced motion.
 */
export function useLenis(enabled: boolean): void {
  useEffect(() => {
    if (!enabled || prefersReducedMotion()) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.6,
    });
    instance = lenis;

    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      instance = null;
    };
  }, [enabled]);
}
