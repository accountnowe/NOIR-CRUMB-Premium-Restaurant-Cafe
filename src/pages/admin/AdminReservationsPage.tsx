import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Eye, Search, Trash2, XCircle } from "lucide-react";
import { AdminPageHeader, ConfirmDialog, EmptyState, Modal, StatusBadge } from "../../components/admin/AdminUI";
import { useToast } from "../../components/Toast";
import { useAdminWorkspace } from "../../context/AdminWorkspaceContext";
import { formatDate, formatDateTime } from "../../lib/format";
import { RESERVATION_STATUSES, type Reservation, type ReservationStatus } from "../../types";

export default function AdminReservationsPage() {
  const { data, readOnly, updateReservationStatus, deleteReservation } = useAdminWorkspace();
  const { notify } = useToast();
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sort, setSort] = useState("soonest");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Reservation | null>(null);
  const [statusDraft, setStatusDraft] = useState<ReservationStatus | null>(null);
  const selected = data.reservations.find((reservation) => reservation.id === selectedId);

  useEffect(() => {
    const reservationId = searchParams.get("reservation");
    if (reservationId && data.reservations.some((reservation) => reservation.id === reservationId)) setSelectedId(reservationId);
  }, [data.reservations, searchParams]);

  useEffect(() => {
    const reservation = data.reservations.find((entry) => entry.id === selectedId);
    setStatusDraft(reservation?.status ?? null);
  }, [data.reservations, selectedId]);

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return data.reservations.filter((reservation) => (status === "all" || reservation.status === status)
      && (!dateFrom || reservation.date >= dateFrom)
      && (!dateTo || reservation.date <= dateTo)
      && (!search || `${reservation.id} ${reservation.name} ${reservation.email} ${reservation.phone}`.toLowerCase().includes(search)),
    ).sort((a, b) => sort === "latest" ? b.createdAt.localeCompare(a.createdAt) : sort === "created" ? b.createdAt.localeCompare(a.createdAt) : `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
  }, [data.reservations, query, status, dateFrom, dateTo, sort]);

  const changeStatus = (reservation: Reservation, nextStatus: ReservationStatus) => {
    const updated = updateReservationStatus(reservation.id, nextStatus);
    if (!updated) {
      setSelectedId(null);
      return;
    }
    notify(`${reservation.id} updated to ${nextStatus}.`);
  };

  return (
    <>
      <AdminPageHeader eyebrow="Guest experience" title="Reservations" description={readOnly ? "Explore fictional table requests and guest details, then try a temporary status update." : "Every table request from the website, ready for a personal response."} tourId="reservations-management" action={<span className="admin-count-pill">{data.reservations.filter((reservation) => reservation.status === "Pending").length} pending</span>} />
      <section className="admin-panel admin-list-panel" data-tour="reservations-management">
        <div className="admin-toolbar">
          <label className="admin-search"><Search size={16} strokeWidth={1.6} /><span className="sr-only">Search reservations</span><input type="search" placeholder="Search guest, ID, email or phone…" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
          <select aria-label="Filter reservation status" value={status} onChange={(event) => setStatus(event.target.value)}><option value="all">All statuses</option>{RESERVATION_STATUSES.map((value) => <option key={value}>{value}</option>)}</select>
          <label className="admin-date-filter"><span>From</span><input type="date" value={dateFrom} onChange={(event) => setDateFrom(event.target.value)} /></label>
          <label className="admin-date-filter"><span>To</span><input type="date" value={dateTo} onChange={(event) => setDateTo(event.target.value)} /></label>
          <select aria-label="Sort reservations" value={sort} onChange={(event) => setSort(event.target.value)}><option value="soonest">Soonest first</option><option value="latest">Latest first</option><option value="created">Recently added</option></select>
        </div>
        {(query || status !== "all" || dateFrom || dateTo) && <div className="admin-filter-summary"><span>{filtered.length} matching reservations</span><button type="button" onClick={() => { setQuery(""); setStatus("all"); setDateFrom(""); setDateTo(""); }}>Clear filters</button></div>}
        {filtered.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Reservation</th><th>Guest</th><th>Date &amp; Time</th><th>Party</th><th>Status</th><th aria-label="Actions" /></tr></thead><tbody>{filtered.map((reservation) => <tr key={reservation.id}><td><button type="button" className="admin-id-link" onClick={() => setSelectedId(reservation.id)}>{reservation.id}</button><small>{reservation.isDemo ? "Sample record" : "Website request"}</small></td><td><strong>{reservation.name}</strong><small>{reservation.phone}</small></td><td>{formatDate(reservation.date)}<small>{reservation.time}</small></td><td>{reservation.guests} {reservation.guests === 1 ? "guest" : "guests"}</td><td><StatusBadge status={reservation.status} /></td><td><button type="button" className="admin-icon-button" onClick={() => setSelectedId(reservation.id)} aria-label={`View ${reservation.id}`}><Eye size={16} /></button></td></tr>)}</tbody></table></div> : <EmptyState title="No matching reservations" copy="Adjust the filters or wait for a new booking request." />}
      </section>

      {selected && <Modal title={`Reservation ${selected.id}`} onClose={() => setSelectedId(null)}>
        <div className="order-detail-head"><div><StatusBadge status={selected.status} /><span className={`record-label ${selected.isDemo ? "is-demo" : ""}`}>{selected.isDemo ? "Sample record" : "Website request"}</span></div>{readOnly ? <div className="admin-status-editor"><label className="admin-inline-field">Try status<select value={statusDraft ?? selected.status} onChange={(event) => setStatusDraft(event.target.value as ReservationStatus)}>{RESERVATION_STATUSES.map((value) => <option key={value}>{value}</option>)}</select></label><button type="button" className="admin-button admin-button--primary" disabled={statusDraft === selected.status} onClick={() => changeStatus(selected, statusDraft ?? selected.status)}>Update Status</button></div> : <label className="admin-inline-field">Update status<select value={selected.status} onChange={(event) => changeStatus(selected, event.target.value as ReservationStatus)}>{RESERVATION_STATUSES.map((value) => <option key={value}>{value}</option>)}</select></label>}</div>
        <div className="reservation-detail-hero"><div><span>Reserved for</span><strong>{selected.guests} {selected.guests === 1 ? "guest" : "guests"}</strong></div><div><span>Date</span><strong>{formatDate(selected.date)}</strong></div><div><span>Time</span><strong>{selected.time}</strong></div></div>
        <div className="admin-detail-grid admin-detail-grid--two"><div><span>Guest</span><strong>{selected.name}</strong><a href={`mailto:${selected.email}`}>{selected.email}</a><a href={`tel:${selected.phone.replace(/[^+\d]/g, "")}`}>{selected.phone}</a></div><div><span>Request</span><strong>{selected.occasion || "No particular occasion"}</strong><p>Received {formatDateTime(selected.createdAt)}</p></div></div>
        {selected.specialRequests && <div className="admin-request-note"><span>Special requests</span><p>{selected.specialRequests}</p></div>}
        <div className="admin-detail-actions">{selected.status !== "Cancelled" && selected.status !== "Completed" && <><button type="button" className="admin-button admin-button--primary" onClick={() => changeStatus(selected, "Confirmed")}>Confirm Reservation</button><button type="button" className="admin-button admin-button--warning" onClick={() => changeStatus(selected, "Cancelled")}><XCircle size={15} />Cancel Reservation</button></>}{selected.isDemo && <button type="button" className="admin-button admin-button--danger-ghost" onClick={() => { setDeleteTarget(selected); setSelectedId(null); }}><Trash2 size={15} />Delete Sample</button>}</div>
      </Modal>}
      {deleteTarget && <ConfirmDialog danger title="Delete sample reservation?" message={readOnly ? `Try the sample-reservation deletion flow for ${deleteTarget.id}. No preview or administrator data will be removed.` : `${deleteTarget.id} will be permanently removed from this browser.`} confirmLabel="Delete Sample" onClose={() => setDeleteTarget(null)} onConfirm={() => { const deleted = deleteReservation(deleteTarget.id); setDeleteTarget(null); if (!deleted) return; notify("Sample reservation deleted."); }} />}
    </>
  );
}
