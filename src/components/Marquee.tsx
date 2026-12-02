const ITEMS = [
  "Artisan Bakery",
  "Small Plates",
  "Single-Origin Coffee",
  "Signature Desserts",
  "Late-Night Bar",
  "The Long Table",
];

/** Quiet editorial marquee dividing the hero from the story sections. */
export default function Marquee() {
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">
        {[0, 1].map((set) => (
          <div className="marquee-item" key={set}>
            {ITEMS.map((item) => (
              <span key={item} style={{ display: "inline-flex", alignItems: "center", gap: 56 }}>
                {item}
                <span className="diamond" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
