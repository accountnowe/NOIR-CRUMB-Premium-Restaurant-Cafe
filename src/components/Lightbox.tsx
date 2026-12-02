import { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { gsap, useGSAP, prefersReducedMotion, EASE } from "../animations/gsapConfig";
import { lockScroll } from "../hooks/useLenis";
import type { GalleryItem } from "../data/galleryData";

interface LightboxProps {
  items: GalleryItem[];
  index: number;
  onClose: () => void;
  onNavigate: (index: number) => void;
}

/** Full-screen exhibition viewer with keyboard and wrap-around navigation. */
export default function Lightbox({ items, index, onClose, onNavigate }: LightboxProps) {
  const root = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<Element | null>(null);
  const item = items[index];

  const go = (dir: 1 | -1) => {
    onNavigate((index + dir + items.length) % items.length);
  };

  /* mount/unmount: stash focus, lock the page, focus the close button */
  useEffect(() => {
    lastFocus.current = document.activeElement;
    lockScroll(true);
    closeRef.current?.focus();
    return () => {
      lockScroll(false);
      if (lastFocus.current instanceof HTMLElement) lastFocus.current.focus();
    };
  }, []);

  /* keys track the current index; Tab is trapped to the dialog buttons */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "Tab" && root.current) {
        const focusables = root.current.querySelectorAll<HTMLElement>("button");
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
    return () => window.removeEventListener("keydown", onKey);
  });

  /* opening transition */
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo(root.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.45, ease: EASE.soft });
    },
    { scope: root, dependencies: [] },
  );

  /* crossfade the stage whenever the image changes */
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo(
        ".lb-stage img, .lb-bottom > *",
        { autoAlpha: 0, scale: 0.985 },
        { autoAlpha: 1, scale: 1, duration: 0.55, ease: EASE.soft, stagger: 0.05 },
      );
    },
    { scope: root, dependencies: [index] },
  );

  return (
    <div ref={root} className="lb" role="dialog" aria-modal="true" aria-label={`Gallery — ${item.caption}`}>
      <div className="lb-top">
        <span className="lb-count">
          {String(index + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
        </span>
        <button
          type="button"
          ref={closeRef}
          className="lb-close"
          onClick={onClose}
          aria-label="Close gallery"
        >
          <X size={18} strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>

      <div className="lb-stage">
        <img src={item.src} alt={item.alt} decoding="async" />
        <button
          type="button"
          className="lb-nav lb-nav--prev"
          onClick={() => go(-1)}
          aria-label="Previous image"
        >
          <ChevronLeft size={20} strokeWidth={1.5} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="lb-nav lb-nav--next"
          onClick={() => go(1)}
          aria-label="Next image"
        >
          <ChevronRight size={20} strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>

      <div className="lb-bottom">
        <p className="lb-cap">{item.caption}</p>
        <p className="lb-tag">{item.tag}</p>
      </div>
    </div>
  );
}
