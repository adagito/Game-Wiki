/**
 * Shared UI helpers: escaping, theme CSS injection, SVG icons, sortable tables,
 * contextual dossier navigation bars, toast notifications, and zoomable image lightbox.
 */

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const DARK_MAKO_THEME = {
  '--bg-primary': '#091118',
  '--bg-secondary': '#0F1A24',
  '--bg-surface': '#132230',
  '--bg-elevated': '#1A2D3E',
  '--bg-hover': '#20374B',
  '--border-subtle': 'rgba(56, 189, 248, 0.14)',
  '--border-default': 'rgba(56, 189, 248, 0.26)',
  '--border-strong': 'rgba(0, 229, 163, 0.45)',
  '--accent': '#00E5A3',
  '--accent-rgb': '0, 229, 163',
  '--accent-teal': '#38BDF8',
  '--accent-secondary': '#38BDF8',
  '--accent-secondary-rgb': '56, 189, 248',
  '--accent-peach': '#274056',
  '--accent-coral': '#FB7185',
  '--accent-warn': '#FBBF24',
  '--accent-warn-rgb': '251, 191, 36',
  '--accent-danger': '#F87171',
  '--accent-danger-rgb': '248, 113, 113',
  '--accent-purple': '#C084FC',
  '--text-primary': '#E6F4F8',
  '--text-secondary': '#B4D0DC',
  '--text-muted': '#7FA2B3'
};

const LIGHT_DEFAULT_THEME = {
  '--bg-primary': '#FDFCDC',
  '--bg-secondary': '#F7F4D0',
  '--bg-surface': '#FFFEF7',
  '--bg-elevated': '#FEEAD3',
  '--bg-hover': '#FED9B7',
  '--border-subtle': 'rgba(0, 129, 167, 0.14)',
  '--border-default': 'rgba(0, 129, 167, 0.25)',
  '--border-strong': 'rgba(0, 129, 167, 0.44)',
  '--accent': '#0081A7',
  '--accent-rgb': '0, 129, 167',
  '--accent-teal': '#00AFB9',
  '--accent-secondary': '#007E87',
  '--accent-secondary-rgb': '0, 175, 185',
  '--accent-peach': '#FED9B7',
  '--accent-coral': '#F07167',
  '--accent-warn': '#A85410',
  '--accent-warn-rgb': '224, 154, 95',
  '--accent-danger': '#C63F35',
  '--accent-danger-rgb': '240, 113, 103',
  '--accent-purple': '#F07167',
  '--text-primary': '#0E2A38',
  '--text-secondary': '#2B4E5F',
  '--text-muted': '#537383'
};

let _lastLightTheme = {};

export function getColorMode() {
  try {
    const saved = window.localStorage.getItem('wiki:global:colorMode');
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // ignore storage errors
  }
  return 'light';
}

export function setColorMode(mode) {
  const next = mode === 'dark' ? 'dark' : 'light';
  try {
    window.localStorage.setItem('wiki:global:colorMode', next);
  } catch {
    // ignore storage errors
  }
  applyTheme(_lastLightTheme);
  window.dispatchEvent(new CustomEvent('wiki:theme-changed', { detail: { mode: next } }));
  return next;
}

export function getSpoilerFree() {
  try {
    return window.localStorage.getItem('wiki:global:spoilerFree') === 'true';
  } catch {
    return false;
  }
}

export function setSpoilerFree(enabled) {
  const next = Boolean(enabled);
  try {
    window.localStorage.setItem('wiki:global:spoilerFree', next ? 'true' : 'false');
  } catch {
    // ignore storage errors
  }
  window.dispatchEvent(new CustomEvent('wiki:spoiler-changed', { detail: { enabled: next } }));
  return next;
}

export function applyTheme(themeObj = {}) {
  const root = document.documentElement;
  _lastLightTheme = themeObj || {};
  const mode = getColorMode();
  root.dataset.theme = mode;
  const merged = mode === 'dark' ? DARK_MAKO_THEME : { ...LIGHT_DEFAULT_THEME, ..._lastLightTheme };
  for (const [k, v] of Object.entries(merged)) {
    root.style.setProperty(k, v);
  }
}

