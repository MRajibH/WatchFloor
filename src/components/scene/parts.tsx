'use client';

import * as m from 'motion/react-m';
import { type ReactNode, createContext, use } from 'react';

/**
 * Drawing parts for the scenes. The canvas is 480 units wide, so 12 is the
 * smallest text that stays readable on a phone. Colour always comes with a
 * shape or a word: attackers get a warning triangle, protected things a tick.
 */
export type Tone = 'plain' | 'signal' | 'friendly' | 'hostile' | 'ok' | 'off';
export type Point = readonly [number, number];
export const SpeedContext = createContext(1);

export const ink: Record<Tone, string> = { plain: 'var(--text-2)', signal: 'var(--signal)', friendly: 'var(--friendly)', hostile: 'var(--hostile)', ok: 'var(--ok)', off: 'var(--line-strong)' };
const soft: Record<Tone, string> = { plain: 'var(--ink-2)', signal: 'var(--signal-soft)', friendly: 'var(--friendly-soft)', hostile: 'var(--hostile-soft)', ok: 'var(--ok-soft)', off: 'var(--ink-1)' };

/* Icons sit in a 40 by 32 box around their own centre. */
const shapes = {
  laptop: <><rect x="-13" y="-12" width="26" height="17" rx="2" /><path d="M-18 9h36l-3-4h-30z" /></>,
  server: <><rect x="-13" y="-14" width="26" height="8" rx="1.5" /><rect x="-13" y="-4" width="26" height="8" rx="1.5" /><rect x="-13" y="6" width="26" height="8" rx="1.5" /><path d="M-8-10h2M-8 0h2M-8 10h2" /></>,
  router: <><rect x="-16" y="-2" width="32" height="13" rx="2" /><path d="M-9-2v-9M9-2v-9M-10 5h1M-4 5h1M2 5h8" /></>,
  switch: <><rect x="-18" y="-7" width="36" height="14" rx="2" /><path d="M-13 2h3M-6 2h3M1 2h3M8 2h3M-12-3h7M-12-3l2-1.5M5-3h7" /></>,
  phone: <><rect x="-8" y="-14" width="16" height="28" rx="2.5" /><path d="M-2 10h4" /></>,
  cloud: <path d="M-11 10a7 7 0 0 1-1-14 9 9 0 0 1 17-2.5A8 8 0 0 1 11 10z" />,
  person: <><circle cx="0" cy="-6" r="6" /><path d="M-12 13c1-8 5-10 12-10s11 2 12 10" /></>,
  firewall: <><rect x="-15" y="-12" width="30" height="24" rx="1" /><path d="M-15-4h30M-15 4h30M-5-12v8M6-12v8M0-4v8M-5 4v8M6 4v8M-11-4v8" /></>,
  database: <><ellipse cx="0" cy="-9" rx="12" ry="4.5" /><path d="M-12-9v18c0 2.5 5 4.5 12 4.5s12-2 12-4.5V-9M-12 0c0 2.5 5 4.5 12 4.5S12 2.5 12 0" /></>,
  globe: <><circle r="13" /><path d="M-13 0h26M0-13c5 4 5 22 0 26M0-13c-5 4-5 22 0 26" /></>,
  key: <><circle cx="-7" cy="0" r="6" /><path d="M-1 0h15M9 0v5M14 0v4" /></>,
  lock: <><rect x="-10" y="-2" width="20" height="14" rx="2" /><path d="M-6-2v-4a6 6 0 0 1 12 0v4" /></>,
  mail: <><rect x="-15" y="-10" width="30" height="20" rx="2" /><path d="M-15-8L0 3 15-8" /></>,
  chip: <><rect x="-10" y="-10" width="20" height="20" rx="2" /><rect x="-4.5" y="-4.5" width="9" height="9" /><path d="M-5-10v-4M5-10v-4M-5 14v-4M5 14v-4M-14-5h4M-14 5h4M10-5h4M10 5h4" /></>,
  disk: <><rect x="-15" y="-9" width="30" height="18" rx="2" /><path d="M-10 4h12M9 4h1" /></>,
  file: <><path d="M-10-14H4l7 7v21h-21zM4-14v7h7" /><path d="M-5 0h11M-5 6h11" /></>,
  screen: <><rect x="-15" y="-13" width="30" height="20" rx="2" /><path d="M-6 13h12M0 7v6" /></>,
  printer: <><path d="M-9-5v-8H9v8" /><rect x="-14" y="-5" width="28" height="11" rx="1.5" /><path d="M-9 2H9v11H-9z" /></>,
  box: <><path d="M-13-6L0-13 13-6v13L0 14-13 7zM-13-6L0 1 13-6M0 1v13" /></>,
  badge: <><rect x="-11" y="-13" width="22" height="26" rx="2" /><circle cy="-4" r="3.5" /><path d="M-6 7c1-4 11-4 12 0" /></>,
} as const;
export type Shape = keyof typeof shapes;

