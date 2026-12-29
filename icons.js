// ============================================================
// icons.js • the ShipStatic icons
// The one definition of the icon set: every icon as SVG elements, drawn to Lucide's rules so an icon works at any size:
// a 24-unit grid with 1 unit of padding, a 2.25-unit line (Lucide's is 2), whole numbers for the straight lines, 4 units from
// one line's middle to the next. Most drawings are Lucide's with our rounder corners (lucide.dev, its notice is in LICENSE); a few are our own.
//
//   import { icon } from '@shipstatic/design/icons.js';
//
//   icon(id, px)     the icon as an <svg>, px wide, in the text color around it (currentColor). Its classes are
//                    Tailwind's own, written whole so a site's Tailwind finds them: shrink-0 holds its size in a
//                    row, and animate-spin turns the loader. A site's own classes come third, and join them
//   ICONS            every icon: { name, group, d (its SVG elements), spin (the loader turns) }
//   ICON_STROKE      the line, in grid units, at every size: it scales with the icon, so CSS may resize one
// ============================================================
const p = (d) => `<path d="${d}"/>`;
const c = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
const rect = (x, y, w, h, r = 4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`;
const dot = (x, y, r = 0) => r ? `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor"/>` : p(`M${x} ${y}h.01`);   // the line's own width, or r wider: it grows with the line
const RING = c(12, 12, 10);
const TRAY = p('M21 15v2a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4v-2');

// name: what the icon means, in our words • group: where it sits in the set
const ICONS = {
  // Putting things online
  online:   { name: 'Put it online', group: 'flow', d: [p('M13 2L8 9h8l-5 7'), TRAY] },
  deployment: { name: 'Deployment', group: 'flow', d: [rect(2, 8, 20, 13), p('M4 8.54V7a2.5 2.5 0 0 1 2.5-2.5h11A2.5 2.5 0 0 1 20 7v1.54')] },
  upload:   { name: 'Upload', group: 'flow', d: [p('M12 3v12'), p('M7 8l5-5 5 5'), TRAY] },
  download: { name: 'Download', group: 'flow', d: [p('M12 3v12'), p('M7 10l5 5 5-5'), TRAY] },
  site:     { name: 'Site', group: 'flow', d: [rect(2, 4, 20, 16), p('M2 9h20'), p('M10 4v5')] },
  folder:   { name: 'Folder', group: 'flow', d: [p('M2 7a4 4 0 0 1 4-4h2a3 3 0 0 1 2.5 1.34L11.6 6H18a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4z')] },
  image:    { name: 'Image', group: 'flow', d: [rect(3, 3, 18, 18, 5), c(9, 9, 2), p('M21 15l-3.09-3.09a2 2 0 0 0-2.82 0L6.5 20.5')] },
  link:     { name: 'Link', group: 'flow', d: [p('M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71'), p('M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71')] },
  copy:     { name: 'Copy', group: 'flow', d: [rect(8, 8, 14, 14), p('M4 15.5A4 4 0 0 1 2 12V6a4 4 0 0 1 4-4h6a4 4 0 0 1 3.5 2')] },
  external: { name: 'Open', group: 'flow', d: [p('M15 3h6v6'), p('M10 14L21 3'), p('M18 13v4a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4v-7a4 4 0 0 1 4-4h4')] },
  redirect: { name: 'Redirect', group: 'flow', d: [p('M3 6h5a4 4 0 0 1 4 4v4a4 4 0 0 0 4 4h5'), p('M17 14l4 4-4 4')] },
  share:    { name: 'Share', group: 'flow', d: [p('M4 12v6a4 4 0 0 0 4 4h8a4 4 0 0 0 4-4v-6'), p('M16 6l-4-4-4 4'), p('M12 2v13')] },
  qr:       { name: 'QR code', group: 'flow', d: [rect(3, 3, 6, 6, 2), rect(15, 3, 6, 6, 2), rect(3, 15, 6, 6, 2), dot(15, 15), dot(21, 15), dot(18, 18), dot(15, 21), dot(21, 21)] },
  domain:   { name: 'Domain', group: 'flow', d: [RING, p('M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20'), p('M2 12h20')] },
  agent:    { name: 'Agent', group: 'flow', d: [p('M21 15a4 4 0 0 1-4 4h-5l-5 3v-3a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z'), p('M8 8l3 3-3 3'), p('M14 14h2')] },
  offline:  { name: 'Offline', group: 'flow', d: [p('M14 2H8a4 4 0 0 0-4 4v12a4 4 0 0 0 4 4h8a4 4 0 0 0 4-4V8z'), p('M9 12l6 6'), p('M15 12l-6 6')] },

  // Status
  live:     { name: 'Live, done', group: 'status', d: [RING, p('M8 12l3 3 5-5')] },
  pending:  { name: 'Pending', group: 'status', d: [RING, p('M12 6v6l4 2')] },
  paused:   { name: 'Paused', group: 'status', d: [RING, p('M10 9v6'), p('M14 9v6')] },
  alert:    { name: 'Needs you', group: 'status', d: [p('M21.73 18l-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3'), p('M12 9v4'), dot(12, 17)] },
  help:     { name: 'Help', group: 'status', d: [RING, p('M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3'), dot(12, 17)] },
  loader:   { name: 'Loading', group: 'status', spin: true, d: [p('M12 3a9 9 0 1 1-9 9')] },
  circle:   { name: 'Empty', group: 'status', d: [RING] },
  calendar: { name: 'Date', group: 'status', d: [rect(3, 4, 18, 18, 5), p('M3 10h18'), p('M8 2v4'), p('M16 2v4')] },
  signal:   { name: 'Signal', group: 'status', d: [dot(12, 12, 1), p('M7.76 16.24a6 6 0 0 1 0-8.48'), p('M16.24 7.76a6 6 0 0 1 0 8.48'), p('M4.93 19.07a10 10 0 0 1 0-14.14'), p('M19.07 4.93a10 10 0 0 1 0 14.14')] },

  // Actions
  check:    { name: 'Done', group: 'action', d: [p('M20 6L9 17l-5-5')] },
  close:    { name: 'Close', group: 'action', d: [p('M6 6l12 12'), p('M18 6L6 18')] },
  plus:     { name: 'Add', group: 'action', d: [p('M12 5v14'), p('M5 12h14')] },
  trash:    { name: 'Delete', group: 'action', d: [p('M3 6h18'), p('M8 6V5a3 3 0 0 1 3-3h2a3 3 0 0 1 3 3v1'), p('M19 6v12a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V6'), p('M10 11v6'), p('M14 11v6')] },
  search:   { name: 'Search', group: 'action', d: [c(11, 11, 8), p('M21 21l-4.3-4.3')] },
  refresh:  { name: 'Try again', group: 'action', d: [p('M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8'), p('M21 3v5h-5'), p('M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16'), p('M8 16H3v5')] },
  undo:     { name: 'Undo', group: 'action', d: [p('M9 14L4 9l5-5'), p('M4 9h10.5a5.5 5.5 0 0 1 0 11H11')] },
  tag:      { name: 'Label', group: 'action', d: [p('M12.59 2.59A2 2 0 0 0 11.17 2H6a4 4 0 0 0-4 4v5.17a2 2 0 0 0 .59 1.42l8.7 8.7a2.43 2.43 0 0 0 3.42 0l6.58-6.58a2.43 2.43 0 0 0 0-3.42z'), dot(7.5, 7.5, 0.5)] },
  more:     { name: 'More', group: 'action', d: [dot(5, 12, 1), dot(12, 12, 1), dot(19, 12, 1)] },
  morev:    { name: 'More, upright', group: 'action', d: [dot(12, 5, 1), dot(12, 12, 1), dot(12, 19, 1)] },
  logout:   { name: 'Log out', group: 'action', d: [p('M9 21H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4h2'), p('M16 17l5-5-5-5'), p('M21 12H9')] },

  // Moving around
  down:     { name: 'Down', group: 'nav', d: [p('M6 9l6 6 6-6')] },
  up:       { name: 'Up', group: 'nav', d: [p('M6 15l6-6 6 6')] },
  left:     { name: 'Back', group: 'nav', d: [p('M15 6l-6 6 6 6')] },
  right:    { name: 'Next', group: 'nav', d: [p('M9 6l6 6-6 6')] },
  updown:   { name: 'Choose', group: 'nav', d: [p('M7 9l5-5 5 5'), p('M7 15l5 5 5-5')] },
  panel:    { name: 'Side panel', group: 'nav', d: [rect(3, 3, 18, 18, 5), p('M9 3v18')] },
  list:     { name: 'List view', group: 'nav', d: [p('M8 6h13'), p('M8 12h13'), p('M8 18h13'), dot(3, 6), dot(3, 12), dot(3, 18)] },
  grid:     { name: 'Grid view', group: 'nav', d: [rect(3, 3, 7, 7, 2), rect(14, 3, 7, 7, 2), rect(3, 14, 7, 7, 2), rect(14, 14, 7, 7, 2)] },
  explore:  { name: 'Explore', group: 'nav', d: [RING, p('M16.24 7.76l-2.12 6.36-6.36 2.12 2.12-6.36z')] },
  overview: { name: 'Overview', group: 'nav', d: [rect(3, 3, 7, 9, 2), rect(14, 3, 7, 5, 2), rect(14, 12, 7, 9, 2), rect(3, 16, 7, 5, 2)] },
  menu:     { name: 'Menu', group: 'nav', d: [p('M4 6h16'), p('M4 12h16'), p('M4 18h16')] },
  activity: { name: 'Activity', group: 'nav', d: [p('M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2')] },

  // Account and settings
  user:     { name: 'Person', group: 'account', d: [c(12, 7, 4), p('M19 21v-1a5 5 0 0 0-5-5h-4a5 5 0 0 0-5 5v1')] },
  members:  { name: 'Members', group: 'account', d: [c(9, 7, 4), p('M16 21v-1a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v1'), p('M16 3.13a4 4 0 0 1 0 7.75'), p('M22 21v-1a5 5 0 0 0-3-4.58')] },
  account:  { name: 'Account', group: 'account', d: [RING, c(12, 9, 3), p('M6 20a6.5 6.5 0 0 1 12 0')] },
  lock:     { name: 'Password', group: 'account', d: [rect(3, 11, 18, 11), p('M7 11V7a5 5 0 0 1 10 0v4')] },
  key:      { name: 'Token, API key', group: 'account', d: [c(7.5, 15.5, 5.5), p('M21 2l-9.6 9.6'), p('M15.5 7.5l2.3 2.3a1 1 0 0 0 1.4 0l2.1-2.1a1 1 0 0 0 0-1.4L19 4')] },
  card:     { name: 'Plans, billing', group: 'account', d: [rect(2, 5, 20, 14), p('M2 10h20'), p('M6 15h3')] },
  mail:     { name: 'Email', group: 'account', d: [rect(2, 4, 20, 16), p('M22 8l-8.9 5.6a2 2 0 0 1-2.2 0L2 8')] },
  settings: { name: 'Settings', group: 'account', d: [c(6, 7, 3), p('M10 7h11'), c(18, 17, 3), p('M14 17H3')] },
  tools:    { name: 'Tools', group: 'account', d: [p('M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z')] },
  admin:    { name: 'Admin', group: 'account', d: [rect(2, 6, 20, 8, 2), p('M7 3v3'), p('M17 3v3'), p('M7 14v7'), p('M17 14v7'), p('M2.59 6.59 10 14'), p('M8 6l8 8'), p('M14 6l7.41 7.41')] },
  code:     { name: 'For developers', group: 'account', d: [p('M8 3a3 3 0 0 0-3 3v3.5A2.5 2.5 0 0 1 2.5 12 2.5 2.5 0 0 1 5 14.5V18a3 3 0 0 0 3 3'), p('M16 3a3 3 0 0 1 3 3v3.5a2.5 2.5 0 0 0 2.5 2.5 2.5 2.5 0 0 0-2.5 2.5V18a3 3 0 0 1-3 3')] },
  experiment: { name: 'Experiment', group: 'account', d: [p('M10 2v7l-5.3 9a2.7 2.7 0 0 0 2.3 4h10a2.7 2.7 0 0 0 2.3-4L14 9V2'), p('M8 2h8'), p('M6.5 15h11')] },
  language: { name: 'Language', group: 'account', d: [p('M5 8l6 6'), p('M4 14l6-6 2-3'), p('M2 5h12'), p('M7 2h1'), p('M22 22l-5-10-5 10'), p('M14 18h6')] },
  sun:      { name: 'Light', group: 'account', d: [c(12, 12, 4), p('M12 2v2'), p('M12 20v2'), p('M4.93 4.93l1.41 1.41'), p('M17.66 17.66l1.41 1.41'), p('M2 12h2'), p('M20 12h2'), p('M6.34 17.66l-1.41 1.41'), p('M19.07 4.93l-1.41 1.41')] },
  moon:     { name: 'Dark', group: 'account', d: [p('M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z')] },
};

const ICON_STROKE = 2.25;
function icon(id, px = 24, classes = '') {
  const I = ICONS[id];
  return `<svg class="${['shrink-0', I.spin && 'animate-spin', classes].filter(Boolean).join(' ')}" width="${px}" height="${px}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${ICON_STROKE}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I.d.join('')}</svg>`;
}

export { ICON_STROKE, ICONS, icon };
