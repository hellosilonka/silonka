import { ArrowRight, Check, ShoppingBag } from 'lucide-react';
import type { AdminOrder } from '@/lib/types';
import { EmptyState, StatusPill } from './ui';
import { formatDate, formatMoney, paymentState, shortId } from './format';

export type DashboardSummary = { totalOrders: number; pendingOrders: number; revenue: number; products: number; inStock: number; bulkOrders: number; pendingBulk: number; awaitingFulfillment?: number };
type Props = { summary: DashboardSummary; orders: AdminOrder[]; onNavigate: (tab: 'products' | 'orders' | 'bulkorders') => void };

export default function AdminOverview({ summary, orders, onNavigate }: Props) {
  const toFulfil = summary.awaitingFulfillment ?? 0;
  const outOfStock = Math.max(0, summary.products - summary.inStock);
  const availability = summary.products ? Math.round(summary.inStock / summary.products * 100) : 0;
  const stats = [
    { label: 'Revenue', value: formatMoney(summary.revenue, 'USD'), hint: 'Paid orders, all time' },
    { label: 'Orders', value: summary.totalOrders.toLocaleString('en-US'), hint: `${summary.pendingOrders} awaiting payment` },
    { label: 'To fulfil', value: toFulfil.toLocaleString('en-US'), hint: 'Paid, not yet delivered' },
    { label: 'Bulk enquiries', value: summary.pendingBulk.toLocaleString('en-US'), hint: `To review · ${summary.bulkOrders} in total` },
  ];
  const attention = [
    { label: 'Orders to fulfil', count: toFulfil, tab: 'orders' as const },
    { label: 'Bulk enquiries to review', count: summary.pendingBulk, tab: 'bulkorders' as const },
    { label: 'Products out of stock', count: outOfStock, tab: 'products' as const },
  ];

  return <div className="adm-overview">
    <section className="adm-stats" aria-label="Key figures">
      {stats.map(stat => <article key={stat.label} className="adm-stat"><p>{stat.label}</p><strong>{stat.value}</strong><span>{stat.hint}</span></article>)}
    </section>

    <div className="adm-overview-grid">
      <section className="admin-panel">
        <header className="admin-panel-header"><h2>Recent orders</h2><button className="admin-text-button" onClick={() => onNavigate('orders')}>View all orders <ArrowRight size={14} /></button></header>
        {orders.length ? <div className="admin-table-wrap"><table className="admin-table">
          <thead><tr><th>Order</th><th>Customer</th><th>Payment</th><th className="num">Total</th></tr></thead>
          <tbody>{orders.slice(0, 5).map(order => {
            const payment = paymentState(order);
            return <tr key={order._id}>
              <td><span className="admin-cell-primary mono">{shortId(order._id)}</span><span className="admin-cell-secondary">{formatDate(order.createdAt)}</span></td>
              <td><span className="admin-cell-primary">{order.user?.name || order.shippingAddress?.fullName || 'Guest'}</span><span className="admin-cell-secondary">{order.shippingAddress?.country || order.user?.email || ''}</span></td>
              <td><StatusPill tone={payment.tone}>{payment.label}</StatusPill></td>
              <td className="num"><span className="admin-cell-primary">{order.currency ? formatMoney(order.totalPrice, order.currency) : <span title="Currency not recorded">{formatMoney(order.totalPrice)}</span>}</span></td>
            </tr>;
          })}</tbody>
        </table></div> : <EmptyState icon={ShoppingBag} title="No orders yet" text="Orders appear here as soon as a customer starts checkout." />}
      </section>

      <div className="adm-overview-side">
        <section className="admin-panel">
          <header className="admin-panel-header"><h2>Needs attention</h2></header>
          <ul className="adm-attention">
            {attention.map(item => <li key={item.label}><button onClick={() => onNavigate(item.tab)}>
              <span>{item.label}</span>
              {item.count > 0 ? <span className="adm-attention-count">{item.count}</span> : <span className="adm-attention-clear"><Check size={14} /> None</span>}
              <ArrowRight size={15} aria-hidden="true" />
            </button></li>)}
          </ul>
        </section>
        <section className="admin-panel adm-stock">
          <header className="admin-panel-header"><h2>Stock</h2><button className="admin-text-button" onClick={() => onNavigate('products')}>Manage <ArrowRight size={14} /></button></header>
          <div className="adm-stock-body">
            <p><strong>{summary.inStock}</strong> of {summary.products} products in stock</p>
            <div className="adm-meter" role="meter" aria-label="Products in stock" aria-valuenow={availability} aria-valuemin={0} aria-valuemax={100}><span style={{ width: `${availability}%` }} /></div>
          </div>
        </section>
      </div>
    </div>
  </div>;
}
