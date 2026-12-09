import type { AdminOrder } from '@/lib/types';

export type Tone = 'positive' | 'warning' | 'negative' | 'info' | 'neutral';

export function formatMoney(amount: number, currency?: string) {
  const value = Number(amount || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return currency ? `${currency} ${value}` : value;
}

export function formatDate(value?: string, withYear = true) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', ...(withYear ? { year: 'numeric' } : {}) });
}

export const shortId = (id: string) => `#${id.slice(-8).toUpperCase()}`;

const BASE_URL = import.meta.env.PROD ? '' : 'http://localhost:5000';
export const imageSrc = (url?: string) => !url ? '' : url.startsWith('/uploads') ? `${BASE_URL}${url}` : url;

export function paymentState(order: AdminOrder): { label: string; tone: Tone } {
  if (order.isPaid) return { label: 'Paid', tone: 'positive' };
  switch (order.paymentStatus) {
    case 'chargedback': return { label: 'Chargeback', tone: 'negative' };
    case 'failed': return { label: 'Failed', tone: 'negative' };
    case 'cancelled': case 'canceled': return { label: 'Cancelled', tone: 'neutral' };
    default: return { label: 'Awaiting payment', tone: 'neutral' };
  }
}

export function fulfilmentState(order: AdminOrder): { label: string; tone: Tone } {
  if (order.isDelivered) return { label: 'Delivered', tone: 'positive' };
  if (order.dhl?.shipmentCreating || order.dhl?.pickupCreating) return { label: 'Check with DHL', tone: 'warning' };
  if (order.dhl?.pickupConfirmed) return { label: 'Pickup booked', tone: 'info' };
  if (order.dhl?.shipmentCreated) return { label: 'Label created', tone: 'info' };
  if (order.isPaid) return { label: 'To ship', tone: 'warning' };
  return { label: 'Not started', tone: 'neutral' };
}
