import * as THREE from 'three';
import {
  createBrushedMetalMaps,
  createCeramicMaps,
  createChamferedRectGeometry,
  createContactShadowTexture,
  createLabelTexture,
  createStudio3D,
} from './_studio3d.js';

const NODE_KEYS = ['a', 'b', 'c', 'd'];
const PITCH = 2.6;
const BLOCK_W = 1.28;
const BLOCK_H = 1.1;
const BLOCK_D = 1.28;
const DECK_TOP_Y = 0.6;
const BAY_PAD_H = 0.055;

const PALETTES = {
  neutral: { body: new THREE.Color('#0EA5E9'), cap: new THREE.Color('#0284C7'), collar: new THREE.Color('#0369A1') },
  reversed: { body: new THREE.Color('#8B5CF6'), cap: new THREE.Color('#6D28D9'), collar: new THREE.Color('#4C1D95') },
  cur: { body: new THREE.Color('#F59E0B'), cap: new THREE.Color('#B45309'), collar: new THREE.Color('#78350F') },
  prev: { body: new THREE.Color('#14B8A6'), cap: new THREE.Color('#0F766E'), collar: new THREE.Color('#115E59') },
  next: { body: new THREE.Color('#EC4899'), cap: new THREE.Color('#BE185D'), collar: new THREE.Color('#831843') },
};

