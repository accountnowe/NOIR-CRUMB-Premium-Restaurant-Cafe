import { useRef, type ReactNode } from "react";
import { gsap, useGSAP, splitWords, prefersReducedMotion, EASE } from "../animations/gsapConfig";

interface SectionHeadingProps {
  index: string; // "01"
  label: string; // "Discover"
  title: ReactNode; // may contain <em> italic accents
  as?: "h2" | "h3";
  onDark?: boolean;
  className?: string;
}

/** Numbered editorial section heading with word-mask reveal. */
export default function SectionHeading({
  index,
  label,
  title,
  as = "h2",
  onDark = false,
  className,
}: SectionHeadingProps) {
  const root = useRef<HTMLDivElement>(null);
  const Tag = as;

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const heading = el.querySelector<HTMLElement>(".sh-title");
      const bits = el.querySelectorAll<HTMLElement>(".sh-fade");
      if (!heading) return;

      if (prefersReducedMotion()) return;

      const words = splitWords(heading);
      gsap.set(words, { yPercent: 115 });
      gsap.set(bits, { y: 26, autoAlpha: 0 });

      const tl = gsap.timeline({
        scrollTrigger: { trigger: el, start: "top 84%", once: true },
      });
      tl.to(words, {
        yPercent: 0,
        duration: 1.05,
        ease: EASE.expo,
        stagger: 0.045,
      }).to(
        bits,
        { y: 0, autoAlpha: 1, duration: 0.9, ease: EASE.out, stagger: 0.08 },
        0.25,
      );
    },
    { scope: root, dependencies: [title] },
  );

  return (
    <div ref={root} className={className}>
      <p className={`label sh-fade ${onDark ? "label--dark" : ""}`}>
        <span className="diamond" aria-hidden="true" />
        {index} · {label}
      </p>
      <Tag className="h-display h2 sh-title" style={{ marginTop: 22 }}>
        {title}
      </Tag>
    </div>
  );
}
