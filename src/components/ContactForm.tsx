import { useState } from "react";
import { Check, MessageCircle, RotateCcw } from "lucide-react";
import { useStore } from "../context/StoreContext";
import { EMAIL_RE, formatDateTime } from "../lib/format";
import type { Enquiry } from "../types";

interface Fields {
  name: string;
  email: string;
  phone: string;
  message: string;
}

const EMPTY: Fields = { name: "", email: "", phone: "", message: "" };

export default function ContactForm() {
  const { createEnquiry } = useStore();
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof Fields, string>>>({});
  const [confirmation, setConfirmation] = useState<Enquiry | null>(null);

  const set = <K extends keyof Fields>(key: K, value: Fields[K]) => {
    setFields((current) => ({ ...current, [key]: value }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors: Partial<Record<keyof Fields, string>> = {};
    if (fields.name.trim().length < 2) nextErrors.name = "Please tell us your name.";
    if (!EMAIL_RE.test(fields.email.trim())) nextErrors.email = "Enter a valid email address.";
    if (fields.phone.replace(/\D/g, "").length < 7) nextErrors.phone = "Enter a phone number we can reach you on.";
    if (fields.message.trim().length < 10) nextErrors.message = "Add a little more detail so we can help.";
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;
    setConfirmation(createEnquiry(fields));
  };

  const reset = () => {
    setFields(EMPTY);
    setErrors({});
    setConfirmation(null);
  };

  if (confirmation) {
    return (
      <div className="form-card contact-confirmation fade-swap" role="status">
        <span className="confirmation-check"><Check size={26} strokeWidth={1.4} aria-hidden="true" /></span>
        <p className="label">Enquiry reference</p>
        <h3>{confirmation.id}</h3>
        <p>Thank you, {confirmation.name.split(/\s+/)[0]}. Your message is now visible in the Admin Experience preview in this browser.</p>
        <p className="confirmation-id">Received <strong>{formatDateTime(confirmation.createdAt)}</strong></p>
        <p className="form-note">Demonstration only — no message was sent to the restaurant and no real response will follow.</p>
        <button type="button" className="btn btn--solid" onClick={reset}><RotateCcw size={15} strokeWidth={1.75} aria-hidden="true" />Send Another Enquiry</button>
      </div>
    );
  }

  return (
    <form className="form-card fade-swap" noValidate onSubmit={submit}>
      <div className="fgrid">
        <div className={`field ${errors.name ? "has-error" : ""}`}>
          <label htmlFor="enquiry-name">Full name</label>
          <input id="enquiry-name" type="text" autoComplete="name" maxLength={100} value={fields.name} onChange={(event) => set("name", event.target.value)} aria-invalid={!!errors.name} />
          {errors.name && <span className="ferr" role="alert">{errors.name}</span>}
        </div>
        <div className={`field ${errors.email ? "has-error" : ""}`}>
          <label htmlFor="enquiry-email">Email</label>
          <input id="enquiry-email" type="email" autoComplete="email" maxLength={160} value={fields.email} onChange={(event) => set("email", event.target.value)} aria-invalid={!!errors.email} />
          {errors.email && <span className="ferr" role="alert">{errors.email}</span>}
        </div>
        <div className={`field field--full ${errors.phone ? "has-error" : ""}`}>
          <label htmlFor="enquiry-phone">Phone</label>
          <input id="enquiry-phone" type="tel" autoComplete="tel" maxLength={40} value={fields.phone} onChange={(event) => set("phone", event.target.value)} aria-invalid={!!errors.phone} />
          {errors.phone && <span className="ferr" role="alert">{errors.phone}</span>}
        </div>
        <div className={`field field--full ${errors.message ? "has-error" : ""}`}>
          <label htmlFor="enquiry-message">How can we help?</label>
          <textarea id="enquiry-message" rows={5} maxLength={2000} value={fields.message} onChange={(event) => set("message", event.target.value)} aria-invalid={!!errors.message} placeholder="Private dining, accessibility, a special celebration…" />
          {errors.message && <span className="ferr" role="alert">{errors.message}</span>}
        </div>
      </div>
      <p className="form-note contact-form-notice"><strong>Demo form:</strong> please do not enter passwords, payment details or other sensitive information. Your enquiry is stored only in this browser and synchronized with open Admin Experience preview tabs here; it is not sent to the restaurant or another device.</p>
      <button type="submit" className="btn btn--solid form-submit"><MessageCircle size={15} strokeWidth={1.75} aria-hidden="true" />Send Enquiry</button>
    </form>
  );
}
