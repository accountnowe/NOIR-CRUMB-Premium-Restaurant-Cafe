import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Eye, Search, Trash2, XCircle } from "lucide-react";
import { AdminPageHeader, ConfirmDialog, EmptyState, Modal, StatusBadge } from "../../components/admin/AdminUI";
import { useToast } from "../../components/Toast";
import { useAdminWorkspace } from "../../context/AdminWorkspaceContext";
import { formatDateTime, formatPrice } from "../../lib/format";
import { ORDER_STATUSES, type Order, type OrderStatus } from "../../types";

export default function AdminOrdersPage() {
  const { data, readOnly, updateOrderStatus, deleteOrder } = useAdminWorkspace();
  const { notify } = useToast();
  const [searchParams] = useSearchParams();
  const initialOrder = searchParams.get("order");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sort, setSort] = useState("newest");
  const [selectedId, setSelectedId] = useState<string | null>(initialOrder);
  const [deleteTarget, setDeleteTarget] = useState<Order | null>(null);
  const [statusDraft, setStatusDraft] = useState<OrderStatus | null>(null);
  const [trackingInfo, setTrackingInfo] = useState(false);
  const selected = data.orders.find((order) => order.id === selectedId);

  useEffect(() => { if (initialOrder) setSelectedId(initialOrder); }, [initialOrder]);
  useEffect(() => {
    const order = data.orders.find((entry) => entry.id === selectedId);
    setStatusDraft(order?.status ?? null);
    setTrackingInfo(false);
  }, [data.orders, selectedId]);

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return data.orders.filter((order) => {
      const orderDate = new Date(order.createdAt);
      const dateKey = `${orderDate.getFullYear()}-${String(orderDate.getMonth() + 1).padStart(2, "0")}-${String(orderDate.getDate()).padStart(2, "0")}`;
      return (status === "all" || order.status === status)
        && (!dateFrom || dateKey >= dateFrom)
        && (!dateTo || dateKey <= dateTo)
        && (!search || `${order.id} ${order.name} ${order.email} ${order.phone}`.toLowerCase().includes(search));
    }).sort((a, b) => sort === "oldest" ? a.createdAt.localeCompare(b.createdAt) : sort === "amount" ? b.total - a.total : b.createdAt.localeCompare(a.createdAt));
  }, [data.orders, query, status, dateFrom, dateTo, sort]);

  const changeStatus = (order: Order, nextStatus: OrderStatus) => {
    const updated = updateOrderStatus(order.id, nextStatus);
    if (!updated) {
      setSelectedId(null);
      return;
    }
    notify(`${order.id} updated to ${nextStatus}.`);
  };

  return (
    <>
      <AdminPageHeader eyebrow="Sales & fulfilment" title="Orders" description={readOnly ? "Explore sample orders, fulfilment details and customer journeys, then try a temporary status update." : "Review every order, update its journey and keep customers informed."} tourId="orders-management" action={<span className="admin-count-pill">{data.orders.length} total</span>} />
      <section className="admin-panel admin-list-panel" data-tour="orders-management">
        <div className="admin-toolbar">
          <label className="admin-search"><Search size={16} strokeWidth={1.6} /><span className="sr-only">Search orders</span><input type="search" placeholder="Search ID, name, email or phone…" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
          <select aria-label="Filter by status" value={status} onChange={(event) => setStatus(event.target.value)}><option value="all">All statuses</option>{ORDER_STATUSES.map((value) => <option key={value}>{value}</option>)}</select>
          <label className="admin-date-filter"><span>From</span><input type="date" value={dateFrom} onChange={(event) => setDateFrom(event.target.value)} /></label>
          <label className="admin-date-filter"><span>To</span><input type="date" value={dateTo} onChange={(event) => setDateTo(event.target.value)} /></label>
          <select aria-label="Sort orders" value={sort} onChange={(event) => setSort(event.target.value)}><option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="amount">Highest amount</option></select>
        </div>
        {(query || status !== "all" || dateFrom || dateTo) && <div className="admin-filter-summary"><span>{filtered.length} matching orders</span><button type="button" onClick={() => { setQuery(""); setStatus("all"); setDateFrom(""); setDateTo(""); }}>Clear filters</button></div>}
        {filtered.length ? <div className="admin-table-wrap"><table className="admin-table admin-table--orders"><thead><tr><th>Order ID</th><th>Customer</th><th>Placed</th><th>Type</th><th>Total</th><th>Status</th><th aria-label="Actions" /></tr></thead><tbody>{filtered.map((order) => <tr key={order.id}><td><button type="button" className="admin-id-link" onClick={() => setSelectedId(order.id)}>{order.id}</button><small>{order.isDemo ? "Sample record" : "Customer order"}</small></td><td><strong>{order.name}</strong><small>{order.phone}</small></td><td>{formatDateTime(order.createdAt)}</td><td><span className="order-type-label">{order.orderType === "delivery" ? "Delivery" : "Pickup"}</span></td><td><strong>{formatPrice(order.total)}</strong><small>{order.items.reduce((sum, item) => sum + item.quantity, 0)} items</small></td><td><StatusBadge status={order.status} /></td><td><button type="button" className="admin-icon-button" onClick={() => setSelectedId(order.id)} aria-label={`View ${order.id}`}><Eye size={16} /></button></td></tr>)}</tbody></table></div> : <EmptyState title="No matching orders" copy="Adjust the filters or wait for a new customer order." action={<button type="button" className="admin-button admin-button--ghost" onClick={() => { setQuery(""); setStatus("all"); setDateFrom(""); setDateTo(""); }}>Clear Filters</button>} />}
      </section>
      <p className="admin-footnote">{readOnly ? "This preview uses isolated fictional records. Status changes and deletion open a walkthrough invitation and never change the sample data." : "Customer orders are stored in this browser. Sample records can be deleted; live demonstration orders remain part of the customer history."}</p>

      {selected && <Modal title={`Order ${selected.id}`} onClose={() => setSelectedId(null)} wide>
        <div className="order-detail-head"><div><StatusBadge status={selected.status} /><span className={`record-label ${selected.isDemo ? "is-demo" : ""}`}>{selected.isDemo ? "Sample record" : "Customer order"}</span></div>{readOnly ? <div className="admin-status-editor"><label className="admin-inline-field">Try status<select value={statusDraft ?? selected.status} onChange={(event) => setStatusDraft(event.target.value as OrderStatus)}>{ORDER_STATUSES.map((value) => <option key={value}>{value}</option>)}</select></label><button type="button" className="admin-button admin-button--primary" disabled={statusDraft === selected.status} onClick={() => changeStatus(selected, statusDraft ?? selected.status)}>Update Status</button></div> : <label className="admin-inline-field">Update status<select value={selected.status} onChange={(event) => changeStatus(selected, event.target.value as OrderStatus)}>{ORDER_STATUSES.map((value) => <option key={value}>{value}</option>)}</select></label>}</div>
        <div className="admin-detail-grid"><div><span>Customer</span><strong>{selected.name}</strong><a href={`mailto:${selected.email}`}>{selected.email}</a><a href={`tel:${selected.phone.replace(/[^+\d]/g, "")}`}>{selected.phone}</a></div><div><span>Placed</span><strong>{formatDateTime(selected.createdAt)}</strong><p>{selected.orderType === "delivery" ? "Delivery" : "Pickup"}</p><p>{selected.paymentMethod === "cod" ? "Cash on Delivery" : "Pay at Counter"}</p></div><div><span>{selected.orderType === "delivery" ? "Delivery address" : "Pickup"}</span><strong>{selected.orderType === "delivery" ? selected.address : "Noir & Crumb counter"}</strong>{selected.instructions && <p>{selected.instructions}</p>}</div></div>
        <h3 className="admin-detail-title">Order Items</h3><div className="admin-table-wrap"><table className="admin-table admin-detail-table"><thead><tr><th>Item</th><th>Price</th><th>Qty</th><th>Total</th></tr></thead><tbody>{selected.items.map((item) => <tr key={item.id}><td><div className="admin-table-product"><img src={item.image} alt="" /><strong>{item.name}</strong></div></td><td>{formatPrice(item.price)}</td><td>{item.quantity}</td><td>{formatPrice(item.price * item.quantity)}</td></tr>)}</tbody></table></div>
        <div className="order-detail-totals"><dl className="order-summary-list"><div><dt>Subtotal</dt><dd>{formatPrice(selected.subtotal)}</dd></div><div><dt>Taxes</dt><dd>{formatPrice(selected.tax)}</dd></div><div><dt>Delivery</dt><dd>{selected.deliveryFee ? formatPrice(selected.deliveryFee) : "—"}</dd></div><div className="order-summary-total"><dt>Final Total</dt><dd>{formatPrice(selected.total)}</dd></div></dl></div>
        <div className="admin-detail-actions">{readOnly ? <><button type="button" className="admin-button admin-button--ghost" onClick={() => setTrackingInfo(true)}>Tracking View</button>{selected.status !== "Cancelled" && selected.status !== "Completed" && <button type="button" className="admin-button admin-button--warning" onClick={() => changeStatus(selected, "Cancelled")}><XCircle size={15} />Cancel Order</button>}{selected.isDemo && <button type="button" className="admin-button admin-button--danger-ghost" onClick={() => { setDeleteTarget(selected); setSelectedId(null); }}><Trash2 size={15} />Delete Sample</button>}</> : <><Link to={`/order/${encodeURIComponent(selected.id)}`} target="_blank" className="admin-button admin-button--ghost">Open Tracking View</Link>{selected.status !== "Cancelled" && selected.status !== "Completed" && <button type="button" className="admin-button admin-button--warning" onClick={() => changeStatus(selected, "Cancelled")}><XCircle size={15} />Cancel Order</button>}{selected.isDemo && <button type="button" className="admin-button admin-button--danger-ghost" onClick={() => { setDeleteTarget(selected); setSelectedId(null); }}><Trash2 size={15} />Delete Sample</button>}</>}</div>
        {readOnly && trackingInfo && <div className="admin-info-card"><strong>Customer tracking in the live workspace</strong><p>The live workspace opens a customer-facing status page for real orders. Preview order IDs are fictional and intentionally never connect to live tracking records.</p></div>}
      </Modal>}
      {deleteTarget && <ConfirmDialog danger title="Delete sample order?" message={readOnly ? `Try the sample-order deletion flow for ${deleteTarget.id}. No preview or administrator data will be removed.` : `${deleteTarget.id} will be permanently removed from this browser. Customer orders cannot be deleted here.`} confirmLabel="Delete Sample" onClose={() => setDeleteTarget(null)} onConfirm={() => { const deleted = deleteOrder(deleteTarget.id); setDeleteTarget(null); if (!deleted) return; notify("Sample order deleted."); }} />}
    </>
  );
}