export function T({ x, y, children, size = 13, tone, mono, anchor = 'middle', weight, halo }: { x: number; y: number; children: ReactNode; size?: number; tone?: Tone; mono?: boolean; anchor?: 'start' | 'middle' | 'end'; weight?: number; /** Keeps the text readable where a cable passes behind it. */ halo?: boolean }) {
  return <text x={x} y={y} fontSize={size} textAnchor={anchor} fontWeight={weight} fill={tone && tone !== 'plain' ? ink[tone] : 'var(--text)'} fontFamily={mono ? 'var(--font-plex-mono)' : 'var(--font-plex)'} {...(halo ? { stroke: 'var(--ink-1)', strokeWidth: 5, strokeLinejoin: 'round' as const, paintOrder: 'stroke' } : {})}>{children}</text>;
}

export function Device({ at: [x, y], kind, label, sub, tone = 'plain', size = 1, labelAbove }: { at: Point; kind: Shape; label?: string; sub?: string; tone?: Tone; size?: number; labelAbove?: boolean }) {
  const quiet = tone === 'plain' || tone === 'off';
  const r = 25 * size;
  return (
    <m.g initial={false} animate={{ opacity: tone === 'off' ? 0.45 : 1 }}>
      <m.rect x={x - r} y={y - r} width={r * 2} height={r * 2} rx={5} initial={false} animate={{ fill: soft[tone], stroke: quiet ? 'var(--line-strong)' : ink[tone] }} strokeWidth={quiet ? 1.2 : 2} strokeDasharray={tone === 'off' ? '4 3' : undefined} />
      <g transform={`translate(${x} ${y}) scale(${size})`} fill="none" stroke={quiet ? 'var(--text)' : ink[tone]} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{shapes[kind]}</g>
      {tone === 'hostile' && <g transform={`translate(${x + r - 2} ${y - r + 2})`}><path d="M0-9L9 7H-9z" fill="var(--hostile)" stroke="var(--ink-1)" strokeWidth="1.5" strokeLinejoin="round" /><path d="M0-3.5v5M0 4v.4" stroke="var(--ink-0)" strokeWidth="1.9" strokeLinecap="round" /></g>}
      {tone === 'ok' && <g transform={`translate(${x + r - 2} ${y - r + 2})`}><circle r="8" fill="var(--ok)" stroke="var(--ink-1)" strokeWidth="1.5" /><path d="M-3.5 0l2.5 2.8L3.8-2.8" stroke="var(--ink-0)" strokeWidth="1.9" fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>}
      {label && <T x={x} y={labelAbove ? y - r - 8 - (sub ? 14 : 0) : y + r + 16} weight={500} halo>{label}</T>}
      {sub && <T x={x} y={labelAbove ? y - r - 8 : y + r + 31} size={12} mono halo>{sub}</T>}
    </m.g>
  );
}

const pathOf = (points: readonly Point[]) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join('');

/** A cable. When it is on, a brighter line draws itself along it. */
export function Wire({ points, on, tone = 'signal', dashed, base = true }: { points: readonly Point[]; on?: boolean; tone?: Tone; dashed?: boolean; /** Draw the unlit cable too. */ base?: boolean }) {
  const d = pathOf(points);
  return (
    <>
      <m.path d={d} fill="none" stroke="var(--line-strong)" strokeWidth="1.5" strokeDasharray={dashed ? '4 4' : undefined} initial={false} animate={{ opacity: base ? 1 : 0 }} />
      <m.path d={d} fill="none" stroke={ink[tone]} strokeWidth="2.5" strokeLinecap="round" initial={false} animate={{ pathLength: on ? 1 : 0, opacity: on ? 1 : 0 }} />
    </>
  );
}

