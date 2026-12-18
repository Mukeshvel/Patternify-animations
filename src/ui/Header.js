import { icon } from './icons.js';

const NAV_ITEMS = [
  { label: 'Learn', icon: 'book', active: true },
];

const CONTACT = {
  name: 'Mukeshvel',
  email: '25it068@rmkec.ac.in',
  linkedin: 'https://www.linkedin.com/in/mukeshvel-m-531673381/',
};

const LINKEDIN_MARK_SVG = `<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93zM6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37z"/></svg>`;

function searchShortcutHint() {
  const platform =
    navigator.userAgentData?.platform || navigator.platform || navigator.userAgent;
  return /mac|iphone|ipad|ipod/i.test(platform) ? '⌘K' : 'Ctrl K';
}

const BRAND_MARK = `
  <svg viewBox="0 0 32 32" aria-hidden="true">
    <rect width="32" height="32" rx="8" style="fill:var(--brand-tile)"/>
    <g fill="none" stroke-width="1.700" stroke-linejoin="round" stroke-linecap="round">
      <path d="M16 6.500 25 11l-9 4.500L7 11z" style="fill:var(--coral);stroke:var(--coral)"/>
      <path d="m7 16 9 4.500 9-4.500" style="stroke:var(--brand-line)"/>
      <path d="m7 21 9 4.500 9-4.500" style="stroke:var(--brand-line)"/>
    </g>
  </svg>`;

export function renderHeader() {
  const navHtml = NAV_ITEMS.map((item) =>
    item.soon
      ? `<button class="nav__item" type="button" data-soon="${item.soon}">${icon(item.icon)}<span>${item.label}</span></button>`
      : `<a class="nav__item${item.active ? ' is-active' : ''}" href="#"${item.active ? ' aria-current="page"' : ''}>${icon(item.icon)}<span>${item.label}</span></a>`
  ).join('');

  const isDark = document.documentElement.dataset.theme === 'dark';

  return `
  <header class="topbar">
    <button class="tool-btn tool-btn--icon topbar__menu" type="button" data-menu aria-label="Course contents" aria-expanded="false">${icon('menu')}</button>
    <a class="brand" href="#" aria-label="Algo Lab home">
      <span class="brand__mark">${BRAND_MARK}</span>
      <span class="brand__name">Algo <mark>Lab</mark></span>
    </a>
    <nav class="nav" aria-label="Sections">${navHtml}</nav>
    <div class="topbar__tools">
      <button class="search" type="button" data-search aria-haspopup="dialog" aria-keyshortcuts="Control+K Meta+K" aria-label="Search topics and algorithms">
        ${icon('search')}
        <span class="search__hint">Search topics, algorithms...</span>
        <kbd>${searchShortcutHint()}</kbd>
      </button>
      <button class="tool-btn tool-btn--lang" type="button" data-soon="Only English is enabled in this focused rebuild." aria-label="Language: English">
        ${icon('globe')}<span>EN</span>${icon('chevronDown', 'tool-btn__caret')}
      </button>
      <button class="tool-btn tool-btn--icon" type="button" data-theme-toggle aria-label="${isDark ? 'Switch to the light theme' : 'Switch to the dark theme'}">${icon(isDark ? 'sun' : 'moon')}</button>
      <div class="author" role="group" aria-label="Contact">
        <a class="author__mark" href="${CONTACT.linkedin}" target="_blank" rel="noopener noreferrer" aria-label="Contact ${CONTACT.name} on LinkedIn">${LINKEDIN_MARK_SVG}</a>
        <span class="author__text">
          <small>Contact · <a href="mailto:${CONTACT.email}">${CONTACT.email}</a></small>
          <b><a href="${CONTACT.linkedin}" target="_blank" rel="noopener noreferrer"><mark>${CONTACT.name}</mark></a></b>
        </span>
      </div>
    </div>
  </header>`;
}
