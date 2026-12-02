import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CheckCircle2, Eye, Mail, MessageSquare, Search } from "lucide-react";
import { AdminPageHeader, EmptyState, Modal, StatusBadge } from "../../components/admin/AdminUI";
import { useToast } from "../../components/Toast";
import { useAdminWorkspace } from "../../context/AdminWorkspaceContext";
import { formatDateTime } from "../../lib/format";
import { ENQUIRY_STATUSES, type Enquiry, type EnquiryStatus } from "../../types";

export default function AdminEnquiriesPage() {
  const { data, readOnly, updateEnquiryStatus } = useAdminWorkspace();
  const { notify } = useToast();
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("latest");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [statusDraft, setStatusDraft] = useState<EnquiryStatus | null>(null);
  const selected = data.enquiries.find((enquiry) => enquiry.id === selectedId);

  useEffect(() => {
    const enquiryId = searchParams.get("enquiry");
    if (enquiryId && data.enquiries.some((enquiry) => enquiry.id === enquiryId)) setSelectedId(enquiryId);
  }, [data.enquiries, searchParams]);

  useEffect(() => {
    const enquiry = data.enquiries.find((entry) => entry.id === selectedId);
    setStatusDraft(enquiry?.status ?? null);
  }, [data.enquiries, selectedId]);

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return data.enquiries.filter((enquiry) => (status === "all" || enquiry.status === status)
      && (!search || `${enquiry.id} ${enquiry.name} ${enquiry.email} ${enquiry.phone} ${enquiry.message}`.toLowerCase().includes(search)),
    ).sort((a, b) => sort === "oldest" ? a.createdAt.localeCompare(b.createdAt) : b.createdAt.localeCompare(a.createdAt));
  }, [data.enquiries, query, status, sort]);

  const changeStatus = (enquiry: Enquiry, nextStatus: EnquiryStatus) => {
    const updated = updateEnquiryStatus(enquiry.id, nextStatus);
    if (!updated) {
      setSelectedId(null);
      return;
    }
    notify(`${enquiry.id} marked ${nextStatus.toLowerCase()}.`);
  };

  return (
    <>
      <AdminPageHeader eyebrow="Guest communication" title="Enquiries" description={readOnly ? "Read messages submitted through the public contact form. Status changes remain part of the private walkthrough." : "Every message from the contact form, ready for a thoughtful response."} tourId="enquiries-management" action={<span className="admin-count-pill">{data.enquiries.filter((enquiry) => enquiry.status === "New").length} new</span>} />
      <section className="admin-panel admin-list-panel" data-tour="enquiries-management">
        <div className="admin-toolbar">
          <label className="admin-search"><Search size={16} strokeWidth={1.6} /><span className="sr-only">Search enquiries</span><input type="search" placeholder="Search guest, ID, email or message…" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
          <select aria-label="Filter enquiry status" value={status} onChange={(event) => setStatus(event.target.value)}><option value="all">All statuses</option>{ENQUIRY_STATUSES.map((value) => <option key={value}>{value}</option>)}</select>
          <select aria-label="Sort enquiries" value={sort} onChange={(event) => setSort(event.target.value)}><option value="latest">Newest first</option><option value="oldest">Oldest first</option></select>
        </div>
        {(query || status !== "all") && <div className="admin-filter-summary"><span>{filtered.length} matching enquiries</span><button type="button" onClick={() => { setQuery(""); setStatus("all"); }}>Clear filters</button></div>}
        {filtered.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Enquiry</th><th>Guest</th><th>Message</th><th>Received</th><th>Status</th><th aria-label="Actions" /></tr></thead><tbody>{filtered.map((enquiry) => <tr key={enquiry.id}><td><button type="button" className="admin-id-link" onClick={() => setSelectedId(enquiry.id)}>{enquiry.id}</button><small>{enquiry.isDemo ? "Sample record" : "Website enquiry"}</small></td><td><strong>{enquiry.name}</strong><small>{enquiry.email}</small></td><td><span className="admin-message-preview">{enquiry.message}</span></td><td>{formatDateTime(enquiry.createdAt)}</td><td><StatusBadge status={enquiry.status} /></td><td><button type="button" className="admin-icon-button" onClick={() => setSelectedId(enquiry.id)} aria-label={`View ${enquiry.id}`}><Eye size={16} /></button></td></tr>)}</tbody></table></div> : <EmptyState title="No matching enquiries" copy="Adjust the filters or wait for a new message from the contact form." />}
      </section>

      {selected && <Modal title={`Enquiry ${selected.id}`} onClose={() => setSelectedId(null)}>
        <div className="order-detail-head"><div><StatusBadge status={selected.status} /><span className={`record-label ${selected.isDemo ? "is-demo" : ""}`}>{selected.isDemo ? "Sample record" : "Website enquiry"}</span></div>{readOnly ? <div className="admin-status-editor"><label className="admin-inline-field">Try status<select value={statusDraft ?? selected.status} onChange={(event) => setStatusDraft(event.target.value as EnquiryStatus)}>{ENQUIRY_STATUSES.map((value) => <option key={value}>{value}</option>)}</select></label><button type="button" className="admin-button admin-button--primary" disabled={statusDraft === selected.status} onClick={() => changeStatus(selected, statusDraft ?? selected.status)}>Update Status</button></div> : <label className="admin-inline-field">Update status<select value={selected.status} onChange={(event) => changeStatus(selected, event.target.value as EnquiryStatus)}>{ENQUIRY_STATUSES.map((value) => <option key={value}>{value}</option>)}</select></label>}</div>
        <div className="enquiry-detail-message"><span><MessageSquare size={15} />Message</span><p>{selected.message}</p></div>
        <div className="admin-detail-grid admin-detail-grid--two"><div><span>Guest</span><strong>{selected.name}</strong><a href={`mailto:${selected.email}`}><Mail size={13} />{selected.email}</a><a href={`tel:${selected.phone.replace(/[^+\d]/g, "")}`}>{selected.phone}</a></div><div><span>Received</span><strong>{formatDateTime(selected.createdAt)}</strong><p>Reference {selected.id}</p></div></div>
        <div className="admin-detail-actions"><button type="button" className="admin-button admin-button--primary" onClick={() => changeStatus(selected, "Read")} disabled={selected.status === "Read"}><CheckCircle2 size={15} />Mark as Read</button><button type="button" className="admin-button admin-button--ghost" onClick={() => changeStatus(selected, "Resolved")} disabled={selected.status === "Resolved"}>Mark as Resolved</button></div>
      </Modal>}
    </>
  );
}
