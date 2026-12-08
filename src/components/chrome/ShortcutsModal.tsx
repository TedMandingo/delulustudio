import React from 'react';
import { Modal } from '../ui/Modal';
import { useAppStore } from '../../store/useAppStore';
import { radius } from '../../theme/tokens';

const shortcuts = [
  { keys: '⌘ / Ctrl + K', label: 'Open Command Palette' },
  { keys: 'G then T', label: 'Go to Today' },
  { keys: 'G then D', label: 'Go to Dashboard' },
  { keys: 'G then P', label: 'Go to Projects' },
  { keys: 'G then C', label: 'Go to Clients' },
  { keys: 'G then I', label: 'Go to Invoices' },
  { keys: '?', label: 'Show Keyboard Shortcuts' },
];

export const ShortcutsModal: React.FC = () => {
  const open = useAppStore((s) => s.shortcutsOpen);
  const setOpen = useAppStore((s) => s.setShortcutsOpen);

  return (
    <Modal open={open} onClose={() => setOpen(false)} title="Keyboard Shortcuts" maxWidth={420}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {shortcuts.map((s) => (
          <div
            key={s.keys}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '6px 0',
              borderBottom: '1px solid var(--hairline)',
            }}
          >
            <span style={{ fontSize: 13.5, fontWeight: 500 }}>{s.label}</span>
            <kbd
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 12,
                padding: '3px 8px',
                borderRadius: radius.xs,
                backgroundColor: 'var(--surface-tint)',
                color: 'var(--type)',
              }}
            >
              {s.keys}
            </kbd>
          </div>
        ))}
      </div>
    </Modal>
  );
};
