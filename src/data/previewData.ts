import { GALLERY_ITEMS } from "./galleryData";
import { DEFAULT_CATEGORIES, MENU_ITEMS } from "./menuData";
import type { AppData, Enquiry, Order, OrderItem, OrderStatus, Reservation } from "../types";

const dateAt = (offset: number, hour = 19, minute = 15) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  date.setHours(hour, minute, 0, 0);
  return date;
};

const isoDate = (offset: number) => {
  const date = dateAt(offset);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

const previewOrder = (
  id: string,
  customer: Pick<Order, "name" | "email" | "phone">,
  selections: [string, number][],
  status: OrderStatus,
  offset: number,
  orderType: Order["orderType"] = "delivery",
): Order => {
  const items: OrderItem[] = selections.map(([menuItemId, quantity]) => {
    const item = MENU_ITEMS.find((menuItem) => menuItem.id === menuItemId)!;
    return { id: item.id, name: item.name, price: item.price, quantity, image: item.image };
  });
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = Math.round(subtotal * 0.05);
  const deliveryFee = orderType === "delivery" && subtotal < 2500 ? 79 : 0;
  return {
    id,
    ...customer,
    items,
    subtotal,
    tax,
    deliveryFee,
    total: subtotal + tax + deliveryFee,
    orderType,
    address: orderType === "delivery" ? "Sample address, Sea View Lane, Mumbai 400050" : "",
    instructions: "Preview-only order details.",
    paymentMethod: orderType === "delivery" ? "cod" : "counter",
    createdAt: dateAt(offset).toISOString(),
    status,
    isDemo: true,
  };
};

export function createPreviewData(): AppData {
  const orders = [
    previewOrder("NC-PREVIEW-2106", { name: "Mira Bhatia", email: "mira.preview@example.com", phone: "+91 90000 21006" }, [["choc-fondant", 2], ["vanilla-latte", 2]], "Pending", 0),
    previewOrder("NC-PREVIEW-2105", { name: "Rohan Kulkarni", email: "rohan.preview@example.com", phone: "+91 90000 21005" }, [["mushroom-risotto", 1], ["mint-cooler", 2]], "Confirmed", 0, "pickup"),
    previewOrder("NC-PREVIEW-2104", { name: "Sana Merchant", email: "sana.preview@example.com", phone: "+91 90000 21004" }, [["truffle-linguine", 2], ["floral-lemon-fizz", 2]], "Preparing", -1),
    previewOrder("NC-PREVIEW-2103", { name: "Aditya Iyer", email: "aditya.preview@example.com", phone: "+91 90000 21003" }, [["smoked-chicken-sandwich", 2], ["brown-butter-cappuccino", 2]], "Ready", -1, "pickup"),
    previewOrder("NC-PREVIEW-2102", { name: "Mira Bhatia", email: "mira.preview@example.com", phone: "+91 90000 21006" }, [["burrata-salad", 1], ["caramel-old-fashioned", 1]], "Completed", -2),
    previewOrder("NC-PREVIEW-2101", { name: "Naina Shah", email: "naina.preview@example.com", phone: "+91 90000 21001" }, [["truffle-linguine", 1], ["choc-fondant", 1], ["nocturne-cortado", 2]], "Completed", -3),
    previewOrder("NC-PREVIEW-2100", { name: "Rohan Kulkarni", email: "rohan.preview@example.com", phone: "+91 90000 21005" }, [["butter-croissant", 3], ["three-bean-flat-white", 3]], "Completed", -5, "pickup"),
    previewOrder("NC-PREVIEW-2099", { name: "Kabir Menon", email: "kabir.preview@example.com", phone: "+91 90000 20999" }, [["mint-cooler", 2]], "Cancelled", -4),
  ];

  const reservations: Reservation[] = [
    { id: "RSV-PREVIEW-3104", name: "Leah Fernandes", email: "leah.preview@example.com", phone: "+91 90000 31004", guests: 4, date: isoDate(0), time: "20:00", occasion: "Anniversary", specialRequests: "A quiet corner table, if available.", createdAt: dateAt(-1, 15, 20).toISOString(), status: "Pending", isDemo: true },
    { id: "RSV-PREVIEW-3103", name: "Vihaan Desai", email: "vihaan.preview@example.com", phone: "+91 90000 31003", guests: 2, date: isoDate(1), time: "19:30", occasion: "Date", specialRequests: "", createdAt: dateAt(-1, 11, 5).toISOString(), status: "Confirmed", isDemo: true },
    { id: "RSV-PREVIEW-3102", name: "Mira Bhatia", email: "mira.preview@example.com", phone: "+91 90000 21006", guests: 6, date: isoDate(2), time: "13:00", occasion: "Birthday", specialRequests: "One guest is vegetarian.", createdAt: dateAt(-2, 17, 30).toISOString(), status: "Confirmed", isDemo: true },
    { id: "RSV-PREVIEW-3101", name: "Naina Shah", email: "naina.preview@example.com", phone: "+91 90000 21001", guests: 2, date: isoDate(-1), time: "20:30", occasion: "", specialRequests: "", createdAt: dateAt(-4, 9, 10).toISOString(), status: "Completed", isDemo: true },
  ];

  const enquiries: Enquiry[] = [
    { id: "ENQ-PREVIEW-4102", name: "Nisha Patel", email: "nisha.preview@example.com", phone: "+91 90000 41002", message: "Could you accommodate a small private dinner for twelve guests next month?", createdAt: dateAt(-1, 16, 40).toISOString(), status: "New", isDemo: true },
    { id: "ENQ-PREVIEW-4101", name: "Arjun Iyer", email: "arjun.preview@example.com", phone: "+91 90000 41001", message: "Do you have vegetarian options for a guest avoiding dairy?", createdAt: dateAt(-3, 12, 10).toISOString(), status: "Read", isDemo: true },
  ];

  return {
    version: 1,
    categories: DEFAULT_CATEGORIES.map((category) => ({ ...category })),
    menuItems: MENU_ITEMS.map((item) => ({ ...item })),
    gallery: GALLERY_ITEMS.map((item) => ({ ...item })),
    orders,
    reservations,
    enquiries,
    settings: {
      restaurantName: "NOIR & CRUMB",
      address: "Preview Studio, Sample Lane, Bandra West, Mumbai 400050",
      phone: "+91 22 0000 0000",
      email: "preview@noirandcrumb.example",
      openingHours: "Monday — Thursday · 8:00 am — 11:00 pm\nFriday — Saturday · 8:00 am — 1:00 am\nSunday · 9:00 am — 10:00 pm",
      instagram: "https://example.com",
      facebook: "https://example.com",
      x: "https://example.com",
      youtube: "https://example.com",
      reservationContact: "This is fictional contact copy for the interactive preview.",
      announcement: "Interactive preview — all records and settings are fictional.",
    },
    cart: [],
    adminSession: null,
  };
}
