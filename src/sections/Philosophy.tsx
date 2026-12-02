import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion, EASE } from "../animations/gsapConfig";
import SectionHeading from "../components/SectionHeading";
import RevealImage from "../components/RevealImage";
import phil1 from "../assets/img/phil-1.jpg";
import phil2 from "../assets/img/phil-2.jpg";

const VALUES = [
  {
    num: "01",
    title: "Ingredient first",
    copy: "Short menus built around what is perfectly in season — never the other way around.",
  },
  {
    num: "02",
    title: "Craft over convenience",
    copy: "Pasta rolled by hand, bread fermented for two days, syrups smoked in-house.",
  },
  {
    num: "03",
    title: "Warmth without fuss",
    copy: "Fine-dining care with the ease of your favourite neighbourhood table.",
  },
];

/** Section 02 — Our Story: editorial magazine layout with overlapping imagery. */
export default function Philosophy() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el || prefersReducedMotion()) return;
      const items = el.querySelectorAll<HTMLElement>(".story-text > *");
      gsap.set(items, { y: 40, autoAlpha: 0 });
      gsap.to(items, {
        y: 0,
        autoAlpha: 1,
        duration: 1,
        ease: EASE.out,
        stagger: 0.12,
        scrollTrigger: { trigger: ".story-text", start: "top 78%", once: true },
      });
    },
    { scope: root, dependencies: [] },
  );

  return (
    <section ref={root} id="story" className="section" aria-labelledby="story-title">
      <div className="container">
        <div className="story-grid">
          <div className="story-media">
            <RevealImage src={phil1} alt="Moody dining room with pendant lights and low leather chairs" ratio="3 / 4" parallax={9} />
            <div className="story-side">
              <RevealImage src={phil2} alt="Espresso pouring into a small white cup on a metal tray" ratio="3 / 4" parallax={5} />
            </div>
          </div>

          <div className="story-text">
            <SectionHeading
              index="02"
              label="Our Story"
              title={
                <>
                  Crafted with Passion. <em>Served</em> with Intention.
                </>
              }
            />
            <p className="lead" id="story-title">
              Noir &amp; Crumb began in 2016 as a twelve-seat espresso counter
              with one oven, one barista and a stubborn idea — that a
              neighbourhood café could feel like the best room in the city.
            </p>
            <p className="body-copy">
              Today the room has grown, but the ritual hasn't changed. The
              ovens are lit before sunrise, the pasta is rolled by hand, and
              every coffee is dialled in on the brew bar before the first
              guest arrives. Dinner slows down deliberately — courses arrive
              when they're ready, conversations run long, and nobody rushes
              your table.
            </p>
            <p className="body-copy">
              We believe luxury is attention: the right glass at the right
              moment, a dessert explained with genuine pride, a corner seat
              remembered by name.
            </p>

            <div className="story-values">
              {VALUES.map((v) => (
                <div key={v.num} className="story-value">
                  <p className="vnum">{v.num}</p>
                  <h4>{v.title}</h4>
                  <p>{v.copy}</p>
                </div>
              ))}
            </div>

            <figure className="story-quote">
              <blockquote>
                &ldquo;If it isn&rsquo;t beautiful <em>and</em> delicious, it
                doesn&rsquo;t leave the pass.&rdquo;
              </blockquote>
              <figcaption>Aanya Mehta — Founder &amp; Chef</figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
