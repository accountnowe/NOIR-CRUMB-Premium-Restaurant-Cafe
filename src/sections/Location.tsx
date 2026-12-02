import { ArrowUpRight, Compass, Phone } from "lucide-react";
import { Link } from "react-router-dom";
import SectionHeading from "../components/SectionHeading";
import { useStore } from "../context/StoreContext";

function MapArt() {
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="400" height="300" fill="#30221c" />
      <g stroke="#c6a77b" fill="none" strokeWidth="1" opacity="0.55">
        <path d="M-20 90 C 90 70, 200 110, 420 70" /><path d="M-20 170 C 120 150, 260 200, 420 160" /><path d="M-20 240 C 100 230, 240 260, 420 230" />
        <path d="M80 -20 C 70 100, 110 220, 90 320" /><path d="M200 -20 C 190 90, 230 210, 210 320" /><path d="M310 -20 C 300 110, 340 230, 320 320" />
        <path d="M40 40 L 360 260" opacity="0.25" /><path d="M360 30 L 60 270" opacity="0.25" />
      </g>
      <g fill="#c6a77b" opacity="0.5"><rect x="118" y="112" width="26" height="18" transform="rotate(8 131 121)" /><rect x="238" y="196" width="34" height="20" transform="rotate(-6 255 206)" /><rect x="322" y="96" width="22" height="22" transform="rotate(14 333 107)" /><rect x="66" y="206" width="28" height="16" transform="rotate(-10 80 214)" /></g>
    </svg>
  );
}

export default function Location() {
  const { data } = useStore();
  const { settings } = data;
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.address)}`;
  return (
    <section id="find-us" className="location on-dark" aria-labelledby="loc-title">
      <div className="container location-grid">
        <div className="location-info">
          <SectionHeading index="07" label="Find Us" title={<>In the Heart of <em>Bandra West.</em></>} onDark />
          <p className="lead" id="loc-title" style={{ color: "var(--cream-soft)" }}>Two minutes from the sea, behind the old lantern shop on Waterfield Road. Look for the brass &ldquo;N&amp;C&rdquo; on the door — the good tables are the ones you book.</p>
          <div className="contact-links">
            <a className="u-link" href={`tel:${settings.phone.replace(/[^+\d]/g, "")}`}><Phone size={14} strokeWidth={1.75} aria-hidden="true" />{settings.phone}</a>
            <a className="u-link" href={`mailto:${settings.email}`}>{settings.email}</a>
            <span className="body-copy">{settings.address}</span>
          </div>
          <dl className="hours">{settings.openingHours.split("\n").filter(Boolean).map((line) => {
            const [hours, ...time] = line.split("·").map((part) => part.trim());
            return <div className="hours-row" key={line}><b>{hours}</b><span>{time.join(" · ")}</span></div>;
          })}</dl>
          <div className="location-actions">
            <Link to="/reservations" className="btn btn--cream">Reserve a Table<ArrowUpRight size={15} strokeWidth={1.75} className="btn-arrow" aria-hidden="true" /></Link>
            <a className="btn btn--ghost-inv" href={mapUrl} target="_blank" rel="noopener noreferrer">Get Directions<ArrowUpRight size={15} strokeWidth={1.75} aria-hidden="true" /></a>
          </div>
        </div>
        <div className="location-map">
          <div className="map" role="img" aria-label={`Stylised map of ${settings.address}`}>
            <MapArt /><span className="map-pulse" aria-hidden="true" /><span className="map-pin" aria-hidden="true" />
            <div className="map-label"><span className="label label--dark"><span className="diamond" />{settings.restaurantName}</span><b>{settings.address.split(",")[0]}</b></div>
            <span className="map-compass" aria-hidden="true"><Compass size={22} strokeWidth={1.25} /></span>
          </div>
        </div>
      </div>
    </section>
  );
}
