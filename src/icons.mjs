const paths={
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2.7"/><path d="M7.5 3v4m9-4v4M3 10h18"/><path d="M7.5 14h.05m4.45 0h.05m4.45 0h.05M7.5 17.4h.05m4.45 0h.05" stroke-width="2.1"/>',
  book:'<path d="M2 4.5C5.9 3.2 9 3.8 12 5.8c3-2 6.1-2.6 10-1.3v14.2c-3.9-1.2-7.4-.7-10 1.1-2.6-1.8-6.1-2.3-10-1.1ZM12 5.8v14"/>',
  globe:'<circle cx="12" cy="12" r="9.25"/><ellipse cx="12" cy="12" rx="4.2" ry="9.25"/><path d="M3 9h18M3 15h18"/>',
  mail:'<rect x="2" y="4.5" width="20" height="15" rx="2.5"/><path d="m3 6 8 6a1.7 1.7 0 0 0 2 0l8-6"/>',
  play:'<path d="M7 3.9a1 1 0 0 1 1.5-.86l13 8.14a1 1 0 0 1 0 1.68L8.5 21A1 1 0 0 1 7 20.1Z" fill="currentColor" stroke="none"/>',
  menu:'<path d="M2.5 8h19m-19 8h19"/>',
  close:'<path d="m5.5 5.5 13 13m-13 0 13-13"/>',
  previous:'<path d="m14.9 5.4-6.5 6.6 6.5 6.6"/>',
  next:'<path d="m9.1 5.4 6.5 6.6-6.5 6.6"/>',
  down:'<path d="m5.5 9 6.5 6.5L18.5 9"/>',
  up:'<path d="m5.5 15 6.5-6.5 6.5 6.5"/>',
  zoom:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
  copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M5 16c-1.2 0-2-.8-2-2V5c0-1.2.8-2 2-2h9c1.2 0 2 .8 2 2"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  camera:'<path d="M3 8a2 2 0 0 1 2-2h2l2-3h6l2 3h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/><circle cx="12" cy="13" r="4"/>',
  mic:'<rect x="8" y="2.25" width="8" height="13" rx="4"/><path d="M4.5 11a7.5 7.5 0 0 0 15 0M12 18.5v3.25"/>',
  headphones:'<path d="M3 14v-3a9 9 0 0 1 18 0v3"/><rect x="3" y="12" width="5" height="9" rx="2"/><rect x="16" y="12" width="5" height="9" rx="2"/>',
  instagram:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.25"/><circle cx="17.45" cy="6.65" r="1.15" stroke="none" fill="currentColor"/>',
  facebook:'<path fill="currentColor" stroke="none" d="M22.7 12.1C22.7 6.2 17.9 1.4 12 1.4S1.3 6.2 1.3 12.1c0 5.3 3.85 9.69 8.94 10.53v-7.46H7.58V12h2.66V9.64c0-2.67 1.55-4.14 3.97-4.14 1.16 0 2.39.2 2.39.2v2.63h-1.35c-1.33 0-1.74.81-1.74 1.65V12h2.97L16 15.17h-2.49v7.5c5.21-.72 9.19-5.19 9.19-10.57Z"/>',
  youtube:'<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M22.6 6.87A2.8 2.8 0 0 0 20.61 4.9C18.84 4.4 12 4.4 12 4.4S5.16 4.4 3.4 4.9a2.8 2.8 0 0 0-2 1.97C.94 8.66.94 12 .94 12s0 3.4.46 5.13a2.8 2.8 0 0 0 2 2c1.76.47 8.6.47 8.6.47s6.84 0 8.61-.47a2.8 2.8 0 0 0 1.99-2c.46-1.73.46-5.13.46-5.13s0-3.34-.46-5.13ZM9.7 8.52v6.96L15.75 12Z"/>',
  tiktok:'<path fill="currentColor" stroke="none" d="M13.07 1.4h3.68c.24 2.88 1.86 4.55 4.87 4.92v3.75a9.14 9.14 0 0 1-4.92-1.46l.02 7.46a6.94 6.94 0 1 1-6.97-6.94c.39 0 .78.03 1.16.09v3.81a3.14 3.14 0 1 0 2.13 2.97Z"/>'
}
export const icon=(name,size=22)=>`<svg class="icon icon-${name}" width="${size}" height="${size}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`
export const beat = `<svg class="beat" width="54" height="22" viewBox="0 0 54 22" aria-hidden="true"><path pathLength="1" d="M1 12h15l4-8 6 16 5-18 4 10h18" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>`
export const mark=`<svg viewBox="0 0 56 50" width="56" height="50" class="brand-mark" aria-hidden="true"><path d="M33 1h8v11h10v8H41v29h-8V20H22v-8h11Z" fill="currentColor"/><path d="M1.8 31H8l4-8 5.4 16.5 4.1-8.5H33m8 0h12" fill="none" stroke="var(--gold, #efa25d)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/></svg>`
