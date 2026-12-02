import type { AppData, Customer } from "../types";

export function deriveCustomers(data: AppData): Customer[] {
  const records = new Map<string, Customer>();
  const keyFor = (email: string, phone: string) => email.trim().toLowerCase() || phone.replace(/\D/g, "");

  data.orders.forEach((order) => {
    const key = keyFor(order.email, order.phone);
    const existing = records.get(key);
    if (existing) {
      existing.orders.push(order);
      if (order.status !== "Cancelled") existing.totalSpent += order.total;
      if (!existing.name) existing.name = order.name;
      if (!existing.lastOrderAt || order.createdAt > existing.lastOrderAt) existing.lastOrderAt = order.createdAt;
      return;
    }
    records.set(key, {
      key,
      name: order.name,
      email: order.email,
      phone: order.phone,
      orderCount: 0,
      totalSpent: order.status === "Cancelled" ? 0 : order.total,
      lastOrderAt: order.createdAt,
      orders: [order],
      reservations: [],
    });
  });

  data.reservations.forEach((reservation) => {
    const key = keyFor(reservation.email, reservation.phone);
    const existing = records.get(key);
    if (existing) {
      existing.reservations.push(reservation);
      return;
    }
    records.set(key, {
      key,
      name: reservation.name,
      email: reservation.email,
      phone: reservation.phone,
      orderCount: 0,
      totalSpent: 0,
      lastOrderAt: null,
      orders: [],
      reservations: [reservation],
    });
  });

  return Array.from(records.values()).map((customer) => ({
    ...customer,
    orderCount: customer.orders.length,
    orders: [...customer.orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    reservations: [...customer.reservations].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  }));
}
