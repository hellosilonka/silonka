import { Fragment, useState } from 'react';
import { AlertTriangle, ChevronDown, Download, ShoppingBag, Truck } from 'lucide-react';
import type { AdminOrder } from '@/lib/types';
import { EmptyState, Pagination, SelectionBar, StatusPill } from './ui';
import { formatDate, formatMoney, fulfilmentState, paymentState, shortId } from './format';

type Props = {
  orders: AdminOrder[]; page: number; pages: number; loading: boolean; busyId: string | null;
  selected: Set<string>; onToggle: (id: string) => void; onToggleAll: () => void; onClearSelection: () => void; onDeleteSelected: () => void;
  onPage: (page: number) => void; onShip: (order: AdminOrder, weightKg: number) => void; onLabel: (order: AdminOrder) => void;
  onPickup: (order: AdminOrder, date: string) => void; onMarkDelivered: (order: AdminOrder) => void;
};

export default function AdminOrders({ orders, page, pages, loading, busyId, selected, onToggle, onToggleAll, onClearSelection, onDeleteSelected, onPage, onShip, onLabel, onPickup, onMarkDelivered }: Props) {
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [weights, setWeights] = useState<Record<string, string>>({});
  const [pickupDates, setPickupDates] = useState<Record<string, string>>({});
  const today = new Date().toISOString().slice(0, 10);
  const toggleExpanded = (id: string) => setExpanded(previous => { const next = new Set(previous); if (next.has(id)) next.delete(id); else next.add(id); return next; });
  const busy = !!busyId;

  if (!orders.length) return <section className="admin-panel"><EmptyState icon={ShoppingBag} title="No orders yet" text="Orders appear here as soon as a customer starts checkout." /></section>;

  return <section className="admin-panel" aria-label="Orders">
    <SelectionBar count={selected.size} noun="order" onDelete={onDeleteSelected} onClear={onClearSelection} />
    <div className="admin-table-wrap"><table className="admin-table adm-orders">
      <thead><tr>
        <th className="check"><input type="checkbox" aria-label="Select all orders on this page" checked={selected.size === orders.length} onChange={onToggleAll} /></th>
        <th>Order</th><th>Customer</th><th className="num">Total</th><th>Payment</th><th>Shipping</th><th>Next step</th><th><span className="sr-only">Details</span></th>
      </tr></thead>
      <tbody>{orders.map(order => {
        const payment = paymentState(order), fulfilment = fulfilmentState(order), open = expanded.has(order._id);
        const canShip = order.isPaid && !order.dhl?.shipmentCreated && !order.dhl?.shipmentCreating;
        const weight = order.shippingWeightKg || Number(weights[order._id]);
        const address = order.shippingAddress;
        const detailId = `order-detail-${order._id}`;
        return <Fragment key={order._id}>
          <tr className={open ? 'is-open' : ''} aria-selected={selected.has(order._id)}>
            <td className="check"><input type="checkbox" aria-label={`Select order ${shortId(order._id)}`} checked={selected.has(order._id)} onChange={() => onToggle(order._id)} /></td>
            <td><span className="admin-cell-primary mono">{shortId(order._id)}</span><span className="admin-cell-secondary">{formatDate(order.createdAt)}</span></td>
            <td><span className="admin-cell-primary">{order.user?.name || address?.fullName || 'Guest'}</span><span className="admin-cell-secondary">{[address?.city, address?.country].filter(Boolean).join(', ') || order.user?.email}</span></td>
            <td className="num"><span className="admin-cell-primary">{order.currency ? formatMoney(order.totalPrice, order.currency) : <span title="Currency not recorded">{formatMoney(order.totalPrice)}</span>}</span><span className="admin-cell-secondary">{order.orderItems?.reduce((sum, item) => sum + item.qty, 0) || 0} items</span></td>
            <td><StatusPill tone={payment.tone}>{payment.label}</StatusPill></td>
            <td><StatusPill tone={fulfilment.tone}>{fulfilment.label}</StatusPill></td>
            <td><div className="adm-row-actions">
              {canShip && !order.shippingWeightKg && <input className="admin-input sm adm-weight" aria-label={`Packed weight in kg for order ${shortId(order._id)}`} type="number" min="0.001" max="70" step="0.001" placeholder="kg" value={weights[order._id] || ''} onChange={e => setWeights(previous => ({ ...previous, [order._id]: e.target.value }))} />}
              {canShip && <button className="admin-button secondary sm" disabled={busy || !weight} onClick={() => onShip(order, weight)}><Truck size={14} />Create DHL shipment</button>}
              {order.dhl?.shipmentCreated && <button className="admin-button secondary sm" disabled={busy} onClick={() => onLabel(order)} aria-label={`Download DHL label for order ${shortId(order._id)}`}><Download size={14} />Label</button>}
              {order.isPaid && !order.isDelivered && <button className="admin-button ghost sm" disabled={busy} onClick={() => onMarkDelivered(order)}>Mark delivered</button>}
              {!order.isPaid && <span className="admin-muted">—</span>}
            </div></td>
            <td className="end"><button className="admin-button ghost sm adm-expand" aria-expanded={open} aria-controls={detailId} onClick={() => toggleExpanded(order._id)}>Details<ChevronDown size={14} /></button></td>
          </tr>
          {open && <tr className="adm-detail-row" id={detailId}><td colSpan={8}><div className="adm-order-detail">
            <div><h3>Ship to</h3>{address ? <address>
              <strong>{address.fullName}</strong>
              <span>{[address.address, address.address2, address.city, address.state, address.postalCode].filter(Boolean).join(', ')}</span>
              <span>{address.country}</span>
              {address.phone && <a href={`tel:${address.phone}`}>{address.phone}</a>}
              {order.user?.email && <a href={`mailto:${order.user.email}`}>{order.user.email}</a>}
            </address> : <p className="admin-muted">No address recorded.</p>}</div>
            <div><h3>Items</h3>{order.orderItems?.length ? <ul className="adm-items">{order.orderItems.map((item, index) => <li key={index}><span>{item.name}{item.variant && <span className="admin-muted"> · {item.variant}</span>}</span><span className="mono">× {item.qty}</span></li>)}</ul> : <p className="admin-muted">No items recorded.</p>}</div>
            <div><h3>Shipping</h3>
              <dl className="adm-facts">
                <div><dt>Packed weight</dt><dd>{order.shippingWeightKg ? `${order.shippingWeightKg} kg` : '—'}</dd></div>
                <div><dt>DHL AWB</dt><dd className="mono">{order.dhl?.awbNumber || '—'}</dd></div>
              </dl>
              {(order.dhl?.shipmentCreating || order.dhl?.pickupCreating) && <p className="admin-note warning"><AlertTriangle size={15} />The last DHL request may have gone through. Check DHL before retrying.</p>}
              {order.dhl?.shipmentCreated && order.isPaid && !order.dhl.pickupConfirmed && !order.dhl.pickupCreating && <div className="adm-pickup">
                <label htmlFor={`pickup-${order._id}`}>Pickup date</label>
                <div><input id={`pickup-${order._id}`} className="admin-input sm" type="date" min={today} value={pickupDates[order._id] || ''} onChange={e => setPickupDates(previous => ({ ...previous, [order._id]: e.target.value }))} />
                  <button className="admin-button secondary sm" disabled={busy || !pickupDates[order._id]} onClick={() => onPickup(order, pickupDates[order._id])}>Book pickup</button></div>
              </div>}
              {!order.isPaid && <p className="admin-muted">Shipping opens once payment is confirmed.</p>}
            </div>
          </div></td></tr>}
        </Fragment>;
      })}</tbody>
    </table></div>
    <Pagination page={page} pages={pages} disabled={loading} onChange={onPage} label="orders" />
  </section>;
}
