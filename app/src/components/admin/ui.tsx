import type { ComponentType, ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import type { Tone } from './format';

export function StatusPill({ tone, children }: { tone: Tone; children: ReactNode }) {
  return <span className={`admin-status ${tone}`}><span aria-hidden="true" />{children}</span>;
}

export function EmptyState({ icon: Icon, title, text, action }: { icon: ComponentType<{ size?: number }>; title: string; text?: string; action?: ReactNode }) {
  return <div className="admin-empty"><div className="admin-empty-icon"><Icon size={22} /></div><h3>{title}</h3>{text && <p>{text}</p>}{action}</div>;
}

export function Pagination({ page, pages, disabled, onChange, label }: { page: number; pages: number; disabled?: boolean; onChange: (page: number) => void; label: string }) {
  if (pages <= 1) return null;
  return <footer className="admin-pagination">
    <span>Page {page} of {pages}</span>
    <div>
      <button className="admin-icon-button" aria-label={`Previous ${label} page`} disabled={disabled || page <= 1} onClick={() => onChange(page - 1)}><ChevronLeft size={16} /></button>
      <button className="admin-icon-button" aria-label={`Next ${label} page`} disabled={disabled || page >= pages} onClick={() => onChange(page + 1)}><ChevronRight size={16} /></button>
    </div>
  </footer>;
}

export function SelectionBar({ count, noun, onDelete, onClear }: { count: number; noun: string; onDelete: () => void; onClear: () => void }) {
  if (!count) return null;
  return <div className="admin-selection-bar" role="region" aria-label="Selection">
    <span><strong>{count}</strong> {noun}{count === 1 ? '' : 's'} selected</span>
    <div>
      <button className="admin-button ghost sm" onClick={onClear}>Clear</button>
      <button className="admin-button danger sm" onClick={onDelete}>Delete {count} selected</button>
    </div>
  </div>;
}
