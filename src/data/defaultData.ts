import type { AppData, Enquiry, Order, OrderItem, Reservation } from "../types";
import { DEFAULT_CATEGORIES, MENU_ITEMS } from "./menuData";
import { GALLERY_ITEMS } from "./galleryData";

const day = (offset: number, hour = 12, minute = 0) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  date.setHours(hour, minute, 0, 0);
  return date;
};

const isoDate = (offset: number) => {
  const date = day(offset);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const dayOfMonth = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${dayOfMonth}`;
};

const makeDemoOrder = (
  id: string,
  customer: Pick<Order, "name" | "email" | "phone">,
  selections: [string, number][],
  status: Order["status"],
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
    address: orderType === "delivery" ? "22 Sea Breeze Apartments, Bandra West, Mumbai 400050" : "",
    instructions: offset % 2 === 0 ? "Please ring the bell on arrival." : "",
    paymentMethod: orderType === "delivery" ? "cod" : "counter",
    createdAt: day(offset, 19, 15).toISOString(),
    status,
    isDemo: true,
  };
};

export function createDefaultData(): AppData {
  const orders: Order[] = [
    makeDemoOrder("NC-DEMO-1006", { name: "Rhea Kapoor", email: "rhea.kapoor@example.com", phone: "+91 98200 61006" }, [["choc-fondant", 2], ["vanilla-latte", 2]], "Pending", 0),
    makeDemoOrder("NC-DEMO-1005", { name: "Kabir Shah", email: "kabir.shah@example.com", phone: "+91 98200 61005" }, [["mushroom-risotto", 1], ["mint-cooler", 2]], "Confirmed", 0, "pickup"),
    makeDemoOrder("NC-DEMO-1004", { name: "Meera Nair", email: "meera.nair@example.com", phone: "+91 98200 61004" }, [["truffle-linguine", 2], ["floral-lemon-fizz", 2]], "Preparing", -1),
    makeDemoOrder("NC-DEMO-1003", { name: "Arjun Rao", email: "arjun.rao@example.com", phone: "+91 98200 61003" }, [["smoked-chicken-sandwich", 2], ["brown-butter-cappuccino", 2]], "Ready", -1, "pickup"),
    makeDemoOrder("NC-DEMO-1002", { name: "Rhea Kapoor", email: "rhea.kapoor@example.com", phone: "+91 98200 61006" }, [["burrata-salad", 1], ["caramel-old-fashioned", 1]], "Completed", -2),
    makeDemoOrder("NC-DEMO-1001", { name: "Ishita Sen", email: "ishita.sen@example.com", phone: "+91 98200 61001" }, [["truffle-linguine", 1], ["choc-fondant", 1], ["nocturne-cortado", 2]], "Completed", -3),
    makeDemoOrder("NC-DEMO-1000", { name: "Kabir Shah", email: "kabir.shah@example.com", phone: "+91 98200 61005" }, [["butter-croissant", 3], ["three-bean-flat-white", 3]], "Completed", -5, "pickup"),
    makeDemoOrder("NC-DEMO-0999", { name: "Neil D'Souza", email: "neil.dsouza@example.com", phone: "+91 98200 60999" }, [["mint-cooler", 2]], "Cancelled", -4),
  ];

  const reservations: Reservation[] = [
    { id: "RSV-DEMO-1004", name: "Tara Malhotra", email: "tara.malhotra@example.com", phone: "+91 98300 71004", guests: 4, date: isoDate(0), time: "20:00", occasion: "Anniversary", specialRequests: "A quiet corner table if possible.", createdAt: day(-1, 15, 20).toISOString(), status: "Pending", isDemo: true },
    { id: "RSV-DEMO-1003", name: "Dev Agarwal", email: "dev.agarwal@example.com", phone: "+91 98300 71003", guests: 2, date: isoDate(1), time: "19:30", occasion: "Date", specialRequests: "", createdAt: day(-1, 11, 5).toISOString(), status: "Confirmed", isDemo: true },
    { id: "RSV-DEMO-1002", name: "Rhea Kapoor", email: "rhea.kapoor@example.com", phone: "+91 98200 61006", guests: 6, date: isoDate(2), time: "13:00", occasion: "Birthday", specialRequests: "One guest is vegetarian.", createdAt: day(-2, 17, 30).toISOString(), status: "Confirmed", isDemo: true },
    { id: "RSV-DEMO-1001", name: "Ishita Sen", email: "ishita.sen@example.com", phone: "+91 98200 61001", guests: 2, date: isoDate(-1), time: "20:30", occasion: "", specialRequests: "", createdAt: day(-4, 9, 10).toISOString(), status: "Completed", isDemo: true },
  ];

  const enquiries: Enquiry[] = [
    { id: "ENQ-DEMO-2002", name: "Nisha Patel", email: "nisha.patel@example.com", phone: "+91 98400 22002", message: "Could you accommodate a small private dinner for twelve guests next month?", createdAt: day(-1, 16, 40).toISOString(), status: "New", isDemo: true },
    { id: "ENQ-DEMO-2001", name: "Arjun Rao", email: "arjun.rao@example.com", phone: "+91 98200 61003", message: "Do you have vegetarian options for a guest avoiding dairy?", createdAt: day(-3, 12, 10).toISOString(), status: "Read", isDemo: true },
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
      address: "14 Lantern Row, Waterfield Road, Bandra West, Mumbai 400050",
      phone: "+91 22 6000 1900",
      email: "reservations@noirandcrumb.in",
      openingHours: "Monday — Thursday · 8:00 am — 11:00 pm\nFriday — Saturday · 8:00 am — 1:00 am\nSunday · 9:00 am — 10:00 pm",
      instagram: "https://instagram.com",
      facebook: "https://facebook.com",
      x: "https://x.com",
      youtube: "https://youtube.com",
      reservationContact: "For large parties or private dining, write to reservations@noirandcrumb.in.",
      announcement: "",
    },
    cart: [],
    adminSession: null,
  };
}
