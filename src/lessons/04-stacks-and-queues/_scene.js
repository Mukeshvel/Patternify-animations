import { SCENE_DEFS, defaultIso, pointsToPath, round2 } from '../../engine/iso.js';
import { createStage } from '../../engine/stage.js';
import {
  blockMarkup,
  centerPivot,
  hatchPlate,
  setTagText,
  slabMarkup,
  tagMarkup,
  wireframeEdges,
} from '../../engine/shapes.js';

const OP_ICONS = {
  plus: `<path d="M12 5v14"/><path d="M5 12h14"/>`,
  minus: `<path d="M5 12h14"/>`,
  eye: `<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.600 6.500-10 6.500S2 12 2 12z"/><circle cx="12" cy="12" r="2.800"/>`,
  hash: `<path d="M4.500 9h15"/><path d="M4.500 15h15"/><path d="M10 4 8.500 20"/><path d="M15.500 4 14 20"/>`,
  square: `<rect x="5" y="5" width="14" height="14" rx="2"/>`,
};

export const joinCls = (...list) => list.filter(Boolean).join(' ');
const r1 = (n) => Math.round(n * 10) / 10;

export function feedArrowMarkup({ from, to, y, z }) {
  const p0 = defaultIso.project(from, y, z);
  const p1 = defaultIso.project(to, y, z);
  const fwd = [defaultIso.cx, defaultIso.sy];
  const perp = [-defaultIso.sy, defaultIso.cx];
  const base = [p1[0] - fwd[0] * 19, p1[1] - fwd[1] * 19];
  const head = [p1, [base[0] + perp[0] * 10, base[1] + perp[1] * 10], [base[0] - perp[0] * 10, base[1] - perp[1] * 10]];
  return `
    <g class="feed">
      <path class="s-arrow" d="${pointsToPath([p0, base], false)}"/>
      <path class="f-ink s-ink" d="${pointsToPath(head)}"/>
    </g>`;
}

export function drawTranslate(props, el) {
  el.setAttribute('transform', `translate(${round2(props.tx ?? 0)} ${round2(props.ty ?? 0)})`);
}

export function stackBandMarkup(z) {
  const outer = defaultIso.plate({ x: 11, y: 11, z, w: 198, d: 198, r: 10 });
  const inner = defaultIso.plate({ x: 38, y: 38, z, w: 144, d: 144, r: 8 });
  const bandPath = `${outer.d}${inner.d}`;
  const tiles = [
    { x: 11, y: 182, w: 47, d: 27 },
    { x: 62, y: 182, w: 72, d: 27, bold: true },
    { x: 138, y: 182, w: 71, d: 27 },
    { x: 182, y: 138, w: 27, d: 71 },
    { x: 182, y: 62, w: 27, d: 72, bold: true },
    { x: 182, y: 11, w: 27, d: 47 },
    { x: 11, y: 122, w: 27, d: 56 },
    { x: 11, y: 11, w: 27, d: 107 },
    { x: 42, y: 11, w: 74, d: 27 },
    { x: 120, y: 11, w: 58, d: 27 },
  ]
    .map((tile) => hatchPlate({ ...tile, z }))
    .join('');

  return `
    <clipPath id="sc-band"><path d="${bandPath}" clip-rule="evenodd"/></clipPath>
    <path class="f-blush-soft" d="${bandPath}" fill-rule="evenodd"/>
    <g clip-path="url(#sc-band)">${tiles}</g>`;
}

const FLOOR_Z = -40;
const BLOCK_DIMS = { w: 80, d: 80, h: 41 };
const STACK_STEP_Z = 53;
const STACK_XY = 54;
const GUIDE = { at: 46, side: 96 };
const PEEK_Z = 12;
const GUIDE_H = 222;
const TRAY = { side: 110, h: 26, r: 9 };
const INBOX_POS = { x: -192.5, y: 55 };
const OUTBOX_POS = { x: 275, y: 55 };
const TRAY_TOP_Z = FLOOR_Z + TRAY.h;
const TRAY_INSET = (TRAY.side - BLOCK_DIMS.w) / 2;

const STACK_OPS = [
  { id: 'push', label: 'Push (x)', icon: 'plus' },
  { id: 'pop', label: 'Pop ()', icon: 'minus' },
  { id: 'top', label: 'Top ()', icon: 'eye' },
  { id: 'size', label: 'Size ()', icon: 'hash' },
  { id: 'empty', label: 'Empty ()', icon: 'square' },
];

