// Personajes del aula de Ajedrex. Las formas anchas también se leen en una casilla de móvil.
const characters = {
  k: {
    name: 'Profe Compás',
    art: `<path fill="#228b87" d="m14 50 3-15 9-5h12l9 6 3 14z"/>
      <path fill="#ffce72" d="m24 31 8 4 8-4-7 13z"/>
      <path fill="#cf825e" d="m19 15 6-7 13-1 7 7-1 12-7 7-11-1-6-7z"/>
      <path fill="#f8e4b9" d="m17 19-3-5 7-6 2-4 7 2 7-4 8 6-5 4-10-1-7 7z"/>
      <g fill="#fff0bf"><rect x="19" y="16" width="11" height="8" rx="3"/><rect x="33" y="15" width="11" height="8" rx="3"/></g>
      <path d="m30 19 3-1m-7 1v2m12-3v2m-10 7q5 3 10-1" fill="none"/>
      <path d="m45 47 6-16 5 15" stroke="#f9bd57" stroke-width="4" fill="none"/><circle cx="51" cy="31" r="3" fill="#ffe7a6"/>`,
  },
  q: {
    name: 'Ada Ábaco',
    art: `<path fill="#493854" d="M15 27 12 16l6-9 12-3 13 3 7 10-2 13-8 2-17-1z"/>
      <path fill="#965a41" d="m21 16 8-5 10 2 5 4-2 9-7 6-8-2-6-6z"/>
      <path d="m26 19 2 1m8-2 2 1m-10 5q4 3 8-1" fill="none"/>
      <path fill="#c65e83" d="m14 48 5-14 9-4 5 4 6-4 8 6 3 13z"/>
      <g transform="rotate(-9 38 40)"><rect x="23" y="31" width="29" height="19" rx="2" fill="#ffdf8b"/>
      <path d="M26 37h23m-23 7h23" fill="none"/>
      <path d="M31 35v4m5-4v4m5 3v4m5-4v4" stroke="#bb4a58" stroke-width="3.5"/></g>`,
  },
  r: {
    name: 'Don Casillero',
    art: `<path fill="#427483" d="m12 13 6-5h28l6 5v34l-6 5H14z"/>
      <path fill="#76c7be" d="M12 13h33v36H12z"/><path fill="#a0e0cb" d="m12 13 6-5h28l-1 5z"/>
      <path d="M18 18h18m-18 4h18" fill="none"/>
      <g fill="#fff4c8"><rect x="16" y="26" width="9" height="8"/><rect x="29" y="26" width="9" height="8"/></g>
      <path d="M21 28v3m13-3v3m-13 8q5 5 12 0" fill="none"/>
      <rect x="38" y="36" width="6" height="9" rx="2" fill="#ffbe54"/>`,
  },
  b: {
    name: 'Tiza Diagonal',
    art: `<path fill="#474761" d="m18 45 10-3 6 7-3 4-15-1zm20-2 7 1 5 7-4 2-12-2z"/>
      <g transform="rotate(18 32 30)"><path fill="#c2b7ed" d="M23 9q8-6 17 0v32l-4 6-13-3z"/>
      <path fill="#fff5e9" d="M23 9q8-5 17 0-8 6-17 0z"/><path fill="#e8dfff" d="M23 13h6v26l-6 4z" stroke="none"/>
      <path d="M27 21v3m8-4v3m-7 7q4 4 8-1" fill="none"/>
      <path fill="#ec9168" d="m21 32 20-1v5l-8 1 5 9-6 2-5-11-6 1z"/></g>`,
  },
  n: {
    name: 'Patín de Recreo',
    art: `<path fill="#6b5278" d="m12 42 5-7 25 1 10 6-2 5H15z"/>
      <g fill="#ffbc53"><circle cx="22" cy="47" r="5"/><circle cx="44" cy="47" r="5"/></g>
      <path fill="#e7824e" d="M16 36V15l8-5 12 4-2 14 13 4 5 7-3 3H18z"/>
      <path fill="#fbe0a7" d="m17 14 5-6 13 1 2 5-7 4z"/>
      <path d="m29 26 8 3m-9 2 8 3" stroke="#fff2c8" stroke-width="3"/>
      <path fill="#fff6df" d="M17 20h9l-1 7h-8z"/><path d="M21 21v3m-3 8 5 1" fill="none"/>`,
  },
  p: {
    name: 'Gomita',
    art: `<path fill="#353d59" d="m18 44 8-2 3 7-3 3H15zm16 0 8-1 6 6-2 3H33z"/>
      <path fill="#d56f7e" d="m13 31 12-16h17l9 7-13 22H21z"/>
      <path fill="#ffa2a7" d="m13 31 11-17h17L30 32z"/>
      <path fill="#ffbdba" d="m24 14 7-5h14l5 6-9-1z"/>
      <path fill="#487fa5" d="m12 30 19 1 10-16 10 6-12 23-18 1-9-7z"/>
      <path d="m17 34 1 3m8-2 1 3m-8 2 5 1" stroke="#fff2ce" fill="none"/>`,
  },
};

export const schoolName = role => characters[role].name;

export function schoolSprite(code) {
  const white = code[0] === 'w';
  return `<svg class="piece school-piece" viewBox="0 0 64 60" aria-hidden="true">
    <path d="m9 49 8-5h30l8 5-4 7H13z" fill="${white ? '#fffae9' : '#283545'}" stroke="${white ? '#33404a' : '#f3e9cf'}" stroke-width="2"/>
    <g stroke="#353544" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${characters[code[1]].art}</g>
  </svg>`;
}
