'use client';

import { useEffect } from 'react';
import { useProgress } from '@/lib/progress/store';

/** Keeps the page in step with the saved theme, motion, and text size. */
export function ApplySettings() {
  const { theme, motion, textScale } = useProgress((s) => s.settings);
  useEffect(() => {
    const light = matchMedia('(prefers-color-scheme: light)');
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => {
      const html = document.documentElement;
      html.dataset.theme = theme === 'system' ? (light.matches ? 'light' : 'dark') : theme;
      html.dataset.motion = motion === 'system' ? (calm.matches ? 'reduced' : 'full') : motion;
      html.style.setProperty('--text-scale', String(textScale));
    };
    apply();
    light.addEventListener('change', apply);
    calm.addEventListener('change', apply);
    return () => {
      light.removeEventListener('change', apply);
      calm.removeEventListener('change', apply);
    };
  }, [theme, motion, textScale]);
  return null;
}

/** Runs before the first paint, so a saved light theme never flashes dark. */
export const settingsScript = `(function(){var d=document.documentElement;try{var s=((JSON.parse(localStorage.getItem('watchfloor')||'{}').state)||{}).settings||{};var t=s.theme||'dark',m=s.motion||'system';d.dataset.theme=t==='system'?(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'):t;d.dataset.motion=m==='system'?(matchMedia('(prefers-reduced-motion: reduce)').matches?'reduced':'full'):m;if(s.textScale)d.style.setProperty('--text-scale',s.textScale)}catch(e){}})()`;
