import { ArrowUp, Camera, MessageCircle, Play, ThumbsUp } from "lucide-react";
import { Link } from "react-router-dom";
import { scrollToTarget } from "../hooks/useLenis";
import { useStore } from "../context/StoreContext";

const NAV = [
  { to: "/story", label: "Our Story" },
  { to: "/menu", label: "The Menu" },
  { to: "/#experience", label: "Experience" },
  { to: "/gallery", label: "Gallery" },
  { to: "/reservations", label: "Reservations" },
  { to: "/contact", label: "Contact" },
];

export default function Footer() {
  const { data } = useStore();
  const { settings } = data;
  const socials = [
    { label: "Instagram", href: settings.instagram, Icon: Camera },
    { label: "Facebook", href: settings.facebook, Icon: ThumbsUp },
    { label: "X", href: settings.x, Icon: MessageCircle },
    { label: "YouTube", href: settings.youtube, Icon: Play },
  ].filter((social) => social.href.trim());

  return (
    <footer className="footer on-dark" aria-label="Footer">
      <div className="container">
        <div className="foot-grid">
          <div className="foot-brand">
            <Link to="/" className="nav-brand">{settings.restaurantName}</Link>
            <p>A contemporary restaurant, artisan café and pâtisserie under one roof — open from the first pour of the morning to the last course of the night.</p>
            <div className="foot-social">
              {socials.map(({ label, href, Icon }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={`${settings.restaurantName} on ${label} (opens in a new tab)`}><Icon /></a>
              ))}
            </div>
          </div>
          <nav className="foot-col" aria-label="Footer navigation">
            <h5>Explore</h5>
            <ul>{NAV.map((link) => <li key={link.to}><Link className="u-link" to={link.to}>{link.label}</Link></li>)}</ul>
          </nav>
          <div className="foot-col"><h5>Hours</h5><p className="preserve-lines">{settings.openingHours}</p></div>
          <div className="foot-col">
            <h5>Contact</h5>
            <ul>
              <li>{settings.address}</li>
              <li><a className="u-link" href={`tel:${settings.phone.replace(/[^+\d]/g, "")}`}>{settings.phone}</a></li>
              <li><a className="u-link" href={`mailto:${settings.email}`}>{settings.email}</a></li>
            </ul>
          </div>
        </div>
        <p className="foot-mark" aria-hidden="true">{settings.restaurantName}</p>
        <div className="foot-bottom">
          <span>© 2026 {settings.restaurantName}. All rights reserved.</span>
          <span>A fictional brand — crafted for demonstration.</span>
          <button type="button" className="to-top" onClick={() => scrollToTarget(0)}>Back to top<ArrowUp size={14} strokeWidth={1.75} aria-hidden="true" /></button>
        </div>
      </div>
    </footer>
  );
}
