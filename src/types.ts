export interface MenuCategory {
  id: string;
  name: string;
  order: number;
}

export interface MenuItem {
  id: string;
  name: string;
  category: string;
  desc: string;
  price: number;
  veg: boolean;
  image: string;
  note: string;
  pairing?: string;
  available: boolean;
  featured: boolean;
  createdAt: string;
}

export interface GalleryItem {
  id: string;
  src: string;
  alt: string;
  caption: string;
  tag: string;
  order: number;
}

export interface CartItem {
  menuItemId: string;
  quantity: number;
}

export interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

export const ORDER_STATUSES = ["Pending", "Confirmed", "Preparing", "Ready", "Completed", "Cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const RESERVATION_STATUSES = ["Pending", "Confirmed", "Completed", "Cancelled"] as const;
export type ReservationStatus = (typeof RESERVATION_STATUSES)[number];

export type OrderType = "delivery" | "pickup";
export type PaymentMethod = "cod" | "counter";

export interface CustomerDetails {
  name: string;
  email: string;
  phone: string;
}

export interface Order extends CustomerDetails {
  id: string;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  deliveryFee: number;
  total: number;
  orderType: OrderType;
  address: string;
  instructions: string;
  paymentMethod: PaymentMethod;
  createdAt: string;
  status: OrderStatus;
  isDemo: boolean;
}

export interface Reservation extends CustomerDetails {
  id: string;
  guests: number;
  date: string;
  time: string;
  occasion: string;
  specialRequests: string;
  createdAt: string;
  status: ReservationStatus;
  isDemo: boolean;
}

export const ENQUIRY_STATUSES = ["New", "Read", "Resolved"] as const;
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export interface Enquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  createdAt: string;
  status: EnquiryStatus;
  isDemo: boolean;
}

export interface WebsiteSettings {
  restaurantName: string;
  address: string;
  phone: string;
  email: string;
  openingHours: string;
  instagram: string;
  facebook: string;
  x: string;
  youtube: string;
  reservationContact: string;
  announcement: string;
}

export interface AdminSession {
  email: string;
  name: string;
  loggedInAt: string;
}

export interface AppData {
  version: 1;
  categories: MenuCategory[];
  menuItems: MenuItem[];
  gallery: GalleryItem[];
  orders: Order[];
  reservations: Reservation[];
  enquiries: Enquiry[];
  settings: WebsiteSettings;
  cart: CartItem[];
  adminSession: AdminSession | null;
}

export interface PublicDemoData extends AppData {
  notifications: ActivityNotification[];
}

export interface Customer {
  key: string;
  name: string;
  email: string;
  phone: string;
  orderCount: number;
  totalSpent: number;
  lastOrderAt: string | null;
  orders: Order[];
  reservations: Reservation[];
}

export type ActivityKind = "order" | "reservation" | "enquiry";

export interface ActivityNotification {
  id: string;
  kind: ActivityKind;
  recordId: string;
  customerName: string;
  createdAt: string;
  read: boolean;
  total?: number;
  itemCount?: number;
}

export interface NewOrderInput extends CustomerDetails {
  orderType: OrderType;
  address: string;
  instructions: string;
  paymentMethod: PaymentMethod;
}

export interface NewReservationInput extends CustomerDetails {
  guests: number;
  date: string;
  time: string;
  occasion: string;
  specialRequests: string;
}

export interface NewEnquiryInput extends CustomerDetails {
  message: string;
}
