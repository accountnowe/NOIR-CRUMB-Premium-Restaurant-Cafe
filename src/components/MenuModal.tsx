import { useEffect, useRef } from "react";
import { Leaf, Plus, X } from "lucide-react";
import { gsap, useGSAP, prefersReducedMotion, EASE } from "../animations/gsapConfig";
import { lockScroll } from "../hooks/useLenis";
import { formatPrice, type MenuItem } from "../data/menuData";

interface MenuModalProps {
  item: MenuItem;
  categoryLabel?: string;
  onClose: () => void;
  onAdd: () => void;
  onReserve?: () => void;
}

/** Elegant detail dialog for a signature item. Traps focus, closes on Esc. */
export default function MenuModal({ item, categoryLabel = "From the Kitchen", onClose, onAdd, onReserve }: MenuModalProps) {
  const panel = useRef<HTMLDivElement>(null);
  const lastFocus = useRef<Element | null>(null);

  useEffect(() => {
    lastFocus.current = document.activeElement;
    lockScroll(true);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && panel.current) {
        const focusables = panel.current.querySelectorAll<HTMLElement>(
          "button, a[href], [tabindex]:not([tabindex='-1'])",
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      lockScroll(false);
      if (lastFocus.current instanceof HTMLElement) lastFocus.current.focus();
    };
  }, [onClose]);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo(
        panel.current,
        { y: 44, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.7, ease: EASE.expo },
      );
      gsap.fromTo(
        panel.current!.querySelectorAll(".mmodal-body > *, .mmodal-close"),
        { y: 22, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.6, ease: EASE.out, stagger: 0.05, delay: 0.2 },
      );
    },
    { scope: panel, dependencies: [] },
  );

  return (
    <div className="mmodal" role="dialog" aria-modal="true" aria-labelledby="mm-title">
      <div className="mmodal-bg" onClick={onClose} aria-hidden="true" />
      <div ref={panel} className="mmodal-panel">
        <button
          type="button"
          className="mmodal-close"
          onClick={onClose}
          aria-label="Close details"
        >
          <X size={18} strokeWidth={1.5} aria-hidden="true" />
        </button>
        <div className="mmodal-media">
          <img src={item.image} alt={item.name} loading="lazy" decoding="async" />
          <span className="mmodal-cat">{categoryLabel}</span>
        </div>
        <div className="mmodal-body">
          <h3 id="mm-title" className="mmodal-title">
            {item.name}
            {item.veg && (
              <span className="mcard-veg" title="Vegetarian" aria-label="Vegetarian">
                <Leaf size={18} strokeWidth={1.75} aria-hidden="true" />
              </span>
            )}
          </h3>
          <p className="mmodal-price">{formatPrice(item.price)}</p>
          <p className="mmodal-desc">{item.desc}</p>
          <ul className="mmodal-notes">
            <li>
              <span className="diamond" aria-hidden="true" />
              {item.note}
            </li>
            {item.pairing && (
              <li>
                <span className="diamond" aria-hidden="true" />
                Pairs beautifully with the {item.pairing}.
              </li>
            )}
            <li>
              <span className="diamond" aria-hidden="true" />
              {item.veg ? "Vegetarian" : "Contains meat"} · Prepared à la minute
            </li>
          </ul>
          <div className="mmodal-actions">
            <button type="button" className="btn btn--cream" onClick={onAdd} disabled={!item.available}>
              <Plus size={15} strokeWidth={1.75} aria-hidden="true" />
              {item.available ? "Add to Cart" : "Currently Unavailable"}
            </button>
            {onReserve && <button type="button" className="btn btn--ghost-inv" onClick={onReserve}>Reserve a Table</button>}
            <button type="button" className="btn btn--ghost-inv" onClick={onClose}>Back to Menu</button>
          </div>
        </div>
      </div>
    </div>
  );
}
