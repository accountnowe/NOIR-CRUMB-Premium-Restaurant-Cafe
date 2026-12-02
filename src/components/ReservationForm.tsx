import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarCheck, Check, Minus, Plus, RotateCcw } from "lucide-react";
import { useStore } from "../context/StoreContext";
import { EMAIL_RE, localDateISO } from "../lib/format";
import type { Reservation } from "../types";

const LUNCH = ["12:00", "13:00", "14:00", "14:30"];
const DINNER = ["18:30", "19:00", "19:30", "20:00", "20:30", "21:00", "21:30", "22:00"];
const TIMES = [...LUNCH, ...DINNER];
const GUEST_LABELS = ["an intimate table for one", "a table for two", "a table for three", "a table for four", "a table for five", "a table for six", "a table for seven", "a celebration of eight"];

interface Fields {
  name: string;
  email: string;
  phone: string;
  guests: number;
  date: string;
  time: string;
  occasion: string;
  requests: string;
}

const EMPTY: Fields = { name: "", email: "", phone: "", guests: 2, date: "", time: "", occasion: "", requests: "" };

function validate(fields: Fields, today: string, maxDate: string): Partial<Record<keyof Fields, string>> {
  const errors: Partial<Record<keyof Fields, string>> = {};
  if (fields.name.trim().length < 2) errors.name = "Please tell us your name.";
  if (!EMAIL_RE.test(fields.email.trim())) errors.email = "Enter a valid email address.";
  if (fields.phone.replace(/\D/g, "").length < 7) errors.phone = "Enter a phone number we can reach you on.";
  if (!fields.date) errors.date = "Choose a preferred date.";
  else if (fields.date < today) errors.date = "Please choose today or a future date.";
  else if (fields.date > maxDate) errors.date = "Reservations open up to 90 days in advance.";
  if (!fields.time) errors.time = "Choose a preferred time.";
  else if (fields.date === today && fields.time <= new Date().toTimeString().slice(0, 5)) errors.time = "That time has passed. Please choose a later slot.";
  return errors;
}

