import { Suspense, useCallback, useEffect, useState } from "react";
import { NavLink, Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowUpRight, CalendarDays, Images, LayoutDashboard, Layers3, Lock, LogOut, Menu, MessageSquare, Play, Settings, ShoppingBag, Users, UtensilsCrossed, X } from "lucide-react";
import { useAdminWorkspace } from "../../context/AdminWorkspaceContext";
import { useToast } from "../Toast";
import { AdminAccessDialog } from "./AdminUI";
import AdminNotifications from "./AdminNotifications";
import AdminPreviewTour from "./AdminPreviewTour";
import { AdminPreviewCompletion, AdminPreviewWelcome } from "./AdminPreviewWelcome";

type PreviewStage = "welcome" | "explore" | "tour" | "complete";

const NAV = [
  { path: "dashboard", label: "Dashboard", Icon: LayoutDashboard },
  { path: "orders", label: "Orders", Icon: ShoppingBag },
  { path: "reservations", label: "Reservations", Icon: CalendarDays },
  { path: "enquiries", label: "Enquiries", Icon: MessageSquare },
  { path: "menu", label: "Menu", Icon: UtensilsCrossed },
  { path: "categories", label: "Categories", Icon: Layers3 },
  { path: "gallery", label: "Gallery", Icon: Images },
  { path: "customers", label: "Customers", Icon: Users },
  { path: "settings", label: "Settings", Icon: Settings },
];

const TITLES: Record<string, string> = {
  dashboard: "Dashboard",
  orders: "Orders",
  reservations: "Reservations",
  enquiries: "Enquiries",
  menu: "Menu Management",
  categories: "Categories",
  gallery: "Gallery",
  customers: "Customers",
  settings: "Website Settings",
};

export default function AdminLayout() {
  const { mode, basePath, adminSession, storageError, logout, notifications } = useAdminWorkspace();
  const unreadOrderCount = notifications.filter((notification) => notification.kind === "order" && !notification.read).length;
  const { notify } = useToast();
  const [open, setOpen] = useState(false);
  const [previewStage, setPreviewStage] = useState<PreviewStage>("welcome");
  const location = useLocation();
  const navigate = useNavigate();
  const section = location.pathname.replace(/\/$/, "").split("/").pop() ?? "dashboard";
  const isPreview = mode === "preview";

  useEffect(() => setOpen(false), [location.pathname]);

  const signOut = () => {
    logout();
    notify("You have been signed out.", "info");
    navigate("/admin/login", { replace: true });
  };

  const startTour = useCallback(() => {
    setPreviewStage("tour");
    navigate(`${basePath}/dashboard`, { replace: true });
  }, [basePath, navigate]);

  const exploreIndependently = useCallback(() => {
    setPreviewStage("explore");
    navigate(`${basePath}/dashboard`, { replace: true });
  }, [basePath, navigate]);

  const exitTour = useCallback(() => setPreviewStage("explore"), []);
  const completeTour = useCallback(() => setPreviewStage("complete"), []);
  const returnToWelcome = useCallback(() => setPreviewStage("welcome"), []);

  if (isPreview && previewStage === "welcome") {
    return <AdminPreviewWelcome onStartTour={startTour} onExplore={exploreIndependently} />;
  }

  if (isPreview && previewStage === "complete") {
    return <AdminPreviewCompletion onExplore={exploreIndependently} onRestart={startTour} onWelcome={returnToWelcome} />;
  }

  return (
    <div className={`admin-shell ${isPreview ? "admin-shell--preview" : ""} ${isPreview && previewStage === "tour" ? "admin-shell--tour" : ""}`}>
      {open && <button type="button" className="admin-sidebar-backdrop" onClick={() => setOpen(false)} aria-label="Close navigation" />}
      <aside className={`admin-sidebar ${open ? "is-open" : ""}`}>
        <div className="admin-sidebar-brand">
          <Link to={`${basePath}/dashboard`}><span>NOIR <i>&amp;</i> CRUMB</span><small>{isPreview ? "Interactive Preview" : "Management Suite"}</small></Link>
          <button type="button" className="admin-sidebar-close" onClick={() => setOpen(false)} aria-label="Close navigation"><X size={18} /></button>
        </div>
        <nav className="admin-nav" aria-label={isPreview ? "Dashboard preview navigation" : "Admin navigation"}>
          {NAV.map(({ path, label, Icon }) => (
            <NavLink key={path} to={`${basePath}/${path}`} data-tour={`nav-${path}`} className={({ isActive }) => isActive ? "is-active" : ""} onClick={() => setOpen(false)}>
              <Icon size={18} strokeWidth={1.6} aria-hidden="true" />
              <span>{label}</span>
              {!isPreview && path === "orders" && unreadOrderCount > 0 && <b className="admin-nav-badge">{unreadOrderCount > 99 ? "99+" : unreadOrderCount}</b>}
            </NavLink>
          ))}
        </nav>
        <div className="admin-sidebar-bottom">
          <Link to="/" target="_blank" className="admin-view-site"><ArrowUpRight size={16} />View Public Website</Link>
          {isPreview ? (
            <div className="admin-preview-mode"><span><Lock size={16} /></span><div><strong>Interactive demo</strong><small>Temporary edits · Sample data</small></div><Link to="/contact" aria-label="Contact us"><ArrowUpRight size={16} /></Link></div>
          ) : (
            <div className="admin-user"><span className="admin-avatar">{adminSession?.name.charAt(0) ?? "A"}</span><div><strong>{adminSession?.name}</strong><small>{adminSession?.email}</small></div><button type="button" onClick={signOut} aria-label="Log out"><LogOut size={17} strokeWidth={1.5} /></button></div>
          )}
        </div>
      </aside>
      <div className="admin-workspace">
        <header className="admin-topbar">
          <button type="button" className="admin-menu-toggle" onClick={() => setOpen(true)} aria-label="Open navigation"><Menu size={20} /></button>
          <div><p>NOIR &amp; CRUMB</p><h2>{TITLES[section] ?? "Dashboard Preview"}</h2></div>
          <span className={`admin-demo-label ${isPreview ? "is-preview" : ""}`}>{isPreview ? "Interactive Preview" : "Demo Workspace"}</span>
          <AdminNotifications />
        </header>
        {isPreview && <div className="admin-preview-banner" role="status"><Lock size={14} aria-hidden="true" /><span>INTERACTIVE DEMO · SAMPLE DATA ONLY</span>{previewStage === "explore" && <button type="button" className="admin-tour-restart" onClick={startTour}><Play size={12} strokeWidth={1.6} aria-hidden="true" />Guided Tour</button>}</div>}
        {storageError && <div className="admin-storage-warning" role="alert">{storageError}</div>}
        <main className="admin-main"><Suspense fallback={<div className="admin-route-loading" role="status">Loading workspace…</div>}><Outlet /></Suspense></main>
      </div>
      <AdminAccessDialog />
      {isPreview && previewStage === "tour" && <AdminPreviewTour onExit={exitTour} onComplete={completeTour} />}
    </div>
  );
}
