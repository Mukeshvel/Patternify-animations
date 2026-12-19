import * as THREE from 'three';
import {
  createCeramicMaps,
  createChamferedRectGeometry,
  createContactShadowTexture,
  createIndexStripTexture,
  createLabelTexture,
  createStudioPedestal,
} from '../15-lab/_studio3d.js';

export const ARRAY3D_PALETTES = {
  neutral: { body: new THREE.Color('#64748B'), cap: new THREE.Color('#475569'), collar: new THREE.Color('#334155') },
  indigo: { body: new THREE.Color('#6366F1'), cap: new THREE.Color('#4338CA'), collar: new THREE.Color('#312E81') },
  violet: { body: new THREE.Color('#8B5CF6'), cap: new THREE.Color('#6D28D9'), collar: new THREE.Color('#4C1D95') },
  sky: { body: new THREE.Color('#0EA5E9'), cap: new THREE.Color('#0284C7'), collar: new THREE.Color('#0369A1') },
  teal: { body: new THREE.Color('#0D9488'), cap: new THREE.Color('#0F766E'), collar: new THREE.Color('#115E59') },
  emerald: { body: new THREE.Color('#10B981'), cap: new THREE.Color('#059669'), collar: new THREE.Color('#047857') },
  amber: { body: new THREE.Color('#EA580C'), cap: new THREE.Color('#C2410C'), collar: new THREE.Color('#9A3412') },
  pink: { body: new THREE.Color('#EC4899'), cap: new THREE.Color('#BE185D'), collar: new THREE.Color('#9D174D') },
  rose: { body: new THREE.Color('#F43F5E'), cap: new THREE.Color('#BE123C'), collar: new THREE.Color('#881337') },
  dim: { body: new THREE.Color('#475569'), cap: new THREE.Color('#334155'), collar: new THREE.Color('#1E293B') },
};

const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export function createTrackWithIndices(studio, redrawQueue, { count, pitch = 1.6, z = 0, labels = null, deckColor = 0xc7d2fe }) {
  const { scene, maxAniso, track } = studio;
  const platformW = count * pitch + 1.4;
  const platformD = 3.2;
  const indexPlateW = count * pitch + 0.2;

  const contactTex = createContactShadowTexture();
  track(contactTex);
  const shadow = new THREE.Mesh(
    track(new THREE.PlaneGeometry(platformW + 3.6, platformD + 3.0)),
    track(new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, opacity: 0.65, depthWrite: false }))
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(0, 0.002, z);
  scene.add(shadow);

  createStudioPedestal(studio, { width: platformW, depth: platformD, x: 0, deckColor, plinthColor: 0x334155 });
  // Shift pedestal group in Z if needed via a dedicated wrapper
  if (z !== 0) {
    // Move the last 3 added pedestal meshes to z
    const children = scene.children;
    for (let i = children.length - 3; i < children.length; i++) {
      children[i].position.z = z;
    }
  }

  const idxLabels = labels || Array.from({ length: count }, (_, i) => i);
  const idxTex = createIndexStripTexture(idxLabels, pitch, indexPlateW, maxAniso);
  track(idxTex.texture);
  redrawQueue.push(idxTex.redraw);
  const plate = new THREE.Mesh(
    track(new THREE.BoxGeometry(indexPlateW, 0.02, 0.62)),
    track(new THREE.MeshStandardMaterial({ map: idxTex.texture, roughness: 0.38, metalness: 0.18 }))
  );
  plate.position.set(0, 0.612, z + 1.15);
  scene.add(plate);

  // Front vertical apron index strip so indices are crisp from low angles too
  const frontStrip = new THREE.Mesh(
    track(new THREE.PlaneGeometry(indexPlateW, 0.28)),
    track(new THREE.MeshBasicMaterial({ map: idxTex.texture, polygonOffset: true, polygonOffsetFactor: -1 }))
  );
  frontStrip.position.set(0, 0.24, z + platformD / 2 + 0.03);
  scene.add(frontStrip);

  return {
    slotX: (i) => (i - (count - 1) / 2) * pitch,
    deckY: 0.6,
  };
}

