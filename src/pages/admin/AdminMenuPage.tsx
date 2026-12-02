import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Edit3, Leaf, Plus, Search, Star, Trash2 } from "lucide-react";
import { AdminMutationButton, AdminPageHeader, ConfirmDialog, EmptyState, Modal } from "../../components/admin/AdminUI";
import { useToast } from "../../components/Toast";
import { useAdminWorkspace } from "../../context/AdminWorkspaceContext";
import { formatPrice } from "../../lib/format";
import type { MenuItem } from "../../types";

const emptyDraft = (category = ""): MenuItem => ({ id: "", name: "", category, desc: "", price: 0, veg: true, image: "", note: "", pairing: "", available: true, featured: false, createdAt: "" });

export default function AdminMenuPage() {
  const { data, readOnly, saveMenuItem, deleteMenuItem } = useAdminWorkspace();
  const { notify } = useToast();
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [draft, setDraft] = useState<MenuItem | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<MenuItem | null>(null);
  const categories = useMemo(() => [...data.categories].sort((a, b) => a.order - b.order), [data.categories]);

  useEffect(() => { if (searchParams.get("new") === "1") setDraft(emptyDraft(categories[0]?.id ?? "")); }, [searchParams, categories]);

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return data.menuItems.filter((item) => (category === "all" || item.category === category) && (!search || `${item.name} ${item.desc}`.toLowerCase().includes(search)));
  }, [data.menuItems, query, category]);

  const set = <K extends keyof MenuItem>(key: K, value: MenuItem[K]) => {
    setDraft((current) => current ? { ...current, [key]: value } : current);
    if (errors[key]) setErrors((current) => ({ ...current, [key]: "" }));
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!draft) return;
    const nextErrors: Record<string, string> = {};
    if (draft.name.trim().length < 2) nextErrors.name = "Enter a dish name.";
    if (!draft.category) nextErrors.category = "Choose a category.";
    if (draft.desc.trim().length < 10) nextErrors.desc = "Add a description of at least 10 characters.";
    if (!Number.isFinite(draft.price) || draft.price <= 0) nextErrors.price = "Enter a valid price.";
    if (!draft.image.trim()) nextErrors.image = "Add an image URL or asset path.";
    else if (!/^(https?:\/\/|\/|data:image\/)/i.test(draft.image.trim())) nextErrors.image = "Use an http(s) URL, root-relative path or image data URL.";
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;
    const saved = saveMenuItem({ ...draft, name: draft.name.trim(), desc: draft.desc.trim(), image: draft.image.trim(), note: draft.note.trim(), pairing: draft.pairing?.trim() });
    setDraft(null);
    if (!saved) return;
    notify(draft.id ? `${draft.name} updated.` : `${draft.name} added to the menu.`);
  };

  return (
    <>
      <AdminPageHeader eyebrow="The culinary collection" title="Menu Management" description={readOnly ? "Explore the sample menu and try dish details, pricing and availability in a temporary editor." : "Create, refine and availability-manage every dish on the public menu."} tourId="menu-management" action={<button type="button" className="admin-button admin-button--primary" onClick={() => { setErrors({}); setDraft(emptyDraft(categories[0]?.id ?? "")); }}><Plus size={16} />Add a Dish</button>} />
      <section className="admin-panel admin-list-panel" data-tour="menu-management">
        <div className="admin-toolbar"><label className="admin-search"><Search size={16} strokeWidth={1.6} /><span className="sr-only">Search menu</span><input type="search" placeholder="Search dishes or descriptions…" value={query} onChange={(event) => setQuery(event.target.value)} /></label><select aria-label="Filter menu by category" value={category} onChange={(event) => setCategory(event.target.value)}><option value="all">All categories</option>{categories.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}</select><span className="admin-toolbar-count">{filtered.length} items</span></div>
        {filtered.length ? <div className="admin-table-wrap"><table className="admin-table admin-table--menu"><thead><tr><th>Dish</th><th>Category</th><th>Price</th><th>Diet</th><th>Status</th><th>Featured</th><th aria-label="Actions" /></tr></thead><tbody>{filtered.map((item) => <tr key={item.id} className={!item.available ? "is-muted-row" : ""}><td><div className="admin-table-product"><img src={item.image} alt="" /><div><strong>{item.name}</strong><small>{item.desc}</small></div></div></td><td>{categories.find((entry) => entry.id === item.category)?.name ?? "Uncategorised"}</td><td><strong>{formatPrice(item.price)}</strong></td><td><span className={`diet-label ${item.veg ? "is-veg" : ""}`}><Leaf size={13} />{item.veg ? "Veg" : "Non-veg"}</span></td><td><span className={`simple-status ${item.available ? "is-success" : "is-muted"}`}>{item.available ? "Available" : "Unavailable"}</span></td><td>{item.featured ? <Star size={16} className="featured-star" fill="currentColor" aria-label="Featured" /> : <span className="muted-dash">—</span>}</td><td><div className="admin-row-actions"><button type="button" className="admin-icon-button" onClick={() => { setErrors({}); setDraft({ ...item }); }} aria-label={`Edit ${item.name}`}><Edit3 size={15} /></button><button type="button" className="admin-icon-button admin-icon-button--danger" onClick={() => setDeleteTarget(item)} aria-label={`Delete ${item.name}`}><Trash2 size={15} /></button></div></td></tr>)}</tbody></table></div> : <EmptyState title="No dishes found" copy="Add a dish or adjust your search." />}
      </section>

      {draft && <Modal title={draft.id ? "Edit Dish" : "Add a New Dish"} onClose={() => setDraft(null)} wide>
        <form className="admin-form" onSubmit={submit} noValidate>
          <fieldset className="admin-readonly-fieldset">
          <div className="admin-form-grid">
            <div className="admin-field admin-field--full"><label htmlFor="dish-name">Dish name</label><input id="dish-name" value={draft.name} onChange={(event) => set("name", event.target.value)} aria-invalid={!!errors.name} />{errors.name && <span className="admin-field-error">{errors.name}</span>}</div>
            <div className="admin-field"><label htmlFor="dish-category">Category</label><select id="dish-category" value={draft.category} onChange={(event) => set("category", event.target.value)}>{categories.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}</select>{errors.category && <span className="admin-field-error">{errors.category}</span>}</div>
            <div className="admin-field"><label htmlFor="dish-price">Price · INR</label><input id="dish-price" type="number" min="1" step="1" value={draft.price || ""} onChange={(event) => set("price", Number(event.target.value))} aria-invalid={!!errors.price} />{errors.price && <span className="admin-field-error">{errors.price}</span>}</div>
            <div className="admin-field admin-field--full"><label htmlFor="dish-description">Description</label><textarea id="dish-description" rows={3} value={draft.desc} onChange={(event) => set("desc", event.target.value)} aria-invalid={!!errors.desc} />{errors.desc && <span className="admin-field-error">{errors.desc}</span>}</div>
            <div className="admin-field admin-field--full"><label htmlFor="dish-image">Image URL or asset path</label><input id="dish-image" placeholder="https://… or /assets/…" value={draft.image} onChange={(event) => set("image", event.target.value)} aria-invalid={!!errors.image} />{errors.image && <span className="admin-field-error">{errors.image}</span>}</div>
            {draft.image && <div className="admin-image-preview admin-field--full"><img src={draft.image} alt="Dish preview" /></div>}
            <div className="admin-field"><label htmlFor="dish-note">Kitchen note (optional)</label><textarea id="dish-note" rows={2} value={draft.note} onChange={(event) => set("note", event.target.value)} /></div>
            <div className="admin-field"><label htmlFor="dish-pairing">Pairing (optional)</label><input id="dish-pairing" value={draft.pairing ?? ""} onChange={(event) => set("pairing", event.target.value)} /></div>
          </div>
          <div className="admin-toggle-grid"><label className="admin-toggle"><input type="checkbox" checked={draft.available} onChange={(event) => set("available", event.target.checked)} /><span><strong>Available</strong><small>Show as orderable on the public menu</small></span></label><label className="admin-toggle"><input type="checkbox" checked={draft.veg} onChange={(event) => set("veg", event.target.checked)} /><span><strong>Vegetarian</strong><small>Display the vegetarian indicator</small></span></label><label className="admin-toggle"><input type="checkbox" checked={draft.featured} onChange={(event) => set("featured", event.target.checked)} /><span><strong>Featured</strong><small>Include in the homepage collection</small></span></label></div>
          </fieldset>
          <div className="admin-form-actions"><button type="button" className="admin-button admin-button--ghost" onClick={() => setDraft(null)}>Cancel</button><AdminMutationButton type="submit" className="admin-button admin-button--primary" previewLabel="Administrator access required to save menu changes">{draft.id ? "Save Changes" : "Add Dish"}</AdminMutationButton></div>
        </form>
      </Modal>}
      {deleteTarget && <ConfirmDialog danger title="Delete this dish?" message={readOnly ? `Try the deletion flow for ${deleteTarget.name}. Nothing will be removed from the isolated preview data.` : `${deleteTarget.name} will be removed from the public menu and any shopping carts. Existing order records keep their item snapshot.`} confirmLabel="Delete Dish" onClose={() => setDeleteTarget(null)} onConfirm={() => { const deleted = deleteMenuItem(deleteTarget.id); setDeleteTarget(null); if (!deleted) return; notify(`${deleteTarget.name} deleted.`); }} />}
    </>
  );
}