export function createReversingList3DScene(container, labels) {
  const slotX = (idx) => (idx - (NODE_KEYS.length - 1) / 2) * PITCH;
  const cursorPosX = (posKey) => {
    if (posKey === 'before') return slotX(0) - PITCH * 0.72;
    if (posKey === 'after') return slotX(NODE_KEYS.length - 1) + PITCH * 0.72;
    const idx = NODE_KEYS.indexOf(posKey);
    return idx >= 0 ? slotX(idx) : slotX(0);
  };

  const nodes = [];
  const links = [];
  const redrawQueue = [];

  const cursorTargets = { prev: null, cur: null, next: null, head: 'a' };
  const cursorPos = { prev: cursorPosX('before'), cur: slotX(0), next: slotX(1), head: slotX(0) };
  const cursorVel = { prev: 0, cur: 0, next: 0, head: 0 };
  const cursorBadges = {};
  let archGroup;

  const studio = createStudio3D(container, {
    legend: [
      { color: '#0284C7', label: 'prev' },
      { color: '#D97706', label: 'cur' },
      { color: '#DB2777', label: 'next' },
      { color: '#7C60B5', label: 'Reversed' },
    ],
    minVisibleW: 16.5,
    ariaLabel: 'Interactive 3D linked list pointer reversal visualization',
    onFontsReady: () => redrawQueue.forEach((fn) => fn()),
    onStepFrame: (dt, reduced) => {
      let anim = false;

      for (const k of ['prev', 'cur', 'next', 'head']) {
        const badge = cursorBadges[k];
        if (!badge) continue;
        const targetKey = cursorTargets[k];
        badge.visible = Boolean(targetKey);
        if (!targetKey) continue;
        const tx = cursorPosX(targetKey);
        if (reduced) {
          cursorPos[k] = tx;
          cursorVel[k] = 0;
        } else if (Math.abs(tx - cursorPos[k]) > 0.001 || Math.abs(cursorVel[k]) > 0.001) {
          cursorVel[k] += ((tx - cursorPos[k]) * 140 - cursorVel[k] * 22.5) * dt;
          cursorPos[k] += cursorVel[k] * dt;
          anim = true;
        } else {
          cursorPos[k] = tx;
          cursorVel[k] = 0;
        }
        badge.position.x = cursorPos[k];
      }

      const lambda = reduced ? 100 : 10.5;
      const alpha = reduced ? 1 : 1 - Math.exp(-lambda * dt);
      for (const n of nodes) {
        const pal = PALETTES[n.role];
        const diff =
          Math.abs(n.bodyMat.color.r - pal.body.r) +
          Math.abs(n.bodyMat.color.g - pal.body.g) +
          Math.abs(n.bodyMat.color.b - pal.body.b);
        if (diff > 0.004) {
          n.bodyMat.color.lerp(pal.body, alpha);
          n.capMat.color.lerp(pal.cap, alpha);
          n.collarMat.color.lerp(pal.collar, alpha);
          anim = true;
        } else {
          n.bodyMat.color.copy(pal.body);
          n.capMat.color.copy(pal.cap);
          n.collarMat.color.copy(pal.collar);
        }
      }
      return anim;
    },
  });

  if (!studio) {
    return { show() {}, destroy() { container.classList.remove('system-view__stage--3d'); container.innerHTML = ''; } };
  }

  const { scene, maxAniso, track } = studio;
  const metal = createBrushedMetalMaps(maxAniso);
  const ceramic = createCeramicMaps(maxAniso);
  const contactTex = createContactShadowTexture();
  track(metal.roughness);
  track(metal.bump);
  track(ceramic.albedo);
  track(ceramic.roughness);
  track(contactTex);

  const platformW = 12.2;
  const platformD = 3.6;

  const shadowPlane = new THREE.Mesh(
    track(new THREE.PlaneGeometry(platformW + 4, platformD + 3.5)),
    track(new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, opacity: 0.7, depthWrite: false }))
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.002;
  scene.add(shadowPlane);

  const plinth = new THREE.Mesh(
    track(createChamferedRectGeometry(platformW, 0.36, platformD, 0.14, 0.025)),
    track(new THREE.MeshStandardMaterial({ color: 0x262d38, metalness: 0.72, roughness: 0.34, roughnessMap: metal.roughness }))
  );
  plinth.position.y = 0.06;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  scene.add(plinth);

  const deck = new THREE.Mesh(
    track(createChamferedRectGeometry(platformW - 0.16, 0.17, platformD - 0.16, 0.1, 0.018)),
    track(new THREE.MeshStandardMaterial({ color: 0xd9dfe6, metalness: 0.18, roughness: 0.72 }))
  );
  deck.position.y = 0.43;
  deck.castShadow = true;
  deck.receiveShadow = true;
  scene.add(deck);

  // Node blocks
  const collarGeo = track(createChamferedRectGeometry(BLOCK_W + 0.14, BAY_PAD_H, BLOCK_D + 0.14, 0.04, 0.008));
  NODE_KEYS.forEach((key, idx) => {
    const grp = new THREE.Group();
    grp.position.set(slotX(idx), DECK_TOP_Y, 0);
    scene.add(grp);

    const pal = PALETTES.neutral;
    const bodyMat = track(
      new THREE.MeshPhysicalMaterial({
        color: pal.body.clone(),
        map: ceramic.albedo,
        roughnessMap: ceramic.roughness,
        metalness: 0.12,
        roughness: 0.42,
        clearcoat: 0.2,
      })
    );
    const capMat = track(new THREE.MeshStandardMaterial({ color: pal.cap.clone(), metalness: 0.22, roughness: 0.36 }));
    const collarMat = track(new THREE.MeshStandardMaterial({ color: pal.collar.clone(), metalness: 0.5, roughness: 0.36 }));

    const collar = new THREE.Mesh(collarGeo, collarMat);
    collar.castShadow = true;
    grp.add(collar);

    const body = new THREE.Mesh(track(createChamferedRectGeometry(BLOCK_W, BLOCK_H, BLOCK_D, 0.04, 0.022)), bodyMat);
    body.position.y = BAY_PAD_H;
    body.castShadow = true;
    body.receiveShadow = true;
    grp.add(body);

    const cap = new THREE.Mesh(track(createChamferedRectGeometry(BLOCK_W - 0.12, 0.048, BLOCK_D - 0.12, 0.032, 0.01)), capMat);
    cap.position.y = BAY_PAD_H + BLOCK_H - 0.008;
    cap.castShadow = true;
    grp.add(cap);

    const val = labels[key];
    const fLbl = createLabelTexture(val, '#FFFFFF', { maxAniso });
    const tLbl = createLabelTexture(val, '#FFFFFF', { borderTick: true, maxAniso });
    track(fLbl.texture);
    track(tLbl.texture);
    redrawQueue.push(fLbl.redraw, tLbl.redraw);

    const frontDecal = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.84, 0.84)),
      track(new THREE.MeshBasicMaterial({ map: fLbl.texture, transparent: true, depthWrite: false }))
    );
    frontDecal.position.set(0, BAY_PAD_H + BLOCK_H * 0.54, BLOCK_D / 2 + 0.025);
    grp.add(frontDecal);

    const topDecal = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.86, 0.86)),
      track(new THREE.MeshBasicMaterial({ map: tLbl.texture, transparent: true, depthWrite: false }))
    );
    topDecal.rotation.x = -Math.PI / 2;
    topDecal.position.set(0, BAY_PAD_H + BLOCK_H + 0.046, 0);
    grp.add(topDecal);

    nodes.push({ key, idx, val, role: 'neutral', bodyMat, capMat, collarMat });
  });

  // Metallic pointer arrows between adjacent nodes (and null cap before 'a')
  const makeLink = (xPos) => {
    const g = new THREE.Group();
    g.position.set(xPos, DECK_TOP_Y + BAY_PAD_H + BLOCK_H * 0.5, 0);
    const mat = track(new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.65, roughness: 0.28 }));
    const shaft = new THREE.Mesh(track(new THREE.CylinderGeometry(0.065, 0.065, 0.96, 16)), mat);
    shaft.rotation.z = Math.PI / 2;
    shaft.castShadow = true;
    g.add(shaft);

    const cone = new THREE.Mesh(track(new THREE.ConeGeometry(0.16, 0.28, 20)), mat);
    cone.rotation.z = -Math.PI / 2;
    cone.position.x = 0.5;
    cone.castShadow = true;
    g.add(cone);

    scene.add(g);
    return { group: g, mat };
  };

  for (let i = 0; i < NODE_KEYS.length - 1; i++) {
    links.push(makeLink((slotX(i) + slotX(i + 1)) / 2));
  }
  const nullLink = makeLink(slotX(0) - PITCH * 0.55);
  nullLink.group.rotation.y = Math.PI;
  nullLink.group.visible = false;

  // Arched purple reversal indicator above active reversal
  archGroup = new THREE.Group();
  const curve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0.9, 0, 0),
    new THREE.Vector3(0, 0.85, 0),
    new THREE.Vector3(-0.9, 0, 0)
  );
  const archMat = track(new THREE.MeshStandardMaterial({ color: 0x7c3aed, metalness: 0.25, roughness: 0.3 }));
  const archTube = new THREE.Mesh(track(new THREE.TubeGeometry(curve, 24, 0.06, 12, false)), archMat);
  archGroup.add(archTube);
  const archTip = new THREE.Mesh(track(new THREE.ConeGeometry(0.15, 0.28, 16)), archMat);
  archTip.position.set(-0.9, 0, 0);
  archTip.rotation.z = Math.PI * 0.72;
  archGroup.add(archTip);
  archGroup.position.set(0, DECK_TOP_Y + BAY_PAD_H + BLOCK_H + 0.25, 0);
  archGroup.visible = false;
  scene.add(archGroup);

  // Cursor badges
  const makeCursorBadge = (label, hexColor, yOff) => {
    const g = new THREE.Group();
    g.position.set(0, yOff, 0);
    const box = new THREE.Mesh(
      track(createChamferedRectGeometry(0.92, 0.44, 0.34, 0.05, 0.015)),
      track(new THREE.MeshPhysicalMaterial({ color: hexColor, metalness: 0.15, roughness: 0.3, clearcoat: 0.35 }))
    );
    box.castShadow = true;
    g.add(box);

    const lbl = createLabelTexture(label, '#FFFFFF', { fontSize: 96, mono: true, maxAniso });
    track(lbl.texture);
    redrawQueue.push(lbl.redraw);
    const face = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.76, 0.36)),
      track(new THREE.MeshBasicMaterial({ map: lbl.texture, transparent: true, depthWrite: false }))
    );
    face.position.set(0, 0, 0.18);
    g.add(face);
    scene.add(g);
    return g;
  };

  cursorBadges.prev = makeCursorBadge('prev', 0x0284c7, 2.38);
  cursorBadges.cur = makeCursorBadge('cur', 0xd97706, 2.88);
  cursorBadges.next = makeCursorBadge('next', 0xdb2777, 2.38);
  cursorBadges.head = makeCursorBadge('head', 0x5e4496, 3.38);

  studio.compile();

  return {
    show(state = {}, { animate = true, intro = false } = {}) {
      const { next = {}, head = 'a', cursors = {}, fresh = [] } = state;

      cursorTargets.prev = cursors.prev || null;
      cursorTargets.cur = cursors.cur || null;
      cursorTargets.next = cursors.next || null;
      cursorTargets.head = head || null;

      if (intro || !animate) {
        for (const k of ['prev', 'cur', 'next', 'head']) {
          if (cursorTargets[k]) {
            cursorPos[k] = cursorPosX(cursorTargets[k]);
            cursorVel[k] = 0;
          }
        }
      }

      // Update links based on next map
      for (let i = 0; i < links.length; i++) {
        const k = NODE_KEYS[i];
        const nxt = NODE_KEYS[i + 1];
        const isForward = next[k] === nxt;
        const isReversed = next[nxt] === k;
        links[i].group.visible = isForward || isReversed;
        links[i].group.rotation.y = isReversed ? Math.PI : 0;
        links[i].mat.color.setHex(isReversed ? 0x7c3aed : 0x64748b);
      }

      nullLink.group.visible = next.a === null;
      nullLink.mat.color.setHex(0x7c3aed);

      if (fresh.length > 0) {
        const fIdx = NODE_KEYS.indexOf(fresh[0]);
        archGroup.visible = true;
        archGroup.position.x = fIdx > 0 ? (slotX(fIdx - 1) + slotX(fIdx)) / 2 : slotX(0) - 0.8;
      } else {
        archGroup.visible = false;
      }

      // Color nodes
      nodes.forEach((n) => {
        const isRev = n.key === 'a' ? next.a === null : next[n.key] === NODE_KEYS[n.idx - 1];
        if (cursors.cur === n.key) n.role = 'cur';
        else if (cursors.prev === n.key) n.role = 'prev';
        else if (cursors.next === n.key) n.role = 'next';
        else if (isRev) n.role = 'reversed';
        else n.role = 'neutral';

        if (intro || !animate) {
          const pal = PALETTES[n.role];
          n.bodyMat.color.copy(pal.body);
          n.capMat.color.copy(pal.cap);
          n.collarMat.color.copy(pal.collar);
        }
      });

      const reversedCount = NODE_KEYS.filter((k, i) => (i === 0 ? next[k] === null : next[k] === NODE_KEYS[i - 1])).length;
      const headVal = labels[head] ?? '12';
      studio.setReadout(
        `<span>head → <strong style="color:#5E4496;">${headVal}</strong></span> <span style="color:#CBD5E1;margin:0 4px;">·</span> <span>reversed = <strong style="color:#7C3AED;">${reversedCount}/4</strong></span>`,
        `<span>prev: <strong style="color:#0284C7;">${cursors.prev ? labels[cursors.prev] ?? cursors.prev : '–'}</strong></span><span style="color:#CBD5E1;">·</span><span>cur: <strong style="color:#D97706;">${cursors.cur ? labels[cursors.cur] ?? cursors.cur : '–'}</strong></span><span style="color:#CBD5E1;">·</span><span>next: <strong style="color:#DB2777;">${cursors.next ? labels[cursors.next] ?? cursors.next : '–'}</strong></span>`
      );

      studio.requestRender();
    },
    destroy: studio.dispose,
  };
}
