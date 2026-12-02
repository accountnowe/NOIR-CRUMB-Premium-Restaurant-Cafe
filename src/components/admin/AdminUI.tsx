import { useEffect, useId, useRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { AlertTriangle, Inbox, Lock, Mail, MessageCircle, Phone, UserRound, X } from "lucide-react";
import { lockScroll } from "../../hooks/useLenis";
import { useAdminWorkspace } from "../../context/AdminWorkspaceContext";

export function AdminPageHeader({ eyebrow, title, description, action, tourId }: { eyebrow: string; title: string; description: string; action?: ReactNode; tourId?: string }) {
  return <div className="admin-page-head"><div><p className="admin-eyebrow">{eyebrow}</p><h1 data-tour-mobile={tourId}>{title}</h1><p>{description}</p></div>{action && <div className="admin-page-action">{action}</div>}</div>;
}

export function StatusBadge({ status }: { status: string }) {
  return <span className={`status-badge status-badge--${status.toLowerCase()}`}>{status}</span>;
}

export function AdminMutationButton({ children, onClick, previewLabel = "Available in the private admin walkthrough", className = "", type = "button", disabled, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { previewLabel?: string }) {
  const { readOnly, requestRestricted } = useAdminWorkspace();
  const interceptCommit = readOnly && type !== "submit";
  return (
    <button
      {...props}
      type={type}
      className={`${className} ${interceptCommit ? "is-read-only-action" : ""}`.trim()}
      disabled={disabled}
      aria-label={interceptCommit ? previewLabel : props["aria-label"]}
      title={interceptCommit ? previewLabel : props.title}
      onClick={(event) => {
        if (interceptCommit) {
          event.preventDefault();
          if (!disabled) requestRestricted();
          return;
        }
        onClick?.(event);
      }}
    >
      {interceptCommit && <Lock size={13} aria-hidden="true" />}
      {children}
    </button>
  );
}

const WALKTHROUGH_MESSAGE = "Hi Shivansh, I explored the NOIR & CRUMB Admin Experience and would like to arrange a private walkthrough.";
const WALKTHROUGH_WHATSAPP = `https://wa.me/917878729365?text=${encodeURIComponent(WALKTHROUGH_MESSAGE)}`;

export function AdminAccessDialog() {
  const { restrictedOpen, closeRestricted } = useAdminWorkspace();
  if (!restrictedOpen) return null;
  return (
    <Modal title="Ready to take the reins?" onClose={closeRestricted} className="admin-modal--walkthrough">
      <div className="admin-walkthrough">
        <p className="admin-walkthrough-eyebrow"><span aria-hidden="true" />PRIVATE ADMIN WALKTHROUGH</p>
        <p className="admin-walkthrough-copy">You've had a glimpse of what the NOIR &amp; CRUMB management experience can do. Want to explore the complete functionality and see how it can work for your business?</p>
        <div className="admin-walkthrough-host">
          <span className="admin-walkthrough-avatar"><UserRound size={22} strokeWidth={1.4} aria-hidden="true" /></span>
          <div><small>Your walkthrough host</small><strong>Shivansh Ajmera</strong></div>
          <div className="admin-walkthrough-contact">
            <a href="tel:+917878729365"><Phone size={14} aria-hidden="true" />+91 7878729365</a>
            <a href="mailto:shivanshajmera5@gmail.com"><Mail size={14} aria-hidden="true" />shivanshajmera5@gmail.com</a>
          </div>
        </div>
        <div className="admin-walkthrough-actions">
          <a className="admin-button admin-button--primary" href={WALKTHROUGH_WHATSAPP} target="_blank" rel="noopener noreferrer"><MessageCircle size={16} aria-hidden="true" />Arrange on WhatsApp</a>
          <button type="button" className="admin-button admin-button--ghost" onClick={closeRestricted}>Continue Exploring</button>
        </div>
        <p className="admin-walkthrough-note">A personal, no-obligation look at the complete workspace.</p>
      </div>
    </Modal>
  );
}

export function EmptyState({ title, copy, action }: { title: string; copy: string; action?: ReactNode }) {
  return <div className="admin-empty"><Inbox size={30} strokeWidth={1.3} aria-hidden="true" /><h3>{title}</h3><p>{copy}</p>{action}</div>;
}

export function Modal({ title, onClose, children, wide = false, className = "" }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean; className?: string }) {
  const panel = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const lastFocus = useRef<Element | null>(null);

  useEffect(() => {
    lastFocus.current = document.activeElement;
    lockScroll(true);
    const timer = window.setTimeout(() => panel.current?.querySelector<HTMLElement>("button, input, select, textarea, a[href]")?.focus(), 20);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "Tab" && panel.current) {
        const focusable = Array.from(panel.current.querySelectorAll<HTMLElement>("button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex='-1'])"));
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
      lockScroll(false);
      if (lastFocus.current instanceof HTMLElement) lastFocus.current.focus();
    };
  }, [onClose]);

  return <div className="admin-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><div ref={panel} className={`admin-modal ${wide ? "admin-modal--wide" : ""} ${className}`.trim()} role="dialog" aria-modal="true" aria-labelledby={titleId}><div className="admin-modal-head"><h2 id={titleId}>{title}</h2><button type="button" className="admin-icon-button" onClick={onClose} aria-label="Close dialog"><X size={18} /></button></div><div className="admin-modal-body">{children}</div></div></div>;
}

export function ConfirmDialog({ title, message, confirmLabel = "Confirm", onConfirm, onClose, danger = false, children }: { title: string; message: string; confirmLabel?: string; onConfirm: () => void; onClose: () => void; danger?: boolean; children?: ReactNode }) {
  return <Modal title={title} onClose={onClose}><div className="confirm-content"><span className={`confirm-icon ${danger ? "is-danger" : ""}`}><AlertTriangle size={24} strokeWidth={1.4} /></span><p>{message}</p>{children}<div className="admin-form-actions"><button type="button" className="admin-button admin-button--ghost" onClick={onClose}>Cancel</button><button type="button" className={`admin-button ${danger ? "admin-button--danger" : "admin-button--primary"}`} onClick={onConfirm}>{confirmLabel}</button></div></div></Modal>;
}
