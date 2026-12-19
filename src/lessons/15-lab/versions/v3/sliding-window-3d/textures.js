import * as THREE from 'three';

const MONO_STACK = '"IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, monospace';
const SANS_STACK = '"Plus Jakarta Sans", system-ui, -apple-system, sans-serif';

function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function createBrushedMetalMaps(maxAniso) {
  const size = 512;
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  const rand = seededRandom(1337);
  rCtx.fillStyle = 'rgb(112, 112, 112)';
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = 'rgb(128, 128, 128)';
  bCtx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y++) {
    const streak = Math.floor(82 + rand() * 58);
    rCtx.fillStyle = `rgba(${streak},${streak},${streak},0.55)`;
    rCtx.fillRect(0, y, size, 1);

    const bVal = Math.floor(110 + rand() * 36);
    bCtx.fillStyle = `rgba(${bVal},${bVal},${bVal},0.45)`;
    bCtx.fillRect(0, y, size, 1);
  }

  for (let i = 0; i < 650; i++) {
    const y = Math.floor(rand() * size);
    const x = Math.floor(rand() * size);
    const len = 40 + rand() * 190;
    const tone = Math.floor(65 + rand() * 90);
    rCtx.fillStyle = `rgba(${tone},${tone},${tone},0.22)`;
    rCtx.fillRect(x, y, len, 1);
    bCtx.fillStyle = `rgba(${tone},${tone},${tone},0.18)`;
    bCtx.fillRect(x, y, len, 1);
  }

  const roughness = new THREE.CanvasTexture(roughCanvas);
  roughness.wrapS = THREE.RepeatWrapping;
  roughness.wrapT = THREE.RepeatWrapping;
  roughness.repeat.set(3, 1);
  roughness.anisotropy = maxAniso;

  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(3, 1);
  bump.anisotropy = maxAniso;

  return { roughness, bump };
}

function createCeramicMaps(maxAniso) {
  const size = 256;
  const aCanvas = document.createElement('canvas');
  aCanvas.width = size;
  aCanvas.height = size;
  const aCtx = aCanvas.getContext('2d');

  const rCanvas = document.createElement('canvas');
  rCanvas.width = size;
  rCanvas.height = size;
  const rCtx = rCanvas.getContext('2d');

  const rand = seededRandom(4242);
  aCtx.fillStyle = '#FFFFFF';
  aCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = 'rgb(142, 142, 142)';
  rCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 4200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const v = Math.floor(236 + rand() * 19);
    aCtx.fillStyle = `rgba(${v},${v},${v},0.48)`;
    aCtx.fillRect(x, y, 2, 2);

    const rv = Math.floor(118 + rand() * 54);
    rCtx.fillStyle = `rgba(${rv},${rv},${rv},0.38)`;
    rCtx.fillRect(x, y, 2, 2);
  }

  const albedo = new THREE.CanvasTexture(aCanvas);
  albedo.colorSpace = THREE.SRGBColorSpace;
  albedo.wrapS = THREE.RepeatWrapping;
  albedo.wrapT = THREE.RepeatWrapping;
  albedo.anisotropy = maxAniso;

  const roughness = new THREE.CanvasTexture(rCanvas);
  roughness.wrapS = THREE.RepeatWrapping;
  roughness.wrapT = THREE.RepeatWrapping;
  roughness.anisotropy = maxAniso;

  return { albedo, roughness };
}