const ARC_ANIM = { dur: 900, arc: 64, ease: 'inOut', land: 0.11 };
const DROP_ANIM = { ease: 'drop', dur: 540, land: 0.12 };
const CASCADE_TIMING = { appear: 320, wait: 90, clear: 520 };
const POP_ANIM = { from: { s: 0.3 }, ease: 'back', dur: 400 };

function opsPanelMarkup(iso) {
  const [rightX] = iso.project(GUIDE.at + GUIDE.side, GUIDE.at, 0);
  const box = { x: r1(rightX + 70), y: 25, w: 147, h: 226, head: 30 };
  const connY = box.y + 96;

  const rows = STACK_OPS.map((op, i) => {
    const y = 44 + i * 35.5;
    return `
      <g class="ops__row" data-op="${op.id}">
        <rect x="14" y="${y}" width="119" height="28" rx="6.500"/>
        <svg class="ops__icon" x="24" y="${y + 6.5}" width="15" height="15" viewBox="0 0 24 24">${OP_ICONS[op.icon]}</svg>
        <text x="52" y="${y + 14.5}">${op.label}</text>
      </g>`;
  }).join('');

  return `
    <path class="s-lead s-lead--dash" d="M${r1(rightX)} 205H${r1(rightX + 30)}"/>
    <path class="s-lead" d="M${r1(rightX + 30)} 205H${box.x - 39}q9 0 9 -9V${connY + 9}q0 -9 9 -9H${box.x}"/>
    <circle class="tag__dot" cx="${r1(rightX)}" cy="205" r="4.300"/>
    <g class="ops" transform="translate(${box.x} ${box.y})">
      <rect class="ops__frame" width="${box.w}" height="${box.h}" rx="11"/>
      <path class="ops__head" d="M0 ${box.head}V11A11 11 0 0 1 11 0H${box.w - 11}A11 11 0 0 1 ${box.w} 11V${box.head}Z"/>
      <text class="ops__title" x="14" y="16">OPERATIONS</text>
      ${rows}
      <rect class="ops__outline" width="${box.w}" height="${box.h}" rx="11"/>
    </g>
    <circle class="tag__dot" cx="${box.x}" cy="${connY}" r="4.300"/>`;
}

function drawGuide(props, el, { iso }) {
  const [px, py] = iso.project(props.x ?? 0, props.y ?? 0, props.z ?? 0);
  el.setAttribute('transform', `translate(${r1(px)} ${r1(py)})`);
  const paths = el.lastElementChild.children;
  wireframeEdges({ w: GUIDE.side, d: GUIDE.side, h: Math.max(props.h, 0.5) }).forEach((d, i) =>
    paths[i].setAttribute('d', d)
  );
}

