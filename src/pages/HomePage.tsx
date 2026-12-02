import Hero from "../sections/Hero";
import Marquee from "../components/Marquee";
import Discover from "../sections/Discover";
import Philosophy from "../sections/Philosophy";
import SignatureMenu from "../sections/SignatureMenu";
import Experience from "../sections/Experience";
import VisualJournal from "../sections/VisualJournal";
import Reservations from "../sections/Reservations";
import Location from "../sections/Location";

export default function HomePage() {
  return (
    <>
      <Hero /><Marquee /><Discover /><Philosophy /><SignatureMenu /><Experience /><VisualJournal /><Reservations /><Location />
    </>
  );
}
