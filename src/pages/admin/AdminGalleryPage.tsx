import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Edit3, Plus, Search, Trash2 } from "lucide-react";
import { AdminMutationButton, AdminPageHeader, ConfirmDialog, EmptyState, Modal } from "../../components/admin/AdminUI";
import { useToast } from "../../components/Toast";
import { useAdminWorkspace } from "../../context/AdminWorkspaceContext";
import type { GalleryItem } from "../../types";

const TAGS = ["Food", "Coffee", "Desserts", "Drinks", "Interiors", "Kitchen", "Atmosphere"];
const emptyDraft = (order: number): GalleryItem => ({ id: "", src: "", alt: "", caption: "", tag: "Food", order });

export default function AdminGalleryPage() {
  const { data, readOnly, saveGalleryItem, deleteGalleryItem, reorderGalleryItem } = useAdminWorkspace();
  const { notify } = useToast();
  const gallery = useMemo(() => [...data.gallery].sort((a, b) => a.order - b.order), [data.gallery]);
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState<GalleryItem | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<GalleryItem | null>(null);
  const filtered = gallery.filter((item) => !query.trim() || `${item.caption} ${item.tag} ${item.alt}`.toLowerCase().includes(query.trim().toLowerCase()));

  const set = <K extends keyof GalleryItem>(key: K, value: GalleryItem[K]) => {
    setDraft((current) => current ? { ...current, [key]: value } : current);
    if (errors[key]) setErrors((current) => ({ ...current, [key]: "" }));
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!draft) return;
    const nextErrors: Record<string, string> = {};
    if (draft.caption.trim().length < 2) nextErrors.caption = "Add a caption.";
    if (draft.alt.trim().length < 5) nextErrors.alt = "Add descriptive alt text.";
    if (!draft.tag.trim()) nextErrors.tag = "Choose or enter a category.";
    if (!draft.src.trim()) nextErrors.src = "Add an image URL.";
    else if (!/^(https?:\/\/|\/|data:image\/)/i.test(draft.src.trim())) nextErrors.src = "Use an http(s) URL, root-relative path or image data URL.";
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;
    const saved = saveGalleryItem({ ...draft, src: draft.src.trim(), alt: draft.alt.trim(), caption: draft.caption.trim(), tag: draft.tag.trim() });
    setDraft(null);
    if (!saved) return;
    notify(draft.id ? "Gallery entry updated." : "Image added to the gallery.");
  };

  return (
    <>
      <AdminPageHeader eyebrow="The visual journal" title="Gallery Management" description={readOnly ? "Try sample photography, captions, accessibility text and display order in a temporary gallery editor." : "Curate the photography, captions and ordering seen on the public gallery."} tourId="gallery-management" action={<button type="button" className="admin-button admin-button--primary" onClick={() => { setErrors({}); setDraft(emptyDraft(gallery.length)); }}><Plus size={16} />Add Image</button>} />
      <section className="admin-panel admin-list-panel" data-tour="gallery-management"><div className="admin-toolbar"><label className="admin-search"><Search size={16} strokeWidth={1.6} /><span className="sr-only">Search gallery</span><input type="search" placeholder="Search captions, categories or alt text…" value={query} onChange={(event) => setQuery(event.target.value)} /></label><span className="admin-toolbar-count">{filtered.length} images</span></div>
        {filtered.length ? <div className="admin-gallery-list">{filtered.map((item) => {
          const index = gallery.findIndex((entry) => entry.id === item.id);
          return <article className="admin-gallery-card" key={item.id}><div className="admin-gallery-image"><img src={item.src} alt={item.alt} /><span>{item.tag}</span></div><div className="admin-gallery-copy"><h3>{item.caption}</h3><p>{item.alt}</p><small>Display order {index + 1}</small></div><div className="admin-gallery-actions"><div className="admin-order-controls"><button type="button" className="admin-icon-button" disabled={index === 0} onClick={() => reorderGalleryItem(item.id, -1)} aria-label={`Move ${item.caption} up`}><ArrowUp size={15} /></button><button type="button" className="admin-icon-button" disabled={index === gallery.length - 1} onClick={() => reorderGalleryItem(item.id, 1)} aria-label={`Move ${item.caption} down`}><ArrowDown size={15} /></button></div><button type="button" className="admin-icon-button" onClick={() => { setErrors({}); setDraft({ ...item }); }} aria-label={`Edit ${item.caption}`}><Edit3 size={15} /></button><button type="button" className="admin-icon-button admin-icon-button--danger" onClick={() => setDeleteTarget(item)} aria-label={`Delete ${item.caption}`}><Trash2 size={15} /></button></div></article>;
        })}</div> : <EmptyState title="No images found" copy="Add a new image or adjust your search." />}
      </section>

      {draft && <Modal title={draft.id ? "Edit Gallery Entry" : "Add Gallery Image"} onClose={() => setDraft(null)} wide><form className="admin-form" onSubmit={submit} noValidate><fieldset className="admin-readonly-fieldset"><div className="admin-form-grid"><div className="admin-field admin-field--full"><label htmlFor="gallery-url">Image URL or asset path</label><input id="gallery-url" placeholder="https://… or /assets/…" value={draft.src} onChange={(event) => set("src", event.target.value)} aria-invalid={!!errors.src} />{errors.src && <span className="admin-field-error">{errors.src}</span>}</div>{draft.src && <div className="admin-image-preview admin-field--full"><img src={draft.src} alt="Gallery preview" /></div>}<div className="admin-field"><label htmlFor="gallery-caption">Caption</label><input id="gallery-caption" value={draft.caption} onChange={(event) => set("caption", event.target.value)} aria-invalid={!!errors.caption} />{errors.caption && <span className="admin-field-error">{errors.caption}</span>}</div><div className="admin-field"><label htmlFor="gallery-tag">Category</label><input id="gallery-tag" list="gallery-tags" value={draft.tag} onChange={(event) => set("tag", event.target.value)} aria-invalid={!!errors.tag} /><datalist id="gallery-tags">{TAGS.map((tag) => <option key={tag} value={tag} />)}</datalist>{errors.tag && <span className="admin-field-error">{errors.tag}</span>}</div><div className="admin-field admin-field--full"><label htmlFor="gallery-alt">Alt text</label><textarea id="gallery-alt" rows={2} value={draft.alt} onChange={(event) => set("alt", event.target.value)} aria-invalid={!!errors.alt} />{errors.alt && <span className="admin-field-error">{errors.alt}</span>}</div></div></fieldset><div className="admin-form-actions"><button type="button" className="admin-button admin-button--ghost" onClick={() => setDraft(null)}>Cancel</button><AdminMutationButton type="submit" className="admin-button admin-button--primary" previewLabel="Administrator access required to save gallery changes">{draft.id ? "Save Changes" : "Add Image"}</AdminMutationButton></div></form></Modal>}
      {deleteTarget && <ConfirmDialog danger title="Delete this image?" message={readOnly ? `Try the deletion flow for ${deleteTarget.caption}. The isolated preview gallery will remain unchanged.` : `${deleteTarget.caption} will be removed from the public gallery immediately.`} confirmLabel="Delete Image" onClose={() => setDeleteTarget(null)} onConfirm={() => { const deleted = deleteGalleryItem(deleteTarget.id); setDeleteTarget(null); if (!deleted) return; notify("Gallery image deleted."); }} />}
    </>
  );
}
