import menu01 from "../assets/img/menu-01.jpg";
import menu02 from "../assets/img/menu-02.jpg";
import menu03 from "../assets/img/menu-03.jpg";
import menu04 from "../assets/img/menu-04.jpg";
import menu05 from "../assets/img/menu-05.jpg";
import menu06 from "../assets/img/menu-06.jpg";
import menu07 from "../assets/img/menu-07.jpg";
import menu08 from "../assets/img/menu-08.jpg";
import menu09 from "../assets/img/menu-09.jpg";
import menu10 from "../assets/img/menu-10.jpg";
import menu11 from "../assets/img/menu-11.jpg";
import menu12 from "../assets/img/menu-12.jpg";
import menu13 from "../assets/img/menu-13.jpg";
import menu14 from "../assets/img/menu-14.jpg";
import menu15 from "../assets/img/menu-15.jpg";
import menu16 from "../assets/img/menu-16.jpg";
import menu17 from "../assets/img/menu-17.jpg";
import menu18 from "../assets/img/menu-18.jpg";
import menu19 from "../assets/img/menu-19.jpg";
import menu20 from "../assets/img/menu-20.jpg";
import type { MenuCategory, MenuItem } from "../types";

export type { MenuItem } from "../types";

export const DEFAULT_CATEGORIES: MenuCategory[] = [
  { id: "starters", name: "Starters", order: 0 },
  { id: "mains", name: "Main Course", order: 1 },
  { id: "pasta", name: "Pasta", order: 2 },
  { id: "desserts", name: "Desserts", order: 3 },
  { id: "coffee", name: "Artisan Coffee", order: 4 },
  { id: "beverages", name: "Beverages", order: 5 },
  { id: "signature", name: "Signature Drinks", order: 6 },
];

export const CATEGORIES: { id: string; label: string }[] = [
  { id: "all", label: "All" },
  ...DEFAULT_CATEGORIES.map((category) => ({ id: category.id, label: category.name })),
];

export const CATEGORY_LABEL: Record<string, string> = Object.fromEntries(
  DEFAULT_CATEGORIES.map((category) => [category.id, category.name]),
);

