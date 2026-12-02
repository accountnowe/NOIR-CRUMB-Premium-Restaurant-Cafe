import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Eye, Search, Users } from "lucide-react";
import { AdminPageHeader, EmptyState, Modal, StatusBadge } from "../../components/admin/AdminUI";
import { useAdminWorkspace } from "../../context/AdminWorkspaceContext";
import { formatDate, formatDateTime, formatPrice } from "../../lib/format";

export default function AdminCustomersPage() {
  const { customers, basePath, readOnly } = useAdminWorkspace();
  const [query, setQuery] = useState("");
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const selected = customers.find((customer) => customer.key === selectedKey);
  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return customers.filter((customer) => !search || `${customer.name} ${customer.email} ${customer.phone}`.toLowerCase().includes(search)).sort((a, b) => (b.lastOrderAt ?? "").localeCompare(a.lastOrderAt ?? ""));
  }, [customers, query]);
  const repeatCustomers = customers.filter((customer) => customer.orderCount > 1).length;

  return (
    <>
      <AdminPageHeader eyebrow="Guest relationships" title="Customers" description={readOnly ? "Explore a unified view of fictional guests derived from sample orders and reservations." : "A unified view of guests, derived from actual orders and reservations."} tourId="customers-management" action={<span className="admin-count-pill">{customers.length} unique guests</span>} />
      <div className="admin-stats-grid admin-stats-grid--three"><article className="admin-stat-card"><div className="admin-stat-top"><span>Total Customers</span><Users size={18} /></div><strong>{customers.length}</strong><p>Matched by email or phone</p></article><article className="admin-stat-card"><div className="admin-stat-top"><span>Repeat Customers</span><Users size={18} /></div><strong>{repeatCustomers}</strong><p>More than one order</p></article><article className="admin-stat-card"><div className="admin-stat-top"><span>Customer Value</span><Users size={18} /></div><strong>{formatPrice(customers.reduce((sum, customer) => sum + customer.totalSpent, 0))}</strong><p>Excludes cancelled orders</p></article></div>
      <section className="admin-panel admin-list-panel" data-tour="customers-management"><div className="admin-toolbar"><label className="admin-search"><Search size={16} strokeWidth={1.6} /><span className="sr-only">Search customers</span><input type="search" placeholder="Search name, email or phone…" value={query} onChange={(event) => setQuery(event.target.value)} /></label><span className="admin-toolbar-count">{filtered.length} guests</span></div>
        {filtered.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Customer</th><th>Contact</th><th>Orders</th><th>Total Purchase</th><th>Most Recent Order</th><th aria-label="Actions" /></tr></thead><tbody>{filtered.map((customer) => <tr key={customer.key}><td><strong>{customer.name}</strong><small>{customer.reservations.length} reservations</small></td><td>{customer.email}<small>{customer.phone}</small></td><td>{customer.orderCount}</td><td><strong>{formatPrice(customer.totalSpent)}</strong></td><td>{customer.lastOrderAt ? formatDate(customer.lastOrderAt) : "—"}</td><td><button type="button" className="admin-icon-button" onClick={() => setSelectedKey(customer.key)} aria-label={`View ${customer.name}`}><Eye size={16} /></button></td></tr>)}</tbody></table></div> : <EmptyState title="No customers found" copy="Customer records appear automatically after an order or reservation." />}
      </section>
      <p className="admin-footnote">{readOnly ? "All customer identities and contact details in this preview are fictional. The same email or phone combines sample histories." : "The same email or phone number is used to combine order and reservation history into one customer record."}</p>

      {selected && <Modal title={selected.name} onClose={() => setSelectedKey(null)} wide><div className="customer-detail-head"><div><span className="customer-avatar">{selected.name.charAt(0)}</span><div><strong>{selected.name}</strong><a href={`mailto:${selected.email}`}>{selected.email}</a><a href={`tel:${selected.phone.replace(/[^+\d]/g, "")}`}>{selected.phone}</a></div></div><div className="customer-detail-stats"><span><strong>{selected.orderCount}</strong>Orders</span><span><strong>{formatPrice(selected.totalSpent)}</strong>Total Purchase</span></div></div>
        <h3 className="admin-detail-title">Order History</h3>{selected.orders.length ? <div className="admin-table-wrap"><table className="admin-table admin-detail-table"><thead><tr><th>Order</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th></tr></thead><tbody>{selected.orders.map((order) => <tr key={order.id}><td><Link className="admin-id-link" to={readOnly ? `${basePath}/orders?order=${encodeURIComponent(order.id)}` : `/order/${encodeURIComponent(order.id)}`} target={readOnly ? undefined : "_blank"}>{order.id}</Link></td><td>{formatDateTime(order.createdAt)}</td><td>{order.items.map((item) => `${item.quantity}× ${item.name}`).join(", ")}</td><td>{formatPrice(order.total)}</td><td><StatusBadge status={order.status} /></td></tr>)}</tbody></table></div> : <EmptyState title="No orders yet" copy="This guest has only made a reservation." />}
        <h3 className="admin-detail-title">Reservation History</h3>{selected.reservations.length ? <div className="admin-table-wrap"><table className="admin-table admin-detail-table"><thead><tr><th>Reservation</th><th>Date</th><th>Party</th><th>Status</th></tr></thead><tbody>{selected.reservations.map((reservation) => <tr key={reservation.id}><td>{reservation.id}</td><td>{formatDate(reservation.date)} · {reservation.time}</td><td>{reservation.guests} guests</td><td><StatusBadge status={reservation.status} /></td></tr>)}</tbody></table></div> : <p className="admin-muted-copy">No reservations for this guest.</p>}
      </Modal>}
    </>
  );
}