function createDeckMaps(maxAniso) {
  const width = 1024;
  const height = 256;
  const aCanvas = document.createElement('canvas');
  aCanvas.width = width;
  aCanvas.height = height;
  const aCtx = aCanvas.getContext('2d');

  const rCanvas = document.createElement('canvas');
  rCanvas.width = width;
  rCanvas.height = height;
  const rCtx = rCanvas.getContext('2d');

  const rand = seededRandom(8080);

  aCtx.fillStyle = '#D9DFE6';
  aCtx.fillRect(0, 0, width, height);
  rCtx.fillStyle = 'rgb(122, 122, 122)';
  rCtx.fillRect(0, 0, width, height);

  for (let i = 0; i < 6500; i++) {
    const x = rand() * width;
    const y = rand() * height;
    const v = Math.floor(206 + rand() * 26);
    aCtx.fillStyle = `rgba(${v},${v + 2},${v + 5},0.28)`;
    aCtx.fillRect(x, y, 2, 1);

    const rv = Math.floor(108 + rand() * 38);
    rCtx.fillStyle = `rgba(${rv},${rv},${rv},0.25)`;
    rCtx.fillRect(x, y, 2, 1);
  }

  for (let y = 0; y < height; y += 2) {
    const alpha = 0.02 + rand() * 0.03;
    aCtx.fillStyle = rand() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(30,41,59,${alpha})`;
    aCtx.fillRect(0, y, width, 1);
  }

  const albedo = new THREE.CanvasTexture(aCanvas);
  albedo.colorSpace = THREE.SRGBColorSpace;
  albedo.anisotropy = maxAniso;

  const roughness = new THREE.CanvasTexture(rCanvas);
  roughness.anisotropy = maxAniso;

  return { albedo, roughness };
}

function drawIndexPlate(canvas, count, pitch, plateWidth) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#E3E8EE');
  grad.addColorStop(0.5, '#D7DEE6');
  grad.addColorStop(1, '#CCD4DF');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
  ctx.fillRect(0, 0, w, 4);
  ctx.fillStyle = 'rgba(30, 41, 59, 0.25)';
  ctx.fillRect(0, h - 4, w, 4);

  const pxPerUnit = w / plateWidth;
  const totalSpan = (count - 1) * pitch;
  const firstSlotX = -totalSpan / 2;

  for (let i = 0; i < count; i++) {
    const worldX = firstSlotX + i * pitch;
    const cx = (worldX + plateWidth / 2) * pxPerUnit;

    if (i < count - 1) {
      const divX = (worldX + pitch / 2 + plateWidth / 2) * pxPerUnit;
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(51, 65, 85, 0.28)';
      ctx.lineWidth = 2.5;
      ctx.moveTo(divX, 26);
      ctx.lineTo(divX, h - 26);
      ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(51, 65, 85, 0.5)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx, 12);
    ctx.lineTo(cx, 28);
    ctx.moveTo(cx, h - 28);
    ctx.lineTo(cx, h - 12);
    ctx.stroke();

    const quarter = pitch * 0.25 * pxPerUnit;
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.22)';
    ctx.lineWidth = 1.5;
    for (const q of [-quarter, quarter]) {
      ctx.beginPath();
      ctx.moveTo(cx + q, 14);
      ctx.lineTo(cx + q, 24);
      ctx.stroke();
    }

    ctx.fillStyle = '#1E293B';
    ctx.font = `600 88px ${MONO_STACK}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(i), cx, h * 0.54);

    if (i === 0) {
      ctx.fillStyle = 'rgba(51, 65, 85, 0.58)';
      ctx.font = `500 28px ${SANS_STACK}`;
      ctx.textAlign = 'left';
      ctx.fillText('INDEX', 28, h * 0.54);
    }
  }
}

function drawRearScale(canvas, count, pitch, plateWidth) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;

  ctx.fillStyle = '#2A313D';
  ctx.fillRect(0, 0, w, h);

  const pxPerUnit = w / plateWidth;
  const totalSpan = (count - 1) * pitch;
  const firstSlotX = -totalSpan / 2;

  for (let i = 0; i <= count * 4; i++) {
    const worldX = firstSlotX - pitch / 2 + i * (pitch / 4);
    const px = (worldX + plateWidth / 2) * pxPerUnit;
    const isMajor = i % 4 === 0;
    const isMid = i % 4 === 2;
    ctx.strokeStyle = isMajor
      ? 'rgba(226, 232, 240, 0.55)'
      : isMid
        ? 'rgba(203, 213, 225, 0.35)'
        : 'rgba(148, 163, 184, 0.22)';
    ctx.lineWidth = isMajor ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.moveTo(px, h);
    ctx.lineTo(px, isMajor ? h * 0.25 : isMid ? h * 0.48 : h * 0.65);
    ctx.stroke();
  }

  for (let i = 0; i < count; i++) {
    const worldX = firstSlotX + i * pitch;
    const cx = (worldX + plateWidth / 2) * pxPerUnit;
    ctx.fillStyle = 'rgba(226, 232, 240, 0.72)';
    ctx.font = `500 34px ${MONO_STACK}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(i), cx, h * 0.34);
  }
}

function drawNumeralDecal(canvas, value, color, withBorderTick) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  if (withBorderTick) {
    ctx.strokeStyle = color === '#FFFFFF' ? 'rgba(255,255,255,0.28)' : 'rgba(15,23,42,0.16)';
    ctx.lineWidth = 4;
    const inset = 22;
    const tick = 20;
    ctx.beginPath();
    ctx.moveTo(inset, inset + tick);
    ctx.lineTo(inset, inset);
    ctx.lineTo(inset + tick, inset);
    ctx.moveTo(w - inset - tick, inset);
    ctx.lineTo(w - inset, inset);
    ctx.lineTo(w - inset, inset + tick);
    ctx.moveTo(inset, h - inset - tick);
    ctx.lineTo(inset, h - inset);
    ctx.lineTo(inset + tick, h - inset);
    ctx.moveTo(w - inset - tick, h - inset);
    ctx.lineTo(w - inset, h - inset);
    ctx.lineTo(w - inset, h - inset - tick);
    ctx.stroke();
  }

  ctx.fillStyle = color;
  ctx.font = `600 162px ${MONO_STACK}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(value), w / 2, h / 2 + 6);
}

