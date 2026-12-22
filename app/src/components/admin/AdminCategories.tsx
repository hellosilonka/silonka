import { useState } from 'react';
import { Loader2, Tag, Trash2 } from 'lucide-react';
import type { Category } from '@/lib/types';
import { EmptyState } from './ui';

type Props = {
  categories: Category[]; formOpen: boolean; onOpenForm: () => void; onCloseForm: () => void;
  onCreate: (category: { name: string; description: string }) => Promise<boolean>; onDelete: (category: Category) => void;
};

export default function AdminCategories({ categories, formOpen, onOpenForm, onCloseForm, onCreate, onDelete }: Props) {
  const [form, setForm] = useState({ name: '', description: '' });
  const [busy, setBusy] = useState(false);
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.name.trim() || busy) return;
    setBusy(true);
    try { if (await onCreate({ name: form.name.trim(), description: form.description.trim() })) setForm({ name: '', description: '' }); }
    finally { setBusy(false); }
  };

  return <div className="adm-stack">
    {formOpen && <form className="admin-panel adm-inline-form" onSubmit={submit}>
      <header className="admin-panel-header"><h2>New category</h2></header>
      <div className="adm-form-grid">
        <div className="admin-field"><label htmlFor="category-name">Name</label><input id="category-name" className="admin-input" required autoFocus maxLength={100} placeholder="e.g. Ceylon Cinnamon" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
        <div className="admin-field"><label htmlFor="category-description">Description <span className="admin-muted">Optional</span></label><input id="category-description" className="admin-input" maxLength={300} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></div>
      </div>
      <footer className="adm-form-footer"><button type="button" className="admin-button secondary" disabled={busy} onClick={onCloseForm}>Cancel</button><button type="submit" className="admin-button primary" disabled={busy || !form.name.trim()}>{busy && <Loader2 size={15} className="animate-spin" />}Create category</button></footer>
    </form>}

    <section className="admin-panel" aria-label="Categories">
      {categories.length ? <div className="admin-table-wrap"><table className="admin-table">
        <thead><tr><th>Name</th><th>Description</th><th>URL slug</th><th className="end"><span className="sr-only">Actions</span></th></tr></thead>
        <tbody>{categories.map(category => <tr key={category._id}>
          <td><span className="admin-cell-primary">{category.name}</span></td>
          <td><span className="admin-cell-secondary wrap">{category.description || '—'}</span></td>
          <td><span className="admin-cell-secondary mono">/{category.slug}</span></td>
          <td className="end"><button className="admin-icon-button danger" aria-label={`Delete category ${category.name}`} title="Delete category" onClick={() => onDelete(category)}><Trash2 size={15} /></button></td>
        </tr>)}</tbody>
      </table></div> : <EmptyState icon={Tag} title="No categories yet" text="Create a category before adding products." action={!formOpen && <button className="admin-button secondary" onClick={onOpenForm}>Add category</button>} />}
    </section>
  </div>;
}
