'use client';

import { useState } from 'react';
import { pledgeRules } from '@/components/lesson/pledge';
import { saveFile } from '@/components/shell/settings-dialog';
import { Icon } from '@/components/ui/icons';
import { courseIndex, moduleLabel } from '@/lib/content';
import type { ModuleIndex } from '@/lib/content/schema';
import { useProgress } from '@/lib/progress/store';
import type { ProgressData } from '@/lib/progress/types';
import { makePlan } from '@/lib/toolkit/plan';
import { makeZip } from '@/lib/toolkit/zip';

const outline = (m: ModuleIndex) => `## Summary\n\nTwo sentences that a manager understands.\n\n## What I did\n\n\n## Evidence\n\nCommands, screenshots, or log lines that prove it.\n\n## What went wrong, and how I solved it\n\n\n## What should happen next\n\n${m.id === 'm02' ? '\n## Confidence\n\nHigh, medium, or low, and why.\n' : ''}`;
const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function startPiece({ pledge, planner }: Pick<ProgressData, 'pledge' | 'planner'>): string {
  const plan = planner && makePlan(planner.start, planner.hoursPerWeek);
  return [
    '## Study plan', '', plan && planner ? `I started on ${planner.start} with ${planner.hoursPerWeek} hours a week. My goal: ${planner.target}. Planned finish: ${plan.finish.toISOString().slice(0, 10)}.` : 'Not planned yet.', '',
    '## Ethics pledge', '', ...pledgeRules.map((r, i) => `${i + 1}. ${r}`), '', pledge ? `Signed: ${pledge.name}, ${new Date(pledge.at).toISOString().slice(0, 10)}` : 'Not signed yet.', '',
  ].join('\n');
}

export function PortfolioTool() {
  const texts = useProgress((s) => s.portfolio);
  const pledge = useProgress((s) => s.pledge);
  const planner = useProgress((s) => s.planner);
  const setText = useProgress((s) => s.setText);
  const [open, setOpen] = useState<string>('m02');
  const own = courseIndex.filter((m) => m.id !== 'm00');
  const written = own.filter((m) => texts[m.id]?.trim());

  const download = () => {
    const pieces = [{ m: courseIndex[0]!, text: startPiece({ pledge, planner }) }, ...written.map((m) => ({ m, text: texts[m.id]! }))].map(({ m, text }) => ({ m, text, name: `pieces/${m.id}-${slug(m.portfolio.title)}.md` }));
    const readme = `# Security portfolio${pledge ? `\n\n${pledge.name}` : ''}\n\nWork from my training as a security analyst. The company in these pieces, Lanternfish Logistics, is invented.\n\n| Piece | What it shows |\n|---|---|\n${pieces.map((p) => `| [${p.m.portfolio.title}](${p.name}) | ${p.m.outcome} |`).join('\n')}\n`;
    saveFile('security-portfolio.zip', makeZip([{ name: 'README.md', text: readme }, ...pieces.map((p) => ({ name: p.name, text: `# ${p.m.portfolio.title}\n\n${p.text}\n` }))], new Date()), 'application/zip');
  };

  return (
    <div className="space-y-8">
      <div className="panel flex flex-wrap items-center justify-between gap-4 px-5 py-5"><p><span className="font-display text-xl font-semibold">{written.length} {written.length === 1 ? 'piece' : 'pieces'} written</span><span className="block text-text-2">The download is a folder of text files, ready for a GitHub repository.</span></p><button type="button" className="btn btn-go" onClick={download}><Icon name="download" size={18} />Download my portfolio</button></div>
      <p className="flex gap-2.5 text-text-2"><Icon name="alert" className="mt-1 text-signal" />Before you publish anything: no real passwords, no private data, and nothing about a real employer.</p>
      <div className="border-t border-line">
        <div className="border-b border-line py-4"><p className="font-display text-lg font-semibold">{courseIndex[0]!.portfolio.title}</p><p className="mt-1 text-text-2">{pledge ? 'Pledge signed. ' : 'Pledge not signed yet. '}{planner ? 'Study plan saved. ' : 'No study plan yet. '}This piece is put together for you.</p></div>
        {own.map((m) => (
          <div key={m.id} className="border-b border-line">
            <button type="button" aria-expanded={open === m.id} onClick={() => setOpen(open === m.id ? '' : m.id)} className="flex w-full items-baseline gap-4 py-4 text-left"><span className="flex-1"><span className="font-display text-lg font-semibold">{m.portfolio.title}</span><span className="block text-text-2">{moduleLabel(m)}, {m.title}</span></span>{texts[m.id] && <span className="flex items-center gap-1.5 self-center text-ok"><Icon name="check" size={18} />Started</span>}<Icon name="down" className={`self-center ${open === m.id ? 'rotate-180' : ''}`} /></button>
            {open === m.id && <div className="pb-6"><label htmlFor={`p-${m.id}`} className="mb-3 block max-w-[62ch]">{m.portfolio.brief}</label>{texts[m.id] ? <textarea id={`p-${m.id}`} rows={18} className="field font-mono text-[0.92rem]" value={texts[m.id]} onChange={(e) => setText('portfolio', m.id, e.target.value)} /> : <button type="button" id={`p-${m.id}`} className="btn" onClick={() => setText('portfolio', m.id, outline(m))}><Icon name="note" size={18} />Start with an outline</button>}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}
