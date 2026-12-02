import type { AppData, CartItem, MenuItem, OrderItem, OrderType } from "../types";

export interface DetailedCartItem extends CartItem {
  item: MenuItem;
  lineTotal: number;
}

export const TAX_RATE = 0.05;
export const DELIVERY_FEE = 79;
export const FREE_DELIVERY_THRESHOLD = 2500;

export function getDetailedCart(data: AppData): DetailedCartItem[] {
  return data.cart.flatMap((line) => {
    const item = data.menuItems.find((menuItem) => menuItem.id === line.menuItemId);
    return item ? [{ ...line, item, lineTotal: item.price * line.quantity }] : [];
  });
}

export function getCartSubtotal(lines: DetailedCartItem[]): number {
  return lines.reduce((sum, line) => sum + line.lineTotal, 0);
}

export function getDeliveryFee(subtotal: number, orderType: OrderType): number {
  return orderType === "delivery" && subtotal < FREE_DELIVERY_THRESHOLD ? DELIVERY_FEE : 0;
}

export function getOrderTotals(subtotal: number, orderType: OrderType) {
  const tax = Math.round(subtotal * TAX_RATE);
  const deliveryFee = getDeliveryFee(subtotal, orderType);
  return { subtotal, tax, deliveryFee, total: subtotal + tax + deliveryFee };
}

export function snapshotItems(lines: DetailedCartItem[]): OrderItem[] {
  return lines.map(({ item, quantity }) => ({
    id: item.id,
    name: item.name,
    price: item.price,
    quantity,
    image: item.image,
  }));
}
