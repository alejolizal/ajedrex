// Painted in board coordinates so the same cutouts work at every square size.
const eyes = `
  <g fill="white" stroke="#967958" stroke-width=".45">
    <ellipse cx="28.5" cy="27" rx="5.5" ry="6.4" transform="rotate(12 28.5 27)"/>
    <ellipse cx="38.8" cy="27" rx="5.5" ry="6.4" transform="rotate(-12 38.8 27)"/>
  </g>
  <g fill="#232425"><circle cx="30.2" cy="27.4" r="1.2"/><circle cx="37.1" cy="27.4" r="1.2"/></g>`;
const face = '<ellipse cx="34" cy="26.4" rx="16.8" ry="16" fill="#f7cc9b"/>';
const mouth = '<path d="M31 36q3 1.5 6-.2" fill="none" stroke="#59402f" stroke-linecap="round"/>';

function coat(color, gloves, details = '') {
  return `<path fill="#434752" d="M20 47h28l-1 7H22z"/>
    <path fill="#302b2d" d="M19 52h14v3H18zm16 0h13l2 3H35z"/>
    <path fill="${color}" stroke="#4f423b" stroke-width=".65" d="M24 35q10-3 20 0 6 3 9 11l-5 2-1 3q-12 3-27 0l-1-3-5-2q3-8 10-11z"/>
    <path d="M34 39v12" fill="none" stroke="#5b433a" stroke-width="1"/>
    ${details}
    <g fill="${gloves}"><circle cx="17.2" cy="46.4" r="3.7"/><circle cx="50.7" cy="46.4" r="3.7"/></g>`;
}
const characters = {
  p: {
    name: 'Kenny',
    drawing: coat('#f27823', '#78432a') + `
      <ellipse cx="34" cy="25.4" rx="18.6" ry="18.3" fill="#ff8925" stroke="#ad541e" stroke-width="1"/>
      <ellipse cx="34" cy="25.7" rx="13.1" ry="12" fill="#744224"/>
      <path fill="#f5ca94" d="M24 25q6-13 18-6l3 5-4 4 1 3q-8 7-16 0l2-3z"/>
      ${eyes}<path d="m31.8 37.6-2.5 6m5.9-5.5 2.4 5" stroke="#573821" fill="none"/>`,
  },
  n: {
    name: 'Stan',
    drawing: coat('#986341', '#c34241', '<path d="m27 37 6 4 6-4" fill="#d34040"/>') +
      face + eyes + mouth + `
      <path fill="#384d76" d="M16.8 22Q16 6 34 6.2T51 22.5q-17-7-34.2-.5z"/>
      <path fill="#d74449" d="M17 18.4q18-5.2 34 .2v5.6q-17-6-34-.1z"/>
      <path fill="#cd3d42" d="m30 7-2-2 2-1 .4-2.1 2 .8L34 .8l1.7 1.9 2.5-.4.2 2 2 1.3-2 2.2q-4 2-8-.8z"/>`,
  },
  b: {
    name: 'Kyle',
    drawing: coat('#ef792b', '#39964d', '<path d="M24 43h4v3h-4zm15 0h4v3h-4z" fill="none" stroke="#a64b22"/>') +
      face + eyes + mouth + `
      <path fill="#db6c29" d="M17 19q-4 5 1 11l3-1-1-10zm31 0 1 11 3-1q3-7-1-10z"/>
      <path fill="#56b83e" d="m15 9 3-4q16-2 32 .4l3 4v18q-1 4-5 6l-1-13H21l-1 13q-5-2-6-6z"/>
      <path fill="#2e8738" d="M20 10q14-1.5 28 .3v10q-14-3-28 0z"/>`,
  },
  r: {
    name: 'Butters',
    drawing: coat('#69bab0', '#f6c997') + face + eyes + `
      <path fill="#f4d349" d="M17 21q.7-11 10-13l-3-4 7 2-1-5 5 4 4-4 1 4 6-1-3 4q7 3 8 11-10-9-21-7-9 1-13 9z"/>
      <path d="m23 20 5 1m9-.4 5-1" stroke="#9c804c" fill="none"/>
      <path d="M30 36q4-3 8 0" fill="none" stroke="#704f38"/>`,
  },
  q: {
    name: 'Wendy',
    drawing: coat('#9464a6', '#e3bc7d') + `
      <path fill="#302c35" d="M16 21q1-14 19-14 16 0 17 19l1 18-7-2-3 2-1-11H23l-1 11-4-3-5 1z"/>` +
      face + eyes + mouth + `
      <path fill="#302c35" d="m17.2 21 2 11 3-10q10-1 15-6 6 6 12 7l.8 8 1.1-12z"/>
      <path fill="#dd669d" stroke="#b34e86" stroke-width=".65" d="M14.2 17q.3-6 9-9 15-8 28 0 5 3 3 6-3 5-12 5-12-.1-24 3l-4-.5z"/>
      <path fill="#c1548c" d="M18 19q17-5 33-5l-1 4q-16-.1-32 5z"/>`,
  },
  k: {
    name: 'Cartman',
    drawing: `<path fill="#654b3b" d="M17 47h34l-1 7H18z"/>
      <path d="M14 52h19v3H13zm21 0h17l2 3H35z" fill="#332e31"/>
      <path d="M20 34q13-6 29 0 8 5 9 15-24 7-48 0 0-9 10-15z" fill="#cd4644" stroke="#873832" stroke-width=".7"/>
      <g fill="#ecbb38"><ellipse cx="12.5" cy="46" rx="5" ry="4"/><ellipse cx="55" cy="46" rx="5" ry="4"/></g>
      <path d="M33 40v11m1-8h.8m-.8 4h.8" fill="none" stroke="#72392c"/>
      <ellipse cx="34" cy="26.5" rx="21" ry="15.5" fill="#f8cf9d"/>` + eyes + mouth + `
      <path d="M25 37q7 4 17 .4" stroke="#cd9d71" stroke-width=".8" fill="none"/>
      <path fill="#39a9ad" d="M13 22Q15 6.4 34 7t21 15q-18-5-42 0z"/>
      <path fill="#f6d653" d="M13 19.6q22-6 42 .1v4q-19-6-42 .1z"/>
      <path fill="#f5cc48" d="m27 8 1-3 3 .3L34 3l3 1.5 3-.4 2 3-3.8 1.7z"/>`,
  },
};

export const southParkName = (role) => characters[role].name;

export function southParkSprite(code) {
  const white = code[0] === 'w';
  const base = white ? '#fff9e9' : '#293744';
  const rim = white ? '#495345' : '#ebeedf';
  return `<svg class="piece south-park" aria-hidden="true" viewBox="0 0 68 64">
    <path d="M10 49q24-4 48 0l4 9q-2 4-28 4T6 58z" fill="${base}" stroke="${rim}" stroke-width="2"/>
    ${characters[code[1]].drawing}
  </svg>`;
}