export const MENU_ITEMS: MenuItem[] = [
  {
    id: "burrata-salad", name: "Burrata Garden Salad", category: "starters",
    desc: "Torn burrata over butterhead lettuce, shaved parmesan, toasted croutons and dijon vinaigrette.",
    price: 540, veg: true, image: menu04, available: true, featured: true, createdAt: "2026-01-01T09:00:00.000Z",
    note: "Greens cut from the terrace garden the same morning.", pairing: "Floral Lemon Fizz",
  },
  {
    id: "smoked-chicken-sandwich", name: "Smoked Chicken Sandwich", category: "starters",
    desc: "Sourdough ciabatta stacked with hickory-smoked chicken, roasted peppers, garlic aioli and rocket.",
    price: 520, veg: false, image: menu03, available: true, featured: false, createdAt: "2026-01-01T09:00:00.000Z",
    note: "Served with thick-cut rosemary potatoes and house pickles.", pairing: "Vanilla Bean Latte",
  },
  {
    id: "butter-croissant", name: "Classic Butter Croissant", category: "starters",
    desc: "Twenty-seven layers, three days, one perfect fold — shattering outside, honeycomb within.",
    price: 280, veg: true, image: menu09, available: true, featured: false, createdAt: "2026-01-01T09:00:00.000Z",
    note: "Baked at 5am; when they're gone, they're gone.", pairing: "Brown Butter Cappuccino",
  },
  {
    id: "brioche-basket", name: "Golden Brioche Basket", category: "starters",
    desc: "Warm brioche rolls with cultured butter, flaked sea salt and the house berry jam.",
    price: 420, veg: true, image: menu10, available: true, featured: false, createdAt: "2026-01-01T09:00:00.000Z",
    note: "Made for sharing — or honestly, for not.", pairing: "Vanilla Bean Latte",
  },
  {
    id: "mushroom-risotto", name: "Wild Mushroom Risotto", category: "mains",
    desc: "Carnaroli rice stirred low and slow with porcini, roasted chestnut mushrooms and aged parmesan.",
    price: 690, veg: true, image: menu02, available: true, featured: true, createdAt: "2026-01-01T09:00:00.000Z",
    note: "Finished tableside with brown butter and a whisper of thyme.", pairing: "Garden Mint Cooler",
  },
  {
    id: "sourdough-loaf", name: "Country Sourdough Loaf", category: "mains",
    desc: "A forty-eight-hour ferment, stone-milled flour and a crackling, deeply caramelised crust.",
    price: 490, veg: true, image: menu11, available: true, featured: false, createdAt: "2026-01-01T09:00:00.000Z",
    note: "Take one home; it toasts beautifully the next morning.", pairing: "Nocturne Cortado",
  },
  {
    id: "morning-buns", name: "Cinnamon Morning Buns", category: "mains",
    desc: "Cardamom sugar, orange zest and slow-caramelised swirls pulled from the oven at dawn.",
    price: 310, veg: true, image: menu12, available: true, featured: false, createdAt: "2026-01-01T09:00:00.000Z",
    note: "A weekend-only bake — queue early.", pairing: "Three-Origin Flat White",
  },
  {
    id: "truffle-linguine", name: "Truffle Cream Linguine", category: "pasta",
    desc: "Hand-rolled linguine folded through black-truffle cream, cured egg yolk and charred chives.",
    price: 780, veg: false, image: menu01, available: true, featured: true, createdAt: "2026-01-01T09:00:00.000Z",
    note: "House pasta rolled every morning at six; finished with cold-pressed white truffle oil.", pairing: "Caramel Smoke Old Fashioned",
  },
  {
    id: "meringue-tart", name: "Lemon Meringue Tart", category: "desserts",
    desc: "Blistered Italian meringue over sharp citrus curd and brown-butter pastry.",
    price: 430, veg: true, image: menu13, available: true, featured: true, createdAt: "2026-01-01T09:00:00.000Z",
    note: "Torched to order, always served barely warm.", pairing: "Floral Lemon Fizz",
  },
  {
    id: "choc-fondant", name: "Dark Chocolate Fondant", category: "desserts",
    desc: "A seventy-percent dark core, salted caramel ripple and cocoa-nib crumble.",
    price: 480, veg: true, image: menu14, available: true, featured: true, createdAt: "2026-01-01T09:00:00.000Z",
    note: "Sixteen minutes from order to table — worth every one.", pairing: "Nocturne Cortado",
  },
  {
    id: "blueberry-cheesecake", name: "Blueberry Cheesecake", category: "desserts",
    desc: "Slow-baked vanilla cheesecake, wild blueberry compote and toasted almond crumb.",
    price: 450, veg: true, image: menu15, available: true, featured: false, createdAt: "2026-01-01T09:00:00.000Z",
    note: "Set overnight, so order it today for tomorrow's visit.", pairing: "Garden Mint Cooler",
  },
  {
    id: "raspberry-cloud-slice", name: "Rose Raspberry Cloud Slice", category: "desserts",
    desc: "Rose-scented sponge, raspberry gel and whipped mascarpone clouds under fresh berries.",
    price: 440, veg: true, image: menu16, available: true, featured: false, createdAt: "2026-01-01T09:00:00.000Z",
    note: "The pastry team's current obsession — limited each day.", pairing: "Smoked Berry Crush",
  },
  {
    id: "vanilla-latte", name: "Vanilla Bean Latte", category: "coffee",
    desc: "Madagascar vanilla steeped into whole milk, poured over a double ristretto of Monsoon Malabar.",
    price: 340, veg: true, image: menu05, available: true, featured: false, createdAt: "2026-01-01T09:00:00.000Z",
    note: "Single-origin Karnataka beans, roasted in-house every Monday.", pairing: "Classic Butter Croissant",
  },
  {
    id: "brown-butter-cappuccino", name: "Brown Butter Cappuccino", category: "coffee",
    desc: "Nutty brown-butter syrup under velvet microfoam, dusted with a whisper of Himalayan salt.",
    price: 360, veg: true, image: menu06, available: true, featured: false, createdAt: "2026-01-01T09:00:00.000Z",
    note: "Our most-ordered cup since the day we opened.", pairing: "Cinnamon Morning Buns",
  },
  {
    id: "nocturne-cortado", name: "Nocturne Cortado", category: "coffee",
    desc: "A short, intense pour cut with steamed cream and finished with cacao-nib dust.",
    price: 320, veg: true, image: menu07, available: true, featured: false, createdAt: "2026-01-01T09:00:00.000Z",
    note: "Best taken slow, in one of the window seats after four.", pairing: "Dark Chocolate Fondant",
  },
  {
    id: "three-bean-flat-white", name: "Three-Origin Flat White", category: "coffee",
    desc: "Ethiopian florals, Chikmagalur body and Sumatran depth — three origins in one silky cup.",
    price: 350, veg: true, image: menu08, available: true, featured: true, createdAt: "2026-01-01T09:00:00.000Z",
    note: "The house blend; dialed in fresh on the brew bar daily.", pairing: "Country Sourdough Loaf",
  },
  {
    id: "mint-cooler", name: "Garden Mint Cooler", category: "beverages",
    desc: "Cold-pressed cucumber, garden mint, elderflower and sparkling water over crushed ice.",
    price: 380, veg: true, image: menu19, available: true, featured: false, createdAt: "2026-01-01T09:00:00.000Z",
    note: "The long afternoon regular, especially on the terrace.", pairing: "Burrata Garden Salad",
  },
  {
    id: "floral-lemon-fizz", name: "Floral Lemon Fizz", category: "beverages",
    desc: "Lavender lemonade, tonic and edible flowers picked from the terrace garden.",
    price: 360, veg: true, image: menu20, available: true, featured: false, createdAt: "2026-01-01T09:00:00.000Z",
    note: "Pretty, sharp and dangerously easy to finish.", pairing: "Golden Brioche Basket",
  },
  {
    id: "smoked-berry-crush", name: "Smoked Berry Crush", category: "signature",
    desc: "Crushed blackberry, smoked demerara, lemon and soda over one hand-cut clear cube.",
    price: 420, veg: true, image: menu17, available: true, featured: true, createdAt: "2026-01-01T09:00:00.000Z",
    note: "Applewood-smoked syrup made in small batches each week.", pairing: "Lemon Meringue Tart",
  },
  {
    id: "caramel-old-fashioned", name: "Caramel Smoke Old Fashioned", category: "signature",
    desc: "Jaggery-caramel, orange oils, aromatic bitters and a curl of applewood smoke, alcohol-free.",
    price: 450, veg: true, image: menu18, available: true, featured: true, createdAt: "2026-01-01T09:00:00.000Z",
    note: "Served under a glass cloche — lift it for the reveal.", pairing: "Dark Chocolate Fondant",
  },
];

export const formatPrice = (n: number): string => `₹${n.toLocaleString("en-IN")}`;
