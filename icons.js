// ============================================================
// icons.js • the ShipStatic icons
// The one definition of the icon set: every icon as SVG elements on a 24-unit grid, drawn with Charlie's weight (a
// heavier line, rounder corners and fuller shapes than the common default).
//
//   import { icon } from '@shipstatic/design/icons.js';
//
//   icon(id, px)     the icon as an <svg>, px wide, in the text color around it (currentColor), with the line weight
//                    for its size: 2.5 units at 16 px, 2.25 at 20, 2 at 24, 1.75 at 32 and up. Its classes are
//                    Tailwind's own, written whole so a site's Tailwind finds them: shrink-0 holds its size in a
//                    row, and animate-spin turns the loader. A site's own classes come third, and join them
//   ICONS            every icon: { name, group, d (its SVG elements), spin (the loader turns) }
//   ICON_STROKE(px)  the line weight, in grid units, at a size
// ============================================================
const p = (d) => `<path d="${d}"/>`;
const c = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
const rect = (x, y, w, h, r = 2.5) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`;
const dot = (x, y, r = 1.2) => `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor" stroke="none"/>`;
const RING = c(12, 12, 9);                    // the circle keyline: 18 across on the line, 20 with the ink
const TRAY = p('M4 15v2.5a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V15');
const rays = (() => { let d = ''; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, s = Math.cos(a), n = Math.sin(a);
  d += `M${(12 + 7.1 * s).toFixed(2)} ${(12 + 7.1 * n).toFixed(2)}L${(12 + 8.6 * s).toFixed(2)} ${(12 + 8.6 * n).toFixed(2)}`; } return p(d); })();

