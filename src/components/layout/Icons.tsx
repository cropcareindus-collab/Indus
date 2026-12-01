/** Small stroke icons used by the menu sheet and footer. */
const P: Record<string, string> = {
  home: 'M3 11.5 12 4l9 7.5M5.5 9.8V20h13V9.8M10 20v-5h4v5',
  drop: 'M12 3.5s6 6.4 6 10.6A6 6 0 0 1 6 14.1C6 9.9 12 3.5 12 3.5z',
  seed: 'M12 20v-7m0 0c0-4 3-7 7-7 0 4-3 7-7 7zm0 0c0-3.2-2.4-5.6-5.6-5.6 0 3.2 2.4 5.6 5.6 5.6z',
  leaf: 'M5 19c0-8 5-13 14-14-1 9-6 14-14 14zm0 0 7-7',
  photo: 'M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v11a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5v-11zM4 16l4.5-4.5 3.5 3.5 2.5-2.5L20 18M15.5 8.5h.01',
  pin: 'M12 21s-7-6.2-7-11.5a7 7 0 1 1 14 0C19 14.8 12 21 12 21zm0-9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  mail: 'M4 6h16v12H4zM4 7l8 6 8-6',
  close: 'M6 6l12 12M18 6 6 18',
  menu: 'M4 8h16M4 16h16',
  chevron: 'M9 6l6 6-6 6',
  up: 'M12 19V5m-6 6 6-6 6 6',
}
export function Icon({ name, className = 'size-5' }: { name: keyof typeof P | string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={P[name] ?? P.leaf} />
    </svg>
  )
}