export function createStackScene(container, labelsById) {
  const stage = createStage(container, {
    view: [0, -8, 664, 484],
    origin: [342, 194],
    floor: FLOOR_Z,
    defs: SCENE_DEFS,
    label: 'Isometric diagram of a stack: blocks arrive on an input tray, pile up in a tower and leave by an output tray',
  });

  const blockIds = new Set();
  const blockPivot = centerPivot(BLOCK_DIMS);
  const trayMarkup = (label) =>
    slabMarkup({ w: TRAY.side, d: TRAY.side, h: TRAY.h, r: TRAY.r, label, text: 't-tray' });
  const arrowAnchor = { y: 110, z: -27 };

  stage.add('platform', {
    depth: 0,
    pivot: centerPivot({ w: 220, d: 220 }),
    markup: slabMarkup({ w: 220, d: 220, h: 40, r: 16, label: 'STACK SYSTEM', top: stackBandMarkup(40) }),
  });
  stage.add('inbox', { depth: 1, pivot: centerPivot({ w: TRAY.side, d: TRAY.side }), markup: trayMarkup('INPUT') });
  stage.add('outbox', { depth: 1, pivot: centerPivot({ w: TRAY.side, d: TRAY.side }), markup: trayMarkup('OUTPUT') });
  stage.add('feed-in', { depth: 2, markup: feedArrowMarkup({ from: INBOX_POS.x + TRAY.side, to: -33, ...arrowAnchor }) });
  stage.add('feed-out', { depth: 2, markup: feedArrowMarkup({ from: 220, to: OUTBOX_POS.x - 17, ...arrowAnchor }) });
  stage.add('guide', {
    depth: 3,
    props: { h: 0 },
    draw: drawGuide,
    markup: `<path class="f-ink s-ink" d="${defaultIso.plate({ x: 0, y: 0, z: 0, w: GUIDE.side, d: GUIDE.side }).d}"/><g class="s-dash"><path/><path/><path/><path/></g>`,
  });
  stage.add('lifo', {
    depth: 4,
    className: 'tag',
    markup: tagMarkup({ lines: ['Stack', '(LIFO)'], dx: -112, dy: -40, w: 76 }),
  });

  const opsActor = stage.add('ops', {
    depth: 4,
    draw: drawTranslate,
    props: { tx: 0, ty: 0 },
    markup: opsPanelMarkup(stage.iso),
  });
  const setActiveOp = (op) => {
    for (const row of opsActor.el.querySelectorAll('.ops__row')) {
      row.classList.toggle('is-active', row.dataset.op === op);
    }
  };

  stage.add('top', { depth: 88, className: 'tag tag--coral', markup: tagMarkup({ lines: ['top'], dx: -56, dy: -13.5, w: 38 }) });
  stage.add('say-top', { depth: 90, className: 'tag', markup: tagMarkup({ lines: [''], dx: -52, dy: -56, w: 104 }), setText: setTagText });
  stage.add('say-out', { depth: 90, className: 'tag', markup: tagMarkup({ lines: [''], dx: -52, dy: 16, w: 104 }), setText: setTagText });

  for (const [id, label] of Object.entries(labelsById)) {
    blockIds.add(id);
    stage.add(id, {
      className: 'block',
      depth: 20,
      pivot: blockPivot,
      markup: blockMarkup({ ...BLOCK_DIMS, label, text: label.length <= 3 ? 't-value' : 't-word' }),
    });
  }

  function zoneOf(id) {
    const { props } = stage.get(id);
    if (props.o <= 0.001) return 'nowhere';
    if (props.x < -40) return 'inbox';
    if (props.x > 220) return 'outbox';
    return 'tower';
  }

  function pulseFeed(times) {
    let cursor = 0;
    return times.flatMap((t) => {
      const kf = [
        { x: 15, ease: 'out', dur: 170, delay: Math.max(0, t - cursor) },
        { x: 0, ease: 'inOut', dur: 340 },
      ];
      cursor = Math.max(t, cursor) + 510;
      return kf;
    });
  }

  function buildTransition({ stack, inbox = null, out = [], peek = false, say = {}, cascade = false }, isIntro) {
    const introMs = (ms) => (isIntro ? ms : 0);
    const topIdx = stack.length - 1;
    const inboxBlock = { x: INBOX_POS.x + TRAY_INSET, y: INBOX_POS.y + TRAY_INSET, z: TRAY_TOP_Z, g: TRAY_TOP_Z };
    const fxMap = {};
    const addFx = (id, fx) => (fxMap[id] ??= []).push(fx);
    const spots = [];

    stage.get('top').rides = stage.get('say-top').rides = peek ? stack[topIdx] : null;

    const targets = {
      platform: { x: 0, y: 0, z: FLOOR_Z, g: FLOOR_Z, enter: { z: 150 }, ease: 'drop', dur: 600, land: 0.04 },
      inbox: { x: INBOX_POS.x, y: INBOX_POS.y, z: FLOOR_Z, g: FLOOR_Z, enter: { z: 130 }, ease: 'drop', dur: 540, delay: introMs(180), land: 0.06 },
      outbox: { x: OUTBOX_POS.x, y: OUTBOX_POS.y, z: FLOOR_Z, g: FLOOR_Z, enter: { z: 130 }, ease: 'drop', dur: 540, delay: introMs(300), land: 0.06 },
      'feed-in': { x: 0, y: 0, z: 0, enter: { x: -20 }, ease: 'out', dur: 380, delay: introMs(760) },
      'feed-out': { x: 0, y: 0, z: 0, enter: { x: -20 }, ease: 'out', dur: 380, delay: introMs(860) },
      guide: { x: GUIDE.at, y: GUIDE.at, z: 0, h: GUIDE_H, from: { h: 0 }, ease: 'out', dur: 760, delay: introMs(620) },
      lifo: { x: GUIDE.at, y: GUIDE.at + GUIDE.side, z: GUIDE_H, ...POP_ANIM, delay: introMs(1300) },
      ops: { tx: 0, ty: 0, from: { tx: 30 }, ease: 'out', dur: 560, delay: introMs(1450) },
    };

    const keep = new Set([...stack, ...out, inbox]);
    const leaving = [...blockIds].filter((id) => !keep.has(id) && zoneOf(id) !== 'nowhere');
    leaving.sort((a, b) => stage.get(b).props.z - stage.get(a).props.z).forEach((id, idx) => {
      const actor = stage.get(id);
      targets[id] = { o: 0, s: 0.5, z: actor.props.z + 26, ease: 'in', dur: 300, delay: idx * 60, cls: actor.cls };
    });

    const resetAt = introMs(840) + (leaving.length ? 360 + (leaving.length - 1) * 60 : 0);
    const destZone = (id) => (stack.includes(id) ? 'tower' : out.includes(id) ? 'outbox' : 'inbox');
    const movers = [...stack, ...out, inbox].filter((id) => id && zoneOf(id) !== 'nowhere' && zoneOf(id) !== destZone(id));
    const singleHop = movers.length <= 1 && movers.every((id) => zoneOf(id) === 'tower' || destZone(id) === 'tower');

    let dealCount = 0;
    const deal = (props) => {
      dealCount += 1;
      return [{ o: 0, s: 0.5, ease: 'in', dur: 220 }, { ...props, enter: { z: 150 }, ...DROP_ANIM, delay: 100 + dealCount * 120 }];
    };
    const dealEnd = () => 320 + dealCount * 120 + DROP_ANIM.dur;

    const feedInTimes = [];
    const arrivals = [];
    let didPop = false;

    stack.forEach((id, idx) => {
      const lifted = peek && idx === topIdx;
      const dest = {
        x: STACK_XY,
        y: STACK_XY,
        z: idx * STACK_STEP_Z + (lifted ? PEEK_Z : 0),
        g: idx * STACK_STEP_Z,
        depth: 20 + idx,
        cls: joinCls((idx > 0 || lifted) && 'is-lifted', idx < topIdx && 'is-covered', lifted && 'is-active'),
      };
      const from = zoneOf(id);

      if (from === 'tower') {
        const unchanged = Math.abs(stage.get(id).props.z - dest.z) < 0.5;
        targets[id] = { ...dest, ease: lifted ? 'back' : 'inOut', dur: unchanged ? 0 : 440, bob: lifted ? 3 : 0 };
      } else if (from === 'nowhere' && cascade) {
        const t = resetAt + arrivals.length * (CASCADE_TIMING.appear + CASCADE_TIMING.wait + CASCADE_TIMING.clear);
        const hopAt = t + CASCADE_TIMING.appear + CASCADE_TIMING.wait;
        targets[id] = [{ ...inboxBlock, depth: 60, ...POP_ANIM, dur: CASCADE_TIMING.appear, delay: t }, { ...dest, ...ARC_ANIM, delay: CASCADE_TIMING.wait }];
        feedInTimes.push(hopAt);
        arrivals.push({ slot: idx, time: hopAt + ARC_ANIM.dur });
      } else if (from === 'nowhere') {
        const t = resetAt + arrivals.length * 240;
        targets[id] = { ...dest, enter: { z: 170 }, ...DROP_ANIM, delay: t };
        arrivals.push({ slot: idx, time: t + DROP_ANIM.dur });
      } else if (singleHop) {
        targets[id] = { ...dest, ...ARC_ANIM };
        if (from === 'inbox') feedInTimes.push(0);
        arrivals.push({ slot: idx, time: ARC_ANIM.dur });
      } else {
        targets[id] = deal(dest);
        arrivals.push({ slot: idx, time: dealEnd() });
      }
    });

    for (const { slot, time } of arrivals) {
      stack.slice(0, slot).forEach((id, i) => {
        const dist = slot - i - 1;
        addFx(id, { type: 'squash', at: time + dist * 45, amp: 0.055 * 0.7 ** dist });
      });
      const belowId = stack[slot - 1];
      if (!belowId) continue;
      const frames = [].concat(targets[belowId]);
      const last = frames[frames.length - 1];
      const elapsed = frames.reduce((sum, f) => sum + (f.delay ?? 0) + (f.dur ?? 0), 0);
      frames[frames.length - 1] = { ...last, cls: last.cls.replace('is-covered', '').trim() };
      targets[belowId] = [...frames, { cls: last.cls, delay: Math.max(0, time - 130 - elapsed) }];
    }

    out.forEach((id, idx) => {
      const dest = {
        x: OUTBOX_POS.x + TRAY_INSET,
        y: OUTBOX_POS.y + TRAY_INSET,
        z: TRAY_TOP_Z + idx * STACK_STEP_Z,
        g: TRAY_TOP_Z + idx * STACK_STEP_Z,
        depth: 50 + idx,
        cls: joinCls(idx > 0 && 'is-lifted', idx < out.length - 1 && 'is-covered'),
      };
      const from = zoneOf(id);
      if (from === 'outbox') {
        targets[id] = { ...dest, dur: 420, delay: idx < out.length - 1 ? ARC_ANIM.dur - 150 : 0 };
      } else if (from === 'nowhere') {
        targets[id] = { ...dest, enter: { z: 150 }, ...DROP_ANIM, delay: resetAt + idx * 220 };
      } else if (singleHop) {
        targets[id] = { ...dest, ...ARC_ANIM, arc: 56 };
        didPop = true;
        out.slice(0, idx).forEach((belowId, i) => addFx(belowId, { type: 'squash', at: ARC_ANIM.dur + (idx - i - 1) * 45, amp: 0.055 }));
        spots.push({ x: dest.x, y: dest.y, z: TRAY_TOP_Z, w: BLOCK_DIMS.w, d: BLOCK_DIMS.d, depth: 1.5, at: ARC_ANIM.dur - 40 });
      } else {
        targets[id] = deal(dest);
      }
    });

    if (didPop) {
      stack.slice().reverse().forEach((id, i) => addFx(id, { type: 'squash', at: 130 + i * 45, amp: -0.035 }));
    }

    if (inbox) {
      const from = zoneOf(inbox);
      if (from === 'nowhere') {
        const delay = isIntro ? 1800 : feedInTimes.includes(0) ? 380 : 0;
        targets[inbox] = { ...inboxBlock, depth: 40, enter: { z: 140 }, ...DROP_ANIM, dur: 500, delay };
        spots.push({ x: inboxBlock.x, y: inboxBlock.y, z: TRAY_TOP_Z, w: BLOCK_DIMS.w, d: BLOCK_DIMS.d, depth: 1.5, at: delay + 460 });
      } else {
        targets[inbox] = from === 'inbox' ? { ...inboxBlock, depth: 40 } : singleHop ? { ...inboxBlock, depth: 40, ...ARC_ANIM } : deal({ ...inboxBlock, depth: 40 });
      }
    }

    if (feedInTimes.length) targets['feed-in'] = pulseFeed(feedInTimes);
    if (didPop) targets['feed-out'] = pulseFeed([ARC_ANIM.dur * 0.45]);

    if (stack.length) {
      const topPos = (slot) => ({ x: STACK_XY, y: STACK_XY + BLOCK_DIMS.d, z: slot * STACK_STEP_Z + BLOCK_DIMS.h / 2, o: 1, s: 1 });
      const topVisible = stage.get('top').props.o > 0.001;
      if (arrivals.length) {
        const frames = [];
        let cursor = 0;
        if (topVisible && !stack.some((id) => zoneOf(id) === 'tower')) {
          frames.push({ o: 0, s: 0.3, ease: 'in', dur: 180 });
          cursor = 180;
        }
        for (const { slot, time } of [...arrivals].sort((a, b) => a.time - b.time)) {
          const at = Math.max(cursor, time - 90);
          frames.push({ ...topPos(slot), z: topPos(slot).z + (peek && slot === topIdx ? PEEK_Z : 0), ...POP_ANIM, dur: 360, delay: at - cursor });
          cursor = at + 360;
        }
        targets.top = frames;
      } else {
        const pos = { ...topPos(topIdx), z: topPos(topIdx).z + (peek ? PEEK_Z : 0) };
        targets.top = topVisible ? { ...pos, ease: 'inOut', dur: 420, delay: didPop ? 120 : 0 } : { ...pos, ...POP_ANIM };
      }
    }

    const topZ = Math.max(stack.length, 1) * STACK_STEP_Z - (STACK_STEP_Z - BLOCK_DIMS.h) + (peek ? PEEK_Z : 0);
    if (say.top) {
      targets['say-top'] = { x: STACK_XY + BLOCK_DIMS.w / 2, y: STACK_XY + BLOCK_DIMS.d / 2, z: topZ, text: say.top, ...POP_ANIM, delay: 260 };
    }
    if (say.out) {
      const delay = didPop ? ARC_ANIM.dur - 60 : 0;
      targets['say-out'] = { x: OUTBOX_POS.x + TRAY.side, y: OUTBOX_POS.y + TRAY.side / 2, z: -30, text: say.out, ...POP_ANIM, delay };
      if (stage.get('say-out').props.o > 0.5) addFx('say-out', { type: 'squash', at: delay, amp: -0.16 });
    }

    for (const [id, fx] of Object.entries(fxMap)) {
      const spec = targets[id];
      if (spec) {
        if (Array.isArray(spec)) spec[0] = { ...spec[0], fx };
        else targets[id] = { ...spec, fx };
      }
    }

    return { targets, spots };
  }

  return {
    show(state, { animate = true, intro = false } = {}) {
      const { targets, spots } = buildTransition(state, intro);
      setActiveOp(state.op ?? null);
      stage.set(targets, { animate });
      if (animate) spots.forEach(stage.spot);
    },
    destroy: stage.destroy,
  };
}
