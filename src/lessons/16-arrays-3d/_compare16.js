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

  const wrapEl = container.querySelector('[data-c16-wrap]');
  const host3d = container.querySelector('[data-c16-3d]');
  const host2d = container.querySelector('[data-c16-2d]');
  const modeBtns = [...container.querySelectorAll('[data-c16-mode]')];

  let mode = 'Both';
  let scene3d = null;
  let scene2d = null;
  let initError3d = null;
  let initError2d = null;
  let lastState = null;
  let lastOpts = {};
  let hasShown = false;
  let destroyed = false;
  let generation = 0;
  let pendingRaf = null;
  const pendingTimers = new Set();

  const updateLayout = () => {
    if (destroyed) return;
    const w = container.clientWidth || window.innerWidth;
    wrapEl.style.flexDirection = w < 640 ? 'column' : 'row';
  };
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateLayout) : null;
  ro?.observe(container);
  updateLayout();

  const diagnostics = {
    '3d': null,
    '2d': null,
    history: [],
  };

  function cancelPending() {
    if (pendingRaf !== null) {
      cancelAnimationFrame(pendingRaf);
      pendingRaf = null;
    }
    for (const id of pendingTimers) {
      clearTimeout(id);
    }
    pendingTimers.clear();
  }

  function scheduleSafe(token, fn) {
    const rafId = requestAnimationFrame(() => {
      pendingRaf = null;
      if (destroyed || token !== generation) return;
      fn();
    });
    pendingRaf = rafId;
  }

  function fixSvgHost(el) {
    for (const svg of el.querySelectorAll('svg')) {
      svg.style.setProperty('position', 'absolute', 'important');
      svg.style.setProperty('inset', '0', 'important');
      svg.style.setProperty('width', '100%', 'important');
      svg.style.setProperty('height', '100%', 'important');
    }
  }

  function clearFallback(host) {
    host.querySelector('[data-c16-fallback]')?.remove();
  }

  function showFallback(panel, host, phase, err) {
    clearFallback(host);
    const msg = err?.message || String(err || 'Unknown rendering error');
    const isWebgl = /webgl/i.test(msg);
    const otherMode = panel === '3d' ? '2D' : '3D';
    const el = document.createElement('div');
    el.setAttribute('data-c16-fallback', panel);
    el.style.cssText =
      'position:absolute;inset:0;z-index:15;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:20px;text-align:center;background:rgba(248,250,252,0.92);backdrop-filter:blur(4px);color:#1e293b;font-family:var(--font-sans,system-ui,sans-serif);';
    el.innerHTML = `
      <div style="font-size:13px;font-weight:700;color:#0f172a;">${panel.toUpperCase()} visualization unavailable</div>
      <div style="max-width:280px;font-size:12px;line-height:1.45;color:#475569;">${
        isWebgl
          ? 'WebGL is unavailable in this browser context. The 2D reference view remains active.'
          : `Error during ${phase}: ${msg.replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]))}`
      }</div>
      <div style="display:flex;gap:8px;margin-top:4px;">
        <button type="button" data-c16-switch="${otherMode}" style="border:1px solid rgba(15,23,42,0.14);border-radius:8px;background:#fff;color:#334155;padding:6px 12px;font-size:11px;font-weight:700;cursor:pointer;">Use ${otherMode} only</button>
      </div>
    `;
    el.querySelector('[data-c16-switch]')?.addEventListener('click', () => {
      if (destroyed) return;
      mode = otherMode;
      syncMode();
    });
    host.appendChild(el);
  }

  function recordError(panel, phase, err) {
    const entry = {
      panel,
      phase,
      message: err?.message || String(err || 'Unknown error'),
      stack: err?.stack || null,
      timestamp: Date.now(),
    };
    diagnostics[panel] = entry;
    diagnostics.history.push(entry);
    if (diagnostics.history.length > 50) diagnostics.history.shift();
    console.error(`[compare16:${panel}:${phase}]`, err);
  }

  function runShow(panel, scene, host, state, opts) {
    if (!scene || destroyed) return;
    try {
      scene.show(state, opts);
      clearFallback(host);
      diagnostics[panel] = null;
    } catch (err) {
      recordError(panel, 'show', err);
      showFallback(panel, host, 'show', err);
    }
  }

  function destroyPanel(panel, scene, host) {
    if (scene) {
      try {
        scene.destroy?.();
      } catch (err) {
        recordError(panel, 'destroy', err);
      }
    }
    host.innerHTML = '';
  }

  function syncMode() {
    if (destroyed) return;
    generation += 1;
    const token = generation;
    cancelPending();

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

    let mounted3d = false;
    let mounted2d = false;

    if (want3d && !scene3d && !initError3d) {
      try {
        scene3d = create3D(host3d);
        mounted3d = true;
      } catch (err) {
        initError3d = err;
        scene3d = null;
        recordError('3d', 'init', err);
        showFallback('3d', host3d, 'init', err);
      }
    } else if (!want3d && (scene3d || initError3d)) {
      destroyPanel('3d', scene3d, host3d);
      scene3d = null;
      initError3d = null;
    }

    if (want2d && !scene2d && !initError2d) {
      try {
        scene2d = create2D(host2d);
        const id = lessonId || (location.hash.split('/')[1] || '').replace(/^lab16-/, '') || 'arrays';
        applySceneTheme(host2d, id);
        fixSvgHost(host2d);
        mounted2d = true;
      } catch (err) {
        initError2d = err;
        scene2d = null;
        recordError('2d', 'init', err);
        showFallback('2d', host2d, 'init', err);
      }
    } else if (!want2d && (scene2d || initError2d)) {
      destroyPanel('2d', scene2d, host2d);
      scene2d = null;
      initError2d = null;
    }

    if (hasShown && (mounted3d || mounted2d)) {
      const replayState = lastState;
      const replayOpts = { ...lastOpts, animate: true, intro: true };
      scheduleSafe(token, () => {
        if (mounted3d && scene3d) runShow('3d', scene3d, host3d, replayState, replayOpts);
        if (mounted2d && scene2d) runShow('2d', scene2d, host2d, replayState, replayOpts);
      });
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

  const api = {
    show(state = {}, opts = {}) {
      if (destroyed) return;
      generation += 1;
      cancelPending();
      lastState = state;
      lastOpts = opts;
      hasShown = true;
      if (scene3d) runShow('3d', scene3d, host3d, state, opts);
      if (scene2d) runShow('2d', scene2d, host2d, state, opts);
    },
    getDiagnostics() {
      return {
        mode,
        hasShown,
        destroyed,
        '3d': diagnostics['3d'],
        '2d': diagnostics['2d'],
        history: [...diagnostics.history],
      };
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      generation += 1;
      cancelPending();
      ro?.disconnect();
      destroyPanel('3d', scene3d, host3d);
      destroyPanel('2d', scene2d, host2d);
      scene3d = null;
      scene2d = null;
      container.innerHTML = '';
    },
  };

  container.__compare16Diagnostics = api.getDiagnostics;
  return api;
}
