import { useEffect, useState } from "react";
import { Check, ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";
import { AdminMutationButton, AdminPageHeader } from "../../components/admin/AdminUI";
import { useToast } from "../../components/Toast";
import { useAdminWorkspace } from "../../context/AdminWorkspaceContext";
import { EMAIL_RE } from "../../lib/format";
import type { WebsiteSettings } from "../../types";

export default function AdminSettingsPage() {
  const { data, readOnly, updateSettings } = useAdminWorkspace();
  const { notify } = useToast();
  const [form, setForm] = useState<WebsiteSettings>({ ...data.settings });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => { setForm({ ...data.settings }); }, [data.settings]);

  const set = <K extends keyof WebsiteSettings>(key: K, value: WebsiteSettings[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: "" }));
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (form.restaurantName.trim().length < 2) nextErrors.restaurantName = "Enter the restaurant name.";
    if (form.address.trim().length < 10) nextErrors.address = "Enter a complete address.";
    if (form.phone.replace(/\D/g, "").length < 7) nextErrors.phone = "Enter a valid phone number.";
    if (!EMAIL_RE.test(form.email.trim())) nextErrors.email = "Enter a valid email address.";
    if (!form.openingHours.trim()) nextErrors.openingHours = "Add the opening hours.";
    (["instagram", "facebook", "x", "youtube"] as const).forEach((key) => {
      if (form[key].trim() && !/^https?:\/\//i.test(form[key].trim())) nextErrors[key] = "Use a complete http(s) URL.";
    });
    if (form.announcement.length > 180) nextErrors.announcement = "Keep the announcement under 180 characters.";
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;
    const saved = updateSettings({
      ...form,
      restaurantName: form.restaurantName.trim(), address: form.address.trim(), phone: form.phone.trim(),
      email: form.email.trim().toLowerCase(), openingHours: form.openingHours.trim(), reservationContact: form.reservationContact.trim(),
      announcement: form.announcement.trim(), instagram: form.instagram.trim(), facebook: form.facebook.trim(), x: form.x.trim(), youtube: form.youtube.trim(),
    });
    if (!saved) return;
    notify("Website settings saved. Public pages now reflect your changes.");
  };

  const fieldError = (key: keyof WebsiteSettings) => errors[key] ? <span className="admin-field-error">{errors[key]}</span> : null;

  return (
    <>
      <AdminPageHeader eyebrow="Brand & business" title="Website Settings" description={readOnly ? "Try fictional business information, hours, social links and public messaging in a temporary editor." : "Update the public contact details, opening hours, social links and announcement."} tourId="settings-management" action={<Link to="/" target="_blank" className="admin-button admin-button--ghost">View Website<ExternalLink size={15} /></Link>} />
      <form className="admin-settings-form" data-tour="settings-management" onSubmit={submit} noValidate>
        <fieldset className="admin-settings-fieldset">
        <section className="admin-panel admin-settings-section" data-tour="settings-business"><div className="admin-settings-title"><span>01</span><div><h2>Business Information</h2><p>Shown in the navigation, footer, contact page and order details.</p></div></div><div className="admin-form-grid"><div className="admin-field admin-field--full"><label htmlFor="settings-name">Restaurant name</label><input id="settings-name" value={form.restaurantName} onChange={(event) => set("restaurantName", event.target.value)} />{fieldError("restaurantName")}</div><div className="admin-field admin-field--full"><label htmlFor="settings-address">Address</label><textarea id="settings-address" rows={2} value={form.address} onChange={(event) => set("address", event.target.value)} />{fieldError("address")}</div><div className="admin-field"><label htmlFor="settings-phone">Phone</label><input id="settings-phone" type="tel" value={form.phone} onChange={(event) => set("phone", event.target.value)} />{fieldError("phone")}</div><div className="admin-field"><label htmlFor="settings-email">Email</label><input id="settings-email" type="email" value={form.email} onChange={(event) => set("email", event.target.value)} />{fieldError("email")}</div></div></section>
        <section className="admin-panel admin-settings-section"><div className="admin-settings-title"><span>02</span><div><h2>Opening Hours</h2><p>Use one line per schedule, separated with a middle dot (·).</p></div></div><div className="admin-field"><label htmlFor="settings-hours">Public opening hours</label><textarea id="settings-hours" rows={5} value={form.openingHours} onChange={(event) => set("openingHours", event.target.value)} />{fieldError("openingHours")}</div></section>
        <section className="admin-panel admin-settings-section"><div className="admin-settings-title"><span>03</span><div><h2>Social Media</h2><p>Leave a field empty to hide that social link.</p></div></div><div className="admin-form-grid"><div className="admin-field"><label htmlFor="settings-instagram">Instagram</label><input id="settings-instagram" type="url" value={form.instagram} onChange={(event) => set("instagram", event.target.value)} />{fieldError("instagram")}</div><div className="admin-field"><label htmlFor="settings-facebook">Facebook</label><input id="settings-facebook" type="url" value={form.facebook} onChange={(event) => set("facebook", event.target.value)} />{fieldError("facebook")}</div><div className="admin-field"><label htmlFor="settings-x">X</label><input id="settings-x" type="url" value={form.x} onChange={(event) => set("x", event.target.value)} />{fieldError("x")}</div><div className="admin-field"><label htmlFor="settings-youtube">YouTube</label><input id="settings-youtube" type="url" value={form.youtube} onChange={(event) => set("youtube", event.target.value)} />{fieldError("youtube")}</div></div></section>
        <section className="admin-panel admin-settings-section"><div className="admin-settings-title"><span>04</span><div><h2>Reservations &amp; Announcements</h2><p>Personalise the booking guidance and the notice above the public navigation.</p></div></div><div className="admin-form-grid"><div className="admin-field admin-field--full"><label htmlFor="settings-reservation">Reservation contact information</label><textarea id="settings-reservation" rows={3} value={form.reservationContact} onChange={(event) => set("reservationContact", event.target.value)} /></div><div className="admin-field admin-field--full"><label htmlFor="settings-announcement">Site announcement (optional)</label><input id="settings-announcement" maxLength={180} placeholder="e.g. Weekend brunch is now available" value={form.announcement} onChange={(event) => set("announcement", event.target.value)} /><small className="admin-field-hint">{form.announcement.length}/180 characters</small>{fieldError("announcement")}</div></div></section>
        </fieldset>
        <div className="admin-settings-save"><div><strong>{readOnly ? "Try the settings editor" : "Changes appear immediately"}</strong><p>{readOnly ? "Edits stay in this temporary preview. Saving opens your private walkthrough invitation without changing any website settings." : "All settings are saved to the same browser storage as the rest of the demo."}</p></div><AdminMutationButton type="submit" className="admin-button admin-button--primary" previewLabel="Administrator access required to save website settings"><Check size={16} />Save Settings</AdminMutationButton></div>
      </form>
    </>
  );
}
