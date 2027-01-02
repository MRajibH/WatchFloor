/** One small icon set, drawn on a 24-unit grid with the same line weight as the diagrams. */
const paths = {
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM20 20l-4-4',
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'M6 6l12 12M18 6 6 18',
  play: 'M8 5.5v13l10.5-6.5L8 5.5Z',
  pause: 'M8.5 5.5v13M15.5 5.5v13',
  next: 'M9 5l7 7-7 7',
  back: 'M15 5l-7 7 7 7',
  restart: 'M5 5v5h5M5.5 10A7.5 7.5 0 1 1 4.5 14',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  cross: 'M7 7l10 10M17 7 7 17',
  lock: 'M6 11h12v9H6zM9 11V8a3 3 0 0 1 6 0v3',
  open: 'M6 11h12v9H6zM9 11V7.5a3 3 0 0 1 5.9-.8',
  gear: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  hint: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3Z',
  book: 'M5 5.5C7 4.5 10 4.5 12 6c2-1.5 5-1.5 7-.5V18.5c-2-1-5-1-7 .5-2-1.5-5-1.5-7-.5V5.5ZM12 6v13',
  lab: 'M10 4v6l-5 8.5A1 1 0 0 0 6 20h12a1 1 0 0 0 1-1.5L14 10V4M8.5 4h7M8 15h8',
  cards: 'M4 8h12v12H4zM8 8V4h12v12h-4',
  briefcase: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16',
  download: 'M12 4v11M7 11l5 5 5-5M5 20h14',
  upload: 'M12 16V5M7 9l5-5 5 5M5 20h14',
  clock: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16ZM12 8v4.5l3 2',
  shield: 'M12 3.5l7 2.5v5.5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-2.5Z',
  alert: 'M12 4 3 19.5h18L12 4ZM12 10v4.5M12 17v.1',
  external: 'M14 5h5v5M19 5l-8 8M17 14v5H5V7h5',
  copy: 'M9 9h10v11H9zM15 9V4H5v11h4',
  down: 'M6 9l6 6 6-6',
  note: 'M5 4h14v11l-5 5H5zM14 20v-5h5M8.5 9h7M8.5 12.5h4',
  person: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM4.5 20c.5-4 3.5-6 7.5-6s7 2 7.5 6',
  print: 'M7 9V4h10v5M7 17H4V9h16v8h-3M7 14h10v6H7z',
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
} as const;

export type IconName = keyof typeof paths;

export function Icon({ name, size = 20, className }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`shrink-0 ${className ?? ''}`}>
      <path d={paths[name]} />
    </svg>
  );
}

/** The mark: a W drawn as a signal trace, with the live point at the end. */
export function Mark({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" fill="none" aria-hidden="true" className="shrink-0">
      <rect x="1" y="1" width="24" height="24" rx="4" stroke="var(--line-strong)" strokeWidth="1.5" />
      <path d="M5 9l3.7 8.5L13 9.5l4.3 8L20.5 9" stroke="var(--text)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="20.5" cy="8.5" r="2.6" fill="var(--signal-fill)" />
    </svg>
  );
}
