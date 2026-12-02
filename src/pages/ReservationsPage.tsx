import PageHero from "../components/PageHero";
import Reservations from "../sections/Reservations";

export default function ReservationsPage() {
  return <><PageHero index="04" label="Reservations" title={<>Your Table Is<br /><em>Waiting.</em></>} description="Choose your moment, your company and your favourite corner. We will take care of the rest." /><Reservations /></>;
}
