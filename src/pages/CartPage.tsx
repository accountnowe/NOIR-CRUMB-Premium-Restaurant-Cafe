import { Link } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import PageHero from "../components/PageHero";
import SmartImage from "../components/SmartImage";
import OrderSummary from "../components/OrderSummary";
import { useStore } from "../context/StoreContext";
import { formatPrice } from "../lib/format";
import { FREE_DELIVERY_THRESHOLD, getCartSubtotal } from "../lib/commerce";

export default function CartPage() {
  const { data, cartLines, updateCartQuantity, removeFromCart, clearCart } = useStore();
  const subtotal = getCartSubtotal(cartLines);
  const unavailable = cartLines.some((line) => !line.item.available);

  return (
    <>
      <PageHero index="06" label="Your Cart" title={<>A little<br /><em>indulgence.</em></>} description="Your selected dishes and pours, ready whenever you are." />
      <section className="section cart-page">
        <div className="container">
          {cartLines.length ? (
            <div className="commerce-grid">
              <div className="cart-lines">
                <div className="commerce-section-head"><h2>Your Selection</h2><span>{cartLines.reduce((sum, line) => sum + line.quantity, 0)} items</span></div>
                {cartLines.map(({ item, quantity, lineTotal }) => (
                  <article className="cart-line" key={item.id}>
                    <Link to="/menu" className="cart-line-image"><SmartImage src={item.image} alt={item.name} /></Link>
                    <div className="cart-line-info"><p className="label">{item.available ? "Available" : "Currently unavailable"}</p><h3>{item.name}</h3><p>{formatPrice(item.price)} each</p>{!item.available && <span className="ferr">Please remove this item before checkout.</span>}</div>
                    <div className="cart-line-actions">
                      <div className="quantity-control"><button type="button" onClick={() => updateCartQuantity(item.id, quantity - 1)} aria-label={`Decrease ${item.name} quantity`}><Minus size={14} /></button><output aria-label={`${item.name} quantity`}>{quantity}</output><button type="button" onClick={() => updateCartQuantity(item.id, quantity + 1)} disabled={quantity >= 20} aria-label={`Increase ${item.name} quantity`}><Plus size={14} /></button></div>
                      <strong>{formatPrice(lineTotal)}</strong>
                      <button type="button" className="icon-button" onClick={() => removeFromCart(item.id)} aria-label={`Remove ${item.name}`}><Trash2 size={16} strokeWidth={1.5} /></button>
                    </div>
                  </article>
                ))}
                <div className="cart-bottom-actions"><Link to="/menu" className="text-link"><ArrowLeft size={14} />Continue Shopping</Link><button type="button" className="text-link text-link--muted" onClick={clearCart}>Clear Cart</button></div>
                {subtotal < FREE_DELIVERY_THRESHOLD && <p className="delivery-hint">Add {formatPrice(FREE_DELIVERY_THRESHOLD - subtotal)} more for complimentary delivery.</p>}
              </div>
              <aside className="commerce-summary">
                <p className="label"><span className="diamond" />Order Summary</p><h2>The Final Details</h2>
                <OrderSummary lines={cartLines} />
                <Link to="/checkout" className={`btn btn--solid ${unavailable ? "is-disabled" : ""}`} aria-disabled={unavailable} onClick={(event) => { if (unavailable) event.preventDefault(); }}>Proceed to Checkout<ArrowUpRight size={15} strokeWidth={1.75} aria-hidden="true" /></Link>
                <p className="form-note">Delivery or pickup can be chosen at checkout.</p>
              </aside>
            </div>
          ) : (
            <div className="empty-state commerce-empty"><ShoppingBag size={38} strokeWidth={1.1} aria-hidden="true" /><h2>Your cart is waiting.</h2><p>{data.cart.length ? "Some selected dishes are no longer on the menu. Clear your cart to begin again." : "Explore the menu and add something worth savouring."}</p><div className="empty-actions">{data.cart.length > 0 && <button type="button" className="btn btn--ghost" onClick={clearCart}>Clear Cart</button>}<Link to="/menu" className="btn btn--solid">Explore the Menu<ArrowUpRight size={15} strokeWidth={1.75} aria-hidden="true" /></Link></div></div>
          )}
        </div>
      </section>
    </>
  );
}
