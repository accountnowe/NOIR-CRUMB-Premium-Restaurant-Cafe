import { useRef, type CSSProperties } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { gsap, useGSAP, prefersReducedMotion, EASE } from "../animations/gsapConfig";
import { useLenis } from "../hooks/useLenis";
import { useStore } from "../context/StoreContext";
import CustomCursor from "./CustomCursor";
import Navbar from "./Navbar";
import Footer from "./Footer";

export default function PublicLayout() {
  const { data, storageError } = useStore();
  const location = useLocation();
  const root = useRef<HTMLDivElement>(null);
  useLenis(true);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const page = root.current?.querySelector<HTMLElement>(".route-page");
      if (!page) return;
      gsap.fromTo(page, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.7, ease: EASE.out });
    },
    { scope: root, dependencies: [location.pathname] },
  );

  return (
    <div
      className="public-site"
      style={{ "--announcement-height": data.settings.announcement ? "36px" : "0px" } as CSSProperties}
    >
      <a className="skip-link" href="#main">Skip to content</a>
      {data.settings.announcement && (
        <div className="site-announcement" role="status">{data.settings.announcement}</div>
      )}
      {storageError && <div className="storage-warning" role="alert">{storageError}</div>}
      <CustomCursor />
      <Navbar />
      <main id="main" className="public-main">
        <div ref={root} className="route-page" key={location.pathname}>
          <Outlet />
        </div>
      </main>
      <Footer />
    </div>
  );
}
