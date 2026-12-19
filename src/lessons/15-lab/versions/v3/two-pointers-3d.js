import * as THREE from 'three';
import {
  createBrushedMetalMaps,
  createCeramicMaps,
  createChamferedRectGeometry,
  createContactShadowTexture,
  createIndexStripTexture,
  createLabelTexture,
  createStudio3D,
} from './_studio3d.js';

const PITCH = 1.6;
const BLOCK_W = 1.24;
const BLOCK_D = 1.24;
const DECK_TOP_Y = 0.6;
const BAY_PAD_H = 0.055;

const PALETTES = {
  neutral: { body: new THREE.Color('#E5E9F0'), cap: new THREE.Color('#CFD6E0'), collar: new THREE.Color('#97A3B2'), lightText: false },
  left: { body: new THREE.Color('#BAE6FD'), cap: new THREE.Color('#0284C7'), collar: new THREE.Color('#0369A1'), lightText: false },
  right: { body: new THREE.Color('#FBCFE8'), cap: new THREE.Color('#DB2777'), collar: new THREE.Color('#9D174D'), lightText: false },
  found: { body: new THREE.Color('#A7F3D0'), cap: new THREE.Color('#059669'), collar: new THREE.Color('#047857'), lightText: false },
  out: { body: new THREE.Color('#CBD5E1'), cap: new THREE.Color('#94A3B8'), collar: new THREE.Color('#64748B'), lightText: false },
};

