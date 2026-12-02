import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createId, parseStore, readStore, STORAGE_KEY, writeStore } from "../lib/storage";
import { parsePublicDemoStore, PUBLIC_DEMO_STORAGE_KEY, PUBLIC_DEMO_SYNC_CHANNEL, readPublicDemoStore, writePublicDemoStore } from "../lib/publicDemoStore";
import { getDetailedCart, getOrderTotals, snapshotItems } from "../lib/commerce";
import { deriveCustomers } from "../lib/customers";
import {
  addOrderNotification,
  enquiryActivity,
  markAllNotificationsRead as markAllNotificationsReadPersisted,
  markNotificationRead as markNotificationReadPersisted,
  NOTIFICATION_BASELINE_KEY,
  NOTIFICATION_STORAGE_KEY,
  readNotifications,
  readSoundPreference,
  reservationActivity,
  SOUND_PREFERENCE_KEY,
  SYNC_CHANNEL_NAME,
  syncOrderNotifications,
  writeSoundPreference,
  orderActivity,
} from "../lib/notifications";
import type {
  ActivityNotification,
  AdminSession,
  AppData,
  Customer,
  Enquiry,
  EnquiryStatus,
  GalleryItem,
  MenuCategory,
  MenuItem,
  NewEnquiryInput,
  NewOrderInput,
  NewReservationInput,
  Order,
  OrderStatus,
  PublicDemoData,
  Reservation,
  ReservationStatus,
  WebsiteSettings,
} from "../types";

interface StoreContextValue {
  data: AppData;
  storageError: string | null;
  cartCount: number;
  cartLines: ReturnType<typeof getDetailedCart>;
  customers: Customer[];
  notifications: ActivityNotification[];
  unreadNotificationCount: number;
  soundEnabled: boolean;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  setSoundEnabled: (enabled: boolean) => void;
  addToCart: (menuItemId: string, quantity?: number) => boolean;
  updateCartQuantity: (menuItemId: string, quantity: number) => void;
  removeFromCart: (menuItemId: string) => void;
  clearCart: () => void;
  createOrder: (input: NewOrderInput) => Order | null;
  createReservation: (input: NewReservationInput) => Reservation;
  createEnquiry: (input: NewEnquiryInput) => Enquiry;
  updateOrderStatus: (id: string, status: OrderStatus) => void;
  deleteOrder: (id: string) => void;
  updateReservationStatus: (id: string, status: ReservationStatus) => void;
  deleteReservation: (id: string) => void;
  updateEnquiryStatus: (id: string, status: EnquiryStatus) => void;
  saveMenuItem: (item: MenuItem) => void;
  deleteMenuItem: (id: string) => void;
  saveCategory: (category: MenuCategory) => void;
  deleteCategory: (id: string, moveItemsTo?: string) => void;
  reorderCategory: (id: string, direction: -1 | 1) => void;
  saveGalleryItem: (item: GalleryItem) => void;
  deleteGalleryItem: (id: string) => void;
  reorderGalleryItem: (id: string, direction: -1 | 1) => void;
  updateSettings: (settings: Partial<WebsiteSettings>) => void;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);
const ADMIN_LOGIN_SALT = "af6761bdc4486ce3c14010a8e081bb7d";
const ADMIN_LOGIN_ITERATIONS = 600_000;
const ADMIN_LOGIN_VERIFIER = "e12395267e978f76fb6e8ede6da4346183f5910562dcc308460b83ad1fb2f1ad";

function hexToBytes(value: string): Uint8Array<ArrayBuffer> {
  const bytes = new Uint8Array(value.length / 2);
  for (let index = 0; index < bytes.length; index += 1) bytes[index] = Number.parseInt(value.slice(index * 2, index * 2 + 2), 16);
  return bytes;
}

