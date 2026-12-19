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

const BLOCK_W = 1.65;
const BLOCK_H = 0.68;
const BLOCK_D = 1.45;
const STACK_STEP_Y = 0.76;
const DECK_Y = 0.58;
const INBOX_X = -3.4;
const OUTBOX_X = 3.4;

const PALETTES = {
  base: { body: new THREE.Color('#0EA5E9'), cap: new THREE.Color('#0284C7') },
  top: { body: new THREE.Color('#D946EF'), cap: new THREE.Color('#A21CAF') },
  peek: { body: new THREE.Color('#8B5CF6'), cap: new THREE.Color('#6D28D9') },
  out: { body: new THREE.Color('#F43F5E'), cap: new THREE.Color('#BE123C') },
  inbox: { body: new THREE.Color('#10B981'), cap: new THREE.Color('#059669') },
};

const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export function createStacks3DScene(container, items) {
  const blockMap = new Map();
  const redrawQueue = [];

  let pushBadge;
  let popBadge;

  const studio = createStudio3D(container, {
    legend: [
      { color: '#10B981', label: 'Push (+)' },
      { color: '#D946EF', label: 'Top of stack' },
      { color: '#0EA5E9', label: 'Stacked' },
      { color: '#F43F5E', label: 'Pop (−)' },
    ],
    minVisibleW: 13.5,
    minVisibleH: 7.8,
    cameraTarget: new THREE.Vector3(0, 1.95, 0.15),
    ariaLabel: 'Interactive 3D LIFO stack visualization',
    onFontsReady: () => redrawQueue.forEach((fn) => fn()),
    onStepFrame: (dt, reduced) => {
      let anim = false;
      const lambda = reduced ? 100 : 10.5;
      const alpha = reduced ? 1 : 1 - Math.exp(-lambda * dt);

      for (const b of blockMap.values()) {
        b.group.visible = b.visible;
        if (!b.visible) continue;

        if (reduced || b.moveT >= 1) {
          b.group.position.copy(b.targetPos);
          b.moveT = 1;
        } else {
          b.moveT = Math.min(1, b.moveT + dt / 0.55);
          const e = easeInOut(b.moveT);
          b.group.position.lerpVectors(b.startPos, b.targetPos, e);
          if (Math.abs(b.startPos.x - b.targetPos.x) > 0.25) {
            // Arc smoothly over the acrylic chute walls!
            b.group.position.y += Math.sin(e * Math.PI) * 2.55;
          }
          if (b.moveT < 1) anim = true;
        }

        const pal = PALETTES[b.role] || PALETTES.base;
        const diff =
          Math.abs(b.bodyMat.color.r - pal.body.r) +
          Math.abs(b.bodyMat.color.g - pal.body.g) +
          Math.abs(b.bodyMat.color.b - pal.body.b);
        if (diff > 0.004) {
          b.bodyMat.color.lerp(pal.body, alpha);
          b.capMat.color.lerp(pal.cap, alpha);
          anim = true;
        } else {
          b.bodyMat.color.copy(pal.body);
          b.capMat.color.copy(pal.cap);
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

  const shadowPlane = new THREE.Mesh(
    track(new THREE.PlaneGeometry(13, 6)),
    track(new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, opacity: 0.65, depthWrite: false }))
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.002;
  scene.add(shadowPlane);

  // Softly blended pedestals
  createStudioPedestal(studio, { width: 2.8, depth: 2.6, x: 0, deckColor: 0xc4b5fd, plinthColor: 0x334155 });
  createStudioPedestal(studio, { width: 2.3, depth: 2.2, x: INBOX_X, deckColor: 0xa7f3d0, plinthColor: 0x334155 });
  createStudioPedestal(studio, { width: 2.3, depth: 2.2, x: OUTBOX_X, deckColor: 0xfecdd3, plinthColor: 0x334155 });

  // Translucent purple acrylic stack chute
  const chuteW = 2.08;
  const chuteH = 3.25;
  const chuteD = 1.9;
  const wallT = 0.07;
  const acrylicMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x7a57c2,
      metalness: 0.02,
      roughness: 0.08,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    })
  );
  const edgeMat = track(new THREE.LineBasicMaterial({ color: 0x5c38a3, transparent: true, opacity: 0.68 }));

  const addWall = (w, h, d, x, y, z) => {
    const geo = track(new THREE.BoxGeometry(w, h, d));
    const m = new THREE.Mesh(geo, acrylicMat);
    m.position.set(x, y, z);
    m.renderOrder = 8;
    scene.add(m);
    const l = new THREE.LineSegments(track(new THREE.EdgesGeometry(geo)), edgeMat);
    l.position.set(x, y, z);
    l.renderOrder = 9;
    scene.add(l);
  };

  const cy = DECK_Y + chuteH / 2;
  addWall(chuteW, chuteH, wallT, 0, cy, -chuteD / 2);
  addWall(chuteW, chuteH, wallT, 0, cy, chuteD / 2);
  addWall(wallT, chuteH, chuteD, -chuteW / 2, cy, 0);
  addWall(wallT, chuteH, chuteD, chuteW / 2, cy, 0);

  // Blocks
  Object.entries(items).forEach(([id, label]) => {
    const grp = new THREE.Group();
    grp.visible = false;
    scene.add(grp);

    const bodyMat = track(
      new THREE.MeshPhysicalMaterial({
        color: PALETTES.base.body.clone(),
        map: ceramic.albedo,
        roughnessMap: ceramic.roughness,
        metalness: 0.14,
        roughness: 0.4,
        clearcoat: 0.24,
      })
    );
    const capMat = track(new THREE.MeshStandardMaterial({ color: PALETTES.base.cap.clone(), metalness: 0.22, roughness: 0.34 }));

    const body = new THREE.Mesh(track(createChamferedRectGeometry(BLOCK_W, BLOCK_H, BLOCK_D, 0.12, 0.025)), bodyMat);
    body.castShadow = true;
    body.receiveShadow = true;
    grp.add(body);

    const cap = new THREE.Mesh(track(createChamferedRectGeometry(BLOCK_W - 0.14, 0.048, BLOCK_D - 0.14, 0.08, 0.012)), capMat);
    cap.position.y = BLOCK_H - 0.01;
    grp.add(cap);

    const fLbl = createLabelTexture(label, '#FFFFFF', { fontSize: 130, maxAniso });
    track(fLbl.texture);
    redrawQueue.push(fLbl.redraw);
    const frontDecal = new THREE.Mesh(
      track(new THREE.PlaneGeometry(1.1, 0.56)),
      track(new THREE.MeshBasicMaterial({ map: fLbl.texture, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }))
    );
    frontDecal.position.set(0, BLOCK_H * 0.5, BLOCK_D / 2 + 0.032);
    frontDecal.renderOrder = 5;
    grp.add(frontDecal);

    blockMap.set(id, {
      id,
      label,
      group: grp,
      bodyMat,
      capMat,
      startPos: new THREE.Vector3(0, DECK_Y, 0),
      targetPos: new THREE.Vector3(0, DECK_Y, 0),
      moveT: 1,
      visible: false,
      role: 'base',
    });
  });

  pushBadge = createPointerBadge3D(studio, redrawQueue, { label: '+ Push', color: 0x16a34a, width: 1.32, fontSize: 84, stemLen: 0.24 });
  pushBadge.position.set(INBOX_X, 1.85, 0);
  pushBadge.visible = false;

  popBadge = createPointerBadge3D(studio, redrawQueue, { label: '− Pop', color: 0xe11d48, width: 1.25, fontSize: 84, stemLen: 0.24 });
  popBadge.position.set(OUTBOX_X, 1.85, 0);
  popBadge.visible = false;

  studio.compile();

  return {
    show(state = {}, { animate = true, intro = false } = {}) {
      const { stack = [], inbox = null, out = [], op = null, peek = false, say = {} } = state;

      const nextLayout = new Map();
      stack.forEach((id, i) => {
        nextLayout.set(id, {
          pos: new THREE.Vector3(0, DECK_Y + i * STACK_STEP_Y, 0),
          role: i === stack.length - 1 ? (peek ? 'peek' : 'top') : 'base',
        });
      });
      if (inbox) {
        nextLayout.set(inbox, { pos: new THREE.Vector3(INBOX_X, DECK_Y, 0), role: 'inbox' });
      }
      out.forEach((id, i) => {
        nextLayout.set(id, { pos: new THREE.Vector3(OUTBOX_X, DECK_Y + i * STACK_STEP_Y, 0), role: 'out' });
      });

      for (const b of blockMap.values()) {
        const entry = nextLayout.get(b.id);
        if (!entry) {
          b.visible = false;
          b.moveT = 1;
          continue;
        }
        const wasVisible = b.visible;
        b.visible = true;
        b.role = entry.role;
        if (intro || !animate || !wasVisible) {
          b.group.position.copy(entry.pos);
          b.startPos.copy(entry.pos);
          b.targetPos.copy(entry.pos);
          b.moveT = 1;
          const pal = PALETTES[b.role];
          b.bodyMat.color.copy(pal.body);
          b.capMat.color.copy(pal.cap);
        } else if (b.targetPos.distanceTo(entry.pos) > 0.01) {
          b.startPos.copy(b.group.position);
          b.targetPos.copy(entry.pos);
          b.moveT = 0;
        }
      }

      pushBadge.visible = op === 'push' || Boolean(inbox);
      popBadge.visible = op === 'pop' || out.length > 0;

      const topId = stack.length ? stack[stack.length - 1] : null;
      const topLabel = topId ? items[topId] : 'empty';
      const opText = say?.top || say?.out || (op === 'push' ? 'push(40)' : 'LIFO Stack');
      studio.setReadout(
        `<span style="color:#5E4496;">${opText}</span>`,
        `<span>size = <strong>${stack.length}</strong></span><span style="color:#CBD5E1;">·</span><span>top = <strong style="color:#A21CAF;">${topLabel}</strong></span>`
      );

      studio.requestRender();
    },
    destroy: studio.dispose,
  };
}
