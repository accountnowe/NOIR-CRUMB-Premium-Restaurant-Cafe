import { Link, useParams } from "react-router-dom";
import { ArrowUpRight, Check, Clock3, MapPin, PackageCheck, Phone, Store, X } from "lucide-react";
import PageHero from "../components/PageHero";
import SmartImage from "../components/SmartImage";
import { useStore } from "../context/StoreContext";
import { formatDateTime, formatPrice } from "../lib/format";
import type { OrderStatus } from "../types";

const STEPS: { status: OrderStatus; label: string; copy: string }[] = [
  { status: "Pending", label: "Order Placed", copy: "We have received your order." },
  { status: "Confirmed", label: "Confirmed", copy: "The kitchen has accepted your order." },
  { status: "Preparing", label: "Preparing", copy: "Your dishes are being made fresh." },
  { status: "Ready", label: "Ready", copy: "Your order is ready for its next journey." },
  { status: "Completed", label: "Completed", copy: "Enjoy every last bite." },
];

export default function OrderTrackingPage() {
  const { id } = useParams();
  const { data } = useStore();
  const order = data.orders.find((entry) => entry.id === id);

  if (!order) {
    return <><PageHero index="08" label="Order Tracking" title={<>We cannot find<br /><em>that order.</em></>} description="Check the order ID or return to the menu to place a new order." /><section className="section"><div className="container"><div className="empty-state"><PackageCheck size={36} strokeWidth={1.2} /><h2>No matching order in this browser.</h2><p>Orders are stored locally for this demonstration.</p><Link to="/menu" className="btn btn--solid">Return to the Menu<ArrowUpRight size={15} /></Link></div></div></section></>;
  }

  const activeIndex = STEPS.findIndex((step) => step.status === order.status);
  const cancelled = order.status === "Cancelled";

  return (
    <>
      <PageHero index="08" label="Order Tracking" title={<>From our kitchen<br /><em>to your table.</em></>} description="Follow your demonstration order as it moves through the kitchen. It is stored only in this browser; customer submissions and private administrator records remain separate." />
      <section className="section tracking-page"><div className="container tracking-grid">
        <div className="tracking-main">
          <div className="tracking-status-card">
            <div className="tracking-status-head"><div><p className="label">Order {order.id}</p><h2>{cancelled ? "Order Cancelled" : STEPS[Math.max(0, activeIndex)].label}</h2><p>Placed {formatDateTime(order.createdAt)}</p></div><span className={`status-badge status-badge--${order.status.toLowerCase()}`} role="status">{order.status}</span></div>
            {cancelled ? <div className="cancelled-notice"><X size={20} /><div><strong>This order was cancelled.</strong><p>Please contact the restaurant if you have questions about this demonstration order.</p></div></div> : (
              <ol className="order-timeline">{STEPS.map((step, index) => <li key={step.status} className={`${index < activeIndex ? "is-complete" : ""} ${index === activeIndex ? "is-current" : ""}`}><span className="timeline-dot">{index < activeIndex ? <Check size={14} /> : index === activeIndex ? <Clock3 size={14} /> : null}</span><div><h3>{step.label}</h3><p>{step.copy}</p></div></li>)}</ol>
            )}
          </div>
          <div className="tracking-items"><div className="commerce-section-head"><h2>Your Order</h2><span>{order.orderType === "delivery" ? "Delivery" : "Pickup"}</span></div>{order.items.map((item) => <div className="tracking-item" key={item.id}><SmartImage src={item.image} alt={item.name} /><div><h3>{item.name}</h3><p>Quantity {item.quantity}</p></div><strong>{formatPrice(item.price * item.quantity)}</strong></div>)}<dl className="order-summary-list"><div><dt>Subtotal</dt><dd>{formatPrice(order.subtotal)}</dd></div><div><dt>Taxes</dt><dd>{formatPrice(order.tax)}</dd></div><div><dt>Delivery</dt><dd>{order.deliveryFee ? formatPrice(order.deliveryFee) : "—"}</dd></div><div className="order-summary-total"><dt>Total</dt><dd>{formatPrice(order.total)}</dd></div></dl></div>
        </div>
        <aside className="commerce-summary tracking-aside"><p className="label"><span className="diamond" />Order Details</p><h2>{order.orderType === "delivery" ? "Heading to You" : "Ready to Collect"}</h2><div className="tracking-detail"><Phone size={17} /><div><span>Contact</span><strong>{order.name}</strong><p>{order.phone}</p><p>{order.email}</p></div></div><div className="tracking-detail">{order.orderType === "delivery" ? <MapPin size={17} /> : <Store size={17} />}<div><span>{order.orderType === "delivery" ? "Delivery address" : "Pickup location"}</span><strong>{order.orderType === "delivery" ? order.address : data.settings.address}</strong></div></div><div className="tracking-detail"><PackageCheck size={17} /><div><span>Payment</span><strong>{order.paymentMethod === "cod" ? "Cash on Delivery" : "Pay at Counter"}</strong></div></div>{order.instructions && <div className="tracking-detail"><Clock3 size={17} /><div><span>Instructions</span><p>{order.instructions}</p></div></div>}<Link to="/menu" className="btn btn--ghost">Continue Shopping<ArrowUpRight size={15} /></Link></aside>
      </div></section>
    </>
  );
}
