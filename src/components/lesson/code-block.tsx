'use client';

import { type ComponentProps, useRef, useState } from 'react';
import { Icon } from '@/components/ui/icons';

export function CodeBlock({ children, style: _style, ...rest }: ComponentProps<'pre'>) {
  const ref = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(ref.current?.innerText ?? '');
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* The text can still be selected by hand. */
    }
  };
  return (
    <div className="relative max-w-[78ch]">
      <pre ref={ref} {...rest} tabIndex={0} className="overflow-x-auto rounded-md border border-line bg-ink-1 p-4 pr-14 font-mono text-[0.875rem] leading-[1.65]">{children}</pre>
      <button type="button" onClick={copy} aria-label={copied ? 'Copied' : 'Copy code'} className="btn btn-quiet btn-icon absolute top-1.5 right-1.5 min-h-9 min-w-9 bg-ink-1 text-text-2">
        <Icon name={copied ? 'check' : 'copy'} size={18} />
      </button>
    </div>
  );
}
