// Retratos para el tablero, basados en los carteles del reparto clásico.
// Cada silueta deja espacio para la peana que distingue los dos bandos.
const characters = {
  k: {
    name: 'Baldi',
    art: `<path fill="#2b43a5" d="m23 44 17-1 1 9h-8l-1-6-2 6h-8z"/>
      <path fill="#15952c" d="m14 42 6-12 8-2h8l8 4 5 9-5 3-6-8 2 11H22l2-12-5 9z"/>
      <path fill="#36cd3b" d="m22 31 7-3 7 1-1 15H24z"/>
      <path fill="#be965c" d="M29 24h6v7q-3 3-6 0z"/>
      <ellipse fill="#c99e65" cx="31" cy="16.8" rx="11.1" ry="13.6"/>
      <path fill="#ebc78b" d="M22 17C20 8 25 3 31 3c8 0 11 9 9 16-1 6-5 10-10 9-4-1-7-5-8-11Z"/>
      <path d="m31 5 5-4" stroke="#534329" fill="none"/>
      <g fill="#fffbe6"><ellipse cx="26.5" cy="14" rx="3" ry="3.8"/><ellipse cx="35.5" cy="14" rx="3" ry="3.8"/></g>
      <g fill="#29261c"><circle cx="27" cy="14.5" r="1.5"/><circle cx="35" cy="14.5" r="1.5"/></g>
      <path d="m31 15-1 5 2 .4" stroke="#aa7e4b" fill="none"/><path d="M26 23q5 2.7 10-.5" stroke="#ad352b" stroke-width="1.6" fill="none"/>
      <g transform="rotate(15 45 38)"><rect x="43" y="17" width="5.6" height="30" rx=".7" fill="#e3ac50" stroke="#795422"/>
      <path d="M44 21h2m-2 4h3m-3 4h2m-2 4h3m-3 4h2" stroke="#795422"/></g>
      <ellipse cx="45" cy="40" rx="3" ry="2.7" fill="#e9c58f"/>`,
  },
  q: {
    name: 'Playtime',
    art: `<path d="M14 34C-1 5 17 2 33 4c16 1 27 8 20 31" fill="none" stroke="#492f25" stroke-width="2.8"/>
      <path d="m25 43 2 7-6 2m16-9-2 7 7 1" fill="none" stroke="#372a25" stroke-width="2.7"/>
      <path fill="#426ca2" d="m24 38 15-1 4 7-9 1-2-3-2 3-8-1z"/>
      <path fill="#eb3932" d="m13 30 11 2 5-6 7 1 4 5 10-4 2 4-12 7-3-5 3 7-17 1 2-9-4 3-10-3z"/>
      <path fill="#f4dfb6" d="m22 13 7-5 10 3 3 7-3 8-9 3-8-5-2-6z"/>
      <path d="m17 19 3-7-3 2 4-5 5 1-2-4 6 2 6-2-1 3 8 1-2 2 5 6-3-1 2 6-5-3m-18-3 3-5 2 2 3-3 2 3 4-2" fill="none" stroke="#402a20" stroke-width="2.3"/>
      <path d="m25 19 1-1m9 0 1 1m-9 4q4 2 8-2" fill="none" stroke="#372c25" stroke-width="1.3"/>
      <g fill="#f2d9ae"><circle cx="13" cy="31" r="2.5"/><circle cx="51" cy="30" r="2.5"/></g>`,
  },
  r: {
    name: "It's a Bully",
    art: `<path fill="#314da0" d="m19 44 26-1 1 9-12 1-2-5-2 5-12-1z"/>
      <path fill="#b75910" d="M10 44q0-12 9-17l8-2 10 1q13 2 18 17l-4 5-37 1z"/>
      <path fill="#e88320" d="M15 43q0-12 11-16l10 1q10 4 12 17-18 4-33-2z"/>
      <path fill="#755134" d="m19 18 4-10 8-3 10 3 4 8-3 9-12 4-10-5z"/>
      <path fill="#c39461" d="m26 10 8-3 7 4 2 6 4 3-2 4-8 3-10-3-3-7z"/>
      <path fill="#664427" d="m22 15 2-7 10-4 7 3 4 6-9-4-5 1-3 5-3 6-4 3z"/>
      <path d="m30 15 4-1m4 0 3 1m-10 6q4 4 10 0" stroke="#6a4029" fill="none"/>
      <circle cx="32" cy="16.3" r="1.2"/><circle cx="39.7" cy="16.5" r="1.15"/>
      <path d="m15 36 2 7m31-7 2 6" fill="none" stroke="#ac5415" stroke-width="2"/>`,
  },
  b: {
    name: 'Director (Principal of the Thing)',
    art: `<path fill="#373942" d="M12 51q1-14 7-18l9-4 8 1 8 5 4 13-4 4z"/>
      <path fill="#55545c" d="m16 48 4-12 9-5 6 1 5 4 1 14z"/>
      <path fill="#b77955" d="M28 25h7l1 7q-5 3-9-1z"/>
      <path fill="#d89a73" d="M21 14q0-9 11-9 10 0 11 10l-2 8-6 6-7-1-6-7z"/>
      <path fill="#4d362b" d="m20 16 1-8 6-5 9 1 6 3 2 7-4-3-10-2-6 3-1 6z"/>
      <path d="m25 15 4-1m5 0 4 1m-6 1-1 4 2 .5" fill="none" stroke="#83593e"/>
      <ellipse cx="27" cy="16.8" rx="1.2" ry=".85"/><ellipse cx="36" cy="16.5" rx="1.2" ry=".85"/>
      <ellipse cx="32" cy="23" rx="2.6" ry="3" fill="#58372c"/>
      <path fill="#dca27d" d="m40 39 5-8 1-13q.3-3 2-2l1 12 4-2 2 4-4 8-6 6z"/>
      <path d="m49 31 3-2" stroke="#9a674a"/>`,
  },
  n: {
    name: 'Arts and Crafters',
    art: `<path fill="#c8c7b8" d="M25 51q5-11 1-17l-7-3q-10 0-10-6 0-9 12-16l11-4q8-2 12 6l7 17 1 23z"/>
      <path fill="#f0eedf" d="M12 24q4-10 17-15 10-4 13 3l4 12-12 7-9-3-9 1z"/>
      <path fill="#9d9c93" d="M14 28q12 1 23-7-2 11-14 12z"/>
      <path d="m32 37 12-7m-14 13 14-6m-14 11 12-5" fill="none" stroke="#aeada2" stroke-width="1.7"/>
      <g fill="#fffef3" stroke="#aaa99e"><ellipse cx="17" cy="22" rx="5" ry="6"/><ellipse cx="29" cy="18" rx="5.5" ry="6.6"/></g>
      <g fill="#292b29"><circle cx="15.5" cy="24" r="2.6"/><circle cx="28" cy="19.5" r="2.8"/></g>`,
  },
  p: {
    name: 'Gotta Sweep',
    art: `<path d="m35 5-5 34" fill="none" stroke="#253d2d" stroke-width="5.8"/>
      <path d="m35 6-5 32" fill="none" stroke="#4bb444" stroke-width="3"/>
      <path d="m35 5-.5 4" stroke="#e8e8d5" stroke-width="3.6"/>
      <path fill="#e0decd" d="m15 39 13-3 1-5 5 1 1 5 12 3 1 4-35-1z"/>
      <path fill="#558340" d="m14 42 34 1 6 8q-18 4-44-1z"/>
      <path fill="#78b946" d="m15 43 15 1-5 8-15-2z"/>
      <path d="m17 44-4 5m10-5-3 7m7-6-2 5m7-5-1 6m6-6v6m5-6 1 6m3-6 3 6" fill="none" stroke="#344b31"/>
      <path d="m14 41 33 1" stroke="#fff9db" stroke-width="2"/>`,
  },
};

export const schoolName = role => characters[role].name;

export function schoolSprite(code) {
  const white = code[0] === 'w';
  return `<svg class="piece school-piece" viewBox="0 0 64 60" aria-hidden="true">
    <path d="m9 49 8-5h30l8 5-4 7H13z" fill="${white ? '#fffae9' : '#283545'}" stroke="${white ? '#33404a' : '#f3e9cf'}" stroke-width="2"/>
    <g fill="#352d26" stroke-linecap="round" stroke-linejoin="round">${characters[code[1]].art}</g>
  </svg>`;
}
