import { useEffect, useRef } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { gsap, useGSAP, EASE, prefersReducedMotion } from "../animations/gsapConfig";
import { useIsDesktop } from "../hooks/useMediaQuery";
import SmartImage from "../components/SmartImage";
import heroDesktop from "../assets/img/hero.jpg";
import heroMobile from "../assets/img/hero-m.jpg";

interface HeroProps {
  active?: boolean;
}

export default function Hero({ active = true }: HeroProps) {
  const root = useRef<HTMLElement>(null);
  const intro = useRef<gsap.core.Timeline | null>(null);
  const isDesktop = useIsDesktop();

  useGSAP(
    () => {
      const el = root.current;
      if (!el || prefersReducedMotion()) return;

      const media = el.querySelector<HTMLElement>(".hero-media");
      const lines = el.querySelectorAll<HTMLElement>(".hero-title .line-in");
      const eyebrow = el.querySelector<HTMLElement>(".hero-eyebrow");
      const copy = el.querySelector<HTMLElement>(".hero-copy");
      const ctas = el.querySelectorAll<HTMLElement>(".hero-ctas > *");
      const aside = el.querySelector<HTMLElement>(".hero-aside");
      const cueBits = el.querySelectorAll<HTMLElement>(".hero-cue > *");
      const cue = el.querySelector<HTMLElement>(".hero-cue");
      const content = el.querySelector<HTMLElement>(".hero-content");

      gsap.set(media, { scale: 1.18 });
      gsap.set(lines, { yPercent: 115 });
      gsap.set([eyebrow, copy, aside], { autoAlpha: 0, y: 26 });
      gsap.set(ctas, { autoAlpha: 0, y: 26 });
      gsap.set(cueBits, { autoAlpha: 0 });

      const tl = gsap.timeline({ paused: true });
      tl.to(media, { scale: 1, duration: 2.6, ease: EASE.expo }, 0)
        .to(lines, { yPercent: 0, duration: 1.3, ease: EASE.expo, stagger: 0.12 }, 0.3)
        .to(eyebrow, { autoAlpha: 1, y: 0, duration: 0.9, ease: EASE.out }, 0.55)
        .to(copy, { autoAlpha: 1, y: 0, duration: 0.9, ease: EASE.out }, 0.75)
        .to(ctas, { autoAlpha: 1, y: 0, duration: 0.8, ease: EASE.out, stagger: 0.09 }, 0.9)
        .to(aside, { autoAlpha: 1, y: 0, duration: 0.8, ease: EASE.out }, 1.15)
        .to(cueBits, { autoAlpha: 1, duration: 0.8, ease: EASE.out }, 1.3);
      intro.current = tl;

      /* scroll choreography: the room lingers while the copy drifts away */
      const span = { trigger: el, start: "top top", end: "bottom top", scrub: true };
      gsap.to(media, { yPercent: 8, ease: "none", scrollTrigger: { ...span } });
      if (content) gsap.to(content, { y: -70, ease: "none", scrollTrigger: { ...span } });
      if (cue) {
        gsap.to(cue, {
          autoAlpha: 0,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top top", end: "18% top", scrub: true },
        });
      }
    },
    { scope: root, dependencies: [] },
  );

  useEffect(() => {
    if (active) intro.current?.play();
  }, [active]);

  return (
    <section ref={root} id="top" className="hero" aria-label="Welcome">
      <div className="hero-media" aria-hidden="true">
        <SmartImage
          src={isDesktop ? heroDesktop : heroMobile}
          alt=""
          eager
          draggable={false}
        />
      </div>
      <div className="hero-veil" aria-hidden="true" />

      <div className="container hero-content">
        <p className="label label--dark hero-eyebrow">
          <span className="diamond" aria-hidden="true" />
          Contemporary Restaurant · Artisan Café · Pâtisserie
        </p>
        <h1 className="hero-title">
          <span className="line">
            <span className="line-in">Where Every Moment</span>
          </span>
          <span className="line">
            <span className="line-in">
              Becomes <em>a Taste.</em>
            </span>
          </span>
        </h1>
        <p className="hero-copy">
          Slow mornings, long dinners, and everything worth savouring in
          between — an intimate room in Bandra West, open from the first pour
          to the last course.
        </p>
        <div className="hero-ctas">
          <Link to="/reservations" className="btn btn--cream">
            Reserve a Table
            <ArrowUpRight size={15} strokeWidth={1.75} className="btn-arrow" aria-hidden="true" />
          </Link>
          <Link to="/menu" className="btn btn--ghost-inv">
            Explore the Menu
            <ArrowDown size={15} strokeWidth={1.75} className="btn-arrow" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <p className="hero-aside" aria-hidden="true">
        Est. 2016 — Bandra West, Mumbai
      </p>

      <div className="hero-cue" aria-hidden="true">
        <span>Scroll</span>
        <div className="cue-line">
          <span />
        </div>
      </div>
    </section>
  );
}
