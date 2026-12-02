import { ArrowUpRight, Bell, CalendarDays, CheckCircle2, ChevronDown, Clock3, IndianRupee, LayoutDashboard, ShoppingBag, Users } from "lucide-react";
import { createPreviewData } from "../../data/previewData";
import { formatDate, formatPrice, localDateISO } from "../../lib/format";
import { StatusBadge } from "./AdminUI";

const data = createPreviewData();
const revenue = data.orders
  .filter((order) => order.status === "Completed")
  .reduce((sum, order) => sum + order.total, 0);
const stats = [
  { label: "Total orders", value: data.orders.length, Icon: ShoppingBag },
  { label: "Pending", value: data.orders.filter((order) => order.status === "Pending").length, Icon: Clock3 },
  { label: "Reservations", value: data.reservations.length, Icon: CalendarDays },
  { label: "Revenue", value: formatPrice(revenue), Icon: IndianRupee },
];
const sales = Array.from({ length: 7 }, (_, index) => {
  const date = localDateISO(index - 6);
  const value = data.orders
    .filter((order) => {
      const placed = new Date(order.createdAt);
      const orderDate = `${placed.getFullYear()}-${String(placed.getMonth() + 1).padStart(2, "0")}-${String(placed.getDate()).padStart(2, "0")}`;
      return orderDate === date && order.status !== "Cancelled";
    })
    .reduce((sum, order) => sum + order.total, 0);
  return { date, value, label: new Date(`${date}T12:00:00`).toLocaleDateString("en-IN", { weekday: "short" }) };
});
const maxSales = Math.max(...sales.map((day) => day.value), 1);
const recentOrders = [...data.orders]
  .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  .slice(0, 4);
const nextReservation = [...data.reservations]
  .filter((reservation) => reservation.status === "Pending" || reservation.status === "Confirmed")
  .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))[0];

export default function AdminWelcomeShowcase() {
  return (
    <section className="admin-welcome-showcase" aria-label="Fictional restaurant dashboard showcase" data-welcome-dashboard>
      <div className="admin-showcase-caption">
        <span>Workspace overview</span>
        <span><i aria-hidden="true" />Fictional sample data</span>
      </div>
      <div className="admin-showcase-stage">
        <div className="admin-showcase-frame" aria-hidden="true" />
        <div className="admin-showcase-dashboard">
          <aside className="admin-showcase-sidebar" aria-hidden="true">
            <span className="admin-showcase-monogram">N<i>&amp;</i>C</span>
            <span className="is-active"><LayoutDashboard size={14} strokeWidth={1.6} /></span>
            <span><ShoppingBag size={14} strokeWidth={1.6} /></span>
            <span><CalendarDays size={14} strokeWidth={1.6} /></span>
            <span><Users size={14} strokeWidth={1.6} /></span>
            <b>NC</b>
          </aside>
          <div className="admin-showcase-workspace">
            <div className="admin-showcase-topbar" aria-hidden="true">
              <span>NOIR &amp; CRUMB</span>
              <div><Bell size={12} strokeWidth={1.5} /><ChevronDown size={11} strokeWidth={1.5} /><b>NC</b></div>
            </div>
            <div className="admin-showcase-body">
              <div className="admin-showcase-title">
                <div><p>Overview</p><strong>Good evening.</strong><span>Here is what is happening across the restaurant today.</span></div>
                <span className="admin-showcase-live"><i aria-hidden="true" />Live workspace</span>
              </div>
              <div className="admin-showcase-stats">
                {stats.map(({ label, value, Icon }) => (
                  <article key={label}>
                    <div><span>{label}</span><Icon size={13} strokeWidth={1.5} aria-hidden="true" /></div>
                    <strong>{value}</strong>
                    {label === "Pending" ? <small>Awaiting confirmation</small> : label === "Reservations" ? <small>Across upcoming tables</small> : label === "Revenue" ? <small>From completed orders</small> : <small>Across every channel</small>}
                  </article>
                ))}
              </div>
              <div className="admin-showcase-grid">
                <section className="admin-showcase-panel admin-showcase-sales" aria-label="Seven day sample sales chart">
                  <div className="admin-showcase-panel-head"><div><p>Last 7 days</p><strong>Sales snapshot</strong></div><span>{formatPrice(sales.reduce((sum, day) => sum + day.value, 0))}</span></div>
                  <div className="admin-showcase-chart" role="img" aria-label={sales.map((day) => `${day.label}: ${formatPrice(day.value)}`).join(", ")}>
                    {sales.map((day) => (
                      <div key={day.date}>
                        <span><i style={{ height: `${Math.max(5, (day.value / maxSales) * 100)}%` }} /></span>
                        <small>{day.label}</small>
                      </div>
                    ))}
                  </div>
                </section>
                <section className="admin-showcase-panel admin-showcase-health" aria-label="Sample operational summary">
                  <div className="admin-showcase-panel-head"><div><p>At a glance</p><strong>Service health</strong></div><CheckCircle2 size={15} strokeWidth={1.5} aria-hidden="true" /></div>
                  <div><span>Orders moving smoothly</span><strong>7 active</strong></div>
                  <div><span>Tables for today</span><strong>1 booking</strong></div>
                  <p><i aria-hidden="true" />All systems operational</p>
                </section>
              </div>
              <section className="admin-showcase-panel admin-showcase-orders" aria-label="Recent fictional orders">
                <div className="admin-showcase-panel-head"><div><p>Latest activity</p><strong>Recent orders</strong></div><span>View all <ArrowUpRight size={11} strokeWidth={1.5} aria-hidden="true" /></span></div>
                <table>
                  <thead><tr><th>Order</th><th>Type</th><th>Total</th><th>Status</th></tr></thead>
                  <tbody>{recentOrders.map((order) => <tr key={order.id}><td>{order.id}</td><td>{order.orderType === "pickup" ? "Pickup" : "Delivery"}</td><td>{formatPrice(order.total)}</td><td><StatusBadge status={order.status} /></td></tr>)}</tbody>
                </table>
              </section>
            </div>
          </div>
        </div>
        {nextReservation && (
          <aside className="admin-showcase-reservation admin-showcase-float" aria-label="Next sample reservation" data-welcome-float>
            <span><CalendarDays size={14} strokeWidth={1.5} aria-hidden="true" />Next reservation</span>
            <strong>{formatDate(nextReservation.date)} <i>·</i> {nextReservation.time}</strong>
            <p>{nextReservation.guests} guests {nextReservation.occasion ? `· ${nextReservation.occasion}` : ""}</p>
            <div><i aria-hidden="true" />{nextReservation.status}</div>
          </aside>
        )}
      </div>
      <p className="admin-showcase-note">A glimpse of the real workspace. Every record shown here is fictional.</p>
    </section>
  );
}
