import * as THREE from 'three';

export const TRACK_CONFIG = {
  count: 7,
  pitch: 1.6,
  platformWidth: 12.6,
  platformDepth: 3.9,
  indexPlateWidth: 11.4,
  railZ: 0.96,
  railSpan: 11.82,
  deckTopY: 0.6,
  railTopY: 0.72,
  blockWidth: 1.24,
  blockDepth: 1.24,
  bayPadHeight: 0.055,
  enclosureInnerW: 4.62,
  enclosureInnerD: 1.64,
  wallThickness: 0.085,
  enclosureInnerTopY: 2.68,
};

export function getSlotX(index) {
  const half = (TRACK_CONFIG.count - 1) / 2;
  return (index - half) * TRACK_CONFIG.pitch;
}

export function getWindowCenterX(startIndex) {
  return getSlotX(startIndex + 1);
}

export function getBlockBodyHeight(value) {
  return 0.56 + value * 0.145;
}

export const ROLE_PALETTES = {
  neutral: {
    body: new THREE.Color('#E5E9F0'),
    topCap: new THREE.Color('#CFD6E0'),
    collar: new THREE.Color('#97A3B2'),
    indicator: new THREE.Color('#B0BAC7'),
    slotMarker: new THREE.Color('#CBD5E1'),
    slotMarkerOpacity: 0.0,
    frontUseLightText: false,
    topUseLightText: false,
    metalness: 0.08,
    roughness: 0.48,
  },
  retained: {
    body: new THREE.Color('#DCD2F2'),
    topCap: new THREE.Color('#7C60B5'),
    collar: new THREE.Color('#5E4496'),
    indicator: new THREE.Color('#6E4FB0'),
    slotMarker: new THREE.Color('#7C60B5'),
    slotMarkerOpacity: 0.34,
    frontUseLightText: false,
    topUseLightText: true,
    metalness: 0.14,
    roughness: 0.38,
  },
  outgoing: {
    body: new THREE.Color('#DC821D'),
    topCap: new THREE.Color('#B9650B'),
    collar: new THREE.Color('#8A4A07'),
    indicator: new THREE.Color('#F59E0B'),
    slotMarker: new THREE.Color('#D97706'),
    slotMarkerOpacity: 0.52,
    frontUseLightText: true,
    topUseLightText: true,
    metalness: 0.22,
    roughness: 0.34,
  },
  incoming: {
    body: new THREE.Color('#138A84'),
    topCap: new THREE.Color('#0D6B67'),
    collar: new THREE.Color('#094D4A'),
    indicator: new THREE.Color('#14B8A6'),
    slotMarker: new THREE.Color('#0F766E'),
    slotMarkerOpacity: 0.52,
    frontUseLightText: true,
    topUseLightText: true,
    metalness: 0.22,
    roughness: 0.34,
  },
};

function createChamferedRectGeometry(width, height, depth, chamfer, bevelThickness) {
  const hw = width / 2 - chamfer;
  const hd = depth / 2 - chamfer;

  const shape = new THREE.Shape();
  shape.moveTo(-hw, -hd - chamfer);
  shape.lineTo(hw, -hd - chamfer);
  shape.lineTo(hw + chamfer, -hd);
  shape.lineTo(hw + chamfer, hd);
  shape.lineTo(hw, hd + chamfer);
  shape.lineTo(-hw, hd + chamfer);
  shape.lineTo(-hw - chamfer, hd);
  shape.lineTo(-hw - chamfer, -hd);
  shape.closePath();

  const innerH = Math.max(0.01, height - bevelThickness * 2);
  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: innerH,
    bevelEnabled: true,
    bevelThickness,
    bevelSize: bevelThickness * 0.85,
    bevelSegments: 2,
    curveSegments: 1,
  });

  geom.rotateX(-Math.PI / 2);
  geom.translate(0, bevelThickness, 0);
  geom.computeVertexNormals();
  return geom;
}

