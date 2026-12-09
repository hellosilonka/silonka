import { ShieldCheck, ShieldOff, Trash2, Users } from 'lucide-react';
import type { UserInfo } from '@/context/AuthContext';
import { EmptyState, Pagination, StatusPill } from './ui';
import { formatDate } from './format';

type Props = {
  users: UserInfo[]; currentUserId?: string; page: number; pages: number; loading: boolean;
  onPage: (page: number) => void; onToggleAdmin: (user: UserInfo) => void; onDelete: (user: UserInfo) => void;
};

export default function AdminCustomers({ users, currentUserId, page, pages, loading, onPage, onToggleAdmin, onDelete }: Props) {
  if (!users.length) return <section className="admin-panel"><EmptyState icon={Users} title="No customer accounts yet" text="Accounts appear here when customers sign up." /></section>;
  return <section className="admin-panel" aria-label="Customers">
    <div className="admin-table-wrap"><table className="admin-table">
      <thead><tr><th>Name</th><th>Role</th><th>Joined</th><th className="end"><span className="sr-only">Actions</span></th></tr></thead>
      <tbody>{users.map(user => {
        const self = user._id === currentUserId;
        return <tr key={user._id}>
          <td><div className="adm-person"><span className="adm-avatar sm" aria-hidden="true">{(user.name || user.email || '?').slice(0, 1).toUpperCase()}</span><div><span className="admin-cell-primary">{user.name}{self && <span className="admin-muted"> (you)</span>}</span><a className="admin-cell-secondary link" href={`mailto:${user.email}`}>{user.email}</a></div></div></td>
          <td>{user.isAdmin ? <StatusPill tone="info">Admin</StatusPill> : <StatusPill tone="neutral">Customer</StatusPill>}</td>
          <td><span className="admin-cell-secondary">{formatDate(user.createdAt)}</span></td>
          <td className="end"><div className="adm-row-actions end">
            <button className="admin-button ghost sm" disabled={self} title={self ? 'You cannot change your own role' : undefined} onClick={() => onToggleAdmin(user)}>{user.isAdmin ? <><ShieldOff size={14} />Remove admin</> : <><ShieldCheck size={14} />Make admin</>}</button>
            <button className="admin-icon-button danger" disabled={self} aria-label={`Delete ${user.name}`} title={self ? 'You cannot delete your own account' : 'Delete account'} onClick={() => onDelete(user)}><Trash2 size={15} /></button>
          </div></td>
        </tr>;
      })}</tbody>
    </table></div>
    <Pagination page={page} pages={pages} disabled={loading} onChange={onPage} label="customers" />
  </section>;
}
