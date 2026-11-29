// ============================================================================
// ALL FIVE OUTER ISLANDS, ROPE BRIDGES, SKY TRAIN & GIANT SKY LEVIATHAN
// ============================================================================

// Helper for shared floating island base mesh
function buildIslandBase(meta, seed, opts = {}) {
  const group = new THREE.Group();
  group.position.copy(meta.pos);
  const sculpted = sculptFloatingIsland(meta.radius, opts.depth ?? 10.2, seed, opts);

  const topMat = createGhibliMaterial({
    color: '#ffffff',
    map: TEXTURES.meadow,
    repeatX: 2.3,
    repeatY: 2.3,
    vertexColors: true,
    rimStrength: 0.3,
  });
  const topMesh = new THREE.Mesh(sculpted.topGeo, topMat);
  group.add(topMesh);

  const rockMat = createGhibliMaterial({
    color: opts.rockTint ?? '#d8cfc4',
    map: TEXTURES.stone,
    repeatX: 2.2,
    repeatY: 1.8,
    vertexColors: true,
    rimStrength: 0.25,
  });
  const rockMesh = new THREE.Mesh(sculpted.rockGeo, rockMat);
  group.add(rockMesh);

  // Hanging cliff roots/vines
  const rng = createRng(seed + 777);
  const vineMat = createGhibliMaterial({ color: '#588c48', windAmp: 0.08, rimStrength: 0.28 });
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2 + rng() * 0.4;
    const er = sculpted.getEdgeRadius(ang) * 0.92;
    const sx = Math.cos(ang) * er, sz = Math.sin(ang) * er;
    const len = 2.0 + rng() * 3.2;
    const rGeo = sculptTaperedTube([
      new THREE.Vector3(sx, -0.45, sz),
      new THREE.Vector3(sx * 0.94, -len * 0.5, sz * 0.94),
      new THREE.Vector3(sx * 0.85, -len, sz * 0.85),
    ], 0.11, 0.02, 8, 5, seed + i * 19);
    group.add(new THREE.Mesh(rGeo, vineMat));
  }

  return { group, sculpted };
}

// ============================================================================
// ISLAND 2: GREAT TREE (Pohon Agung)
// ============================================================================

function buildGreatTreeIsland(scene) {
  const meta = ISLANDS_META[1];
  const { group, sculpted } = buildIslandBase(meta, 202, {
    domeHeight: 1.15,
    hillAmp: 0.55,
    grassLight: '#9ed26a',
    grassMid: '#6da550',
    mossEdge: '#4f7e43',
  });
  scene.add(group);

  const rng = createRng(2102);
  const barkMat = createGhibliMaterial({ color: '#785239', map: TEXTURES.wood, repeatX: 1.5, repeatY: 3.0, rimStrength: 0.26 });
  const woodLightMat = createGhibliMaterial({ color: '#b48052', map: TEXTURES.wood, rimStrength: 0.28 });
  const roofLeafMat = createGhibliMaterial({ color: '#5d9852', map: TEXTURES.shingle, repeatX: 2.0, repeatY: 2.0, rimStrength: 0.36 });

  const baseY = sculpted.getHeight(0, 0) - 0.12;

  // Ancient Gnarled Trunk + 5 Flaring Buttress Roots
  const trunkPts = [
    new THREE.Vector3(0, baseY - 0.3, 0),
    new THREE.Vector3(-0.35, baseY + 2.4, 0.25),
    new THREE.Vector3(0.28, baseY + 5.2, -0.22),
    new THREE.Vector3(-0.15, baseY + 7.8, 0.12),
    new THREE.Vector3(0.05, baseY + 9.4, -0.05),
  ];
  const trunk = new THREE.Mesh(sculptTaperedTube(trunkPts, 1.55, 0.62, 24, 11, 205), barkMat);
  addInkOutline(trunk, 0.036, '#332218');
  group.add(trunk);

  for (let r = 0; r < 5; r++) {
    const ang = (r / 5) * Math.PI * 2 + 0.35;
    const rx = Math.cos(ang), rz = Math.sin(ang);
    const rootPts = [
      new THREE.Vector3(rx * 0.75, baseY + 1.85, rz * 0.75),
      new THREE.Vector3(rx * 1.95, baseY + 0.65, rz * 1.95),
      new THREE.Vector3(rx * 3.65, sculpted.getHeight(rx * 3.65, rz * 3.65) - 0.08, rz * 3.65),
    ];
    const root = new THREE.Mesh(sculptTaperedTube(rootPts, 0.52, 0.14, 10, 6, 220 + r), barkMat);
    group.add(root);
  }

  // Grand Spreading Boughs (elevated high so Treehouse & spiral stairs shine clearly underneath!)
  const boughDefs = [
    { dir: [1.0, 0.48, 0.35], len: 5.4, y0: 7.5 },
    { dir: [-0.92, 0.45, 0.55], len: 5.6, y0: 7.2 },
    { dir: [-0.35, 0.52, -1.0], len: 4.9, y0: 7.8 },
    { dir: [0.62, 0.5, -0.82], len: 4.8, y0: 8.1 },
    { dir: [0.15, 0.56, 0.95], len: 4.7, y0: 7.0 },
  ];
  const canopyCenters = [new THREE.Vector3(0, baseY + 11.4, 0)];

  boughDefs.forEach((b, idx) => {
    const dir = new THREE.Vector3(...b.dir).normalize();
    const p0 = new THREE.Vector3(0, baseY + b.y0, 0);
    const p1 = p0.clone().addScaledVector(dir, b.len * 0.52);
    p1.y += 0.4;
    const p2 = p0.clone().addScaledVector(dir, b.len);
    const bough = new THREE.Mesh(sculptTaperedTube([p0, p1, p2], 0.52, 0.16, 12, 7, 240 + idx), barkMat);
    addInkOutline(bough, 0.024, '#332218');
    group.add(bough);
    canopyCenters.push(p2.clone());
  });

  // Colossal Layered Ghibli Blossom & Lush Canopy Billows
  const canopySpecs = [
    { pos: canopyCenters[0], r: 3.3, col: '#6db055' },
    { pos: canopyCenters[0].clone().add(new THREE.Vector3(1.6, 0.8, 0.9)), r: 2.4, col: '#f2b8c8' },
    { pos: canopyCenters[0].clone().add(new THREE.Vector3(-1.8, 0.5, -0.7)), r: 2.5, col: '#8ac964' },
    { pos: canopyCenters[1], r: 2.5, col: '#78b85a' },
    { pos: canopyCenters[1].clone().add(new THREE.Vector3(0.8, 0.9, 0.4)), r: 1.9, col: '#f7c5d3' },
    { pos: canopyCenters[2], r: 2.6, col: '#6aa953' },
    { pos: canopyCenters[2].clone().add(new THREE.Vector3(-0.7, 0.85, 0.6)), r: 2.0, col: '#f5bdd0' },
    { pos: canopyCenters[3], r: 2.4, col: '#7ec05e' },
    { pos: canopyCenters[4], r: 2.3, col: '#95cf6c' },
    { pos: canopyCenters[5], r: 2.35, col: '#f4bacb' },
  ];
  canopySpecs.forEach((cs, idx) => {
    const geo = sculptOrganicBlob(cs.r, 2, 260 + idx * 13, 0.22, [1.22, 0.78, 1.15]);
    const mat = createGhibliMaterial({
      color: cs.col,
      map: TEXTURES.meadow,
      windAmp: 0.055,
      windPhase: idx * 0.9,
      rimStrength: 0.52,
    });
    const m = new THREE.Mesh(geo, mat);
    m.position.copy(cs.pos);
    if (idx === 0 || idx === 3 || idx === 5) addInkOutline(m, 0.032, '#2d452a');
    group.add(m);
  });

  // Spiral Wooden Staircase winding around the trunk up to the Treehouse!
  const stairGroup = new THREE.Group();
  const stairPts = [];
  const stepCount = 22;
  for (let s = 0; s < stepCount; s++) {
    const t = s / (stepCount - 1);
    const ang = -0.3 + t * Math.PI * 2.15;
    const rad = THREE.MathUtils.lerp(1.92, 1.38, t);
    const sy = baseY + 0.35 + t * 5.25;
    const sx = Math.cos(ang) * rad;
    const sz = Math.sin(ang) * rad;

    const plank = new THREE.Mesh(sculptBeveledBox(1.05, 0.14, 0.46, 0.025, 0.008, 300 + s), woodLightMat);
    plank.position.set(sx, sy, sz);
    plank.rotation.y = -ang + Math.PI * 0.5;
    addInkOutline(plank, 0.015);
    stairGroup.add(plank);

    const railX = Math.cos(ang) * (rad + 0.45);
    const railZ = Math.sin(ang) * (rad + 0.45);
    stairPts.push(new THREE.Vector3(railX, sy + 0.65, railZ));

    if (s % 3 === 0 || s === stepCount - 1) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.78, 6), barkMat);
      post.position.set(railX, sy + 0.34, railZ);
      stairGroup.add(post);
    }
  }
  const handrailCurve = new THREE.CatmullRomCurve3(stairPts);
  const handrail = new THREE.Mesh(new THREE.TubeGeometry(handrailCurve, 34, 0.04, 6, false), createGhibliMaterial({ color: '#d4be96', rimStrength: 0.25 }));
  stairGroup.add(handrail);
  group.add(stairGroup);

  // Cozy Treehouse nestled cleanly on a lower bough with unobstructed view!
  const houseGroup = new THREE.Group();
  houseGroup.position.set(2.45, baseY + 4.95, 1.35);
  houseGroup.rotation.y = 0.55;
  const deck = new THREE.Mesh(sculptBeveledBox(2.85, 0.22, 2.45, 0.04, 0.015, 340), woodLightMat);
  const thWall = new THREE.Mesh(sculptBeveledBox(2.05, 1.65, 1.85, 0.05, 0.02, 341), createGhibliMaterial({ color: '#f4e6ca', map: TEXTURES.stucco, rimStrength: 0.34 }));
  thWall.position.y = 0.92;
  addInkOutline(thWall, 0.025);
  const thRoof = new THREE.Mesh(sculptStorybookRoof(2.35, 2.2, 1.15, 0.14, 0.35), roofLeafMat);
  thRoof.position.y = 1.72;
  addInkOutline(thRoof, 0.026, '#274226');
  const thWin = new THREE.Mesh(
    new THREE.CircleGeometry(0.38, 16),
    createGhibliMaterial({ color: '#ffe59c', emissive: '#ffba52', emissiveIntensity: 1.9, emissiveAwakeOnly: true })
  );
  thWin.position.set(0, 1.0, 0.96);
  const thFrame = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.055, 7, 16), barkMat);
  thFrame.position.set(0, 1.0, 0.97);
  const thDoor = new THREE.Mesh(sculptBeveledBox(0.62, 1.05, 0.12, 0.02, 0.008, 345), barkMat);
  thDoor.position.set(-1.05, 0.62, 0.0);
  thDoor.rotation.y = Math.PI / 2;
  houseGroup.add(deck, thWall, thRoof, thWin, thFrame, thDoor);
  group.add(houseGroup);

  // Hanging Rope Swing swaying from the left lower bough!
  const swingPivot = new THREE.Group();
  swingPivot.position.set(-3.35, baseY + 6.95, 2.1);
  group.add(swingPivot);
  const swingRopeMat = createGhibliMaterial({ color: '#cbb38a' });
  [-0.42, 0.42].forEach((ox) => {
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 4.4, 5), swingRopeMat);
    r.position.set(ox, -2.2, 0);
    swingPivot.add(r);
  });
  const swingSeat = new THREE.Mesh(sculptBeveledBox(1.12, 0.12, 0.48, 0.03, 0.01, 355), woodLightMat);
  swingSeat.position.set(0, -4.4, 0);
  addInkOutline(swingSeat, 0.016);
  swingPivot.add(swingSeat);

  // Hanging Glowing Lanterns dangling from the branches
  const hangingLanterns = [];
  const lanternOffsets = [
    [3.8, 6.9, 1.4, 1.5], [-4.2, 6.7, 1.2, 1.7], [1.4, 6.5, 3.6, 1.6],
    [-1.8, 7.1, -3.5, 1.4], [3.0, 7.3, -2.8, 1.8], [-3.4, 6.3, -1.9, 1.5],
  ];
  lanternOffsets.forEach(([lx, ly, lz, cordLen], idx) => {
    const piv = new THREE.Group();
    piv.position.set(lx, baseY + ly, lz);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, cordLen, 5), swingRopeMat);
    cord.position.y = -cordLen * 0.5;
    const lMat = createGhibliMaterial({
      color: idx % 2 === 0 ? '#ffe5a8' : '#ffd2d8',
      emissive: idx % 2 === 0 ? '#ffb552' : '#ff98a8',
      emissiveIntensity: 1.75,
      emissiveAwakeOnly: true,
      rimStrength: 0.45,
    });
    const body = new THREE.Mesh(sculptOrganicBlob(0.24, 1, 370 + idx, 0.06, [0.9, 1.28, 0.9]), lMat);
    body.position.y = -cordLen - 0.22;
    addInkOutline(body, 0.015, '#472a1c');
    piv.add(cord, body);
    group.add(piv);
    hangingLanterns.push({ piv, phase: idx * 1.1 });
  });

  // Central Tree Lantern Shrine (fills with glowing golden light as blossoms are caught in Ch 2!)
  const shrinePos = new THREE.Vector3(1.85, sculpted.getHeight(1.85, 3.85), 3.85);
  const shrineGroup = new THREE.Group();
  shrineGroup.position.copy(shrinePos);
  const shrineBase = new THREE.Mesh(sculptOrganicBlob(0.75, 1, 390, 0.16, [1.1, 0.55, 1.1]), createGhibliMaterial({ color: '#9c9286', map: TEXTURES.stone }));
  shrineBase.position.y = 0.26;
  const shrinePost = new THREE.Mesh(sculptBeveledBox(0.32, 1.55, 0.32, 0.04, 0.015, 391), barkMat);
  shrinePost.position.y = 1.05;
  const shrineCoreMat = createGhibliMaterial({
    color: '#dbe2ea',
    emissive: '#ffbf5e',
    emissiveIntensity: 0.15,
    alwaysAwake: true,
  });
  const shrineCore = new THREE.Mesh(sculptOrganicBlob(0.42, 2, 392, 0.06, [0.92, 1.2, 0.92]), shrineCoreMat);
  shrineCore.position.y = 2.02;
  addInkOutline(shrineCore, 0.022, '#402918');
  const shrineCap = new THREE.Mesh(new THREE.ConeGeometry(0.58, 0.42, 6), roofLeafMat);
  shrineCap.position.y = 2.62;
  const shrineHalo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: TEXTURES.softGlow,
    color: '#ffd584',
    transparent: true,
    opacity: 0.15,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  }));
  shrineHalo.position.y = 2.02;
  shrineHalo.scale.set(2.4, 2.4, 1);
  shrineGroup.add(shrineBase, shrinePost, shrineCore, shrineCap, shrineHalo);
  group.add(shrineGroup);

  // Interactive Falling Blossoms Pool (used in Chapter 2 & ambient drift when awake!)
  const blossoms = [];
  const petalGeo = new THREE.PlaneGeometry(0.68, 0.68);
  const petalMatBase = new THREE.MeshBasicMaterial({
    map: TEXTURES.petal,
    transparent: true,
    alphaTest: 0.12,
    side: THREE.DoubleSide,
  });
  for (let i = 0; i < 14; i++) {
    const bm = new THREE.Mesh(petalGeo, petalMatBase.clone());
    // Generous invisible click sphere for easy tapping!
    const hit = new THREE.Mesh(new THREE.SphereGeometry(0.95, 6, 6), new THREE.MeshBasicMaterial({ visible: false }));
    hit.userData = { interactType: 'falling_blossom', blossomIndex: i };
    bm.add(hit);
    group.add(bm);

    const ang = rng() * Math.PI * 2;
    const rad = 1.6 + rng() * 4.4;
    const startY = baseY + 6.8 + rng() * 3.8;
    bm.position.set(Math.cos(ang) * rad, startY, Math.sin(ang) * rad);
    blossoms.push({
      mesh: bm,
      hit,
      ang,
      rad,
      y: startY,
      speed: 0.65 + rng() * 0.45,
      swayPhase: rng() * Math.PI * 2,
      caught: false,
      flyT: 0,
      flyStart: new THREE.Vector3(),
      interactive: i < 8,
    });
  }

  // Soft grass tufts on Great Tree island
  const bladeGeo = createCurvedBladeGeometry(0.55, 0.11);
  const grassInst = new THREE.InstancedMesh(bladeGeo, createInstancedGrassMaterial('#518944', '#a9d86c', 0.85), 650);
  const dummy = new THREE.Object3D();
  let gp = 0;
  for (let a = 0; a < 1400 && gp < 650; a++) {
    const ang = rng() * Math.PI * 2;
    const rad = 2.0 + Math.sqrt(rng()) * (sculpted.getEdgeRadius(ang) - 2.6);
    const lx = Math.cos(ang) * rad, lz = Math.sin(ang) * rad;
    dummy.position.set(lx, sculpted.getHeight(lx, lz) - 0.03, lz);
    dummy.rotation.set(0, rng() * Math.PI * 2, 0);
    const s = 0.7 + rng() * 0.75;
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    grassInst.setMatrixAt(gp++, dummy.matrix);
  }
  grassInst.count = gp;
  grassInst.instanceMatrix.needsUpdate = true;
  group.add(grassInst);

  let lanternFill = 0; // 0..1 filled during Chapter 2

  function update(dt, time, isAwake, chapter2Active = false) {
    // Rope swing gentle pendulum
    const swingAmp = isAwake ? 0.24 : 0.06;
    swingPivot.rotation.z = Math.sin(time * 1.45) * swingAmp;
    swingPivot.rotation.x = Math.cos(time * 0.95) * swingAmp * 0.35;

    // Hanging branch lanterns sway
    for (const hl of hangingLanterns) {
      hl.piv.rotation.z = Math.sin(time * 1.6 + hl.phase) * 0.1;
      hl.piv.rotation.x = Math.cos(time * 1.3 + hl.phase) * 0.07;
    }

    // Shrine glow reflects lanternFill or awake state
    const glow = Math.max(lanternFill, isAwake ? 1.0 : 0.0);
    shrineCoreMat.uniforms.uEmissiveIntensity.value = 0.12 + glow * 2.25;
    shrineCoreMat.uniforms.uColor.value.set(glow > 0.15 ? '#ffe8b2' : '#cfd9e3');
    shrineHalo.material.opacity = 0.1 + glow * 0.65;
    const hs = 1.6 + glow * 1.5 + Math.sin(time * 3.0) * 0.15;
    shrineHalo.scale.set(hs, hs, 1);

    // Falling blossoms drift (interactive blossoms glow warmly during Ch 2!)
    const shrineTargetLocal = shrinePos.clone().add(new THREE.Vector3(0, 2.02, 0));
    for (const b of blossoms) {
      if (b.caught) {
        b.flyT += dt * 1.9;
        const t = Math.min(1, b.flyT);
        const p = b.flyStart.clone().lerp(shrineTargetLocal, t * t * (3 - 2 * t));
        p.y += Math.sin(t * Math.PI) * 1.4;
        b.mesh.position.copy(p);
        b.mesh.scale.setScalar(Math.max(0.01, (1.0 - t * 0.7) * 1.35));
        b.mesh.rotation.z += dt * 6.0;
        if (b.flyT >= 1.0) {
          b.caught = false;
          b.y = baseY + 8.5 + Math.random() * 2.2;
          b.mesh.scale.setScalar(chapter2Active ? 1.45 : 0.85);
        }
        continue;
      }

      const activeShow = chapter2Active || isAwake;
      b.mesh.visible = activeShow;
      if (!activeShow) continue;

      const fallMul = chapter2Active ? 0.62 : 0.85;
      b.y -= b.speed * fallMul * dt;
      if (b.y < baseY + 0.5) {
        b.y = baseY + 8.2 + Math.random() * 2.5;
      }
      const swayX = Math.sin(time * 1.5 + b.swayPhase) * 0.85;
      const swayZ = Math.cos(time * 1.2 + b.swayPhase) * 0.75;
      b.mesh.position.set(
        Math.cos(b.ang) * b.rad + swayX,
        b.y,
        Math.sin(b.ang) * b.rad + swayZ
      );
      b.mesh.rotation.set(
        Math.sin(time * 2.0 + b.swayPhase) * 0.8,
        time * 1.1 + b.swayPhase,
        Math.cos(time * 1.7 + b.swayPhase) * 0.6
      );
      const sc = chapter2Active && b.interactive ? (1.42 + Math.sin(time * 4.0 + b.swayPhase) * 0.16) : 0.82;
      b.mesh.scale.setScalar(sc);
      b.mesh.material.color.set(chapter2Active && b.interactive ? '#ffeaf2' : '#f5ccd9');
    }
  }

  return {
    group,
    sculpted,
    shrinePos: shrinePos.clone().add(meta.pos),
    blossoms,
    setLanternFill(v) { lanternFill = THREE.MathUtils.clamp(v, 0, 1); },
    getHeight: sculpted.getHeight,
    update,
  };
}

