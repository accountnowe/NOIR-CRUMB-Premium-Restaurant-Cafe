import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { gsap, useGSAP, ScrollTrigger, prefersReducedMotion, EASE } from "../animations/gsapConfig";
import SectionHeading from "../components/SectionHeading";
import MenuCard from "../components/MenuCard";
import MenuModal from "../components/MenuModal";
import { useToast } from "../components/Toast";
import { useStore } from "../context/StoreContext";
import type { MenuItem } from "../data/menuData";

export default function SignatureMenu() {
  const root = useRef<HTMLElement>(null);
  const navigate = useNavigate();
  const { notify } = useToast();
  const { data, addToCart } = useStore();
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState<MenuItem | null>(null);
  const categories = [...data.categories].sort((a, b) => a.order - b.order);
  const featured = data.menuItems.filter((item) => item.featured);
  const visible = featured.filter((item) => filter === "all" || item.category === filter);
  const activeCategories = categories.filter((category) => featured.some((item) => item.category === category.id));

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const cards = root.current?.querySelectorAll<HTMLElement>(".mcard");
      if (!cards?.length) return;
      gsap.fromTo(cards, { y: 36, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.85, ease: EASE.expo, stagger: 0.06 });
    },
    { scope: root, dependencies: [filter] },
  );

  useEffect(() => {
    const timer = window.setTimeout(() => ScrollTrigger.refresh(), 80);
    return () => window.clearTimeout(timer);
  }, [filter]);

  const pad = (number: number) => String(number).padStart(2, "0");

  return (
    <section ref={root} id="menu" className="section" aria-labelledby="menu-title">
      <div className="container">
        <div className="menu-head">
          <SectionHeading index="03" label="The Menu" title={<>Made to be <em>Remembered.</em></>} className="sh" />
          <p className="lead mh-lead" id="menu-title">A few house favourites, chosen from a menu that changes with the season. Open a dish for its story, or explore the complete collection.</p>
        </div>
        <div className="menu-filters" role="group" aria-label="Filter signature dishes">
          <button type="button" className={`mfilter ${filter === "all" ? "is-active" : ""}`} aria-pressed={filter === "all"} onClick={() => setFilter("all")}>All</button>
          {activeCategories.map((category) => (
            <button key={category.id} type="button" className={`mfilter ${filter === category.id ? "is-active" : ""}`} aria-pressed={filter === category.id} onClick={() => setFilter(category.id)}>{category.name}</button>
          ))}
        </div>
        {visible.length ? (
          <div className="menu-grid">
            {visible.map((item, index) => <MenuCard key={item.id} item={item} index={pad(index + 1)} onOpen={setSelected} />)}
          </div>
        ) : <p className="menu-empty">The kitchen is refreshing this collection. Please check back soon.</p>}
        <div className="section-link-row"><button type="button" className="text-link" onClick={() => navigate("/menu")}>Discover the full menu <span aria-hidden="true">↗</span></button></div>
      </div>
      {selected && (
        <MenuModal
          item={selected}
          categoryLabel={categories.find((category) => category.id === selected.category)?.name}
          onClose={() => setSelected(null)}
          onAdd={() => {
            if (addToCart(selected.id)) {
              notify(`${selected.name} added to your cart.`);
              setSelected(null);
            }
          }}
          onReserve={() => { setSelected(null); navigate("/reservations"); }}
        />
      )}
    </section>
  );
}
