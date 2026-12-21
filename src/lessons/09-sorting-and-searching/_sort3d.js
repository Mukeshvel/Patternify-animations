import * as THREE from 'three';
import { createStandingIndexMarkers } from '../16-arrays-3d/_array3d.js';
import {
  createCeramicMaps,
  createChamferedRectGeometry,
  createContactShadowTexture,
  createLabelTexture,
  createPointerBadge3D,
  createStudio3D,
  createStudioPedestal,
} from '../15-lab/_studio3d.js';

const PALETTES = {
  base: { body: new THREE.Color('#1E40AF'), cap: new THREE.Color('#1D4ED8'), collar: new THREE.Color('#172554') },
  lit: { body: new THREE.Color('#92400E'), cap: new THREE.Color('#B45309'), collar: new THREE.Color('#78350F') },
  found: { body: new THREE.Color('#047857'), cap: new THREE.Color('#059669'), collar: new THREE.Color('#065F46') },
  foundDark: { body: new THREE.Color('#064E3B'), cap: new THREE.Color('#065F46'), collar: new THREE.Color('#022C22') },
  held: { body: new THREE.Color('#5B21B6'), cap: new THREE.Color('#6D28D9'), collar: new THREE.Color('#4C1D95') },
  dim: { body: new THREE.Color('#1E293B'), cap: new THREE.Color('#334155'), collar: new THREE.Color('#0F172A') },
};

const DECK_Y = 0.58;
const BAY_H = 0.055;
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

function makeBlock(studio, redrawQueue, label, { w = 1.32, h = 0.74, d = 1.24, maxAniso = 4 } = {}) {
  const { track, _ceramic } = studio;
  const grp = new THREE.Group();
  const pal = PALETTES.base;

  const bodyMat = track(
    new THREE.MeshPhysicalMaterial({
      color: pal.body.clone(),
      map: _ceramic.albedo,
      roughnessMap: _ceramic.roughness,
      metalness: 0.14,
      roughness: 0.4,
      clearcoat: 0.04,
      transparent: true,
      opacity: 1,
    })
  );
  const capMat = track(new THREE.MeshStandardMaterial({ color: pal.cap.clone(), metalness: 0.22, roughness: 0.34, transparent: true, opacity: 1 }));
  const collarMat = track(new THREE.MeshStandardMaterial({ color: pal.collar.clone(), metalness: 0.48, roughness: 0.36, transparent: true, opacity: 1 }));

  grp.add(new THREE.Mesh(track(createChamferedRectGeometry(w + 0.08, BAY_H, d + 0.08, 0.1, 0.01)), collarMat));
  const body = new THREE.Mesh(track(createChamferedRectGeometry(w, h, d, 0.12, 0.024)), bodyMat);
  body.position.y = BAY_H;
  body.castShadow = true;
  body.receiveShadow = true;
  grp.add(body);

  const cap = new THREE.Mesh(track(createChamferedRectGeometry(w - 0.14, 0.044, d - 0.14, 0.08, 0.012)), capMat);
  cap.position.y = BAY_H + h - 0.008;
  grp.add(cap);

function createBlackPillLabelTexture(text, { borderTick = false, maxAniso = 8 } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;

  function draw(nextText = text) {
    const labelStr = String(nextText);
    ctx.clearRect(0, 0, 256, 256);

    if (borderTick) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.lineWidth = 6;
      ctx.strokeRect(14, 14, 228, 228);
    }

    ctx.font = '800 124px Inter, system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const metrics = ctx.measureText(labelStr);
    const pillW = Math.min(212, Math.max(118, metrics.width + 52));
    const pillH = 142;
    const px = (256 - pillW) / 2;
    const py = (256 - pillH) / 2;
    const r = 34;

    ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
    ctx.beginPath();
    ctx.moveTo(px + r, py);
    ctx.lineTo(px + pillW - r, py);
    ctx.quadraticCurveTo(px + pillW, py, px + pillW, py + r);
    ctx.lineTo(px + pillW, py + pillH - r);
    ctx.quadraticCurveTo(px + pillW, py + pillH, px + pillW - r, py + pillH);
    ctx.lineTo(px + r, py + pillH);
    ctx.quadraticCurveTo(px, py + pillH, px, py + pillH - r);
    ctx.lineTo(px, py + r);
    ctx.quadraticCurveTo(px, py, px + r, py);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#000000';
    ctx.fillText(labelStr, 128, 132);
    tex.needsUpdate = true;
  }

  draw(text);
  return { texture: tex, redraw: draw };
}

  const str = String(label);
  const fLbl = createBlackPillLabelTexture(str, { maxAniso });
  const tLbl = createBlackPillLabelTexture(str, { borderTick: true, maxAniso });
  track(fLbl.texture);
  track(tLbl.texture);
  redrawQueue.push(fLbl.redraw, tLbl.redraw);

  const decalW = Math.min(w * 0.76, 0.9);
  const decalH = Math.min(h * 0.74, 0.54);
  const fDecal = new THREE.Mesh(
    track(new THREE.PlaneGeometry(decalW, decalH)),
    track(new THREE.MeshBasicMaterial({ map: fLbl.texture, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }))
  );
  fDecal.position.set(0, BAY_H + h * 0.54, d / 2 + 0.032);
  grp.add(fDecal);

  const tDecal = new THREE.Mesh(
    track(new THREE.PlaneGeometry(decalW, Math.min(d * 0.74, 0.84))),
    track(new THREE.MeshBasicMaterial({ map: tLbl.texture, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }))
  );
  tDecal.rotation.x = -Math.PI / 2;
  tDecal.position.set(0, BAY_H + h + 0.048, 0);
  grp.add(tDecal);

  return {
    grp,
    bodyMat,
    capMat,
    collarMat,
    fDecalMat: fDecal.material,
    tDecalMat: tDecal.material,
    targetPos: new THREE.Vector3(),
    startPos: new THREE.Vector3(),
    moveT: 1,
    delay: 0,
    arcH: 0,
    visible: false,
    faded: false,
    role: 'base',
  };
}

