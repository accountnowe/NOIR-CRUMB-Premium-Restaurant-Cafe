import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { deriveCustomers } from "../lib/customers";
import { PUBLIC_DEMO_STORAGE_KEY, PUBLIC_DEMO_SYNC_CHANNEL, readPublicDemoStore, writePublicDemoStore } from "../lib/publicDemoStore";
import { useStore } from "./StoreContext";
import type {
  ActivityNotification,
  AdminSession,
  AppData,
  Customer,
  EnquiryStatus,
  GalleryItem,
  MenuCategory,
  MenuItem,
  OrderStatus,
  PublicDemoData,
  ReservationStatus,
  WebsiteSettings,
} from "../types";

export type AdminWorkspaceMode = "live" | "preview";

interface AdminWorkspaceValue {
  mode: AdminWorkspaceMode;
  readOnly: boolean;
  basePath: string;
  data: AppData;
  customers: Customer[];
  storageError: string | null;
  adminSession: AdminSession | null;
  notifications: ActivityNotification[];
  unreadNotificationCount: number;
  soundEnabled: boolean;
  restrictedOpen: boolean;
  requestRestricted: () => void;
  closeRestricted: () => void;
  logout: () => void;
  updateOrderStatus: (id: string, status: OrderStatus) => boolean;
  deleteOrder: (id: string) => boolean;
  updateReservationStatus: (id: string, status: ReservationStatus) => boolean;
  deleteReservation: (id: string) => boolean;
  updateEnquiryStatus: (id: string, status: EnquiryStatus) => boolean;
  saveMenuItem: (item: MenuItem) => boolean;
  deleteMenuItem: (id: string) => boolean;
  saveCategory: (category: MenuCategory) => boolean;
  deleteCategory: (id: string, moveItemsTo?: string) => boolean;
  reorderCategory: (id: string, direction: -1 | 1) => boolean;
  saveGalleryItem: (item: GalleryItem) => boolean;
  deleteGalleryItem: (id: string) => boolean;
  reorderGalleryItem: (id: string, direction: -1 | 1) => boolean;
  updateSettings: (settings: Partial<WebsiteSettings>) => boolean;
  markNotificationRead: (id: string) => boolean;
  markAllNotificationsRead: () => boolean;
  setSoundEnabled: (enabled: boolean) => boolean;
}

const AdminWorkspaceContext = createContext<AdminWorkspaceValue | null>(null);

export function LiveAdminWorkspaceProvider({ children }: { children: ReactNode }) {
  const store = useStore();
  const [restrictedOpen, setRestrictedOpen] = useState(false);
  const requestRestricted = useCallback(() => setRestrictedOpen(true), []);
  const closeRestricted = useCallback(() => setRestrictedOpen(false), []);

  const value = useMemo<AdminWorkspaceValue>(() => ({
    mode: "live",
    readOnly: false,
    basePath: "/admin",
    data: store.data,
    customers: store.customers,
    storageError: store.storageError,
    adminSession: store.data.adminSession,
    notifications: store.notifications,
    unreadNotificationCount: store.unreadNotificationCount,
    soundEnabled: store.soundEnabled,
    restrictedOpen,
    requestRestricted,
    closeRestricted,
    logout: store.logout,
    updateOrderStatus: (id, status) => { store.updateOrderStatus(id, status); return true; },
    deleteOrder: (id) => { store.deleteOrder(id); return true; },
    updateReservationStatus: (id, status) => { store.updateReservationStatus(id, status); return true; },
    deleteReservation: (id) => { store.deleteReservation(id); return true; },
    updateEnquiryStatus: (id, status) => { store.updateEnquiryStatus(id, status); return true; },
    saveMenuItem: (item) => { store.saveMenuItem(item); return true; },
    deleteMenuItem: (id) => { store.deleteMenuItem(id); return true; },
    saveCategory: (category) => { store.saveCategory(category); return true; },
    deleteCategory: (id, moveItemsTo) => { store.deleteCategory(id, moveItemsTo); return true; },
    reorderCategory: (id, direction) => { store.reorderCategory(id, direction); return true; },
    saveGalleryItem: (item) => { store.saveGalleryItem(item); return true; },
    deleteGalleryItem: (id) => { store.deleteGalleryItem(id); return true; },
    reorderGalleryItem: (id, direction) => { store.reorderGalleryItem(id, direction); return true; },
    updateSettings: (settings) => { store.updateSettings(settings); return true; },
    markNotificationRead: (id) => { store.markNotificationRead(id); return true; },
    markAllNotificationsRead: () => { store.markAllNotificationsRead(); return true; },
    setSoundEnabled: (enabled) => { store.setSoundEnabled(enabled); return true; },
  }), [store, restrictedOpen, requestRestricted, closeRestricted]);

  return <AdminWorkspaceContext.Provider value={value}>{children}</AdminWorkspaceContext.Provider>;
}

export function PreviewAdminWorkspaceProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<PublicDemoData>(readPublicDemoStore);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabledState] = useState(false);
  const [restrictedOpen, setRestrictedOpen] = useState(false);
  const channelRef = useRef<BroadcastChannel | null>(null);
  const sourceIdRef = useRef(
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function" ? crypto.randomUUID() : Math.random().toString(36).slice(2),
  );
  const requestRestricted = useCallback(() => setRestrictedOpen(true), []);
  const closeRestricted = useCallback(() => setRestrictedOpen(false), []);
  const customers = useMemo(() => deriveCustomers(data), [data]);
  const unreadNotificationCount = useMemo(() => data.notifications.filter((notification) => !notification.read).length, [data.notifications]);
  const requireAccess = useCallback(() => {
    setRestrictedOpen(true);
    return false;
  }, []);

  useEffect(() => {
    const refresh = () => setData(readPublicDemoStore());
    let channel: BroadcastChannel | null = null;
    try {
      channel = new BroadcastChannel(PUBLIC_DEMO_SYNC_CHANNEL);
      channelRef.current = channel;
      channel.onmessage = (event: MessageEvent<Record<string, unknown>>) => {
        if (event.data?.type === "public-demo-updated" && event.data.sourceId !== sourceIdRef.current) refresh();
      };
    } catch {
      channelRef.current = null;
    }
    const onStorage = (event: StorageEvent) => {
      if (event.key === PUBLIC_DEMO_STORAGE_KEY || event.key === null) refresh();
    };
    window.addEventListener("storage", onStorage);
    refresh();
    return () => {
      window.removeEventListener("storage", onStorage);
      channel?.close();
      channelRef.current = null;
    };
  }, []);

  const commitPreview = useCallback((updater: (current: PublicDemoData) => PublicDemoData) => {
    const next = updater(readPublicDemoStore());
    setData(next);
    try {
      writePublicDemoStore(next);
      setStorageError(null);
    } catch {
      setStorageError("Browser storage is unavailable or full. Preview changes may not survive a refresh.");
    }
    channelRef.current?.postMessage({ type: "public-demo-updated", sourceId: sourceIdRef.current });
  }, []);

  const value = useMemo<AdminWorkspaceValue>(() => ({
    mode: "preview",
    readOnly: true,
    basePath: "/dashboard-preview",
    data,
    customers,
    storageError,
    adminSession: null,
    notifications: data.notifications,
    unreadNotificationCount,
    soundEnabled,
    restrictedOpen,
    requestRestricted,
    closeRestricted,
    logout: requireAccess,
    updateOrderStatus: requireAccess,
    deleteOrder: requireAccess,
    updateReservationStatus: requireAccess,
    deleteReservation: requireAccess,
    updateEnquiryStatus: requireAccess,
    saveMenuItem: requireAccess,
    deleteMenuItem: requireAccess,
    saveCategory: requireAccess,
    deleteCategory: requireAccess,
    reorderCategory: requireAccess,
    saveGalleryItem: requireAccess,
    deleteGalleryItem: requireAccess,
    reorderGalleryItem: requireAccess,
    updateSettings: requireAccess,
    markNotificationRead: (id) => {
      commitPreview((current) => ({
        ...current,
        notifications: current.notifications.map((notification) => notification.id === id ? { ...notification, read: true } : notification),
      }));
      return true;
    },
    markAllNotificationsRead: () => {
      commitPreview((current) => ({
        ...current,
        notifications: current.notifications.map((notification) => ({ ...notification, read: true })),
      }));
      return true;
    },
    setSoundEnabled: (enabled) => {
      setSoundEnabledState(enabled);
      return true;
    },
  }), [data, customers, storageError, unreadNotificationCount, soundEnabled, restrictedOpen, requestRestricted, closeRestricted, requireAccess, commitPreview]);

  return <AdminWorkspaceContext.Provider value={value}>{children}</AdminWorkspaceContext.Provider>;
}

export function useAdminWorkspace(): AdminWorkspaceValue {
  const context = useContext(AdminWorkspaceContext);
  if (!context) throw new Error("useAdminWorkspace must be used inside an admin workspace provider");
  return context;
}
