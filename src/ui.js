const paths = {
  logo: '<path d="M4 13c0-4 4-7 8-5 1-4 8-5 8 1l2 2-3 1c-1 5-5 7-10 6L4 21l1-4-3-2z"/><circle cx="16.8" cy="8.7" r="1" fill="currentColor" stroke="none"/><path d="M8 13c2 2 4 2 6 0"/>',
  home: '<path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 21v-7h6v7"/>',
  sns: '<path d="M20 11a7 7 0 0 1-7 7H6l-4 3V9a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5z"/><path d="M7 11h.01M11 11h.01M15 11h.01"/>',
  bookmarks: '<path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z"/>',
  diary: '<rect x="5" y="3" width="15" height="18" rx="2"/><path d="M3 7h4M3 12h4M3 17h4m4-9h5m-5 4h4"/>',
  money: '<path d="M20 7V5a2 2 0 0 0-2-2L5 7m0 0h15a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a3 3 0 0 1-3-3v-7a3 3 0 0 1 3-3z"/><path d="M22 12h-5a2 2 0 0 0 0 4h5"/>',
  news: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h4v4H7zm8 0h2m-2 4h2M7 16h10"/>',
  settings: '<path d="m9 3-.8 2.4-2.4 1.4-2.5-.5L2 8.7l1.7 1.9v2.8L2 15.3l1.3 2.4 2.5-.5 2.4 1.4L9 21h3l.8-2.4 2.4-1.4 2.5.5 1.4-2.4-1.7-1.9v-2.8l1.7-1.9-1.4-2.4-2.5.5-2.4-1.4L12 3z" transform="translate(1.5)"/><circle cx="12" cy="12" r="2.5"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 5h2m4 0h2"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  cloud: '<path d="M7 18h10a4 4 0 1 0-.6-8 5 5 0 0 0-9.7 1.4A3.3 3.3 0 1 0 7 18Z"/>',
  rain: '<path d="M7 15h10a4 4 0 1 0-.6-8 5 5 0 0 0-9.7 1.4A3.3 3.3 0 1 0 7 15Zm2 3-1 3m6-3-1 3m6-3-1 3"/>',
  snow: '<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 3 3-3m-6 16 3-3 3 3"/>',
  sparkle: '<path d="M12 2c0 6-4 10-10 10 6 0 10 4 10 10 0-6 4-10 10-10-6 0-10-4-10-10Z"/>',
  left: '<path d="m15 5-7 7 7 7"/>',
  right: '<path d="m9 5 7 7-7 7"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  pencil: '<path d="m4 16-1 5 5-1L21 7l-4-4zM14 6l4 4"/>',
  trash: '<path d="M4 6h16M9 6V3h6v3M6 6l1 14h10l1-14M10 10v6m4-6v6"/>',
  star: '<path d="m12 3 2.8 5.8 6.4 1-4.6 4.5 1.1 6.4-5.7-3-5.7 3 1.1-6.4-4.6-4.5 6.4-1z"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="1.4"/><path d="m3 17 5-5 4 4 4-5 5 6"/>',
  check: '<path d="m5 12 4 4 10-10"/>',
  chart: '<path d="M3 4v16h18M7 15l4-4 4 2 5-7"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  external: '<path d="M13 4h7v7m0-7-9 9m7 0v7H4V6h7"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
  upload: '<path d="M12 16V4m-5 5 5-5 5 5M4 16v5h16v-5"/>',
  refresh: '<path d="M20 10a8 8 0 1 0 0 5M20 4v6h-6"/>',
};

export const esc = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);
export const icon = (name, size = 20) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${paths[name] ?? ''}</svg>`;
export const $ = (selector, root = document) => root.querySelector(selector);
export const all = (selector, root = document) => [...root.querySelectorAll(selector)];
export const on = (selector, event, listener, root = document) => $(selector, root)?.addEventListener(event, listener);
export const opt = (items, selected) => items.map((value) => `<option${value === selected ? ' selected' : ''}>${esc(value)}</option>`).join('');
export const button = (label, test, css = 'button', attrs = '') => `<button type="button" class="${css}" data-testid="${test}" ${attrs}>${label}</button>`;
export const iconButton = (symbol, label, test, attrs = '') => button(icon(symbol), test, 'icon-button', `aria-label="${label}" ${attrs}`);
export const submit = (label, test) => `<button type="submit" class="button primary" data-testid="${test}">${label}</button>`;
export const emptyState = (message, symbol = 'logo') => `<div class="empty card">${icon(symbol, 28)}<p>${message}</p></div>`;
export const sectionTitle = (title, symbol, extra = '') => `<div class="section-title"><h2>${icon(symbol, 18)}${title}</h2>${extra}</div>`;
export const error = (message, root = document) => { $('.form-error', root).textContent = message; };

export function choices(label, prefix, items, active, css = 'segmented') {
  return `<div class="${css}" role="group" aria-label="${label}">${items.map(([key, text]) => (
    button(text, `${prefix}${key}`, active === key ? 'selected' : '', `data-value="${esc(key)}" aria-pressed="${active === key}"`)
  )).join('')}</div>`;
}

export function attachImage(file) {
  if (!file?.type.startsWith('image/')) return Promise.reject(new Error('画像ファイルを選んでください'));
  const url = URL.createObjectURL(file);
  const image = new Image();
  image.src = url;
  return image.decode().then(() => {
    const scale = Math.min(1, 1024 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const ctx = canvas.getContext('2d', { alpha: false });
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.8);
  }).catch(() => { throw new Error('画像を読み込めませんでした'); })
    .finally(() => URL.revokeObjectURL(url));
}

export function download(content, type, filename) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