export function createTwoPointers3DScene(container, { values, target }) {
  const count = values.length;
  const slotX = (i) => (i - (count - 1) / 2) * PITCH;
  const bodyH = (v) => 0.62 + (v / Math.max(...values)) * 1.15;

  let targetLeft = 0;
  let targetRight = count - 1;
  let curLeftX = slotX(0);
  let curRightX = slotX(count - 1);
  let velLeft = 0;
  let velRight = 0;
  let showPointers = false;

  const blocks = [];
  const redrawQueue = [];

  let leftBadgeGroup;
  let rightBadgeGroup;

  const studio = createStudio3D(container, {
    legend: [
      { color: '#0284C7', label: 'Left (L)' },
      { color: '#DB2777', label: 'Right (R)' },
      { color: '#059669', label: 'Match' },
      { color: '#94A3B8', label: 'Ruled out' },
    ],
    ariaLabel: 'Interactive 3D two pointers array visualization',
    onFontsReady: () => redrawQueue.forEach((fn) => fn()),
    onStepFrame: (dt, reduced) => {
      let anim = false;

      if (leftBadgeGroup && rightBadgeGroup) {
        leftBadgeGroup.visible = showPointers;
        rightBadgeGroup.visible = showPointers;
        if (showPointers) {
          const txL = slotX(targetLeft);
          const txR = slotX(targetRight);
          if (reduced) {
            curLeftX = txL;
            curRightX = txR;
            velLeft = 0;
            velRight = 0;
          } else {
            const k = 140;
            const d = 22.5;
            if (Math.abs(txL - curLeftX) > 0.001 || Math.abs(velLeft) > 0.001) {
              velLeft += ((txL - curLeftX) * k - velLeft * d) * dt;
              curLeftX += velLeft * dt;
              anim = true;
            } else {
              curLeftX = txL;
              velLeft = 0;
            }
            if (Math.abs(txR - curRightX) > 0.001 || Math.abs(velRight) > 0.001) {
              velRight += ((txR - curRightX) * k - velRight * d) * dt;
              curRightX += velRight * dt;
              anim = true;
            } else {
              curRightX = txR;
              velRight = 0;
            }
          }
          leftBadgeGroup.position.x = curLeftX;
          rightBadgeGroup.position.x = curRightX;
          leftBadgeGroup.position.y = DECK_TOP_Y + BAY_PAD_H + bodyH(values[targetLeft]) + 0.58;
          rightBadgeGroup.position.y = DECK_TOP_Y + BAY_PAD_H + bodyH(values[targetRight]) + 0.58;
        }
      }

      const lambda = reduced ? 100 : 10.5;
      const alpha = reduced ? 1 : 1 - Math.exp(-lambda * dt);
      for (const b of blocks) {
        const pal = PALETTES[b.role];
        const diff =
          Math.abs(b.bodyMat.color.r - pal.body.r) +
          Math.abs(b.bodyMat.color.g - pal.body.g) +
          Math.abs(b.bodyMat.color.b - pal.body.b);
        if (diff > 0.004) {
          b.bodyMat.color.lerp(pal.body, alpha);
          b.capMat.color.lerp(pal.cap, alpha);
          b.collarMat.color.lerp(pal.collar, alpha);
          anim = true;
        } else {
          b.bodyMat.color.copy(pal.body);
          b.capMat.color.copy(pal.cap);
          b.collarMat.color.copy(pal.collar);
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

  const platformW = count * PITCH + 1.4;
  const platformD = 3.6;
  const indexPlateW = count * PITCH + 0.2;

  const darkAnodized = track(
    new THREE.MeshStandardMaterial({
      color: 0x262d38,
      metalness: 0.72,
      roughness: 0.34,
      roughnessMap: metal.roughness,
      bumpMap: metal.bump,
      bumpScale: 0.008,
    })
  );
  const deckMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xd9dfe6,
      metalness: 0.18,
      roughness: 0.72,
    })
  );

  // Contact shadow
  const shadowPlane = new THREE.Mesh(
    track(new THREE.PlaneGeometry(platformW + 4, platformD + 3.5)),
    track(new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, opacity: 0.7, depthWrite: false }))
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.002;
  scene.add(shadowPlane);

  // Plinth & Deck
  const plinth = new THREE.Mesh(
    track(createChamferedRectGeometry(platformW, 0.36, platformD, 0.14, 0.025)),
    darkAnodized
  );
  plinth.position.y = 0.06;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  scene.add(plinth);

  const deck = new THREE.Mesh(
    track(createChamferedRectGeometry(platformW - 0.16, 0.17, platformD - 0.16, 0.1, 0.018)),
    deckMat
  );
  deck.position.y = 0.43;
  deck.castShadow = true;
  deck.receiveShadow = true;
  scene.add(deck);

  const idxTex = createIndexStripTexture(
    values.map((_, i) => i),
    PITCH,
    indexPlateW,
    maxAniso
  );
  track(idxTex.texture);
  redrawQueue.push(idxTex.redraw);
  const indexPlate = new THREE.Mesh(
    track(new THREE.BoxGeometry(indexPlateW, 0.016, 0.56)),
    track(new THREE.MeshStandardMaterial({ map: idxTex.texture, roughness: 0.42, metalness: 0.22 }))
  );
  indexPlate.position.set(0, DECK_TOP_Y + 0.008, 1.32);
  scene.add(indexPlate);

  // Blocks
  const collarGeo = track(createChamferedRectGeometry(BLOCK_W + 0.14, BAY_PAD_H, BLOCK_D + 0.14, 0.04, 0.008));
  values.forEach((val, idx) => {
    const grp = new THREE.Group();
    grp.position.set(slotX(idx), DECK_TOP_Y, 0);
    scene.add(grp);

    const pal = PALETTES.neutral;
    const bodyMat = track(
      new THREE.MeshPhysicalMaterial({
        color: pal.body.clone(),
        map: ceramic.albedo,
        roughnessMap: ceramic.roughness,
        metalness: 0.1,
        roughness: 0.44,
        clearcoat: 0.18,
      })
    );
    const capMat = track(new THREE.MeshStandardMaterial({ color: pal.cap.clone(), metalness: 0.22, roughness: 0.36 }));
    const collarMat = track(new THREE.MeshStandardMaterial({ color: pal.collar.clone(), metalness: 0.5, roughness: 0.36 }));

    const collar = new THREE.Mesh(collarGeo, collarMat);
    collar.castShadow = true;
    collar.receiveShadow = true;
    grp.add(collar);

    const h = bodyH(val);
    const body = new THREE.Mesh(track(createChamferedRectGeometry(BLOCK_W, h, BLOCK_D, 0.04, 0.022)), bodyMat);
    body.position.y = BAY_PAD_H;
    body.castShadow = true;
    body.receiveShadow = true;
    grp.add(body);

    const cap = new THREE.Mesh(track(createChamferedRectGeometry(BLOCK_W - 0.12, 0.048, BLOCK_D - 0.12, 0.032, 0.01)), capMat);
    cap.position.y = BAY_PAD_H + h - 0.008;
    cap.castShadow = true;
    grp.add(cap);

    const fLbl = createLabelTexture(val, '#1A202C', { maxAniso });
    const tLbl = createLabelTexture(val, '#1E2430', { borderTick: true, maxAniso });
    track(fLbl.texture);
    track(tLbl.texture);
    redrawQueue.push(fLbl.redraw, tLbl.redraw);

    const frontDecal = new THREE.Mesh(
      track(new THREE.PlaneGeometry(Math.min(0.82, h * 0.7), Math.min(0.82, h * 0.7))),
      track(new THREE.MeshBasicMaterial({ map: fLbl.texture, transparent: true, depthWrite: false }))
    );
    frontDecal.position.set(0, BAY_PAD_H + h * 0.55, BLOCK_D / 2 + 0.025);
    grp.add(frontDecal);

    const topDecal = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.86, 0.86)),
      track(new THREE.MeshBasicMaterial({ map: tLbl.texture, transparent: true, depthWrite: false }))
    );
    topDecal.rotation.x = -Math.PI / 2;
    topDecal.position.set(0, BAY_PAD_H + h + 0.046, 0);
    grp.add(topDecal);

    blocks.push({ idx, val, role: 'neutral', bodyMat, capMat, collarMat });
  });

  // Floating 3D Pointer Badges (L & R)
  const makePointerBadge = (label, hexColor) => {
    const g = new THREE.Group();
    const box = new THREE.Mesh(
      track(createChamferedRectGeometry(0.76, 0.62, 0.36, 0.06, 0.02)),
      track(new THREE.MeshPhysicalMaterial({ color: hexColor, metalness: 0.15, roughness: 0.3, clearcoat: 0.4 }))
    );
    box.position.y = 0.44;
    box.castShadow = true;
    g.add(box);

    const lbl = createLabelTexture(label, '#FFFFFF', { fontSize: 150, mono: false, maxAniso });
    track(lbl.texture);
    redrawQueue.push(lbl.redraw);
    const face = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.56, 0.56)),
      track(new THREE.MeshBasicMaterial({ map: lbl.texture, transparent: true, depthWrite: false }))
    );
    face.position.set(0, 0.44, 0.19);
    g.add(face);

    const stem = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.055, 0.055, 0.24, 16)),
      track(new THREE.MeshStandardMaterial({ color: hexColor, metalness: 0.3, roughness: 0.35 }))
    );
    stem.position.y = 0.14;
    g.add(stem);

    const tip = new THREE.Mesh(
      track(new THREE.ConeGeometry(0.14, 0.2, 20)),
      track(new THREE.MeshStandardMaterial({ color: hexColor, metalness: 0.3, roughness: 0.35 }))
    );
    tip.rotation.x = Math.PI;
    tip.position.y = -0.02;
    g.add(tip);

    scene.add(g);
    return g;
  };

  leftBadgeGroup = makePointerBadge('L', 0x0284c7);
  rightBadgeGroup = makePointerBadge('R', 0xdb2777);
  leftBadgeGroup.visible = false;
  rightBadgeGroup.visible = false;

  studio.compile();

  return {
    show(state = {}, { animate = true, intro = false } = {}) {
      const { left = null, right = null, out = [], found = false, say = null } = state;
      const outSet = new Set(out);
      showPointers = left !== null && right !== null;

      if (showPointers) {
        targetLeft = left;
        targetRight = right;
        if (intro || !animate) {
          curLeftX = slotX(left);
          curRightX = slotX(right);
          velLeft = 0;
          velRight = 0;
        }
      }

      blocks.forEach((b) => {
        if (found && (b.idx === left || b.idx === right)) b.role = 'found';
        else if (b.idx === left) b.role = 'left';
        else if (b.idx === right) b.role = 'right';
        else if (outSet.has(b.idx)) b.role = 'out';
        else b.role = 'neutral';

        if (intro || !animate) {
          const pal = PALETTES[b.role];
          b.bodyMat.color.copy(pal.body);
          b.capMat.color.copy(pal.cap);
          b.collarMat.color.copy(pal.collar);
        }
      });

      if (!showPointers) {
        studio.setReadout(
          `<span style="color:#4A5568;">[${values.join(', ')}]</span>`,
          `<span>Target = <strong style="color:#1A202C;">${target}</strong></span><span style="color:#CBD5E1;">·</span><span>Sorted array</span>`
        );
      } else {
        const sum = values[left] + values[right];
        const statusColor = found ? '#059669' : sum > target ? '#D97706' : '#0284C7';
        const statusText = found ? 'match!' : sum > target ? 'too big' : 'too small';
        studio.setReadout(
          `<span style="color:#0284C7;">${values[left]}</span><span style="margin:0 4px;color:#94A3B8;">+</span><span style="color:#DB2777;">${values[right]}</span><span style="margin:0 4px;color:#94A3B8;">=</span><span>${sum}</span> <span style="font-size:12px;color:${statusColor};margin-left:4px;">(${statusText})</span>`,
          `<span>L = <strong style="color:#0284C7;">${left}</strong></span><span style="color:#CBD5E1;">·</span><span>R = <strong style="color:#DB2777;">${right}</strong></span><span style="color:#CBD5E1;">·</span><span>target = <strong>${target}</strong></span>`
        );
      }

      studio.requestRender();
    },
    destroy: studio.dispose,
  };
}