// ============================================================================
// ISLAND 3: WATER GARDEN (Taman Air)
// ============================================================================

function buildWaterGardenIsland(scene) {
  const meta = ISLANDS_META[2];
  const { group, sculpted } = buildIslandBase(meta, 303, {
    domeHeight: 0.9,
    hillAmp: 0.42,
    pondHollow: { x: 0.0, z: 0.2, r: 5.55, depth: 1.72 },
    grassLight: '#97cf70',
    grassMid: '#6ea858',
    mossEdge: '#4c7e54',
  });
  scene.add(group);

  const rng = createRng(3103);
  const stoneMat = createGhibliMaterial({ color: '#b8b0a2', map: TEXTURES.stone, rimStrength: 0.28 });
  const woodMat = createGhibliMaterial({ color: '#8f6241', map: TEXTURES.wood, rimStrength: 0.25 });

  // Custom Animated Painterly Pond Water Shader (with interactive tap ripples!)
  const pondY = 0.05;
  const rippleOrigins = [
    new THREE.Vector4(0, 0, -10, 0),
    new THREE.Vector4(0, 0, -10, 0),
    new THREE.Vector4(0, 0, -10, 0),
  ];
  let rippleCursor = 0;

  const pondGeo = new THREE.CircleGeometry(5.15, 36);
  pondGeo.rotateX(-Math.PI / 2);
  const pondMat = new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      uTime: GLOBAL_UNIFORMS.uTime,
      uSunDir: GLOBAL_UNIFORMS.uSunDir,
      uSunColor: GLOBAL_UNIFORMS.uSunColor,
      uSkyTop: GLOBAL_UNIFORMS.uSkyTop,
      uFogColor: GLOBAL_UNIFORMS.uFogColor,
      uFogNear: GLOBAL_UNIFORMS.uFogNear,
      uFogFar: GLOBAL_UNIFORMS.uFogFar,
      uNightAmount: GLOBAL_UNIFORMS.uNightAmount,
      uRainAmount: GLOBAL_UNIFORMS.uRainAmount,
      uGlobalAwake: GLOBAL_UNIFORMS.uGlobalAwake,
      uRestoreOrigins: GLOBAL_UNIFORMS.uRestoreOrigins,
      uRestoreRadii: GLOBAL_UNIFORMS.uRestoreRadii,
      uRestoreWaveActive: GLOBAL_UNIFORMS.uRestoreWaveActive,
      uRipples: { value: rippleOrigins },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldPos;
      varying vec2 vLocalXZ;
      varying float vViewDist;
      void main() {
        vLocalXZ = position.xz;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vec4 mv = viewMatrix * wp;
        vViewDist = -mv.z;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vWorldPos;
      varying vec2 vLocalXZ;
      varying float vViewDist;
      uniform float uTime;
      uniform vec3 uSunColor;
      uniform vec3 uSkyTop;
      uniform vec3 uFogColor;
      uniform float uFogNear;
      uniform float uFogFar;
      uniform float uNightAmount;
      uniform float uRainAmount;
      uniform vec4 uRipples[3];

      ${PAINTED_WAVE_GLSL}

      void main() {
        vec2 wave = computePaintedWave(vWorldPos, 0.0);
        float awake = wave.x;
        float r = length(vLocalXZ) / 5.15;

        // Painterly turquoise-jade shallow to deep indigo-teal pond gradient
        vec3 shallowCol = vec3(0.34, 0.76, 0.72);
        vec3 deepCol = vec3(0.14, 0.44, 0.56);
        vec3 col = mix(deepCol, shallowCol, smoothstep(0.35, 1.0, r));

        // Animated water caustics & gentle painted shimmer
        float caust = sin(vLocalXZ.x * 2.4 + uTime * 1.4) * cos(vLocalXZ.y * 2.2 - uTime * 1.1);
        float sparkle = smoothstep(0.68, 0.96, caust);
        col += vec3(0.32, 0.52, 0.48) * sparkle * 0.32;

        // Shoreline painted foam ring
        float shore = smoothstep(0.86, 0.99, r + sin(atan(vLocalXZ.y, vLocalXZ.x) * 8.0 + uTime * 1.2) * 0.025);
        col = mix(col, vec3(0.88, 0.96, 0.95), shore * 0.65);

        // Expanding glowing tap ripples from musical lily pads!
        for (int i = 0; i < 3; i++) {
          float age = uTime - uRipples[i].z;
          if (age > 0.0 && age < 2.2) {
            float d = length(vLocalXZ - uRipples[i].xy);
            float rad = age * 2.1;
            float ring = exp(-pow((d - rad) * 4.5, 2.0)) * (1.0 - age / 2.2);
            col += vec3(0.85, 0.98, 1.0) * ring * 1.15;
          }
        }

        // Raindrop micro-rings during Rain mode
        if (uRainAmount > 0.1) {
          float rainRing = smoothstep(0.82, 0.98, sin(length(vLocalXZ * 3.5) - uTime * 7.5));
          col += vec3(0.6, 0.75, 0.85) * rainRing * 0.16 * uRainAmount;
        }

        col *= mix(1.0, 0.42, uNightAmount);
        float lum = dot(col, vec3(0.299, 0.587, 0.114));
        vec3 sleepy = mix(vec3(lum) * vec3(0.75, 0.83, 0.92), vec3(0.55, 0.66, 0.75), 0.35);
        vec3 finalCol = mix(sleepy, col, awake);
        finalCol += vec3(1.0, 0.82, 0.45) * wave.y * 0.9;

        float fogT = smoothstep(uFogNear, uFogFar, vViewDist);
        finalCol = mix(finalCol, uFogColor, clamp(fogT, 0.0, 0.9));
        gl_FragColor = vec4(finalCol, 0.9);
      }
    `,
  });
  const pondMesh = new THREE.Mesh(pondGeo, pondMat);
  pondMesh.position.set(0, pondY, 0.2);
  group.add(pondMesh);

  // Arched Mossy Stone Bridge curving gracefully across the back of the pond!
  const bridgeGroup = new THREE.Group();
  bridgeGroup.position.set(0, pondY, -1.65);
  const archSteps = 11;
  for (let i = 0; i < archSteps; i++) {
    const t = i / (archSteps - 1);
    const bx = (t - 0.5) * 6.8;
    const by = Math.sin(t * Math.PI) * 1.25 + 0.15;
    const slope = Math.cos(t * Math.PI) * 0.56;
    const slab = new THREE.Mesh(sculptBeveledBox(0.74, 0.24, 1.82, 0.035, 0.015, 400 + i), stoneMat);
    slab.position.set(bx, by, 0);
    slab.rotation.z = slope;
    addInkOutline(slab, 0.018);
    bridgeGroup.add(slab);

    // Low curved stone parapets
    [-0.84, 0.84].forEach((pz) => {
      const curb = new THREE.Mesh(sculptBeveledBox(0.68, 0.38, 0.2, 0.03, 0.012, 420 + i), stoneMat);
      curb.position.set(bx, by + 0.28, pz);
      curb.rotation.z = slope;
      bridgeGroup.add(curb);
    });
  }
  group.add(bridgeGroup);

  // 5 Musical Lily Pads with Glowing Lotus Buds (Chapter 3 Mini-Game!)
  const lilyCoords = [
    [-2.5, 1.35], [-1.15, 2.75], [0.45, 1.4], [1.95, 2.65], [2.85, 0.85],
  ];
  const lilyPads = [];
  const padShape = new THREE.Shape();
  padShape.absarc(0, 0, 0.68, 0.24, Math.PI * 2 - 0.24, false);
  padShape.lineTo(0, 0);
  padShape.closePath();
  const padGeo = new THREE.ExtrudeGeometry(padShape, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 1 });
  padGeo.rotateX(Math.PI / 2);

  const lotusColors = ['#f9b6c8', '#ffe299', '#f7a2be', '#ffd3a0', '#f6b3d4'];
  lilyCoords.forEach(([lx, lz], idx) => {
    const lg = new THREE.Group();
    lg.position.set(lx, pondY + 0.06, lz);
    lg.rotation.y = idx * 1.25;

    const padMat = createGhibliMaterial({ color: '#5fa458', rimStrength: 0.42 });
    const pad = new THREE.Mesh(padGeo, padMat);
    addInkOutline(pad, 0.016, '#234224');
    lg.add(pad);

    // Sculpted layered lotus blossom bud
    const budMat = createGhibliMaterial({
      color: lotusColors[idx],
      emissive: '#ffcf88',
      emissiveIntensity: 0.12,
      alwaysAwake: true,
      rimStrength: 0.5,
    });
    const bud = new THREE.Mesh(sculptOrganicBlob(0.24, 1, 450 + idx, 0.2, [1.1, 0.82, 1.1]), budMat);
    bud.position.set(0.08, 0.14, 0.05);
    addInkOutline(bud, 0.014, '#5a3242');
    lg.add(bud);

    // Soft glowing hint ring above pad
    const glowHalo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: TEXTURES.softGlow,
      color: '#ffe6a8',
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }));
    glowHalo.position.set(0, 0.35, 0);
    glowHalo.scale.set(1.6, 1.6, 1);
    lg.add(glowHalo);

    const hitMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.6, 8), new THREE.MeshBasicMaterial({ visible: false }));
    hitMesh.position.y = 0.2;
    hitMesh.userData = { interactType: 'lily_pad', padIndex: idx };
    lg.add(hitMesh);

    group.add(lg);
    lilyPads.push({
      id: idx,
      group: lg,
      bud,
      budMat,
      glowHalo,
      hitMesh,
      localXZ: new THREE.Vector2(lx, lz - 0.2),
      worldPos: new THREE.Vector3(lx, pondY + 0.3, lz).add(meta.pos),
      bounce: 0,
      hintGlow: 0,
    });
  });

  // Turning Wooden Waterwheel & Mossy Mill Chute (right side of pond)
  const wheelPivot = new THREE.Group();
  wheelPivot.position.set(-4.65, pondY + 1.15, -1.85);
  wheelPivot.rotation.y = 0.45;
  group.add(wheelPivot);

  const rim1 = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.11, 7, 20), woodMat);
  rim1.position.z = -0.32;
  const rim2 = rim1.clone();
  rim2.position.z = 0.32;
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.05, 8), woodMat);
  hub.rotation.x = Math.PI / 2;
  addInkOutline(rim1, 0.02);
  wheelPivot.add(rim1, rim2, hub);

  for (let s = 0; s < 8; s++) {
    const a = (s / 8) * Math.PI * 2;
    const spoke = new THREE.Mesh(sculptBeveledBox(0.11, 2.8, 0.11, 0.015, 0.005, 480 + s), woodMat);
    spoke.rotation.z = a;
    spoke.position.z = 0;
    const paddle = new THREE.Mesh(sculptBeveledBox(0.36, 0.1, 0.85, 0.02, 0.008, 490 + s), woodMat);
    paddle.position.set(Math.cos(a) * 1.42, Math.sin(a) * 1.42, 0);
    paddle.rotation.z = a;
    wheelPivot.add(spoke, paddle);
  }

  // Mossy Stone Mill Pier holding wheel axle
  const wheelPier = new THREE.Mesh(sculptBeveledBox(1.35, 2.2, 1.25, 0.06, 0.03, 505), stoneMat);
  wheelPier.position.set(-5.35, pondY + 0.85, -2.25);
  addInkOutline(wheelPier, 0.025);
  group.add(wheelPier);

  // Twin Painterly Waterfalls pouring off the island cliff down into the sea of clouds!
  const waterfallMat = new THREE.ShaderMaterial({
    transparent: true,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: GLOBAL_UNIFORMS.uTime,
      uFogColor: GLOBAL_UNIFORMS.uFogColor,
      uNightAmount: GLOBAL_UNIFORMS.uNightAmount,
      uGlobalAwake: GLOBAL_UNIFORMS.uGlobalAwake,
      uRestoreOrigins: GLOBAL_UNIFORMS.uRestoreOrigins,
      uRestoreRadii: GLOBAL_UNIFORMS.uRestoreRadii,
      uRestoreWaveActive: GLOBAL_UNIFORMS.uRestoreWaveActive,
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      uniform float uTime;
      uniform float uNightAmount;
      ${PAINTED_WAVE_GLSL}
      void main() {
        vec2 wave = computePaintedWave(vWorldPos, 0.0);
        float streak = sin(vUv.x * 26.0 + sin(vUv.y * 8.0 - uTime * 5.0)) * 0.5 + 0.5;
        float foam = smoothstep(0.55, 0.92, streak + sin(vUv.y * 14.0 + uTime * 6.5) * 0.25);
        vec3 waterCol = mix(vec3(0.42, 0.84, 0.86), vec3(0.95, 0.99, 1.0), foam * 0.72);
        waterCol *= mix(1.0, 0.45, uNightAmount);
        float lum = dot(waterCol, vec3(0.3, 0.59, 0.11));
        vec3 col = mix(vec3(lum) * vec3(0.76, 0.84, 0.92), waterCol, wave.x);
        float alpha = smoothstep(0.0, 0.18, vUv.y) * smoothstep(1.0, 0.85, vUv.y) * smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.84, vUv.x);
        gl_FragColor = vec4(col, alpha * 0.84);
      }
    `,
  });

  const waterfallMist = [];
  const wfDefs = [
    { pos: [5.55, -7.1, 6.35], rotY: 0.72, w: 2.35, h: 12.6 },
    { pos: [-2.45, -7.1, 8.25], rotY: -0.25, w: 1.85, h: 12.6 },
  ];
  const mistGeo = sculptOrganicBlob(0.75, 1, 520, 0.2, [1.3, 0.8, 1.3]);
  wfDefs.forEach((wf, wIdx) => {
    const geo = new THREE.PlaneGeometry(wf.w, wf.h, 4, 12);
    // Curve waterfall outward slightly at the crest
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const yn = Math.max(0, (p.getY(i) + wf.h * 0.5) / wf.h); // 0 bottom -> 1 top
      p.setZ(i, Math.pow(yn, 2.2) * -0.85);
    }
    const m = new THREE.Mesh(geo, waterfallMat);
    m.position.set(...wf.pos);
    m.rotation.y = wf.rotY;
    group.add(m);

    // Billowing mist puffs where waterfall meets the clouds
    for (let k = 0; k < 4; k++) {
      const mm = new THREE.Mesh(mistGeo, createGhibliMaterial({ color: '#f5fbff', transparent: true, opacity: 0.48, alwaysAwake: true }));
      mm.position.set(wf.pos[0] + (k - 1.5) * 0.55, wf.pos[1] - wf.h * 0.44, wf.pos[2] + 0.4);
      group.add(mm);
      waterfallMist.push({ mesh: mm, baseY: mm.position.y, phase: k * 1.5 + wIdx * 3.0 });
    }
  });

  // Framing Ghibli trees, mossy rocks & bamboo reeds around Water Garden
  const wgTrees = [
    { x: 5.5, z: -3.2, s: 1.05, seed: 540, col: '#69aa5e', hi: '#a9dc84' },
    { x: -5.4, z: -4.2, s: 1.15, seed: 541, col: '#5c9d5c', hi: '#9cd07e' },
    { x: 4.8, z: 3.1, s: 0.78, seed: 542, col: '#78b868', hi: '#bce28c' },
  ];
  wgTrees.forEach((t) => {
    const tr = buildMiniGhibliTree(t.seed, t.s, 2, t.col, t.hi);
    tr.position.set(t.x, sculpted.getHeight(t.x, t.z) - 0.05, t.z);
    group.add(tr);
  });

  // Bamboo stalks beside stone bridge
  const bambooMat = createGhibliMaterial({ color: '#79b45a', windAmp: 0.09, rimStrength: 0.4 });
  for (let b = 0; b < 9; b++) {
    const bx = 4.2 + (rng() - 0.5) * 2.2;
    const bz = -1.6 + (rng() - 0.5) * 2.4;
    const bh = 2.6 + rng() * 2.2;
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.085, bh, 6), bambooMat);
    stalk.position.set(bx, sculpted.getHeight(bx, bz) + bh * 0.48, bz);
    stalk.rotation.z = (rng() - 0.5) * 0.14;
    group.add(stalk);
  }

  function triggerRipple(padIdx) {
    const pad = lilyPads[padIdx];
    if (!pad) return;
    pad.bounce = 1.0;
    rippleOrigins[rippleCursor].set(pad.localXZ.x, pad.localXZ.y, GLOBAL_UNIFORMS.uTime.value, 1.0);
    rippleCursor = (rippleCursor + 1) % rippleOrigins.length;
  }

  function update(dt, time, isAwake) {
    // Turning waterwheel spins gently when awake!
    wheelPivot.rotation.z -= dt * (isAwake ? 1.15 : 0.12);

    // Lily pads bob & bounce smoothly
    for (const pad of lilyPads) {
      if (pad.bounce > 0) pad.bounce = Math.max(0, pad.bounce - dt * 2.4);
      const bob = Math.sin(time * 1.9 + pad.id * 1.3) * 0.035;
      const dip = -Math.sin(pad.bounce * Math.PI) * 0.16;
      pad.group.position.y = pondY + 0.06 + bob + dip;
      const sc = 1.0 + Math.sin(pad.bounce * Math.PI) * 0.16;
      pad.group.scale.set(sc, 1.0 - Math.sin(pad.bounce * Math.PI) * 0.12, sc);

      const g = Math.max(pad.bounce, pad.hintGlow);
      pad.budMat.uniforms.uEmissiveIntensity.value = 0.12 + g * 1.85;
      pad.glowHalo.material.opacity = g * 0.72;
      pad.glowHalo.scale.setScalar(1.3 + g * 0.9);
    }

    // Waterfall mist billows
    for (const m of waterfallMist) {
      const s = 0.85 + Math.sin(time * 2.2 + m.phase) * 0.25;
      m.mesh.scale.setScalar(s);
      m.mesh.position.y = m.baseY + Math.sin(time * 1.7 + m.phase) * 0.35;
    }
  }

  return {
    group,
    sculpted,
    pondY,
    lilyPads,
    triggerRipple,
    getHeight: sculpted.getHeight,
    update,
  };
}

