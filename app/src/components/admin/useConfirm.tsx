import { useCallback, useRef, useState } from 'react';
import * as AlertDialog from '@radix-ui/react-alert-dialog';

type ConfirmOptions = { title: string; description?: string; confirmLabel: string; danger?: boolean };

/** Promise-based replacement for window.confirm, rendered as an accessible alert dialog. */
export function useConfirm() {
  const [options, setOptions] = useState<ConfirmOptions | null>(null);
  const resolver = useRef<((value: boolean) => void) | null>(null);
  const settle = useCallback((value: boolean) => {
    resolver.current?.(value);
    resolver.current = null;
    setOptions(null);
  }, []);
  const confirm = useCallback((next: ConfirmOptions) => new Promise<boolean>(resolve => {
    resolver.current?.(false);
    resolver.current = resolve;
    setOptions(next);
  }), []);
  const dialog = <AlertDialog.Root open={!!options} onOpenChange={open => { if (!open) settle(false); }}>
    <AlertDialog.Portal>
      <AlertDialog.Overlay className="admin-dialog-overlay" />
      <AlertDialog.Content className="admin-confirm admin-workspace">
        <AlertDialog.Title>{options?.title}</AlertDialog.Title>
        <AlertDialog.Description className={options?.description ? '' : 'sr-only'}>{options?.description || options?.title}</AlertDialog.Description>
        <div className="admin-confirm-actions">
          <AlertDialog.Cancel className="admin-button secondary">Cancel</AlertDialog.Cancel>
          <AlertDialog.Action className={`admin-button ${options?.danger ? 'danger' : 'primary'}`} onClick={() => settle(true)}>{options?.confirmLabel}</AlertDialog.Action>
        </div>
      </AlertDialog.Content>
    </AlertDialog.Portal>
  </AlertDialog.Root>;
  return { confirm, dialog };
}
