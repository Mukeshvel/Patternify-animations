import * as THREE from 'three';
import {
  GLASS_EASE,
  clamp01,
  createGlassStage,
  createNumberTexture,
  createSoftShadowTexture,
  lerp,
  makeRoundedBox,
  prefersReducedMotion,
} from '../../engine/glass3d.js';
import { createCodeCard, createFactsCard, createStepCard } from '../../ui/cards.js';

const VALUES = [4, 2, 7, 1, 8, 3, 6];
const WINDOW_SIZE = 3;

function createSlidingWindowScene(container, { values, size }) {
  const n = values.length;
  const pitch = 1.08;
  const startX = -((n - 1) * pitch) / 2;
  const cellX = (idx) => startX + idx * pitch;

  const glassStage = createGlassStage(container, {
    label: `3D diagram of a sliding window: a row of ${n} values with a window ${size} wide`,
    cameraPos: [0.35, 3.65, 7.85],
    lookAt: [0, 0.25, 0],
    fov: 29,
  });

  const { world, overlay, projectToOverlay } = glassStage;

  // Soft studio ground shadow under the base tray
  const shadowTex = createSoftShadowTexture('91, 33, 182');
  const shadowMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(n * pitch + 1.8, 2.7),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
    })
  );
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.set(0, -0.49, 0.04);
  world.add(shadowMesh);

  // Satin-ceramic base tray + violet under-rim
  const trayGroup = new THREE.Group();
  const trayW = n * pitch + 0.56;
  const trayTop = new THREE.Mesh(
    makeRoundedBox(trayW, 0.28, 1.38, 0.12, 5),
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.24,
      metalness: 0.02,
      clearcoat: 0.45,
      clearcoatRoughness: 0.18,
    })
  );
  trayTop.position.y = -0.22;
  trayTop.castShadow = true;
  trayTop.receiveShadow = true;

  const trayRim = new THREE.Mesh(
    makeRoundedBox(trayW + 0.04, 0.18, 1.42, 0.12, 5),
    new THREE.MeshPhysicalMaterial({
      color: 0xc4b5fd,
      roughness: 0.3,
      metalness: 0.05,
      clearcoat: 0.35,
    })
  );
  trayRim.position.y = -0.37;
  trayRim.castShadow = true;
  trayGroup.add(trayRim, trayTop);
  world.add(trayGroup);

  // Cubes
  const cubeGeo = makeRoundedBox(0.84, 0.84, 0.84, 0.13, 5);
  const idleTex = values.map((v) =>
    createNumberTexture(v, {
      bgTop: '#ffffff',
      bgBottom: '#eef2ff',
      fg: '#1e1b4b',
      border: 'rgba(199, 210, 254, 0.85)',
    })
  );
  const activeTex = values.map((v) =>
    createNumberTexture(v, {
      bgTop: '#f5f3ff',
      bgBottom: '#ddd6fe',
      fg: '#4c1d95',
      border: 'rgba(167, 139, 250, 0.95)',
    })
  );

  const blocks = values.map((_, idx) => {
    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: 0xf8faff,
      roughness: 0.2,
      metalness: 0.02,
      clearcoat: 0.55,
      clearcoatRoughness: 0.14,
    });
    const frontMat = new THREE.MeshPhysicalMaterial({
      map: idleTex[idx],
      roughness: 0.22,
      metalness: 0.02,
      clearcoat: 0.45,
      clearcoatRoughness: 0.14,
    });
    // Box face order: +x, -x, +y, -y, +z (front), -z
    const mesh = new THREE.Mesh(cubeGeo, [
      bodyMat,
      bodyMat,
      bodyMat,
      bodyMat,
      frontMat,
      bodyMat,
    ]);
    mesh.position.set(cellX(idx), 0.34, 0);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    world.add(mesh);

    return {
      mesh,
      bodyMat,
      frontMat,
      idleTex: idleTex[idx],
      activeTex: activeTex[idx],
      baseY: 0.34,
      curY: 0.34,
      fromY: 0.34,
      toY: 0.34,
      activeMix: 0,
      targetMix: 0,
    };
  });

  // Translucent Frosted-Purple Glass Window Hood
  const hoodW = (size - 1) * pitch + 1.06;
  const hoodH = 1.16;
  const hoodD = 1.18;
  const hoodGeo = makeRoundedBox(hoodW, hoodH, hoodD, 0.16, 5);
  const hoodGroup = new THREE.Group();

  const hoodGlass = new THREE.Mesh(
    hoodGeo,
    new THREE.MeshPhysicalMaterial({
      color: 0xd8b4fe,
      transmission: 0.62,
      transparent: true,
      opacity: 0.4,
      roughness: 0.14,
      metalness: 0.02,
      ior: 1.45,
      thickness: 0.5,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
      depthWrite: false,
    })
  );
  const hoodEdges = new THREE.LineSegments(
    new THREE.EdgesGeometry(hoodGeo, 24),
    new THREE.LineBasicMaterial({
      color: 0x8b5cf6,
      transparent: true,
      opacity: 0.55,
    })
  );
  hoodGroup.add(hoodGlass, hoodEdges);
  hoodGroup.visible = false;
  world.add(hoodGroup);

  // Two soft ghost trail hoods behind the active window
  const makeGhost = (opacity) => {
    const m = new THREE.Mesh(
      hoodGeo,
      new THREE.MeshPhysicalMaterial({
        color: 0xc4b5fd,
        transparent: true,
        opacity,
        roughness: 0.25,
        depthWrite: false,
      })
    );
    m.visible = false;
    world.add(m);
    return m;
  };
  const ghostNear = makeGhost(0.16);
  const ghostFar = makeGhost(0.08);

  // Razor-sharp glassmorphic HTML pills + motion indicator
  const sayPill = document.createElement('div');
  sayPill.className = 'glass3d-pill glass3d-pill--violet';

  const bestPill = document.createElement('div');
  bestPill.className = 'glass3d-pill glass3d-pill--best';

  const motionEl = document.createElement('div');
  motionEl.className = 'glass3d-motion';
  motionEl.innerHTML = `
    <span class="glass3d-motion__dot" style="width:5px;height:5px;opacity:0.4"></span>
    <span class="glass3d-motion__dot" style="width:6px;height:6px;opacity:0.65"></span>
    <span class="glass3d-motion__dot" style="width:7px;height:7px;opacity:0.9"></span>
    <svg class="glass3d-motion__arrow" viewBox="0 0 24 12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M2 6h18"/><path d="M15 2l5 4-5 4"/>
    </svg>`;

  overlay.append(sayPill, bestPill, motionEl);

  // Animation state
  let timeline = null;
  let hasIntroPlayed = false;
  let prevWinStart = null;
  let curWinX = cellX(1);
  let targetWinX = cellX(1);
  let winVisible = false;
  let bestTargetX = null;
  let recapStart = -1;

  const idleColor = new THREE.Color(0xf8faff);
  const activeColor = new THREE.Color(0xd8b4fe);

  function applyFrame(frame, animateWin = true) {
    const start = frame.start;
    const midX = cellX(start) + ((size - 1) * pitch) / 2;
    targetWinX = midX;
    if (!winVisible || !animateWin) {
      curWinX = midX;
    }
    winVisible = true;
    hoodGroup.visible = true;

    const showTrail = animateWin && prevWinStart !== null && start > prevWinStart;
    if (showTrail) {
      const prevMid = cellX(prevWinStart) + ((size - 1) * pitch) / 2;
      ghostNear.position.set(lerp(prevMid, midX, 0.45), 0.48, -0.02);
      ghostFar.position.set(prevMid, 0.48, -0.04);
      ghostNear.visible = true;
      ghostFar.visible = true;
      motionEl.classList.add('is-visible');
    } else {
      ghostNear.visible = false;
      ghostFar.visible = false;
      motionEl.classList.remove('is-visible');
    }
    prevWinStart = start;

    blocks.forEach((b, idx) => {
      const active = idx >= start && idx < start + size;
      b.fromY = b.curY;
      b.toY = active ? b.baseY + 0.24 : b.baseY;
      b.targetMix = active ? 1 : 0;
      const nextTex = active ? b.activeTex : b.idleTex;
      if (b.frontMat.map !== nextTex) {
        b.frontMat.map = nextTex;
        b.frontMat.needsUpdate = true;
      }
    });

    sayPill.textContent = frame.say;
    sayPill.classList.add('is-visible');
  }

  glassStage.setOnFrame((now, dt) => {
    // Smooth window slide
    const slideAlpha = prefersReducedMotion() ? 1 : 1 - Math.exp(-dt * 9);
    curWinX = lerp(curWinX, targetWinX, slideAlpha);
    hoodGroup.position.set(curWinX, 0.48, 0);

    // Fade ghost trail once settled
    const dist = Math.abs(targetWinX - curWinX);
    if (dist < 0.04) {
      ghostNear.visible = false;
      ghostFar.visible = false;
    }

    // Drive multi-frame timeline if active
    if (timeline) {
      const elapsed = now - timeline.startedAt;
      while (
        timeline.nextIdx < timeline.frames.length &&
        elapsed >= timeline.nextIdx * timeline.stepMs
      ) {
        applyFrame(timeline.frames[timeline.nextIdx], timeline.animate);
        timeline.nextIdx += 1;
      }
      if (timeline.nextIdx >= timeline.frames.length) {
        timeline = null;
      }
    }

    // Smooth cube lift & tint + optional recap wave hop
    const cubeAlpha = prefersReducedMotion() ? 1 : 1 - Math.exp(-dt * 11);
    blocks.forEach((b, idx) => {
      b.curY = lerp(b.curY, b.toY, cubeAlpha);
      b.activeMix = lerp(b.activeMix, b.targetMix, cubeAlpha);
      b.bodyMat.color.copy(idleColor).lerp(activeColor, b.activeMix);

      let hop = 0;
      if (recapStart > 0 && !prefersReducedMotion()) {
        const localT = (now - recapStart - idx * 95) / 340;
        if (localT > 0 && localT < 1) {
          hop = Math.sin(localT * Math.PI) * 0.24;
        }
      }
      b.mesh.position.y = b.curY + hop;
    });

    // Update overlay positions from 3D world coordinates
    if (winVisible) {
      const sayPos = projectToOverlay(new THREE.Vector3(curWinX, 1.48, 0));
      sayPill.style.left = `${sayPos.x}px`;
      sayPill.style.top = `${sayPos.y}px`;

      const motionPos = projectToOverlay(new THREE.Vector3(curWinX + 0.12, 1.15, 0));
      motionEl.style.left = `${motionPos.x}px`;
      motionEl.style.top = `${motionPos.y}px`;
    }

    if (bestTargetX !== null) {
      const bestPos = projectToOverlay(new THREE.Vector3(bestTargetX, -0.58, 0.72));
      bestPill.style.left = `${bestPos.x}px`;
      bestPill.style.top = `${bestPos.y}px`;
    }
  });

  function show({ frames = [], best = null, recap = false }, { animate = true, intro = false } = {}) {
    const doAnimate = animate && !prefersReducedMotion();
    timeline = null;
    recapStart = recap && doAnimate ? performance.now() + 220 : -1;

    if (!hasIntroPlayed && intro && doAnimate) {
      hasIntroPlayed = true;
      trayGroup.position.y = 0.2;
      blocks.forEach((b, idx) => {
        b.curY = b.baseY + 0.45 + idx * 0.04;
        b.toY = b.baseY;
      });
    } else {
      trayGroup.position.y = 0;
    }

    if (!frames.length) {
      winVisible = false;
      prevWinStart = null;
      hoodGroup.visible = false;
      ghostNear.visible = false;
      ghostFar.visible = false;
      sayPill.classList.remove('is-visible');
      motionEl.classList.remove('is-visible');
      blocks.forEach((b) => {
        b.toY = b.baseY;
        b.targetMix = 0;
        if (b.frontMat.map !== b.idleTex) {
          b.frontMat.map = b.idleTex;
          b.frontMat.needsUpdate = true;
        }
      });
    } else if (frames.length === 1 || !doAnimate) {
      applyFrame(frames[frames.length - 1], doAnimate);
    } else {
      applyFrame(frames[0], true);
      timeline = {
        frames,
        nextIdx: 1,
        stepMs: 1350,
        startedAt: performance.now(),
        animate: doAnimate,
      };
    }

    if (best) {
      bestTargetX = cellX(best.start) + ((size - 1) * pitch) / 2;
      bestPill.textContent = `best ${best.sum}`;
      bestPill.classList.add('is-visible');
    } else {
      bestTargetX = null;
      bestPill.classList.remove('is-visible');
    }
  }

  return {
    show,
    destroy: glassStage.destroy,
  };
}

