const VERSION_META = {
  1: 'Latest 3D (smooth + sprite badges)',
  2: 'Saturated 3D blocks',
  3: 'Initial 3D studio',
  4: '3D Sliding Window + 2D SVG',
  5: 'Enhanced 2D SVG (bevels + AO)',
  6: 'Early Lab 15 2D SVG (afa614c)',
  7: 'Frosted glass hood + L/R tones (e8332a2)',
  8: 'Original Chapter 15 Visual Lab (c4be31b)',
};

export function createVersionedScene(container, factories) {
  container.style.position = 'relative';
  container.innerHTML = `
    <div data-v-stage class="system-view__stage" style="position:absolute;inset:0;margin:0;"></div>
    <div data-v-bar style="position:absolute;top:12px;left:12px;z-index:20;display:inline-flex;align-items:center;gap:2px;padding:3px;border-radius:10px;border:1px solid rgba(15,23,42,0.12);background:rgba(255,255,255,0.92);backdrop-filter:blur(8px);box-shadow:0 6px 20px -8px rgba(15,23,42,0.18);font-family:var(--font-sans,system-ui,sans-serif);">
      <span style="padding:0 5px;font-size:10.5px;font-weight:700;letter-spacing:0.04em;color:#64748B;text-transform:uppercase;">Ver</span>
      <button type="button" data-v-prev aria-label="Newer version" title="Newer version" style="border:0;border-radius:6px;width:22px;height:24px;padding:0;font-size:13px;font-weight:700;cursor:pointer;background:transparent;color:#475569;display:inline-flex;align-items:center;justify-content:center;">‹</button>
      ${[1, 2, 3, 4, 5, 6, 7, 8]
        .map(
          (v) =>
            `<button type="button" data-v-btn="${v}" title="v${v}: ${VERSION_META[v]}" style="border:0;border-radius:7px;min-width:24px;height:24px;padding:0 6px;font-family:var(--font-mono,ui-monospace,monospace);font-size:11.5px;font-weight:700;cursor:pointer;transition:all 0.15s ease;">${v}</button>`
        )
        .join('')}
      <button type="button" data-v-next aria-label="Older version" title="Older version" style="border:0;border-radius:6px;width:22px;height:24px;padding:0;font-size:13px;font-weight:700;cursor:pointer;background:transparent;color:#475569;display:inline-flex;align-items:center;justify-content:center;">›</button>
    </div>
  `;

  const stageHost = container.querySelector('[data-v-stage]');
  const btns = [...container.querySelectorAll('[data-v-btn]')];
  const prevBtn = container.querySelector('[data-v-prev]');
  const nextBtn = container.querySelector('[data-v-next]');

  let activeVersion = 1;
  let activeScene = null;
  let lastState = {};
  let destroyed = false;

  function syncButtons() {
    btns.forEach((b) => {
      const v = Number(b.dataset.vBtn);
      const isCurrent = v === activeVersion;
      b.style.background = isCurrent ? '#5E4496' : 'transparent';
      b.style.color = isCurrent ? '#FFFFFF' : '#475569';
      b.style.boxShadow = isCurrent ? '0 1px 3px rgba(94,68,150,0.35)' : 'none';
      b.setAttribute('aria-pressed', String(isCurrent));
    });
    prevBtn.disabled = activeVersion <= 1;
    prevBtn.style.opacity = activeVersion <= 1 ? '0.35' : '1';
    prevBtn.style.cursor = activeVersion <= 1 ? 'not-allowed' : 'pointer';
    nextBtn.disabled = activeVersion >= 8;
    nextBtn.style.opacity = activeVersion >= 8 ? '0.35' : '1';
    nextBtn.style.cursor = activeVersion >= 8 ? 'not-allowed' : 'pointer';
  }

  function mountVersion(ver, { intro = false } = {}) {
    if (destroyed) return;
    activeScene?.destroy?.();
    stageHost.className = 'system-view__stage';
    stageHost.innerHTML = '';
    activeVersion = ver;
    syncButtons();
    const factory = factories[ver] || factories[1];
    activeScene = factory(stageHost);
    for (const svg of stageHost.querySelectorAll('svg')) {
      svg.style.setProperty('position', 'absolute', 'important');
      svg.style.setProperty('inset', '0', 'important');
      svg.style.setProperty('width', '100%', 'important');
      svg.style.setProperty('height', '100%', 'important');
    }
    activeScene.show(lastState, { animate: true, intro });
  }

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      const v = Number(b.dataset.vBtn);
      if (v === activeVersion) return;
      mountVersion(v, { intro: true });
    });
  });

  prevBtn.addEventListener('click', () => {
    if (activeVersion > 1) mountVersion(activeVersion - 1, { intro: true });
  });

  nextBtn.addEventListener('click', () => {
    if (activeVersion < 8) mountVersion(activeVersion + 1, { intro: true });
  });

  mountVersion(1, { intro: true });

  return {
    show(state = {}, opts = {}) {
      lastState = state;
      activeScene?.show(state, opts);
    },
    destroy() {
      destroyed = true;
      activeScene?.destroy?.();
      activeScene = null;
      container.innerHTML = '';
    },
  };
}
