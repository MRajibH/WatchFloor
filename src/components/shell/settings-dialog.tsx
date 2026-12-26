'use client';

import { type ChangeEvent, useState } from 'react';
import { Dialog } from '@/components/ui/dialog';
import { Icon } from '@/components/ui/icons';
import { makeBackup, readBackup } from '@/lib/progress/backup';
import { dataOnly, useProgress } from '@/lib/progress/store';
import type { Settings } from '@/lib/progress/types';

export function saveFile(name: string, content: BlobPart, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = Object.assign(document.createElement('a'), { href: url, download: name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function Choice<K extends keyof Settings>({ label, name, options }: { label: string; name: K; options: [Settings[K], string][] }) {
  const value = useProgress((s) => s.settings[name]);
  const setSettings = useProgress((s) => s.setSettings);
  return (
    <fieldset>
      <legend className="mb-2 font-medium">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map(([option, text]) => (
          <label key={String(option)} className={`btn has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-signal ${value === option ? 'border-signal bg-signal-soft' : ''}`}>
            <input type="radio" name={name} className="sr-only" checked={value === option} onChange={() => setSettings({ [name]: option })} />
            {value === option && <Icon name="check" size={16} />}
            {text}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function SettingsDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [message, setMessage] = useState<{ text: string; bad?: boolean } | null>(null);
  const [confirming, setConfirming] = useState(false);

  const download = () => {
    const { name, text } = makeBackup(dataOnly(useProgress.getState()), Date.now());
    saveFile(name, text, 'application/json');
    setMessage({ text: `Saved ${name} to your downloads.` });
  };
  const restore = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const result = readBackup(await file.text());
    if (!result.ok) return setMessage({ text: result.problem, bad: true });
    useProgress.getState().replaceAll(result.data);
    setMessage({ text: 'Backup restored. This replaced the progress that was in this browser.' });
  };

  return (
    <Dialog open={open} onClose={onClose} title="Settings">
      <div className="space-y-6 px-5 py-5">
        <Choice label="Theme" name="theme" options={[['dark', 'Dark'], ['light', 'Light'], ['system', 'Same as device']]} />
        <Choice label="Movement" name="motion" options={[['system', 'Same as device'], ['full', 'Full'], ['reduced', 'Still steps']]} />
        <Choice label="Text size" name="textScale" options={[[0.9, 'Small'], [1, 'Normal'], [1.15, 'Large'], [1.3, 'Largest']]} />
        <section className="border-t border-line pt-5">
          <h3 className="mb-1">Your progress</h3>
          <p className="mb-3 text-text-2">Progress is stored only in this browser. Save a backup before you clear browser data or change computers.</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn" onClick={download}><Icon name="download" size={18} />Save a backup</button>
            <label className="btn has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-signal">
              <Icon name="upload" size={18} />Restore a backup
              <input type="file" accept="application/json,.json" className="sr-only" onChange={restore} />
            </label>
          </div>
          <div className="mt-3">
            {confirming ? (
              <div className="rounded-sm border border-hostile bg-hostile-soft p-3">
                <p className="mb-3">This deletes your lessons, notes, review cards, and portfolio text from this browser. It cannot be undone.</p>
                <div className="flex gap-2">
                  <button type="button" className="btn" onClick={() => { useProgress.getState().clearAll(); setConfirming(false); setMessage({ text: 'All progress was deleted from this browser.' }); }}>Delete everything</button>
                  <button type="button" className="btn btn-quiet" onClick={() => setConfirming(false)}>Keep it</button>
                </div>
              </div>
            ) : (
              <button type="button" className="btn btn-quiet -ml-4 text-hostile" onClick={() => setConfirming(true)}>Delete all progress</button>
            )}
          </div>
          <p role="status" className={`mt-3 min-h-6 ${message?.bad ? 'text-hostile' : 'text-ok'}`}>{message?.text}</p>
        </section>
      </div>
    </Dialog>
  );
}
