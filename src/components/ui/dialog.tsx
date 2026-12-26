'use client';

import { type ReactNode, useEffect, useRef } from 'react';
import { Icon } from './icons';

/** A window on top of the page. The browser's own <dialog> handles focus and the Escape key. */
export function Dialog({ open, onClose, title, children, wide, hideTitle }: {
  open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean; hideTitle?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className={`m-auto max-h-[86dvh] w-[calc(100vw-1.5rem)] overflow-hidden rounded-lg border border-line-strong bg-ink-1 p-0 text-text backdrop:bg-black/60 max-sm:mt-3 ${wide ? 'max-w-3xl' : 'max-w-lg'}`}
    >
      {open && (
        <div className="flex max-h-[86dvh] flex-col">
          {!hideTitle && (
            <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-3">
              <h2 className="text-lg">{title}</h2>
              <button type="button" className="btn btn-quiet btn-icon -mr-2" onClick={onClose} aria-label="Close"><Icon name="close" /></button>
            </div>
          )}
          <div className="overflow-y-auto">{children}</div>
        </div>
      )}
    </dialog>
  );
}
