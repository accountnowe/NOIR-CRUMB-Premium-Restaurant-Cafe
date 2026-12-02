import { useRef, type ReactNode } from "react";
import { gsap, useGSAP, prefersReducedMotion, EASE } from "../animations/gsapConfig";

interface PageHeroProps {
  index: string;
  label: string;
  title: ReactNode;
  description: string;
  children?: ReactNode;
}

export default function PageHero({ index, label, title, description, children }: PageHeroProps) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const bits = root.current?.querySelectorAll<HTMLElement>(".page-hero-label, .page-hero-title, .page-hero-desc, .page-hero-actions > *");
      if (!bits?.length) return;
      gsap.fromTo(bits, { y: 28, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1, ease: EASE.expo, stagger: 0.08, delay: 0.08 });
    },
    { scope: root, dependencies: [] },
  );

  return (
    <section ref={root} className="page-hero">
      <div className="page-hero-grain" aria-hidden="true" />
      <div className="container page-hero-inner">
        <p className="label label--dark page-hero-label"><span className="diamond" aria-hidden="true" />{index} · {label}</p>
        <h1 className="page-hero-title">{title}</h1>
        <p className="page-hero-desc">{description}</p>
        {children && <div className="page-hero-actions">{children}</div>}
      </div>
    </section>
  );
}