function animateBlocks(blockMap, dt, reduced) {
  let anim = false;
  const lambda = reduced ? 100 : 8.5;
  const alpha = reduced ? 1 : 1 - Math.exp(-lambda * dt);

  for (const b of blockMap.values()) {
    b.grp.visible = b.visible;
    if (!b.visible) continue;

    if (b.delay > 0 && !reduced) {
      b.delay = Math.max(0, b.delay - dt);
      anim = true;
    } else if (reduced || b.moveT >= 1) {
      if (b.grp.position.distanceTo(b.targetPos) > 0.004 && !reduced) {
        b.grp.position.lerp(b.targetPos, alpha);
        anim = true;
      } else {
        b.grp.position.copy(b.targetPos);
        b.moveT = 1;
      }
    } else {
      b.moveT = Math.min(1, b.moveT + dt * 1.2);
      const e = easeInOut(b.moveT);
      b.grp.position.lerpVectors(b.startPos, b.targetPos, e);
      b.grp.position.y += Math.sin(e * Math.PI) * b.arcH;
      anim = true;
    }

    const targetOp = b.faded ? 0.42 : 1;
    if (Math.abs(b.bodyMat.opacity - targetOp) > 0.01) {
      const nextOp = reduced ? targetOp : THREE.MathUtils.lerp(b.bodyMat.opacity, targetOp, alpha);
      b.bodyMat.opacity = nextOp;
      b.capMat.opacity = nextOp;
      b.collarMat.opacity = nextOp;
      b.fDecalMat.opacity = nextOp;
      b.tDecalMat.opacity = nextOp;
      anim = true;
    }

    const pal = PALETTES[b.role] || PALETTES.base;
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
}

function initPedestal(container, opts, ped) {
  const studio = createStudio3D(container, opts);
  if (!studio) return null;
  const { scene, maxAniso, track } = studio;
  const ceramic = createCeramicMaps(maxAniso);
  const contactTex = createContactShadowTexture();
  track(ceramic.albedo);
  track(ceramic.roughness);
  track(contactTex);
  studio._ceramic = ceramic;

  const shadow = new THREE.Mesh(
    track(new THREE.PlaneGeometry(ped.width + 2, ped.depth + 2)),
    track(new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, opacity: 0.65, depthWrite: false }))
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.002;
  scene.add(shadow);

  createStudioPedestal(studio, { width: ped.width, depth: ped.depth, deckColor: 0x93c5fd, plinthColor: 0x1e40af });
  return studio;
}

function addCellPads(studio, redrawQueue, count, pitch, z, { rows = 1, face = null, maxAniso = 4 } = {}) {
  const { scene, track } = studio;
  const cellGeo = track(createChamferedRectGeometry(1.42, 0.1, 1.42, 0.1, 0.02));
  const cellMat = track(new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.35, roughness: 0.45 }));
  const slotX = (i) => (i - (count - 1) / 2) * pitch;

  for (let r = 0; r < rows; r++) {
    const rz = z - r * 1.55;
    for (let i = 0; i < count; i++) {
      const pad = new THREE.Mesh(cellGeo, cellMat);
      pad.position.set(slotX(i), DECK_Y - 0.05, rz);
      pad.receiveShadow = true;
      scene.add(pad);
    }
  }
  const idxLabels = Array.from({ length: count }, (_, i) => (face ? String(face(i)) : String(i)));
  createStandingIndexMarkers(studio, redrawQueue, idxLabels, {
    getPos: (i) => new THREE.Vector3(slotX(i), 0.02, z + (z < 0 ? 1.35 : 1.75)),
  });
  return slotX;
}

