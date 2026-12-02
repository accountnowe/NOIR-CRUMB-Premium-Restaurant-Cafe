import { useEffect, useRef } from "react";
import { ArrowRight, ArrowUpRight, CalendarDays, Compass, Lock, RotateCcw, ShoppingBag, UtensilsCrossed } from "lucide-react";
import { gsap, useGSAP, prefersReducedMotion, EASE } from "../../animations/gsapConfig";
import AdminWelcomeShowcase from "./AdminWelcomeShowcase";

interface AdminPreviewWelcomeProps {
  onStartTour: () => void;
  onExplore: () => void;
}

export function AdminPreviewWelcome({ onStartTour, onExplore }: AdminPreviewWelcomeProps) {
  const root = useRef<HTMLElement>(null);
  const primary = useRef<HTMLButtonElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion() || !root.current) return;
      const timeline = gsap.timeline({ defaults: { ease: EASE.expo } });
      timeline
        .fromTo(".admin-welcome-orbit", { scale: 0.9, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 1.5 })
        .fromTo("[data-welcome-top]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.7 }, 0.05)
        .fromTo("[data-welcome-eyebrow]", { y: 10, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7 }, 0.12)
        .fromTo(".admin-welcome-heading-mask > span", { yPercent: 112, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 1.05, stagger: 0.12 }, 0.2)
        .fromTo("[data-welcome-intro]", { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, stagger: 0.09 }, 0.58)
        .fromTo("[data-welcome-dashboard]", { y: 34, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.05 }, 0.48)
        .fromTo("[data-welcome-float]", { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, stagger: 0.1 }, 0.92)
        .fromTo("[data-welcome-feature]", { y: 12, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.65, stagger: 0.07 }, 1.02)
        .fromTo("[data-welcome-foot]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.7 }, 1.08);
      gsap.to("[data-welcome-float]", { y: -5, duration: 3.4, ease: "sine.inOut", repeat: -1, yoyo: true, delay: 1.8 });
    },
    { scope: root, dependencies: [] },
  );

  useEffect(() => {
    primary.current?.focus({ preventScroll: true });
  }, []);

  return (
    <main ref={root} className="admin-preview-welcome" aria-labelledby="admin-welcome-title">
      <div className="admin-welcome-atmosphere" aria-hidden="true">
        <div className="admin-welcome-orbit"><span /><span /><span /></div>
        <div className="admin-welcome-glow" />
      </div>
      <header className="admin-welcome-top" data-welcome-top>
        <span className="admin-welcome-brand">NOIR <i>&amp;</i> CRUMB</span>
        <span>Public demonstration</span>
      </header>
      <div className="admin-welcome-layout">
        <section className="admin-welcome-editorial" aria-label="Welcome to the Admin Experience">
          <p className="admin-welcome-eyebrow" data-welcome-eyebrow><Compass size={15} strokeWidth={1.5} aria-hidden="true" />Interactive Preview</p>
          <h1 id="admin-welcome-title">
            <span className="admin-welcome-heading-mask"><span>Behind every beautiful experience,</span></span>
            <em className="admin-welcome-heading-mask"><span>there's a thoughtful operation.</span></em>
          </h1>
          <p className="admin-welcome-description" data-welcome-intro>Discover how your restaurant's digital operations come together in one connected workspace.</p>
          <div className="admin-welcome-actions" data-welcome-intro>
            <button ref={primary} type="button" className="admin-welcome-button admin-welcome-button--primary" onClick={onStartTour}>Start Guided Tour<ArrowRight size={16} strokeWidth={1.6} aria-hidden="true" /></button>
            <button type="button" className="admin-welcome-button admin-welcome-button--secondary" onClick={onExplore}>Explore Independently<ArrowUpRight size={16} strokeWidth={1.6} aria-hidden="true" /></button>
          </div>
          <p className="admin-welcome-note" data-welcome-intro><Lock size={13} strokeWidth={1.5} aria-hidden="true" />You're exploring a public demonstration. Browse every section and try the real forms with fictional data; only final administrative commits are restricted.</p>
        </section>
        <AdminWelcomeShowcase />
      </div>
      <ul className="admin-welcome-features" aria-label="Included workspace features">
        <li data-welcome-feature><ShoppingBag size={17} strokeWidth={1.4} aria-hidden="true" /><div><strong>Orders</strong><span>Track customer orders and fulfilment.</span></div></li>
        <li data-welcome-feature><CalendarDays size={17} strokeWidth={1.4} aria-hidden="true" /><div><strong>Reservations</strong><span>Explore bookings and guest activity.</span></div></li>
        <li data-welcome-feature><UtensilsCrossed size={17} strokeWidth={1.4} aria-hidden="true" /><div><strong>Menu Management</strong><span>Discover how dishes and categories are organised.</span></div></li>
      </ul>
      <footer className="admin-welcome-foot" data-welcome-foot><span>One connected workspace</span><span>Orders · Reservations · Menu · Content</span></footer>
    </main>
  );
}

interface AdminPreviewCompletionProps {
  onExplore: () => void;
  onRestart: () => void;
  onWelcome: () => void;
}

export function AdminPreviewCompletion({ onExplore, onRestart, onWelcome }: AdminPreviewCompletionProps) {
  const root = useRef<HTMLElement>(null);
  const primary = useRef<HTMLButtonElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion() || !root.current) return;
      const bits = root.current.querySelectorAll<HTMLElement>("[data-completion-reveal]");
      gsap.fromTo(bits, { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9, ease: EASE.expo, stagger: 0.08, delay: 0.06 });
    },
    { scope: root, dependencies: [] },
  );

  useEffect(() => {
    primary.current?.focus();
  }, []);

  return (
    <main ref={root} className="admin-preview-completion" aria-labelledby="admin-completion-title">
      <div className="admin-completion-mark" data-completion-reveal aria-hidden="true">N<i>&amp;</i>C</div>
      <p className="admin-welcome-eyebrow" data-completion-reveal>Guided tour complete</p>
      <h1 id="admin-completion-title" data-completion-reveal>You're ready<br /><em>to explore.</em></h1>
      <p className="admin-welcome-description" data-completion-reveal>That was a look behind the scenes at the NOIR &amp; CRUMB management experience.</p>
      <div className="admin-welcome-actions" data-completion-reveal>
        <button ref={primary} type="button" className="admin-welcome-button admin-welcome-button--primary" onClick={onExplore}>Admin Experience<ArrowUpRight size={16} strokeWidth={1.6} aria-hidden="true" /></button>
        <button type="button" className="admin-welcome-button admin-welcome-button--secondary" onClick={onRestart}><RotateCcw size={15} strokeWidth={1.6} aria-hidden="true" />Restart Tour</button>
      </div>
      <button type="button" className="admin-completion-back" onClick={onWelcome} data-completion-reveal>Return to Welcome</button>
    </main>
  );
}