export function createDynamicBlockPool(studio, redrawQueue, items, { blockW = 1.2, blockD = 1.2, heightFn = () => 0.92 } = {}) {
  const { scene, maxAniso, track } = studio;
  const ceramic = createCeramicMaps(maxAniso);
  track(ceramic.albedo);
  track(ceramic.roughness);

  const blocks = new Map();
  const collarGeo = track(createChamferedRectGeometry(blockW + 0.12, 0.055, blockD + 0.12, 0.1, 0.01));

  Object.entries(items).forEach(([id, label]) => {
    const grp = new THREE.Group();
    grp.visible = false;
    scene.add(grp);

    const pal = ARRAY3D_PALETTES.indigo;
    const bodyMat = track(
      new THREE.MeshPhysicalMaterial({
        color: pal.body.clone(),
        map: ceramic.albedo,
        roughnessMap: ceramic.roughness,
        metalness: 0.14,
        roughness: 0.4,
        clearcoat: 0.22,
      })
    );
    const capMat = track(new THREE.MeshStandardMaterial({ color: pal.cap.clone(), metalness: 0.22, roughness: 0.34 }));
    const collarMat = track(new THREE.MeshStandardMaterial({ color: pal.collar.clone(), metalness: 0.48, roughness: 0.36 }));

    const collar = new THREE.Mesh(collarGeo, collarMat);
    collar.castShadow = true;
    grp.add(collar);

    const h = heightFn(label, id);
    const body = new THREE.Mesh(track(createChamferedRectGeometry(blockW, h, blockD, 0.1, 0.025)), bodyMat);
    body.position.y = 0.055;
    body.castShadow = true;
    body.receiveShadow = true;
    grp.add(body);

    const cap = new THREE.Mesh(track(createChamferedRectGeometry(blockW - 0.12, 0.048, blockD - 0.12, 0.08, 0.01)), capMat);
    cap.position.y = 0.055 + h - 0.008;
    cap.castShadow = true;
    grp.add(cap);

    const fLbl = createLabelTexture(label, '#FFFFFF', { fontSize: 138, maxAniso });
    const tLbl = createLabelTexture(label, '#FFFFFF', { borderTick: true, maxAniso });
    track(fLbl.texture);
    track(tLbl.texture);
    redrawQueue.push(fLbl.redraw, tLbl.redraw);

    const frontDecal = new THREE.Mesh(
      track(new THREE.PlaneGeometry(Math.min(0.84, h * 0.72), Math.min(0.84, h * 0.72))),
      track(new THREE.MeshBasicMaterial({ map: fLbl.texture, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }))
    );
    frontDecal.position.set(0, 0.055 + h * 0.54, blockD / 2 + 0.032);
    frontDecal.renderOrder = 5;
    grp.add(frontDecal);

    const topDecal = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.82, 0.82)),
      track(new THREE.MeshBasicMaterial({ map: tLbl.texture, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }))
    );
    topDecal.rotation.x = -Math.PI / 2;
    topDecal.position.set(0, 0.055 + h + 0.05, 0);
    topDecal.renderOrder = 5;
    grp.add(topDecal);

    blocks.set(id, {
      id,
      label,
      h,
      group: grp,
      bodyMat,
      capMat,
      collarMat,
      startPos: new THREE.Vector3(),
      targetPos: new THREE.Vector3(),
      moveT: 1,
      moveDur: 0.52,
      delayLeft: 0,
      arcH: 0,
      bob: false,
      bobPhase: Math.random() * Math.PI * 2,
      visible: false,
      role: 'indigo',
    });
  });

  let elapsed = 0;

  return {
    blocks,
    step(dt, reduced) {
      elapsed += dt;
      let anim = false;
      const lambda = reduced ? 100 : 10.5;
      const alpha = reduced ? 1 : 1 - Math.exp(-lambda * dt);

      for (const b of blocks.values()) {
        b.group.visible = b.visible;
        if (!b.visible) continue;

        if (!reduced && b.delayLeft > 0) {
          b.delayLeft = Math.max(0, b.delayLeft - dt);
          anim = true;
        } else if (reduced || b.moveT >= 1) {
          b.group.position.copy(b.targetPos);
          b.moveT = 1;
        } else {
          b.moveT = Math.min(1, b.moveT + dt / b.moveDur);
          const e = easeInOut(b.moveT);
          b.group.position.lerpVectors(b.startPos, b.targetPos, e);
          if (b.arcH > 0) b.group.position.y += Math.sin(e * Math.PI) * b.arcH;
          if (b.moveT < 1) anim = true;
        }

        if (b.bob && !reduced && b.moveT >= 1) {
          b.group.position.y = b.targetPos.y + Math.sin(elapsed * 3.2 + b.bobPhase) * 0.12;
          anim = true;
        }

        const pal = ARRAY3D_PALETTES[b.role] || ARRAY3D_PALETTES.indigo;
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
    applyLayout(layoutMap, { instant = false } = {}) {
      for (const b of blocks.values()) {
        const next = layoutMap.get(b.id);
        if (!next) {
          b.visible = false;
          b.moveT = 1;
          b.delayLeft = 0;
          b.bob = false;
          continue;
        }
        const wasVisible = b.visible;
        b.visible = true;
        b.role = next.role || 'indigo';
        b.arcH = next.arcH ?? 0;
        b.bob = Boolean(next.bob);
        b.moveDur = next.dur ?? 0.52;

        if (instant) {
          b.group.position.copy(next.pos);
          b.startPos.copy(next.pos);
          b.targetPos.copy(next.pos);
          b.moveT = 1;
          b.delayLeft = 0;
          const pal = ARRAY3D_PALETTES[b.role] || ARRAY3D_PALETTES.indigo;
          b.bodyMat.color.copy(pal.body);
          b.capMat.color.copy(pal.cap);
          b.collarMat.color.copy(pal.collar);
        } else if (!wasVisible) {
          const dropFrom = next.dropFromY !== undefined
            ? new THREE.Vector3(next.pos.x, next.dropFromY, next.pos.z)
            : new THREE.Vector3(next.pos.x, next.pos.y + 1.8, next.pos.z);
          b.group.position.copy(dropFrom);
          b.startPos.copy(dropFrom);
          b.targetPos.copy(next.pos);
          b.moveT = 0;
          b.delayLeft = next.delay ?? 0;
          const pal = ARRAY3D_PALETTES[b.role] || ARRAY3D_PALETTES.indigo;
          b.bodyMat.color.copy(pal.body);
          b.capMat.color.copy(pal.cap);
          b.collarMat.color.copy(pal.collar);
        } else if (b.targetPos.distanceTo(next.pos) > 0.01) {
          b.startPos.copy(b.group.position);
          b.targetPos.copy(next.pos);
          b.moveT = 0;
          b.delayLeft = next.delay ?? 0;
        } else {
          b.delayLeft = 0;
        }
      }
    },
  };
}

export function createAcrylicWindow3D(studio, { z = 0, baseY = 0.62, height = 1.85, depth = 1.62 } = {}) {
  const { scene, track } = studio;
  const g = new THREE.Group();
  g.position.set(0, baseY, z);
  g.visible = false;
  scene.add(g);

  const wallMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x7c3aed,
      metalness: 0.04,
      roughness: 0.08,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    })
  );
  const edgeMat = track(new THREE.LineBasicMaterial({ color: 0x5b21b6, transparent: true, opacity: 0.78 }));

  const boxGeo = track(new THREE.BoxGeometry(1, height, depth));
  const boxMesh = new THREE.Mesh(boxGeo, wallMat);
  boxMesh.position.y = height / 2;
  boxMesh.renderOrder = 10;
  g.add(boxMesh);

  const edgeMesh = new THREE.LineSegments(track(new THREE.EdgesGeometry(boxGeo)), edgeMat);
  edgeMesh.position.y = height / 2;
  edgeMesh.renderOrder = 11;
  g.add(edgeMesh);

  let curX = 0;
  let curW = 1;
  let targetX = 0;
  let targetW = 1;
  let velX = 0;
  let velW = 0;
  let active = false;

  return {
    setSpan(x0, x1, { instant = false } = {}) {
      if (x0 === null || x1 === null) {
        active = false;
        g.visible = false;
        return;
      }
      active = true;
      g.visible = true;
      targetX = (x0 + x1) / 2;
      targetW = Math.max(0.5, x1 - x0);
      if (instant) {
        curX = targetX;
        curW = targetW;
        velX = 0;
        velW = 0;
        g.position.x = curX;
        g.scale.x = curW;
      }
    },
    step(dt, reduced) {
      if (!active) return false;
      if (reduced) {
        curX = targetX;
        curW = targetW;
        g.position.x = curX;
        g.scale.x = curW;
        return false;
      }
      let anim = false;
      const k = 140;
      const d = 22.5;
      if (Math.abs(targetX - curX) > 0.002 || Math.abs(velX) > 0.002) {
        velX += ((targetX - curX) * k - velX * d) * dt;
        curX += velX * dt;
        anim = true;
      } else {
        curX = targetX;
        velX = 0;
      }
      if (Math.abs(targetW - curW) > 0.002 || Math.abs(velW) > 0.002) {
        velW += ((targetW - curW) * k - velW * d) * dt;
        curW += velW * dt;
        anim = true;
      } else {
        curW = targetW;
        velW = 0;
      }
      g.position.x = curX;
      g.scale.x = curW;
      return anim;
    },
  };
}
