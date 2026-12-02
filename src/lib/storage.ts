import { createDefaultData } from "../data/defaultData";
import type { AppData } from "../types";

export const STORAGE_KEY = "noir-and-crumb-store";
export const STORAGE_VERSION = 1;

export function createId(prefix: string): string {
  const random = typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID().slice(0, 8).toUpperCase()
    : Math.random().toString(36).slice(2, 10).toUpperCase();
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${random}`;
}

function isAppData(value: unknown): value is AppData {
  if (!value || typeof value !== "object") return false;
  const data = value as Partial<AppData>;
  return data.version === STORAGE_VERSION
    && Array.isArray(data.categories)
    && Array.isArray(data.menuItems)
    && Array.isArray(data.gallery)
    && Array.isArray(data.orders)
    && Array.isArray(data.reservations)
    && !!data.settings
    && Array.isArray(data.cart);
}

function normalizeData(parsed: AppData, fallback: AppData): AppData {
  return {
    ...fallback,
    ...parsed,
    enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : fallback.enquiries,
    settings: { ...fallback.settings, ...parsed.settings },
    menuItems: parsed.menuItems.map((item) => ({
      ...item,
      available: item.available ?? true,
      featured: item.featured ?? false,
    })),
  };
}

export function readStore(): AppData {
  const fallback = createDefaultData();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw);
    if (!isAppData(parsed)) return fallback;
    return normalizeData(parsed, fallback);
  } catch {
    return fallback;
  }
}

export function parseStore(raw: string | null): AppData | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    return isAppData(parsed) ? normalizeData(parsed, createDefaultData()) : null;
  } catch {
    return null;
  }
}

export function writeStore(data: AppData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