const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6.5h-5V21H4a1 1 0 0 1-1-1z"/>',
  layout: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
  compass: '<circle cx="12" cy="12" r="9"/><polygon points="15.5 8.5 13.8 13.8 8.5 15.5 10.2 10.2 15.5 8.5"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
  flask: '<path d="M10 2v6l-5 9.5A2 2 0 0 0 6.75 20.5h10.5a2 2 0 0 0 1.75-3L14 8V2"/><path d="M8.5 2h7"/><path d="M7 14h10"/>',
  skull: '<circle cx="12" cy="10" r="7"/><path d="M9 17v3h6v-3"/><circle cx="9.5" cy="10.5" r="1"/><circle cx="14.5" cy="10.5" r="1"/>',
  trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
  sparkles: '<path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9Z"/><path d="M5 3v4"/><path d="M3 5h4"/><path d="M19 17v4"/><path d="M17 19h4"/>',
  'book-open': '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
  'arrow-left': '<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>',
  'arrow-right': '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  'chevron-left': '<path d="m15 18-6-6 6-6"/>',
  'chevron-right': '<path d="m9 18 6-6-6-6"/>',
  search: '<circle cx="11" cy="11" r="7.5"/><path d="m20 20-3.5-3.5"/>',
  menu: '<path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h16"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  refresh: '<path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  'filter-x': '<path d="M13.013 3H2l8 9.46V19l4 2v-8.54l.9-1.055"/><path d="m22 3-5 5"/><path d="m17 3 5 5"/>',
  'external-link': '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  gamepad: '<line x1="6" y1="11" x2="10" y2="11"/><line x1="8" y1="9" x2="8" y2="13"/><line x1="15" y1="12" x2="15.01" y2="12"/><line x1="18" y1="10" x2="18.01" y2="10"/><path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z"/>',
  layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  sliders: '<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
  package: '<path d="M16.5 9.4 7.55 4.24"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.29 7 12 12 20.71 7"/><line x1="12" y1="22" x2="12" y2="12"/>',
  smartphone: '<rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/>',
  puzzle: '<path d="M19.439 7.85c-.049.322.059.648.289.878l1.568 1.568c.47.47.706 1.087.706 1.704s-.235 1.233-.706 1.704l-1.611 1.611a.98.98 0 0 1-.837.276c-.47-.07-.802-.48-.968-.925a2.501 2.501 0 1 0-3.214 3.214c.446.166.855.497.925.968a.979.979 0 0 1-.276.837l-1.61 1.61a2.404 2.404 0 0 1-1.705.707 2.402 2.402 0 0 1-1.704-.706l-1.568-1.568a1.026 1.026 0 0 0-.877-.29c-.493.074-.84.504-1.02.968a2.5 2.5 0 1 1-3.237-3.237c.464-.18.894-.527.967-1.02a1.026 1.026 0 0 0-.289-.877l-1.568-1.568A2.402 2.402 0 0 1 1.998 12c0-.617.236-1.234.706-1.704L4.23 8.77c.24-.24.581-.353.917-.303.515.077.877.528 1.073 1.01a2.5 2.5 0 1 0 3.259-3.259c-.482-.196-.933-.558-1.01-1.073-.05-.336.062-.676.303-.917l1.525-1.525A2.402 2.402 0 0 1 12 1.998c.617 0 1.234.236 1.704.706l1.568 1.568c.23.23.556.338.877.29.493-.074.84-.504 1.02-.968a2.5 2.5 0 1 1 3.237 3.237c-.464.18-.894.527-.967 1.02Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  'eye-off': '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" y1="2" x2="22" y2="22"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  'git-branch': '<line x1="6" y1="3" x2="6" y2="15"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/>',
  swap: '<path d="m16 3 4 4-4 4"/><path d="M20 7H4"/><path d="m8 21-4-4 4-4"/><path d="M4 17h16"/>',
  'alert-triangle': '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>'
};

