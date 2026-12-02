import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Shared easing curves — one quiet house style for every animation. */
export const EASE = {
  out: "power3.out",
  soft: "power2.out",
  expo: "expo.out",
  inOut: "power3.inOut",
} as const;

export const prefersReducedMotion = (): boolean =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Ticker watchdog. When a browser suspends requestAnimationFrame (page opened in a
   background tab, occluded window, embedded pane) GSAP freezes mid-animation — the
   preloader would sit there forever. A timer nudge keeps it moving. While rAF is
   healthy the frame counter advances on its own and the watchdog never fires. */
let lastFrame = gsap.ticker.frame;
window.setInterval(() => {
  if (gsap.ticker.frame === lastFrame) gsap.ticker.tick();
  lastFrame = gsap.ticker.frame;
}, 120);

/* Handy for console debugging / QA. */
(window as unknown as { gsap?: typeof gsap }).gsap = gsap;

/**
 * Split an element's text into per-word masking spans, preserving <em> accents.
 * The element keeps its accessible name via aria-label.
 */
export function splitWords(el: HTMLElement): HTMLElement[] {
  const label = (el.textContent ?? "").trim().replace(/\s+/g, " ");
  const result: HTMLElement[] = [];

  const addWords = (container: HTMLElement, text: string, italic: boolean) => {
    text.split(/\s+/).forEach((word) => {
      if (!word) return;
      const outer = document.createElement("span");
      outer.className = "w";
      outer.setAttribute("aria-hidden", "true");
      const inner = document.createElement("span");
      inner.className = italic ? "w-i it" : "w-i";
      inner.textContent = word;
      outer.appendChild(inner);
      container.appendChild(outer);
      container.appendChild(document.createTextNode(" "));
      result.push(inner);
    });
  };

  const nodes = Array.from(el.childNodes);
  el.textContent = "";
  nodes.forEach((node) => {
    if (node instanceof HTMLElement && node.tagName === "EM") {
      const em = document.createElement("em");
      el.appendChild(em);
      addWords(em, node.textContent ?? "", true);
    } else {
      addWords(el, node.textContent ?? "", false);
    }
  });

  el.setAttribute("aria-label", label);
  return result;
}

export { gsap, ScrollTrigger, useGSAP };
