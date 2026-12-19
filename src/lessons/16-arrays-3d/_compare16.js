import { applySceneTheme } from '../../engine/themes.js';

export function createCompare16Scene(container, create3D, create2D, lessonId = null) {
  container.style.position = 'relative';
  container.innerHTML = `
    <div data-c16-wrap style="position:absolute;inset:0;display:flex;gap:8px;min-height:0;min-width:0;">
      <div data-c16-3d class="system-view__stage" style="position:relative;flex:1;margin:0;min-height:0;min-width:0;"></div>
      <div data-c16-2d class="system-view__stage" style="position:relative;flex:1;margin:0;min-height:0;min-width:0;display:none;border-radius:10px;overflow:hidden;border:1px solid rgba(15,23,42,0.08);background:var(--stage,#f8fafc);"></div>
    </div>
    <div data-c16-bar style="position:absolute;top:12px;right:12px;z-index:20;display:inline-flex;align-items:center;gap:2px;padding:3px;border-radius:10px;border:1px solid rgba(15,23,42,0.12);background:rgba(255,255,255,0.92);backdrop-filter:blur(8px);box-shadow:0 6px 20px -8px rgba(15,23,42,0.18);font-family:var(--font-sans,system-ui,sans-serif);">
      ${['3D', 'Both', '2D']
        .map(
          (m) =>
            `<button type="button" data-c16-mode="${m}" style="border:0;border-radius:7px;height:24px;padding:0 9px;font-size:11px;font-weight:700;cursor:pointer;transition:all 0.15s ease;">${m}</button>`
        )
        .join('')}
    </div>
  `;

  const host3d = container.querySelector('[data-c16-3d]');
  const host2d = container.querySelector('[data-c16-2d]');
  const modeBtns = [...container.querySelectorAll('[data-c16-mode]')];

  let mode = 'Both';
  let scene3d = null;
  let scene2d = null;
  let lastState = null;
  let hasShown = false;
  let destroyed = false;

  function fixSvgHost(el) {
    for (const svg of el.querySelectorAll('svg')) {
      svg.style.setProperty('position', 'absolute', 'important');
      svg.style.setProperty('inset', '0', 'important');
      svg.style.setProperty('width', '100%', 'important');
      svg.style.setProperty('height', '100%', 'important');
    }
  }

  function syncMode() {
    modeBtns.forEach((b) => {
      const active = b.dataset.c16Mode === mode;
      b.style.background = active ? '#5E4496' : 'transparent';
      b.style.color = active ? '#FFFFFF' : '#475569';
      b.style.boxShadow = active ? '0 1px 3px rgba(94,68,150,0.35)' : 'none';
      b.setAttribute('aria-pressed', String(active));
    });

    const want3d = mode === '3D' || mode === 'Both';
    const want2d = mode === '2D' || mode === 'Both';

    host3d.style.display = want3d ? 'block' : 'none';
    host2d.style.display = want2d ? 'block' : 'none';

    if (want3d && !scene3d) {
      scene3d = create3D(host3d);
      if (hasShown) scene3d.show(lastState, { animate: true, intro: true });
    } else if (!want3d && scene3d) {
      scene3d.destroy?.();
      scene3d = null;
      host3d.innerHTML = '';
    }

    if (want2d && !scene2d) {
      scene2d = create2D(host2d);
      const id = lessonId || (location.hash.split('/')[1] || '').replace(/^lab16-/, '') || 'arrays';
      applySceneTheme(host2d, id);
      fixSvgHost(host2d);
      if (hasShown) scene2d.show(lastState, { animate: true, intro: true });
    } else if (!want2d && scene2d) {
      scene2d.destroy?.();
      scene2d = null;
      host2d.innerHTML = '';
    }
  }

  modeBtns.forEach((b) => {
    b.addEventListener('click', () => {
      const next = b.dataset.c16Mode;
      if (next === mode || destroyed) return;
      mode = next;
      syncMode();
    });
  });

  syncMode();

  return {
    show(state = {}, opts = {}) {
      lastState = state;
      hasShown = true;
      scene3d?.show(state, opts);
      scene2d?.show(state, opts);
    },
    destroy() {
      destroyed = true;
      scene3d?.destroy?.();
      scene2d?.destroy?.();
      scene3d = null;
      scene2d = null;
      container.innerHTML = '';
    },
  };
}
