import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import PageHero from "../components/PageHero";
import SectionHeading from "../components/SectionHeading";
import RevealImage from "../components/RevealImage";
import SmartImage from "../components/SmartImage";
import phil1 from "../assets/img/phil-1.jpg";
import phil2 from "../assets/img/phil-2.jpg";
import exp4 from "../assets/img/exp-4.jpg";
import exp5 from "../assets/img/exp-5.jpg";
import menu01 from "../assets/img/menu-01.jpg";
import g04 from "../assets/img/g-04.jpg";
import g02 from "../assets/img/g-02.jpg";

export default function StoryPage() {
  return (
    <>
      <PageHero index="01" label="Our Story" title={<>A small room.<br /><em>A lasting ritual.</em></>} description="Noir & Crumb began with twelve seats, one oven and a belief that the most memorable luxury is genuine care.">
        <Link to="/reservations" className="btn btn--cream">Come Meet Us<ArrowUpRight size={15} strokeWidth={1.75} aria-hidden="true" /></Link>
      </PageHero>

      <section className="section story-origin">
        <div className="container story-page-grid">
          <div className="story-page-media"><RevealImage src={phil1} alt="The intimate Noir and Crumb dining room in warm evening light" ratio="4 / 5" parallax={8} /></div>
          <div className="story-page-copy">
            <SectionHeading index="01" label="The Beginning" title={<>Twelve seats.<br /><em>One stubborn idea.</em></>} />
            <p className="lead">In 2016, chef Aanya Mehta opened an espresso counter on Lantern Row. The menu was short, the playlist was borrowed and the bread was baked before the city woke.</p>
            <p className="body-copy">The neighbourhood arrived slowly, then all at once. Regulars claimed the counter seats. Friends brought friends. Dinner began as a handful of plates written on the back of an envelope — and a twelve-seat café grew into the restaurant, pâtisserie and late-night room it is today.</p>
            <p className="body-copy">The room has changed. The ritual has not: ovens lit before sunrise, coffee dialled in before the first guest, and every plate carried across the pass with intention.</p>
          </div>
        </div>
      </section>

      <section className="section story-chef on-dark">
        <div className="container story-page-grid story-page-grid--reverse">
          <div className="story-page-copy">
            <SectionHeading index="02" label="The Chef" title={<>Cooking with<br /><em>quiet precision.</em></>} onDark />
            <p className="lead" style={{ color: "var(--cream-soft)" }}>Aanya Mehta&rsquo;s cooking moves between the familiarity of a neighbourhood table and the precision of a fine-dining kitchen.</p>
            <p className="body-copy" style={{ color: "var(--cream-soft)" }}>Trained in classical French technique and raised on her grandmother&rsquo;s Mangalorean kitchen, she builds menus around the ingredient rather than the spectacle. A sauce may simmer for two days; a dessert may be refined for months. Nothing leaves the pass until it is both beautiful and delicious.</p>
            <blockquote className="story-chef-quote">&ldquo;Hospitality is not a performance. It is the feeling that someone has thought carefully about your evening.&rdquo;</blockquote>
            <p className="label label--dark">Aanya Mehta · Founder &amp; Chef</p>
          </div>
          <div className="story-page-media"><RevealImage src={exp4} alt="Chef Aanya Mehta working carefully at the open kitchen pass" ratio="4 / 5" parallax={7} /></div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeading index="03" label="The Craft" title={<>Ingredient first.<br /><em>Always.</em></>} />
          <div className="craft-grid">
            <article><RevealImage src={menu01} alt="Hand-rolled pasta finished with truffle cream" ratio="4 / 5" parallax={5} /><p className="label">01 · The Kitchen</p><h3>Made by hand</h3><p>Pasta rolled each morning, sauces built over hours and vegetables chosen for flavour rather than convenience.</p></article>
            <article><RevealImage src={g04} alt="Fresh bread loaves lined up at the bakery counter" ratio="4 / 5" parallax={5} /><p className="label">02 · The Bakery</p><h3>Time as an ingredient</h3><p>Forty-eight-hour ferments, cultured butter and pastry folds that cannot be rushed. The first ovens switch on at five.</p></article>
            <article><RevealImage src={g02} alt="Barista pouring steamed milk over a fresh espresso" ratio="4 / 5" parallax={5} /><p className="label">03 · The Brew Bar</p><h3>Dialled in daily</h3><p>Single-origin coffees roasted nearby, measured and tasted before service. Every cup is an invitation to slow down.</p></article>
          </div>
        </div>
      </section>

      <section className="story-atmosphere">
        <SmartImage src={exp5} alt="The warm, softly lit Noir and Crumb bar after dark" eager />
        <div className="story-atmosphere-veil" aria-hidden="true" />
        <div className="container story-atmosphere-copy">
          <p className="label label--dark"><span className="diamond" />The Room</p>
          <h2>Warm light.<br /><em>Long conversations.</em></h2>
          <p>Low pendant lights, worn leather, the hum of the espresso machine. A room designed for the kind of evening that forgets to check the time.</p>
          <Link to="/gallery" className="btn btn--cream">Step Inside<ArrowUpRight size={15} strokeWidth={1.75} aria-hidden="true" /></Link>
        </div>
      </section>

      <section className="section story-closing">
        <div className="container story-closing-inner">
          <RevealImage src={phil2} alt="Espresso being poured into a ceramic cup on a polished tray" ratio="4 / 3" parallax={6} />
          <div><p className="label">A neighbourhood institution</p><h2 className="h-display">The best things are<br /><em>worth savouring.</em></h2><p className="lead">From the first pour to the last course, we hope you find a little time for yourself here.</p><Link to="/menu" className="text-link">Explore the menu <span aria-hidden="true">↗</span></Link></div>
        </div>
      </section>
    </>
  );
}
