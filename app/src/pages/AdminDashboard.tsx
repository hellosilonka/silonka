import type { AdminProduct, AdminOrder, Category, BulkOrder, Blog } from '@/lib/types';
import type { UserInfo } from '@/context/AuthContext';
import { useAuth } from '@/context/AuthContext';
import { useState, useEffect, useRef, useCallback, lazy, Suspense } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
    errorMessage, getProducts, getOrders, deleteProduct,
    getCategories, createCategory, deleteCategory,
    getBulkOrders, updateBulkOrderStatus, deleteBulkOrdersBulk,
    markOrderDelivered, deleteOrdersBulk,
    getUsers, deleteUser, updateUser,
    getBlogs, createBlog, updateBlog, deleteBlog,
    getDashboardSummary, createDHLShipment, scheduleDHLPickup, getShippingLabel,
} from '@/lib/api';
import { AlertCircle, Check, Loader2, Plus, X } from 'lucide-react';
import AdminShell, { type AdminTab as Tab } from '@/components/admin/AdminShell';
import AdminOverview, { type DashboardSummary } from '@/components/admin/AdminOverview';
import ProductCatalog from '@/components/admin/ProductCatalog';
import AdminOrders from '@/components/admin/AdminOrders';
import AdminBulkEnquiries from '@/components/admin/AdminBulkEnquiries';
import AdminCustomers from '@/components/admin/AdminCustomers';
import AdminCategories from '@/components/admin/AdminCategories';
import AdminBlog from '@/components/admin/AdminBlog';
import { shortId } from '@/components/admin/format';
import { useConfirm } from '@/components/admin/useConfirm';
const ProductEditor = lazy(() => import('@/components/admin/ProductEditor'));

const validTabs: Tab[] = ['stats', 'products', 'orders', 'categories', 'bulkorders', 'users', 'blog'];
type Paged = 'orders' | 'bulkOrders' | 'users';

