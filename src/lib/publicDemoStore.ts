import { createPreviewData } from "../data/previewData";
import type { ActivityNotification, PublicDemoData } from "../types";

export const PUBLIC_DEMO_STORAGE_KEY = "noir_crumb_public_demo_v1";
export const PUBLIC_DEMO_SYNC_CHANNEL = "noir_crumb_public_demo_v1_sync";

const isNotification = (value: unknown): value is ActivityNotification => {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<ActivityNotification>;
  return typeof item.id === "string"
    && (item.kind === "order" || item.kind === "reservation" || item.kind === "enquiry")
    && typeof item.recordId === "string"
    && typeof item.customerName === "string"
    && typeof item.createdAt === "string"
    && typeof item.read === "boolean";
};

const isPublicDemoData = (value: unknown): value is PublicDemoData => {
  if (!value || typeof value !== "object") return false;
  const data = value as Partial<PublicDemoData>;
  return data.version === 1
    && Array.isArray(data.categories)
    && Array.isArray(data.menuItems)
    && Array.isArray(data.gallery)
    && Array.isArray(data.orders)
    && Array.isArray(data.reservations)
    && Array.isArray(data.enquiries)
    && Array.isArray(data.notifications)
    && !!data.settings
    && Array.isArray(data.cart);
};

export function parsePublicDemoStore(raw: string | null): PublicDemoData | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isPublicDemoData(parsed)) return null;
    const seen = new Set<string>();
    return {
      ...parsed,
      adminSession: null,
      notifications: parsed.notifications
        .filter((notification) => {
          if (!isNotification(notification) || seen.has(notification.id)) return false;
          seen.add(notification.id);
          return true;
        })
        .slice(0, 100),
    };
  } catch {
    return null;
  }
}

export function readPublicDemoStore(): PublicDemoData {
  const fallback: PublicDemoData = { ...createPreviewData(), notifications: [] };
  try {
    return parsePublicDemoStore(localStorage.getItem(PUBLIC_DEMO_STORAGE_KEY)) ?? fallback;
  } catch {
    return fallback;
  }
}

export function writePublicDemoStore(data: PublicDemoData): void {
  localStorage.setItem(PUBLIC_DEMO_STORAGE_KEY, JSON.stringify(data));
}
