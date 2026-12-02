import { ArrowUpRight, Leaf } from "lucide-react";
import { formatPrice, type MenuItem } from "../data/menuData";
import SmartImage from "./SmartImage";

interface MenuCardProps {
  item: MenuItem;
  index: string;
  onOpen: (item: MenuItem) => void;
}

/** Editorial menu card — the whole card is the open affordance. */
export default function MenuCard({ item, index, onOpen }: MenuCardProps) {
  const open = () => onOpen(item);
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      open();
    }
  };

  return (
    <article
      className="mcard"
      role="button"
      tabIndex={0}
      data-cursor="Explore"
      onClick={open}
      onKeyDown={onKey}
      aria-label={`${item.name} — ₹${item.price}. View details`}
    >
      <div className="mcard-media">
        <SmartImage src={item.image} alt={item.name} />
        <span className="mcard-hint" aria-hidden="true">
          View Details
          <ArrowUpRight size={13} strokeWidth={2} />
        </span>
      </div>
      <div className="mcard-meta">
        <span className="mcard-idx">{index}</span>
        <span className="mcard-price">{formatPrice(item.price)}</span>
      </div>
      <h3 className="mcard-name">
        {item.name}
        {item.veg && (
          <span className="mcard-veg" title="Vegetarian" aria-label="Vegetarian">
            <Leaf size={15} strokeWidth={1.75} aria-hidden="true" />
          </span>
        )}
      </h3>
      <p className="mcard-desc">{item.desc}</p>
    </article>
  );
}
