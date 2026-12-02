import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion, EASE } from "../animations/gsapConfig";
import SmartImage from "./SmartImage";

interface RevealImageProps {
  src: string;
  alt: string;
  ratio?: string; // css aspect-ratio, e.g. "4 / 5"
  className?: string;
  parallax?: number; // % of height the image may drift while scrolling
  eager?: boolean;
  imgClassName?: string;
}

/**
 * Image inside an overflow mask. Scroll-triggered clip reveal on the mask,
 * optional gentle parallax drift on an inner wrapper, slow zoom-out on entry.
 */
export default function RevealImage({
  src,
  alt,
  ratio,
  className,
  parallax = 0,
  eager = false,
  imgClassName,
}: RevealImageProps) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const mask = el.querySelector<HTMLElement>(".ri");
      const img = el.querySelector<HTMLElement>(".ri img");
      const drift = el.querySelector<HTMLElement>(".ri-par");
      if (!mask || !img) return;

      if (prefersReducedMotion()) return;

      gsap.set(mask, { clipPath: "inset(0 0 100% 0)" });
      gsap.set(img, { scale: 1.28 });

      const tl = gsap.timeline({
        scrollTrigger: { trigger: el, start: "top 84%", once: true },
      });
      tl.to(mask, { clipPath: "inset(0 0 0% 0)", duration: 1.5, ease: EASE.expo }).to(
        img,
        { scale: 1, duration: 2.2, ease: EASE.expo },
        0,
      );

      if (drift && parallax > 0) {
        gsap.fromTo(
          drift,
          { yPercent: -parallax },
          {
            yPercent: parallax,
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "top bottom",
              end: "bottom top",
              scrub: 1.1,
            },
          },
        );
      }
    },
    { scope: root, dependencies: [src] },
  );

  return (
    <div ref={root} className={className}>
      <div className="ri" style={ratio ? { aspectRatio: ratio } : undefined}>
        <div className="ri-par">
          <SmartImage src={src} alt={alt} eager={eager} className={imgClassName} />
        </div>
      </div>
    </div>
  );
}
