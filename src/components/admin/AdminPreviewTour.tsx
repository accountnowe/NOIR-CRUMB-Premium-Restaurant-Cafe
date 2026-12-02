import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, X } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { EASE, gsap, prefersReducedMotion, useGSAP } from "../../animations/gsapConfig";

interface TourStep {
  path: string;
  target: string;
  title: string;
  summary: string;
  capabilities: string[];
  benefit: string;
}

const TOUR_STEPS: TourStep[] = [
  {
    path: "dashboard",
    target: "dashboard-overview",
    title: "Dashboard Overview",
    summary: "Your restaurant's operational overview, bringing important activity together in one place.",
    capabilities: [
      "Monitor total orders, pending work and completed revenue.",
      "Review reservation activity, customer growth and the seven-day sales snapshot.",
      "Scan order status breakdowns and the latest orders and table requests.",
      "Use quick actions to move directly into day-to-day restaurant workflows.",
    ],
    benefit: "A clear daily picture helps the team spot what needs attention before opening individual records.",
  },
  {
    path: "orders",
    target: "orders-management",
    title: "Orders",
    summary: "Manage customer orders from the moment they are placed until fulfilment.",
    capabilities: [
      "Search, filter by status or date, and sort the complete order list.",
      "Inspect products, quantities, totals, fulfilment type and contact information.",
      "Move an order through confirmation, preparation, readiness and completion.",
      "Cancel eligible orders, remove sample records and open customer tracking in the live workspace.",
    ],
    benefit: "Keeping the full customer journey in one record reduces missed details during a busy service.",
  },
  {
    path: "reservations",
    target: "reservations-management",
    title: "Reservations",
    summary: "Manage table requests and guest expectations from the first enquiry to arrival.",
    capabilities: [
      "Browse requests and search by guest, ID, email or phone.",
      "Filter by booking status and date, then sort by booking time or recent activity.",
      "Review party size, occasion, special requests and complete contact details.",
      "Confirm or cancel reservations and remove fictional sample requests in the demo workspace.",
    ],
    benefit: "The team can prepare the right table, timing and experience for every arriving guest.",
  },
  {
    path: "enquiries",
    target: "enquiries-management",
    title: "Enquiries",
    summary: "Keep every guest message organised and follow up without losing the conversation.",
    capabilities: [
      "Search messages by guest, reference, contact information or message content.",
      "Filter by New, Read or Resolved status and sort by newest or oldest.",
      "Open the full message with contact links and the received timestamp.",
      "Mark enquiries as Read or Resolved as the team responds.",
    ],
    benefit: "A clear enquiry queue helps the team answer guests promptly and maintain a record of follow-up.",
  },
  {
    path: "menu",
    target: "menu-management",
    title: "Menu Management",
    summary: "Keep your restaurant menu organised and up to date.",
    capabilities: [
      "Search dishes and filter the collection by category.",
      "Add dishes or edit prices, descriptions, photography and pairing notes.",
      "Control vegetarian labelling, availability and featured status.",
      "Delete dishes while preserving their snapshots in existing order history.",
    ],
    benefit: "An accurate, well-presented menu helps guests choose confidently and reflects the kitchen's current offering.",
  },
  {
    path: "categories",
    target: "categories-management",
    title: "Categories",
    summary: "Organise the menu's collections and control how guests move through the offering.",
    capabilities: [
      "Add and rename menu categories.",
      "Reorder collections to match the desired public menu flow.",
      "See how many dishes belong to each category.",
      "Delete safely by moving affected dishes into another category first.",
    ],
    benefit: "A thoughtful category structure makes a large menu easier to navigate and easier for the team to maintain.",
  },
  {
    path: "gallery",
    target: "gallery-management",
    title: "Gallery Management",
    summary: "Curate the photography and visual storytelling guests see on the public website.",
    capabilities: [
      "Browse and search images by caption, category or accessibility text.",
      "Add new imagery or edit existing photographs.",
      "Maintain captions, descriptive alt text and content categories.",
      "Reorder the gallery or remove images that no longer represent the restaurant.",
    ],
    benefit: "A polished, accessible visual journal reinforces the atmosphere guests can expect in person.",
  },
  {
    path: "customers",
    target: "customers-management",
    title: "Customers",
    summary: "Keep track of your restaurant's customer relationships.",
    capabilities: [
      "Browse unified guest profiles matched by email or phone number.",
      "Review contact information, order counts and total purchase value.",
      "Open individual order and reservation histories.",
      "Identify repeat guests and understand their relationship with the restaurant.",
    ],
    benefit: "A complete guest history supports more personal service without requiring a separate customer database.",
  },
  {
    path: "settings",
    target: "settings-management",
    title: "Website Settings",
    summary: "Maintain the public-facing business information that appears across the website.",
    capabilities: [
      "Update the restaurant name, address, phone and public email.",
      "Edit opening hours and reservation contact guidance.",
      "Manage Instagram, Facebook, X and YouTube links.",
      "Publish a short site announcement for guests.",
    ],
    benefit: "Centralising guest-facing information keeps the website consistent and makes routine updates straightforward.",
  },
];