// ============================================================================
// ISLAND 4: WINDMILL HILL (Bukit Kincir)
// ============================================================================

function buildWindmillHillIsland(scene) {
  const meta = ISLANDS_META[3];
  const { group, sculpted } = buildIslandBase(meta, 404, {
    domeHeight: 1.95,
    hillAmp: 0.62,
    grassLight: '#b8dc6a',
    grassMid: '#86bc52',
    mossEdge: '#5e9246',
  });
  scene.add(group);

  const rng = createRng(4104);
  const stuccoMat = createGhibliMaterial({ color: '#faf0da', map: TEXTURES.stucco, rimStrength: 0.34 });
  const stoneMat = createGhibliMaterial({ color: '#b0a392', map: TEXTURES.stone, rimStrength: 0.26 });
  const woodMat = createGhibliMaterial({ color: '#8a5d3d', map: TEXTURES.wood, rimStrength: 0.26 });
  const capMat = createGhibliMaterial({ color: '#c4624c', map: TEXTURES.shingle, repeatX: 2.0, repeatY: 1.5, rimStrength: 0.4 });
  const sailClothMat = createGhibliMaterial({ color: '#fff8ea', side: THREE.DoubleSide, rimStrength: 0.35 });

  // Storybook Tapered Windmill at hilltop crest!
  const millGroup = new THREE.Group();
  const mx = -1.2, mz = -1.4;
  millGroup.position.set(mx, sculpted.getHeight(mx, mz) - 0.12, mz);
  millGroup.rotation.y = 0.62;
  group.add(millGroup);

  const mBase = new THREE.Mesh(new THREE.CylinderGeometry(1.48, 1.85, 1.35, 14), stoneMat);
  mBase.position.y = 0.65;
  const mTower = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.52, 4.1, 14), stuccoMat);
  mTower.position.y = 3.25;
  addInkOutline(mTower, 0.036);
  const mCollar = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.12, 7, 16), woodMat);
  mCollar.rotation.x = Math.PI / 2;
  mCollar.position.y = 5.25;

  // Domed Shingle Cap
  const mDome = new THREE.Mesh(new THREE.SphereGeometry(1.26, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), capMat);
  mDome.position.y = 5.22;
  addInkOutline(mDome, 0.032, '#47221b');
  const mFinial = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.65, 6), woodMat);
  mFinial.position.y = 6.65;

  // Glowing round windmill window & arched timber door
  const mWin = new THREE.Mesh(
    new THREE.CircleGeometry(0.36, 14),
    createGhibliMaterial({ color: '#ffe59c', emissive: '#ffba52', emissiveIntensity: 1.85, emissiveAwakeOnly: true })
  );
  mWin.position.set(0, 3.25, 1.32);
  const mWinFrame = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.05, 6, 14), woodMat);
  mWinFrame.position.set(0, 3.25, 1.33);
  const mDoor = new THREE.Mesh(sculptBeveledBox(0.75, 1.25, 0.25, 0.04, 0.01, 601), woodMat);
  mDoor.position.set(0, 0.72, 1.68);
  millGroup.add(mBase, mTower, mCollar, mDome, mFinial, mWin, mWinFrame, mDoor);

  // 4 Latticed Windmill Cloth Sails!
  const sailHub = new THREE.Group();
  sailHub.position.set(0, 5.15, 1.32);
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.6, 8), woodMat);
  axle.rotation.x = Math.PI / 2;
  sailHub.add(axle);

  for (let i = 0; i < 4; i++) {
    const arm = new THREE.Group();
    arm.rotation.z = (i * Math.PI) / 2 + 0.3;
    const spar = new THREE.Mesh(sculptBeveledBox(0.12, 3.45, 0.1, 0.015, 0.005, 610 + i), woodMat);
    spar.position.y = 1.72;
    const cloth = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 2.55, 2, 4), sailClothMat);
    cloth.position.set(0.46, 2.08, 0.04);
    cloth.rotation.y = 0.18;
    // Wooden crossbars on sail
    for (let r = 0; r < 5; r++) {
      const rung = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.045, 0.045), woodMat);
      rung.position.set(0.45, 0.92 + r * 0.56, 0.01);
      arm.add(rung);
    }
    addInkOutline(spar, 0.015);
    arm.add(spar, cloth);
    sailHub.add(arm);
  }
  millGroup.add(sailHub);

  // Dense GPU-Instanced Tall Grass Waves (sweeping Ghibli hillside!)
  const tallBladeGeo = createCurvedBladeGeometry(1.12, 0.14);
  const tallGrassMat = createInstancedGrassMaterial('#67a648', '#d2eb78', 1.75);
  const tallGrassInst = new THREE.InstancedMesh(tallBladeGeo, tallGrassMat, 1650);
  const dummy = new THREE.Object3D();
  let tgp = 0;
  for (let a = 0; a < 3000 && tgp < 1650; a++) {
    const ang = rng() * Math.PI * 2;
    const rad = Math.sqrt(rng()) * (sculpted.getEdgeRadius(ang) - 0.65);
    const lx = Math.cos(ang) * rad, lz = Math.sin(ang) * rad;
    if (Math.hypot(lx - mx, lz - mz) < 2.25) continue;
    dummy.position.set(lx, sculpted.getHeight(lx, lz) - 0.04, lz);
    dummy.rotation.set(0, rng() * Math.PI * 2, (rng() - 0.5) * 0.18);
    const sc = 0.72 + rng() * 0.85;
    dummy.scale.set(sc, sc * (0.9 + rng() * 0.55), sc);
    dummy.updateMatrix();
    tallGrassInst.setMatrixAt(tgp++, dummy.matrix);
  }
  tallGrassInst.count = tgp;
  tallGrassInst.instanceMatrix.needsUpdate = true;
  group.add(tallGrassInst);

  // Instanced Dandelions + Drifting Fluffy Seed Pool! (2 draw calls instead of 36!)
  const dandStemMat = createGhibliMaterial({ color: '#6ca84e', windAmp: 0.12 });
  const dandHeadMat = createGhibliMaterial({ color: '#fffcf2', windAmp: 0.16, rimStrength: 0.65 });
  const dandCount = 18;
  const dandStems = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.018, 0.025, 0.75, 5), dandStemMat, dandCount);
  const dandPuffs = new THREE.InstancedMesh(sculptOrganicBlob(0.18, 1, 650, 0.12), dandHeadMat, dandCount);
  for (let d = 0; d < dandCount; d++) {
    const ang = rng() * Math.PI * 2;
    const rad = 2.6 + rng() * 4.6;
    const dx = Math.cos(ang) * rad, dz = Math.sin(ang) * rad;
    const dy = sculpted.getHeight(dx, dz);
    dummy.position.set(dx, dy + 0.36, dz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    dandStems.setMatrixAt(d, dummy.matrix);
    dummy.position.set(dx, dy + 0.76, dz);
    dummy.scale.setScalar(0.85 + rng() * 0.35);
    dummy.updateMatrix();
    dandPuffs.setMatrixAt(d, dummy.matrix);
  }
  dandStems.instanceMatrix.needsUpdate = true;
  dandPuffs.instanceMatrix.needsUpdate = true;
  group.add(dandStems, dandPuffs);

  const dandelionSeeds = [];
  const seedSpriteMat = new THREE.SpriteMaterial({
    map: TEXTURES.softGlow,
    color: '#fffdf4',
    transparent: true,
    opacity: 0.75,
    depthWrite: false,
  });
  for (let i = 0; i < 24; i++) {
    const sp = new THREE.Sprite(seedSpriteMat);
    sp.scale.set(0.28, 0.28, 1);
    group.add(sp);
    dandelionSeeds.push({
      sprite: sp,
      x: (rng() - 0.5) * 10,
      y: 1.5 + rng() * 5.5,
      z: (rng() - 0.5) * 10,
      speed: 0.8 + rng() * 0.9,
      phase: rng() * Math.PI * 2,
    });
  }

  // Interactive Diamond Kite with Flowing Ribbon Tail (Chapter 4 Mini-Game!)
  const kiteAnchor = new THREE.Vector3(3.15, sculpted.getHeight(3.15, 2.35) + 0.6, 2.35);
  const kitePost = new THREE.Mesh(sculptBeveledBox(0.16, 1.1, 0.16, 0.02, 0.01, 670), woodMat);
  kitePost.position.set(kiteAnchor.x, kiteAnchor.y - 0.25, kiteAnchor.z);
  group.add(kitePost);

  const kiteGroup = new THREE.Group();
  const kiteShape = new THREE.Shape();
  kiteShape.moveTo(0, 1.15);
  kiteShape.lineTo(0.75, 0.12);
  kiteShape.lineTo(0, -1.05);
  kiteShape.lineTo(-0.75, 0.12);
  kiteShape.closePath();
  const kiteMesh = new THREE.Mesh(
    new THREE.ShapeGeometry(kiteShape),
    createGhibliMaterial({ color: CONFIG.favorites.color, side: THREE.DoubleSide, alwaysAwake: true, rimStrength: 0.45 })
  );
  const kiteAccent = new THREE.Mesh(
    new THREE.PlaneGeometry(0.45, 0.45),
    createGhibliMaterial({ color: '#fff7e2', side: THREE.DoubleSide, alwaysAwake: true })
  );
  kiteAccent.rotation.z = Math.PI / 4;
  kiteAccent.position.set(0, 0.12, 0.02);
  const sparV = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.2, 0.04), woodMat);
  const sparH = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.05, 0.04), woodMat);
  sparH.position.y = 0.12;
  addInkOutline(kiteMesh, 0.025);
  kiteGroup.add(kiteMesh, kiteAccent, sparV, sparH);

  // Flowing tail bows
  const tailBows = [];
  for (let b = 0; b < 6; b++) {
    const bow = new THREE.Mesh(
      sculptBeveledBox(0.26, 0.12, 0.05, 0.015, 0.004, 680 + b),
      createGhibliMaterial({ color: b % 2 === 0 ? '#fff6df' : '#e6786b', alwaysAwake: true })
    );
    bow.position.set(0, -1.35 - b * 0.48, 0);
    kiteGroup.add(bow);
    tailBows.push(bow);
  }
  group.add(kiteGroup);

  // Kite tether string updated dynamically
  const stringGeo = new THREE.BufferGeometry().setFromPoints([kiteAnchor, kiteAnchor.clone().add(new THREE.Vector3(0, 1, 0))]);
  const stringLine = new THREE.Line(stringGeo, new THREE.LineBasicMaterial({ color: '#ede3cc', transparent: true, opacity: 0.72 }));
  group.add(stringLine);

  // Visible swirling wind ribbons (appear during Chapter 4 swipes!)
  const windRibbons = [];
  const ribbonMat = new THREE.MeshBasicMaterial({
    color: '#fffdf7',
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  for (let r = 0; r < 5; r++) {
    const rPts = [];
    for (let k = 0; k < 14; k++) {
      const t = k / 13;
      rPts.push(new THREE.Vector3((t - 0.5) * 8.0, Math.sin(t * Math.PI * 2 + r) * 0.9 + t * 2.4, Math.cos(t * Math.PI * 1.5 + r) * 1.2));
    }
    const rMesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rPts), 24, 0.06, 5, false), ribbonMat.clone());
    rMesh.position.set(1.5, 2.5 + r * 1.15, 1.5);
    group.add(rMesh);
    windRibbons.push({ mesh: rMesh, life: 0, phase: r * 1.4 });
  }

  let kiteAltitude = 0.0; // 0 resting -> 1 soaring high!
  let windGustBoost = 0.0;

  function triggerWindGust(boost = 0.34) {
    windGustBoost = Math.min(2.6, windGustBoost + 1.35);
    kiteAltitude = Math.min(1.0, kiteAltitude + boost);
    for (const rb of windRibbons) rb.life = 1.0;
  }

  function update(dt, time, isAwake) {
    windGustBoost = Math.max(0, windGustBoost - dt * 1.15);
    const targetAlt = isAwake ? 1.0 : kiteAltitude;
    // Gentle drift down only slightly if not awake yet (never resets completely so zero frustration!)
    if (!isAwake && kiteAltitude > 0.06 && windGustBoost <= 0.05) {
      kiteAltitude = Math.max(0.06, kiteAltitude - dt * 0.03);
    }

    const spinSpeed = (isAwake ? 0.95 : 0.14) + windGustBoost * 1.45;
    sailHub.rotation.z -= dt * spinSpeed;

    // Position kite along an uplifting wind arc
    const alt = isAwake ? 1.0 : targetAlt;
    const kx = kiteAnchor.x + 0.65 + alt * 2.8 + Math.sin(time * 1.7) * (0.25 + alt * 0.75);
    const ky = kiteAnchor.y + 0.45 + alt * 7.8 + Math.cos(time * 2.1) * (0.1 + alt * 0.45);
    const kz = kiteAnchor.z - 0.25 - alt * 2.1 + Math.sin(time * 1.3) * 0.45;
    kiteGroup.position.set(kx, ky, kz);
    kiteGroup.rotation.set(
      THREE.MathUtils.lerp(-1.15, -0.32, alt) + Math.sin(time * 2.5) * 0.1,
      0.55 + Math.cos(time * 1.4) * 0.18,
      Math.sin(time * 2.2) * (0.12 + alt * 0.18)
    );
    tailBows.forEach((bow, idx) => {
      bow.position.x = Math.sin(time * (4.5 + windGustBoost * 2.0) - idx * 0.7) * (0.18 + idx * 0.09);
      bow.rotation.z = Math.cos(time * 4.5 - idx * 0.7) * 0.45;
    });

    // Update string curve
    const strPos = stringGeo.attributes.position;
    strPos.setXYZ(0, kiteAnchor.x, kiteAnchor.y, kiteAnchor.z);
    strPos.setXYZ(1, kx, ky - 0.2, kz);
    strPos.needsUpdate = true;

    // Animate swirling wind ribbons
    for (const rb of windRibbons) {
      if (rb.life > 0) {
        rb.life = Math.max(0, rb.life - dt * 0.95);
        rb.mesh.material.opacity = Math.sin(rb.life * Math.PI) * 0.65;
        rb.mesh.position.x = -1.0 + (1.0 - rb.life) * 5.2;
        rb.mesh.rotation.y = Math.sin(time * 2.0 + rb.phase) * 0.25;
      } else {
        rb.mesh.material.opacity = 0;
      }
    }

    // Drifting dandelion seeds
    const driftMul = (isAwake ? 1.0 : 0.25) + windGustBoost * 1.4;
    for (const sd of dandelionSeeds) {
      sd.x += sd.speed * driftMul * dt;
      sd.y += Math.sin(time * 1.5 + sd.phase) * 0.25 * dt;
      if (sd.x > 8.5) {
        sd.x = -7.5;
        sd.y = 1.6 + Math.random() * 4.8;
      }
      sd.sprite.position.set(sd.x, sd.y, sd.z + Math.cos(time + sd.phase) * 0.4);
      sd.sprite.material.opacity = isAwake || windGustBoost > 0.1 ? 0.75 : 0.18;
    }
  }

  return {
    group,
    sculpted,
    kiteGroup,
    triggerWindGust,
    getKiteAltitude() { return kiteAltitude; },
    setKiteAltitude(v) { kiteAltitude = THREE.MathUtils.clamp(v, 0, 1); },
    getHeight: sculpted.getHeight,
    update,
  };
}

