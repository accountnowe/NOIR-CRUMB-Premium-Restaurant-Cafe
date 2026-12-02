import { useRef, useState } from "react";
import { Plus } from "lucide-react";
import { gsap, useGSAP, ScrollTrigger, prefersReducedMotion, EASE } from "../animations/gsapConfig";
import SmartImage from "./SmartImage";
import Lightbox from "./Lightbox";
import { useStore } from "../context/StoreContext";

interface GalleryGridProps {
  limit?: number;
  filters?: boolean;
}

export default function GalleryGrid({ limit, filters = false }: GalleryGridProps) {
  const root = useRef<HTMLDivElement>(null);
  const { data } = useStore();
  const [filter, setFilter] = useState("all");
  const [lightbox, setLightbox] = useState<number | null>(null);
  const sorted = [...data.gallery].sort((a, b) => a.order - b.order);
  const tags = Array.from(new Set(sorted.map((item) => item.tag)));
  const visible = sorted.filter((item) => filter === "all" || item.tag === filter).slice(0, limit ?? sorted.length);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const items = root.current?.querySelectorAll<HTMLElement>(".jitem");
      if (!items?.length) return;
      gsap.fromTo(items, { autoAlpha: 0, y: 30, clipPath: "inset(0 0 18% 0)" }, {
        autoAlpha: 1, y: 0, clipPath: "inset(0 0 0% 0)", duration: 1, ease: EASE.expo, stagger: 0.06,
        scrollTrigger: { trigger: root.current, start: "top 82%", once: true },
      });
      window.setTimeout(() => ScrollTrigger.refresh(), 100);
    },
    { scope: root, dependencies: [filter, visible.length] },
  );

  if (!sorted.length) return <p className="menu-empty">A new visual journal is being prepared.</p>;

  return (
    <div ref={root}>
      {filters && (
        <div className="menu-filters gallery-filters" role="group" aria-label="Filter gallery">
          <button type="button" className={`mfilter ${filter === "all" ? "is-active" : ""}`} aria-pressed={filter === "all"} onClick={() => setFilter("all")}>All</button>
          {tags.map((tag) => <button key={tag} type="button" className={`mfilter ${filter === tag ? "is-active" : ""}`} aria-pressed={filter === tag} onClick={() => setFilter(tag)}>{tag}</button>)}
        </div>
      )}
      <div className="journal-grid">
        {visible.map((item, index) => (
          <button key={item.id} type="button" className="jitem" data-cursor="View" onClick={() => setLightbox(index)} aria-label={`${item.caption} — open image ${index + 1} of ${visible.length}`}>
            <SmartImage src={item.src} alt={item.alt} />
            <span className="jitem-veil" aria-hidden="true"><span className="jitem-cap">{item.caption}</span><span className="jitem-tag"><Plus size={12} strokeWidth={2} style={{ verticalAlign: "-2px" }} /> {item.tag}</span></span>
          </button>
        ))}
      </div>
      {lightbox !== null && visible[lightbox] && (
        <Lightbox items={visible} index={lightbox} onClose={() => setLightbox(null)} onNavigate={setLightbox} />
      )}
    </div>
  );
}
