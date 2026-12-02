import { useMemo, useRef, useState } from "react";
import { ArrowDownRight, Leaf, Plus, Search, ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";
import { gsap, useGSAP, ScrollTrigger, prefersReducedMotion, EASE } from "../animations/gsapConfig";
import SmartImage from "../components/SmartImage";
import { useToast } from "../components/Toast";
import { useStore } from "../context/StoreContext";
import { formatPrice } from "../lib/format";
import menu01 from "../assets/img/menu-01.jpg";

export default function MenuPage() {
  const root = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLElement>(null);
  const { data, addToCart, cartCount } = useStore();
  const { notify } = useToast();
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const categories = [...data.categories].sort((a, b) => a.order - b.order);
  const signatureDish = data.menuItems.find((item) => item.id === "truffle-linguine") ?? data.menuItems.find((item) => item.featured) ?? data.menuItems[0];
  const visible = useMemo(() => data.menuItems.filter((item) => {
    const matchesCategory = filter === "all" || item.category === filter;
    const categoryName = categories.find((category) => category.id === item.category)?.name ?? "";
    const search = query.trim().toLowerCase();
    return matchesCategory && (!search || `${item.name} ${item.desc} ${categoryName}`.toLowerCase().includes(search));
  }), [data.menuItems, filter, query, categories]);

  useGSAP(
    () => {
      if (prefersReducedMotion() || !hero.current) return;
      const imageFrame = hero.current.querySelector<HTMLElement>(".menu-hero-image-frame");
      const image = hero.current.querySelector<HTMLElement>(".menu-hero-image-frame img");
      const titleLines = hero.current.querySelectorAll<HTMLElement>(".menu-hero-title > span");
      const details = hero.current.querySelectorAll<HTMLElement>(".menu-hero-label, .menu-hero-desc, .menu-hero-actions, .menu-hero-details");
      gsap.fromTo(imageFrame, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 1.25, ease: EASE.inOut, delay: 0.08 });
      gsap.fromTo(image, { scale: 1.12 }, { scale: 1, duration: 1.6, ease: EASE.out, delay: 0.08 });
      gsap.fromTo(titleLines, { yPercent: 115 }, { yPercent: 0, duration: 1.05, ease: EASE.expo, stagger: 0.1, delay: 0.16 });
      gsap.fromTo(details, { y: 22, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.85, ease: EASE.out, stagger: 0.08, delay: 0.42 });
      gsap.to(image, { yPercent: 7, ease: "none", scrollTrigger: { trigger: hero.current, start: "top top", end: "bottom top", scrub: true } });
      window.setTimeout(() => ScrollTrigger.refresh(), 80);
    },
    { scope: hero, dependencies: [] },
  );

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const cards = root.current?.querySelectorAll<HTMLElement>(".full-menu-card");
      if (!cards?.length) return;
      gsap.fromTo(cards, { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.75, ease: EASE.out, stagger: 0.045 });
      window.setTimeout(() => ScrollTrigger.refresh(), 80);
    },
    { scope: root, dependencies: [filter, query] },
  );

  return (
    <>
      <section ref={hero} className="menu-hero" aria-labelledby="menu-hero-title">
        <div className="menu-hero-grain" aria-hidden="true" />
        <div className="container menu-hero-inner">
          <div className="menu-hero-copy">
            <p className="label label--dark menu-hero-label"><span className="diamond" aria-hidden="true" />The Seasonal Collection</p>
            <h1 id="menu-hero-title" className="menu-hero-title"><span>Made to be</span><span><em>Remembered.</em></span></h1>
            <p className="menu-hero-desc">Seasonal plates, slow-fermented bakes and coffee dialled in every morning. A menu for long lunches and unhurried evenings.</p>
            <div className="menu-hero-actions">
              <a href="#menu-collection" className="btn btn--cream">Explore Menu<ArrowDownRight size={15} strokeWidth={1.75} aria-hidden="true" /></a>
              <Link to="/cart" className="menu-hero-cart"><ShoppingBag size={15} strokeWidth={1.75} aria-hidden="true" />Your Cart · {cartCount}</Link>
            </div>
            <div className="menu-hero-details"><span>Seasonal ingredients</span><span>House-made pasta</span><span>Est. 2015</span></div>
          </div>
          <div className="menu-hero-visual">
            <div className="menu-hero-image-frame"><SmartImage src={signatureDish?.image ?? menu01} alt={signatureDish?.name ?? "Truffle Cream Linguine"} eager /></div>
            <div className="menu-hero-dish-label"><span>Signature dish</span><strong>{signatureDish?.name ?? "Truffle Cream Linguine"}</strong><small>{signatureDish ? formatPrice(signatureDish.price) : "₹780"}</small></div>
            <span className="menu-hero-issue" aria-hidden="true">No. 02 / The Menu</span>
          </div>
        </div>
      </section>
      <section id="menu-collection" className="section menu-page">
        <div className="container">
          <div className="menu-toolbar">
            <label className="menu-search"><Search size={17} strokeWidth={1.6} aria-hidden="true" /><span className="sr-only">Search the menu</span><input type="search" placeholder="Search dishes, ingredients…" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
            <span className="menu-result-count">{visible.length} {visible.length === 1 ? "dish" : "dishes"}</span>
          </div>
          <div className="menu-filters" role="group" aria-label="Filter the menu by category">
            <button type="button" className={`mfilter ${filter === "all" ? "is-active" : ""}`} aria-pressed={filter === "all"} onClick={() => setFilter("all")}>All</button>
            {categories.map((category) => <button key={category.id} type="button" className={`mfilter ${filter === category.id ? "is-active" : ""}`} aria-pressed={filter === category.id} onClick={() => setFilter(category.id)}>{category.name}</button>)}
          </div>
          <div ref={root}>
            {visible.length ? (
              <div className="full-menu-grid">
                {visible.map((item) => {
                  const category = categories.find((entry) => entry.id === item.category);
                  return (
                    <article key={item.id} className={`full-menu-card ${!item.available ? "is-unavailable" : ""}`}>
                      <div className="full-menu-media"><SmartImage src={item.image} alt={item.name} /><span className={`availability-pill ${item.available ? "is-available" : ""}`}>{item.available ? "Available" : "Unavailable"}</span></div>
                      <div className="full-menu-body">
                        <div className="full-menu-meta"><span>{category?.name ?? "Seasonal"}</span><span className={item.veg ? "veg-mark" : "nonveg-mark"} title={item.veg ? "Vegetarian" : "Non-vegetarian"}><Leaf size={13} strokeWidth={1.8} aria-hidden="true" />{item.veg ? "Veg" : "Non-veg"}</span></div>
                        <h2>{item.name}</h2><p>{item.desc}</p>
                        <div className="full-menu-footer"><strong>{formatPrice(item.price)}</strong><button type="button" className="add-button" disabled={!item.available} onClick={() => { if (addToCart(item.id)) notify(`${item.name} added to your cart.`); }}><Plus size={15} strokeWidth={1.8} aria-hidden="true" />{item.available ? "Add to Cart" : "Sold Out"}</button></div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : <div className="empty-state"><Search size={30} strokeWidth={1.2} aria-hidden="true" /><h2>No dishes found</h2><p>Try another search or explore a different collection.</p><button type="button" className="btn btn--ghost" onClick={() => { setFilter("all"); setQuery(""); }}>Show the Full Menu</button></div>}
          </div>
          <p className="menu-page-note">Prices are inclusive of all taxes. Please let our team know about allergies when ordering.</p>
        </div>
      </section>
    </>
  );
}
