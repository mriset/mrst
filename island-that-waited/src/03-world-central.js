// ============================================================================
// CENTRAL ISLAND: HOME MEADOW (Padang Rumah)
// ============================================================================

function buildHomeMeadowIsland(scene) {
  const meta = ISLANDS_META[0];
  const group = new THREE.Group();
  group.position.copy(meta.pos);
  scene.add(group);

  // 1. Sculpted Floating Island Base & Meadow Terrain
  const sculpted = sculptFloatingIsland(meta.radius, 12.0, 101, {
    domeHeight: 1.05,
    hillAmp: 0.55,
    flatCenter: 0.62,
    grassLight: '#a6d468',
    grassMid: '#7cb552',
    mossEdge: '#5b8f47',
  });

  const topMat = createGhibliMaterial({
    color: '#ffffff',
    map: TEXTURES.meadow,
    repeatX: 2.6,
    repeatY: 2.6,
    vertexColors: true,
    rimStrength: 0.3,
  });
  const topMesh = new THREE.Mesh(sculpted.topGeo, topMat);
  topMesh.receiveShadow = true;
  group.add(topMesh);

  const rockMat = createGhibliMaterial({
    color: '#d8cfc4',
    map: TEXTURES.stone,
    repeatX: 2.5,
    repeatY: 2.0,
    vertexColors: true,
    rimStrength: 0.25,
  });
  const rockMesh = new THREE.Mesh(sculpted.rockGeo, rockMat);
  rockMesh.castShadow = true;
  group.add(rockMesh);

  // Hanging organic roots & mossy vines curling down off the cliff underside
  const rng = createRng(1101);
  const rootMat = createGhibliMaterial({ color: '#6b4d37', map: TEXTURES.wood, rimStrength: 0.2 });
  const vineMat = createGhibliMaterial({ color: '#568d46', windAmp: 0.09, rimStrength: 0.3 });
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2 + (rng() - 0.5) * 0.35;
    const er = sculpted.getEdgeRadius(ang) * 0.94;
    const sx = Math.cos(ang) * er;
    const sz = Math.sin(ang) * er;
    const len = 2.4 + rng() * 3.8;
    const pts = [
      new THREE.Vector3(sx, -0.45, sz),
      new THREE.Vector3(sx * 0.96 + (rng() - 0.5) * 0.6, -len * 0.45, sz * 0.96 + (rng() - 0.5) * 0.6),
      new THREE.Vector3(sx * 0.88 + (rng() - 0.5) * 0.8, -len, sz * 0.88 + (rng() - 0.5) * 0.8),
    ];
    const rGeo = sculptTaperedTube(pts, 0.14, 0.025, 10, 5, 1200 + i);
    const m = new THREE.Mesh(rGeo, i % 2 === 0 ? vineMat : rootMat);
    group.add(m);
  }

  // 2. CROOKED STORYBOOK COTTAGE WITH VISIBLE LIT INTERIOR
  const cottageGroup = new THREE.Group();
  const cx = -1.65, cz = -2.1;
  const cy = sculpted.getHeight(cx, cz) - 0.08;
  cottageGroup.position.set(cx, cy, cz);
  cottageGroup.rotation.y = 0.42; // Angled warmly toward hero camera!
  group.add(cottageGroup);

  const woodDarkMat = createGhibliMaterial({ color: '#7a5236', map: TEXTURES.wood, rimStrength: 0.25 });
  const woodWarmMat = createGhibliMaterial({ color: '#a8744b', map: TEXTURES.wood, rimStrength: 0.28 });
  const stuccoMat = createGhibliMaterial({ color: '#fff7e8', map: TEXTURES.stucco, repeatX: 1.4, repeatY: 1.4, rimStrength: 0.34 });
  const stonePlinthMat = createGhibliMaterial({ color: '#b5a898', map: TEXTURES.stone, repeatX: 1.8, repeatY: 0.8, rimStrength: 0.25 });
  const roofMat = createGhibliMaterial({ color: '#ffffff', map: TEXTURES.shingle, repeatX: 2.4, repeatY: 2.2, rimStrength: 0.38 });
  const windowGlowMat = createGhibliMaterial({
    color: '#ffe8a8',
    emissive: '#ffbd55',
    emissiveIntensity: 0.72,
    emissiveAwakeOnly: true,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
    rimStrength: 0.25,
  });
  const interiorWallMat = createGhibliMaterial({
    color: '#f2ba6d',
    emissive: '#ff9e3d',
    emissiveIntensity: 0.92,
    emissiveAwakeOnly: true,
    side: THREE.DoubleSide,
    rimStrength: 0.0,
  });
  const interiorLampMat = createGhibliMaterial({
    color: '#fff9e0',
    emissive: '#ffd573',
    emissiveIntensity: 2.6,
    emissiveAwakeOnly: true,
    rimStrength: 0.1,
  });

  // Stone foundation base
  const plinth = new THREE.Mesh(sculptBeveledBox(4.5, 0.72, 3.85, 0.1, 0.04, 15), stonePlinthMat);
  plinth.position.y = 0.32;
  addInkOutline(plinth, 0.032);
  cottageGroup.add(plinth);

  // Crooked cottage walls with REAL cut-out window openings so you literally see into the lit 3D room!
  const wallH = 2.68;
  function makeWallWithWindowHole(wallW, holeCX, holeCY, holeW, holeH) {
    const s = new THREE.Shape();
    s.moveTo(-wallW * 0.5, 0);
    s.lineTo(wallW * 0.5, 0);
    s.lineTo(wallW * 0.54, wallH);
    s.lineTo(-wallW * 0.54, wallH);
    s.closePath();
    if (holeW > 0) {
      const h = new THREE.Path();
      h.moveTo(holeCX - holeW * 0.5, holeCY - holeH * 0.5);
      h.lineTo(holeCX + holeW * 0.5, holeCY - holeH * 0.5);
      h.lineTo(holeCX + holeW * 0.5, holeCY + holeH * 0.5);
      h.lineTo(holeCX - holeW * 0.5, holeCY + holeH * 0.5);
      h.closePath();
      s.holes.push(h);
    }
    const geo = new THREE.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: false });
    geo.translate(0, 0, -0.11);
    return geo;
  }

  // Front wall (with real cutout aligned at cottageGroup x=0.96, y=2.02)
  const frontWall = new THREE.Mesh(makeWallWithWindowHole(4.15, 0.90, 1.37, 1.12, 1.02), stuccoMat);
  frontWall.position.set(0.06, 0.65, 1.72);
  addInkOutline(frontWall, 0.025);
  cottageGroup.add(frontWall);

  // Back wall (solid)
  const backWallSolid = new THREE.Mesh(makeWallWithWindowHole(4.15, 0, 0, 0, 0), stuccoMat);
  backWallSolid.position.set(0.06, 0.65, -1.72);
  addInkOutline(backWallSolid, 0.025);
  cottageGroup.add(backWallSolid);

  // Right wall (with real cutout for large side window!)
  const rightWall = new THREE.Mesh(makeWallWithWindowHole(3.48, -0.05, 1.37, 1.28, 1.08), stuccoMat);
  rightWall.rotation.y = Math.PI / 2;
  rightWall.position.set(2.14, 0.65, 0);
  addInkOutline(rightWall, 0.025);
  cottageGroup.add(rightWall);

  // Left wall (with real cutout for garden-facing window)
  const leftWall = new THREE.Mesh(makeWallWithWindowHole(3.48, 0.15, 1.4, 1.02, 0.94), stuccoMat);
  leftWall.rotation.y = -Math.PI / 2;
  leftWall.position.set(-2.02, 0.65, 0);
  addInkOutline(leftWall, 0.025);
  cottageGroup.add(leftWall);

  // Cozy warm interior floor & ceiling enclosure inside the cottage
  const innerFloor = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 3.3), interiorWallMat);
  innerFloor.rotation.x = -Math.PI / 2;
  innerFloor.position.set(0.06, 0.78, 0);
  const innerCeil = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 3.3), interiorWallMat);
  innerCeil.rotation.x = Math.PI / 2;
  innerCeil.position.set(0.06, 3.25, 0);
  cottageGroup.add(innerFloor, innerCeil);

  // Gable triangular end walls (front & back under roof)
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-2.22, 0);
  gableShape.lineTo(2.22, 0);
  gableShape.lineTo(0.14, 1.85);
  gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 3.62, bevelEnabled: false });
  gableGeo.center();
  const gableMesh = new THREE.Mesh(gableGeo, stuccoMat);
  gableMesh.position.set(0.14, 3.3 + 0.85, 0);
  addInkOutline(gableMesh, 0.034);
  cottageGroup.add(gableMesh);

  // Timber framing corner posts & cross-beams (Tudor/Ghibli cottage charm)
  const corners = [
    [-2.05, -1.72], [2.05, -1.72], [-2.05, 1.72], [2.05, 1.72],
  ];
  corners.forEach(([px, pz], idx) => {
    const beam = new THREE.Mesh(sculptBeveledBox(0.24, 2.8, 0.24, 0.03, 0.015, 30 + idx), woodDarkMat);
    beam.position.set(px * 1.04 + 0.08, 2.02, pz * 1.04);
    beam.rotation.z = -0.055;
    addInkOutline(beam, 0.02);
    cottageGroup.add(beam);
  });
  const midBeamFront = new THREE.Mesh(sculptBeveledBox(4.45, 0.2, 0.2, 0.02, 0.01, 38), woodDarkMat);
  midBeamFront.position.set(0.12, 3.28, 1.82);
  cottageGroup.add(midBeamFront);
  const midBeamBack = midBeamFront.clone();
  midBeamBack.position.z = -1.82;
  cottageGroup.add(midBeamBack);

  // Helper to build a recessed paned window with a real 3D visible lit interior room!
  function buildLitInteriorWindow(pos, rotY, winW = 1.18, winH = 1.08, includeFurniture = true) {
    const wg = new THREE.Group();
    wg.position.copy(pos);
    wg.rotation.y = rotY;

    // Outer thick carved wood frame (4 sides)
    const fThick = 0.12, fDepth = 0.22;
    const topBar = new THREE.Mesh(sculptBeveledBox(winW + 0.24, fThick, fDepth, 0.02, 0.008, 51), woodDarkMat);
    topBar.position.set(0, winH * 0.5 + fThick * 0.4, 0.06);
    const botSill = new THREE.Mesh(sculptBeveledBox(winW + 0.36, fThick * 1.25, fDepth + 0.16, 0.03, 0.01, 52), woodWarmMat);
    botSill.position.set(0, -winH * 0.5 - fThick * 0.4, 0.12);
    const leftBar = new THREE.Mesh(sculptBeveledBox(fThick, winH + 0.08, fDepth, 0.02, 0.008, 53), woodDarkMat);
    leftBar.position.set(-winW * 0.5 - fThick * 0.35, 0, 0.06);
    const rightBar = leftBar.clone();
    rightBar.position.x = winW * 0.5 + fThick * 0.35;
    wg.add(topBar, botSill, leftBar, rightBar);
    addInkOutline(botSill, 0.02);

    // Open wooden shutters flanking window
    const shutterMat = createGhibliMaterial({ color: '#6b9478', map: TEXTURES.wood, rimStrength: 0.28 });
    [-1, 1].forEach((side) => {
      const sh = new THREE.Mesh(sculptBeveledBox(winW * 0.42, winH, 0.08, 0.02, 0.008, 60 + side), shutterMat);
      sh.position.set(side * (winW * 0.5 + 0.28), 0, 0.1);
      sh.rotation.y = -side * 0.32;
      addInkOutline(sh, 0.018);
      wg.add(sh);
    });

    // Recessed warm 3D interior room box (pushed cleanly into cottage interior, facing outward)
    const roomD = 0.72;
    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(winW, winH), interiorWallMat);
    backWall.position.set(0, 0, -roomD + 0.02);
    const floorRoom = new THREE.Mesh(new THREE.PlaneGeometry(winW, roomD), interiorWallMat);
    floorRoom.rotation.x = -Math.PI / 2;
    floorRoom.position.set(0, -winH * 0.5 + 0.02, -roomD * 0.5);
    const ceilRoom = new THREE.Mesh(new THREE.PlaneGeometry(winW, roomD), interiorWallMat);
    ceilRoom.rotation.x = Math.PI / 2;
    ceilRoom.position.set(0, winH * 0.5 - 0.02, -roomD * 0.5);
    const sideL = new THREE.Mesh(new THREE.PlaneGeometry(roomD, winH), interiorWallMat);
    sideL.rotation.y = Math.PI / 2;
    sideL.position.set(-winW * 0.5 + 0.02, 0, -roomD * 0.5);
    const sideR = new THREE.Mesh(new THREE.PlaneGeometry(roomD, winH), interiorWallMat);
    sideR.rotation.y = -Math.PI / 2;
    sideR.position.set(winW * 0.5 - 0.02, 0, -roomD * 0.5);
    wg.add(backWall, floorRoom, ceilRoom, sideL, sideR);

    // Visible miniature cozy room furniture inside the lit window!
    if (includeFurniture) {
      // Glowing hanging ceiling lamp
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.26, 5), woodDarkMat);
      cord.position.set(0.05, winH * 0.34, -0.32);
      const lampOrb = new THREE.Mesh(sculptOrganicBlob(0.13, 1, 71, 0.08, [1.1, 0.9, 1.1]), interiorLampMat);
      lampOrb.position.set(0.05, winH * 0.19, -0.32);
      wg.add(cord, lampOrb);

      // Tiny miniature wooden table + warm teacup + bookshelf silhouette
      const tableTop = new THREE.Mesh(sculptBeveledBox(0.54, 0.06, 0.34, 0.015, 0.004, 72), woodDarkMat);
      tableTop.position.set(-0.08, -winH * 0.25, -0.35);
      const tableLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.055, 0.28, 6), woodDarkMat);
      tableLeg.position.set(-0.08, -winH * 0.39, -0.35);
      const teapot = new THREE.Mesh(sculptOrganicBlob(0.085, 1, 73, 0.1, [1.1, 0.85, 1.1]), createGhibliMaterial({ color: '#d86650', emissive: '#ff9666', emissiveIntensity: 0.4, emissiveAwakeOnly: true }));
      teapot.position.set(-0.04, -winH * 0.16, -0.34);
      // Warm books on side ledge
      const book1 = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.22, 0.14), createGhibliMaterial({ color: '#6b8cc2', emissive: '#5874a8', emissiveIntensity: 0.35, emissiveAwakeOnly: true }));
      book1.position.set(0.32, -winH * 0.34, -0.52);
      const book2 = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.19, 0.14), createGhibliMaterial({ color: '#d46b5c', emissive: '#c45848', emissiveIntensity: 0.35, emissiveAwakeOnly: true }));
      book2.position.set(0.4, -winH * 0.35, -0.52);
      book2.rotation.z = -0.14;
      wg.add(tableTop, tableLeg, teapot, book1, book2);
    }

    // Translucent warm window glass + wooden cross mullions
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(winW - 0.04, winH - 0.04), windowGlowMat);
    glass.position.set(0, 0, 0.03);
    const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.055, winH, 0.07), woodDarkMat);
    mullionV.position.set(0, 0, 0.05);
    const mullionH = new THREE.Mesh(new THREE.BoxGeometry(winW, 0.055, 0.07), woodDarkMat);
    mullionH.position.set(0, 0.04, 0.05);
    wg.add(glass, mullionV, mullionH);

    // Flower box perched on sill
    const boxMesh = new THREE.Mesh(sculptBeveledBox(winW * 0.84, 0.18, 0.22, 0.02, 0.008, 79), woodDarkMat);
    boxMesh.position.set(0, -winH * 0.5 - 0.14, 0.22);
    wg.add(boxMesh);
    for (let f = -2; f <= 2; f++) {
      const fl = new THREE.Mesh(
        sculptOrganicBlob(0.09, 1, 80 + f, 0.16),
        createGhibliMaterial({ color: f % 2 === 0 ? CONFIG.favorites.color : '#e87872', rimStrength: 0.4 })
      );
      fl.position.set(f * 0.19, -winH * 0.5 - 0.02, 0.24);
      wg.add(fl);
    }

    return wg;
  }

  // Front bay window (right of door) & Right-side large cozy window & Back window
  cottageGroup.add(buildLitInteriorWindow(new THREE.Vector3(0.96, 2.02, 1.82), 0, 1.15, 1.05, true));
  cottageGroup.add(buildLitInteriorWindow(new THREE.Vector3(2.18, 2.02, 0.05), Math.PI / 2, 1.32, 1.12, true));
  cottageGroup.add(buildLitInteriorWindow(new THREE.Vector3(-2.06, 2.06, 0.15), -Math.PI / 2, 1.05, 0.96, true));

  // Arched Wooden Front Door + Awning + Stone Steps
  const doorGroup = new THREE.Group();
  doorGroup.position.set(-0.92, 1.62, 1.84);
  const doorShape = new THREE.Shape();
  doorShape.moveTo(-0.5, -0.92);
  doorShape.lineTo(0.5, -0.92);
  doorShape.lineTo(0.5, 0.42);
  doorShape.absarc(0, 0.42, 0.5, 0, Math.PI, false);
  doorShape.closePath();
  const doorGeo = new THREE.ExtrudeGeometry(doorShape, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 });
  const doorMesh = new THREE.Mesh(doorGeo, woodWarmMat);
  addInkOutline(doorMesh, 0.022);
  doorGroup.add(doorMesh);

  // Brass doorknob & tiny round porthole on door
  const knob = new THREE.Mesh(sculptOrganicBlob(0.065, 1, 88, 0.05), createGhibliMaterial({ color: '#e8bd64', rimStrength: 0.5 }));
  knob.position.set(0.32, -0.05, 0.2);
  const doorAwning = new THREE.Mesh(sculptBeveledBox(1.55, 0.14, 0.78, 0.03, 0.015, 89), roofMat);
  doorAwning.position.set(0, 1.05, 0.36);
  doorAwning.rotation.x = 0.28;
  addInkOutline(doorAwning, 0.022);
  doorGroup.add(knob, doorAwning);

  // Porch steps
  const step1 = new THREE.Mesh(sculptBeveledBox(1.5, 0.24, 0.76, 0.04, 0.02, 91), stonePlinthMat);
  step1.position.set(0, -1.04, 0.45);
  const step2 = new THREE.Mesh(sculptBeveledBox(1.75, 0.22, 0.65, 0.04, 0.02, 92), stonePlinthMat);
  step2.position.set(0, -1.24, 0.92);
  addInkOutline(step1, 0.02);
  addInkOutline(step2, 0.02);
  doorGroup.add(step1, step2);
  cottageGroup.add(doorGroup);

  // Curved Sagging Storybook Roof
  const roofGeo = sculptStorybookRoof(4.55, 4.15, 2.02, 0.24, 0.52);
  const roofMesh = new THREE.Mesh(roofGeo, roofMat);
  roofMesh.position.set(0.15, 3.24, 0);
  addInkOutline(roofMesh, 0.042, '#45241d');
  cottageGroup.add(roofMesh);

  // Cozy Dormer Window seated cleanly into the right roof slope
  const dormer = new THREE.Group();
  dormer.position.set(1.22, 3.68, 0.15);
  dormer.rotation.y = Math.PI / 2;
  const dBox = new THREE.Mesh(sculptBeveledBox(0.96, 0.78, 1.15, 0.03, 0.01, 95), stuccoMat);
  const dRoof = new THREE.Mesh(sculptStorybookRoof(1.12, 1.28, 0.48, 0.04, 0.16), roofMat);
  dRoof.position.y = 0.38;
  const dGlass = new THREE.Mesh(
    new THREE.CircleGeometry(0.25, 16),
    createGhibliMaterial({ color: '#ffe59c', emissive: '#ffba52', emissiveIntensity: 1.75, emissiveAwakeOnly: true })
  );
  dGlass.position.set(0, 0.0, 0.60);
  const dFrame = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.042, 7, 16), woodDarkMat);
  dFrame.position.set(0, 0.0, 0.61);
  dormer.add(dBox, dRoof, dGlass, dFrame);
  cottageGroup.add(dormer);

  // Crooked Stone Chimney + Smoke Origin
  const chimPts = [
    new THREE.Vector3(-1.35, 3.4, -0.82),
    new THREE.Vector3(-1.42, 4.6, -0.88),
    new THREE.Vector3(-1.58, 5.75, -0.84),
  ];
  const chimGeo = sculptTaperedTube(chimPts, 0.42, 0.34, 12, 6, 98);
  const chimMesh = new THREE.Mesh(chimGeo, stonePlinthMat);
  addInkOutline(chimMesh, 0.03);
  const chimCap = new THREE.Mesh(sculptBeveledBox(0.92, 0.22, 0.92, 0.04, 0.02, 99), stonePlinthMat);
  chimCap.position.set(-1.58, 5.82, -0.84);
  addInkOutline(chimCap, 0.025);
  cottageGroup.add(chimMesh, chimCap);

  // Chimney Smoke Particle Pool (painterly rising curling puffs!)
  const smokeOriginLocal = new THREE.Vector3(-1.58, 6.0, -0.84);
  const smokePool = [];
  const smokePuffGeo = sculptOrganicBlob(0.32, 1, 140, 0.18);
  for (let i = 0; i < 14; i++) {
    const sMat = createGhibliMaterial({
      color: '#f8f5ef',
      transparent: true,
      opacity: 0.0,
      rimStrength: 0.4,
      alwaysAwake: true,
    });
    const m = new THREE.Mesh(smokePuffGeo, sMat);
    cottageGroup.add(m);
    smokePool.push({
      mesh: m,
      age: (i / 14) * 5.2,
      life: 5.2,
      driftX: (rng() - 0.3) * 0.35,
      driftZ: (rng() - 0.5) * 0.25,
      phase: rng() * Math.PI * 2,
    });
  }

  // 3. SWAYING LAUNDRY LINE (hanging colorful clothes)
  const laundryGroup = new THREE.Group();
  group.add(laundryGroup);
  const p1 = new THREE.Vector3(3.6, sculpted.getHeight(3.6, -2.5), -2.5);
  const p2 = new THREE.Vector3(6.8, sculpted.getHeight(6.8, 0.45), 0.45);
  [p1, p2].forEach((p, idx) => {
    const pole = new THREE.Mesh(
      sculptTaperedTube([new THREE.Vector3(0, -0.2, 0), new THREE.Vector3((idx === 0 ? -0.1 : 0.12), 1.35, 0.05), new THREE.Vector3((idx === 0 ? -0.16 : 0.18), 2.55, 0.02)], 0.11, 0.065, 8, 6, 200 + idx),
      woodDarkMat
    );
    pole.position.copy(p);
    addInkOutline(pole, 0.018);
    laundryGroup.add(pole);
  });

  const ropeStart = p1.clone().add(new THREE.Vector3(-0.14, 2.38, 0.02));
  const ropeEnd = p2.clone().add(new THREE.Vector3(0.16, 2.38, 0.02));
  const ropeMid = ropeStart.clone().lerp(ropeEnd, 0.5);
  ropeMid.y -= 0.42;
  const ropeCurve = new THREE.CatmullRomCurve3([ropeStart, ropeMid, ropeEnd]);
  const ropeGeo = new THREE.TubeGeometry(ropeCurve, 18, 0.026, 5, false);
  const ropeMesh = new THREE.Mesh(ropeGeo, createGhibliMaterial({ color: '#cbb795', rimStrength: 0.2 }));
  laundryGroup.add(ropeMesh);

  const laundryPalette = [CONFIG.favorites.color, '#f7f1e3', '#84b4d8', '#e68c7c', '#b7d49a'];
  const laundryItems = [];
  for (let i = 0; i < 5; i++) {
    const t = 0.16 + i * 0.17;
    const pt = ropeCurve.getPointAt(t);
    const tangent = ropeCurve.getTangentAt(t);
    const w = i === 1 ? 0.68 : (i === 0 ? 0.58 : 0.48);
    const h = i === 1 ? 0.92 : (i === 0 ? 0.85 : 0.66);
    const clothGeo = new THREE.PlaneGeometry(w, h, 4, 6);
    clothGeo.translate(0, -h * 0.5, 0);
    const clothMat = createGhibliMaterial({
      color: laundryPalette[i],
      side: THREE.DoubleSide,
      windAmp: 0.16,
      windPhase: i * 1.3,
      rimStrength: 0.35,
    });
    const cloth = new THREE.Mesh(clothGeo, clothMat);
    cloth.position.copy(pt);
    cloth.rotation.y = Math.atan2(-tangent.z, tangent.x);
    laundryGroup.add(cloth);
    laundryItems.push({ mesh: cloth, baseRotZ: 0, phase: i * 1.15 });
  }

  // 4. VEGETABLE GARDEN (Raised beds, cabbages, carrots, tomato stakes, watering can, crooked fence)
  const gardenGroup = new THREE.Group();
  const gx = -5.1, gz = 2.45;
  gardenGroup.position.set(gx, sculpted.getHeight(gx, gz) - 0.06, gz);
  gardenGroup.rotation.y = 0.28;
  group.add(gardenGroup);

  const soilMat = createGhibliMaterial({ color: '#5c4130', map: TEXTURES.stone, rimStrength: 0.15 });
  const cabbageMat = createGhibliMaterial({ color: '#7db866', rimStrength: 0.4 });
  const carrotMat = createGhibliMaterial({ color: '#e87e35', rimStrength: 0.35 });
  const leafDarkMat = createGhibliMaterial({ color: '#4c8842', windAmp: 0.05, rimStrength: 0.35 });
  const tomatoMat = createGhibliMaterial({ color: '#d84b40', rimStrength: 0.55 });

  [-1.15, 1.05].forEach((bx, bedIdx) => {
    const bedFrame = new THREE.Mesh(sculptBeveledBox(1.85, 0.34, 2.65, 0.04, 0.015, 310 + bedIdx), woodWarmMat);
    bedFrame.position.set(bx, 0.16, 0);
    addInkOutline(bedFrame, 0.02);
    const soil = new THREE.Mesh(sculptBeveledBox(1.62, 0.28, 2.42, 0.06, 0.04, 320 + bedIdx), soilMat);
    soil.position.set(bx, 0.22, 0);
    gardenGroup.add(bedFrame, soil);

    if (bedIdx === 0) {
      // Plump cabbages & carrots!
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 2; c++) {
          const cx0 = bx - 0.38 + c * 0.76;
          const cz0 = -0.82 + r * 0.82;
          if (r < 2) {
            const cab = new THREE.Mesh(sculptOrganicBlob(0.25, 1, 330 + r * 3 + c, 0.22, [1.1, 0.78, 1.1]), cabbageMat);
            cab.position.set(cx0, 0.44, cz0);
            addInkOutline(cab, 0.016, '#2a4a24');
            gardenGroup.add(cab);
          } else {
            // Orange carrots peeking up with leafy tufts
            const car = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.36, 7), carrotMat);
            car.rotation.x = Math.PI;
            car.position.set(cx0, 0.34, cz0);
            const tuft = new THREE.Mesh(sculptOrganicBlob(0.16, 1, 345 + c, 0.3, [1.2, 0.8, 1.2]), leafDarkMat);
            tuft.position.set(cx0, 0.56, cz0);
            gardenGroup.add(car, tuft);
          }
        }
      }
    } else {
      // Climbing tomato stakes + bright tomatoes + cozy pumpkin
      for (let r = 0; r < 3; r++) {
        const tz = -0.78 + r * 0.78;
        const stake = new THREE.Mesh(sculptTaperedTube([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.05, 1.35, -0.04)], 0.045, 0.025, 6, 5, 360 + r), woodDarkMat);
        stake.position.set(bx - 0.15, 0.3, tz);
        const vine = new THREE.Mesh(sculptOrganicBlob(0.32, 1, 370 + r, 0.28, [0.95, 1.35, 0.95]), leafDarkMat);
        vine.position.set(bx - 0.12, 0.95, tz);
        gardenGroup.add(stake, vine);
        for (let tm = 0; tm < 3; tm++) {
          const berry = new THREE.Mesh(sculptOrganicBlob(0.085, 1, 380 + r * 4 + tm, 0.08), tomatoMat);
          berry.position.set(bx - 0.12 + Math.cos(tm * 2.1 + r) * 0.26, 0.78 + tm * 0.18, tz + Math.sin(tm * 2.1 + r) * 0.24);
          gardenGroup.add(berry);
        }
      }
      // Sculpted orange pumpkin in front corner
      const pumpkin = new THREE.Mesh(sculptOrganicBlob(0.32, 2, 395, 0.14, [1.18, 0.78, 1.18]), createGhibliMaterial({ color: '#e88b3a', rimStrength: 0.42 }));
      pumpkin.position.set(bx + 0.42, 0.48, 0.82);
      addInkOutline(pumpkin, 0.02, '#5a3014');
      gardenGroup.add(pumpkin);
    }
  });

  // Vintage Watering Can beside garden bed
  const canGroup = new THREE.Group();
  canGroup.position.set(0.05, 0.28, 1.72);
  canGroup.rotation.y = 0.7;
  const canMat = createGhibliMaterial({ color: '#7ea8a6', rimStrength: 0.48 });
  const canBody = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.36, 10), canMat);
  const canSpout = new THREE.Mesh(sculptTaperedTube([new THREE.Vector3(0.16, -0.05, 0), new THREE.Vector3(0.42, 0.16, 0)], 0.055, 0.03, 6, 5, 401), canMat);
  const canHandle = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.028, 6, 12, Math.PI * 1.25), canMat);
  canHandle.position.set(-0.16, 0.06, 0);
  canHandle.rotation.z = Math.PI * 0.4;
  addInkOutline(canBody, 0.016);
  canGroup.add(canBody, canSpout, canHandle);
  gardenGroup.add(canGroup);

  // Crooked Wooden Garden Fence behind & alongside beds
  const fencePts = [
    [-2.45, -1.68], [-1.35, -1.72], [-0.25, -1.68], [0.85, -1.72], [2.15, -1.66],
    [-2.45, -0.65], [-2.42, 0.45], [-2.38, 1.55],
  ];
  fencePts.forEach(([fx, fz], idx) => {
    const post = new THREE.Mesh(sculptBeveledBox(0.14, 0.92, 0.14, 0.02, 0.015, 410 + idx), woodDarkMat);
    post.position.set(fx, 0.42, fz);
    post.rotation.z = ((idx % 3) - 1) * 0.065;
    addInkOutline(post, 0.014);
    gardenGroup.add(post);
  });
  // Horizontal rails
  const railBack1 = new THREE.Mesh(sculptBeveledBox(4.75, 0.1, 0.08, 0.015, 0.01, 425), woodWarmMat);
  railBack1.position.set(-0.15, 0.68, -1.69);
  const railBack2 = railBack1.clone();
  railBack2.position.y = 0.34;
  const railSide1 = new THREE.Mesh(sculptBeveledBox(0.08, 0.1, 3.35, 0.015, 0.01, 426), woodWarmMat);
  railSide1.position.set(-2.42, 0.68, -0.05);
  const railSide2 = railSide1.clone();
  railSide2.position.y = 0.34;
  gardenGroup.add(railBack1, railBack2, railSide1, railSide2);

  // 5. COBBLESTONE PATH + 3 INTERACTIVE COTTAGE LAMPS (Chapter 1 Mini-Game!)
  const stonePathCoords = [
    [-0.9, 1.1], [-0.3, 2.0], [0.5, 2.9], [1.4, 3.8], [2.4, 4.7], [3.4, 5.5],
    [0.5, 4.2], [-0.6, 5.1], [-1.7, 6.0],
  ];
  stonePathCoords.forEach(([sx, sz], idx) => {
    const st = new THREE.Mesh(
      sculptOrganicBlob(0.46 + (idx % 2) * 0.08, 1, 500 + idx, 0.15, [1.25, 0.24, 0.95]),
      stonePlinthMat
    );
    st.position.set(sx, sculpted.getHeight(sx, sz) + 0.03, sz);
    st.rotation.y = idx * 0.7;
    group.add(st);
  });

  const lampConfigs = [
    { id: 0, pos: [-2.4, 3.45], label: 'Lentera Kebun' },
    { id: 1, pos: [2.15, 1.45], label: 'Lentera Teras' },
    { id: 2, pos: [3.25, 4.95], label: 'Lentera Jalan' },
  ];
  const ironMat = createGhibliMaterial({ color: '#454852', rimStrength: 0.35 });
  const lamps = [];

  lampConfigs.forEach((lc, idx) => {
    const lg = new THREE.Group();
    const ly = sculpted.getHeight(lc.pos[0], lc.pos[1]);
    lg.position.set(lc.pos[0], ly, lc.pos[1]);
    group.add(lg);

    // Curved shepherd-hook wrought iron lamp post
    const postPts = [
      new THREE.Vector3(0, -0.05, 0),
      new THREE.Vector3(0.04, 1.2, 0.02),
      new THREE.Vector3(0.08, 2.15, 0.05),
      new THREE.Vector3(0.45, 2.38, 0.08),
      new THREE.Vector3(0.56, 2.12, 0.08),
    ];
    const postMesh = new THREE.Mesh(sculptTaperedTube(postPts, 0.09, 0.04, 14, 6, 550 + idx), ironMat);
    addInkOutline(postMesh, 0.015, '#1e2028');
    lg.add(postMesh);

    // Base mossy stone plinth
    const baseStone = new THREE.Mesh(sculptOrganicBlob(0.32, 1, 560 + idx, 0.18, [1.1, 0.65, 1.1]), stonePlinthMat);
    baseStone.position.y = 0.12;
    lg.add(baseStone);

    // Lantern glass & glowing core
    const lanternCap = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.24, 6), ironMat);
    lanternCap.position.set(0.56, 2.02, 0.08);
    const bulbMat = createGhibliMaterial({
      color: '#cfd7df',
      emissive: '#ffbe55',
      emissiveIntensity: 0.08,
      alwaysAwake: true,
      rimStrength: 0.45,
    });
    const bulbMesh = new THREE.Mesh(sculptOrganicBlob(0.2, 1, 570 + idx, 0.08, [0.92, 1.25, 0.92]), bulbMat);
    bulbMesh.position.set(0.56, 1.78, 0.08);
    addInkOutline(bulbMesh, 0.016, '#362618');
    lg.add(lanternCap, bulbMesh);

    // Soft additive halo sprite around lantern when lit or demonstrated
    const haloMat = new THREE.SpriteMaterial({
      map: TEXTURES.softGlow,
      color: '#ffd27a',
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const halo = new THREE.Sprite(haloMat);
    halo.position.set(0.56, 1.78, 0.08);
    halo.scale.set(1.8, 1.8, 1.0);
    lg.add(halo);

    // Generous invisible raycast hit sphere so tapping on mobile is effortless
    const hitMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.95, 8, 8),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitMesh.position.set(0.4, 1.65, 0.08);
    hitMesh.userData = { interactType: 'cottage_lamp', lampIndex: idx };
    lg.add(hitMesh);

    lamps.push({
      id: idx,
      label: lc.label,
      group: lg,
      bulbMesh,
      bulbMat,
      halo,
      hitMesh,
      worldPos: new THREE.Vector3(lc.pos[0] + 0.56, ly + 1.78, lc.pos[1] + 0.08),
      lit: false,
      pulse: 0,
      wobble: 0,
    });
  });

  // 6. MINIATURE GHIBLI TREES & MOSSY BOULDERS framing Home Meadow
  const treeSpots = [
    { x: -6.2, z: -4.2, s: 1.28, seed: 601, col: '#69a64d', hi: '#a9d96e' },
    { x: 5.4, z: -5.2, s: 1.08, seed: 602, col: '#5f9a4c', hi: '#9cd26a' },
    { x: -7.4, z: -0.6, s: 0.88, seed: 603, col: '#78b256', hi: '#bce278' },
    { x: 6.9, z: 3.4, s: 0.92, seed: 604, col: '#6ba852', hi: '#add86e' },
  ];
  treeSpots.forEach((t) => {
    const tree = buildMiniGhibliTree(t.seed, t.s, 0, t.col, t.hi);
    tree.position.set(t.x, sculpted.getHeight(t.x, t.z) - 0.06, t.z);
    group.add(tree);
  });

  // Scattered mossy meadow boulders
  const boulderSpots = [
    [4.4, -4.2, 0.72], [-4.8, -5.8, 0.85], [7.2, -1.6, 0.62], [-6.8, 5.2, 0.58], [0.8, -6.9, 0.78],
  ];
  boulderSpots.forEach(([bx, bz, r], i) => {
    const b = new THREE.Mesh(sculptOrganicBlob(r, 1, 650 + i, 0.22, [1.25, 0.75, 1.05]), stonePlinthMat);
    b.position.set(bx, sculpted.getHeight(bx, bz) + r * 0.28, bz);
    addInkOutline(b, 0.022);
    group.add(b);
  });

  // 7. GPU-INSTANCED SWAYING GRASS & PAINTED WILDFLOWERS
  const bladeGeo = createCurvedBladeGeometry(0.62, 0.11);
  const grassMat = createInstancedGrassMaterial('#5b9443', '#b8df6e', 1.0);
  const grassCount = 1450;
  const grassInst = new THREE.InstancedMesh(bladeGeo, grassMat, grassCount);
  const dummy = new THREE.Object3D();
  let placed = 0;
  for (let attempt = 0; attempt < 3200 && placed < grassCount; attempt++) {
    const ang = rng() * Math.PI * 2;
    const rad = Math.sqrt(rng()) * (sculpted.getEdgeRadius(ang) - 0.65);
    const lx = Math.cos(ang) * rad;
    const lz = Math.sin(ang) * rad;
    // Skip cottage footprint & vegetable garden beds
    if (Math.hypot(lx - cx, lz - cz) < 3.4) continue;
    if (Math.hypot(lx - gx, lz - gz) < 2.65) continue;
    const ly = sculpted.getHeight(lx, lz);
    dummy.position.set(lx, ly - 0.03, lz);
    dummy.rotation.set(0, rng() * Math.PI * 2, (rng() - 0.5) * 0.18);
    const sc = 0.65 + rng() * 0.85;
    dummy.scale.set(sc, sc * (0.85 + rng() * 0.5), sc);
    dummy.updateMatrix();
    grassInst.setMatrixAt(placed++, dummy.matrix);
  }
  grassInst.count = placed;
  grassInst.instanceMatrix.needsUpdate = true;
  group.add(grassInst);

  // Wildflower clusters (daisies, buttercups, favorite-color blossoms!)
  const flowerGeo = sculptOrganicBlob(0.11, 1, 710, 0.22, [1.2, 0.55, 1.2]);
  const flowerPalette = ['#fff9e8', CONFIG.favorites.color, '#f4a4b8', '#ffe074'];
  flowerPalette.forEach((fCol, pIdx) => {
    const fMat = createGhibliMaterial({ color: fCol, windAmp: 0.08, windPhase: pIdx * 1.4, rimStrength: 0.45 });
    const fInst = new THREE.InstancedMesh(flowerGeo, fMat, 36);
    let fp = 0;
    for (let a = 0; a < 120 && fp < 36; a++) {
      const ang = rng() * Math.PI * 2;
      const rad = 2.5 + rng() * (sculpted.getEdgeRadius(ang) - 3.3);
      const lx = Math.cos(ang) * rad;
      const lz = Math.sin(ang) * rad;
      if (Math.hypot(lx - cx, lz - cz) < 3.4) continue;
      if (Math.hypot(lx - gx, lz - gz) < 2.5) continue;
      dummy.position.set(lx, sculpted.getHeight(lx, lz) + 0.14, lz);
      dummy.rotation.set(0, rng() * Math.PI * 2, 0);
      const s = 0.75 + rng() * 0.65;
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      fInst.setMatrixAt(fp++, dummy.matrix);
    }
    fInst.count = fp;
    fInst.instanceMatrix.needsUpdate = true;
    group.add(fInst);
  });

  // Update function for animated Home Meadow elements (chimney smoke, lamps, laundry sway)
  function update(dt, time, isAwake) {
    // Chimney smoke curls gracefully once Home Meadow wakes (or faint wisp while asleep)
    const smokeStrength = isAwake ? 0.68 : 0.18;
    for (const puff of smokePool) {
      puff.age += dt;
      if (puff.age > puff.life) puff.age -= puff.life;
      const t = puff.age / puff.life;
      const sway = Math.sin(time * 1.1 + puff.phase + t * 3.0) * 0.35 * t;
      puff.mesh.position.set(
        smokeOriginLocal.x + t * 1.65 * GLOBAL_UNIFORMS.uWindStrength.value + sway + puff.driftX * t,
        smokeOriginLocal.y + t * 3.45,
        smokeOriginLocal.z + puff.driftZ * t + Math.cos(time * 0.9 + puff.phase) * 0.25 * t
      );
      const sc = 0.42 + t * 1.65;
      puff.mesh.scale.setScalar(sc);
      const fade = Math.sin(Math.min(1, t * 4.0) * Math.PI * 0.5) * (1.0 - Math.pow(t, 1.6));
      puff.mesh.material.uniforms.uAlpha.value = fade * smokeStrength;
    }

    // Laundry subtle pendulum swing
    const windAmt = GLOBAL_UNIFORMS.uWindStrength.value * (isAwake ? 1.0 : 0.3);
    for (const item of laundryItems) {
      item.mesh.rotation.x = Math.sin(time * 2.3 + item.phase) * 0.16 * windAmt + 0.08 * windAmt;
    }

    // Interactive Cottage Lamps glow & animations
    for (const lamp of lamps) {
      if (lamp.pulse > 0) lamp.pulse = Math.max(0, lamp.pulse - dt * 1.6);
      if (lamp.wobble > 0) {
        lamp.wobble = Math.max(0, lamp.wobble - dt * 2.8);
        lamp.group.rotation.z = Math.sin(lamp.wobble * Math.PI * 5.0) * 0.12 * lamp.wobble;
      } else {
        lamp.group.rotation.z = 0;
      }
      const glowTarget = (lamp.lit || isAwake) ? 1.0 : 0.0;
      const activeGlow = Math.max(glowTarget, lamp.pulse);
      const flicker = 0.92 + 0.08 * Math.sin(time * 7.5 + lamp.id * 2.3);
      lamp.bulbMat.uniforms.uEmissiveIntensity.value = (0.06 + activeGlow * 2.15) * flicker;
      lamp.bulbMat.uniforms.uColor.value.set(activeGlow > 0.2 ? '#fff0c4' : '#c6cfd8');
      lamp.halo.material.opacity = activeGlow * (0.48 + GLOBAL_UNIFORMS.uNightAmount.value * 0.32) * flicker;
      const hs = 1.45 + activeGlow * 0.75 + lamp.pulse * 0.65;
      lamp.halo.scale.set(hs, hs, 1.0);
    }
  }

  return {
    group,
    sculpted,
    cottageGroup,
    lamps,
    getHeight: sculpted.getHeight,
    update,
  };
}
