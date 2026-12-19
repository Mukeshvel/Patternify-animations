import * as THREE from 'three';
import {
  createCeramicMaps,
  createChamferedRectGeometry,
  createContactShadowTexture,
  createLabelTexture,
  createPointerBadge3D,
  createStudio3D,
  createStudioPedestal,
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
  let archTargetScale = 0;
  let archCurScale = 0;

  const studio = createStudio3D(container, {
    legend: [
      { color: '#14B8A6', label: 'prev' },
      { color: '#F59E0B', label: 'cur' },
      { color: '#EC4899', label: 'next' },
      { color: '#8B5CF6', label: 'Reversed' },
    ],
    minVisibleW: 16.5,
    ariaLabel: 'Interactive 3D linked list pointer reversal visualization',
    onFontsReady: () => redrawQueue.forEach((fn) => fn()),
    onStepFrame: (dt, reduced) => {
      let anim = false;

      // 1. Spring-glide cursor badges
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

      // 2. Smoothly rotate & recolor link arrows
      const lambda = reduced ? 100 : 10.5;
      const alpha = reduced ? 1 : 1 - Math.exp(-lambda * dt);
      for (const lnk of links) {
        if (reduced) {
          lnk.curRot = lnk.targetRot;
          lnk.rotVel = 0;
          lnk.mat.color.copy(lnk.targetColor);
        } else {
          const dr = lnk.targetRot - lnk.curRot;
          if (Math.abs(dr) > 0.002 || Math.abs(lnk.rotVel) > 0.002) {
            lnk.rotVel += (dr * 110 - lnk.rotVel * 18) * dt;
            lnk.curRot += lnk.rotVel * dt;
            anim = true;
          } else {
            lnk.curRot = lnk.targetRot;
            lnk.rotVel = 0;
          }
          const cDiff =
            Math.abs(lnk.mat.color.r - lnk.targetColor.r) +
            Math.abs(lnk.mat.color.g - lnk.targetColor.g) +
            Math.abs(lnk.mat.color.b - lnk.targetColor.b);
          if (cDiff > 0.004) {
            lnk.mat.color.lerp(lnk.targetColor, alpha);
            anim = true;
          } else {
            lnk.mat.color.copy(lnk.targetColor);
          }
        }
        lnk.group.rotation.y = lnk.curRot;
      }

      // 3. Smoothly scale arched reversal arrow
      if (archGroup) {
        if (reduced) {
          archCurScale = archTargetScale;
        } else if (Math.abs(archTargetScale - archCurScale) > 0.005) {
          archCurScale = THREE.MathUtils.damp(archCurScale, archTargetScale, 12, dt);
          anim = true;
        } else {
          archCurScale = archTargetScale;
        }
        archGroup.visible = archCurScale > 0.02;
        archGroup.scale.setScalar(Math.max(0.01, archCurScale));
      }

      // 4. Smoothly damp node colors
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
  const ceramic = createCeramicMaps(maxAniso);
  const contactTex = createContactShadowTexture();
  track(ceramic.albedo);
  track(ceramic.roughness);
  track(contactTex);

  const platformW = 12.2;
  const platformD = 3.6;

  const shadowPlane = new THREE.Mesh(
    track(new THREE.PlaneGeometry(platformW + 4, platformD + 3.5)),
    track(new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, opacity: 0.68, depthWrite: false }))
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.002;
  scene.add(shadowPlane);

  createStudioPedestal(studio, { width: platformW, depth: platformD, deckColor: 0xc7d2fe, plinthColor: 0x334155 });

  // Node blocks
  const collarGeo = track(createChamferedRectGeometry(BLOCK_W + 0.14, BAY_PAD_H, BLOCK_D + 0.14, 0.1, 0.01));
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
        metalness: 0.14,
        roughness: 0.4,
        clearcoat: 0.24,
      })
    );
    const capMat = track(new THREE.MeshStandardMaterial({ color: pal.cap.clone(), metalness: 0.22, roughness: 0.34 }));
    const collarMat = track(new THREE.MeshStandardMaterial({ color: pal.collar.clone(), metalness: 0.5, roughness: 0.34 }));

    const collar = new THREE.Mesh(collarGeo, collarMat);
    collar.castShadow = true;
    grp.add(collar);

    const body = new THREE.Mesh(track(createChamferedRectGeometry(BLOCK_W, BLOCK_H, BLOCK_D, 0.12, 0.03)), bodyMat);
    body.position.y = BAY_PAD_H;
    body.castShadow = true;
    body.receiveShadow = true;
    grp.add(body);

    const cap = new THREE.Mesh(track(createChamferedRectGeometry(BLOCK_W - 0.14, 0.05, BLOCK_D - 0.14, 0.08, 0.012)), capMat);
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
      track(new THREE.MeshBasicMaterial({ map: fLbl.texture, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }))
    );
    frontDecal.position.set(0, BAY_PAD_H + BLOCK_H * 0.54, BLOCK_D / 2 + 0.035);
    frontDecal.renderOrder = 5;
    grp.add(frontDecal);

    const topDecal = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.84, 0.84)),
      track(new THREE.MeshBasicMaterial({ map: tLbl.texture, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }))
    );
    topDecal.rotation.x = -Math.PI / 2;
    topDecal.position.set(0, BAY_PAD_H + BLOCK_H + 0.052, 0);
    topDecal.renderOrder = 5;
    grp.add(topDecal);

    nodes.push({ key, idx, val, role: 'neutral', bodyMat, capMat, collarMat });
  });

  // Metallic pointer arrows
  const makeLink = (xPos) => {
    const g = new THREE.Group();
    g.position.set(xPos, DECK_TOP_Y + BAY_PAD_H + BLOCK_H * 0.5, 0);
    const mat = track(new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.65, roughness: 0.28 }));
    const shaft = new THREE.Mesh(track(new THREE.CylinderGeometry(0.065, 0.065, 0.94, 16)), mat);
    shaft.rotation.z = Math.PI / 2;
    shaft.castShadow = true;
    g.add(shaft);

    const cone = new THREE.Mesh(track(new THREE.ConeGeometry(0.16, 0.28, 20)), mat);
    cone.rotation.z = -Math.PI / 2;
    cone.position.x = 0.48;
    cone.castShadow = true;
    g.add(cone);

    scene.add(g);
    return { group: g, mat, curRot: 0, targetRot: 0, rotVel: 0, targetColor: new THREE.Color(0x64748b) };
  };

  for (let i = 0; i < NODE_KEYS.length - 1; i++) {
    links.push(makeLink((slotX(i) + slotX(i + 1)) / 2));
  }
  const nullLinkLeft = makeLink(slotX(0) - PITCH * 0.44);
  nullLinkLeft.group.rotation.y = Math.PI;
  nullLinkLeft.group.visible = false;

  const nullLinkRight = makeLink(slotX(NODE_KEYS.length - 1) + PITCH * 0.44);
  nullLinkRight.group.rotation.y = 0;
  nullLinkRight.group.visible = false;

  const nullLeftBadge = createPointerBadge3D(studio, redrawQueue, { label: 'null', color: 0x475569, width: 0.96, height: 0.48, withStem: false, mono: true });
  nullLeftBadge.position.set(slotX(0) - PITCH * 0.78, DECK_TOP_Y + BAY_PAD_H + BLOCK_H * 0.25, 0);
  nullLeftBadge.visible = false;

  const nullRightBadge = createPointerBadge3D(studio, redrawQueue, { label: 'null', color: 0x475569, width: 0.96, height: 0.48, withStem: false, mono: true });
  nullRightBadge.position.set(slotX(NODE_KEYS.length - 1) + PITCH * 0.78, DECK_TOP_Y + BAY_PAD_H + BLOCK_H * 0.25, 0);
  nullRightBadge.visible = false;

  // Arched purple reversal arrow
  archGroup = new THREE.Group();
  const curve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0.9, 0, 0),
    new THREE.Vector3(0, 0.85, 0),
    new THREE.Vector3(-0.9, 0, 0)
  );
  const archMat = track(new THREE.MeshStandardMaterial({ color: 0x7c3aed, metalness: 0.25, roughness: 0.3 }));
  archGroup.add(new THREE.Mesh(track(new THREE.TubeGeometry(curve, 24, 0.06, 12, false)), archMat));
  const archTip = new THREE.Mesh(track(new THREE.ConeGeometry(0.15, 0.28, 16)), archMat);
  archTip.position.set(-0.9, 0, 0);
  archTip.rotation.z = Math.PI * 0.72;
  archGroup.add(archTip);
  archGroup.position.set(0, DECK_TOP_Y + BAY_PAD_H + BLOCK_H + 0.3, 0);
  archGroup.visible = false;
  scene.add(archGroup);

  // Readable 3D cursor badges with downward arrows
  cursorBadges.prev = createPointerBadge3D(studio, redrawQueue, { label: 'prev', color: 0x0f766e, width: 0.94, fontSize: 100, mono: true });
  cursorBadges.prev.position.y = 2.02;

  cursorBadges.cur = createPointerBadge3D(studio, redrawQueue, { label: 'cur', color: 0xd97706, width: 0.86, fontSize: 104, mono: true });
  cursorBadges.cur.position.y = 2.02;

  cursorBadges.next = createPointerBadge3D(studio, redrawQueue, { label: 'next', color: 0xdb2777, width: 0.94, fontSize: 100, mono: true });
  cursorBadges.next.position.y = 2.02;

  cursorBadges.head = createPointerBadge3D(studio, redrawQueue, { label: 'head', color: 0x6d28d9, width: 1.15, fontSize: 100, mono: true, stemLen: 0.22 });
  cursorBadges.head.position.set(0, 2.95, -0.45);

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

      for (let i = 0; i < links.length; i++) {
        const k = NODE_KEYS[i];
        const nxt = NODE_KEYS[i + 1];
        const isForward = next[k] === nxt;
        const isReversed = next[nxt] === k;
        links[i].group.visible = isForward || isReversed;
        links[i].targetRot = isReversed ? Math.PI : 0;
        links[i].targetColor.setHex(isReversed ? 0x7c3aed : 0x64748b);
        if (intro || !animate) {
          links[i].curRot = links[i].targetRot;
          links[i].rotVel = 0;
          links[i].group.rotation.y = links[i].curRot;
          links[i].mat.color.copy(links[i].targetColor);
        }
      }

      nullLinkLeft.group.visible = next.a === null;
      nullLinkLeft.mat.color.setHex(0x7c3aed);
      nullLeftBadge.visible = next.a === null;

      nullLinkRight.group.visible = next.d === null;
      nullLinkRight.mat.color.setHex(0x64748b);
      nullRightBadge.visible = next.d === null;

      if (fresh.length > 0) {
        const fIdx = NODE_KEYS.indexOf(fresh[0]);
        archGroup.position.x = fIdx > 0 ? (slotX(fIdx - 1) + slotX(fIdx)) / 2 : slotX(0) - 0.85;
        archTargetScale = 1;
        if (intro || !animate) {
          archCurScale = 1;
          archGroup.visible = true;
          archGroup.scale.setScalar(1);
        }
      } else {
        archTargetScale = 0;
        if (intro || !animate) {
          archCurScale = 0;
          archGroup.visible = false;
        }
      }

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
        `<span>head → <strong style="color:#6D28D9;">${headVal}</strong></span> <span style="color:#CBD5E1;margin:0 4px;">·</span> <span>reversed = <strong style="color:#7C3AED;">${reversedCount}/4</strong></span>`,
        `<span>prev: <strong style="color:#0F766E;">${cursors.prev ? labels[cursors.prev] ?? cursors.prev : '–'}</strong></span><span style="color:#CBD5E1;">·</span><span>cur: <strong style="color:#D97706;">${cursors.cur ? labels[cursors.cur] ?? cursors.cur : '–'}</strong></span><span style="color:#CBD5E1;">·</span><span>next: <strong style="color:#DB2777;">${cursors.next ? labels[cursors.next] ?? cursors.next : '–'}</strong></span>`
      );

      studio.requestRender();
    },
    destroy: studio.dispose,
  };
}
