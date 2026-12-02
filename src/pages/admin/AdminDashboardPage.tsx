import { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowUpRight, CalendarDays, CheckCircle2, Clock3, IndianRupee, MessageSquare, Plus, ShoppingBag, Users } from "lucide-react";
import { AdminPageHeader, EmptyState, StatusBadge } from "../../components/admin/AdminUI";
import { useAdminWorkspace } from "../../context/AdminWorkspaceContext";
import { formatDate, formatDateTime, formatPrice, localDateISO } from "../../lib/format";
import { ORDER_STATUSES } from "../../types";

export default function AdminDashboardPage() {
  const { data, customers, basePath, readOnly, adminSession } = useAdminWorkspace();
  const navigate = useNavigate();
  const sortedOrders = useMemo(() => [...data.orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [data.orders]);
  const sortedReservations = useMemo(() => [...data.reservations].sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [data.reservations]);
  const sortedEnquiries = useMemo(() => [...data.enquiries].sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [data.enquiries]);
  const revenue = data.orders.filter((order) => order.status === "Completed").reduce((sum, order) => sum + order.total, 0);
  const stats = [
    { label: "Total Orders", value: data.orders.length, note: `${data.orders.filter((order) => !order.isDemo).length} customer orders`, Icon: ShoppingBag },
    { label: "Pending Orders", value: data.orders.filter((order) => order.status === "Pending").length, note: "Awaiting confirmation", Icon: Clock3 },
    { label: "Completed Orders", value: data.orders.filter((order) => order.status === "Completed").length, note: "Successfully fulfilled", Icon: CheckCircle2 },
    { label: "Total Reservations", value: data.reservations.length, note: `${data.reservations.filter((reservation) => reservation.status === "Pending").length} pending`, Icon: CalendarDays },
    { label: "Total Customers", value: customers.length, note: "Unique email or phone", Icon: Users },
    { label: "New Enquiries", value: data.enquiries.filter((enquiry) => enquiry.status === "New").length, note: `${data.enquiries.length} total messages`, Icon: MessageSquare },
    { label: "Completed Revenue", value: formatPrice(revenue), note: "From completed orders", Icon: IndianRupee },
  ];
  const sales = Array.from({ length: 7 }, (_, index) => {
    const date = localDateISO(index - 6);
    const value = data.orders.filter((order) => {
      const placed = new Date(order.createdAt);
      const key = `${placed.getFullYear()}-${String(placed.getMonth() + 1).padStart(2, "0")}-${String(placed.getDate()).padStart(2, "0")}`;
      return key === date && order.status !== "Cancelled";
    }).reduce((sum, order) => sum + order.total, 0);
    return { date, value, label: new Date(`${date}T12:00:00`).toLocaleDateString("en-IN", { weekday: "short" }) };
  });
  const maxSales = Math.max(...sales.map((day) => day.value), 1);

  return (
    <>
      <AdminPageHeader eyebrow="Overview" title={readOnly ? "Welcome to the workspace." : `Good evening, ${adminSession?.name.split(" ")[0] ?? "there"}.`} description={readOnly ? "Explore the tools our restaurant team uses, with completely fictional sample data." : "Here is what is happening across Noir & Crumb today."} tourId="dashboard-overview" action={<button type="button" className="admin-button admin-button--primary" onClick={() => navigate(`${basePath}/menu?new=1`)}><Plus size={16} />Add a Dish</button>} />
      <div className="admin-demo-banner"><span>Demo data is active</span><p>{data.orders.filter((order) => order.isDemo).length} sample orders, {data.reservations.filter((reservation) => reservation.isDemo).length} sample reservations and {data.enquiries.filter((enquiry) => enquiry.isDemo).length} sample enquiries are included. New customer activity is labelled separately.</p></div>
      <div className="admin-stats-grid" data-tour="dashboard-overview">{stats.map(({ label, value, note, Icon }) => <article className="admin-stat-card" key={label}><div className="admin-stat-top"><span>{label}</span><Icon size={18} strokeWidth={1.5} /></div><strong>{value}</strong><p>{note}</p></article>)}</div>
      <div className="admin-dashboard-grid">
        <section className="admin-panel admin-sales-panel" data-tour="dashboard-analytics"><div className="admin-panel-head"><div><p className="admin-eyebrow">Last 7 days</p><h2>Sales Snapshot</h2></div><span>{formatPrice(sales.reduce((sum, day) => sum + day.value, 0))}</span></div><div className="sales-chart" role="img" aria-label={sales.map((day) => `${day.date}: ${formatPrice(day.value)}`).join(", ")}>{sales.map((day) => <div className="sales-column" key={day.date}><div className="sales-bar-track"><span style={{ height: `${Math.max(3, (day.value / maxSales) * 100)}%` }} title={`${day.date}: ${formatPrice(day.value)}`} /></div><small>{day.label}</small></div>)}</div><p className="admin-chart-note">Order value excludes cancelled orders.</p></section>
        <section className="admin-panel"><div className="admin-panel-head"><div><p className="admin-eyebrow">At a glance</p><h2>Order Status</h2></div><Link to={`${basePath}/orders`} className="admin-panel-link">View all<ArrowUpRight size={14} /></Link></div><div className="status-summary">{ORDER_STATUSES.map((status) => { const count = data.orders.filter((order) => order.status === status).length; return <div key={status}><span><StatusBadge status={status} /></span><strong>{count}</strong><div className="status-summary-bar"><i style={{ width: `${data.orders.length ? (count / data.orders.length) * 100 : 0}%` }} /></div></div>; })}</div></section>
      </div>
      <div className="admin-dashboard-grid admin-dashboard-grid--tables">
        <section className="admin-panel"><div className="admin-panel-head"><div><p className="admin-eyebrow">Latest activity</p><h2>Recent Orders</h2></div><Link to={`${basePath}/orders`} className="admin-panel-link">Manage<ArrowUpRight size={14} /></Link></div>{sortedOrders.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead><tbody>{sortedOrders.slice(0, 5).map((order) => <tr key={order.id}><td><Link to={`${basePath}/orders?order=${encodeURIComponent(order.id)}`} className="admin-id-link">{order.id}</Link><small>{order.isDemo ? "Sample" : "Customer"}</small></td><td>{order.name}<small>{formatDateTime(order.createdAt)}</small></td><td>{formatPrice(order.total)}</td><td><StatusBadge status={order.status} /></td></tr>)}</tbody></table></div> : <EmptyState title="No orders yet" copy="New checkout orders will appear here." />}</section>
        <section className="admin-panel"><div className="admin-panel-head"><div><p className="admin-eyebrow">Upcoming tables</p><h2>Recent Reservations</h2></div><Link to={`${basePath}/reservations`} className="admin-panel-link">Manage<ArrowUpRight size={14} /></Link></div>{sortedReservations.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Guest</th><th>Date &amp; Time</th><th>Party</th><th>Status</th></tr></thead><tbody>{sortedReservations.slice(0, 5).map((reservation) => <tr key={reservation.id}><td>{reservation.name}<small>{reservation.id}</small></td><td>{formatDate(reservation.date)}<small>{reservation.time}</small></td><td>{reservation.guests} guests</td><td><StatusBadge status={reservation.status} /></td></tr>)}</tbody></table></div> : <EmptyState title="No reservations yet" copy="New booking requests will appear here." />}</section>
      </div>
      <section className="admin-panel admin-recent-enquiries"><div className="admin-panel-head"><div><p className="admin-eyebrow">Guest communication</p><h2>Recent Enquiries</h2></div><Link to={`${basePath}/enquiries`} className="admin-panel-link">View all<ArrowUpRight size={14} /></Link></div>{sortedEnquiries.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Enquiry</th><th>Guest</th><th>Message</th><th>Received</th><th>Status</th></tr></thead><tbody>{sortedEnquiries.slice(0, 5).map((enquiry) => <tr key={enquiry.id}><td><Link to={`${basePath}/enquiries?enquiry=${encodeURIComponent(enquiry.id)}`} className="admin-id-link">{enquiry.id}</Link><small>{enquiry.isDemo ? "Sample" : "Website enquiry"}</small></td><td>{enquiry.name}<small>{enquiry.email}</small></td><td><span className="admin-message-preview">{enquiry.message}</span></td><td>{formatDateTime(enquiry.createdAt)}</td><td><StatusBadge status={enquiry.status} /></td></tr>)}</tbody></table></div> : <EmptyState title="No enquiries yet" copy="New contact-form messages will appear here." />}</section>
      <section className="admin-panel admin-quick-panel"><div><p className="admin-eyebrow">Shortcuts</p><h2>Quick Actions</h2></div><div className="admin-quick-actions"><Link to={`${basePath}/orders`}><ShoppingBag size={18} />Manage Orders<ArrowUpRight size={14} /></Link><Link to={`${basePath}/reservations`}><CalendarDays size={18} />Review Reservations<ArrowUpRight size={14} /></Link><Link to={`${basePath}/enquiries`}><MessageSquare size={18} />Read Enquiries<ArrowUpRight size={14} /></Link><Link to={`${basePath}/gallery`}><Plus size={18} />Curate Gallery<ArrowUpRight size={14} /></Link><Link to={`${basePath}/settings`}><Users size={18} />Update Website<ArrowUpRight size={14} /></Link></div></section>
    </>
  );
}