/** Something that travels: a packet, a key, a request. It starts moving when `show` turns on. */
export function Flow({ path, show, label, tone = 'signal', delay = 0, seconds = 1.1, stay = true, children }: { path: readonly Point[]; show: boolean; label?: string; tone?: Tone; delay?: number; seconds?: number; stay?: boolean; children?: ReactNode }) {
  const speed = use(SpeedContext);
  if (!show) return null;
  const xs = path.map((p) => p[0]);
  const ys = path.map((p) => p[1]);
  const w = label ? label.length * 7 + 16 : 22;
  return (
    <m.g initial={{ x: xs[0]!, y: ys[0]!, opacity: 0 }} animate={{ x: xs, y: ys, opacity: stay ? [0, 1, 1] : [0, 1, 1, 0] }}
      transition={{ duration: seconds / speed, delay: delay / speed, ease: 'easeInOut', opacity: { duration: seconds / speed, delay: delay / speed, times: stay ? [0, 0.08, 1] : [0, 0.08, 0.9, 1] } }}>
      {children ?? (<><rect x={-w / 2} y={-11} width={w} height={22} rx={3} fill={soft[tone]} stroke={ink[tone]} strokeWidth="1.6" />{label ? <T x={0} y={4.5} size={12} mono>{label}</T> : <path d="M-7-4L0 1.5 7-4M-7-4h14v9H-7z" fill="none" stroke={ink[tone]} strokeWidth="1.4" strokeLinejoin="round" />}</>)}
    </m.g>
  );
}

/** Fades a group in and out in place. */
export function Show({ when, children, delay = 0, from = 6 }: { when: boolean; children: ReactNode; delay?: number; from?: number }) {
  const speed = use(SpeedContext);
  return <m.g initial={false} animate={{ opacity: when ? 1 : 0, y: when ? 0 : from }} transition={{ duration: 0.4 / speed, delay: when ? delay / speed : 0 }}>{children}</m.g>;
}

/** Slides a group to a new place. */
export function Move({ x = 0, y = 0, children, delay = 0, opacity = 1 }: { x?: number; y?: number; children: ReactNode; delay?: number; opacity?: number }) {
  const speed = use(SpeedContext);
  return <m.g initial={false} animate={{ x, y, opacity }} transition={{ duration: 0.65 / speed, delay: delay / speed, ease: [0.2, 0.8, 0.2, 1] }}>{children}</m.g>;
}

/** A labelled box for a value, an address, or a line of text. */
export function Chip({ x, y, w, h = 26, children, tone = 'plain', mono, size = 12.5, align = 'middle' }: { x: number; y: number; w: number; h?: number; children: ReactNode; tone?: Tone; mono?: boolean; size?: number; align?: 'middle' | 'start' }) {
  const quiet = tone === 'plain';
  return (
    <>
      <m.rect x={x} y={y} width={w} height={h} rx={3} initial={false} animate={{ fill: quiet ? 'var(--ink-0)' : soft[tone], stroke: quiet ? 'var(--line-strong)' : ink[tone] }} strokeWidth={quiet ? 1 : 1.6} />
      <T x={align === 'middle' ? x + w / 2 : x + 9} y={y + h / 2 + size * 0.35} size={size} mono={mono} anchor={align}>{children}</T>
    </>
  );
}

/** A box that groups things, with its name on the top edge. */
export function Zone({ x, y, w, h, title, tone = 'plain', dashed }: { x: number; y: number; w: number; h: number; title?: string; tone?: Tone; dashed?: boolean }) {
  const quiet = tone === 'plain' || tone === 'off';
  return (
    <>
      <m.rect x={x} y={y} width={w} height={h} rx={6} initial={false} animate={{ fill: quiet ? 'color-mix(in srgb, var(--ink-0) 60%, transparent)' : soft[tone], stroke: quiet ? 'var(--line-strong)' : ink[tone] }} strokeWidth={quiet ? 1 : 1.8} strokeDasharray={dashed ? '5 4' : undefined} />
      {title && <T x={x + 10} y={y + 18} size={12.5} anchor="start" weight={500} tone={quiet ? undefined : tone}>{title}</T>}
    </>
  );
}

export function Tick({ at: [x, y], good }: { at: Point; good: boolean }) {
  return <g transform={`translate(${x} ${y})`}><circle r="9" fill={good ? 'var(--ok)' : 'var(--hostile)'} /><path d={good ? 'M-4 0l3 3.2L4.2-3.2' : 'M-3.3-3.3l6.6 6.6M3.3-3.3l-6.6 6.6'} stroke="var(--ink-0)" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>;
}