// name: what the icon means, in our words • group: where it sits in the set
const ICONS = {
  // Putting things online
  online:   { name: 'Put it online', group: 'flow', d: [p('M7.25 10H7a3 3 0 0 0-3 3v4.5a3 3 0 0 0 3 3h5.5a3 3 0 0 0 3-3V13a3 3 0 0 0-3-3h-.25'), p('M9.75 15V2.75'), p('M6.5 6l3.25-3.25L13 6'), p('M17.5 4.75l3 1.75-2.75 1.75 3 1.75')] },
  deployment: { name: 'Deployment', group: 'flow', d: [rect(3, 8, 18, 12.5, 3), p('M5.75 4h12.5')] },
  upload:   { name: 'Upload', group: 'flow', d: [p('M12 14.5V3.5'), p('M7.5 8L12 3.5 16.5 8'), TRAY] },
  download: { name: 'Download', group: 'flow', d: [p('M12 3.5v11'), p('M7.5 10l4.5 4.5 4.5-4.5'), TRAY] },
  site:     { name: 'Site', group: 'flow', d: [rect(3, 4.5, 18, 15, 4), p('M3 10h18'), dot(6.75, 7.25, 1), dot(9.75, 7.25, 1)] },
  folder:   { name: 'Folder', group: 'flow', d: [p('M3 8a3 3 0 0 1 3-3h3.1a2 2 0 0 1 1.6.8L12 7.5h6a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3z')] },
  image:    { name: 'Image', group: 'flow', d: [rect(3, 4.5, 18, 15, 4), c(8.75, 9.75, 1.75), p('M3.4 16.6L8.5 12l4.25 3.75 2.75-2.5 4.8 4.1')] },
  link:     { name: 'Link', group: 'flow', d: [p('M10 13.75a4.5 4.5 0 0 0 6.36 0l3-3a4.5 4.5 0 0 0-6.36-6.36l-1.25 1.25'), p('M14 10.25a4.5 4.5 0 0 0-6.36 0l-3 3a4.5 4.5 0 0 0 6.36 6.36l1.25-1.25')] },
  copy:     { name: 'Copy', group: 'flow', d: [rect(8.5, 8.5, 12.5, 12.5, 3.5), p('M15.5 8.5V6.5a3 3 0 0 0-3-3H6.5a3 3 0 0 0-3 3v6a3 3 0 0 0 3 3h2')] },
  external: { name: 'Open', group: 'flow', d: [p('M13.5 3.5h7v7'), p('M20.5 3.5l-8.75 8.75'), p('M18 14v3.5a3 3 0 0 1-3 3H6.5a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3H10')] },
  redirect: { name: 'Redirect', group: 'flow', d: [p('M3.5 6h5a4 4 0 0 1 4 4v3.5a4 4 0 0 0 4 4h4'), p('M16.75 13.75l3.75 3.75-3.75 3.75')] },
  share:    { name: 'Share', group: 'flow', d: [p('M10 4.5H7a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-3'), p('M9 14.5V13a5 5 0 0 1 5-5h6.5'), p('M17 4.5L20.5 8 17 11.5')] },
  qr:       { name: 'QR code', group: 'flow', d: [rect(3, 3, 7, 7, 2.25), rect(14, 3, 7, 7, 2.25), rect(3, 14, 7, 7, 2.25), dot(6.5, 6.5, 0.95), dot(17.5, 6.5, 0.95), dot(6.5, 17.5, 0.95), dot(15, 15, 1.25), dot(20, 15, 1.25), dot(17.5, 20, 1.25)] },
  domain:   { name: 'Domain', group: 'flow', d: [RING, p('M3 12h18'), p('M12 3c2.6 2.4 4 5.6 4 9s-1.4 6.6-4 9c-2.6-2.4-4-5.6-4-9s1.4-6.6 4-9z')] },
  agent:    { name: 'Agent', group: 'flow', d: [p('M7 17h-.5A3.5 3.5 0 0 1 3 13.5V7a3.5 3.5 0 0 1 3.5-3.5h11A3.5 3.5 0 0 1 21 7v6.5a3.5 3.5 0 0 1-3.5 3.5h-6L7 20.5z'), p('M7.75 7.75l2.5 2.5-2.5 2.5'), p('M13 12.75h3.5')] },
  offline:  { name: 'Offline', group: 'flow', d: [p('M8.5 3h4.5l5.5 5.5v9a3 3 0 0 1-3 3H8.5a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3z'), p('M12.75 3.25V7a1.75 1.75 0 0 0 1.75 1.75h3.75'), p('M3.5 3.5l17 17')] },

  // Status
  live:     { name: 'Live, done', group: 'status', d: [RING, p('M7.75 12.25l2.75 2.75 5.75-5.75')] },
  pending:  { name: 'Pending', group: 'status', d: [RING, p('M12 7v5l3.25 2')] },
  paused:   { name: 'Paused', group: 'status', d: [RING, p('M9.75 9v6'), p('M14.25 9v6')] },
  alert:    { name: 'Needs you', group: 'status', d: [p('M10.05 4.15a2.25 2.25 0 0 1 3.9 0l7.25 12.6a2.25 2.25 0 0 1-1.95 3.37H4.75a2.25 2.25 0 0 1-1.95-3.37z'), p('M12 9.25v3.75'), dot(12, 16.6, 1.3)] },
  help:     { name: 'Help', group: 'status', d: [RING, p('M9.25 9.5a2.85 2.85 0 1 1 3.9 2.65c-.75.3-1.15.9-1.15 1.6v.25'), dot(12, 17.1, 1.3)] },
  loader:   { name: 'Loading', group: 'status', spin: true, d: [p('M12 3a9 9 0 1 1-9 9')] },
  circle:   { name: 'Empty', group: 'status', d: [RING] },
  calendar: { name: 'Date', group: 'status', d: [rect(3, 5, 18, 15.5, 4), p('M3 10.5h18'), p('M8 3v4'), p('M16 3v4')] },
  signal:   { name: 'Signal', group: 'status', d: [dot(12, 12, 2), p('M8 16a5.65 5.65 0 0 1 0-8'), p('M16 8a5.65 5.65 0 0 1 0 8'), p('M5 19a9.9 9.9 0 0 1 0-14'), p('M19 5a9.9 9.9 0 0 1 0 14')] },

  // Actions
  check:    { name: 'Done', group: 'action', d: [p('M4.5 12.75l4.75 4.75L19.5 7.25')] },
  close:    { name: 'Close', group: 'action', d: [p('M6 6l12 12'), p('M18 6L6 18')] },
  plus:     { name: 'Add', group: 'action', d: [p('M12 4.5v15'), p('M4.5 12h15')] },
  trash:    { name: 'Delete', group: 'action', d: [p('M3.5 6.5h17'), p('M9 6.5V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.5'), p('M5.75 6.5l.8 11.4A2.75 2.75 0 0 0 9.3 20.5h5.4a2.75 2.75 0 0 0 2.75-2.6l.8-11.4'), p('M12 10.5v5.5')] },
  search:   { name: 'Search', group: 'action', d: [c(10.5, 10.5, 7), p('M16 16l4.5 4.5')] },
  refresh:  { name: 'Try again', group: 'action', d: [p('M3.5 12a8.5 8.5 0 0 1 14.75-5.75L20.5 8.5'), p('M20.5 3.5v5h-5'), p('M20.5 12a8.5 8.5 0 0 1-14.75 5.75L3.5 15.5'), p('M3.5 20.5v-5h5')] },
  undo:     { name: 'Undo', group: 'action', d: [p('M8.5 13.5L4 9l4.5-4.5'), p('M4 9h10a5.5 5.5 0 0 1 0 11h-3')] },
  tag:      { name: 'Label', group: 'action', d: [p('M3.5 11.75V6A2.5 2.5 0 0 1 6 3.5h5.75a2.5 2.5 0 0 1 1.77.73l7.25 7.25a2.5 2.5 0 0 1 0 3.54l-5.75 5.75a2.5 2.5 0 0 1-3.54 0l-7.25-7.25a2.5 2.5 0 0 1-.73-1.77z'), dot(8.25, 8.25, 1.4)] },
  more:     { name: 'More', group: 'action', d: [dot(5, 12, 1.75), dot(12, 12, 1.75), dot(19, 12, 1.75)] },
  morev:    { name: 'More, upright', group: 'action', d: [dot(12, 5, 1.75), dot(12, 12, 1.75), dot(12, 19, 1.75)] },
  logout:   { name: 'Log out', group: 'action', d: [p('M9.5 20.5H7A3.5 3.5 0 0 1 3.5 17V7A3.5 3.5 0 0 1 7 3.5h2.5'), p('M15.5 16.5L20 12l-4.5-4.5'), p('M20 12H9.5')] },

  // Moving around
  down:     { name: 'Down', group: 'nav', d: [p('M6 9l6 6 6-6')] },
  up:       { name: 'Up', group: 'nav', d: [p('M6 15l6-6 6 6')] },
  left:     { name: 'Back', group: 'nav', d: [p('M15 6l-6 6 6 6')] },
  right:    { name: 'Next', group: 'nav', d: [p('M9 6l6 6-6 6')] },
  updown:   { name: 'Choose', group: 'nav', d: [p('M7.5 9.5L12 5l4.5 4.5'), p('M7.5 14.5L12 19l4.5-4.5')] },
  panel:    { name: 'Side panel', group: 'nav', d: [rect(3, 4, 18, 16, 4), p('M9.5 4v16')] },
  list:     { name: 'List view', group: 'nav', d: [p('M9.5 6h11'), p('M9.5 12h11'), p('M9.5 18h11'), dot(4.5, 6, 1.5), dot(4.5, 12, 1.5), dot(4.5, 18, 1.5)] },
  grid:     { name: 'Grid view', group: 'nav', d: [rect(3, 3, 7, 7, 2.25), rect(14, 3, 7, 7, 2.25), rect(3, 14, 7, 7, 2.25), rect(14, 14, 7, 7, 2.25)] },
  explore:  { name: 'Explore', group: 'nav', d: [RING, p('M15.75 8.25l-2.1 5.4-5.4 2.1 2.1-5.4z')] },
  overview: { name: 'Overview', group: 'nav', d: [rect(3.5, 3.5, 17, 17, 4), p('M3.5 9.75h17'), p('M10.75 9.75v10.75')] },
  menu:     { name: 'Menu', group: 'nav', d: [p('M4 6.5h16'), p('M4 12h16'), p('M4 17.5h16')] },
  activity: { name: 'Activity', group: 'nav', d: [p('M5.5 20v-5'), p('M12 20V4'), p('M18.5 20v-9.5')] },

  // Account and settings
  user:     { name: 'Person', group: 'account', d: [c(12, 7.5, 4), p('M5 20.5v-1a4.5 4.5 0 0 1 4.5-4.5h5a4.5 4.5 0 0 1 4.5 4.5v1')] },
  members:  { name: 'Members', group: 'account', d: [c(9, 7.5, 3.5), p('M2.5 20.5v-.5a4.5 4.5 0 0 1 4.5-4.5h4a4.5 4.5 0 0 1 4.5 4.5v.5'), p('M16 4.25a3.5 3.5 0 0 1 0 6.5'), p('M18.5 15.6a4.5 4.5 0 0 1 3 4.25v.65')] },
  account:  { name: 'Account', group: 'account', d: [RING, c(12, 9.25, 3), p('M6.6 18.25a6.75 6.75 0 0 1 10.8 0')] },
  lock:     { name: 'Password', group: 'account', d: [rect(4.5, 10, 15, 10.5, 3.5), p('M8 10V7.5a4 4 0 0 1 8 0V10'), p('M12 14v2.5')] },
  key:      { name: 'Token, API key', group: 'account', d: [c(8, 15.75, 4.5), p('M11.25 12.5L20 3.75'), p('M16.5 7.25l2.5 2.5'), p('M13.75 10l1.75 1.75')] },
  card:     { name: 'Plans, billing', group: 'account', d: [rect(2.5, 5, 19, 14, 4), p('M2.5 9.75h19'), p('M6.5 15h3.5')] },
  mail:     { name: 'Email', group: 'account', d: [rect(2.5, 5, 19, 14, 4), p('M3.25 8.4L12 14l8.75-5.6')] },
  settings: { name: 'Settings', group: 'account', d: [p('M3.5 7h9'), p('M18 7h2.5'), c(15.25, 7, 2.5), p('M3.5 17h2.5'), p('M11.5 17h9'), c(8.75, 17, 2.5)] },
  tools:    { name: 'Tools', group: 'account', d: [p('M20.46 6.38A4.75 4.75 0 1 1 17.62 3.54L17.9 6.1z'), p('M12.65 11.35L4.5 19.5')] },
  code:     { name: 'For developers', group: 'account', d: [p('M8.5 4H8a2.5 2.5 0 0 0-2.5 2.5v3c0 1.4-.9 2.5-2 2.5 1.1 0 2 1.1 2 2.5v3A2.5 2.5 0 0 0 8 20h.5'), p('M15.5 4h.5a2.5 2.5 0 0 1 2.5 2.5v3c0 1.4.9 2.5 2 2.5-1.1 0-2 1.1-2 2.5v3A2.5 2.5 0 0 1 16 20h-.5')] },
  experiment: { name: 'Experiment', group: 'account', d: [p('M8.75 3.5h6.5'), p('M10 3.5v5L4.9 16.6a2.6 2.6 0 0 0 2.2 3.9h9.8a2.6 2.6 0 0 0 2.2-3.9L14 8.5v-5'), p('M7.5 14.75h9')] },
  language: { name: 'Language', group: 'account', d: [p('M3 20.5l4.25-11.5 4.25 11.5'), p('M4.6 16.5h5.3'), p('M13.5 5.5h7.25'), p('M17.1 3.25v2.25'), p('M19.5 5.5c-.55 3.1-2.3 5.6-5 7.25'), p('M15.75 8.75c.9 1.75 2.5 3.1 4.75 4')] },
  sun:      { name: 'Light', group: 'account', d: [c(12, 12, 4.25), rays] },
  moon:     { name: 'Dark', group: 'account', d: [p('M20 14.5A8.5 8.5 0 1 1 9.5 4a6.75 6.75 0 0 0 10.5 10.5z')] },
};

const ICON_STROKE = (px) => px <= 16 ? 2.5 : px <= 20 ? 2.25 : px <= 24 ? 2 : 1.75;
function icon(id, px = 24, classes = '') {
  const I = ICONS[id];
  return `<svg class="${['shrink-0', I.spin && 'animate-spin', classes].filter(Boolean).join(' ')}" width="${px}" height="${px}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${ICON_STROKE(px)}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I.d.join('')}</svg>`;
}

export { ICON_STROKE, ICONS, icon };
