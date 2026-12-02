import { Link } from "react-router-dom";
import SectionHeading from "../components/SectionHeading";
import GalleryGrid from "../components/GalleryGrid";

export default function VisualJournal() {
  return (
    <section id="gallery" className="section" aria-labelledby="journal-title">
      <div className="container">
        <div className="journal-head">
          <SectionHeading index="05" label="Gallery" title={<>Our Visual <em>Journal.</em></>} className="sh" />
          <p className="lead jh-lead" id="journal-title">Fragments from the counter, the oven and the dining room — photographed the way the day actually looked.</p>
        </div>
        <GalleryGrid limit={6} />
        <div className="section-link-row"><Link className="text-link" to="/gallery">View the complete gallery <span aria-hidden="true">↗</span></Link></div>
      </div>
    </section>
  );
}