function createContactShadowTexture() {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, w, h);

  const grad = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2);
  grad.addColorStop(0, 'rgba(15, 23, 42, 0.34)');
  grad.addColorStop(0.55, 'rgba(15, 23, 42, 0.16)');
  grad.addColorStop(0.82, 'rgba(15, 23, 42, 0.05)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0.0)');

  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.scale(1.0, 0.5);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, w / 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createProceduralTextures(values, pitch, plateWidth, maxAniso) {
  const metal = createBrushedMetalMaps(maxAniso);
  const ceramic = createCeramicMaps(maxAniso);
  const deck = createDeckMaps(maxAniso);

  const indexCanvas = document.createElement('canvas');
  indexCanvas.width = 2048;
  indexCanvas.height = 192;
  drawIndexPlate(indexCanvas, values.length, pitch, plateWidth);
  const indexPlateTexture = new THREE.CanvasTexture(indexCanvas);
  indexPlateTexture.colorSpace = THREE.SRGBColorSpace;
  indexPlateTexture.anisotropy = maxAniso;

  const rearCanvas = document.createElement('canvas');
  rearCanvas.width = 2048;
  rearCanvas.height = 128;
  drawRearScale(rearCanvas, values.length, pitch, plateWidth);
  const rearScaleTexture = new THREE.CanvasTexture(rearCanvas);
  rearScaleTexture.colorSpace = THREE.SRGBColorSpace;
  rearScaleTexture.anisotropy = maxAniso;

  const contactShadowTexture = createContactShadowTexture();

  const frontDarkCanvases = [];
  const frontLightCanvases = [];
  const topDarkCanvases = [];
  const topLightCanvases = [];

  const blockNumeralDark = [];
  const blockNumeralLight = [];
  const topNumeralDark = [];
  const topNumeralLight = [];

  values.forEach((v) => {
    const fd = document.createElement('canvas');
    fd.width = 256;
    fd.height = 256;
    drawNumeralDecal(fd, v, '#1A202C', false);
    const fdTex = new THREE.CanvasTexture(fd);
    fdTex.colorSpace = THREE.SRGBColorSpace;
    fdTex.anisotropy = maxAniso;
    frontDarkCanvases.push(fd);
    blockNumeralDark.push(fdTex);

    const fl = document.createElement('canvas');
    fl.width = 256;
    fl.height = 256;
    drawNumeralDecal(fl, v, '#FFFFFF', false);
    const flTex = new THREE.CanvasTexture(fl);
    flTex.colorSpace = THREE.SRGBColorSpace;
    flTex.anisotropy = maxAniso;
    frontLightCanvases.push(fl);
    blockNumeralLight.push(flTex);

    const td = document.createElement('canvas');
    td.width = 256;
    td.height = 256;
    drawNumeralDecal(td, v, '#1E2430', true);
    const tdTex = new THREE.CanvasTexture(td);
    tdTex.colorSpace = THREE.SRGBColorSpace;
    tdTex.anisotropy = maxAniso;
    topDarkCanvases.push(td);
    topNumeralDark.push(tdTex);

    const tl = document.createElement('canvas');
    tl.width = 256;
    tl.height = 256;
    drawNumeralDecal(tl, v, '#FFFFFF', true);
    const tlTex = new THREE.CanvasTexture(tl);
    tlTex.colorSpace = THREE.SRGBColorSpace;
    tlTex.anisotropy = maxAniso;
    topLightCanvases.push(tl);
    topNumeralLight.push(tlTex);
  });

  const redrawTextTextures = () => {
    drawIndexPlate(indexCanvas, values.length, pitch, plateWidth);
    indexPlateTexture.needsUpdate = true;

    drawRearScale(rearCanvas, values.length, pitch, plateWidth);
    rearScaleTexture.needsUpdate = true;

    values.forEach((v, idx) => {
      drawNumeralDecal(frontDarkCanvases[idx], v, '#1A202C', false);
      blockNumeralDark[idx].needsUpdate = true;

      drawNumeralDecal(frontLightCanvases[idx], v, '#FFFFFF', false);
      blockNumeralLight[idx].needsUpdate = true;

      drawNumeralDecal(topDarkCanvases[idx], v, '#1E2430', true);
      topNumeralDark[idx].needsUpdate = true;

      drawNumeralDecal(topLightCanvases[idx], v, '#FFFFFF', true);
      topNumeralLight[idx].needsUpdate = true;
    });
  };

  const dispose = () => {
    metal.roughness.dispose();
    metal.bump.dispose();
    ceramic.albedo.dispose();
    ceramic.roughness.dispose();
    deck.albedo.dispose();
    deck.roughness.dispose();
    indexPlateTexture.dispose();
    rearScaleTexture.dispose();
    contactShadowTexture.dispose();
    blockNumeralDark.forEach((t) => t.dispose());
    blockNumeralLight.forEach((t) => t.dispose());
    topNumeralDark.forEach((t) => t.dispose());
    topNumeralLight.forEach((t) => t.dispose());
  };

  return {
    brushedMetalRoughness: metal.roughness,
    brushedMetalBump: metal.bump,
    ceramicRoughness: ceramic.roughness,
    ceramicAlbedo: ceramic.albedo,
    deckAlbedo: deck.albedo,
    deckRoughness: deck.roughness,
    indexPlateTexture,
    rearScaleTexture,
    contactShadowTexture,
    blockNumeralDark,
    blockNumeralLight,
    topNumeralDark,
    topNumeralLight,
    redrawTextTextures,
    dispose,
  };
}
