'use client';

import Link from 'next/link';
import type { LabMeta } from '@content/labs/types.ts';
import { Icon } from '@/components/ui/icons';
import { useProgress } from '@/lib/progress/store';

type Row = Pick<LabMeta, 'id' | 'title' | 'summary' | 'minutes' | 'engine'>;
const kinds: Record<LabMeta['engine'], string> = { sort: 'Exercise', checklist: 'On your computer', alert: 'Alert desk', encoder: 'Encoder bench', subnet: 'Subnet trainer', terminal: 'Terminal', powershell: 'PowerShell', packets: 'Packet viewer', events: 'Event viewer', python: 'Python', script: 'Bash script', web: 'Web sandbox', siem: 'SIEM console', inbox: 'Phishing inspector', patch: 'Patch board', bench: 'Crypto bench' };

export function LabIndex({ groups }: { groups: { id: string; title: string; labs: Row[] }[] }) {
  const done = useProgress((s) => s.labs);
  return (
    <div className="space-y-12">
      {groups.map((g) => (
        <section key={g.id} aria-labelledby={g.id}>
          <h2 id={g.id} className="mb-3 text-2xl">{g.title}</h2>
          <ul className="divide-y divide-line border-y border-line">
            {g.labs.map((l) => (
              <li key={l.id}>
                <Link href={`/labs/${l.id}/`} className="grid gap-x-6 gap-y-1 py-4 no-underline hover:bg-ink-1 sm:grid-cols-[minmax(0,1fr)_9.5rem_5rem] sm:items-baseline">
                  <span><span className="font-medium">{l.title}</span>{done[l.id]?.doneAt && <Icon name="check" size={18} className="ml-2 inline text-ok" />}<span className="block text-text-2">{l.summary}</span></span>
                  <span className="text-[0.95rem] text-text-2">{kinds[l.engine]}</span><span className="font-mono text-sm text-text-3">{l.minutes} min</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