// ============================================================================
// ISLAND 5: SKY STATION, ELEVATED VIADUCT & LITTLE SKY TRAIN (Stasiun Langit)
// ============================================================================

function buildSkyStationAndTrain(scene) {
  const meta = ISLANDS_META[4];
  const { group, sculpted } = buildIslandBase(meta, 505, {
    domeHeight: 0.85,
    hillAmp: 0.36,
    grassLight: '#9bc96d',
    grassMid: '#72a354',
    mossEdge: '#54804b',
  });
  scene.add(group);

  const stoneMat = createGhibliMaterial({ color: '#c4b8a8', map: TEXTURES.stone, rimStrength: 0.28 });
  const woodMat = createGhibliMaterial({ color: '#8f6040', map: TEXTURES.wood, rimStrength: 0.28 });
  const ironMat = createGhibliMaterial({ color: '#45515e', rimStrength: 0.38 });
  const roofMat = createGhibliMaterial({ color: '#58788a', map: TEXTURES.shingle, repeatX: 2.2, repeatY: 1.5, rimStrength: 0.4 });
  const creamMat = createGhibliMaterial({ color: '#fbf3e0', map: TEXTURES.stucco, rimStrength: 0.32 });

  const py = sculpted.getHeight(0, 0) - 0.05;

  // Raised Storybook Railway Platform
  const platformGroup = new THREE.Group();
  platformGroup.position.set(-0.6, py, -1.2);
  platformGroup.rotation.y = 0.34;
  group.add(platformGroup);

  const platDeck = new THREE.Mesh(sculptBeveledBox(7.8, 0.72, 3.35, 0.06, 0.02, 701), stoneMat);
  platDeck.position.y = 0.36;
  addInkOutline(platDeck, 0.028);
  platformGroup.add(platDeck);

  // Canopy pillars & scalloped storybook awning roof
  [-2.9, 0.0, 2.9].forEach((px, idx) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 2.85, 8), ironMat);
    post.position.set(px, 2.05, -0.75);
    addInkOutline(post, 0.016, '#202630');
    platformGroup.add(post);
  });
  const awning = new THREE.Mesh(sculptStorybookRoof(3.15, 7.6, 0.88, 0.08, 0.32), roofMat);
  awning.rotation.y = Math.PI / 2;
  awning.position.set(0, 3.25, -0.25);
  addInkOutline(awning, 0.028, '#23303d');
  platformGroup.add(awning);

  // Station Ticket Booth / Little Waiting Wall + Painted Station Clock!
  const booth = new THREE.Mesh(sculptBeveledBox(2.2, 2.45, 1.35, 0.05, 0.015, 710), creamMat);
  booth.position.set(-1.6, 1.9, -0.95);
  addInkOutline(booth, 0.025);
  const boothWin = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 0.82),
    createGhibliMaterial({ color: '#ffe59c', emissive: '#ffbc58', emissiveIntensity: 1.75, emissiveAwakeOnly: true })
  );
  boothWin.position.set(-1.6, 2.15, -0.25);
  platformGroup.add(booth, boothWin);

  // Hanging Painted Station Clock
  const clockTex = createCanvasTexture(128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#fff9eb';
    ctx.beginPath(); ctx.arc(64, 64, 58, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#3c2b21'; ctx.lineWidth = 6; ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(64 + Math.cos(a) * 42, 64 + Math.sin(a) * 42);
      ctx.lineTo(64 + Math.cos(a) * 50, 64 + Math.sin(a) * 50);
      ctx.lineWidth = i % 3 === 0 ? 4 : 2;
      ctx.stroke();
    }
    ctx.lineCap = 'round';
    ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(64, 64); ctx.lineTo(64, 30); ctx.stroke();
    ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(64, 64); ctx.lineTo(88, 54); ctx.stroke();
  }, { clamp: true });
  const clockFace = new THREE.Mesh(new THREE.CircleGeometry(0.45, 18), createGhibliMaterial({ color: '#ffffff', map: clockTex, alwaysAwake: true }));
  clockFace.position.set(1.2, 2.85, 0.72);
  const clockRim = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.06, 7, 18), createGhibliMaterial({ color: '#d8a654' }));
  clockRim.position.set(1.2, 2.85, 0.72);
  platformGroup.add(clockFace, clockRim);

  // Wooden waiting bench & vintage leather suitcase
  const benchSeat = new THREE.Mesh(sculptBeveledBox(1.85, 0.14, 0.56, 0.025, 0.008, 715), woodMat);
  benchSeat.position.set(1.55, 1.15, -0.58);
  const benchBack = new THREE.Mesh(sculptBeveledBox(1.85, 0.45, 0.1, 0.02, 0.008, 716), woodMat);
  benchBack.position.set(1.55, 1.48, -0.82);
  const suitcase = new THREE.Mesh(sculptBeveledBox(0.62, 0.42, 0.28, 0.03, 0.01, 717), createGhibliMaterial({ color: '#b56342', map: TEXTURES.wood }));
  suitcase.position.set(2.75, 0.94, -0.45);
  suitcase.rotation.y = -0.35;
  addInkOutline(suitcase, 0.016);
  platformGroup.add(benchSeat, benchBack, suitcase);

  // Glowing Brass Station Lamps on both ends of platform
  [-3.35, 3.35].forEach((lx, idx) => {
    const lPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 2.3, 6), ironMat);
    lPost.position.set(lx, 1.85, 1.05);
    const lOrb = new THREE.Mesh(
      sculptOrganicBlob(0.24, 1, 720 + idx, 0.06),
      createGhibliMaterial({ color: '#fff0c4', emissive: '#ffbd55', emissiveIntensity: 2.0, emissiveAwakeOnly: true })
    );
    lOrb.position.set(lx, 3.05, 1.05);
    platformGroup.add(lPost, lOrb);
  });

  // Semaphore Signal Arm (swings up green when train wakes!)
  const semPost = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.09, 3.8, 6), ironMat);
  semPost.position.set(4.15, 2.15, 1.35);
  const semArm = new THREE.Mesh(sculptBeveledBox(1.15, 0.22, 0.08, 0.02, 0.005, 725), createGhibliMaterial({ color: '#d8584a' }));
  semArm.geometry.translate(0.45, 0, 0);
  semArm.position.set(4.15, 3.72, 1.42);
  platformGroup.add(semPost, semArm);

  // Cute Ghibli trees & meadow grass tufts around Sky Station platform
  const stTrees = [
    { x: -5.4, z: -3.2, s: 1.02, seed: 731, col: '#69a654', hi: '#a7d670' },
    { x: 4.8, z: -4.4, s: 0.92, seed: 732, col: '#5c9a52', hi: '#9bd06c' },
  ];
  stTrees.forEach((t) => {
    const tr = buildMiniGhibliTree(t.seed, t.s, 4, t.col, t.hi);
    tr.position.set(t.x, sculpted.getHeight(t.x, t.z) - 0.05, t.z);
    group.add(tr);
  });
  const stRng = createRng(735);
  const stGrass = new THREE.InstancedMesh(createCurvedBladeGeometry(0.54, 0.11), createInstancedGrassMaterial('#5a9346', '#b1da70', 0.9), 480);
  const stDummy = new THREE.Object3D();
  let stGp = 0;
  for (let a = 0; a < 1100 && stGp < 480; a++) {
    const ang = stRng() * Math.PI * 2;
    const rad = Math.sqrt(stRng()) * (sculpted.getEdgeRadius(ang) - 0.7);
    const lx = Math.cos(ang) * rad, lz = Math.sin(ang) * rad;
    if (Math.abs(lx + 0.6) < 4.5 && Math.abs(lz + 1.2) < 2.6) continue;
    stDummy.position.set(lx, sculpted.getHeight(lx, lz) - 0.03, lz);
    stDummy.rotation.set(0, stRng() * Math.PI * 2, 0);
    const s = 0.7 + stRng() * 0.75;
    stDummy.scale.set(s, s, s);
    stDummy.updateMatrix();
    stGrass.setMatrixAt(stGp++, stDummy.matrix);
  }
  stGrass.count = stGp;
  stGrass.instanceMatrix.needsUpdate = true;
  group.add(stGrass);

  // ---- SWEEPING ELEVATED FLOATING SKY RAILWAY TRACK (looping between all islands!) ----
  const trackPoints = [
    new THREE.Vector3(-17.4, meta.pos.y + py + 0.65, 17.55), // Glides cleanly alongside Sky Station platform front!
    new THREE.Vector3(-6.0, 2.8, 18.8),
    new THREE.Vector3(8.5, 4.4, 21.8),
    new THREE.Vector3(24.5, 6.2, 18.0),   // Curves around Windmill Hill
    new THREE.Vector3(28.0, 4.8, 2.0),
    new THREE.Vector3(26.5, 4.2, -16.5),  // Sweeps past Water Garden
    new THREE.Vector3(12.5, 9.2, -23.5),  // Climbs gracefully near Starlight Peak!
    new THREE.Vector3(-12.5, 9.0, -23.0),
    new THREE.Vector3(-28.5, 5.4, -14.0), // Sweeps around Great Tree
    new THREE.Vector3(-28.0, 3.6, 4.5),
  ];
  const trackCurve = new THREE.CatmullRomCurve3(trackPoints, true, 'catmullrom', 0.45);
  const trackGroup = new THREE.Group();
  scene.add(trackGroup);

  const railMat = createGhibliMaterial({ color: '#d4a962', rimStrength: 0.45 });
  const sleeperMat = createGhibliMaterial({ color: '#7a5236', map: TEXTURES.wood, rimStrength: 0.25 });

  // Build paired rails offset left/right of spline
  const railDivs = 160;
  const leftPts = [], rightPts = [];
  const upVec = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < railDivs; i++) {
    const t = i / railDivs;
    const p = trackCurve.getPointAt(t);
    const tang = trackCurve.getTangentAt(t).normalize();
    const right = new THREE.Vector3().crossVectors(tang, upVec).normalize();
    leftPts.push(p.clone().addScaledVector(right, -0.44));
    rightPts.push(p.clone().addScaledVector(right, 0.44));
  }
  const railL = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(leftPts, true), 160, 0.065, 5, true), railMat);
  const railR = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rightPts, true), 160, 0.065, 5, true), railMat);
  trackGroup.add(railL, railR);

  // Instanced Wooden Sleepers along the entire sky railway!
  const sleeperCount = 150;
  const sleeperGeo = sculptBeveledBox(1.38, 0.14, 0.28, 0.02, 0.005, 740);
  const sleeperInst = new THREE.InstancedMesh(sleeperGeo, sleeperMat, sleeperCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < sleeperCount; i++) {
    const t = i / sleeperCount;
    const p = trackCurve.getPointAt(t);
    const tang = trackCurve.getTangentAt(t).normalize();
    dummy.position.set(p.x, p.y - 0.08, p.z);
    dummy.lookAt(p.clone().add(tang));
    dummy.updateMatrix();
    sleeperInst.setMatrixAt(i, dummy.matrix);
  }
  sleeperInst.instanceMatrix.needsUpdate = true;
  trackGroup.add(sleeperInst);

  // ---- THE LITTLE GHIBLI SKY TRAIN (Locomotive + Cozy Coach + Celebration Banner!) ----
  const locoGroup = new THREE.Group();
  const coachGroup = new THREE.Group();
  scene.add(locoGroup, coachGroup);

  const locoRedMat = createGhibliMaterial({ color: '#c44b42', rimStrength: 0.42, alwaysAwake: false });
  const locoGreenMat = createGhibliMaterial({ color: '#467058', rimStrength: 0.36 });
  const brassMat = createGhibliMaterial({ color: '#e6b85c', rimStrength: 0.55 });
  const trainDarkMat = createGhibliMaterial({ color: '#383d46', rimStrength: 0.32 });
  const coachCreamMat = createGhibliMaterial({ color: '#f9ecd2', map: TEXTURES.stucco, rimStrength: 0.35 });
  const coachWinMat = createGhibliMaterial({ color: '#ffe8a8', emissive: '#ffbe55', emissiveIntensity: 1.9, emissiveAwakeOnly: true });

  // Locomotive chassis, boiler, flared chimney, brass dome, cab & headlamp
  const lChassis = new THREE.Mesh(sculptBeveledBox(1.35, 0.32, 3.05, 0.04, 0.01, 750), trainDarkMat);
  lChassis.position.y = 0.44;
  const lBoiler = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.58, 1.75, 14), locoGreenMat);
  lBoiler.rotation.x = Math.PI / 2;
  lBoiler.position.set(0, 1.05, 0.48);
  addInkOutline(lBoiler, 0.025);
  const lBand1 = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.045, 6, 16), brassMat);
  lBand1.position.set(0, 1.05, 0.15);
  const lBand2 = lBand1.clone();
  lBand2.position.z = 0.85;
  const lFunnel = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.15, 0.85, 10), trainDarkMat);
  lFunnel.position.set(0, 1.82, 0.92);
  addInkOutline(lFunnel, 0.02);
  const lDome = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), brassMat);
  lDome.position.set(0, 1.56, 0.25);
  const lCab = new THREE.Mesh(sculptBeveledBox(1.32, 1.38, 1.12, 0.05, 0.01, 752), locoRedMat);
  lCab.position.set(0, 1.25, -0.82);
  addInkOutline(lCab, 0.025);
  const lCabRoof = new THREE.Mesh(sculptBeveledBox(1.52, 0.16, 1.38, 0.04, 0.01, 753), trainDarkMat);
  lCabRoof.position.set(0, 2.0, -0.82);
  const lCabWin = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.56), coachWinMat);
  lCabWin.position.set(0.68, 1.44, -0.82);
  lCabWin.rotation.y = Math.PI / 2;
  const lCabWinL = lCabWin.clone();
  lCabWinL.position.x = -0.68;
  lCabWinL.rotation.y = -Math.PI / 2;
  const lHeadlamp = new THREE.Mesh(
    sculptOrganicBlob(0.22, 1, 754, 0.04),
    createGhibliMaterial({ color: '#fff6d0', emissive: '#ffd26b', emissiveIntensity: 2.6, emissiveAwakeOnly: true })
  );
  lHeadlamp.position.set(0, 1.15, 1.42);
  const lCowcatcher = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.55, 4), locoRedMat);
  lCowcatcher.rotation.set(Math.PI / 2, Math.PI / 4, 0);
  lCowcatcher.position.set(0, 0.36, 1.62);
  locoGroup.add(lChassis, lBoiler, lBand1, lBand2, lFunnel, lDome, lCab, lCabRoof, lCabWin, lCabWinL, lHeadlamp, lCowcatcher);

  // Wheels on loco
  const wheels = [];
  [-0.95, 0.0, 0.92].forEach((wz) => {
    [-0.68, 0.68].forEach((wx) => {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.12, 12), locoRedMat);
      w.rotation.z = Math.PI / 2;
      w.position.set(wx, 0.32, wz);
      locoGroup.add(w);
      wheels.push(w);
    });
  });

  // Cozy Passenger Coach behind locomotive
  const cChassis = new THREE.Mesh(sculptBeveledBox(1.36, 0.28, 3.15, 0.04, 0.01, 760), trainDarkMat);
  cChassis.position.y = 0.42;
  const cLower = new THREE.Mesh(sculptBeveledBox(1.34, 0.65, 2.95, 0.04, 0.01, 761), locoRedMat);
  cLower.position.y = 0.85;
  const cUpper = new THREE.Mesh(sculptBeveledBox(1.32, 0.72, 2.92, 0.04, 0.01, 762), coachCreamMat);
  cUpper.position.y = 1.48;
  addInkOutline(cUpper, 0.022);
  const cRoof = new THREE.Mesh(sculptStorybookRoof(1.52, 3.25, 0.38, 0.04, 0.16), roofMat);
  cRoof.position.y = 1.82;
  addInkOutline(cRoof, 0.022, '#23303d');
  coachGroup.add(cChassis, cLower, cUpper, cRoof);

  // Glowing Coach Windows along both sides
  [-0.88, 0, 0.88].forEach((wz) => {
    [-0.68, 0.68].forEach((wx) => {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.46), coachWinMat);
      win.position.set(wx, 1.48, wz);
      win.rotation.y = wx > 0 ? Math.PI / 2 : -Math.PI / 2;
      coachGroup.add(win);
    });
  });

  // Celebration Birthday Banner trailed behind the Sky Train in Chapter 8+!
  const bannerTex = createCanvasTexture(512, 128, (ctx, w, h) => {
    ctx.fillStyle = '#fbf3de';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = CONFIG.favorites.color;
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = '#b8423a';
    ctx.font = 'bold 42px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`Selamat Ulang Tahun, ${CONFIG.nickname}!`, w / 2, h / 2 + 2, w - 44);
  }, { clamp: true });
  const bannerMat = createGhibliMaterial({
    color: '#ffffff',
    map: bannerTex,
    emissive: '#ffd58c',
    emissiveIntensity: 0.45,
    side: THREE.DoubleSide,
    windAmp: 0.14,
    alwaysAwake: true,
  });
  const bannerMesh = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 1.35, 10, 2), bannerMat);
  bannerMesh.position.set(0, 1.55, -4.65);
  bannerMesh.rotation.y = Math.PI / 2;
  bannerMesh.visible = false;
  coachGroup.add(bannerMesh);

  // Train Steam Puff Pool
  const trainSteam = [];
  const steamGeo = sculptOrganicBlob(0.26, 1, 770, 0.16);
  for (let i = 0; i < 10; i++) {
    const sm = new THREE.Mesh(steamGeo, createGhibliMaterial({ color: '#ffffff', transparent: true, opacity: 0, alwaysAwake: true }));
    scene.add(sm);
    trainSteam.push({ mesh: sm, age: (i / 10) * 2.4, life: 2.4, origin: new THREE.Vector3() });
  }

  // ---- FLOATING LETTER LANTERNS FOR CHAPTER 5 (Spell CLEAN_NICKNAME!) ----
  const letterLanterns = [];
  const letters = CLEAN_NICKNAME.split('');
  letters.forEach((ch, idx) => {
    const tex = createCanvasTexture(128, 128, (ctx, w, h) => {
      const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
      g.addColorStop(0, '#fff9e6');
      g.addColorStop(0.7, '#fad38a');
      g.addColorStop(1, '#e59a4a');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#6c3e1c';
      ctx.lineWidth = 6;
      ctx.strokeRect(6, 6, w - 12, h - 12);
      ctx.fillStyle = '#3b2110';
      ctx.font = 'bold 74px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ch, 64, 68);
    }, { clamp: true });

    const lg = new THREE.Group();
    const ang = -0.8 + (idx / Math.max(1, letters.length - 1)) * 2.35;
    const rad = 2.6 + (idx % 2) * 2.15;
    const basePos = new THREE.Vector3(Math.cos(ang) * rad - 0.5, py + 2.75 + (idx % 3) * 0.72, Math.sin(ang) * rad - 0.6);
    lg.position.copy(basePos);

    const cardFrame = new THREE.Mesh(
      sculptBeveledBox(0.96, 1.0, 0.22, 0.05, 0.008, 780 + idx),
      createGhibliMaterial({ color: '#d89c4c', emissive: '#ffae42', emissiveIntensity: 0.35, alwaysAwake: true })
    );
    addInkOutline(cardFrame, 0.02, '#4a2b14');
    const faceMat = createGhibliMaterial({
      color: '#ffffff',
      map: tex,
      emissive: '#ffbe58',
      emissiveIntensity: 0.42,
      alwaysAwake: true,
      rimStrength: 0.25,
    });
    const cardFront = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.92), faceMat);
    cardFront.position.z = 0.125;
    const cardBack = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.92), faceMat);
    cardBack.position.z = -0.125;
    cardBack.rotation.y = Math.PI;
    const card = cardFront;
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: TEXTURES.softGlow,
      color: '#ffd884',
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }));
    halo.scale.set(2.0, 2.0, 1);

    const hitMesh = new THREE.Mesh(new THREE.SphereGeometry(1.1, 8, 8), new THREE.MeshBasicMaterial({ visible: false }));
    hitMesh.userData = { interactType: 'station_letter', letterIndex: idx, char: ch };
    lg.add(cardFrame, cardFront, cardBack, halo, hitMesh);
    group.add(lg);

    letterLanterns.push({
      id: idx,
      char: ch,
      group: lg,
      card,
      halo,
      hitMesh,
      basePos,
      collected: false,
      hintPulse: 0,
    });
  });

  let trainT = 0.0; // Starts parked right alongside Sky Station platform!
  let trainRunning = false;
  let trainSpeed = 0.0;

  function placeTrainAt(t) {
    const pLoco = trackCurve.getPointAt(t % 1);
    const tangLoco = trackCurve.getTangentAt(t % 1).normalize();
    locoGroup.position.copy(pLoco);
    locoGroup.lookAt(pLoco.clone().add(tangLoco));

    const coachT = (t - 0.022 + 1) % 1;
    const pCoach = trackCurve.getPointAt(coachT);
    const tangCoach = trackCurve.getTangentAt(coachT).normalize();
    coachGroup.position.copy(pCoach);
    coachGroup.lookAt(pCoach.clone().add(tangCoach));
  }
  placeTrainAt(0.0);

  function update(dt, time, isAwake, chapter5Active = false) {
    if (isAwake) trainRunning = true;
    const targetSpeed = trainRunning ? 0.026 : 0.0;
    trainSpeed = THREE.MathUtils.lerp(trainSpeed, targetSpeed, 1.0 - Math.exp(-1.5 * dt));

    if (trainSpeed > 0.0005) {
      trainT = (trainT + dt * trainSpeed) % 1.0;
      placeTrainAt(trainT);
      for (const w of wheels) w.rotation.x += dt * trainSpeed * 120.0;
    }

    // Semaphore lifts up cheerfully when awake!
    semArm.rotation.z = THREE.MathUtils.lerp(semArm.rotation.z, trainRunning ? 0.65 : -0.15, 1.0 - Math.exp(-3.0 * dt));

    // Train steam puffs from funnel!
    const funnelWorld = new THREE.Vector3(0, 2.25, 0.92).applyMatrix4(locoGroup.matrixWorld);
    for (const sp of trainSteam) {
      sp.age += dt * (trainRunning ? 1.35 : 0.45);
      if (sp.age >= sp.life) {
        sp.age -= sp.life;
        sp.origin.copy(funnelWorld);
      }
      const u = sp.age / sp.life;
      sp.mesh.position.set(sp.origin.x, sp.origin.y + u * 2.8, sp.origin.z);
      sp.mesh.scale.setScalar(0.35 + u * 1.45);
      const vis = trainRunning ? 0.68 : 0.14;
      sp.mesh.material.uniforms.uAlpha.value = Math.sin(Math.min(1, u * 4) * Math.PI * 0.5) * (1 - u) * vis;
    }

    // Floating letter lanterns bobbing during Chapter 5
    for (const ll of letterLanterns) {
      const show = chapter5Active && !ll.collected;
      ll.group.visible = show;
      if (!show) continue;
      ll.group.position.set(
        ll.basePos.x,
        ll.basePos.y + Math.sin(time * 2.1 + ll.id * 1.2) * 0.28,
        ll.basePos.z
      );
      ll.group.rotation.y = -0.68 + Math.sin(time * 1.1 + ll.id) * 0.2;
      const pulse = 1.0 + ll.hintPulse * (0.2 + 0.15 * Math.sin(time * 6.0));
      ll.group.scale.setScalar(pulse);
      ll.card.material.uniforms.uEmissiveIntensity.value = 0.45 + ll.hintPulse * 1.25;
      ll.halo.material.opacity = 0.32 + ll.hintPulse * 0.55;
    }
  }

  return {
    group,
    sculpted,
    trackCurve,
    locoGroup,
    coachGroup,
    bannerMesh,
    letterLanterns,
    startTrain() { trainRunning = true; },
    setBannerVisible(v) { bannerMesh.visible = v; },
    getTrainCameraPose() {
      const p = locoGroup.position.clone();
      const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(locoGroup.quaternion);
      const camPos = p.clone().addScaledVector(fwd, -3.4).add(new THREE.Vector3(0, 2.85, 0));
      const lookAt = p.clone().addScaledVector(fwd, 9.0).add(new THREE.Vector3(0, 1.35, 0));
      return { camPos, lookAt };
    },
    getHeight: sculpted.getHeight,
    update,
  };
}

