import { useEffect, useRef, useState } from "react";
import { ArrowUpLeft, ArrowUpRight, Menu, ShoppingBag, X } from "lucide-react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { gsap, useGSAP, EASE, prefersReducedMotion } from "../animations/gsapConfig";
import { lockScroll } from "../hooks/useLenis";
import { useStore } from "../context/StoreContext";

const LINKS = [
  { to: "/story", label: "Our Story" },
  { to: "/menu", label: "Menu" },
  { to: "/#experience", label: "Experience" },
  { to: "/gallery", label: "Gallery" },
  { to: "/contact", label: "Contact" },
];

const MOBILE_LINKS = [
  { to: "/", label: "Home" },
  { to: "/#discover", label: "Discover" },
  ...LINKS,
];

const SECTION_IDS = ["discover", "story", "menu", "experience", "gallery", "reserve", "find-us"];
const DASHBOARD_HINT_KEY = "noir-and-crumb-dashboard-hint-seen";

export default function Navbar() {
  const { data, cartCount } = useStore();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("");
  const [open, setOpen] = useState(false);
  const [showDashboardHint, setShowDashboardHint] = useState(false);
  const bar = useRef<HTMLElement>(null);
  const progress = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        setScrolled(y > 40);
        const max = document.documentElement.scrollHeight - window.innerHeight;
        if (progress.current && max > 0) gsap.set(progress.current, { scaleX: Math.min(1, y / max) });
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    if (location.pathname !== "/") return;
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => { if (entry.isIntersecting) setActive(entry.target.id); }),
      { rootMargin: "-38% 0px -55% 0px" },
    );
    SECTION_IDS.forEach((id) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, [location.pathname]);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(DASHBOARD_HINT_KEY)) return;
      sessionStorage.setItem(DASHBOARD_HINT_KEY, "seen");
    } catch {
      return;
    }
    setShowDashboardHint(true);
    const timer = window.setTimeout(() => setShowDashboardHint(false), 10000);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!open) return;
    lockScroll(true);
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      lockScroll(false);
    };
  }, [open]);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from(".nav-in > *", { y: -18, autoAlpha: 0, duration: 0.9, ease: EASE.out, stagger: 0.07, delay: 0.08 });
    },
    { scope: bar, dependencies: [] },
  );

  useGSAP(
    () => {
      const element = document.getElementById("mmenu");
      if (!element) return;
      const links = element.querySelectorAll<HTMLElement>(".mmenu-link");
      const foot = element.querySelectorAll<HTMLElement>(".mmenu-foot > *");
      const close = element.querySelector<HTMLElement>(".mmenu-close");
      if (prefersReducedMotion()) {
        gsap.set(element, { clipPath: open ? "inset(0 0 0% 0)" : "inset(0 0 100% 0)", visibility: open ? "visible" : "hidden" });
        return;
      }
      if (open) {
        gsap.set(element, { visibility: "visible" });
        gsap.timeline()
          .fromTo(element, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.75, ease: EASE.inOut })
          .fromTo(close, { autoAlpha: 0, rotate: -90 }, { autoAlpha: 1, rotate: 0, duration: 0.4, ease: EASE.out }, 0.5)
          .fromTo(links, { y: 44, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7, ease: EASE.expo, stagger: 0.05 }, 0.35)
          .fromTo(foot, { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.5, ease: EASE.out, stagger: 0.05 }, 0.7);
      } else {
        gsap.to(element, { clipPath: "inset(0 0 100% 0)", duration: 0.6, ease: EASE.inOut, onComplete: () => gsap.set(element, { visibility: "hidden" }) });
      }
    },
    { dependencies: [open] },
  );

  return (
    <>
      <header ref={bar} className={`nav ${scrolled ? "is-scrolled" : ""}`}>
        <div className="container nav-in">
          <Link to="/" className="nav-brand" aria-label={`${data.settings.restaurantName} — home`}>
            {data.settings.restaurantName}
          </Link>
          <nav className="nav-links" aria-label="Primary">
            {LINKS.map((link) => link.to.includes("#") ? (
              <Link key={link.to} to={link.to} className={`nav-link ${active === link.to.split("#")[1] ? "is-active" : ""}`}>
                <span className="nav-diamond" aria-hidden="true" />{link.label}
              </Link>
            ) : (
              <NavLink key={link.to} to={link.to} className={({ isActive }) => `nav-link ${isActive ? "is-active" : ""}`}>
                <span className="nav-diamond" aria-hidden="true" />{link.label}
              </NavLink>
            ))}
          </nav>
          <div className="nav-right">
            <Link to="/cart" className="nav-cart" aria-label={`Shopping bag with ${cartCount} items`}>
              <ShoppingBag size={18} strokeWidth={1.5} aria-hidden="true" />
              {cartCount > 0 && <span>{cartCount}</span>}
            </Link>
            <div className="nav-dashboard-wrap">
              <Link to="/dashboard-preview" className="nav-dashboard">
                <span className="nav-dashboard-label">Admin Experience</span><ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
              </Link>
              {showDashboardHint && <div className="dashboard-hint" role="status"><span>Curious what happens behind the scenes?</span><ArrowUpLeft size={17} strokeWidth={1.5} aria-hidden="true" /></div>}
            </div>
            <Link to="/reservations" className="btn btn--cream nav-cta">
              Reserve a Table<ArrowUpRight size={15} strokeWidth={1.75} aria-hidden="true" />
            </Link>
            <button type="button" className="nav-burger" aria-expanded={open} aria-controls="mmenu" onClick={() => setOpen(true)}>
              <Menu size={20} strokeWidth={1.5} aria-hidden="true" /><span className="sr-only">Open menu</span>
            </button>
          </div>
        </div>
        <div className="progress" ref={progress} aria-hidden="true" />
      </header>

      <div id="mmenu" className="mmenu" role="dialog" aria-modal="true" aria-label="Site menu" inert={!open ? true : undefined}>
        <button type="button" className="mmenu-close" onClick={() => setOpen(false)} aria-label="Close menu"><X size={20} strokeWidth={1.5} aria-hidden="true" /></button>
        <div className="container mmenu-in">
          {MOBILE_LINKS.map((link, index) => (
            <Link key={link.to} to={link.to} className="mmenu-link" onClick={() => setOpen(false)}><sup>0{index + 1}</sup>{link.label}</Link>
          ))}
          <Link to="/dashboard-preview" className="mmenu-link mmenu-link--dashboard" onClick={() => setOpen(false)}><sup>08</sup>Admin Experience <ArrowUpRight size={22} strokeWidth={1.3} aria-hidden="true" /></Link>
          <Link to="/reservations" className="mmenu-link" onClick={() => setOpen(false)}><sup>09</sup>Reserve a Table</Link>
        </div>
        <div className="container mmenu-foot">
          <span>{data.settings.phone}</span><span>{data.settings.email}</span><span>{data.settings.address}</span>
        </div>
      </div>
    </>
  );
}