export function buildSlidingWindowScene(values, textures, isSoftwareGl) {
  const root = new THREE.Group();
  const disposables = [];
  const track = (item) => {
    disposables.push(item);
    return item;
  };

  const {
    pitch,
    platformWidth,
    platformDepth,
    indexPlateWidth,
    railZ,
    railSpan,
    deckTopY,
    railTopY,
    blockWidth,
    blockDepth,
    bayPadHeight,
    enclosureInnerW,
    enclosureInnerD,
    wallThickness,
    enclosureInnerTopY,
  } = TRACK_CONFIG;

  const darkAnodizedMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x262d38,
      metalness: 0.72,
      roughness: 0.34,
      roughnessMap: textures.brushedMetalRoughness,
      bumpMap: textures.brushedMetalBump,
      bumpScale: 0.008,
    })
  );

  const midAnodizedMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x454f5e,
      metalness: 0.62,
      roughness: 0.38,
      roughnessMap: textures.brushedMetalRoughness,
    })
  );

  const satinChromeMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xe6ebf0,
      metalness: 0.92,
      roughness: 0.17,
      anisotropy: isSoftwareGl ? 0 : 0.75,
      roughnessMap: textures.brushedMetalRoughness,
    })
  );

  const deckMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.deckAlbedo,
      roughnessMap: textures.deckRoughness,
      metalness: 0.18,
      roughness: 0.76,
    })
  );

  const rubberFootMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1a1f27,
      metalness: 0.02,
      roughness: 0.92,
    })
  );

  // 1. Studio Ground Plane & Grounding Shadow
  const floorGeo = track(new THREE.PlaneGeometry(120, 120));
  const floorMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xe6eaf0,
      roughness: 0.94,
      metalness: 0.0,
    })
  );
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.y = -0.002;
  floorMesh.receiveShadow = true;
  root.add(floorMesh);

  const contactGeo = track(new THREE.PlaneGeometry(platformWidth + 4.2, platformDepth + 3.8));
  const contactMat = track(
    new THREE.MeshBasicMaterial({
      map: textures.contactShadowTexture,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const contactPlane = new THREE.Mesh(contactGeo, contactMat);
  contactPlane.rotation.x = -Math.PI / 2;
  contactPlane.position.y = 0.002;
  root.add(contactPlane);

  // 2. Precision Engineered Track Platform
  const platformGroup = new THREE.Group();
  root.add(platformGroup);

  const footGeo = track(new THREE.CylinderGeometry(0.32, 0.36, 0.06, 20));
  const footPositions = [
    [-platformWidth / 2 + 0.85, -platformDepth / 2 + 0.55],
    [platformWidth / 2 - 0.85, -platformDepth / 2 + 0.55],
    [-platformWidth / 2 + 0.85, platformDepth / 2 - 0.55],
    [platformWidth / 2 - 0.85, platformDepth / 2 - 0.55],
  ];
  footPositions.forEach(([fx, fz]) => {
    const foot = new THREE.Mesh(footGeo, rubberFootMat);
    foot.position.set(fx, 0.03, fz);
    foot.castShadow = true;
    foot.receiveShadow = true;
    platformGroup.add(foot);
  });

  const plinthGeo = track(
    createChamferedRectGeometry(platformWidth, 0.36, platformDepth, 0.14, 0.025)
  );
  const plinthMesh = new THREE.Mesh(plinthGeo, darkAnodizedMat);
  plinthMesh.position.y = 0.06;
  plinthMesh.castShadow = true;
  plinthMesh.receiveShadow = true;
  platformGroup.add(plinthMesh);

  const trimBandGeo = track(
    new THREE.BoxGeometry(platformWidth - 0.08, 0.022, platformDepth - 0.08)
  );
  const trimBandMesh = new THREE.Mesh(trimBandGeo, satinChromeMat);
  trimBandMesh.position.y = 0.425;
  platformGroup.add(trimBandMesh);

  const deckGeo = track(
    createChamferedRectGeometry(platformWidth - 0.16, 0.17, platformDepth - 0.16, 0.1, 0.018)
  );
  const deckMesh = new THREE.Mesh(deckGeo, deckMat);
  deckMesh.position.y = 0.43;
  deckMesh.castShadow = true;
  deckMesh.receiveShadow = true;
  platformGroup.add(deckMesh);

  const channelGeo = track(new THREE.BoxGeometry(indexPlateWidth + 0.14, 0.014, 1.72));
  const channelMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xc2cbd6,
      metalness: 0.25,
      roughness: 0.56,
    })
  );
  const channelMesh = new THREE.Mesh(channelGeo, channelMat);
  channelMesh.position.set(0, deckTopY + 0.002, 0);
  channelMesh.receiveShadow = true;
  platformGroup.add(channelMesh);

  const dividerGeo = track(new THREE.BoxGeometry(0.018, 0.012, 1.66));
  const dividerMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x8b98a8,
      metalness: 0.35,
      roughness: 0.5,
    })
  );
  for (let i = 0; i < values.length - 1; i++) {
    const divX = (getSlotX(i) + getSlotX(i + 1)) / 2;
    const div = new THREE.Mesh(dividerGeo, dividerMat);
    div.position.set(divX, deckTopY + 0.008, 0);
    platformGroup.add(div);
  }

  const indexPlateGeo = track(new THREE.BoxGeometry(indexPlateWidth, 0.016, 0.58));
  const indexPlateMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.indexPlateTexture,
      roughness: 0.42,
      metalness: 0.22,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const indexPlateMesh = new THREE.Mesh(indexPlateGeo, [
    midAnodizedMat,
    midAnodizedMat,
    indexPlateMat,
    midAnodizedMat,
    midAnodizedMat,
    midAnodizedMat,
  ]);
  indexPlateMesh.position.set(0, deckTopY + 0.008, 1.44);
  indexPlateMesh.receiveShadow = true;
  platformGroup.add(indexPlateMesh);

  const frontVerticalIndexGeo = track(new THREE.PlaneGeometry(indexPlateWidth, 0.24));
  const frontVerticalIndexMat = track(
    new THREE.MeshBasicMaterial({
      map: textures.indexPlateTexture,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const frontVerticalIndex = new THREE.Mesh(frontVerticalIndexGeo, frontVerticalIndexMat);
  frontVerticalIndex.position.set(0, 0.255, platformDepth / 2 + 0.026);
  platformGroup.add(frontVerticalIndex);

  const rearScaleGeo = track(new THREE.BoxGeometry(indexPlateWidth, 0.016, 0.36));
  const rearScaleMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.rearScaleTexture,
      roughness: 0.48,
      metalness: 0.32,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const rearScaleMesh = new THREE.Mesh(rearScaleGeo, [
    darkAnodizedMat,
    darkAnodizedMat,
    rearScaleMat,
    darkAnodizedMat,
    darkAnodizedMat,
    darkAnodizedMat,
  ]);
  rearScaleMesh.position.set(0, deckTopY + 0.008, -1.48);
  rearScaleMesh.receiveShadow = true;
  platformGroup.add(rearScaleMesh);

  const railGeo = track(new THREE.BoxGeometry(railSpan, 0.1, 0.14));
  const railCapGeo = track(new THREE.BoxGeometry(railSpan, 0.024, 0.18));
  const railMountGeo = track(new THREE.BoxGeometry(railSpan + 0.36, 0.04, 0.24));
  const endStopGeo = track(createChamferedRectGeometry(0.32, 0.22, 0.32, 0.03, 0.012));

  const screwGeo = track(new THREE.CylinderGeometry(0.036, 0.036, 0.028, 6));
  const screwCoords = [];

  for (const rz of [-railZ, railZ]) {
    const railBase = new THREE.Mesh(railMountGeo, midAnodizedMat);
    railBase.position.set(0, deckTopY + 0.02, rz);
    railBase.castShadow = true;
    railBase.receiveShadow = true;
    platformGroup.add(railBase);

    const railBody = new THREE.Mesh(railGeo, satinChromeMat);
    railBody.position.set(0, deckTopY + 0.07, rz);
    railBody.castShadow = true;
    railBody.receiveShadow = true;
    platformGroup.add(railBody);

    const railCrown = new THREE.Mesh(railCapGeo, satinChromeMat);
    railCrown.position.set(0, railTopY - 0.012, rz);
    railCrown.castShadow = true;
    platformGroup.add(railCrown);

    for (const ex of [-railSpan / 2 - 0.04, railSpan / 2 + 0.04]) {
      const stop = new THREE.Mesh(endStopGeo, darkAnodizedMat);
      stop.position.set(ex, deckTopY, rz);
      stop.castShadow = true;
      stop.receiveShadow = true;
      platformGroup.add(stop);
      screwCoords.push([ex, deckTopY + 0.228, rz]);
    }

    for (let i = 0; i < values.length; i++) {
      screwCoords.push([getSlotX(i), deckTopY + 0.024, rz > 0 ? 1.78 : -1.78]);
    }
  }

  const screwsMesh = new THREE.InstancedMesh(screwGeo, satinChromeMat, screwCoords.length);
  const dummy = new THREE.Object3D();
  screwCoords.forEach(([sx, sy, sz], i) => {
    dummy.position.set(sx, sy, sz);
    dummy.rotation.set(0, i * 0.4, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    screwsMesh.setMatrixAt(i, dummy.matrix);
  });
  screwsMesh.instanceMatrix.needsUpdate = true;
  screwsMesh.computeBoundingSphere();
  platformGroup.add(screwsMesh);

  const frontAccentBarGeo = track(new THREE.BoxGeometry(indexPlateWidth, 0.028, 0.02));
  const frontAccentBarMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x6d4ea8,
      metalness: 0.35,
      roughness: 0.38,
    })
  );
  const frontAccentBar = new THREE.Mesh(frontAccentBarGeo, frontAccentBarMat);
  frontAccentBar.position.set(0, 0.425, platformDepth / 2 + 0.024);
  platformGroup.add(frontAccentBar);

  // 3. Fixed Array Value Blocks
  const blocks = [];
  const raycastTargets = [];
  const collarGeo = track(
    createChamferedRectGeometry(blockWidth + 0.14, bayPadHeight, blockDepth + 0.14, 0.04, 0.008)
  );
  const slotMarkerGeo = track(new THREE.PlaneGeometry(blockWidth + 0.16, 0.095));
  const indicatorGeo = track(new THREE.BoxGeometry(0.76, 0.055, 0.024));

  values.forEach((value, index) => {
    const group = new THREE.Group();
    const xPos = getSlotX(index);
    group.position.set(xPos, deckTopY, 0);
    root.add(group);

    const neutral = ROLE_PALETTES.neutral;
    const bodyMaterial = track(
      new THREE.MeshPhysicalMaterial({
        color: neutral.body.clone(),
        map: textures.ceramicAlbedo,
        roughnessMap: textures.ceramicRoughness,
        metalness: neutral.metalness,
        roughness: neutral.roughness,
        clearcoat: 0.18,
        clearcoatRoughness: 0.35,
      })
    );

    const topCapMaterial = track(
      new THREE.MeshStandardMaterial({
        color: neutral.topCap.clone(),
        metalness: 0.24,
        roughness: 0.36,
      })
    );

    const collarMaterial = track(
      new THREE.MeshStandardMaterial({
        color: neutral.collar.clone(),
        metalness: 0.55,
        roughness: 0.36,
      })
    );

    const indicatorMaterial = track(
      new THREE.MeshStandardMaterial({
        color: neutral.indicator.clone(),
        metalness: 0.18,
        roughness: 0.3,
      })
    );

    const slotMarkerMaterial = track(
      new THREE.MeshBasicMaterial({
        color: neutral.slotMarker.clone(),
        transparent: true,
        opacity: 0.0,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );

    const collarMesh = new THREE.Mesh(collarGeo, collarMaterial);
    collarMesh.position.y = 0;
    collarMesh.castShadow = true;
    collarMesh.receiveShadow = true;
    group.add(collarMesh);

    const slotMarker = new THREE.Mesh(slotMarkerGeo, slotMarkerMaterial);
    slotMarker.rotation.x = -Math.PI / 2;
    slotMarker.position.set(0, 0.018, 1.125);
    group.add(slotMarker);

    const bodyH = getBlockBodyHeight(value);
    const bodyGeo = track(
      createChamferedRectGeometry(blockWidth, bodyH, blockDepth, 0.04, 0.022)
    );
    const bodyMesh = new THREE.Mesh(bodyGeo, bodyMaterial);
    bodyMesh.position.y = bayPadHeight;
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    group.add(bodyMesh);

    const capH = 0.048;
    const capGeo = track(
      createChamferedRectGeometry(blockWidth - 0.12, capH, blockDepth - 0.12, 0.032, 0.01)
    );
    const capMesh = new THREE.Mesh(capGeo, topCapMaterial);
    capMesh.position.y = bayPadHeight + bodyH - 0.008;
    capMesh.castShadow = true;
    capMesh.receiveShadow = true;
    group.add(capMesh);

    const indicatorMesh = new THREE.Mesh(indicatorGeo, indicatorMaterial);
    indicatorMesh.position.set(0, bayPadHeight + 0.085, blockDepth / 2 + 0.012);
    group.add(indicatorMesh);

    const frontDecalSize = Math.min(0.84, bodyH * 0.72);
    const frontDecalGeo = track(new THREE.PlaneGeometry(frontDecalSize, frontDecalSize));
    const frontDecalMaterial = track(
      new THREE.MeshBasicMaterial({
        map: textures.blockNumeralDark[index],
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    const frontDecal = new THREE.Mesh(frontDecalGeo, frontDecalMaterial);
    frontDecal.position.set(0, bayPadHeight + bodyH * 0.56, blockDepth / 2 + 0.025);
    frontDecal.renderOrder = 3;
    group.add(frontDecal);

    const topDecalGeo = track(new THREE.PlaneGeometry(0.9, 0.9));
    const topDecalMaterial = track(
      new THREE.MeshBasicMaterial({
        map: textures.topNumeralDark[index],
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    const topDecal = new THREE.Mesh(topDecalGeo, topDecalMaterial);
    topDecal.rotation.x = -Math.PI / 2;
    topDecal.position.set(0, bayPadHeight + bodyH + capH - 0.001, 0);
    topDecal.renderOrder = 3;
    group.add(topDecal);

    const proxyGeo = track(new THREE.BoxGeometry(pitch * 0.96, bodyH + 0.4, blockDepth + 0.3));
    const proxyMat = track(new THREE.MeshBasicMaterial({ visible: false }));
    const proxyMesh = new THREE.Mesh(proxyGeo, proxyMat);
    proxyMesh.position.y = (bodyH + 0.4) / 2;
    proxyMesh.userData.blockIndex = index;
    group.add(proxyMesh);
    raycastTargets.push(proxyMesh);

    blocks.push({
      index,
      value,
      group,
      bodyMaterial,
      topCapMaterial,
      collarMaterial,
      indicatorMaterial,
      slotMarkerMaterial,
      frontDecalMaterial,
      topDecalMaterial,
      proxyMesh,
      targetRole: 'neutral',
      currentGlowOffset: 0,
    });
  });

  // 4. Translucent Purple Acrylic Scanning Enclosure
  const enclosureGroup = new THREE.Group();
  enclosureGroup.position.set(getWindowCenterX(0), 0, 0);
  root.add(enclosureGroup);

  const outerW = enclosureInnerW + wallThickness * 2;
  const outerD = enclosureInnerD + wallThickness * 2;
  const wallBottomY = railTopY + 0.02;
  const wallHeight = enclosureInnerTopY - wallBottomY;
  const wallCenterY = wallBottomY + wallHeight / 2;
  const topSlabCenterY = enclosureInnerTopY + wallThickness / 2;

  const acrylicPanelMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x7a57c2,
      metalness: 0.02,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      reflectivity: 0.92,
      envMapIntensity: 1.45,
      transparent: true,
      opacity: isSoftwareGl ? 0.25 : 0.22,
      depthWrite: false,
      side: THREE.FrontSide,
    })
  );

  const acrylicTopMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x7250b8,
      metalness: 0.04,
      roughness: 0.07,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      reflectivity: 0.95,
      envMapIntensity: 1.55,
      transparent: true,
      opacity: isSoftwareGl ? 0.3 : 0.27,
      depthWrite: false,
      side: THREE.FrontSide,
    })
  );

  const acrylicEdgeStripMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x623fa8,
      metalness: 0.06,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      transparent: true,
      opacity: 0.68,
      depthWrite: false,
    })
  );

  const edgeLineMat = track(
    new THREE.LineBasicMaterial({
      color: 0x5c38a3,
      transparent: true,
      opacity: 0.72,
    })
  );

  const addAcrylicSlab = (w, h, d, x, y, z, mat, renderOrder) => {
    const geo = track(new THREE.BoxGeometry(w, h, d));
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.renderOrder = renderOrder;
    enclosureGroup.add(mesh);

    const edges = track(new THREE.EdgesGeometry(geo));
    const line = new THREE.LineSegments(edges, edgeLineMat);
    line.position.set(x, y, z);
    line.renderOrder = renderOrder + 1;
    enclosureGroup.add(line);
  };

  addAcrylicSlab(
    enclosureInnerW,
    wallHeight,
    wallThickness,
    0,
    wallCenterY,
    -(enclosureInnerD + wallThickness) / 2,
    acrylicPanelMat,
    6
  );
  addAcrylicSlab(
    wallThickness,
    wallHeight,
    outerD,
    -(enclosureInnerW + wallThickness) / 2,
    wallCenterY,
    0,
    acrylicPanelMat,
    8
  );
  addAcrylicSlab(
    wallThickness,
    wallHeight,
    outerD,
    (enclosureInnerW + wallThickness) / 2,
    wallCenterY,
    0,
    acrylicPanelMat,
    8
  );
  addAcrylicSlab(
    enclosureInnerW,
    wallHeight,
    wallThickness,
    0,
    wallCenterY,
    (enclosureInnerD + wallThickness) / 2,
    acrylicPanelMat,
    10
  );
  addAcrylicSlab(
    outerW,
    wallThickness,
    outerD,
    0,
    topSlabCenterY,
    0,
    acrylicTopMat,
    12
  );

  const seamT = 0.036;
  const hBeamXGeo = track(new THREE.BoxGeometry(outerW + 0.01, seamT, seamT));
  const hBeamZGeo = track(new THREE.BoxGeometry(seamT, seamT, outerD + 0.01));
  const vPostGeo = track(new THREE.BoxGeometry(seamT, wallHeight + wallThickness, seamT));

  const topY = enclosureInnerTopY + wallThickness;
  const botY = wallBottomY + 0.018;
  const hx = outerW / 2;
  const hz = outerD / 2;

  for (const sy of [topY, botY]) {
    for (const sz of [-hz, hz]) {
      const beam = new THREE.Mesh(hBeamXGeo, acrylicEdgeStripMat);
      beam.position.set(0, sy, sz);
      beam.renderOrder = 14;
      enclosureGroup.add(beam);
    }
    for (const sx of [-hx, hx]) {
      const beam = new THREE.Mesh(hBeamZGeo, acrylicEdgeStripMat);
      beam.position.set(sx, sy, 0);
      beam.renderOrder = 14;
      enclosureGroup.add(beam);
    }
  }

  for (const sx of [-hx, hx]) {
    for (const sz of [-hz, hz]) {
      const post = new THREE.Mesh(vPostGeo, acrylicEdgeStripMat);
      post.position.set(sx, (topY + botY) / 2, sz);
      post.renderOrder = 14;
      enclosureGroup.add(post);
    }
  }

  const cleatGeo = track(new THREE.BoxGeometry(0.18, 0.095, 0.18));
  for (const sx of [-hx + 0.06, hx - 0.06]) {
    for (const sz of [-hz + 0.06, hz - 0.06]) {
      const cleat = new THREE.Mesh(cleatGeo, satinChromeMat);
      cleat.position.set(sx, topY - 0.02, sz);
      cleat.castShadow = true;
      cleat.renderOrder = 16;
      enclosureGroup.add(cleat);
    }
  }

  const carriageBeamGeo = track(
    createChamferedRectGeometry(outerW + 0.12, 0.15, 0.28, 0.03, 0.01)
  );
  const carriageClampGeo = track(new THREE.BoxGeometry(0.46, 0.21, 0.34));
  const carriageAccentGeo = track(new THREE.BoxGeometry(outerW - 0.3, 0.036, 0.024));
  const carriageAccentMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x6f4cb5,
      metalness: 0.35,
      roughness: 0.28,
    })
  );

  const carriageScrewPositions = [];
  for (const rz of [-railZ, railZ]) {
    const beam = new THREE.Mesh(carriageBeamGeo, darkAnodizedMat);
    beam.position.set(0, deckTopY + 0.035, rz);
    beam.castShadow = true;
    beam.receiveShadow = true;
    enclosureGroup.add(beam);

    for (const cx of [-outerW / 2 + 0.32, outerW / 2 - 0.32]) {
      const clamp = new THREE.Mesh(carriageClampGeo, midAnodizedMat);
      clamp.position.set(cx, deckTopY + 0.11, rz);
      clamp.castShadow = true;
      enclosureGroup.add(clamp);
      carriageScrewPositions.push([cx, deckTopY + 0.228, rz]);
    }

    const outwardZ = rz > 0 ? rz + 0.142 : rz - 0.142;
    const accent = new THREE.Mesh(carriageAccentGeo, carriageAccentMat);
    accent.position.set(0, deckTopY + 0.11, outwardZ);
    enclosureGroup.add(accent);
  }

  const frontLipGeo = track(new THREE.BoxGeometry(outerW + 0.02, 0.042, 0.042));
  const frontLip = new THREE.Mesh(frontLipGeo, carriageAccentMat);
  frontLip.position.set(0, topY + 0.014, hz + 0.008);
  frontLip.renderOrder = 16;
  enclosureGroup.add(frontLip);

  const carriageScrews = new THREE.InstancedMesh(
    screwGeo,
    satinChromeMat,
    carriageScrewPositions.length
  );
  carriageScrewPositions.forEach(([sx, sy, sz], i) => {
    dummy.position.set(sx, sy, sz);
    dummy.rotation.set(0, 0.2, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    carriageScrews.setMatrixAt(i, dummy.matrix);
  });
  carriageScrews.instanceMatrix.needsUpdate = true;
  carriageScrews.computeBoundingSphere();
  enclosureGroup.add(carriageScrews);

  const tickStripGeo = track(new THREE.BoxGeometry(0.018, 0.56, 0.05));
  for (const sx of [-hx - 0.004, hx + 0.004]) {
    const strip = new THREE.Mesh(tickStripGeo, carriageAccentMat);
    strip.position.set(sx, wallBottomY + 0.34, 0);
    strip.renderOrder = 16;
    enclosureGroup.add(strip);
  }

  const footprintGeo = track(new THREE.PlaneGeometry(enclosureInnerW, enclosureInnerD));
  const footprintMat = track(
    new THREE.MeshBasicMaterial({
      color: 0x6f4cb5,
      transparent: true,
      opacity: 0.11,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const footprintMesh = new THREE.Mesh(footprintGeo, footprintMat);
  footprintMesh.rotation.x = -Math.PI / 2;
  footprintMesh.position.set(0, deckTopY + 0.015, 0);
  footprintMesh.renderOrder = 2;
  enclosureGroup.add(footprintMesh);

  const dispose = () => {
    disposables.forEach((d) => d.dispose());
  };

  return {
    root,
    enclosureGroup,
    blocks,
    raycastTargets,
    floorMesh,
    dispose,
  };
}