function bytesToHex(value: ArrayBuffer): string {
  return Array.from(new Uint8Array(value), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function verifiersMatch(left: string, right: string): boolean {
  if (left.length !== right.length) return false;
  let difference = 0;
  for (let index = 0; index < left.length; index += 1) difference |= left.charCodeAt(index) ^ right.charCodeAt(index);
  return difference === 0;
}

async function verifyAdminLogin(email: string, password: string): Promise<boolean> {
  if (!email.trim() || !password) return false;
  try {
    const encoder = new TextEncoder();
    const material = encoder.encode(`${email.trim().toLowerCase()}\n${password}`);
    const key = await crypto.subtle.importKey("raw", material, "PBKDF2", false, ["deriveBits"]);
    const derived = await crypto.subtle.deriveBits(
      { name: "PBKDF2", hash: "SHA-256", salt: hexToBytes(ADMIN_LOGIN_SALT), iterations: ADMIN_LOGIN_ITERATIONS },
      key,
      256,
    );
    return verifiersMatch(bytesToHex(derived), ADMIN_LOGIN_VERIFIER);
  } catch {
    return false;
  }
}

export function StoreProvider({ children, mode = "admin" }: { children: ReactNode; mode?: "admin" | "public" }) {
  const [data, setData] = useState<AppData>(() => mode === "public" ? readPublicDemoStore() : readStore());
  const [storageError, setStorageError] = useState<string | null>(null);
  const [notifications, setNotifications] = useState<ActivityNotification[]>(() => mode === "public" ? readPublicDemoStore().notifications : readNotifications());
  const [soundEnabled, setSoundEnabledState] = useState(() => mode === "public" ? false : readSoundPreference());
  const dataRef = useRef(data);
  const channelRef = useRef<BroadcastChannel | null>(null);
  const clientIdRef = useRef(createId("TAB"));
  dataRef.current = data;

  const broadcast = useCallback((message: Record<string, unknown>) => {
    channelRef.current?.postMessage({ ...message, sourceId: clientIdRef.current });
  }, []);

  const commit = useCallback((updater: (current: AppData) => AppData) => {
    const current = mode === "public" ? readPublicDemoStore() : dataRef.current;
    const next = updater(current);
    dataRef.current = next;
    setData(next);
    if (mode === "public") setNotifications((next as PublicDemoData).notifications);
    try {
      if (mode === "public") writePublicDemoStore(next as PublicDemoData);
      else writeStore(next);
      setStorageError(null);
    } catch {
      setStorageError("Browser storage is unavailable or full. Changes may not survive a refresh.");
    }
    broadcast({ type: mode === "public" ? "public-demo-updated" : "store-updated" });
    return next;
  }, [broadcast, mode]);

  useEffect(() => {
    if (mode === "public") {
      let stored: PublicDemoData | null = null;
      try {
        stored = parsePublicDemoStore(localStorage.getItem(PUBLIC_DEMO_STORAGE_KEY));
      } catch {
        stored = null;
      }
      const next = stored ?? readPublicDemoStore();
      dataRef.current = next;
      setData(next);
      setNotifications(next.notifications);
      if (!stored) {
        try {
          writePublicDemoStore(next);
          setStorageError(null);
        } catch {
          setStorageError("Browser storage is unavailable or full. Changes may not survive a refresh.");
        }
      }
      return;
    }

    try {
      writeStore(dataRef.current);
      setStorageError(null);
    } catch {
      setStorageError("Browser storage is unavailable or full. Changes may not survive a refresh.");
    }
    setNotifications(syncOrderNotifications(dataRef.current));
  }, [mode]);

  useEffect(() => {
    let channel: BroadcastChannel | null = null;
    const refreshPublic = () => {
      const next = readPublicDemoStore();
      dataRef.current = next;
      setData(next);
      setNotifications(next.notifications);
    };

    if (mode === "public") {
      try {
        channel = new BroadcastChannel(PUBLIC_DEMO_SYNC_CHANNEL);
        channelRef.current = channel;
        channel.onmessage = (event: MessageEvent<Record<string, unknown>>) => {
          if (event.data?.type === "public-demo-updated" && event.data.sourceId !== clientIdRef.current) refreshPublic();
        };
      } catch {
        channelRef.current = null;
      }
      const onStorage = (event: StorageEvent) => {
        if (event.key === PUBLIC_DEMO_STORAGE_KEY || event.key === null) refreshPublic();
      };
      window.addEventListener("storage", onStorage);
      return () => {
        window.removeEventListener("storage", onStorage);
        channel?.close();
        channelRef.current = null;
      };
    }

    try {
      channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
      channelRef.current = channel;
      channel.onmessage = (event: MessageEvent<Record<string, unknown>>) => {
        const payload = event.data;
        if (!payload || payload.sourceId === clientIdRef.current) return;
        if (payload.type === "sound-preference-updated") {
          setSoundEnabledState(readSoundPreference());
          return;
        }
        const incoming = readStore();
        if (incoming) {
          dataRef.current = incoming;
          setData(incoming);
          setNotifications(syncOrderNotifications(incoming));
        } else if (payload.type === "notifications-updated") {
          setNotifications(readNotifications());
        }
      };
    } catch {
      channelRef.current = null;
    }

    const onStorage = (event: StorageEvent) => {
      if (event.key === NOTIFICATION_STORAGE_KEY) {
        setNotifications(readNotifications());
        return;
      }
      if (event.key === SOUND_PREFERENCE_KEY) {
        setSoundEnabledState(readSoundPreference());
        return;
      }
      if (event.key === NOTIFICATION_BASELINE_KEY) {
        setNotifications(syncOrderNotifications(dataRef.current));
        return;
      }
      if (event.key !== STORAGE_KEY) return;
      const incoming = parseStore(event.newValue);
      if (!incoming) return;
      dataRef.current = incoming;
      setData(incoming);
      setNotifications(syncOrderNotifications(incoming));
    };

    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener("storage", onStorage);
      channel?.close();
      channelRef.current = null;
    };
  }, [mode]);

  const addToCart = useCallback((menuItemId: string, quantity = 1) => {
    const item = dataRef.current.menuItems.find((menuItem) => menuItem.id === menuItemId);
    if (!item?.available) return false;
    commit((current) => {
      const existing = current.cart.find((line) => line.menuItemId === menuItemId);
      const cart = existing
        ? current.cart.map((line) => line.menuItemId === menuItemId
          ? { ...line, quantity: Math.min(20, line.quantity + quantity) }
          : line)
        : [...current.cart, { menuItemId, quantity: Math.min(20, Math.max(1, quantity)) }];
      return { ...current, cart };
    });
    return true;
  }, [commit]);

  const updateCartQuantity = useCallback((menuItemId: string, quantity: number) => {
    commit((current) => ({
      ...current,
      cart: quantity <= 0
        ? current.cart.filter((line) => line.menuItemId !== menuItemId)
        : current.cart.map((line) => line.menuItemId === menuItemId ? { ...line, quantity: Math.min(20, quantity) } : line),
    }));
  }, [commit]);

  const removeFromCart = useCallback((menuItemId: string) => {
    commit((current) => ({ ...current, cart: current.cart.filter((line) => line.menuItemId !== menuItemId) }));
  }, [commit]);

  const clearCart = useCallback(() => commit((current) => ({ ...current, cart: [] })), [commit]);

  const createOrder = useCallback((input: NewOrderInput): Order | null => {
    const current = dataRef.current;
    const lines = getDetailedCart(current).filter((line) => line.item.available);
    if (!lines.length) return null;
    const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
    const totals = getOrderTotals(subtotal, input.orderType);
    const order: Order = {
      id: createId("NC"),
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      phone: input.phone.trim(),
      items: snapshotItems(lines),
      ...totals,
      orderType: input.orderType,
      address: input.orderType === "delivery" ? input.address.trim() : "",
      instructions: input.instructions.trim(),
      paymentMethod: input.orderType === "pickup" ? "counter" : input.paymentMethod,
      createdAt: new Date().toISOString(),
      status: "Pending",
      isDemo: false,
    };
    if (mode === "public") {
      commit((latest) => {
        const demo = latest as PublicDemoData;
        return {
          ...latest,
          orders: [order, ...latest.orders],
          cart: [],
          notifications: [orderActivity(order), ...demo.notifications.filter((item) => !(item.kind === "order" && item.recordId === order.id))],
        };
      });
      return order;
    }

    commit((latest) => ({ ...latest, orders: [order, ...latest.orders], cart: [] }));
    const notification = addOrderNotification(order);
    if (notification) {
      setNotifications((current) => [notification, ...current.filter((item) => !(item.kind === "order" && item.recordId === order.id))]);
      broadcast({ type: "order-created", orderId: order.id });
    }
    return order;
  }, [broadcast, commit, mode]);

  const createReservation = useCallback((input: NewReservationInput): Reservation => {
    const reservation: Reservation = {
      id: createId("RSV"),
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      phone: input.phone.trim(),
      guests: input.guests,
      date: input.date,
      time: input.time,
      occasion: input.occasion,
      specialRequests: input.specialRequests.trim(),
      createdAt: new Date().toISOString(),
      status: "Pending",
      isDemo: false,
    };
    if (mode === "public") {
      commit((latest) => {
        const demo = latest as PublicDemoData;
        return {
          ...latest,
          reservations: [reservation, ...latest.reservations],
          notifications: [reservationActivity(reservation), ...demo.notifications.filter((item) => !(item.kind === "reservation" && item.recordId === reservation.id))],
        };
      });
      return reservation;
    }

    commit((current) => ({ ...current, reservations: [reservation, ...current.reservations] }));
    return reservation;
  }, [commit, mode]);

  const createEnquiry = useCallback((input: NewEnquiryInput): Enquiry => {
    const enquiry: Enquiry = {
      id: createId("ENQ"),
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      phone: input.phone.trim(),
      message: input.message.trim(),
      createdAt: new Date().toISOString(),
      status: "New",
      isDemo: false,
    };
    if (mode === "public") {
      commit((latest) => {
        const demo = latest as PublicDemoData;
        return {
          ...latest,
          enquiries: [enquiry, ...latest.enquiries],
          notifications: [enquiryActivity(enquiry), ...demo.notifications.filter((item) => !(item.kind === "enquiry" && item.recordId === enquiry.id))],
        };
      });
      return enquiry;
    }

    commit((current) => ({ ...current, enquiries: [enquiry, ...current.enquiries] }));
    return enquiry;
  }, [commit, mode]);

  const updateOrderStatus = useCallback((id: string, status: OrderStatus) => {
    commit((current) => ({ ...current, orders: current.orders.map((order) => order.id === id ? { ...order, status } : order) }));
  }, [commit]);

  const deleteOrder = useCallback((id: string) => {
    commit((current) => ({ ...current, orders: current.orders.filter((order) => order.id !== id || !order.isDemo) }));
  }, [commit]);

  const updateReservationStatus = useCallback((id: string, status: ReservationStatus) => {
    commit((current) => ({ ...current, reservations: current.reservations.map((reservation) => reservation.id === id ? { ...reservation, status } : reservation) }));
  }, [commit]);

  const deleteReservation = useCallback((id: string) => {
    commit((current) => ({ ...current, reservations: current.reservations.filter((reservation) => reservation.id !== id || !reservation.isDemo) }));
  }, [commit]);

  const updateEnquiryStatus = useCallback((id: string, status: EnquiryStatus) => {
    commit((current) => ({ ...current, enquiries: current.enquiries.map((enquiry) => enquiry.id === id ? { ...enquiry, status } : enquiry) }));
  }, [commit]);

  const saveMenuItem = useCallback((item: MenuItem) => {
    commit((current) => {
      const exists = current.menuItems.some((menuItem) => menuItem.id === item.id);
      const saved = { ...item, id: item.id || createId("MENU"), createdAt: item.createdAt || new Date().toISOString() };
      return { ...current, menuItems: exists ? current.menuItems.map((menuItem) => menuItem.id === saved.id ? saved : menuItem) : [saved, ...current.menuItems] };
    });
  }, [commit]);

  const deleteMenuItem = useCallback((id: string) => {
    commit((current) => ({
      ...current,
      menuItems: current.menuItems.filter((item) => item.id !== id),
      cart: current.cart.filter((line) => line.menuItemId !== id),
    }));
  }, [commit]);

  const saveCategory = useCallback((category: MenuCategory) => {
    commit((current) => {
      const exists = current.categories.some((item) => item.id === category.id);
      const saved = { ...category, id: category.id || createId("CAT").toLowerCase(), order: category.order ?? current.categories.length };
      return {
        ...current,
        categories: exists
          ? current.categories.map((item) => item.id === saved.id ? saved : item)
          : [...current.categories, saved].sort((a, b) => a.order - b.order),
      };
    });
  }, [commit]);

  const deleteCategory = useCallback((id: string, moveItemsTo?: string) => {
    const current = dataRef.current;
    if (current.categories.length <= 1) throw new Error("At least one menu category is required.");
    const count = current.menuItems.filter((item) => item.category === id).length;
    if (count && (!moveItemsTo || moveItemsTo === id)) throw new Error("Choose another category for the associated dishes before deleting.");
    if (moveItemsTo && !current.categories.some((category) => category.id === moveItemsTo)) throw new Error("The destination category no longer exists.");
    commit((latest) => ({
      ...latest,
      categories: latest.categories.filter((category) => category.id !== id),
      menuItems: latest.menuItems.map((item) => item.category === id && moveItemsTo ? { ...item, category: moveItemsTo } : item),
    }));
  }, [commit]);

  const reorderCategory = useCallback((id: string, direction: -1 | 1) => {
    commit((current) => {
      const sorted = [...current.categories].sort((a, b) => a.order - b.order);
      const index = sorted.findIndex((category) => category.id === id);
      const target = index + direction;
      if (index < 0 || target < 0 || target >= sorted.length) return current;
      [sorted[index], sorted[target]] = [sorted[target], sorted[index]];
      return { ...current, categories: sorted.map((category, order) => ({ ...category, order })) };
    });
  }, [commit]);

  const saveGalleryItem = useCallback((item: GalleryItem) => {
    commit((current) => {
      const exists = current.gallery.some((entry) => entry.id === item.id);
      const saved = { ...item, id: item.id || createId("GAL"), order: item.order ?? current.gallery.length };
      return {
        ...current,
        gallery: exists
          ? current.gallery.map((entry) => entry.id === saved.id ? saved : entry)
          : [...current.gallery, saved].sort((a, b) => a.order - b.order),
      };
    });
  }, [commit]);

  const deleteGalleryItem = useCallback((id: string) => {
    commit((current) => ({ ...current, gallery: current.gallery.filter((item) => item.id !== id) }));
  }, [commit]);

  const reorderGalleryItem = useCallback((id: string, direction: -1 | 1) => {
    commit((current) => {
      const sorted = [...current.gallery].sort((a, b) => a.order - b.order);
      const index = sorted.findIndex((item) => item.id === id);
      const target = index + direction;
      if (index < 0 || target < 0 || target >= sorted.length) return current;
      [sorted[index], sorted[target]] = [sorted[target], sorted[index]];
      return { ...current, gallery: sorted.map((item, order) => ({ ...item, order })) };
    });
  }, [commit]);

  const updateSettings = useCallback((settings: Partial<WebsiteSettings>) => {
    commit((current) => ({ ...current, settings: { ...current.settings, ...settings } }));
  }, [commit]);

  const login = useCallback(async (email: string, password: string) => {
    if (mode === "public") return false;
    if (!(await verifyAdminLogin(email, password))) return false;
    const session: AdminSession = { email: email.trim().toLowerCase(), name: "Aanya Mehta", loggedInAt: new Date().toISOString() };
    commit((current) => ({ ...current, adminSession: session }));
    return true;
  }, [commit, mode]);

  const logout = useCallback(() => {
    if (mode !== "public") commit((current) => ({ ...current, adminSession: null }));
  }, [commit, mode]);

  const markNotificationRead = useCallback((id: string) => {
    if (mode === "public") {
      commit((current) => {
        const demo = current as PublicDemoData;
        return {
          ...current,
          notifications: demo.notifications.map((notification) => notification.id === id ? { ...notification, read: true } : notification),
        };
      });
      return;
    }
    setNotifications(markNotificationReadPersisted(id));
    broadcast({ type: "notifications-updated" });
  }, [broadcast, commit, mode]);

  const markAllNotificationsRead = useCallback(() => {
    if (mode === "public") {
      commit((current) => {
        const demo = current as PublicDemoData;
        return { ...current, notifications: demo.notifications.map((notification) => ({ ...notification, read: true })) };
      });
      return;
    }
    setNotifications(markAllNotificationsReadPersisted());
    broadcast({ type: "notifications-updated" });
  }, [broadcast, commit, mode]);

  const setSoundEnabled = useCallback((enabled: boolean) => {
    if (mode === "public") {
      setSoundEnabledState(enabled);
      return;
    }
    setSoundEnabledState(enabled);
    try {
      writeSoundPreference(enabled);
    } catch {
      return;
    }
    broadcast({ type: "sound-preference-updated" });
  }, [broadcast, mode]);

  const cartLines = useMemo(() => getDetailedCart(data), [data]);
  const cartCount = useMemo(() => data.cart.reduce((sum, line) => sum + line.quantity, 0), [data.cart]);
  const customers = useMemo(() => deriveCustomers(data), [data]);
  const unreadNotificationCount = useMemo(() => notifications.filter((notification) => !notification.read).length, [notifications]);

  const value: StoreContextValue = {
    data, storageError, cartCount, cartLines, customers, notifications, unreadNotificationCount,
    soundEnabled, markNotificationRead, markAllNotificationsRead, setSoundEnabled,
    addToCart, updateCartQuantity, removeFromCart, clearCart, createOrder, createReservation, createEnquiry,
    updateOrderStatus, deleteOrder, updateReservationStatus, deleteReservation, updateEnquiryStatus,
    saveMenuItem, deleteMenuItem, saveCategory, deleteCategory, reorderCategory,
    saveGalleryItem, deleteGalleryItem, reorderGalleryItem, updateSettings, login, logout,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useStore must be used inside StoreProvider");
  return context;
}