export default function ReservationForm() {
  const { createReservation } = useStore();
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof Fields, string>>>({});
  const [confirmation, setConfirmation] = useState<Reservation | null>(null);
  const today = useMemo(() => localDateISO(), []);
  const maxDate = useMemo(() => localDateISO(90), []);

  const set = <K extends keyof Fields>(key: K, value: Fields[K]) => {
    setFields((current) => ({ ...current, [key]: value }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const error = (key: keyof Fields) => errors[key] ? <span className="ferr" role="alert">{errors[key]}</span> : null;

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors = validate(fields, today, maxDate);
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;
    setConfirmation(createReservation({
      name: fields.name, email: fields.email, phone: fields.phone, guests: fields.guests,
      date: fields.date, time: fields.time, occasion: fields.occasion, specialRequests: fields.requests,
    }));
  };

  const reset = () => {
    setFields(EMPTY);
    setErrors({});
    setConfirmation(null);
  };

  if (confirmation) {
    const prettyDate = new Date(`${confirmation.date}T12:00:00`).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    return (
      <div className="form-card res-done fade-swap" role="status">
        <span className="diamond" aria-hidden="true" />
        <h3 className="res-done-title">Merci, {confirmation.name.split(/\s+/)[0]}.</h3>
        <p className="res-done-sub">We&rsquo;ve pencilled in {GUEST_LABELS[confirmation.guests - 1]} for {prettyDate} at {confirmation.time}.</p>
        <p className="confirmation-id">Reservation ID · <strong>{confirmation.id}</strong></p>
        <dl className="res-summary res-details">
          <div className="res-detail"><dt>Date</dt><dd>{prettyDate}</dd></div>
          <div className="res-detail"><dt>Time</dt><dd>{confirmation.time}</dd></div>
          <div className="res-detail"><dt>Guests</dt><dd>{confirmation.guests}</dd></div>
          {confirmation.specialRequests && <div className="res-detail"><dt>Requests</dt><dd>{confirmation.specialRequests}</dd></div>}
        </dl>
        <p className="res-demo-note">Saved only in this browser — visible in open Admin Experience preview tabs here. No real table is held.</p>
        <div className="res-actions">
          <button type="button" className="btn btn--solid" onClick={reset}><RotateCcw size={15} strokeWidth={1.75} aria-hidden="true" />Another Request</button>
          <Link to="/menu" className="btn btn--ghost"><Check size={15} strokeWidth={1.75} aria-hidden="true" />Explore the Menu</Link>
        </div>
      </div>
    );
  }

  return (
    <form className="form-card fade-swap" noValidate onSubmit={submit}>
      <div className="fgrid">
        <div className={`field ${errors.name ? "has-error" : ""}`}>
          <label htmlFor="res-name">Full name</label><input id="res-name" type="text" autoComplete="name" placeholder="Aanya Sharma" value={fields.name} onChange={(event) => set("name", event.target.value)} aria-invalid={!!errors.name} />{error("name")}
        </div>
        <div className={`field ${errors.email ? "has-error" : ""}`}>
          <label htmlFor="res-email">Email</label><input id="res-email" type="email" autoComplete="email" placeholder="you@example.com" value={fields.email} onChange={(event) => set("email", event.target.value)} aria-invalid={!!errors.email} />{error("email")}
        </div>
        <div className={`field ${errors.phone ? "has-error" : ""}`}>
          <label htmlFor="res-phone">Phone</label><input id="res-phone" type="tel" autoComplete="tel" placeholder="+91 98 0000 0000" value={fields.phone} onChange={(event) => set("phone", event.target.value)} aria-invalid={!!errors.phone} />{error("phone")}
        </div>
        <div className="field">
          <label htmlFor="res-guests">Guests</label>
          <div className="stepper">
            <button type="button" onClick={() => set("guests", Math.max(1, fields.guests - 1))} disabled={fields.guests <= 1} aria-label="One fewer guest"><Minus size={15} strokeWidth={1.75} aria-hidden="true" /></button>
            <output className="stepper-val" aria-live="polite">{fields.guests}</output>
            <button type="button" onClick={() => set("guests", Math.min(8, fields.guests + 1))} disabled={fields.guests >= 8} aria-label="One more guest"><Plus size={15} strokeWidth={1.75} aria-hidden="true" /></button>
          </div>
          <span className="field-hint">{GUEST_LABELS[fields.guests - 1]}</span>
        </div>
        <div className={`field ${errors.date ? "has-error" : ""}`}>
          <label htmlFor="res-date">Preferred date</label><input id="res-date" type="date" min={today} max={maxDate} value={fields.date} onChange={(event) => { set("date", event.target.value); set("time", ""); }} aria-invalid={!!errors.date} />{error("date")}
        </div>
        <div className="field">
          <label htmlFor="res-occasion">Occasion (optional)</label>
          <select id="res-occasion" className="field-select" value={fields.occasion} onChange={(event) => set("occasion", event.target.value)}>
            <option value="">Just because</option><option>Birthday</option><option>Anniversary</option><option>Business lunch</option><option>Date</option><option>Family gathering</option>
          </select>
        </div>
        <div className="field field--full">
          <span id="res-time-label">Preferred time</span>
          <div className="chips" role="group" aria-labelledby="res-time-label">
            {TIMES.map((time) => {
              const passed = fields.date === today && time <= new Date().toTimeString().slice(0, 5);
              return <button key={time} type="button" className={`chip ${fields.time === time ? "is-sel" : ""}`} aria-pressed={fields.time === time} disabled={passed} onClick={() => set("time", time)}>{time}</button>;
            })}
          </div>{error("time")}
        </div>
        <div className="field field--full">
          <label htmlFor="res-requests">Special requests (optional)</label><textarea id="res-requests" rows={3} placeholder="Allergies, a quiet corner, the window seat…" value={fields.requests} onChange={(event) => set("requests", event.target.value)} />
        </div>
      </div>
      <button type="submit" className="btn btn--solid form-submit"><CalendarCheck size={15} strokeWidth={1.75} aria-hidden="true" />Request This Table</button>
      <p className="form-note">Demo only — please do not enter sensitive information. This request stays in this browser and appears in open Admin Experience preview tabs here; no real booking is sent.</p>
    </form>
  );
}