export function createArraySort3DScene(container, { values, cells, face = null, behind = null, markers = [] }) {
  const keys = Object.keys(values);
  const blockMap = new Map();
  const redrawQueue = [];

  const maxCells = Math.max(cells, behind?.cells ?? 0);
  const PITCH = maxCells >= 8 ? 1.72 : 2.1;
  const FRONT_Z = behind ? 1.55 : 0;
  const BACK_Z = -1.35;

  const markerBadges = new Map();
  let sayBadge;
  const bandFrames = [];
  let scriptTimers = [];
  let showToken = 0;

  const clearScriptTimers = () => {
    scriptTimers.forEach((t) => window.clearTimeout(t));
    scriptTimers = [];
  };

  const studio = initPedestal(
    container,
    {
      legend: [
        { color: '#0EA5E9', label: 'Element' },
        { color: '#F59E0B', label: 'Comparing' },
        { color: '#10B981', label: 'Sorted / Match' },
        { color: '#8B5CF6', label: 'Pivot / Held' },
      ],
      minVisibleW: Math.max(14.5, maxCells * PITCH + 2.8),
      minVisibleH: behind ? 9.6 : 8.4,
      cameraTarget: new THREE.Vector3(0, 1.15, 0),
      ariaLabel: 'Interactive 3D sorting and partitioning visualization',
      onFontsReady: () => redrawQueue.forEach((fn) => fn()),
      onStepFrame: (dt, reduced) => {
        const blocksAnim = animateBlocks(blockMap, dt, reduced);
        let bandsAnim = false;
        for (const bf of bandFrames) {
          const a = bf.userData.anim;
          if (!bf.visible || !a || a.t >= 1) continue;
          a.t = reduced ? 1 : Math.min(1, a.t + dt / a.dur);
          const e = easeInOut(a.t);
          bf.position.x = THREE.MathUtils.lerp(a.startX, a.targetX, e);
          bf.scale.x = THREE.MathUtils.lerp(a.startW, a.targetW, e);
          if (a.t < 1) bandsAnim = true;
        }
        let markersAnim = false;
        const mAlpha = reduced ? 1 : 1 - Math.exp(-10 * dt);
        markerBadges.forEach((entry) => {
          if (!entry.badge.visible || !entry.targetPos) return;
          if (reduced) {
            entry.badge.position.copy(entry.targetPos);
          } else if (entry.badge.position.distanceTo(entry.targetPos) > 0.004) {
            entry.badge.position.lerp(entry.targetPos, mAlpha);
            markersAnim = true;
          }
        });
        return blocksAnim || bandsAnim || markersAnim;
      },
    },
    { width: Math.max(12.5, maxCells * PITCH + 2.2), depth: behind ? 7.2 : 5.0 }
  );

  if (!studio) return { show() {}, destroy() {} };
  const { scene, maxAniso } = studio;

  const frontSlotX = addCellPads(studio, redrawQueue, cells, PITCH, FRONT_Z, { face, maxAniso });
  const backSlotX = behind
    ? addCellPads(studio, redrawQueue, behind.cells, PITCH, BACK_Z, { rows: behind.rows ?? 1, maxAniso })
    : null;

  keys.forEach((k) => {
    const b = makeBlock(studio, redrawQueue, values[k], { w: 1.24, h: 0.72, d: 1.18, maxAniso });
    b.grp.visible = false;
    scene.add(b.grp);
    blockMap.set(k, b);
  });

  const badgeColors = [0x6d28d9, 0x0f766e, 0xd97706];
  markers.forEach((m, idx) => {
    const badge = createPointerBadge3D(studio, redrawQueue, {
      label: m,
      color: badgeColors[idx % badgeColors.length],
      width: 0.92,
      mono: true,
      stemLen: 0.25 + idx * 0.36,
    });
    badge.visible = false;
    markerBadges.set(m, { badge, tier: idx, targetPos: new THREE.Vector3() });
  });

  sayBadge = createPointerBadge3D(studio, redrawQueue, { label: 'pivot', color: 0x7c3aed, width: 2.65, height: 0.9, mono: false, stemLen: 0.28 });
  sayBadge.visible = false;

  [0x6d28d9, 0x0f766e].forEach((hex) => {
    const grp = new THREE.Group();
    const box = new THREE.Mesh(
      studio.track(new THREE.BoxGeometry(1, 0.14, 1.56)),
      studio.track(new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0.18, depthWrite: false }))
    );
    const edges = new THREE.LineSegments(
      studio.track(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 0.14, 1.56))),
      studio.track(new THREE.LineBasicMaterial({ color: hex, transparent: true, opacity: 0.85 }))
    );
    const frontBar = new THREE.Mesh(
      studio.track(new THREE.BoxGeometry(1, 0.14, 0.28)),
      studio.track(new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0.95 }))
    );
    frontBar.position.set(0, 0.01, 0.92);
    grp.add(box, edges, frontBar);
    grp.visible = false;
    grp.userData.anim = { startX: 0, startW: 0.28, targetX: 0, targetW: 1, t: 1, dur: 0.62 };
    scene.add(grp);
    bandFrames.push(grp);
  });

  studio.compile();

  return {
    show(state = {}, { animate = true, intro = false } = {}) {
      showToken += 1;
      const myToken = showToken;
      clearScriptTimers();

      const { row = [], piles = [], held = null, marks = {}, bands = [], lit = [], found = [], dim = [], say = null, script = [], redeal = false } = state;
      const litSet = new Set(lit);
      const foundSet = new Set(found);
      const dimSet = new Set(dim);
      const targets = new Map();
      let enterIdx = 0;

      row.forEach((id, i) => {
        if (!id) return;
        let role = 'base';
        if (foundSet.has(id)) role = 'found';
        else if (litSet.has(id)) role = 'lit';
        else if (dimSet.has(id)) role = 'dim';
        targets.set(id, { pos: new THREE.Vector3(frontSlotX(i), DECK_Y, FRONT_Z), role, faded: dimSet.has(id), order: enterIdx++ });
      });

      if (held && held.id) {
        targets.set(held.id, {
          pos: new THREE.Vector3(frontSlotX(held.index ?? 0), DECK_Y + 1.15, FRONT_Z),
          role: 'held',
          faded: false,
          order: enterIdx++,
        });
      }

      if (backSlotX && Array.isArray(piles)) {
        const isMergeStep6 = piles.length === 8 && foundSet.size === 8 && row.every((x) => !x);
        piles.forEach((bucketList, col) => {
          if (!Array.isArray(bucketList)) return;
          bucketList.forEach((id, rIdx) => {
            const role = foundSet.has(id) ? (isMergeStep6 ? 'foundDark' : 'found') : litSet.has(id) ? 'lit' : 'base';
            targets.set(id, {
              pos: new THREE.Vector3(backSlotX(col), DECK_Y, BACK_Z - rIdx * 1.55),
              role,
              faded: dimSet.has(id),
              order: enterIdx++,
            });
          });
        });
      }

      const hopOrder = new Map();
      let hopCount = 0;
      const scriptSteps = [];
      if (Array.isArray(script) && script.length > 0) {
        script.forEach((s) => {
          if (s?.hop) {
            hopOrder.set(s.hop, hopCount++);
          }
          if (s?.look || s?.note || s?.targets?.say) {
            scriptSteps.push(s);
          }
        });
      }
      const hasScriptPointing = animate && !intro && scriptSteps.length > 0;

      const applyFinalBands = () => {
        bandFrames.forEach((bf, idx) => {
          const b = bands[idx];
          const a = bf.userData.anim;
          if (Array.isArray(b) && b.length === 2) {
            const [l, r] = b;
            const cx = (frontSlotX(l) + frontSlotX(r)) / 2;
            const spanW = Math.max(1.4, (r - l) * PITCH + 1.52);
            const wasVis = bf.visible;
            bf.visible = true;
            if (!animate || intro) {
              bf.scale.set(spanW, 1, 1);
              bf.position.set(cx, DECK_Y + 0.04, FRONT_Z);
              a.t = 1;
            } else {
              if (!wasVis) {
                const leftEdge = frontSlotX(l) - 0.76;
                a.startW = 0.28;
                a.startX = leftEdge + a.startW / 2;
                bf.scale.set(a.startW, 1, 1);
                bf.position.set(a.startX, DECK_Y + 0.04, FRONT_Z);
              } else {
                a.startW = bf.scale.x;
                a.startX = bf.position.x;
              }
              a.targetW = spanW;
              a.targetX = cx;
              a.t = 0;
              a.dur = 0.62;
            }
          } else {
            bf.visible = false;
            a.t = 1;
          }
        });
        studio.requestRender();
      };

      const applyFinalMarkersAndSay = () => {
        markerBadges.forEach((entry, m) => {
          const { badge, tier, targetPos } = entry;
          if (marks[m] !== undefined && marks[m] !== null) {
            const wasVis = badge.visible;
            targetPos.set(frontSlotX(marks[m]), DECK_Y + 1.55 + tier * 0.65, FRONT_Z + (tier === 0 ? -0.2 : 0.2));
            if (!wasVis || !animate || intro) badge.position.copy(targetPos);
            badge.visible = true;
          } else {
            badge.visible = false;
          }
        });

        if (say && say.over !== undefined) {
          if (say.text) sayBadge.setLabel(say.text);
          sayBadge.visible = true;
          sayBadge.position.set(frontSlotX(say.over), DECK_Y + 1.65, FRONT_Z);
        } else {
          sayBadge.visible = false;
        }
      };

      const hasActionScript =
        animate &&
        !intro &&
        Array.isArray(script) &&
        script.length > 0 &&
        script.some((s) => s?.swap || s?.lift || s?.shift || (s?.look && s?.mark));

      if (hasActionScript) {
        // Keep currently visible blocks at their current positions until script executes step-by-step
        const curPos = new Map();
        const savedRoles = new Map();
        blockMap.forEach((b, id) => {
          const t = targets.get(id);
          if (!t) {
            b.visible = false;
            return;
          }
          if (!b.visible) {
            b.visible = true;
            b.startPos.set(t.pos.x, t.pos.y + 1.75, t.pos.z);
            b.targetPos.copy(t.pos);
            b.grp.position.copy(b.startPos);
            b.moveT = 0;
            b.delay = 0;
            b.arcH = 0;
            b.role = t.role;
            b.faded = t.faded;
            curPos.set(id, t.pos.clone());
          } else {
            const p = b.targetPos.clone();
            b.grp.position.copy(p);
            b.startPos.copy(p);
            b.targetPos.copy(p);
            b.moveT = 1;
            b.delay = 0;
            curPos.set(id, p);
          }
          savedRoles.set(id, b.role);
        });

        // Hide bands if none in target; otherwise keep existing band until script completes
        if (!bands.length) {
          bandFrames.forEach((bf) => {
            bf.visible = false;
            bf.userData.anim.t = 1;
          });
        }
        sayBadge.visible = false;

        let activeLookIds = [];
        const restoreLookRoles = () => {
          activeLookIds.forEach((lid) => {
            const lb = blockMap.get(lid);
            if (lb && savedRoles.has(lid)) lb.role = savedRoles.get(lid);
          });
          activeLookIds = [];
        };

        let sIdx = 0;
        const runNextScript = () => {
          if (myToken !== showToken) return;
          if (sIdx >= script.length) {
            restoreLookRoles();
            blockMap.forEach((b, id) => {
              const t = targets.get(id);
              if (!t) return;
              b.role = t.role;
              b.faded = t.faded;
              if (b.targetPos.distanceTo(t.pos) > 0.05) {
                b.startPos.copy(b.grp.position);
                b.targetPos.copy(t.pos);
                b.moveT = 0;
                b.delay = 0;
                b.arcH = 0.75;
              }
            });
            applyFinalMarkersAndSay();
            applyFinalBands();
            return;
          }

          const s = script[sIdx++];
          let stepWait = 460;

          if (s.look) {
            restoreLookRoles();
            activeLookIds = Array.isArray(s.look) ? s.look : [s.look];
            activeLookIds.forEach((lid) => {
              const lb = blockMap.get(lid);
              if (lb) lb.role = 'lit';
            });
            if (s.mark) {
              Object.entries(s.mark).forEach(([m, slotIdx]) => {
                const entry = markerBadges.get(m);
                if (entry) {
                  const wasVis = entry.badge.visible;
                  entry.targetPos.set(
                    frontSlotX(slotIdx),
                    DECK_Y + 1.55 + entry.tier * 0.65,
                    FRONT_Z + (entry.tier === 0 ? -0.2 : 0.2)
                  );
                  if (!wasVis) entry.badge.position.copy(entry.targetPos);
                  entry.badge.visible = true;
                }
              });
            }
            if (s.note) {
              sayBadge.setLabel(s.note);
              sayBadge.visible = true;
              const lid = activeLookIds[0];
              const lp = curPos.get(lid);
              if (lp) sayBadge.position.set(lp.x, lp.y + 1.65, lp.z);
            } else {
              sayBadge.visible = false;
            }
            stepWait = s.note ? 850 : 580;
          } else if (Array.isArray(s.swap) && s.swap.length === 2) {
            restoreLookRoles();
            sayBadge.visible = false;
            const [idA, idB] = s.swap;
            const bA = blockMap.get(idA);
            const bB = blockMap.get(idB);
            const pA = curPos.get(idA)?.clone();
            const pB = curPos.get(idB)?.clone();
            if (bA && bB && pA && pB) {
              curPos.set(idA, pB.clone());
              curPos.set(idB, pA.clone());
              bA.startPos.copy(pA);
              bA.targetPos.copy(pB);
              bA.moveT = 0;
              bA.delay = 0;
              bA.arcH = 1.05;
              bB.startPos.copy(pB);
              bB.targetPos.copy(pA);
              bB.moveT = 0;
              bB.delay = 0;
              bB.arcH = 0.45;
            }
            stepWait = 950;
          } else if (s.lift) {
            restoreLookRoles();
            sayBadge.visible = false;
            const b = blockMap.get(s.lift);
            const p = curPos.get(s.lift);
            if (b && p) {
              const lifted = new THREE.Vector3(p.x, DECK_Y + 1.15, p.z);
              curPos.set(s.lift, lifted);
              b.role = 'held';
              b.startPos.copy(b.grp.position);
              b.targetPos.copy(lifted);
              b.moveT = 0;
              b.delay = 0;
              b.arcH = 0;
            }
            stepWait = 620;
          } else if (s.shift) {
            const b = blockMap.get(s.shift);
            const p = curPos.get(s.shift);
            if (b && p) {
              const nextX = s.to !== undefined ? frontSlotX(s.to) : p.x + PITCH;
              const nextP = new THREE.Vector3(nextX, DECK_Y, p.z);
              curPos.set(s.shift, nextP);
              b.startPos.copy(b.grp.position);
              b.targetPos.copy(nextP);
              b.moveT = 0;
              b.delay = 0;
              b.arcH = 0.3;
            }
            stepWait = 520;
          } else if (s.hop) {
            const b = blockMap.get(s.hop);
            const t = targets.get(s.hop);
            if (b && t) {
              curPos.set(s.hop, t.pos.clone());
              b.role = t.role;
              b.startPos.copy(b.grp.position);
              b.targetPos.copy(t.pos);
              b.moveT = 0;
              b.delay = 0;
              b.arcH = 0.65;
            }
            stepWait = 760;
          }

          studio.requestRender();
          scriptTimers.push(window.setTimeout(runNextScript, stepWait));
        };

        scriptTimers.push(window.setTimeout(runNextScript, 180));
      } else {
        blockMap.forEach((b, id) => {
          const t = targets.get(id);
          if (!t) {
            b.visible = false;
            return;
          }
          b.role = t.role;
          b.faded = t.faded;
          const wasVis = b.visible;
          b.visible = true;
          if (intro || !animate) {
            b.targetPos.copy(t.pos);
            b.startPos.copy(t.pos);
            b.grp.position.copy(t.pos);
            b.moveT = 1;
            b.delay = 0;
          } else if (!wasVis || (redeal && b.targetPos.distanceTo(t.pos) > 0.05)) {
            b.startPos.set(t.pos.x, t.pos.y + 1.75, t.pos.z);
            b.targetPos.copy(t.pos);
            b.grp.position.copy(b.startPos);
            b.moveT = 0;
            b.delay = t.order * 0.1;
            b.arcH = 0;
          } else if (b.targetPos.distanceTo(t.pos) > 0.05) {
            b.startPos.copy(b.grp.position);
            b.targetPos.copy(t.pos);
            b.moveT = 0;
            const hIdx = hopOrder.has(id) ? hopOrder.get(id) : 0;
            b.delay = hasScriptPointing ? 0.55 + hIdx * 0.45 : hopOrder.has(id) ? hIdx * 0.62 : 0;
            b.arcH = 0.75;
          }
        });

        applyFinalMarkersAndSay();
        applyFinalBands();

        // Pointing first, then moving: play look/note annotations before/during hops
        if (hasScriptPointing) {
          let sIdx = 0;
          const stepS = () => {
            if (myToken !== showToken) return;
            const s = scriptSteps[sIdx];
            const sy = s?.targets?.say || (s?.note ? { text: s.note, over: s.look?.[0] } : null);
            if (sy?.text) {
              sayBadge.setLabel(sy.text);
              sayBadge.visible = true;
              if (typeof sy.over === 'number') {
                sayBadge.position.set(frontSlotX(sy.over), DECK_Y + 1.65, FRONT_Z);
              } else if (typeof sy.over === 'string' && targets.has(sy.over)) {
                const tp = targets.get(sy.over).pos;
                sayBadge.position.set(tp.x, tp.y + 1.65, tp.z);
              }
            }
            studio.requestRender();
            if (sIdx < scriptSteps.length - 1) {
              sIdx++;
              scriptTimers.push(window.setTimeout(stepS, 480));
            } else if (!say) {
              scriptTimers.push(
                window.setTimeout(() => {
                  if (myToken !== showToken) return;
                  sayBadge.visible = false;
                  studio.requestRender();
                }, 950)
              );
            }
          };
          stepS();
        }
      }

      const bandStr = bands.length ? ` · [${bands.map(([l, r]) => `${l}..${r}`).join(', ')}]` : '';
      studio.setReadout(
        `<span>cells = <strong>${cells}</strong>${bandStr}</span>`,
        `<span>${say?.text ? say.text : `active = <strong>${targets.size}</strong>`}</span>`
      );
      studio.requestRender();
    },
    destroy() {
      showToken += 1;
      clearScriptTimers();
      studio.dispose();
    },
  };
}

