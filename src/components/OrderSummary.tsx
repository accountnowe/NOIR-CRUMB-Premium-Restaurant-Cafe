import { getCartSubtotal, getOrderTotals } from "../lib/commerce";
import { formatPrice } from "../lib/format";
import type { DetailedCartItem } from "../lib/commerce";
import type { OrderType } from "../types";

export default function OrderSummary({ lines, orderType = "delivery" }: { lines: DetailedCartItem[]; orderType?: OrderType }) {
  const subtotal = getCartSubtotal(lines);
  const totals = getOrderTotals(subtotal, orderType);
  return (
    <dl className="order-summary-list">
      <div><dt>Subtotal</dt><dd>{formatPrice(subtotal)}</dd></div>
      <div><dt>Taxes · GST 5%</dt><dd>{formatPrice(totals.tax)}</dd></div>
      <div><dt>{orderType === "delivery" ? "Delivery" : "Pickup"}</dt><dd>{totals.deliveryFee ? formatPrice(totals.deliveryFee) : orderType === "delivery" ? "Complimentary" : "—"}</dd></div>
      <div className="order-summary-total"><dt>Total</dt><dd>{formatPrice(totals.total)}</dd></div>
    </dl>
  );
}
