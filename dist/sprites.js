const icons = {
  knight:
    '<path d="m5 20 1-3h12l1 3zM8 16c.4-2.5 4-3.6 4.5-6l-4.6 2.4-2.6-2.5 4.5-5.3.9-2.7 3.2 1.3C19 5 19 10.7 17 16z"/><path d="m9.7 7.2.2-.1"/>',
  play: '<path d="m8 4 12 8-12 8z"/>',
  book: '<path d="M3 5q5-1.6 9 1.5Q16 3.4 21 5v14q-5-1.5-9 1.2Q8 17.5 3 19zM12 6.5v13"/>',
  palette:
    '<path d="M12 3a9 9 0 1 0 0 18c2 0 2.7-1.8 1.8-3.2-.8-1.5.2-3 2-3h2.4c5 0 4-9.3-2-11.2z"/><circle cx="7" cy="10" r=".85"/><circle cx="11" cy="7" r=".85"/><circle cx="16" cy="8" r=".85"/>',
  star: '<path d="m12 2.5 2.9 5.9 6.6 1-4.8 4.6 1.2 6.5-5.9-3.1-5.9 3.1 1.2-6.5-4.8-4.6 6.6-1z"/>',
  leaf: '<path d="M4 18C-1 6 12 6 19 3c1 7-1 16-11 15M3 21l12-12"/>',
  bulb: '<path d="M8.5 16c0-3-3-3.5-3-7a6.5 6.5 0 0 1 13 0c0 3.5-3 4-3 7zM9 19h6m-5 3h4"/>',
  undo: '<path d="M8 4 3 9l5 5M3 9h10a6 6 0 0 1 0 12"/>',
  reset: '<path d="M20 5v5h-5M20 10a8 8 0 1 0-1.8 9"/>',
  rotate:
    '<path d="m5 5 0 5h5m9 9v-5h-5M5 10a7.5 7.5 0 0 1 13-4M19 14a7.5 7.5 0 0 1-13 4"/>',
  chat: '<path d="M4 4h16v12H9l-5 5z"/><path d="M8 9h8m-8 3h5"/>',
  grid: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M9 3v18m6-18v18M3 9h18M3 15h18"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m10 8h-2M2 12h2m8 8v2M5 5l1.5 1.5M19 5l-1.5 1.5M5 19l1.5-1.5m11 0L19 19"/>',
  pawn: '<circle cx="12" cy="6" r="3"/><path d="M8 11h8m-6 0c0 3-1 5-3 7h10c-2-2-3-4-3-7M6 21h12"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  x: '<path d="m6 6 12 12M18 6 6 18"/>',
  flag: '<path d="M5 21V4q4-3 8 0t7 0v10q-4 3-8 0t-7 0"/>',
  sound: '<path d="M4 9h4l5-5v16l-5-5H4zM17 8q4 4 0 8"/>',
  trophy:
    '<path d="M7 3h10v6a5 5 0 0 1-10 0zM7 5H3v3a4 4 0 0 0 5 4m9-7h4v3a4 4 0 0 1-5 4m-4 3v4m-5 2h10"/>',
};
export const icon = (name, size = 20) =>
  `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icons[name] || ''}</svg>`;
const forms = {
  p: '<circle cx="24" cy="12" r="6.1"/><path d="M19 20h10c-.7 5 0 10 4.9 14.6H14.1C19 30 19.7 25 19 20Z"/><path d="M18 20h12"/>',
  r: '<path d="M11 7h6v5h4V7h6v5h4V7h6v11l-5 4 1.3 12.5H14.7L16 22l-5-4Z"/><path d="M16 21h16M14 17h20"/>',
  n: '<path d="m13 34 2-5c2-4 10-7 10-13l-4 4-6 2-3.5 3L7 21l5-9 6-5 1-5 5 4 5-2c9 8 10 20 7 30z"/><path d="m17 12 2-1m10-2c4 4 5 12 4 17"/>',
  b: '<path d="M18 28c-8-8 1-14 4.5-20h3C31 14 36.8 20 29.5 28z"/><circle cx="24" cy="6.6" r="2.8"/><path d="m20 14 5 6M19 29h10l4 6H15z"/>',
  q: '<path d="m10 14 7 5.5 1-10 6 8 6-8 1 10 7-5.5-6 16H16z"/><circle cx="9" cy="12" r="2"/><circle cx="17.5" cy="7" r="2"/><circle cx="30.5" cy="7" r="2"/><circle cx="39" cy="12" r="2"/><path d="M16 30h16l2 5H14z"/>',
  k: '<path d="M24 3v8m-4-5h8"/><path d="M24 14c-8-7-15-1-12 5l5 10h14l5-10c3-6-4-12-12-5z"/><path d="M17 29h14l3 6H14zM24 14v10"/>',
};
export const names = {
  p: 'Peón',
  n: 'Caballo',
  b: 'Alfil',
  r: 'Torre',
  q: 'Dama',
  k: 'Rey',
};
export function piece(code) {
  const white = code[0] === 'w';
  return `<svg class="piece" viewBox="0 0 48 44" aria-hidden="true"><g stroke="${white ? '#534936' : '#2d342c'}" stroke-width="1.65" fill="${white ? '#fff6db' : '#41473d'}" stroke-linejoin="round" stroke-linecap="round">${forms[code[1]]}<path d="M13.4 35h21.2l3.3 5.5H10.1z"/></g><path d="M15 36h18" stroke="${white ? '#fffdf4' : '#7b8071'}" stroke-linecap="round" stroke-width="1.4"/></svg>`;
}
