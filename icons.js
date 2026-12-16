/* Original inline line icons. The shield artwork is bundled in assets. */
const mark = `/*BRAND_SVG*/`;
const prism = `/*HERO_SVG*/`;
const shapes = {
  scan:'<path d="M8 3H5a2 2 0 0 0-2 2v3m13-5h3a2 2 0 0 1 2 2v3M8 21H5a2 2 0 0 1-2-2v-3m13 5h3a2 2 0 0 0 2-2v-3M3 12h18"/>',
  search:'<circle cx="10" cy="10" r="6.7"/><path d="m15 15 6 6"/>',
  layers:'<path d="m12 3 10 5-10 5L2 8l10-5Zm-10 9 10 5 10-5M2 16l10 5 10-5"/>',
  bars:'<path d="M4 20v-8m7 8V4m7 16V8"/>',
  audit:'<rect x="5" y="5" width="14" height="17" rx="2"/><rect x="9" y="2" width="6" height="5" rx="1.5" fill="var(--back)"/><path d="m8.5 14 2.4 2.5L16 11"/>',
  book:'<path d="M12 6Q8 3 2 4v15q5-1 10 2 5-3 10-2V4q-6-1-10 2Zm0 0v15"/>',
  history:'<path d="M3 4v5h5M3.5 9A9 9 0 1 1 3 15M12 7v5l3.4 2"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  moon:'<path d="M20.6 14.6a9 9 0 0 1-11.2-11 9.1 9.1 0 1 0 11.2 11Z"/>',
  link:'<path d="m10 13.5 4-4M8.5 9l-4.3 4.3a4.6 4.6 0 0 0 6.5 6.5l4.3-4.3M9 8.5l4.3-4.3a4.6 4.6 0 1 1 6.5 6.5L15.5 15"/>',
  paste:'<rect x="8" y="2" width="8" height="5" rx="1.8"/><path d="M8 4H6a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2M9 12h6m-6 4h4"/>',
  copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v10a1 1 0 0 0 1 1h1"/>',
  arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  reset:'<path d="M20 12H4m7-7-7 7 7 7"/>',
  upRight:'<path d="m5 19 14-14M5 5h14v14"/>',
  lock:'<rect x="4" y="10" width="16" height="11" rx="3"/><path d="M7 10V7a5 5 0 0 1 10 0v3m-5 4v3"/>',
  shield:'<path d="M12 2 3.5 5.5V11q0 7 8.5 11 8.5-4 8.5-11V5.5Z"/><path d="m8.5 11.5 2.5 2.6 5-5.3"/>',
  alert:'<path d="M10.2 4.6a2 2 0 0 1 3.6 0L22 18.2a2 2 0 0 1-1.8 2.8H3.8A2 2 0 0 1 2 18.2ZM12 9v4m0 3.5v.2"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.4"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  chart:'<path d="M2 13h5l3-9 4 16 3-10 2 3h3"/>',
  gauge:'<path d="M3 18a10 10 0 1 1 18 0H3Zm9-4 5-5"/><circle cx="12" cy="14" r="1"/>',
  uni:'<path d="m2 9 10-5 10 5-10 5L2 9Zm4 2v5q6 5 12 0v-5m4-2v7"/>',
  play:'<rect x="1" y="5" width="22" height="14" rx="4.4" stroke="none" fill="#fe3a49"/><path d="m10 8.4 6 3.6-6 3.6z" fill="white" stroke="none"/>',
  check:'<path d="m4 12 5 5 11-11"/>',down:'<path d="m6 9 6 6 6-6"/>',next:'<path d="m9 6 6 6-6 6"/>',
  x:'<path d="m6 6 12 12M6 18 18 6"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v3a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 19v-3"/>',
  trash:'<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15m-9 4v7m4-7v7"/>',
  grid:'<path d="M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z"/>',
  globe:'<circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5q-8 10 0 19 8-9 0-19Z"/>',
  db:'<ellipse cx="12" cy="5" rx="8.5" ry="3.3"/><path d="M3.5 5v14c1 4 16 4 17 0V5m-17 7c1 4 16 4 17 0"/>',
  spark:'<path d="M11 3Q10 11 3 12q7 1 8 9 1-8 8-9-7-1-8-9ZM19 2v5m-2.5-2.5h5"/>',
  cpu:'<rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m14 0h3M2 15h3m14 0h3M9 9h6v6H9z"/>',
  eye:'<path d="M2 12Q12-3 22 12 12 27 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  menu:'<path d="M3 5h18M3 12h18M3 19h18"/>'
};
function icon(name,size=20){
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="ico" aria-hidden="true">${shapes[name]}</svg>`;
}