interface SpotlightRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface PanelLayout {
  left: number;
  top: number;
  width: number;
  maxHeight: number;
}

interface AdminPreviewTourProps {
  onExit: () => void;
  onComplete: () => void;
}

const DISCOVERY_DELAY = 3500;
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

export default function AdminPreviewTour({ onExit, onComplete }: AdminPreviewTourProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [compact, setCompact] = useState(() => window.matchMedia("(max-width: 900px)").matches);
  const [spotlight, setSpotlight] = useState<SpotlightRect | null>(null);
  const [panelVisible, setPanelVisible] = useState(false);
  const [panelLayout, setPanelLayout] = useState<PanelLayout>({ left: 16, top: 16, width: 400, maxHeight: 800 });
  const [exiting, setExiting] = useState(false);
  const panelRef = useRef<HTMLElement>(null);
  const activeTargetRef = useRef<HTMLElement | null>(null);
  const leaving = useRef(false);
  const revealTimer = useRef(0);
  const exitTween = useRef<gsap.core.Tween | null>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const titleId = useId();
  const summaryId = useId();
  const step = TOUR_STEPS[stepIndex];
  const targetPath = `/dashboard-preview/${step.path}`;
  const routePath = location.pathname.replace(/\/$/, "");

  useEffect(() => {
    const media = window.matchMedia("(max-width: 900px)");
    const update = () => setCompact(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  const leaveTour = useCallback((callback: () => void) => {
    if (leaving.current) return;
    leaving.current = true;
    window.clearTimeout(revealTimer.current);
    setExiting(true);
    const panel = panelRef.current;
    if (!panel || prefersReducedMotion()) {
      callback();
      return;
    }
    exitTween.current = gsap.to(panel, { autoAlpha: 0, y: 10, duration: 0.2, ease: EASE.out, onComplete: callback });
  }, []);

  const requestExit = useCallback(() => leaveTour(onExit), [leaveTour, onExit]);
  const finishTour = useCallback(() => leaveTour(onComplete), [leaveTour, onComplete]);

  const goToStep = useCallback((index: number) => {
    if (leaving.current) return;
    const nextIndex = clamp(index, 0, TOUR_STEPS.length - 1);
    if (nextIndex === stepIndex && routePath === `/dashboard-preview/${TOUR_STEPS[nextIndex].path}`) return;
    window.clearTimeout(revealTimer.current);
    setPanelVisible(false);
    setPanelLayout({ left: 16, top: 16, width: 400, maxHeight: 800 });
    setSpotlight(null);
    setStepIndex(nextIndex);
    const nextPath = `/dashboard-preview/${TOUR_STEPS[nextIndex].path}`;
    if (routePath !== nextPath) navigate(nextPath, { replace: true });
  }, [navigate, routePath, stepIndex]);

  const goNext = useCallback(() => {
    if (stepIndex === TOUR_STEPS.length - 1) {
      finishTour();
      return;
    }
    goToStep(stepIndex + 1);
  }, [finishTour, goToStep, stepIndex]);

  const goPrevious = useCallback(() => goToStep(stepIndex - 1), [goToStep, stepIndex]);

  useEffect(() => {
    const routeStep = TOUR_STEPS.findIndex((entry) => routePath === `/dashboard-preview/${entry.path}`);
    if (routeStep >= 0 && routeStep !== stepIndex && !leaving.current) {
      window.clearTimeout(revealTimer.current);
      setPanelVisible(false);
      setSpotlight(null);
      setStepIndex(routeStep);
    }
  }, [routePath, stepIndex]);

  useEffect(() => {
    if (routePath !== targetPath || leaving.current) {
      setSpotlight(null);
      setPanelVisible(false);
      return;
    }

    let cancelled = false;
    let retryTimer = 0;
    let frame = 0;
    let attempts = 0;
    let observer: ResizeObserver | null = null;
    let target: HTMLElement | null = null;

    setPanelVisible(false);
    setSpotlight(null);

    const getTarget = () => {
      const preferred = document.querySelector<HTMLElement>(`[data-tour-mobile="${step.target}"]`);
      const desktop = document.querySelector<HTMLElement>(`[data-tour="${step.target}"]`);
      return compact ? preferred ?? desktop : desktop ?? preferred;
    };

    const updateSpotlight = () => {
      frame = 0;
      if (cancelled || !target) return;
      const rect = target.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const padding = compact ? 6 : 9;
      const left = Math.max(8, rect.left - padding);
      const top = Math.max(8, rect.top - padding);
      const right = Math.min(window.innerWidth - 8, rect.right + padding);
      const bottom = Math.min(window.innerHeight - 8, rect.bottom + padding);
      if (right <= left || bottom <= top) return;
      setSpotlight({ left, top, width: right - left, height: bottom - top });
    };

    const scheduleUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(updateSpotlight);
    };

    const findTarget = () => {
      if (cancelled) return;
      target = getTarget();
      if (!target) {
        attempts += 1;
        if (attempts < 100) retryTimer = window.setTimeout(findTarget, 50);
        return;
      }

      activeTargetRef.current = target;
      target.classList.add("admin-tour-target");
      target.setAttribute("data-tour-active", "true");
      observer = new ResizeObserver(scheduleUpdate);
      observer.observe(target);

      const rect = target.getBoundingClientRect();
      const desiredTop = compact ? 88 : 100;
      const behavior = prefersReducedMotion() ? "auto" : "smooth";
      if (Math.abs(rect.top - desiredTop) > 36 || rect.bottom > window.innerHeight - 20) {
        window.scrollTo({ top: Math.max(0, window.scrollY + rect.top - desiredTop), behavior });
      }
      updateSpotlight();
      revealTimer.current = window.setTimeout(() => {
        if (!cancelled) setPanelVisible(true);
      }, DISCOVERY_DELAY);
    };

    findTarget();
    window.addEventListener("scroll", scheduleUpdate, true);
    window.addEventListener("resize", scheduleUpdate);
    return () => {
      cancelled = true;
      window.clearTimeout(retryTimer);
      window.clearTimeout(revealTimer.current);
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scheduleUpdate, true);
      window.removeEventListener("resize", scheduleUpdate);
      observer?.disconnect();
      if (target) {
        target.classList.remove("admin-tour-target");
        target.removeAttribute("data-tour-active");
      }
      if (activeTargetRef.current === target) activeTargetRef.current = null;
    };
  }, [compact, routePath, step.target, targetPath]);

  useGSAP(
    () => {
      if (!panelVisible || !panelRef.current || prefersReducedMotion()) return;
      const context = gsap.context(() => {
        gsap.fromTo(panelRef.current, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: EASE.out });
      }, panelRef);
      return () => context.revert();
    },
    { scope: panelRef, dependencies: [panelVisible, stepIndex] },
  );

  useLayoutEffect(() => {
    if (!spotlight || !panelVisible) return;
    const panel = panelRef.current;
    const target = activeTargetRef.current;
    if (!panel || !target) return;

    const positionPanel = () => {
      const rect = target.getBoundingClientRect();
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;

      if (compact) {
        const edge = 12;
        const safeTop = 78;
        const gap = 12;
        const width = viewportWidth - edge * 2;
        const maxHeight = Math.max(120, Math.min(viewportHeight * 0.46, viewportHeight - safeTop - edge * 2));
        const height = Math.min(panel.offsetHeight, maxHeight);
        const bottomTop = viewportHeight - edge - height;
        const placeAtBottom = rect.bottom + gap <= bottomTop;
        const top = placeAtBottom ? bottomTop : Math.max(safeTop, rect.top - gap - height);
        setPanelLayout({ left: edge, top, width, maxHeight });
        return;
      }

      const main = document.querySelector<HTMLElement>(".admin-main")?.getBoundingClientRect();
      const width = Math.min(400, viewportWidth - 32);
      const left = main ? main.right - 16 - width : viewportWidth - 16 - width;
      const maxHeight = viewportHeight - 108;
      const height = Math.min(panel.offsetHeight, maxHeight);
      const top = clamp(rect.top + rect.height / 2 - height / 2, 92, viewportHeight - height - 16);
      setPanelLayout({ left, top, width, maxHeight });
    };

    positionPanel();
    const observer = new ResizeObserver(positionPanel);
    observer.observe(panel);
    window.addEventListener("resize", positionPanel);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", positionPanel);
    };
  }, [compact, panelVisible, spotlight, stepIndex]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (leaving.current || document.querySelector(".admin-modal-backdrop")) return;
      if (event.key === "Escape") {
        event.preventDefault();
        requestExit();
        return;
      }
      if (!panelVisible) return;
      const target = event.target as HTMLElement | null;
      if (target?.matches("input, textarea, select") || target?.isContentEditable) return;
      if (event.key === "ArrowRight") goNext();
      if (event.key === "ArrowLeft") goPrevious();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goNext, goPrevious, panelVisible, requestExit]);

  useEffect(() => () => {
    window.clearTimeout(revealTimer.current);
    exitTween.current?.kill();
  }, []);

  return (
    <div
      className={`admin-tour-layer${exiting ? " is-exiting" : ""}`}
      data-tour-step={stepIndex + 1}
      data-tour-phase={panelVisible ? "explanation" : "discovery"}
      data-tour-target={step.target}
      aria-busy={exiting}
    >
      {spotlight && <div className="admin-tour-spotlight" style={{ left: spotlight.left, top: spotlight.top, width: spotlight.width, height: spotlight.height }} aria-hidden="true" />}
      <p className="sr-only" role="status">
        {panelVisible ? `${step.title} explanation is ready.` : `Highlighting ${step.title}. Take a moment to explore; the explanation will appear shortly.`}
      </p>
      {panelVisible && (
        <section
          ref={panelRef}
          className="admin-tour-panel"
          style={{ left: panelLayout.left, top: panelLayout.top, width: panelLayout.width, maxHeight: panelLayout.maxHeight }}
          role="region"
          aria-label="Guided admin preview tour"
          aria-labelledby={titleId}
          aria-describedby={summaryId}
        >
          <div className="admin-tour-panel-head">
            <span>Interactive preview</span>
            <strong>Step {stepIndex + 1} / {TOUR_STEPS.length}</strong>
            <button type="button" onClick={requestExit} aria-label="Exit guided tour"><X size={16} strokeWidth={1.6} /></button>
          </div>
          <div className="admin-tour-panel-scroll">
            <div key={stepIndex} className="admin-tour-content" aria-live="polite">
              <p className="admin-tour-eyebrow">WHAT YOU CAN DO HERE</p>
              <h2 id={titleId}>{step.title}</h2>
              <p id={summaryId} className="admin-tour-description">{step.summary}</p>
              <div className="admin-tour-capabilities">
                <span>Available actions</span>
                <ul>{step.capabilities.map((capability) => <li key={capability}>{capability}</li>)}</ul>
              </div>
              <div className="admin-tour-benefit"><span>Why it matters</span><p>{step.benefit}</p></div>
            </div>
          </div>
          <div className="admin-tour-panel-footer">
            <div className="admin-tour-progress-meta"><span>Tour progress</span><strong>{stepIndex + 1} of {TOUR_STEPS.length}</strong></div>
            <div className="admin-tour-progress" aria-hidden="true"><span style={{ width: `${((stepIndex + 1) / TOUR_STEPS.length) * 100}%` }} /></div>
            <div className="admin-tour-controls">
              <button type="button" className="admin-tour-control admin-tour-control--previous" onClick={goPrevious} disabled={stepIndex === 0}><ArrowLeft size={15} />Previous</button>
              <div className="admin-tour-exit-actions"><button type="button" onClick={requestExit}>Skip Tour</button><button type="button" onClick={requestExit}>Exit Tour</button></div>
              <button type="button" className="admin-tour-control admin-tour-control--next" onClick={goNext}>{stepIndex === TOUR_STEPS.length - 1 ? <><Check size={15} />Finish</> : <>Next<ArrowRight size={15} /></>}</button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
