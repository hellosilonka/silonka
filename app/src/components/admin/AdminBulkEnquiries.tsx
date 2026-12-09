import { Check, ClipboardList, Mail, X } from 'lucide-react';
import type { BulkOrder } from '@/lib/types';
import { EmptyState, Pagination, SelectionBar, StatusPill } from './ui';
import { formatDate, shortId, type Tone } from './format';

const statusTone: Record<string, Tone> = { pending: 'warning', confirmed: 'positive', rejected: 'neutral' };
const statusLabel: Record<string, string> = { pending: 'To review', confirmed: 'Confirmed', rejected: 'Declined' };

type Props = {
  enquiries: BulkOrder[]; page: number; pages: number; loading: boolean;
  selected: Set<string>; onToggle: (id: string) => void; onClearSelection: () => void; onDeleteSelected: () => void;
  onPage: (page: number) => void; onStatus: (enquiry: BulkOrder, status: 'confirmed' | 'rejected') => void;
};

export default function AdminBulkEnquiries({ enquiries, page, pages, loading, selected, onToggle, onClearSelection, onDeleteSelected, onPage, onStatus }: Props) {
  if (!enquiries.length) return <section className="admin-panel"><EmptyState icon={ClipboardList} title="No bulk enquiries yet" text="Requests sent from the bulk order form will appear here." /></section>;
  return <section className="admin-panel" aria-label="Bulk enquiries">
    <SelectionBar count={selected.size} noun="enquiry" onDelete={onDeleteSelected} onClear={onClearSelection} />
    <ul className="adm-enquiries">{enquiries.map(enquiry => {
      const reply = `mailto:${enquiry.email}?subject=${encodeURIComponent(`Your Silonka bulk enquiry ${shortId(enquiry._id)}`)}`;
      return <li key={enquiry._id} className="adm-enquiry">
        <input type="checkbox" aria-label={`Select enquiry from ${enquiry.companyName}`} checked={selected.has(enquiry._id)} onChange={() => onToggle(enquiry._id)} />
        <div className="adm-enquiry-body">
          <header>
            <div><h3>{enquiry.companyName}</h3>
              <p className="adm-enquiry-contact"><span>{enquiry.contactName}</span>{enquiry.email && <a href={`mailto:${enquiry.email}`}>{enquiry.email}</a>}{enquiry.phone && <a href={`tel:${enquiry.phone}`}>{enquiry.phone}</a>}</p></div>
            <div className="adm-enquiry-meta"><StatusPill tone={statusTone[enquiry.status] || 'neutral'}>{statusLabel[enquiry.status] || enquiry.status}</StatusPill><span>{formatDate(enquiry.createdAt)} · <span className="mono">{shortId(enquiry._id)}</span></span></div>
          </header>
          {!!enquiry.products?.length && <ul className="adm-chips" aria-label="Requested products">{enquiry.products.map((item, index) => <li key={index}>{item.productName}<span className="mono">{item.quantity.toLocaleString('en-US')} units</span></li>)}</ul>}
          {enquiry.notes && <p className="adm-enquiry-notes">{enquiry.notes}</p>}
          <footer>
            <a className="admin-button secondary sm" href={reply}><Mail size={14} />Reply by email</a>
            {enquiry.status === 'pending' && <>
              <button className="admin-button ghost sm" onClick={() => onStatus(enquiry, 'rejected')}><X size={14} />Decline</button>
              <button className="admin-button primary sm" onClick={() => onStatus(enquiry, 'confirmed')}><Check size={14} />Confirm</button>
            </>}
          </footer>
        </div>
      </li>;
    })}</ul>
    <Pagination page={page} pages={pages} disabled={loading} onChange={onPage} label="enquiries" />
  </section>;
}
