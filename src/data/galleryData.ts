import g01 from "../assets/img/g-01.jpg";
import g02 from "../assets/img/g-02.jpg";
import g03 from "../assets/img/g-03.jpg";
import g04 from "../assets/img/g-04.jpg";
import g05 from "../assets/img/g-05.jpg";
import g06 from "../assets/img/g-06.jpg";
import g07 from "../assets/img/g-07.jpg";
import g08 from "../assets/img/g-08.jpg";
import g09 from "../assets/img/g-09.jpg";
import type { GalleryItem } from "../types";

export type { GalleryItem } from "../types";

export const GALLERY_ITEMS: GalleryItem[] = [
  { id: "gallery-01", src: g01, alt: "Seared fish course plated with greens and salsa, served beside wine glasses", caption: "The Tasting Plate", tag: "Food", order: 0 },
  { id: "gallery-02", src: g02, alt: "Steamed milk pouring into a ceramic cup of latte art", caption: "Morning Ritual", tag: "Coffee", order: 1 },
  { id: "gallery-03", src: g03, alt: "A round wooden tray of espresso and flat whites photographed from above", caption: "Cups of the House", tag: "Coffee", order: 2 },
  { id: "gallery-04", src: g04, alt: "Wooden crates of fresh bread loaves and baguettes at the bakery counter", caption: "The Bread Counter", tag: "Food", order: 3 },
  { id: "gallery-05", src: g05, alt: "Aperitif glass filled with a citrus spritz and a slice of orange", caption: "The Golden Hour Pour", tag: "Drinks", order: 4 },
  { id: "gallery-06", src: g06, alt: "Three cups of latte art held together in a toast over a wooden table", caption: "Three of a Kind", tag: "Atmosphere", order: 5 },
  { id: "gallery-07", src: g07, alt: "Small jars of panna cotta topped with strawberries on linen", caption: "Strawberry Cream, Fresh", tag: "Desserts", order: 6 },
  { id: "gallery-08", src: g08, alt: "Pour-over brew bar with kettles and glass carafes in low light", caption: "The Brew Bar", tag: "Kitchen", order: 7 },
  { id: "gallery-09", src: g09, alt: "Long bar lined with warm pendant lamps and shelves of bottles at night", caption: "Last Orders", tag: "Interiors", order: 8 },
];
