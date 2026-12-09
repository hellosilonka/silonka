import { useDeferredValue, useMemo, useState } from 'react';
import { ArrowUpRight, Package, Pencil, Search, Trash2, X } from 'lucide-react';
import type { AdminProduct, Category } from '@/lib/types';
import { EmptyState, Pagination, StatusPill } from './ui';
import { formatMoney } from './format';

const PAGE_SIZE = 12;
type Props = { products: AdminProduct[]; categories: Category[]; onAdd: () => void; onEdit: (product: AdminProduct) => void; onDelete: (id: string) => Promise<void> };

export default function ProductCatalog({ products, categories, onAdd, onEdit, onDelete }: Props) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [stock, setStock] = useState('all');
  const [page, setPage] = useState(1);
  const [deleting, setDeleting] = useState<string | null>(null);
  const deferredQuery = useDeferredValue(query.trim().toLowerCase());
  const filtered = useMemo(() => products.filter(product => (!deferredQuery || `${product.name} ${product.category} ${product.weight}`.toLowerCase().includes(deferredQuery)) && (!category || product.category === category) && (stock === 'all' || (stock === 'available') === (product.inStock !== false))), [products, deferredQuery, category, stock]);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE)), currentPage = Math.min(page, pages);
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const clearFilters = () => { setQuery(''); setCategory(''); setStock('all'); setPage(1); };
  const remove = async (id: string) => { if (deleting) return; setDeleting(id); try { await onDelete(id); } finally { setDeleting(null); } };
  const tabs = [['all', 'All'], ['available', 'In stock'], ['unavailable', 'Out of stock']] as const;

  if (!products.length) return <section className="admin-panel"><EmptyState icon={Package} title="No products yet" text="Add your first product with a photo, price and packed weight." action={<button className="admin-button secondary" onClick={onAdd}>Add your first product</button>} /></section>;

  return <section className="admin-panel" aria-label="Product catalogue">
    <div className="adm-toolbar">
      <div className="adm-segmented" role="group" aria-label="Filter by availability">{tabs.map(([value, label]) => <button key={value} type="button" aria-pressed={stock === value} onClick={() => { setStock(value); setPage(1); }}>{label}<span>{products.filter(product => value === 'all' || (value === 'available') === (product.inStock !== false)).length}</span></button>)}</div>
      <div className="adm-toolbar-filters">
        <div className="adm-search"><Search size={15} aria-hidden="true" /><input aria-label="Search products" placeholder="Search products" value={query} onChange={e => { setQuery(e.target.value); setPage(1); }} />{query && <button aria-label="Clear product search" onClick={() => { setQuery(''); setPage(1); }}><X size={14} /></button>}</div>
        <select aria-label="Filter product category" className="admin-input sm" value={category} onChange={e => { setCategory(e.target.value); setPage(1); }}><option value="">All categories</option>{categories.map(item => <option key={item._id} value={item.name}>{item.name}</option>)}</select>
      </div>
    </div>
    {visible.length ? <div className="admin-table-wrap"><table className="admin-table adm-products">
      <thead><tr><th>Product</th><th>Category</th><th className="num">Price</th><th>Availability</th><th className="end"><span className="sr-only">Actions</span></th></tr></thead>
      <tbody>{visible.map(product => <tr key={product._id}>
        <td><div className="adm-product"><div className="adm-thumb lg">{product.image ? <img src={product.image} alt="" loading="lazy" /> : <Package size={18} />}</div><div><button className="admin-cell-primary adm-link" onClick={() => onEdit(product)}>{product.name}</button><span className="admin-cell-secondary">{product.weight}{!!product.variations?.length && ` · ${product.variations.length} ${product.variations.length === 1 ? 'option' : 'options'}`}</span></div></div></td>
        <td data-label="Category"><span className="admin-cell-secondary">{product.category}</span></td>
        <td data-label="Price" className="num"><span className="admin-cell-primary">{formatMoney(product.price, 'USD')}</span>{product.priceIsSample && <span className="admin-cell-secondary warn">Sample price</span>}</td>
        <td data-label="Availability">{product.inStock !== false ? <StatusPill tone="positive">In stock</StatusPill> : <StatusPill tone="neutral">Out of stock</StatusPill>}</td>
        <td className="end"><div className="adm-row-actions end">
          <a className="admin-icon-button" aria-label={`View ${product.name} in shop`} title="View in shop" href={`/product/${product._id}`} target="_blank" rel="noreferrer"><ArrowUpRight size={15} /></a>
          <button className="admin-icon-button" aria-label={`Edit ${product.name}`} title="Edit product" onClick={() => onEdit(product)}><Pencil size={15} /></button>
          <button className="admin-icon-button danger" disabled={!!deleting} aria-label={`Delete ${product.name}`} title="Delete product" onClick={() => remove(product._id)}><Trash2 size={15} /></button>
        </div></td>
      </tr>)}</tbody>
    </table></div> : <EmptyState icon={Search} title="No products match" text="Try a different search or clear the filters." action={<button className="admin-button secondary" onClick={clearFilters}>Clear filters</button>} />}
    <div className="adm-table-foot"><span>{filtered.length ? `${(currentPage - 1) * PAGE_SIZE + 1}–${Math.min(currentPage * PAGE_SIZE, filtered.length)} of ${filtered.length}` : '0'} products</span><Pagination page={currentPage} pages={pages} onChange={setPage} label="products" /></div>
  </section>;
}
