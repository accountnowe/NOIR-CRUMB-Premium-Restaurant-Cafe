import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Bell, Check, ChevronRight, Volume2, VolumeX, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAdminWorkspace } from "../../context/AdminWorkspaceContext";
import type { ActivityNotification, ActivityKind } from "../../types";

const currency = (value: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);

const notificationTime = (value: string) => new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
}).format(new Date(value));

const ACTIVITY_META: Record<ActivityKind, { title: string; section: string; param: string }> = {
  order: { title: "New Order Received!", section: "orders", param: "order" },
  reservation: { title: "New Reservation Request", section: "reservations", param: "reservation" },
  enquiry: { title: "New Enquiry Received", section: "enquiries", param: "enquiry" },
};

function playChime() {
  try {
    const context = new AudioContext();
    void context.resume();
    [660, 880].forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0, context.currentTime + index * 0.12);
      gain.gain.linearRampToValueAtTime(0.08, context.currentTime + index * 0.12 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + index * 0.12 + 0.28);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(context.currentTime + index * 0.12);
      oscillator.stop(context.currentTime + index * 0.12 + 0.3);
    });
    window.setTimeout(() => void context.close(), 900);
  } catch {
    return;
  }
}

export default function AdminNotifications() {
  const {
    mode,
    basePath,
    notifications,
    unreadNotificationCount,
    soundEnabled,
    markNotificationRead,
    markAllNotificationsRead,
    setSoundEnabled,
  } = useAdminWorkspace();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [activeToast, setActiveToast] = useState<ActivityNotification | null>(null);
  const knownNotificationIds = useRef(new Set(notifications.map((notification) => notification.id)));
  const wrapper = useRef<HTMLDivElement>(null);

  const openNotification = (notification: ActivityNotification) => {
    markNotificationRead(notification.id);
    setActiveToast(null);
    setOpen(false);
    const meta = ACTIVITY_META[notification.kind];
    navigate(`${basePath}/${meta.section}?${meta.param}=${encodeURIComponent(notification.recordId)}`);
  };

  useEffect(() => {
    const incoming = notifications
      .filter((notification) => !knownNotificationIds.current.has(notification.id))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    incoming.forEach((notification) => knownNotificationIds.current.add(notification.id));
    const latest = incoming[0];
    if (!latest) return;
    setActiveToast(latest);
    if (soundEnabled) playChime();
  }, [notifications, soundEnabled]);

  useEffect(() => {
    if (!activeToast) return;
    const timer = window.setTimeout(() => setActiveToast(null), 10000);
    return () => window.clearTimeout(timer);
  }, [activeToast]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!wrapper.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const sortedNotifications = useMemo(() => (
    [...notifications].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  ), [notifications]);
  const activeMeta = activeToast ? ACTIVITY_META[activeToast.kind] : null;

  return (
    <>
      <div className="admin-notification-wrap" ref={wrapper}>
        <button type="button" className={`admin-notification-bell ${open ? "is-open" : ""}`} onClick={() => setOpen((current) => !current)} aria-label={`Notifications${unreadNotificationCount ? `, ${unreadNotificationCount} unread` : ""}`} aria-expanded={open}>
          <Bell size={19} strokeWidth={1.6} />
          {unreadNotificationCount > 0 && <span>{unreadNotificationCount > 99 ? "99+" : unreadNotificationCount}</span>}
        </button>
        {open && (
          <section className="admin-notification-panel" aria-label="Activity notifications">
            <div className="admin-notification-head">
              <div><p className="admin-eyebrow">Activity</p><h3>Notifications</h3></div>
              <button type="button" className="admin-icon-button" onClick={() => setOpen(false)} aria-label="Close notifications"><X size={17} /></button>
            </div>
            <div className="admin-notification-tools">
              <button type="button" onClick={markAllNotificationsRead} disabled={!unreadNotificationCount}><Check size={14} />Mark all read</button>
              <button type="button" role="switch" aria-checked={soundEnabled} onClick={() => setSoundEnabled(!soundEnabled)} className={soundEnabled ? "is-on" : ""}>
                {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}Sound {soundEnabled ? "on" : "off"}
              </button>
            </div>
            {mode === "preview" && <p className="admin-notification-scope">Live activity from public forms in this browser.</p>}
            <div className="admin-notification-list">
              {sortedNotifications.length ? sortedNotifications.map((notification) => {
                const meta = ACTIVITY_META[notification.kind];
                return (
                  <button type="button" key={notification.id} className={`admin-notification-item ${notification.read ? "is-read" : "is-unread"}`} onClick={() => openNotification(notification)}>
                    <span className="admin-notification-dot" aria-hidden="true" />
                    <span className="admin-notification-copy">
                      <strong>{notification.customerName}</strong>
                      <span>{notification.recordId} · {meta.title.replace("!", "").replace("New ", "")}</span>
                      <small>{notificationTime(notification.createdAt)}{notification.kind === "order" ? ` · ${currency(notification.total ?? 0)} · ${notification.itemCount ?? 0} ${notification.itemCount === 1 ? "item" : "items"}` : ""}</small>
                    </span>
                    <ChevronRight size={16} aria-hidden="true" />
                  </button>
                );
              }) : (
                <div className="admin-notification-empty"><Bell size={24} strokeWidth={1.3} /><strong>You're all caught up</strong><p>New orders, reservations and enquiries will appear here.</p></div>
              )}
            </div>
          </section>
        )}
      </div>
      {activeToast && activeMeta && createPortal(
        <div className="admin-order-toast" role="status" aria-live="polite">
          <button type="button" className="admin-order-toast-close" onClick={() => setActiveToast(null)} aria-label="Dismiss notification"><X size={16} /></button>
          <div className="admin-order-toast-icon"><Bell size={21} strokeWidth={1.5} /></div>
          <div className="admin-order-toast-copy">
            <p className="admin-eyebrow">Just received</p>
            <h3>{activeMeta.title}</h3>
            <strong>{activeToast.recordId}</strong>
            <p>{activeToast.customerName}</p>
            <time dateTime={activeToast.createdAt}>{notificationTime(activeToast.createdAt)}</time>
            {activeToast.kind === "order" && <div><span>{currency(activeToast.total ?? 0)}</span><span>{activeToast.itemCount ?? 0} {activeToast.itemCount === 1 ? "item" : "items"}</span></div>}
            <button type="button" className="admin-button admin-button--primary" onClick={() => openNotification(activeToast)}>View Details<ChevronRight size={15} /></button>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