export function createBinarySearch3DScene(container, { values, target }) {
  const blockMap = new Map();
  const redrawQueue = [];
  const PITCH = 1.72;
  const slotX = (i) => (i - (values.length - 1) / 2) * PITCH;

  let loBadge;
  let midBadge;
  let hiBadge;
  let comboBadge;
  let targetBadge;
  let targetBlock;

  const targetLoPos = new THREE.Vector3();
  const targetMidPos = new THREE.Vector3();
  const targetHiPos = new THREE.Vector3();
  const targetComboPos = new THREE.Vector3();
  const targetBlockGoal = new THREE.Vector3();
  const targetBadgeGoal = new THREE.Vector3();

  let saySprite = null;
  let sayTexture = null;

  const studio = initPedestal(
    container,
    {
      legend: [
        { color: '#0EA5E9', label: 'In range' },
        { color: '#F59E0B', label: 'mid' },
        { color: '#10B981', label: 'Found' },
        { color: '#64748B', label: 'Eliminated' },
      ],
      minVisibleW: values.length * PITCH + 2.8,
      minVisibleH: 10.6,
      cameraTarget: new THREE.Vector3(0, 1.1, 0.75),
      ariaLabel: 'Interactive 3D binary search visualization',
      onFontsReady: () => redrawQueue.forEach((fn) => fn()),
      onStepFrame: (dt, reduced) => {
        let anim = animateBlocks(blockMap, dt, reduced);
        const alpha = reduced ? 1 : 1 - Math.exp(-9.5 * dt);
        const moveBadge = (badge, targetPos) => {
          if (!badge.visible) return;
          if (reduced) {
            badge.position.copy(targetPos);
          } else if (badge.position.distanceTo(targetPos) > 0.004) {
            badge.position.lerp(targetPos, alpha);
            anim = true;
          } else {
            badge.position.copy(targetPos);
          }
        };
        moveBadge(loBadge, targetLoPos);
        moveBadge(midBadge, targetMidPos);
        moveBadge(hiBadge, targetHiPos);
        moveBadge(comboBadge, targetComboPos);
        if (targetBlock) {
          if (reduced) {
            targetBlock.grp.position.copy(targetBlockGoal);
          } else if (targetBlock.grp.position.distanceTo(targetBlockGoal) > 0.004) {
            targetBlock.grp.position.lerp(targetBlockGoal, alpha);
            anim = true;
          } else {
            targetBlock.grp.position.copy(targetBlockGoal);
          }
          if (targetBadge) moveBadge(targetBadge, targetBadgeGoal);
        }
        return anim;
      },
    },
    { width: values.length * PITCH + 2.2, depth: 4.4 }
  );

  if (!studio) return { show() {}, destroy() {} };
  const { scene, maxAniso, track } = studio;

  addCellPads(studio, redrawQueue, values.length, PITCH, 0, { maxAniso });

  const TARGET_Z = 3.85;
  const targetBefore = scene.children.length;
  createStudioPedestal(studio, { width: 2.7, depth: 2.7, deckColor: 0xc4b5fd, plinthColor: 0x5b21b6 });
  for (let i = targetBefore; i < scene.children.length; i++) {
    scene.children[i].position.z = TARGET_Z;
  }

  const targetPad = new THREE.Mesh(
    track(createChamferedRectGeometry(1.52, 0.1, 1.52, 0.1, 0.02)),
    track(new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.08, roughness: 0.32 }))
  );
  targetPad.position.set(0, DECK_Y - 0.05, TARGET_Z);
  targetPad.receiveShadow = true;
  scene.add(targetPad);

  createStandingIndexMarkers(studio, redrawQueue, ['TARGET'], {
    getPos: () => new THREE.Vector3(0, 0.02, TARGET_Z + 1.85),
    plaqueW: 1.05,
  });

  targetBlock = makeBlock(studio, redrawQueue, target, { w: 1.24, h: 0.72, d: 1.18, maxAniso });
  targetBlock.role = 'held';
  targetBlock.bodyMat.color.copy(PALETTES.held.body);
  targetBlock.capMat.color.copy(PALETTES.held.cap);
  targetBlock.collarMat.color.copy(PALETTES.held.collar);
  targetBlock.visible = true;
  targetBlock.grp.position.set(0, DECK_Y, TARGET_Z);
  targetBlockGoal.copy(targetBlock.grp.position);
  scene.add(targetBlock.grp);

  targetBadge = createPointerBadge3D(studio, redrawQueue, { label: 'target', color: 0x5b21b6, width: 1.05, mono: true, stemLen: 0.25 });
  targetBadge.position.set(0, DECK_Y + 1.45, TARGET_Z);
  targetBadgeGoal.copy(targetBadge.position);

  values.forEach((v, i) => {
    const b = makeBlock(studio, redrawQueue, v, { w: 1.24, h: 0.72, d: 1.18, maxAniso });
    b.visible = true;
    b.grp.position.set(slotX(i), DECK_Y, 0);
    b.targetPos.copy(b.grp.position);
    scene.add(b.grp);
    blockMap.set(i, b);
  });

  loBadge = createPointerBadge3D(studio, redrawQueue, { label: 'low', color: 0x0284c7, width: 0.9, mono: true, stemLen: 0.25 });
  midBadge = createPointerBadge3D(studio, redrawQueue, { label: 'mid', color: 0xd97706, width: 0.9, mono: true, stemLen: 0.52 });
  hiBadge = createPointerBadge3D(studio, redrawQueue, { label: 'high', color: 0x6d28d9, width: 0.95, mono: true, stemLen: 0.25 });
  comboBadge = createPointerBadge3D(studio, redrawQueue, { label: 'low·high', color: 0x4f46e5, width: 1.75, mono: true, stemLen: 0.35 });

  loBadge.visible = false;
  midBadge.visible = false;
  hiBadge.visible = false;
  comboBadge.visible = false;

  const setSayCallout = (text, idx) => {
    if (saySprite) {
      scene.remove(saySprite);
      saySprite.material.dispose();
      saySprite = null;
    }
    if (sayTexture) {
      sayTexture.dispose();
      sayTexture = null;
    }
    if (!text || idx === null || idx === undefined) return;

    const canvas = document.createElement('canvas');
    canvas.width = 440;
    canvas.height = 120;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.roundRect(14, 14, 412, 92, 22);
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = text.includes('=') ? '#10B981' : '#F59E0B';
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 42px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 220, 61);

    sayTexture = new THREE.CanvasTexture(canvas);
    sayTexture.colorSpace = THREE.SRGBColorSpace;
    sayTexture.anisotropy = maxAniso;
    const mat = new THREE.SpriteMaterial({ map: sayTexture, transparent: true, depthTest: false });
    saySprite = new THREE.Sprite(mat);
    saySprite.scale.set(2.5, 0.68, 1);
    saySprite.position.set(slotX(idx), DECK_Y + 2.95, 0);
    saySprite.renderOrder = 20;
    scene.add(saySprite);
  };

  studio.compile();

  return {
    show(state = {}, { animate = true, intro = false } = {}) {
      const {
        low = null,
        high = null,
        mid = null,
        found = null,
        out = [],
        over = null,
        say = '',
        claimed = false,
      } = state;

      const outSet = new Set(out);
      const singleCandidate = low !== null && high !== null && low === high && found === null;

      blockMap.forEach((b, i) => {
        const isOut = outSet.has(i) || (low !== null && high !== null && (i < low || i > high));
        b.faded = isOut;
        if (found === i) b.role = 'found';
        else if (mid === i) b.role = 'lit';
        else if (isOut) b.role = 'dim';
        else b.role = 'base';

        const targetZ = isOut ? -1.15 : 0;
        const targetY =
          found === i ? DECK_Y + (claimed ? 0.42 : 0.34) : mid === i ? DECK_Y + 0.34 : singleCandidate && i === low ? DECK_Y + 0.22 : DECK_Y;

        b.startPos.copy(b.grp.position);
        b.targetPos.set(slotX(i), targetY, targetZ);
        if (!animate || intro) {
          b.grp.position.copy(b.targetPos);
          b.moveT = 1;
        } else if (b.grp.position.distanceTo(b.targetPos) > 0.01) {
          b.moveT = 0;
          b.delay = isOut ? 0.06 : 0;
        }
      });

      const collideAll = low !== null && high !== null && low === high && mid === low;
      const collideLoHi = low !== null && high !== null && low === high && mid !== low;

      if (collideAll) {
        loBadge.visible = false;
        midBadge.visible = false;
        hiBadge.visible = false;
        comboBadge.setLabel('low·mid·high');
        targetComboPos.set(slotX(low), DECK_Y + 1.82, 0);
        if (!comboBadge.visible || !animate || intro) comboBadge.position.copy(targetComboPos);
        comboBadge.visible = true;
      } else if (collideLoHi) {
        loBadge.visible = false;
        hiBadge.visible = false;
        comboBadge.setLabel('low · high');
        targetComboPos.set(slotX(low), DECK_Y + 1.68, 0);
        if (!comboBadge.visible || !animate || intro) comboBadge.position.copy(targetComboPos);
        comboBadge.visible = true;

        midBadge.visible = mid !== null;
        if (mid !== null) {
          targetMidPos.set(slotX(mid), DECK_Y + 2.25, 0);
          if (!animate || intro) midBadge.position.copy(targetMidPos);
        }
      } else {
        comboBadge.visible = false;
        const loWasHidden = !loBadge.visible;
        const midWasHidden = !midBadge.visible;
        const hiWasHidden = !hiBadge.visible;

        loBadge.visible = low !== null;
        if (low !== null) {
          targetLoPos.set(slotX(low), DECK_Y + 1.5, -0.22);
          if (loWasHidden || !animate || intro) loBadge.position.copy(targetLoPos);
        }

        midBadge.visible = mid !== null;
        if (mid !== null) {
          targetMidPos.set(slotX(mid), DECK_Y + 2.05, 0);
          if (midWasHidden || !animate || intro) midBadge.position.copy(targetMidPos);
        }

        hiBadge.visible = high !== null;
        if (high !== null) {
          targetHiPos.set(slotX(high), DECK_Y + 1.5, 0.22);
          if (hiWasHidden || !animate || intro) hiBadge.position.copy(targetHiPos);
        }
      }

      // Target box (34) mirrors 2D: rests on TARGET pad, compares at mid, stays at over (4 on Step 3, 6 on Step 5), joins found at 5
      const compareIdx = found !== null ? found : mid !== null ? mid : over !== null ? over : null;
      if (compareIdx !== null) {
        const tz = found !== null ? 1.25 : 1.45;
        const ty = found !== null ? DECK_Y + (claimed ? 0.42 : 0.34) : DECK_Y + 0.34;
        targetBlockGoal.set(slotX(compareIdx), ty, tz);
        targetBadgeGoal.set(slotX(compareIdx), ty + 1.45, tz);
        const pal = found !== null ? PALETTES.found : PALETTES.held;
        targetBlock.bodyMat.color.copy(pal.body);
        targetBlock.capMat.color.copy(pal.cap);
        targetBlock.collarMat.color.copy(pal.collar);
      } else {
        targetBlockGoal.set(0, DECK_Y, TARGET_Z);
        targetBadgeGoal.set(0, DECK_Y + 1.45, TARGET_Z);
        targetBlock.bodyMat.color.copy(PALETTES.held.body);
        targetBlock.capMat.color.copy(PALETTES.held.cap);
        targetBlock.collarMat.color.copy(PALETTES.held.collar);
      }
      if (!animate || intro) {
        targetBlock.grp.position.copy(targetBlockGoal);
        targetBadge.position.copy(targetBadgeGoal);
      }

      // Preserve comparison context without depending on playback history
      const contextSay = say || (over === 4 ? '28 < 34 · low → 5' : over === 6 ? '42 > 34 · 1 left' : '');
      const sayIdx = say && mid !== null ? mid : say && found !== null ? found : singleCandidate ? low : over;
      setSayCallout(contextSay, sayIdx);

      const rangeText =
        found !== null && low === null
          ? `O(log n) · found ${values[found]} at [${found}]`
          : low !== null
            ? `[${low}..${high}]${contextSay ? ` · ${contextSay}` : ''}`
            : 'sorted';

      studio.setReadout(
        `<span>target = <strong style="color:#6D28D9;">${target}</strong></span>`,
        `<span>${rangeText}</span>`
      );
      studio.requestRender();
    },
    destroy() {
      if (saySprite) {
        scene.remove(saySprite);
        saySprite.material.dispose();
        saySprite = null;
      }
      if (sayTexture) {
        sayTexture.dispose();
        sayTexture = null;
      }
      studio.dispose();
    },
  };
}
