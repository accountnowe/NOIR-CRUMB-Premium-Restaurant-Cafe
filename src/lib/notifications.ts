import { createId } from "./storage";
import type { ActivityNotification, AppData, Enquiry, Order, Reservation } from "../types";

export const NOTIFICATION_STORAGE_KEY = "noir-and-crumb-order-notifications-v1";
export const NOTIFICATION_BASELINE_KEY = "noir-and-crumb-notification-baseline-v1";
export const SOUND_PREFERENCE_KEY = "noir-and-crumb-notification-sound-v1";
export const SYNC_CHANNEL_NAME = "noir-and-crumb-store-sync-v1";

interface NotificationBaseline {
  initializedAt: string;
  orderIds: string[];
}

const isActivityNotification = (value: unknown): value is ActivityNotification => {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<ActivityNotification>;
  return typeof item.id === "string"
    && (item.kind === "order" || item.kind === "reservation" || item.kind === "enquiry")
    && typeof item.recordId === "string"
    && typeof item.customerName === "string"
    && typeof item.createdAt === "string"
    && typeof item.read === "boolean";
};

function migrateNotification(value: unknown): ActivityNotification | null {
  if (isActivityNotification(value)) return value;
  if (!value || typeof value !== "object") return null;
  const legacy = value as Partial<ActivityNotification> & { orderId?: string };
  if (typeof legacy.id !== "string" || typeof legacy.orderId !== "string" || typeof legacy.customerName !== "string" || typeof legacy.createdAt !== "string") return null;
  return {
    id: legacy.id,
    kind: "order",
    recordId: legacy.orderId,
    customerName: legacy.customerName,
    createdAt: legacy.createdAt,
    read: legacy.read ?? false,
    total: legacy.total,
    itemCount: legacy.itemCount,
  };
}

export function readNotifications(): ActivityNotification[] {
  try {
    const raw = localStorage.getItem(NOTIFICATION_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.map(migrateNotification).filter((item): item is ActivityNotification => Boolean(item))
      : [];
  } catch {
    return [];
  }
}

export function writeNotifications(notifications: ActivityNotification[]) {
  localStorage.setItem(NOTIFICATION_STORAGE_KEY, JSON.stringify(notifications.slice(0, 100)));
}

export function readSoundPreference(): boolean {
  try {
    return localStorage.getItem(SOUND_PREFERENCE_KEY) === "true";
  } catch {
    return false;
  }
}

export function writeSoundPreference(enabled: boolean) {
  localStorage.setItem(SOUND_PREFERENCE_KEY, String(enabled));
}

function readBaseline(): NotificationBaseline | null {
  try {
    const raw = localStorage.getItem(NOTIFICATION_BASELINE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<NotificationBaseline>;
    if (typeof parsed.initializedAt !== "string" || !Array.isArray(parsed.orderIds)) return null;
    return { initializedAt: parsed.initializedAt, orderIds: parsed.orderIds.filter((id) => typeof id === "string") };
  } catch {
    return null;
  }
}

export function ensureNotificationBaseline(data: AppData) {
  if (readBaseline()) return;
  const baseline: NotificationBaseline = {
    initializedAt: new Date().toISOString(),
    orderIds: data.orders.filter((order) => !order.isDemo).map((order) => order.id),
  };
  try {
    localStorage.setItem(NOTIFICATION_BASELINE_KEY, JSON.stringify(baseline));
  } catch {
    return;
  }
}

export function orderActivity(order: Order): ActivityNotification {
  return {
    id: `ACT-ORDER-${order.id}`,
    kind: "order",
    recordId: order.id,
    customerName: order.name,
    total: order.total,
    itemCount: order.items.reduce((sum, item) => sum + item.quantity, 0),
    createdAt: order.createdAt,
    read: false,
  };
}

export function reservationActivity(reservation: Reservation): ActivityNotification {
  return {
    id: `ACT-RESERVATION-${reservation.id}`,
    kind: "reservation",
    recordId: reservation.id,
    customerName: reservation.name,
    createdAt: reservation.createdAt,
    read: false,
  };
}

export function enquiryActivity(enquiry: Enquiry): ActivityNotification {
  return {
    id: `ACT-ENQUIRY-${enquiry.id}`,
    kind: "enquiry",
    recordId: enquiry.id,
    customerName: enquiry.name,
    createdAt: enquiry.createdAt,
    read: false,
  };
}

export function addOrderNotification(order: Order): ActivityNotification | null {
  if (order.isDemo) return null;
  const current = readNotifications();
  const existing = current.find((notification) => notification.kind === "order" && notification.recordId === order.id);
  if (existing) return existing;

  const notification: ActivityNotification = {
    ...orderActivity(order),
    id: createId("NTF"),
  };
  try {
    writeNotifications([notification, ...current]);
  } catch {
    return null;
  }
  return notification;
}

export function syncOrderNotifications(data: AppData): ActivityNotification[] {
  ensureNotificationBaseline(data);
  const baseline = readBaseline();
  if (!baseline) return readNotifications();

  const current = readNotifications();
  const known = new Set([...baseline.orderIds, ...current.filter((item) => item.kind === "order").map((item) => item.recordId)]);
  const additions = data.orders
    .filter((order) => !order.isDemo && !known.has(order.id) && order.createdAt >= baseline.initializedAt)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .map(addOrderNotification)
    .filter((notification): notification is ActivityNotification => Boolean(notification));

  return additions.length ? readNotifications() : current;
}

export function markNotificationRead(id: string): ActivityNotification[] {
  const current = readNotifications().map((notification) => (
    notification.id === id ? { ...notification, read: true } : notification
  ));
  try {
    writeNotifications(current);
  } catch {
    return current;
  }
  return current;
}

export function markAllNotificationsRead(): ActivityNotification[] {
  const current = readNotifications().map((notification) => ({ ...notification, read: true }));
  try {
    writeNotifications(current);
  } catch {
    return current;
  }
  return current;
}
