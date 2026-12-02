import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, Banknote, Check, MapPin, ShoppingBag, Store } from "lucide-react";
import PageHero from "../components/PageHero";
import SmartImage from "../components/SmartImage";
import OrderSummary from "../components/OrderSummary";
import { useStore } from "../context/StoreContext";
import { EMAIL_RE, formatDateTime, formatPrice } from "../lib/format";
import { getCartSubtotal } from "../lib/commerce";
import type { OrderType, PaymentMethod } from "../types";

interface Fields { name: string; email: string; phone: string; address: string; instructions: string }

export default function CheckoutPage() {
  const { data, cartLines, createOrder } = useStore();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const confirmationId = searchParams.get("order");
  const confirmation = confirmationId ? data.orders.find((order) => order.id === confirmationId) : undefined;
  const [orderType, setOrderType] = useState<OrderType>("delivery");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");
  const [fields, setFields] = useState<Fields>({ name: "", email: "", phone: "", address: "", instructions: "" });
  const [errors, setErrors] = useState<Partial<Record<keyof Fields, string>>>({});

  const set = <K extends keyof Fields>(key: K, value: Fields[K]) => {
    setFields((current) => ({ ...current, [key]: value }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors: Partial<Record<keyof Fields, string>> = {};
    if (fields.name.trim().length < 2) nextErrors.name = "Enter your full name.";
    if (!EMAIL_RE.test(fields.email.trim())) nextErrors.email = "Enter a valid email address.";
    if (fields.phone.replace(/\D/g, "").length < 7) nextErrors.phone = "Enter a phone number we can reach you on.";
    if (orderType === "delivery" && fields.address.trim().length < 10) nextErrors.address = "Enter a complete delivery address.";
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;
    const order = createOrder({ ...fields, orderType, paymentMethod });
    if (order) navigate(`/checkout?order=${encodeURIComponent(order.id)}`, { replace: true });
  };

  if (confirmation) {
    return (
      <>
        <PageHero index="07" label="Order Confirmed" title={<>Merci,<br /><em>{confirmation.name.split(/\s+/)[0]}.</em></>} description="Your order has been saved in this browser. Our demonstration kitchen can now see it in the admin dashboard." />
        <section className="section confirmation-page"><div className="container confirmation-card">
          <span className="confirmation-check"><Check size={30} strokeWidth={1.4} aria-hidden="true" /></span>
          <p className="label">Order number</p><h2>{confirmation.id}</h2><p className="lead">Placed {formatDateTime(confirmation.createdAt)} · {confirmation.orderType === "delivery" ? "Delivery" : "Pickup"}</p>
          <div className="confirmation-items">{confirmation.items.map((item) => <div key={item.id}><span>{item.quantity} × {item.name}</span><strong>{formatPrice(item.price * item.quantity)}</strong></div>)}</div>
          <dl className="order-summary-list"><div><dt>Subtotal</dt><dd>{formatPrice(confirmation.subtotal)}</dd></div><div><dt>Taxes</dt><dd>{formatPrice(confirmation.tax)}</dd></div><div><dt>Delivery</dt><dd>{confirmation.deliveryFee ? formatPrice(confirmation.deliveryFee) : "—"}</dd></div><div className="order-summary-total"><dt>Total</dt><dd>{formatPrice(confirmation.total)}</dd></div></dl>
          <div className="confirmation-actions"><Link to={`/order/${encodeURIComponent(confirmation.id)}`} className="btn btn--solid">Track Your Order<ArrowUpRight size={15} strokeWidth={1.75} aria-hidden="true" /></Link><Link to="/menu" className="btn btn--ghost">Continue Shopping</Link></div>
          <p className="form-note">Demo only — no payment was collected or real order sent. Please do not enter payment credentials or sensitive information. This order stays in this browser and appears in open Admin Experience preview tabs here.</p>
        </div></section>
      </>
    );
  }

  if (!cartLines.length) {
    return <><PageHero index="07" label="Checkout" title={<>Your cart is<br /><em>empty.</em></>} description="Add a dish or a coffee before heading to checkout." /><section className="section"><div className="container"><div className="empty-state"><ShoppingBag size={36} strokeWidth={1.2} /><h2>Nothing to check out yet.</h2><Link to="/menu" className="btn btn--solid">Explore the Menu<ArrowUpRight size={15} /></Link></div></div></section></>;
  }

  return (
    <>
      <PageHero index="07" label="Checkout" title={<>Almost<br /><em>at the table.</em></>} description="Tell us where to find you and how you would like to enjoy your order." />
      <section className="section checkout-page"><form className="container commerce-grid" noValidate onSubmit={submit}>
        <div className="checkout-form">
          <div className="commerce-section-head"><h2>Your Details</h2><Link to="/cart" className="text-link"><ArrowLeft size={14} />Back to Cart</Link></div>
          <div className="fgrid">
            <div className={`field ${errors.name ? "has-error" : ""}`}><label htmlFor="checkout-name">Full name</label><input id="checkout-name" autoComplete="name" value={fields.name} onChange={(event) => set("name", event.target.value)} aria-invalid={!!errors.name} />{errors.name && <span className="ferr">{errors.name}</span>}</div>
            <div className={`field ${errors.email ? "has-error" : ""}`}><label htmlFor="checkout-email">Email</label><input id="checkout-email" type="email" autoComplete="email" value={fields.email} onChange={(event) => set("email", event.target.value)} aria-invalid={!!errors.email} />{errors.email && <span className="ferr">{errors.email}</span>}</div>
            <div className={`field ${errors.phone ? "has-error" : ""}`}><label htmlFor="checkout-phone">Phone</label><input id="checkout-phone" type="tel" autoComplete="tel" value={fields.phone} onChange={(event) => set("phone", event.target.value)} aria-invalid={!!errors.phone} />{errors.phone && <span className="ferr">{errors.phone}</span>}</div>
          </div>
          <fieldset className="checkout-fieldset"><legend>How would you like your order?</legend><div className="choice-grid">
            <button type="button" className={`choice-card ${orderType === "delivery" ? "is-selected" : ""}`} aria-pressed={orderType === "delivery"} onClick={() => setOrderType("delivery")}><MapPin size={21} strokeWidth={1.4} /><strong>Delivery</strong><span>At your door</span>{orderType === "delivery" && <Check size={15} />}</button>
            <button type="button" className={`choice-card ${orderType === "pickup" ? "is-selected" : ""}`} aria-pressed={orderType === "pickup"} onClick={() => { setOrderType("pickup"); setPaymentMethod("counter"); }}><Store size={21} strokeWidth={1.4} /><strong>Pickup</strong><span>From our counter</span>{orderType === "pickup" && <Check size={15} />}</button>
          </div></fieldset>
          {orderType === "delivery" && <div className={`field ${errors.address ? "has-error" : ""}`}><label htmlFor="checkout-address">Delivery address</label><textarea id="checkout-address" rows={3} autoComplete="street-address" placeholder="Flat, building, street and area" value={fields.address} onChange={(event) => set("address", event.target.value)} aria-invalid={!!errors.address} />{errors.address && <span className="ferr">{errors.address}</span>}</div>}
          <fieldset className="checkout-fieldset"><legend>Payment method</legend><div className="choice-grid">
            {orderType === "delivery" && <button type="button" className={`choice-card ${paymentMethod === "cod" ? "is-selected" : ""}`} aria-pressed={paymentMethod === "cod"} onClick={() => setPaymentMethod("cod")}><Banknote size={21} strokeWidth={1.4} /><strong>Cash on Delivery</strong><span>Pay when it arrives</span>{paymentMethod === "cod" && <Check size={15} />}</button>}
            <button type="button" className={`choice-card ${paymentMethod === "counter" ? "is-selected" : ""}`} aria-pressed={paymentMethod === "counter"} onClick={() => setPaymentMethod("counter")}><Store size={21} strokeWidth={1.4} /><strong>Pay at Counter</strong><span>{orderType === "pickup" ? "Collect and pay" : "Pay on collection"}</span>{paymentMethod === "counter" && <Check size={15} />}</button>
          </div></fieldset>
          <div className="field"><label htmlFor="checkout-instructions">Special instructions (optional)</label><textarea id="checkout-instructions" rows={3} placeholder="Allergies, delivery notes, a quiet corner…" value={fields.instructions} onChange={(event) => set("instructions", event.target.value)} /></div>
        </div>
        <aside className="commerce-summary"><p className="label"><span className="diamond" />Your Order</p><h2>{cartLines.reduce((sum, line) => sum + line.quantity, 0)} Items</h2><div className="checkout-mini-items">{cartLines.map(({ item, quantity }) => <div key={item.id}><SmartImage src={item.image} alt="" /><span>{quantity} × {item.name}</span><strong>{formatPrice(item.price * quantity)}</strong></div>)}</div><p className="delivery-hint">Subtotal {formatPrice(getCartSubtotal(cartLines))}</p><OrderSummary lines={cartLines} orderType={orderType} /><button type="submit" className="btn btn--solid">Place Order<ArrowUpRight size={15} strokeWidth={1.75} aria-hidden="true" /></button><p className="form-note">Demo only — no online payment is collected. Please do not enter payment credentials or sensitive information. Your order is stored only in this browser and synchronized with open Admin Experience preview tabs here.</p></aside>
      </form></section>
    </>
  );
}