// ============================================================================
// ISLAND 6: STARLIGHT PEAK — HIDDEN OBSERVATORY & BIRTHDAY FEAST TERRACE
// ============================================================================

function buildStarlightPeakIsland(scene) {
  const meta = ISLANDS_META[5];
  const { group, sculpted } = buildIslandBase(meta, 606, {
    domeHeight: 0.72,
    hillAmp: 0.25,
    grassLight: '#68997a',
    grassMid: '#4f7a68',
    mossEdge: '#3e625c',
    rockTint: '#a8b0c4',
  });
  scene.add(group);

  const stoneMat = createGhibliMaterial({ color: '#c8c4cf', map: TEXTURES.stone, rimStrength: 0.35 });
  const domeMat = createGhibliMaterial({ color: '#394f82', rimStrength: 0.52 });
  const brassMat = createGhibliMaterial({ color: '#ecc268', emissive: '#ffbe55', emissiveIntensity: 0.22, rimStrength: 0.58 });
  const woodMat = createGhibliMaterial({ color: '#8a5d3d', map: TEXTURES.wood, rimStrength: 0.26 });

  const cy = sculpted.getHeight(0, 0);

  // Carved Celestial Mosaic Terrace Amphitheater
  const mosaicTex = createCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#d4d0c8';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#c89b4b';
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(256, 256, 232, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(256, 256, 165, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#d4a652';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(256, 256);
      ctx.lineTo(256 + Math.cos(a) * 215, 256 + Math.sin(a) * 215);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(256 + Math.cos(a) * 195, 256 + Math.sin(a) * 195, 10, 0, Math.PI * 2);
      ctx.fill();
    }
  }, { clamp: true });

  const terrace = new THREE.Mesh(
    new THREE.CylinderGeometry(5.6, 6.0, 0.42, 28),
    createGhibliMaterial({ color: '#ffffff', map: mosaicTex, rimStrength: 0.35 })
  );
  terrace.position.y = cy + 0.15;
  addInkOutline(terrace, 0.028, '#2d2c3a');
  group.add(terrace);

  // Domed Brass-and-Indigo Observatory Tower at back edge of terrace
  const obsGroup = new THREE.Group();
  obsGroup.position.set(-2.6, cy + 0.32, -3.5);
  obsGroup.rotation.y = 0.45;
  group.add(obsGroup);

  const obsBase = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 2.02, 3.35, 16), stoneMat);
  obsBase.position.y = 1.65;
  addInkOutline(obsBase, 0.032, '#282c3e');
  const obsCollar = new THREE.Mesh(new THREE.TorusGeometry(1.82, 0.14, 8, 20), brassMat);
  obsCollar.rotation.x = Math.PI / 2;
  obsCollar.position.y = 3.32;
  const obsDome = new THREE.Mesh(new THREE.SphereGeometry(1.78, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.54), domeMat);
  obsDome.position.y = 3.3;
  addInkOutline(obsDome, 0.032, '#1d2740');

  // Protruding Brass Telescope peering into the starry sky!
  const telescope = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 2.55, 12), brassMat);
  telescope.position.set(0.3, 4.45, 1.45);
  telescope.rotation.x = 0.88;
  addInkOutline(telescope, 0.02, '#402c16');
  const lens = new THREE.Mesh(
    new THREE.CircleGeometry(0.26, 12),
    createGhibliMaterial({ color: '#a8dcff', emissive: '#88ccff', emissiveIntensity: 1.4, alwaysAwake: true })
  );
  lens.position.set(0.3, 5.26, 2.44);
  lens.rotation.x = -0.68;

  // Rotating Brass Celestial Astrolabe Rings crowning the observatory!
  const astroPivot = new THREE.Group();
  astroPivot.position.set(0, 5.85, 0);
  const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.06, 7, 24), brassMat);
  const ringB = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.055, 7, 24), brassMat);
  ringB.rotation.y = Math.PI / 2;
  const starCore = new THREE.Mesh(
    sculptOrganicBlob(0.24, 1, 801, 0.18),
    createGhibliMaterial({ color: '#fff8d4', emissive: '#ffd468', emissiveIntensity: 2.3, alwaysAwake: true })
  );
  astroPivot.add(ringA, ringB, starCore);
  obsGroup.add(obsBase, obsCollar, obsDome, telescope, lens, astroPivot);

  // Warm Festoon String Lights encircling Starlight Peak
  const festoonPosts = 7;
  const postTops = [];
  for (let i = 0; i < festoonPosts; i++) {
    const a = -0.6 + (i / (festoonPosts - 1)) * Math.PI * 1.45;
    const px = Math.cos(a) * 5.25;
    const pz = Math.sin(a) * 5.25;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.09, 2.55, 6), woodMat);
    post.position.set(px, cy + 1.45, pz);
    group.add(post);
    postTops.push(new THREE.Vector3(px, cy + 2.68, pz));
  }
  const bulbMat = createGhibliMaterial({ color: '#fff2c4', emissive: '#ffbe55', emissiveIntensity: 2.1, alwaysAwake: true });
  for (let i = 0; i < postTops.length - 1; i++) {
    const pA = postTops[i], pB = postTops[i + 1];
    const mid = pA.clone().lerp(pB, 0.5);
    mid.y -= 0.42;
    const c = new THREE.CatmullRomCurve3([pA, mid, pB]);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(c, 12, 0.02, 4, false), createGhibliMaterial({ color: '#3b2e26' })));
    for (let b = 1; b <= 3; b++) {
      const bp = c.getPointAt(b / 4);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), bulbMat);
      bulb.position.copy(bp).add(new THREE.Vector3(0, -0.09, 0));
      group.add(bulb);
    }
  }

  // ---- FEAST TABLE & DETAILED 3-TIER BIRTHDAY CAKE WITH [AGE] TOPPER ----
  const feastGroup = new THREE.Group();
  feastGroup.position.set(0.55, cy + 0.36, 0.75);
  feastGroup.visible = false; // Appears in Chapter 6+!
  group.add(feastGroup);

  const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.08, 0.18, 22), woodMat);
  tableTop.position.y = 0.92;
  const tablecloth = new THREE.Mesh(
    new THREE.CylinderGeometry(2.18, 2.32, 0.42, 22, 1, true),
    createGhibliMaterial({ color: '#fbf3e0', side: THREE.DoubleSide, rimStrength: 0.35 })
  );
  tablecloth.position.y = 0.78;
  const tablePed = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.85, 0.92, 12), woodMat);
  tablePed.position.y = 0.46;
  addInkOutline(tableTop, 0.02);
  feastGroup.add(tableTop, tablecloth, tablePed);

  // Cake Stand + Detailed 3-Tier Frosted Cake
  const cakeGroup = new THREE.Group();
  cakeGroup.position.y = 1.02;
  feastGroup.add(cakeGroup);

  const stand = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 0.65, 0.24, 18), brassMat);
  stand.position.y = 0.12;
  cakeGroup.add(stand);

  const frostCream = createGhibliMaterial({ color: '#fff8ec', emissive: '#ffdfab', emissiveIntensity: 0.34, rimStrength: 0.45, alwaysAwake: true });
  const frostBerry = createGhibliMaterial({ color: '#f9b6c6', emissive: '#ffadc0', emissiveIntensity: 0.28, rimStrength: 0.45, alwaysAwake: true });
  const ribbonMat = createGhibliMaterial({ color: CONFIG.favorites.color, emissive: CONFIG.favorites.color, emissiveIntensity: 0.22, rimStrength: 0.45, alwaysAwake: true });
  const berryMat = createGhibliMaterial({ color: '#e34c4c', emissive: '#ff5c5c', emissiveIntensity: 0.18, rimStrength: 0.55, alwaysAwake: true });

  const tiers = [
    { r: 1.24, h: 0.66, y: 0.55, mat: frostCream },
    { r: 0.90, h: 0.58, y: 1.15, mat: frostBerry },
    { r: 0.58, h: 0.50, y: 1.66, mat: frostCream },
  ];
  const cakeDecorations = []; // Appear dynamically during Chapter 6 Feast!
  tiers.forEach((t, ti) => {
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(t.r, t.r * 1.04, t.h, 22), t.mat);
    cyl.position.y = t.y;
    addInkOutline(cyl, 0.02, '#5c3c34');
    const rib = new THREE.Mesh(new THREE.TorusGeometry(t.r * 1.01, 0.055, 7, 24), ribbonMat);
    rib.rotation.x = Math.PI / 2;
    rib.position.y = t.y - t.h * 0.42;
    cakeGroup.add(cyl, rib);

    // Scalloped frosting pearls & strawberries around each tier rim
    const count = 10 - ti * 2;
    for (let k = 0; k < count; k++) {
      const a = (k / count) * Math.PI * 2;
      const dec = new THREE.Mesh(
        sculptOrganicBlob(0.11, 1, 820 + ti * 20 + k, 0.14),
        k % 2 === 0 ? berryMat : frostCream
      );
      dec.position.set(Math.cos(a) * (t.r * 0.88), t.y + t.h * 0.52, Math.sin(a) * (t.r * 0.88));
      cakeGroup.add(dec);
      cakeDecorations.push(dec);
    }
  });

  // Sculpted Golden Emblem Topper displaying CONFIG.age (or a painted heart emblem when age is omitted)
  const ageTex = createCanvasTexture(256, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(128, 128, 14, 128, 128, 118);
    g.addColorStop(0, '#fffdf5');
    g.addColorStop(0.75, '#fbe8be');
    g.addColorStop(1, '#e6b252');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(128, 128, 114, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#b56c24'; ctx.lineWidth = 14; ctx.stroke();
    ctx.strokeStyle = '#5c2614'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(128, 128, 96, 0, Math.PI * 2); ctx.stroke();
    if (CONFIG.age !== null && CONFIG.age !== undefined && String(CONFIG.age).trim() !== '') {
      ctx.fillStyle = '#4a1b0e';
      ctx.font = 'bold 126px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(CONFIG.age), 128, 136);
    } else {
      ctx.beginPath();
      ctx.moveTo(128, 102);
      ctx.bezierCurveTo(128, 72, 186, 72, 186, 114);
      ctx.bezierCurveTo(186, 148, 146, 170, 128, 190);
      ctx.bezierCurveTo(110, 170, 70, 148, 70, 114);
      ctx.bezierCurveTo(70, 72, 128, 72, 128, 102);
      ctx.closePath();
      ctx.fillStyle = '#b83b36';
      ctx.fill();
      ctx.strokeStyle = '#5c2614';
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 240, 224, 0.45)';
      ctx.beginPath();
      ctx.ellipse(98, 108, 12, 7, -0.55, 0, Math.PI * 2);
      ctx.fill();
    }
  }, { clamp: true });

  const topperGroup = new THREE.Group();
  topperGroup.position.set(0, 2.52, 0);
  const topperStick = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.65, 6), brassMat);
  topperStick.position.y = -0.3;
  const topperDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.45, 0.1, 20),
    createGhibliMaterial({ color: '#e6b252', emissive: '#e6a844', emissiveIntensity: 0.16, alwaysAwake: true })
  );
  topperDisc.rotation.x = Math.PI / 2;
  const topperFront = new THREE.Mesh(new THREE.CircleGeometry(0.44, 20), createGhibliMaterial({ color: '#ffffff', map: ageTex, emissive: '#ffe4aa', emissiveIntensity: 0.12, alwaysAwake: true }));
  topperFront.position.z = 0.062;
  const topperBack = topperFront.clone();
  topperBack.position.z = -0.062;
  topperBack.rotation.y = Math.PI;
  topperGroup.rotation.y = 0.58;
  topperGroup.add(topperStick, topperDisc, topperFront, topperBack);
  cakeGroup.add(topperGroup);

  // 7 Flickering Birthday Candles + Smoke Wisps (light one-by-one in Ch 6, blow out in Ch 7!)
  const candles = [];
  const candleColors = ['#f6b3c6', '#a8d5f2', '#ffe08a', '#b6e2a1', '#f7be8b', '#d9b8f5', '#f5a8a0'];
  const flameGeo = sculptOrganicBlob(0.085, 1, 860, 0.12, [0.75, 1.65, 0.75]);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.25;
    const rad = i < 4 ? 0.72 : 0.42;
    const cy0 = i < 4 ? 1.44 : 1.91;
    const cg = new THREE.Group();
    cg.position.set(Math.cos(a) * rad, cy0, Math.sin(a) * rad);

    const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.44, 8), createGhibliMaterial({ color: candleColors[i], alwaysAwake: true }));
    wax.position.y = 0.22;
    const flameMat = createGhibliMaterial({ color: '#fff9cc', emissive: '#ffae38', emissiveIntensity: 2.8, alwaysAwake: true });
    const flame = new THREE.Mesh(flameGeo, flameMat);
    flame.position.y = 0.55;
    flame.visible = false;
    const flameHalo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: TEXTURES.softGlow,
      color: '#ffcf6b',
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }));
    flameHalo.position.y = 0.56;
    flameHalo.scale.set(0.9, 0.9, 1);

    const smokeWisp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: TEXTURES.smoke,
      color: '#e8eef5',
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    }));
    smokeWisp.position.y = 0.6;
    smokeWisp.scale.set(0.4, 0.4, 1);

    cg.add(wax, flame, flameHalo, smokeWisp);
    cakeGroup.add(cg);
    candles.push({ group: cg, flame, flameHalo, smokeWisp, lit: false, smokeAge: 0, blowBend: 0 });
  }

  // Hidden mist veil until Finale reveals Starlight Peak!
  let revealed = false;
  let revealProgress = 0.0;
  group.visible = false;

  function setRevealed(show, immediate = false) {
    revealed = show;
    if (show) group.visible = true;
    if (immediate) {
      revealProgress = show ? 1.0 : 0.0;
      group.position.y = meta.pos.y - (1.0 - revealProgress) * 14.0;
      group.scale.setScalar(Math.max(0.01, revealProgress));
      group.visible = show;
    }
  }

  function update(dt, time, blowIntensity = 0) {
    if (revealed && revealProgress < 1.0) {
      revealProgress = Math.min(1.0, revealProgress + dt * 0.42);
      const ease = 1.0 - Math.pow(1.0 - revealProgress, 3);
      group.position.y = meta.pos.y - (1.0 - ease) * 14.0;
      group.scale.setScalar(0.15 + ease * 0.85);
    }
    if (!group.visible) return;

    ringA.rotation.x = time * 0.45;
    ringA.rotation.y = time * 0.32;
    ringB.rotation.z = -time * 0.55;
    topperGroup.rotation.y = 0.58 + Math.sin(time * 0.9) * 0.22;

    // Candle flames flicker & bend during breath blow!
    candles.forEach((c, idx) => {
      if (c.lit) {
        c.flame.visible = true;
        const flick = 0.88 + Math.sin(time * 13.0 + idx * 2.1) * 0.14;
        const shrink = Math.max(0.25, 1.0 - blowIntensity * 0.72);
        c.flame.scale.set(flick * shrink, (1.0 + Math.cos(time * 11 + idx) * 0.12) * shrink, flick * shrink);
        c.flame.rotation.z = -blowIntensity * 0.85 + Math.sin(time * 9 + idx) * 0.08;
        c.flameHalo.material.opacity = 0.72 * shrink * flick;
        c.smokeWisp.material.opacity = 0;
      } else {
        c.flame.visible = false;
        c.flameHalo.material.opacity = 0;
        if (c.smokeAge > 0 && c.smokeAge < 2.8) {
          c.smokeAge += dt;
          const u = c.smokeAge / 2.8;
          c.smokeWisp.position.set(Math.sin(u * 5 + idx) * 0.14, 0.58 + u * 1.4, 0);
          c.smokeWisp.scale.setScalar(0.32 + u * 0.95);
          c.smokeWisp.material.opacity = Math.sin(Math.min(1, u * 4) * Math.PI * 0.5) * (1 - u) * 0.65;
        } else {
          c.smokeWisp.material.opacity = 0;
        }
      }
    });
  }

  return {
    group,
    sculpted,
    feastGroup,
    cakeGroup,
    cakeDecorations,
    candles,
    topperWorldPos: new THREE.Vector3(0.55, cy + 3.85, 0.75).add(meta.pos),
    setRevealed,
    lightCandle(idx) {
      if (candles[idx]) { candles[idx].lit = true; candles[idx].smokeAge = 0; }
    },
    extinguishAllCandles() {
      candles.forEach((c) => { if (c.lit) { c.lit = false; c.smokeAge = 0.01; } });
    },
    getHeight: sculpted.getHeight,
    update,
  };
}

