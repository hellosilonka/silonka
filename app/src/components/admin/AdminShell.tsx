import { useEffect, useState, type ReactNode } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { ArrowUpRight, BookOpen, ClipboardList, LayoutDashboard, LogOut, Menu, Package, RefreshCw, ShoppingBag, Tag, Users, X } from 'lucide-react';
import './admin.css';

export type AdminTab = 'stats' | 'products' | 'orders' | 'categories' | 'bulkorders' | 'users' | 'blog';

const pages: Record<AdminTab, { label: string; title: string; description: string; icon: typeof LayoutDashboard }> = {
  stats: { label: 'Overview', title: 'Overview', description: 'Sales, orders and anything that needs action.', icon: LayoutDashboard },
  orders: { label: 'Orders', title: 'Orders', description: 'Payments, DHL shipments and delivery status.', icon: ShoppingBag },
  bulkorders: { label: 'Bulk enquiries', title: 'Bulk enquiries', description: 'Wholesale requests sent from the bulk order form.', icon: ClipboardList },
  users: { label: 'Customers', title: 'Customers', description: 'Customer accounts and admin access.', icon: Users },
  products: { label: 'Products', title: 'Products', description: 'Products, pack sizes, prices and availability.', icon: Package },
  categories: { label: 'Categories', title: 'Categories', description: 'Groups used for shop filters and product pages.', icon: Tag },
  blog: { label: 'Blog', title: 'Blog', description: 'Articles published on the Silonka blog.', icon: BookOpen },
};

const groups: { label?: string; items: AdminTab[] }[] = [
  { items: ['stats'] },
  { label: 'Sales', items: ['orders', 'bulkorders', 'users'] },
  { label: 'Catalogue', items: ['products', 'categories'] },
  { label: 'Content', items: ['blog'] },
];

type Props = {
  activeTab: AdminTab; onNavigate: (tab: AdminTab) => void; name: string; email?: string;
  counts: Partial<Record<AdminTab, number>>; loading: boolean; onRefresh: () => void; onLogout: () => void;
  actions?: ReactNode; children: ReactNode;
};

export default function AdminShell({ activeTab, onNavigate, name, email, counts, loading, onRefresh, onLogout, actions, children }: Props) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const page = pages[activeTab];

  // The storefront paints a near-black body; give the admin its own canvas so nothing dark shows through.
  useEffect(() => {
    document.documentElement.classList.add('admin-mode');
    return () => document.documentElement.classList.remove('admin-mode');
  }, []);
  useEffect(() => { document.title = `${page.title} · Silonka Admin`; }, [page.title]);

  const go = (tab: AdminTab) => { onNavigate(tab); setMobileOpen(false); };
  const sidebar = <>
    <div className="adm-brand">
      <img src="/logo.png" alt="" width={28} height={28} />
      <div><strong>Silonka</strong><span>Admin</span></div>
    </div>
    <nav aria-label="Admin navigation" className="adm-nav">
      {groups.map((group, index) => <div key={group.label || index} className="adm-nav-group">
        {group.label && <p className="adm-nav-label">{group.label}</p>}
        {group.items.map(id => {
          const item = pages[id], count = counts[id] || 0;
          return <button key={id} className="adm-nav-item" aria-current={activeTab === id ? 'page' : undefined} onClick={() => go(id)}>
            <item.icon size={17} strokeWidth={1.8} /><span>{item.label}</span>
            {count > 0 && <span className="adm-nav-count">{count}<span className="sr-only"> need attention</span></span>}
          </button>;
        })}
      </div>)}
    </nav>
    <div className="adm-sidebar-footer">
      <a href="/" target="_blank" rel="noreferrer" className="adm-nav-item"><ArrowUpRight size={17} strokeWidth={1.8} /><span>View store</span></a>
      <div className="adm-account">
        <span className="adm-avatar" aria-hidden="true">{name.slice(0, 1).toUpperCase()}</span>
        <div><strong>{name}</strong><span>{email || 'Administrator'}</span></div>
        <button className="admin-icon-button ghost" aria-label="Sign out" title="Sign out" onClick={onLogout}><LogOut size={16} /></button>
      </div>
    </div>
  </>;

  return <Dialog.Root open={mobileOpen} onOpenChange={setMobileOpen}>
    <div className="admin-workspace adm-shell">
      <aside className="adm-sidebar adm-sidebar-desktop" data-lenis-prevent>{sidebar}</aside>
      <Dialog.Portal>
        <Dialog.Overlay className="admin-dialog-overlay" />
        <Dialog.Content className="admin-workspace adm-sidebar adm-drawer" aria-describedby={undefined} data-lenis-prevent>
          <Dialog.Title className="sr-only">Store navigation</Dialog.Title>
          <Dialog.Close className="admin-icon-button ghost adm-drawer-close" aria-label="Close navigation"><X size={18} /></Dialog.Close>
          {sidebar}
        </Dialog.Content>
      </Dialog.Portal>
      <div className="adm-main">
        <header className="adm-mobilebar">
          <Dialog.Trigger asChild><button className="admin-icon-button" aria-label="Open navigation"><Menu size={18} /></button></Dialog.Trigger>
          <span className="adm-mobilebar-title">{page.label}</span>
          <button className="admin-icon-button" disabled={loading} onClick={onRefresh} aria-label="Refresh"><RefreshCw size={16} className={loading ? 'animate-spin' : ''} /></button>
        </header>
        <main className="adm-content" id="main-content">
          <header className="adm-page-header">
            <div><h1>{page.title}</h1><p>{page.description}</p></div>
            <div className="adm-page-actions">
              <button className="admin-button secondary adm-page-refresh" disabled={loading} onClick={onRefresh}><RefreshCw size={15} className={loading ? 'animate-spin' : ''} />Refresh</button>
              {actions}
            </div>
          </header>
          {children}
        </main>
      </div>
    </div>
  </Dialog.Root>;
}
