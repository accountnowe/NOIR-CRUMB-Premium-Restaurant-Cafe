import { useRef } from "react";
import { gsap, useGSAP } from "../animations/gsapConfig";
import { useFinePointer } from "../hooks/useMediaQuery";

/**
 * Refined desktop cursor: champagne dot + trailing ring. Elements can opt
 * into a labelled state via data-cursor="View" | "Explore". Off on touch.
 */
export default function CustomCursor() {
  const fine = useFinePointer();
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!fine || !root.current) return;
      const el = root.current;
      const dot = el.querySelector<HTMLElement>(".cursor-dot");
      const ring = el.querySelector<HTMLElement>(".cursor-ring");
      const label = ring?.querySelector<HTMLElement>("span");
      if (!dot || !ring) return;

      document.documentElement.classList.add("cursor-on");
      gsap.set([dot, ring], { xPercent: 0, yPercent: 0 });

      const dotX = gsap.quickTo(dot, "x", { duration: 0.14, ease: "power3.out" });
      const dotY = gsap.quickTo(dot, "y", { duration: 0.14, ease: "power3.out" });
      const ringX = gsap.quickTo(ring, "x", { duration: 0.42, ease: "power3.out" });
      const ringY = gsap.quickTo(ring, "y", { duration: 0.42, ease: "power3.out" });

      const move = (e: MouseEvent) => {
        gsap.to([dot, ring], { opacity: 1, duration: 0.25, overwrite: "auto" });
        dotX(e.clientX);
        dotY(e.clientY);
        ringX(e.clientX);
        ringY(e.clientY);
      };

      const setState = (state: "idle" | "hover" | "label", text = "") => {
        ring.classList.toggle("is-label", state === "label");
        ring.classList.toggle("is-hover", state === "hover");
        if (label) label.textContent = text;
        gsap.to(dot, { opacity: state === "label" ? 0 : 1, duration: 0.2 });
      };

      const over = (e: MouseEvent) => {
        const target = e.target as Element | null;
        if (!target || typeof target.closest !== "function") return;
        const labelled = target.closest<HTMLElement>("[data-cursor]");
        if (labelled) {
          setState("label", labelled.dataset.cursor ?? "View");
          return;
        }
        if (
          target.closest(
            "a, button, [role='button'], input, select, textarea, label",
          )
        ) {
          setState("hover");
          return;
        }
        setState("idle");
      };

      const leaveWindow = () => gsap.to([dot, ring], { opacity: 0, duration: 0.3 });

      window.addEventListener("mousemove", move, { passive: true });
      document.addEventListener("mouseover", over, { passive: true });
      document.documentElement.addEventListener("mouseleave", leaveWindow);

      return () => {
        document.documentElement.classList.remove("cursor-on");
        window.removeEventListener("mousemove", move);
        document.removeEventListener("mouseover", over);
        document.documentElement.removeEventListener("mouseleave", leaveWindow);
      };
    },
    { dependencies: [fine] },
  );

  if (!fine) return null;

  return (
    <div ref={root} aria-hidden="true">
      <div className="cursor-dot" />
      <div className="cursor-ring">
        <span />
      </div>
    </div>
  );
}
