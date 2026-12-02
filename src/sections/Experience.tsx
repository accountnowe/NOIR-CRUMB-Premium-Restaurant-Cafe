import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion, EASE } from "../animations/gsapConfig";
import SectionHeading from "../components/SectionHeading";
import RevealImage from "../components/RevealImage";
import SmartImage from "../components/SmartImage";
import exp1 from "../assets/img/exp-1.jpg";
import exp2 from "../assets/img/exp-2.jpg";
import exp3 from "../assets/img/exp-3.jpg";
import exp4 from "../assets/img/exp-4.jpg";
import exp5 from "../assets/img/exp-5.jpg";
import exp6 from "../assets/img/exp-6.jpg";
import strip1 from "../assets/img/strip-1.jpg";
import strip2 from "../assets/img/strip-2.jpg";
import strip3 from "../assets/img/strip-3.jpg";
import strip4 from "../assets/img/strip-4.jpg";

const COLLAGE = [
  { src: exp1, alt: "Café interior with a long wooden counter and hanging bulb lights", cap: "The Espresso Bar", idx: "01", ratio: "2 / 3", parallax: 8 },
  { src: exp2, alt: "Bakery display cabinet filled with golden pastries and loaves", cap: "The Pâtisserie Counter", idx: "02", ratio: "3 / 2", parallax: 6 },
  { src: exp3, alt: "Guest enjoying a quiet lunch at a window table", cap: "The Dining Room", idx: "03", ratio: "3 / 2", parallax: 7 },
  { src: exp4, alt: "Chef working over a flambé pan in the open kitchen", cap: "The Pass", idx: "04", ratio: "2 / 3", parallax: 8 },
  { src: exp6, alt: "Wine bar shelves glowing warm at night", cap: "The Cellar", idx: "05", ratio: "2 / 3", parallax: 9 },
];

const STRIP = [
  { src: strip1, alt: "Sliced steak held on a fork over a carving board", cap: "Cut by hand, every morning" },
  { src: strip2, alt: "Barista cradling a cup of latte art in both hands", cap: "Poured with patience" },
  { src: strip3, alt: "Garden bowl with avocado, tomatoes and roasted vegetables", cap: "From the terrace garden" },
  { src: strip4, alt: "Dark tea poured over fresh mint, photographed from above", cap: "Slow evenings" },
];

/** Section 04 — The Experience: immersive dark collage, banner quote, detail strip. */
export default function Experience() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el || prefersReducedMotion()) return;

      const quote = el.querySelector<HTMLElement>(".exp-quote > *");
      if (quote) {
        const quotes = el.querySelectorAll<HTMLElement>(".exp-quote > *");
        gsap.set(quotes, { y: 34, autoAlpha: 0 });
        gsap.to(quotes, {
          y: 0,
          autoAlpha: 1,
          duration: 1,
          ease: EASE.out,
          stagger: 0.12,
          scrollTrigger: { trigger: ".exp-banner", start: "top 72%", once: true },
        });
      }

      const caps = el.querySelectorAll<HTMLElement>(".exp-strip .figcap");
      gsap.set(caps, { y: 20, autoAlpha: 0 });
      gsap.to(caps, {
        y: 0,
        autoAlpha: 1,
        duration: 0.8,
        ease: EASE.out,
        stagger: 0.1,
        scrollTrigger: { trigger: ".exp-strip", start: "top 85%", once: true },
      });
    },
    { scope: root, dependencies: [] },
  );

  return (
    <section ref={root} id="experience" className="section exp on-dark" aria-labelledby="exp-title">
      <div className="container">
        <div className="exp-head">
          <SectionHeading
            index="04"
            label="The Experience"
            title={
              <>
                More Than a Place. <em>A Feeling.</em>
              </>
            }
            onDark
            className="sh"
          />
          <p className="lead eh-lead" id="exp-title">
            Warm light, quiet corners and the small theatre of a working
            kitchen — the room was designed to slow your evening down.
          </p>
        </div>

        <div className="exp-collage">
          {COLLAGE.map((c) => (
            <figure key={c.cap}>
              <RevealImage src={c.src} alt={c.alt} ratio={c.ratio} parallax={c.parallax} />
              <figcaption className="figcap">
                <span>{c.cap}</span>
                <span className="idx">{c.idx}</span>
              </figcaption>
            </figure>
          ))}
        </div>

        <div className="exp-banner">
          <SmartImage src={exp5} alt="Wide view of the warmly lit restaurant bar in the evening" />
          <div className="exp-banner-veil" aria-hidden="true" />
          <div className="exp-quote">
            <p>
              Half-light, warm bread and the low hum of good conversation.
            </p>
            <span className="label label--dark" aria-hidden="true">
              <span className="diamond" />
              The room, after eight
            </span>
          </div>
        </div>

        <div className="exp-strip">
          {STRIP.map((s, i) => (
            <figure key={s.cap}>
              <RevealImage
                src={s.src}
                alt={s.alt}
                ratio={i % 2 === 0 ? "4 / 3" : "4 / 5"}
                parallax={5}
              />
              <figcaption className="figcap">
                <span>{s.cap}</span>
                <span className="idx">{`0${i + 1}`}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
