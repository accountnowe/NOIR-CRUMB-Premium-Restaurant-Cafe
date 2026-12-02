import { useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { gsap, useGSAP, ScrollTrigger, prefersReducedMotion, EASE } from "../animations/gsapConfig";
import GalleryGrid from "../components/GalleryGrid";
import SmartImage from "../components/SmartImage";
import { useStore } from "../context/StoreContext";
import g01 from "../assets/img/g-01.jpg";
import g02 from "../assets/img/g-02.jpg";
import g07 from "../assets/img/g-07.jpg";
import g09 from "../assets/img/g-09.jpg";

export default function GalleryPage() {
  const hero = useRef<HTMLElement>(null);
  const { data } = useStore();
  const frameCount = String(data.gallery.length).padStart(2, "0");

  useGSAP(
    () => {
      if (prefersReducedMotion() || !hero.current) return;
      const frames = hero.current.querySelectorAll<HTMLElement>(".gallery-collage-frame");
      const images = hero.current.querySelectorAll<HTMLElement>(".gallery-collage-frame img");
      const titleLines = hero.current.querySelectorAll<HTMLElement>(".gallery-hero-title > span");
      const copy = hero.current.querySelectorAll<HTMLElement>(".gallery-hero-label, .gallery-hero-desc, .gallery-hero-actions");
      gsap.fromTo(frames, { clipPath: "inset(0 0 100% 0)", y: 26 }, { clipPath: "inset(0 0 0% 0)", y: 0, duration: 1.1, ease: EASE.inOut, stagger: 0.11, delay: 0.1 });
      gsap.fromTo(images, { scale: 1.12 }, { scale: 1, duration: 1.45, ease: EASE.out, stagger: 0.11, delay: 0.1 });
      gsap.fromTo(titleLines, { yPercent: 115 }, { yPercent: 0, duration: 1.05, ease: EASE.expo, stagger: 0.1, delay: 0.18 });
      gsap.fromTo(copy, { y: 22, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.85, ease: EASE.out, stagger: 0.08, delay: 0.4 });
      gsap.to(".gallery-collage-main img", { yPercent: 6, ease: "none", scrollTrigger: { trigger: hero.current, start: "top top", end: "bottom top", scrub: true } });
      window.setTimeout(() => ScrollTrigger.refresh(), 80);
    },
    { scope: hero, dependencies: [] },
  );

  return (
    <>
      <section ref={hero} className="gallery-hero" aria-labelledby="gallery-hero-title">
        <div className="gallery-hero-grain" aria-hidden="true" />
        <div className="container gallery-hero-inner">
          <div className="gallery-hero-copy">
            <p className="label label--dark gallery-hero-label"><span className="diamond" aria-hidden="true" />The Visual Journal · {frameCount} Frames</p>
            <h1 id="gallery-hero-title" className="gallery-hero-title"><span>Our Visual</span><span><em>Journal.</em></span></h1>
            <p className="gallery-hero-desc">An ever-growing collection of moments from behind the counter and around the table.</p>
            <div className="gallery-hero-actions">
              <a href="#gallery-collection" className="gallery-hero-journal-link">Browse the journal<ArrowDownRight size={16} strokeWidth={1.5} aria-hidden="true" /></a>
              <Link to="/reservations" className="btn btn--cream">Find Your Table<ArrowUpRight size={15} strokeWidth={1.75} aria-hidden="true" /></Link>
            </div>
          </div>
          <div className="gallery-collage" aria-label="A selection from the Noir and Crumb visual journal">
            <figure className="gallery-collage-frame gallery-collage-main"><SmartImage src={g01} alt="Seared fish course plated with greens and salsa beside wine glasses" eager /><figcaption>01 / The tasting plate</figcaption></figure>
            <figure className="gallery-collage-frame gallery-collage-coffee"><SmartImage src={g02} alt="Steamed milk pouring into a ceramic cup of latte art" eager /><figcaption>02 / Morning ritual</figcaption></figure>
            <figure className="gallery-collage-frame gallery-collage-interior"><SmartImage src={g09} alt="Warmly lit restaurant bar lined with pendant lamps and bottles" eager /><figcaption>03 / Last orders</figcaption></figure>
            <figure className="gallery-collage-frame gallery-collage-dessert"><SmartImage src={g07} alt="Small jars of panna cotta topped with fresh strawberries" eager /><figcaption>04 / Sweet finish</figcaption></figure>
          </div>
        </div>
      </section>
      <section id="gallery-collection" className="section gallery-page"><div className="container"><GalleryGrid filters /></div></section>
    </>
  );
}
