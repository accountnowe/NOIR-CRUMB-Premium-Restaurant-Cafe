import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Edit3, Plus, Trash2 } from "lucide-react";
import { AdminMutationButton, AdminPageHeader, ConfirmDialog, Modal } from "../../components/admin/AdminUI";
import { useToast } from "../../components/Toast";
import { useAdminWorkspace } from "../../context/AdminWorkspaceContext";
import type { MenuCategory } from "../../types";

export default function AdminCategoriesPage() {
  const { data, readOnly, saveCategory, deleteCategory, reorderCategory } = useAdminWorkspace();
  const { notify } = useToast();
  const categories = useMemo(() => [...data.categories].sort((a, b) => a.order - b.order), [data.categories]);
  const [draft, setDraft] = useState<MenuCategory | null>(null);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<MenuCategory | null>(null);
  const [moveTo, setMoveTo] = useState("");

  const openEditor = (category?: MenuCategory) => {
    setDraft(category ?? { id: "", name: "", order: categories.length });
    setName(category?.name ?? "");
    setError("");
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!draft) return;
    if (name.trim().length < 2) { setError("Enter a category name of at least 2 characters."); return; }
    if (categories.some((category) => category.id !== draft.id && category.name.toLowerCase() === name.trim().toLowerCase())) { setError("A category with this name already exists."); return; }
    const saved = saveCategory({ ...draft, name: name.trim() });
    setDraft(null);
    if (!saved) return;
    notify(draft.id ? "Category updated." : "Category created.");
  };

  const itemCount = (id: string) => data.menuItems.filter((item) => item.category === id).length;

  return (
    <>
      <AdminPageHeader eyebrow="Menu structure" title="Categories" description={readOnly ? "Try renaming, adding and organising sample menu categories in a temporary editor." : "Organise the public menu and control the order in which collections appear."} tourId="categories-management" action={<button type="button" className="admin-button admin-button--primary" onClick={() => openEditor()}><Plus size={16} />Add Category</button>} />
      <section className="admin-panel admin-list-panel" data-tour="categories-management"><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Order</th><th>Category</th><th>Dishes</th><th>Public label</th><th aria-label="Actions" /></tr></thead><tbody>{categories.map((category, index) => <tr key={category.id}><td><div className="admin-order-controls"><button type="button" className="admin-icon-button" disabled={index === 0} onClick={() => reorderCategory(category.id, -1)} aria-label={`Move ${category.name} up`}><ArrowUp size={15} /></button><button type="button" className="admin-icon-button" disabled={index === categories.length - 1} onClick={() => reorderCategory(category.id, 1)} aria-label={`Move ${category.name} down`}><ArrowDown size={15} /></button></div></td><td><strong>{category.name}</strong><small>{category.id}</small></td><td><span className="admin-count-pill">{itemCount(category.id)} dishes</span></td><td>{category.name}</td><td><div className="admin-row-actions"><button type="button" className="admin-icon-button" onClick={() => openEditor(category)} aria-label={`Edit ${category.name}`}><Edit3 size={15} /></button><button type="button" className="admin-icon-button admin-icon-button--danger" disabled={categories.length <= 1} onClick={() => { setDeleteTarget(category); setMoveTo(""); }} aria-label={`Delete ${category.name}`}><Trash2 size={15} /></button></div></td></tr>)}</tbody></table></div></section>
      <div className="admin-info-card"><strong>{readOnly ? "Explore the category structure" : "Safe category deletion"}</strong><p>{readOnly ? "Try the real add, rename, reorder and delete flows. Changes stay temporary, and committing an action opens your private walkthrough invitation." : "Categories containing dishes cannot be deleted until you choose where those dishes should move. No products are silently discarded."}</p></div>

      {draft && <Modal title={draft.id ? "Edit Category" : "Add Category"} onClose={() => setDraft(null)}><form className="admin-form" onSubmit={submit} noValidate><div className="admin-field"><label htmlFor="category-name">Category name</label><input id="category-name" value={name} onChange={(event) => { setName(event.target.value); setError(""); }} aria-invalid={!!error} />{error && <span className="admin-field-error">{error}</span>}</div><div className="admin-form-actions"><button type="button" className="admin-button admin-button--ghost" onClick={() => setDraft(null)}>Cancel</button><AdminMutationButton type="submit" className="admin-button admin-button--primary" previewLabel="Administrator access required to save categories">{draft.id ? "Save Changes" : "Add Category"}</AdminMutationButton></div></form></Modal>}
      {deleteTarget && <ConfirmDialog danger title={`Delete ${deleteTarget.name}?`} message={readOnly ? `Try deleting ${deleteTarget.name}. You can choose where its dishes would move; the isolated preview category structure will remain unchanged.` : itemCount(deleteTarget.id) ? `This category contains ${itemCount(deleteTarget.id)} dishes. Choose another category to move them to before deleting.` : "This category is empty and can be safely deleted."} confirmLabel="Delete Category" onClose={() => setDeleteTarget(null)} onConfirm={() => { if (itemCount(deleteTarget.id) > 0 && !moveTo) { notify("Choose a category for the dishes before deleting.", "error"); return; } try { const deleted = deleteCategory(deleteTarget.id, moveTo || undefined); setDeleteTarget(null); if (!deleted) return; notify(`${deleteTarget.name} deleted.`); } catch (deleteError) { notify(deleteError instanceof Error ? deleteError.message : "Unable to delete category.", "error"); } }}>{itemCount(deleteTarget.id) > 0 && <div className="admin-field"><label htmlFor="move-category">Move dishes to</label><select id="move-category" value={moveTo} onChange={(event) => setMoveTo(event.target.value)}><option value="">Choose a category…</option>{categories.filter((category) => category.id !== deleteTarget.id).map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></div>}</ConfirmDialog>}
    </>
  );
}