// ============================================================================
// 5 PROGRESSIVE CATENARY ROPE / STARLIGHT BRIDGES
// ============================================================================

function buildArchipelagoBridges(scene) {
  const bridges = [];
  const pairs = [
    { from: 0, to: 1, starlight: false }, // Home -> Great Tree
    { from: 0, to: 2, starlight: false }, // Home -> Water Garden
    { from: 0, to: 3, starlight: false }, // Home -> Windmill Hill
    { from: 0, to: 4, starlight: false }, // Home -> Sky Station
    { from: 0, to: 5, starlight: true },  // Home -> Starlight Peak (luminous!)
  ];

  const woodMat = createGhibliMaterial({ color: '#9c6e46', map: TEXTURES.wood, rimStrength: 0.3, alwaysAwake: true });
  const starPlankMat = createGhibliMaterial({
    color: '#ffe8b5',
    emissive: '#ffbf58',
    emissiveIntensity: 0.85,
    alwaysAwake: true,
    rimStrength: 0.6,
  });
  const ropeMat = createGhibliMaterial({ color: '#d8c298', alwaysAwake: true });

  pairs.forEach((pair, bIdx) => {
    const mA = ISLANDS_META[pair.from];
    const mB = ISLANDS_META[pair.to];
    const dir = mB.pos.clone().sub(mA.pos);
    const flatDir = new THREE.Vector3(dir.x, 0, dir.z).normalize();
    const start = mA.pos.clone().addScaledVector(flatDir, mA.radius * 0.88);
    start.y += 0.35;
    const end = mB.pos.clone().addScaledVector(flatDir, -mB.radius * 0.88);
    end.y += 0.35;

    const mid = start.clone().lerp(end, 0.5);
    mid.y -= pair.starlight ? -1.4 : 1.55; // Starlight bridge arches slightly upward magically!

    const curve = new THREE.CatmullRomCurve3([start, mid, end]);
    const bridgeGroup = new THREE.Group();
    scene.add(bridgeGroup);

    const plankCount = pair.starlight ? 26 : 18;
    const planks = [];
    const leftPts = [], rightPts = [];
    const up = new THREE.Vector3(0, 1, 0);

    for (let i = 0; i < plankCount; i++) {
      const t = i / (plankCount - 1);
      const pt = curve.getPointAt(t);
      const tang = curve.getTangentAt(t).normalize();
      const right = new THREE.Vector3().crossVectors(tang, up).normalize();

      const plank = new THREE.Mesh(
        sculptBeveledBox(1.42, 0.12, 0.42, 0.02, 0.008, 900 + bIdx * 30 + i),
        pair.starlight ? starPlankMat : woodMat
      );
      plank.position.copy(pt);
      plank.lookAt(pt.clone().add(tang));
      plank.scale.setScalar(0.001);
      bridgeGroup.add(plank);
      planks.push(plank);

      leftPts.push(pt.clone().addScaledVector(right, -0.76).add(new THREE.Vector3(0, 0.82, 0)));
      rightPts.push(pt.clone().addScaledVector(right, 0.76).add(new THREE.Vector3(0, 0.82, 0)));
    }

    const ropeL = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(leftPts), 24, 0.045, 5, false), ropeMat);
    const ropeR = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rightPts), 24, 0.045, 5, false), ropeMat);
    ropeL.visible = false;
    ropeR.visible = false;
    bridgeGroup.add(ropeL, ropeR);

    // Anchor posts at both ends
    [0, plankCount - 1].forEach((endIdx) => {
      [leftPts[endIdx], rightPts[endIdx]].forEach((rp) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 1.35, 6), woodMat);
        post.position.set(rp.x, rp.y - 0.52, rp.z);
        bridgeGroup.add(post);
      });
    });

    bridgeGroup.visible = false;
    bridges.push({
      group: bridgeGroup,
      planks,
      ropeL,
      ropeR,
      progress: 0,
      target: 0,
    });
  });

  return {
    bridges,
    grow(idx, immediate = false) {
      const b = bridges[idx];
      if (!b) return;
      b.target = 1.0;
      b.group.visible = true;
      if (immediate) {
        b.progress = 1.0;
        b.planks.forEach((p) => p.scale.setScalar(1));
        b.ropeL.visible = true;
        b.ropeR.visible = true;
      }
    },
    resetAll() {
      bridges.forEach((b) => {
        b.progress = 0;
        b.target = 0;
        b.group.visible = false;
        b.ropeL.visible = false;
        b.ropeR.visible = false;
        b.planks.forEach((p) => p.scale.setScalar(0.001));
      });
    },
    update(dt) {
      for (const b of bridges) {
        if (b.progress < b.target) {
          b.progress = Math.min(b.target, b.progress + dt * 0.65);
          const n = b.planks.length;
          for (let i = 0; i < n; i++) {
            const localT = THREE.MathUtils.clamp((b.progress * n - i) * 1.4, 0, 1);
            // Squash-pop bounce easing!
            const s = localT === 0 ? 0.001 : (localT < 0.7 ? (localT / 0.7) * 1.15 : 1.15 - ((localT - 0.7) / 0.3) * 0.15);
            b.planks[i].scale.setScalar(s);
          }
          if (b.progress > 0.65) {
            b.ropeL.visible = true;
            b.ropeR.visible = true;
          }
        }
      }
    },
  };
}