export function icon(name, size = 16) {
  const body = ICONS[name] || ICONS.layers;
  return `<svg class="ui-icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

export function renderDossierNavBar({ router, listRoute, listLabel, rightHtml = '' }) {
  const prev = router?.getPreviousEntry ? router.getPreviousEntry() : null;
  const current = router?.currentHash ? router.currentHash() : '';
  const hasDistinctPrev = Boolean(prev && prev.hash && prev.hash !== current);

  let leftHtml = '';
  if (hasDistinctPrev) {
    const prevLabel = prev.label ? `Back to ${prev.label}` : 'Back to Previous Page';
    leftHtml = `
      <button type="button" class="btn btn-sm dossier-back-btn" data-dossier-back="1">
        ${icon('arrow-left', 14)}
        <span>${escapeHtml(prevLabel)}</span>
      </button>
      ${prev.hash !== listRoute ? `<a class="btn btn-ghost btn-sm" href="${escapeHtml(listRoute)}">${escapeHtml(listLabel)}</a>` : ''}
    `;
  } else {
    leftHtml = `
      <a class="btn btn-sm" href="${escapeHtml(listRoute)}">
        ${icon('arrow-left', 14)}
        <span>${escapeHtml(listLabel)}</span>
      </a>
    `;
  }

  return `
    <div class="dossier-nav-bar">
      <div class="dossier-nav-left">${leftHtml}</div>
      ${rightHtml ? `<div class="dossier-nav-right">${rightHtml}</div>` : ''}
    </div>
  `;
}

export function wireDossierNavBar(container, router) {
  container.querySelector('[data-dossier-back]')?.addEventListener('click', () => {
    router?.back();
  });
}

export function showToast(message, tone = 'info') {
  let host = document.getElementById('toast-host');
  if (!host) {
    host = document.createElement('div');
    host.id = 'toast-host';
    host.className = 'toast-host';
    document.body.appendChild(host);
  }
  const el = document.createElement('div');
  el.className = `toast toast-${tone}`;
  el.textContent = message;
  host.appendChild(el);
  setTimeout(() => {
    el.classList.add('toast-out');
    setTimeout(() => el.remove(), 250);
  }, 3000);
}

export function openLightbox({ src, fallbackSrc, title = '', subtitle = '' }) {
  closeLightbox();
  const overlay = document.createElement('div');
  overlay.id = 'wiki-lightbox';
  overlay.className = 'lightbox-overlay';
  overlay.innerHTML = `
    <div class="lightbox-card" role="dialog" aria-modal="true">
      <div class="lightbox-head">
        <div>
          <strong>${escapeHtml(title)}</strong>
          ${subtitle ? `<div class="muted small">${escapeHtml(subtitle)}</div>` : ''}
        </div>
        <button class="btn btn-ghost btn-sm" id="lb-close" aria-label="Close">${icon('x', 15)}</button>
      </div>
      <div class="lightbox-body">
        <img id="lb-img" referrerpolicy="no-referrer" src="${escapeHtml(src || fallbackSrc || '')}" alt="${escapeHtml(title)}" />
      </div>
    </div>
  `;
  document.body.appendChild(overlay);
  const img = overlay.querySelector('#lb-img');
  if (fallbackSrc && src !== fallbackSrc) {
    img.addEventListener('error', () => {
      if (img.src !== fallbackSrc) img.src = fallbackSrc;
    }, { once: true });
  }
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay || e.target.closest('#lb-close')) closeLightbox();
  });
  const esc = (e) => {
    if (e.key === 'Escape') {
      closeLightbox();
      document.removeEventListener('keydown', esc);
    }
  };
  document.addEventListener('keydown', esc);
}

export function closeLightbox() {
  const existing = document.getElementById('wiki-lightbox');
  if (existing) existing.remove();
}

export function formatNum(n) {
  if (n === null || n === undefined || n === '') return '—';
  const num = Number(n);
  return Number.isFinite(num) ? num.toLocaleString() : String(n);
}

/**
 * Attaches sortable header behavior to a table container.
 * columns: [{ key, label, numeric?, render(row) }]
 */
export function renderSortableTable({
  container,
  rows,
  columns,
  initialSortKey = null,
  initialSortDir = 'asc',
  onRowClick = null,
  onSortChange = null,
  emptyMessage = 'No matching entries found.'
}) {
  let sortKey = initialSortKey;
  let sortDir = initialSortDir;

  function draw() {
    const sorted = [...rows];
    if (sortKey) {
      const col = columns.find((c) => c.key === sortKey);
      sorted.sort((a, b) => {
        const va = col?.sortValue ? col.sortValue(a) : a[sortKey];
        const vb = col?.sortValue ? col.sortValue(b) : b[sortKey];
        let cmp = 0;
        if (col?.numeric) {
          cmp = (Number(va) || 0) - (Number(vb) || 0);
        } else {
          cmp = String(va ?? '').localeCompare(String(vb ?? ''), undefined, { numeric: true });
        }
        return sortDir === 'asc' ? cmp : -cmp;
      });
    }

    if (!sorted.length) {
      container.innerHTML = `<div class="empty-state">${escapeHtml(emptyMessage)}</div>`;
      return;
    }

    const headHtml = columns
      .map((c) => {
        const active = sortKey === c.key;
        const arrow = active ? (sortDir === 'asc' ? ' ▲' : ' ▼') : '';
        return `<th class="${c.sortable !== false ? 'sortable' : ''} ${active ? 'sorted' : ''}" data-sort-key="${escapeHtml(c.key)}">${escapeHtml(c.label)}${arrow}</th>`;
      })
      .join('');

    const bodyHtml = sorted
      .map((row, idx) => {
        const tds = columns
          .map((c) => `<td data-label="${escapeHtml(c.label)}">${c.render ? c.render(row) : escapeHtml(row[c.key])}</td>`)
          .join('');
        return `<tr data-row-idx="${idx}" class="${onRowClick ? 'clickable-row' : ''}">${tds}</tr>`;
      })
      .join('');

    container.innerHTML = `
      <div class="table-wrap">
        <table class="wiki-table">
          <thead><tr>${headHtml}</tr></thead>
          <tbody>${bodyHtml}</tbody>
        </table>
      </div>
    `;

    container.querySelectorAll('th.sortable').forEach((th) => {
      th.addEventListener('click', () => {
        const k = th.dataset.sortKey;
        const col = columns.find((c) => c.key === k);
        if (!col || col.sortable === false) return;
        if (sortKey === k) {
          sortDir = sortDir === 'asc' ? 'desc' : 'asc';
        } else {
          sortKey = k;
          sortDir = 'asc';
        }
        if (typeof onSortChange === 'function') {
          onSortChange(sortKey, sortDir);
        }
        draw();
      });
    });

    if (onRowClick) {
      container.querySelectorAll('tbody tr').forEach((tr) => {
        tr.addEventListener('click', (e) => {
          if (e.target.closest('a, button, input, label')) return;
          const idx = Number(tr.dataset.rowIdx);
          onRowClick(sorted[idx]);
        });
      });
    }
  }

  draw();
}