export default function AdminDashboard() {
    const [searchParams, setSearchParams] = useSearchParams();
    const requestedTab = searchParams.get('tab') as Tab;
    const activeTab = validTabs.includes(requestedTab) ? requestedTab : 'stats';
    const setActiveTab = useCallback((tab: Tab) => setSearchParams({ tab }), [setSearchParams]);
    const [products, setProducts] = useState<AdminProduct[]>([]);
    const [orders, setOrders] = useState<AdminOrder[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [bulkOrders, setBulkOrders] = useState<BulkOrder[]>([]);
    const [users, setUsers] = useState<UserInfo[]>([]);
    const [blogs, setBlogs] = useState<Blog[]>([]);
    const [pagination, setPagination] = useState({ orders: { page: 1, pages: 1 }, bulkOrders: { page: 1, pages: 1 }, users: { page: 1, pages: 1 } });
    const [selectedOrders, setSelectedOrders] = useState<Set<string>>(new Set());
    const [selectedBulkOrders, setSelectedBulkOrders] = useState<Set<string>>(new Set());
    const [loadingTabs, setLoadingTabs] = useState<Partial<Record<Tab, boolean>>>({ stats: true });
    const [loadErrors, setLoadErrors] = useState<Partial<Record<Tab, string>>>({});
    const loadedTabs = useRef(new Set<Tab>());
    const requests = useRef(new Map<Tab, Promise<boolean>>());
    const pageVersions = useRef({ orders: 0, bulkOrders: 0, users: 0 });
    const loading = !!loadingTabs[activeTab];
    const [recentOrders, setRecentOrders] = useState<AdminOrder[]>([]);
    const [summary, setSummary] = useState<DashboardSummary>({ totalOrders: 0, pendingOrders: 0, revenue: 0, products: 0, inStock: 0, bulkOrders: 0, pendingBulk: 0 });
    const [shippingBusy, setShippingBusy] = useState<string | null>(null);
    const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error'; id: number } | null>(null);
    const [showProductForm, setShowProductForm] = useState(false);
    const [editingProduct, setEditingProduct] = useState<AdminProduct | null>(null);
    const editorTrigger = useRef<HTMLElement | null>(null);
    const [showCategoryForm, setShowCategoryForm] = useState(false);
    const [blogEditor, setBlogEditor] = useState<{ open: boolean; blog: Blog | null }>({ open: false, blog: null });
    const { confirm, dialog: confirmDialog } = useConfirm();

    const navigate = useNavigate();
    const { user, loading: authLoading, logoutUser } = useAuth();

    // ── Data fetching ─────────────────────────────────────────────────────────
    const fetchPage = useCallback(async (tab: Paged, page: number) => {
        const version = ++pageVersions.current[tab];
        const tabKey: Tab = tab === 'bulkOrders' ? 'bulkorders' : tab;
        setLoadingTabs(previous => ({ ...previous, [tabKey]: true }));
        try {
            const data = tab === 'orders' ? await getOrders({ page, limit: 10 }) : tab === 'bulkOrders' ? await getBulkOrders({ page, limit: 10 }) : await getUsers({ page, limit: 10 });
            if (version !== pageVersions.current[tab]) return false;
            if (tab === 'orders') { setOrders(Array.isArray(data) ? data : data.orders || []); setSelectedOrders(new Set()); }
            else if (tab === 'bulkOrders') { setBulkOrders(Array.isArray(data) ? data : data.orders || data.bulkOrders || []); setSelectedBulkOrders(new Set()); }
            else setUsers(Array.isArray(data) ? data : data.users || []);
            setPagination(previous => ({ ...previous, [tab]: { page, pages: Math.max(1, data.pages || 1) } }));
            setLoadErrors(previous => ({ ...previous, [tabKey]: '' }));
            return true;
        } catch (error) {
            if (version === pageVersions.current[tab]) setLoadErrors(previous => ({ ...previous, [tabKey]: errorMessage(error, 'Could not load this section. Please try again.') }));
            return false;
        } finally { if (version === pageVersions.current[tab]) setLoadingTabs(previous => ({ ...previous, [tabKey]: false })); }
    }, []);

    const loadTab = useCallback((tab: Tab, force = false): Promise<boolean> => {
        const inProgress = requests.current.get(tab);
        if (inProgress) return inProgress;
        if (!force && loadedTabs.current.has(tab)) return Promise.resolve(true);
        const request = (async () => {
            setLoadingTabs(previous => ({ ...previous, [tab]: true }));
            setLoadErrors(previous => ({ ...previous, [tab]: '' }));
            try {
                if (tab === 'stats') {
                    const [totals, latest] = await Promise.all([getDashboardSummary(), getOrders({ page: 1, limit: 5 })]);
                    setSummary(totals); setRecentOrders(Array.isArray(latest) ? latest : latest.orders || []);
                } else if (tab === 'products') {
                    const [prods, cats] = await Promise.all([getProducts(), getCategories()]);
                    setProducts(prods); setCategories(cats);
                } else if (tab === 'categories') setCategories(await getCategories());
                else if (tab === 'blog') setBlogs(await getBlogs(true));
                else if (!await fetchPage(tab === 'bulkorders' ? 'bulkOrders' : tab, 1)) return false;
                loadedTabs.current.add(tab);
                return true;
            } catch (error) {
                setLoadErrors(previous => ({ ...previous, [tab]: errorMessage(error, 'Could not load this section. Please try again.') }));
                return false;
            } finally { setLoadingTabs(previous => ({ ...previous, [tab]: false })); requests.current.delete(tab); }
        })();
        requests.current.set(tab, request);
        return request;
    }, [fetchPage]);

    const refresh = useCallback(() => {
        loadedTabs.current.delete('stats');
        return loadTab(activeTab, true);
    }, [activeTab, loadTab]);
    useEffect(() => {
        if (authLoading) return;
        if (!user?.isAdmin) navigate('/admin/login', { replace: true });
        else void loadTab(activeTab);
    }, [navigate, authLoading, user, activeTab, loadTab]);

    const showToast = useCallback((msg: string, type: 'success' | 'error' = 'success') => setToast({ msg, type, id: Date.now() }), []);
    useEffect(() => {
        if (!toast) return;
        const timer = window.setTimeout(() => setToast(current => current?.id === toast.id ? null : current), toast.type === 'success' ? 4000 : 8000);
        return () => window.clearTimeout(timer);
    }, [toast]);
    const changed = () => loadedTabs.current.delete('stats');

    // ── Selection ─────────────────────────────────────────────────────────────
    const toggleIn = (setter: typeof setSelectedOrders) => (id: string) => setter(previous => { const next = new Set(previous); if (next.has(id)) next.delete(id); else next.add(id); return next; });

    const deleteSelectedOrders = async () => {
        const count = selectedOrders.size;
        if (!await confirm({ title: `Delete ${count} order${count === 1 ? '' : 's'}?`, description: 'Deleted orders are removed from reports and cannot be restored.', confirmLabel: 'Delete', danger: true })) return;
        try { await deleteOrdersBulk(Array.from(selectedOrders)); changed(); showToast(`${count} order${count === 1 ? '' : 's'} deleted`); fetchPage('orders', pagination.orders.page); }
        catch (error) { showToast(errorMessage(error, 'Could not delete the orders.'), 'error'); }
    };
    const deleteSelectedEnquiries = async () => {
        const count = selectedBulkOrders.size;
        if (!await confirm({ title: `Delete ${count} enquir${count === 1 ? 'y' : 'ies'}?`, description: 'This cannot be undone.', confirmLabel: 'Delete', danger: true })) return;
        try { await deleteBulkOrdersBulk(Array.from(selectedBulkOrders)); changed(); showToast(`${count} enquir${count === 1 ? 'y' : 'ies'} deleted`); fetchPage('bulkOrders', pagination.bulkOrders.page); }
        catch (error) { showToast(errorMessage(error, 'Could not delete the enquiries.'), 'error'); }
    };

    const handleLogout = async () => { try { await logoutUser(); navigate('/admin/login'); } catch { showToast('Sign out failed. Please try again.', 'error'); } };

    // ── Products ──────────────────────────────────────────────────────────────
    const openNewProduct = async () => {
        editorTrigger.current = document.activeElement as HTMLElement | null;
        setActiveTab('products');
        if (await loadTab('products')) { setEditingProduct(null); setShowProductForm(true); }
    };
    const handleEditProduct = (product: AdminProduct) => { editorTrigger.current = document.activeElement as HTMLElement | null; setEditingProduct(product); setShowProductForm(true); };
    const closeProductEditor = () => {
        setShowProductForm(false); setEditingProduct(null);
        requestAnimationFrame(() => { (editorTrigger.current?.isConnected ? editorTrigger.current : document.querySelector<HTMLElement>('.adm-page-actions .admin-button.primary'))?.focus(); });
    };
    const handleProductSaved = (product: AdminProduct) => {
        setProducts(previous => editingProduct ? previous.map(item => item._id === product._id ? product : item) : [product, ...previous]);
        changed(); closeProductEditor();
        showToast(editingProduct ? 'Product updated' : 'Product created');
    };
    const handleDeleteProduct = async (id: string) => {
        const product = products.find(item => item._id === id);
        if (!await confirm({ title: `Delete ${product?.name || 'this product'}?`, description: 'It will be removed from the shop immediately. This cannot be undone.', confirmLabel: 'Delete product', danger: true })) return;
        try { await deleteProduct(id); setProducts(previous => previous.filter(item => item._id !== id)); changed(); showToast('Product deleted'); }
        catch (error) { showToast(errorMessage(error, 'Could not delete the product.'), 'error'); }
    };

    // ── Blog ──────────────────────────────────────────────────────────────────
    const submitBlog = async (data: FormData, blog: Blog | null) => {
        try {
            if (blog) await updateBlog(blog._id, data); else await createBlog(data);
            showToast(blog ? 'Post updated' : 'Post created');
            setBlogEditor({ open: false, blog: null }); void loadTab('blog', true);
            return true;
        } catch (error) { showToast(errorMessage(error, 'Could not save the post.'), 'error'); return false; }
    };
    const handleDeleteBlog = async (blog: Blog) => {
        if (!await confirm({ title: `Delete “${blog.title}”?`, description: 'The post will be removed from the blog. This cannot be undone.', confirmLabel: 'Delete post', danger: true })) return;
        try { await deleteBlog(blog._id); setBlogs(previous => previous.filter(item => item._id !== blog._id)); showToast('Post deleted'); }
        catch (error) { showToast(errorMessage(error, 'Could not delete the post.'), 'error'); }
    };

    // ── Categories ────────────────────────────────────────────────────────────
    const handleCreateCategory = async (category: { name: string; description: string }) => {
        try { await createCategory(category); showToast('Category created'); setShowCategoryForm(false); loadedTabs.current.delete('products'); await loadTab('categories', true); return true; }
        catch (error) { showToast(errorMessage(error, 'Could not create the category.'), 'error'); return false; }
    };
    const handleDeleteCategory = async (category: Category) => {
        if (!await confirm({ title: `Delete the ${category.name} category?`, description: 'Products in this category keep their category name until you edit them.', confirmLabel: 'Delete category', danger: true })) return;
        try { await deleteCategory(category._id); showToast('Category deleted'); loadedTabs.current.delete('products'); await loadTab('categories', true); }
        catch (error) { showToast(errorMessage(error, 'Could not delete the category.'), 'error'); }
    };

    // ── Orders ────────────────────────────────────────────────────────────────
    const markDelivered = async (order: AdminOrder) => {
        if (!await confirm({ title: `Mark order ${shortId(order._id)} as delivered?`, confirmLabel: 'Mark delivered' })) return;
        try { await markOrderDelivered(order._id); changed(); showToast('Order marked as delivered'); fetchPage('orders', pagination.orders.page); }
        catch (error) { showToast(errorMessage(error, 'Could not update the order.'), 'error'); }
    };
    const runShipping = async (order: AdminOrder, task: () => Promise<unknown>, success?: string) => {
        if (shippingBusy) return;
        setShippingBusy(order._id);
        try { await task(); if (success) { showToast(success); await fetchPage('orders', pagination.orders.page); } }
        catch (error) { showToast(errorMessage(error, 'The DHL request failed. Please try again.'), 'error'); }
        finally { setShippingBusy(null); }
    };
    const createShipment = async (order: AdminOrder, weightKg: number) => {
        if (!await confirm({ title: `Create a DHL shipment for ${shortId(order._id)}?`, description: `DHL will be booked for a ${weightKg} kg parcel. Carrier charges apply to your DHL account.`, confirmLabel: 'Create shipment' })) return;
        await runShipping(order, () => createDHLShipment(order._id, weightKg), 'DHL shipment created');
    };
    const downloadLabel = (order: AdminOrder) => runShipping(order, async () => {
        const label = await getShippingLabel(order._id);
        const url = URL.createObjectURL(label), link = document.createElement('a');
        link.href = url; link.download = `DHL-${order._id.slice(-8)}.pdf`; link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
    const bookPickup = (order: AdminOrder, date: string) => runShipping(order, () => scheduleDHLPickup(order._id, date), 'DHL pickup booked');

    // ── Bulk enquiries & customers ────────────────────────────────────────────
    const setEnquiryStatus = async (enquiry: BulkOrder, status: 'confirmed' | 'rejected') => {
        try { await updateBulkOrderStatus(enquiry._id, status); changed(); showToast(status === 'confirmed' ? `Enquiry from ${enquiry.companyName} confirmed` : `Enquiry from ${enquiry.companyName} declined`); fetchPage('bulkOrders', pagination.bulkOrders.page); }
        catch (error) { showToast(errorMessage(error, 'Could not update the enquiry.'), 'error'); }
    };
    const toggleAdmin = async (account: UserInfo) => {
        const ok = await confirm(account.isAdmin
            ? { title: `Remove admin access from ${account.name}?`, description: 'They will keep their customer account but can no longer open this dashboard.', confirmLabel: 'Remove access', danger: true }
            : { title: `Give ${account.name} admin access?`, description: 'Admins can change products, orders, customers and other admins.', confirmLabel: 'Give access' });
        if (!ok) return;
        try { await updateUser(account._id, { isAdmin: !account.isAdmin }); showToast(account.isAdmin ? 'Admin access removed' : 'Admin access granted'); fetchPage('users', pagination.users.page); }
        catch (error) { showToast(errorMessage(error, 'Could not update the account.'), 'error'); }
    };
    const removeUser = async (account: UserInfo) => {
        if (!await confirm({ title: `Delete ${account.name}'s account?`, description: 'They will no longer be able to sign in. This cannot be undone.', confirmLabel: 'Delete account', danger: true })) return;
        try { await deleteUser(account._id); showToast('Account deleted'); fetchPage('users', pagination.users.page); }
        catch (error) { showToast(errorMessage(error, 'Could not delete the account.'), 'error'); }
    };

    if (authLoading || !user?.isAdmin) return <div className="admin-workspace admin-loading full" role="status"><Loader2 className="animate-spin" size={20} /> Loading…</div>;

    const actions = activeTab === 'stats' || activeTab === 'products'
        ? <button className="admin-button primary" onClick={openNewProduct}><Plus size={15} />Add product</button>
        : activeTab === 'categories' ? (showCategoryForm ? null : <button className="admin-button primary" onClick={() => setShowCategoryForm(true)}><Plus size={15} />Add category</button>)
        : activeTab === 'blog' ? <button className="admin-button primary" onClick={() => setBlogEditor({ open: true, blog: null })}><Plus size={15} />New post</button>
        : null;

    return <AdminShell activeTab={activeTab} onNavigate={setActiveTab} name={user.name || 'Administrator'} email={user.email} counts={{ orders: summary.awaitingFulfillment || 0, bulkorders: summary.pendingBulk }} loading={loading} onRefresh={() => void refresh()} onLogout={handleLogout} actions={actions}>
        {toast && <div role={toast.type === 'error' ? 'alert' : 'status'} className={`admin-toast ${toast.type}`}>
            {toast.type === 'success' ? <Check size={16} /> : <AlertCircle size={16} />}<span>{toast.msg}</span><button aria-label="Dismiss notification" onClick={() => setToast(null)}><X size={15} /></button>
        </div>}
        {loading ? <div className="admin-loading" role="status"><Loader2 size={20} className="animate-spin" /> Loading…</div>
            : loadErrors[activeTab] ? <div className="admin-alert error block" role="alert"><AlertCircle size={18} /><div><strong>This page could not be loaded</strong><p>{loadErrors[activeTab]}</p></div><button className="admin-button secondary sm" onClick={() => void refresh()}>Try again</button></div>
            : <>
                {activeTab === 'stats' && <AdminOverview summary={summary} orders={recentOrders} onNavigate={setActiveTab} />}
                {activeTab === 'products' && <ProductCatalog products={products} categories={categories} onAdd={openNewProduct} onEdit={handleEditProduct} onDelete={handleDeleteProduct} />}
                {activeTab === 'orders' && <AdminOrders orders={orders} page={pagination.orders.page} pages={pagination.orders.pages} loading={loading} busyId={shippingBusy}
                    selected={selectedOrders} onToggle={toggleIn(setSelectedOrders)} onToggleAll={() => setSelectedOrders(previous => previous.size === orders.length ? new Set() : new Set(orders.map(order => order._id)))}
                    onClearSelection={() => setSelectedOrders(new Set())} onDeleteSelected={deleteSelectedOrders} onPage={page => void fetchPage('orders', page)}
                    onShip={createShipment} onLabel={downloadLabel} onPickup={bookPickup} onMarkDelivered={markDelivered} />}
                {activeTab === 'bulkorders' && <AdminBulkEnquiries enquiries={bulkOrders} page={pagination.bulkOrders.page} pages={pagination.bulkOrders.pages} loading={loading}
                    selected={selectedBulkOrders} onToggle={toggleIn(setSelectedBulkOrders)} onClearSelection={() => setSelectedBulkOrders(new Set())} onDeleteSelected={deleteSelectedEnquiries}
                    onPage={page => void fetchPage('bulkOrders', page)} onStatus={setEnquiryStatus} />}
                {activeTab === 'users' && <AdminCustomers users={users} currentUserId={user._id} page={pagination.users.page} pages={pagination.users.pages} loading={loading} onPage={page => void fetchPage('users', page)} onToggleAdmin={toggleAdmin} onDelete={removeUser} />}
                {activeTab === 'categories' && <AdminCategories categories={categories} formOpen={showCategoryForm} onOpenForm={() => setShowCategoryForm(true)} onCloseForm={() => setShowCategoryForm(false)} onCreate={handleCreateCategory} onDelete={handleDeleteCategory} />}
                {activeTab === 'blog' && <AdminBlog blogs={blogs} editor={blogEditor} onNew={() => setBlogEditor({ open: true, blog: null })} onEdit={blog => { setBlogEditor({ open: true, blog }); window.scrollTo({ top: 0, behavior: 'smooth' }); }} onCancel={() => setBlogEditor({ open: false, blog: null })} onSubmit={submitBlog} onDelete={handleDeleteBlog} />}
            </>}
        {showProductForm && <Suspense fallback={<div role="status" className="admin-toast"><Loader2 size={16} className="animate-spin" /> Opening editor…</div>}><ProductEditor key={editingProduct?._id || 'new'} product={editingProduct} categories={categories} onCategoryCreated={category => { setCategories(previous => [...previous, category]); loadedTabs.current.delete('categories'); }} onSaved={handleProductSaved} onClose={closeProductEditor} /></Suspense>}
        {confirmDialog}
    </AdminShell>;
}