const PSEUDOCODE = `
best_run(a, k):
    sum ← total of the first k items
    best ← sum
    for each step to the right:
        sum ← sum − the item leaving
        sum ← sum + the item entering
        if sum > best: best ← sum
    return best
`;

const makeFacts = (sums, note) => {
  const best = Math.max(...sums);
  return {
    rows: [
      {
        label: 'Sums so far',
        chips: sums.length
          ? sums.map((s) => ({ text: s, tone: s === best ? 'best' : '' }))
          : [{ text: 'none yet', tone: 'quiet' }],
      },
      { label: 'Best', value: sums.length ? best : '–', active: sums.length > 0 },
    ],
    note,
  };
};

export const slidingWindowLesson = {
  id: 'sliding-window',
  title: 'Sliding Window',
  createScene: (container) => createSlidingWindowScene(container, { values: VALUES, size: WINDOW_SIZE }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('Window sums')],
  steps: [
    {
      label: 'Best run of three',
      kind: 'Problem',
      body: [
        'Seven numbers in a row. Which three <em>next to each other</em> add up to the most?',
        'You could add up every run of three from scratch. But each run shares two of its numbers with the one before, so most of that adding is repeated.',
      ],
      note: {
        title: 'Picture it',
        text: 'A window three cells wide, sliding along the row.',
      },
      state: {},
      facts: makeFacts([]),
    },
    {
      label: 'The first window',
      kind: 'Start',
      body: [
        'Put the window over the first three values and add them up, the ordinary way.',
        '4 + 2 + 7 = 13. That is the best so far, because it is the only one so far.',
      ],
      state: {
        frames: [{ start: 0, say: '4 + 2 + 7 = 13' }],
        best: { start: 0, sum: 13 },
      },
      facts: makeFacts([13]),
      lines: [2, 3],
    },
    {
      label: 'Slide, don’t start over',
      kind: 'Slide',
      body: [
        'Move the window one cell right. One value leaves on the left and one enters on the right; the two in the middle were already counted.',
        'So take the old sum, subtract what left and add what came in: 13 − 4 + 1 = 10.',
      ],
      note: {
        title: 'Notice',
        text: 'Two operations, however wide the window is.',
      },
      state: {
        frames: [{ start: 1, say: '13 − 4 + 1 = 10' }],
        best: { start: 0, sum: 13 },
      },
      facts: makeFacts([13, 10]),
      lines: [5, 6],
    },
    {
      label: 'Keep the best',
      kind: 'Slide',
      body: [
        'Slide again: 10 − 2 + 8 = 16.',
        'That beats 13, so it becomes the best so far.',
      ],
      state: {
        frames: [{ start: 2, say: '10 − 2 + 8 = 16' }],
        best: { start: 2, sum: 16 },
      },
      facts: makeFacts([13, 10, 16]),
      lines: [7],
    },
    {
      label: 'To the end',
      kind: 'Slide',
      body: [
        'Two more slides reach the end of the row: 12, then 17.',
        'The best run of three is 8, 3, 6.',
      ],
      state: {
        frames: [
          { start: 3, say: '16 − 7 + 3 = 12' },
          { start: 4, say: '12 − 1 + 6 = 17' },
        ],
        best: { start: 4, sum: 17 },
      },
      facts: makeFacts([13, 10, 16, 12, 17]),
      lines: [4, 5, 6, 7],
    },
    {
      label: 'Why it is fast',
      kind: 'Cost',
      body: [
        'Each value entered the window once and left it once. That is all the work there was: <strong>O(n)</strong>.',
        'Adding every run from scratch would be O(n × k), and it gets worse the wider the window.',
      ],
      note: {
        title: 'Elsewhere',
        text: 'The same idea finds the longest stretch of text without a repeated letter. There the window grows and shrinks.',
      },
      state: {
        frames: [{ start: 4, say: '12 − 1 + 6 = 17' }],
        best: { start: 4, sum: 17 },
        recap: true,
      },
      facts: makeFacts([13, 10, 16, 12, 17], 'Seven values, five windows, four slides.'),
    },
  ],
};
