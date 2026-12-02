import { useRef } from "react";
import { ArrowUpRight, Camera, Mail, MapPin, MessageCircle, Phone, Play, ThumbsUp } from "lucide-react";
import { Link } from "react-router-dom";
import { gsap, useGSAP, ScrollTrigger, prefersReducedMotion, EASE } from "../animations/gsapConfig";
import Location from "../sections/Location";
import ContactForm from "../components/ContactForm";
import SmartImage from "../components/SmartImage";
import { useStore } from "../context/StoreContext";
import locationImage from "../assets/img/location.jpg";

export default function ContactPage() {
  const hero = useRef<HTMLElement>(null);
  const { data } = useStore();
  const { settings } = data;
  const socials = [
    { label: "Instagram", href: settings.instagram, Icon: Camera },
    { label: "Facebook", href: settings.facebook, Icon: ThumbsUp },
    { label: "X", href: settings.x, Icon: MessageCircle },
    { label: "YouTube", href: settings.youtube, Icon: Play },
  ].filter((social) => social.href.trim());

  useGSAP(
    () => {
      if (prefersReducedMotion() || !hero.current) return;
      const imageFrame = hero.current.querySelector<HTMLElement>(".contact-hero-image-frame");
      const image = hero.current.querySelector<HTMLElement>(".contact-hero-image-frame img");
      const titleLines = hero.current.querySelectorAll<HTMLElement>(".contact-hero-title > span");
      const details = hero.current.querySelectorAll<HTMLElement>(".contact-hero-label, .contact-hero-desc, .contact-hero-details, .contact-hero-actions");
      gsap.fromTo(imageFrame, { clipPath: "inset(0 0 0 100%)" }, { clipPath: "inset(0 0 0 0%)", duration: 1.2, ease: EASE.inOut, delay: 0.08 });
      gsap.fromTo(image, { scale: 1.1 }, { scale: 1, duration: 1.55, ease: EASE.out, delay: 0.08 });
      gsap.fromTo(titleLines, { yPercent: 115 }, { yPercent: 0, duration: 1.05, ease: EASE.expo, stagger: 0.1, delay: 0.16 });
      gsap.fromTo(details, { y: 22, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.85, ease: EASE.out, stagger: 0.07, delay: 0.4 });
      gsap.to(image, { yPercent: 6, ease: "none", scrollTrigger: { trigger: hero.current, start: "top top", end: "bottom top", scrub: true } });
      window.setTimeout(() => ScrollTrigger.refresh(), 80);
    },
    { scope: hero, dependencies: [] },
  );

  return (
    <>
      <section ref={hero} className="contact-hero" aria-labelledby="contact-hero-title">
        <div className="contact-hero-grain" aria-hidden="true" />
        <div className="container contact-hero-inner">
          <div className="contact-hero-copy">
            <p className="label label--dark contact-hero-label"><span className="diamond" aria-hidden="true" />Contact · Bandra West</p>
            <h1 id="contact-hero-title" className="contact-hero-title"><span>Find Your Way</span><span><em>to Us.</em></span></h1>
            <p className="contact-hero-desc">Some moments deserve a place of their own. We'd love to welcome you to Noir &amp; Crumb.</p>
            <div className="contact-hero-details">
              <div><span>Visit</span><address>{settings.address}</address></div>
              <div><span>Opening hours</span><p className="preserve-lines">{settings.openingHours}</p></div>
              <div><span>Reservations</span><a href={`tel:${settings.phone.replace(/[^+\d]/g, "")}`}>{settings.phone}</a><a href={`mailto:${settings.email}`}>{settings.email}</a></div>
              <div><span>Find us</span><p>Bandra West, Mumbai</p></div>
            </div>
            <div className="contact-hero-actions"><Link to="/reservations" className="btn btn--cream">Reserve a Table<ArrowUpRight size={15} strokeWidth={1.75} aria-hidden="true" /></Link></div>
          </div>
          <div className="contact-hero-visual">
            <div className="contact-hero-image-frame"><SmartImage src={locationImage} alt="Warmly lit Noir and Crumb dining room with timber tables and brass details" eager /></div>
            <div className="contact-hero-location-card"><MapPin size={18} strokeWidth={1.4} aria-hidden="true" /><div><span>You're welcome here</span><strong>Bandra West, Mumbai</strong></div></div>
            <span className="contact-hero-coordinate" aria-hidden="true">Bandra West · Mumbai</span>
          </div>
        </div>
      </section>
      <section className="section contact-page"><div className="container contact-page-grid">
        <div><p className="label"><span className="diamond" />Visit</p><h2 className="h-display">The address</h2><p className="lead">{settings.address}</p></div>
        <div><p className="label"><span className="diamond" />Speak to us</p><h2 className="h-display">We are listening</h2><a className="contact-detail" href={`tel:${settings.phone.replace(/[^+\d]/g, "")}`}><Phone size={17} />{settings.phone}</a><a className="contact-detail" href={`mailto:${settings.email}`}><Mail size={17} />{settings.email}</a><p className="body-copy">{settings.reservationContact}</p></div>
        <div><p className="label"><span className="diamond" />Follow along</p><h2 className="h-display">The daily ritual</h2><div className="contact-socials">{socials.map(({ label, href, Icon }) => <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={`${label} (opens in a new tab)`}><Icon size={18} strokeWidth={1.5} />{label}<ArrowUpRight size={13} /></a>)}</div></div>
      </div></section>
      <section className="section contact-enquiry-section"><div className="container contact-enquiry-grid">
        <div className="contact-enquiry-intro"><p className="label"><span className="diamond" />Write to us</p><h2 className="h-display">Start a<br /><em>conversation.</em></h2><p className="lead">Planning something personal, or simply have a question? Leave a note in our interactive demonstration.</p><p className="body-copy">Your submission will appear in the Enquiries section of the Admin Experience preview, alongside your reference ID and submission time.</p></div>
        <ContactForm />
      </div></section>
      <Location />
    </>
  );
}
