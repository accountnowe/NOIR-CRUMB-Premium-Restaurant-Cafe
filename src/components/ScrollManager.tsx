import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { ScrollTrigger } from "../animations/gsapConfig";
import { getLenis } from "../hooks/useLenis";

const TITLES: Record<string, string> = {
  "/": "Noir & Crumb — Contemporary Restaurant · Artisan Café",
  "/story": "Our Story — Noir & Crumb",
  "/menu": "The Menu — Noir & Crumb",
  "/gallery": "Gallery — Noir & Crumb",
  "/reservations": "Reservations — Noir & Crumb",
  "/contact": "Contact — Noir & Crumb",
  "/cart": "Your Cart — Noir & Crumb",
  "/checkout": "Checkout — Noir & Crumb",
};

export default function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    document.title = pathname.startsWith("/order/")
      ? "Track Your Order — Noir & Crumb"
      : pathname.startsWith("/dashboard-preview")
        ? "Interactive Dashboard Preview — Noir & Crumb"
        : pathname.startsWith("/admin")
          ? "Admin — Noir & Crumb"
          : TITLES[pathname] ?? "Noir & Crumb";

    const timer = window.setTimeout(() => {
      if (hash) {
        const target = document.getElementById(hash.slice(1));
        if (target) {
          if (getLenis()) getLenis()?.scrollTo(target, { offset: -70, immediate: true });
          else target.scrollIntoView({ block: "start" });
        }
      } else {
        if (getLenis()) getLenis()?.scrollTo(0, { immediate: true });
        else window.scrollTo(0, 0);
      }
      ScrollTrigger.refresh();
    }, 40);
    return () => window.clearTimeout(timer);
  }, [pathname, hash]);

  return null;
}
