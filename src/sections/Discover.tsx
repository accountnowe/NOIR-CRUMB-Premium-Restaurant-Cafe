import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion, EASE } from "../animations/gsapConfig";
import SectionHeading from "../components/SectionHeading";
import RevealImage from "../components/RevealImage";
import discover1 from "../assets/img/discover-1.jpg";
import discover2 from "../assets/img/discover-2.jpg";

const STATS = [
  { num: "05:00", label: "Bread ovens on" },
  { num: "23", label: "Seats at the counter" },
  { num: "09", label: "Coffee origins" },
  { num: "12", label: "The long table" },
];

/** Section 01 — Discover: numbers, portraits and the room's promise. */
export default function Discover() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el || prefersReducedMotion()) return;
      const stats = el.querySelectorAll<HTMLElement>(".discover-stats > *");
      gsap.set(stats, { y: 34, autoAlpha: 0 });
      gsap.to(stats, {
        y: 0,
        autoAlpha: 1,
        duration: 0.9,
        ease: EASE.out,
        stagger: 0.1,
        scrollTrigger: { trigger: ".discover-stats", start: "top 86%", once: true },
      });
    },
    { scope: root, dependencies: [] },
  );

  return (
    <section ref={root} id="discover" className="section" aria-labelledby="discover-title">
      <div className="container">
        <div className="discover-head">
          <SectionHeading
            index="01"
            label="Discover"
            title={
              <>
                Where Craft <em>Meets</em> Comfort.
              </>
            }
            className="sh"
          />
          <p className="lead dh-lead" id="discover-title">
            A restaurant, café and pâtisserie sharing one address and one
            obsession — doing a small number of things, beautifully, every
            single day.
          </p>
        </div>

        <div className="discover-stats">
          {STATS.map((s) => (
            <div key={s.label}>
              <p className="stat-num">{s.num}</p>
              <p className="label stat-label">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="discover-media">
          <figure>
            <RevealImage src={discover1} alt="Plant-filled café dining room with wooden tables and soft daylight" ratio="5 / 6" parallax={7} />
            <figcaption className="figcap">
              <span>The Greenhouse Room</span>
              <span className="idx">01</span>
            </figcaption>
          </figure>
          <figure>
            <RevealImage src={discover2} alt="Golden-lit bar with shelves of bottles and pendant lamps at dusk" ratio="5 / 6" parallax={9} />
            <figcaption className="figcap">
              <span>The Golden Hour Bar</span>
              <span className="idx">02</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
