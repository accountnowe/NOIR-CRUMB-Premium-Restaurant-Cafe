import SectionHeading from "../components/SectionHeading";
import ReservationForm from "../components/ReservationForm";
import { useStore } from "../context/StoreContext";

export default function Reservations() {
  const { data } = useStore();
  return (
    <section id="reserve" className="section" aria-labelledby="res-title">
      <div className="container res-grid">
        <div className="res-intro">
          <SectionHeading index="06" label="Reservations" title={<>Your Table Is <em>Waiting.</em></>} />
          <p className="lead" id="res-title">Reserve the window seat for a slow lunch, the counter for a nightcap, or the long table for everyone you like. We hold every table for fifteen minutes past the hour.</p>
          <dl className="res-details">
            <div className="res-detail"><dt>Lunch</dt><dd>12:00 — 15:00 · Daily</dd></div>
            <div className="res-detail"><dt>Dinner</dt><dd>18:30 — 23:00 · Daily</dd></div>
            <div className="res-detail"><dt>Large parties</dt><dd>Eight or more, contact us directly</dd></div>
            <div className="res-detail"><dt>Cancellation</dt><dd>Free until four hours before</dd></div>
          </dl>
          <p className="body-copy">{data.settings.reservationContact}</p>
        </div>
        <div className="res-formwrap"><ReservationForm /></div>
      </div>
    </section>
  );
}
