import * as THREE from 'three';
import {
  createBrushedMetalMaps,
  createCeramicMaps,
  createChamferedRectGeometry,
  createContactShadowTexture,
  createLabelTexture,
  createStudio3D,
} from './_studio3d.js';

const BLOCK_W = 1.65;
const BLOCK_H = 0.68;
const BLOCK_D = 1.45;
const STACK_STEP_Y = 0.76;
const DECK_Y = 0.56;
const INBOX_X = -3.4;
const OUTBOX_X = 3.4;

const PALETTES = {
  base: { body: new THREE.Color('#0EA5E9'), cap: new THREE.Color('#0284C7') },
  top: { body: new THREE.Color('#D946EF'), cap: new THREE.Color('#A21CAF') },
  peek: { body: new THREE.Color('#8B5CF6'), cap: new THREE.Color('#6D28D9') },
  out: { body: new THREE.Color('#F43F5E'), cap: new THREE.Color('#BE123C') },
  inbox: { body: new THREE.Color('#10B981'), cap: new THREE.Color('#059669') },
};

export function createStacks3DScene(container, items) {
  const blockMap = new Map();
  const redrawQueue = [];

  let pushBadge;
  let popBadge;

  const studio = createStudio3D(container, {
    legend: [
      { color: '#16A34A', label: 'Push (+)' },
      { color: '#C026D3', label: 'Top of stack' },
      { color: '#38BDF8', label: 'Stacked' },
      { color: '#E11D48', label: 'Pop (−)' },
    ],
    minVisibleW: 13.5,
    minVisibleH: 7.8,
    cameraTarget: new THREE.Vector3(0, 1.85, 0.15),
    ariaLabel: 'Interactive 3D LIFO stack visualization',
    onFontsReady: () => redrawQueue.forEach((fn) => fn()),
    onStepFrame: (dt, reduced) => {
      let anim = false;
      const lambda = reduced ? 100 : 10.5;
      const alpha = reduced ? 1 : 1 - Math.exp(-lambda * dt);

      for (const b of blockMap.values()) {
        b.group.visible = b.visible;
        if (!b.visible) continue;

        if (reduced) {
          b.group.position.copy(b.targetPos);
        } else {
          const dist = b.group.position.distanceTo(b.targetPos);
          if (dist > 0.004) {
            b.group.position.lerp(b.targetPos, alpha);
            anim = true;
          } else {
            b.group.position.copy(b.targetPos);
          }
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
  const metal = createBrushedMetalMaps(maxAniso);
  const ceramic = createCeramicMaps(maxAniso);
  const contactTex = createContactShadowTexture();
  track(metal.roughness);
  track(metal.bump);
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

  const darkMat = track(new THREE.MeshStandardMaterial({ color: 0x262d38, metalness: 0.72, roughness: 0.34, roughnessMap: metal.roughness }));
  const makePedestal = (x, w, d, deckHex) => {
    const plinth = new THREE.Mesh(track(createChamferedRectGeometry(w, 0.34, d, 0.12, 0.02)), darkMat);
    plinth.position.set(x, 0.06, 0);
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    scene.add(plinth);

    const top = new THREE.Mesh(
      track(createChamferedRectGeometry(w - 0.14, 0.16, d - 0.14, 0.08, 0.015)),
      track(new THREE.MeshStandardMaterial({ color: deckHex, metalness: 0.22, roughness: 0.6 }))
    );
    top.position.set(x, 0.4, 0);
    top.castShadow = true;
    top.receiveShadow = true;
    scene.add(top);
  };

  // Center stack pedestal + left/right trays (color-coded)
  makePedestal(0, 2.8, 2.6, 0xc4b5fd);
  makePedestal(INBOX_X, 2.3, 2.2, 0xa7f3d0);
  makePedestal(OUTBOX_X, 2.3, 2.2, 0xfecdd3);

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
      opacity: 0.2,
      depthWrite: false,
    })
  );
  const edgeMat = track(new THREE.LineBasicMaterial({ color: 0x5c38a3, transparent: true, opacity: 0.65 }));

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

  // Create blocks for all items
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
        clearcoat: 0.22,
      })
    );
    const capMat = track(new THREE.MeshStandardMaterial({ color: PALETTES.base.cap.clone(), metalness: 0.22, roughness: 0.35 }));

    const body = new THREE.Mesh(track(createChamferedRectGeometry(BLOCK_W, BLOCK_H, BLOCK_D, 0.05, 0.02)), bodyMat);
    body.castShadow = true;
    body.receiveShadow = true;
    grp.add(body);

    const cap = new THREE.Mesh(track(createChamferedRectGeometry(BLOCK_W - 0.12, 0.045, BLOCK_D - 0.12, 0.04, 0.01)), capMat);
    cap.position.y = BLOCK_H - 0.01;
    grp.add(cap);

    const fLbl = createLabelTexture(label, '#FFFFFF', { fontSize: 130, maxAniso });
    track(fLbl.texture);
    redrawQueue.push(fLbl.redraw);
    const frontDecal = new THREE.Mesh(
      track(new THREE.PlaneGeometry(1.1, 0.56)),
      track(new THREE.MeshBasicMaterial({ map: fLbl.texture, transparent: true, depthWrite: false }))
    );
    frontDecal.position.set(0, BLOCK_H * 0.5, BLOCK_D / 2 + 0.025);
    grp.add(frontDecal);

    blockMap.set(id, {
      id,
      label,
      group: grp,
      bodyMat,
      capMat,
      targetPos: new THREE.Vector3(0, DECK_Y, 0),
      visible: false,
      role: 'base',
    });
  });

  // Push / Pop floating badges
  const makeOpBadge = (text, hex, x) => {
    const g = new THREE.Group();
    g.position.set(x, 2.55, 0);
    const box = new THREE.Mesh(
      track(createChamferedRectGeometry(1.25, 0.48, 0.34, 0.05, 0.015)),
      track(new THREE.MeshPhysicalMaterial({ color: hex, metalness: 0.15, roughness: 0.3, clearcoat: 0.35 }))
    );
    box.castShadow = true;
    g.add(box);
    const lbl = createLabelTexture(text, '#FFFFFF', { fontSize: 82, mono: false, maxAniso });
    track(lbl.texture);
    redrawQueue.push(lbl.redraw);
    const face = new THREE.Mesh(
      track(new THREE.PlaneGeometry(1.08, 0.42)),
      track(new THREE.MeshBasicMaterial({ map: lbl.texture, transparent: true, depthWrite: false }))
    );
    face.position.set(0, 0, 0.19);
    g.add(face);
    g.visible = false;
    scene.add(g);
    return g;
  };

  pushBadge = makeOpBadge('+ Push', 0x16a34a, INBOX_X);
  popBadge = makeOpBadge('− Pop', 0xe11d48, OUTBOX_X);

  studio.compile();

  return {
    show(state = {}, { animate = true, intro = false } = {}) {
      const { stack = [], inbox = null, out = [], op = null, peek = false, say = {} } = state;

      for (const b of blockMap.values()) {
        b.visible = false;
      }

      stack.forEach((id, i) => {
        const b = blockMap.get(id);
        if (!b) return;
        b.visible = true;
        b.targetPos.set(0, DECK_Y + i * STACK_STEP_Y, 0);
        b.role = i === stack.length - 1 ? (peek ? 'peek' : 'top') : 'base';
        if (intro || !animate) b.group.position.copy(b.targetPos);
      });

      if (inbox) {
        const b = blockMap.get(inbox);
        if (b) {
          b.visible = true;
          b.targetPos.set(INBOX_X, DECK_Y, 0);
          b.role = 'inbox';
          if (intro || !animate) b.group.position.copy(b.targetPos);
        }
      }

      out.forEach((id, i) => {
        const b = blockMap.get(id);
        if (!b) return;
        b.visible = true;
        b.targetPos.set(OUTBOX_X, DECK_Y + i * STACK_STEP_Y, 0);
        b.role = 'out';
        if (intro || !animate) b.group.position.copy(b.targetPos);
      });

      pushBadge.visible = op === 'push' || Boolean(inbox);
      popBadge.visible = op === 'pop' || out.length > 0;

      const topId = stack.length ? stack[stack.length - 1] : null;
      const topLabel = topId ? items[topId] : 'empty';
      const opText = say?.top || say?.out || (op === 'push' ? 'push(40)' : 'LIFO Stack');
      studio.setReadout(
        `<span style="color:#5E4496;">${opText}</span>`,
        `<span>size = <strong>${stack.length}</strong></span><span style="color:#CBD5E1;">·</span><span>top = <strong style="color:#C026D3;">${topLabel}</strong></span>`
      );

      studio.requestRender();
    },
    destroy: studio.dispose,
  };
}