// ============================================================================
// GIANT GENTLE ORIGINAL SKY CREATURE ("Paus Awan" — Cloud Sky-Leviathan)
// ============================================================================

function buildSkyLeviathan(scene) {
  const root = new THREE.Group();
  scene.add(root);

  const bodyMat = createGhibliMaterial({
    color: '#9ecae6',
    emissive: '#6ba4d9',
    emissiveIntensity: 0.25,
    rimStrength: 0.72,
    alwaysAwake: true,
  });
  const bellyMat = createGhibliMaterial({
    color: '#f5efe2',
    emissive: '#ffdca8',
    emissiveIntensity: 0.18,
    rimStrength: 0.55,
    alwaysAwake: true,
  });
  const spotMat = createGhibliMaterial({
    color: '#fff6d4',
    emissive: '#ffd67a',
    emissiveIntensity: 1.65,
    alwaysAwake: true,
  });

  // Streamlined gentle whale-ray torso
  const torso = new THREE.Mesh(sculptOrganicBlob(2.8, 2, 950, 0.1, [0.95, 0.68, 2.35]), bodyMat);
  addInkOutline(torso, 0.06, '#395472');
  const belly = new THREE.Mesh(sculptOrganicBlob(2.4, 2, 951, 0.08, [0.9, 0.45, 2.1]), bellyMat);
  belly.position.set(0, -0.72, 0.25);
  root.add(torso, belly);

  // Soft glowing constellation markings along its back
  for (let i = 0; i < 7; i++) {
    const spot = new THREE.Mesh(new THREE.SphereGeometry(0.24 - i * 0.02, 8, 8), spotMat);
    spot.position.set(Math.sin(i * 1.4) * 0.9, 1.55 - i * 0.06, 2.8 - i * 1.05);
    root.add(spot);
  }

  // Gentle blinking eyes on head
  const eyeMat = createGhibliMaterial({ color: '#2b3245', alwaysAwake: true });
  const eyes = [];
  [-1.75, 1.75].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), eyeMat);
    eye.position.set(ex, 0.18, 4.15);
    const catchlight = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), spotMat);
    catchlight.position.set(ex > 0 ? 0.16 : -0.16, 0.08, 0.16);
    eye.add(catchlight);
    root.add(eye);
    eyes.push(eye);
  });

  // Grand Sweeping Ribbon Wing-Fins (Left & Right)
  const wingL = new THREE.Group();
  const wingR = new THREE.Group();
  wingL.position.set(-2.1, 0.05, 0.9);
  wingR.position.set(2.1, 0.05, 0.9);

  const finShape = new THREE.Shape();
  finShape.moveTo(0, 0);
  finShape.bezierCurveTo(2.4, 1.6, 5.8, 0.8, 7.6, -1.6);
  finShape.bezierCurveTo(5.0, -2.5, 2.0, -2.2, 0, -1.4);
  finShape.closePath();
  const finGeo = new THREE.ExtrudeGeometry(finShape, { depth: 0.28, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.12, bevelSegments: 2 });
  finGeo.rotateX(Math.PI / 2);

  const finMeshR = new THREE.Mesh(finGeo, bodyMat);
  const finMeshL = new THREE.Mesh(finGeo, bodyMat);
  finMeshL.scale.x = -1;
  wingL.add(finMeshL);
  wingR.add(finMeshR);
  root.add(wingL, wingR);

  // Flowing Articulated Tail Segments + Cloud Trail Ribbons
  const tailSegs = [];
  let prev = root;
  for (let t = 0; t < 4; t++) {
    const piv = new THREE.Group();
    piv.position.set(0, 0, t === 0 ? -5.6 : -2.35);
    const seg = new THREE.Mesh(sculptOrganicBlob(1.45 - t * 0.28, 1, 960 + t, 0.1, [0.85, 0.55, 1.45]), bodyMat);
    seg.position.z = -1.1;
    piv.add(seg);
    if (t === 3) {
      const fluke = new THREE.Mesh(sculptOrganicBlob(1.5, 1, 970, 0.12, [1.85, 0.18, 0.85]), bellyMat);
      fluke.position.z = -2.1;
      piv.add(fluke);
    }
    prev.add(piv);
    tailSegs.push(piv);
    prev = piv;
  }

  let blinkTimer = 4.0;
  let angle = 0.65;

  return {
    root,
    update(dt, time) {
      angle += dt * 0.042;
      const rx = 68, rz = 56;
      const nx = Math.cos(angle) * rx;
      const nz = Math.sin(angle) * rz - 10;
      const ny = 15.5 + Math.sin(time * 0.32) * 3.2;
      const nextX = Math.cos(angle + 0.05) * rx;
      const nextZ = Math.sin(angle + 0.05) * rz - 10;
      const nextY = 15.5 + Math.sin((time + 1.0) * 0.32) * 3.2;

      root.position.set(nx, ny, nz);
      root.lookAt(nextX, nextY, nextZ);

      // Slow majestic wing-fin undulation
      const flap = Math.sin(time * 0.95) * 0.28;
      wingL.rotation.z = -flap;
      wingR.rotation.z = flap;
      wingL.rotation.x = Math.cos(time * 0.95) * 0.08;
      wingR.rotation.x = Math.cos(time * 0.95) * 0.08;

      tailSegs.forEach((ts, idx) => {
        ts.rotation.y = Math.sin(time * 1.15 - idx * 0.65) * 0.18;
        ts.rotation.x = Math.cos(time * 0.95 - idx * 0.55) * 0.08;
      });

      // Gentle blinking
      blinkTimer -= dt;
      const blinkScale = blinkTimer < 0.18 ? Math.max(0.1, Math.abs(blinkTimer - 0.09) / 0.09) : 1.0;
      eyes.forEach((e) => { e.scale.y = blinkScale; });
      if (blinkTimer <= 0) blinkTimer = 4.2 + Math.random() * 3.5;
    },
  };
}
