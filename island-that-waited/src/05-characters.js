// ============================================================================
// ORIGINAL CHARACTERS (Squash-Stretch, Anticipation, Blinking, Eye Tracking)
// & NATURAL FLOCKING WILDLIFE (Birds, Butterflies, Koi Fish, Fireflies)
// ============================================================================

/**
 * Helper to create expressive eyes with pupils & catchlights that support
 * automatic blinking and smooth 3D eye-tracking toward a target!
 */
function buildExpressiveEyes(spacing = 0.16, radius = 0.068, zOffset = 0.32, yOffset = 0.05) {
  const group = new THREE.Group();
  const scleraMat = createGhibliMaterial({ color: '#fffdf8', alwaysAwake: true, rimStrength: 0.2 });
  const pupilMat = createGhibliMaterial({ color: '#241a15', alwaysAwake: true, rimStrength: 0.1 });
  const glintMat = createGhibliMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 1.2, alwaysAwake: true });

  const eyes = [];
  [-spacing, spacing].forEach((ex) => {
    const socket = new THREE.Group();
    socket.position.set(ex, yOffset, zOffset);

    const sclera = new THREE.Mesh(new THREE.SphereGeometry(radius, 10, 8), scleraMat);
    sclera.scale.set(1.0, 1.12, 0.72);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.68, 8, 8), pupilMat);
    pupil.position.set(0, 0, radius * 0.48);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.24, 6, 6), glintMat);
    glint.position.set(radius * 0.24, radius * 0.24, radius * 0.42);
    pupil.add(glint);

    socket.add(sclera, pupil);
    group.add(socket);
    eyes.push({ socket, pupil, radius });
  });

  let blinkTimer = 1.8 + Math.random() * 2.8;
  let forceClosed = false;

  return {
    group,
    eyes,
    setClosed(closed) { forceClosed = closed; },
    update(dt, lookTargetWorld, parentObj) {
      // Periodic natural blink
      blinkTimer -= dt;
      let sy = 1.0;
      if (forceClosed) {
        sy = 0.09;
      } else if (blinkTimer < 0.16) {
        sy = Math.max(0.08, Math.abs(blinkTimer - 0.08) / 0.08);
      }
      if (blinkTimer <= 0) {
        blinkTimer = Math.random() < 0.2 ? 0.35 : (2.4 + Math.random() * 3.2);
      }

      // Eye tracking pupil shift in parent local space
      let lx = 0, ly = 0;
      if (lookTargetWorld && parentObj && !forceClosed) {
        const localT = parentObj.worldToLocal(lookTargetWorld.clone());
        lx = THREE.MathUtils.clamp(localT.x * 0.08, -0.35, 0.35);
        ly = THREE.MathUtils.clamp((localT.y - yOffset) * 0.06, -0.25, 0.25);
      }

      for (const e of eyes) {
        e.socket.scale.y = THREE.MathUtils.lerp(e.socket.scale.y, sy, 1.0 - Math.exp(-26 * dt));
        e.pupil.position.x = THREE.MathUtils.lerp(e.pupil.position.x, lx * e.radius, 1.0 - Math.exp(-10 * dt));
        e.pupil.position.y = THREE.MathUtils.lerp(e.pupil.position.y, ly * e.radius, 1.0 - Math.exp(-10 * dt));
      }
    },
  };
}

// ============================================================================
// 1. POSI THE LITTLE POSTMAN CREATURE (Original Woodland Courier Guide)
// ============================================================================

function buildPostmanCharacter(scene) {
  const root = new THREE.Group();
  const bodyRig = new THREE.Group();
  root.add(bodyRig);
  scene.add(root);

  const furMat = createGhibliMaterial({ color: '#b5744a', rimStrength: 0.45, alwaysAwake: true });
  const bellyMat = createGhibliMaterial({ color: '#fbf1dc', rimStrength: 0.35, alwaysAwake: true });
  const capMat = createGhibliMaterial({ color: '#4f7f5a', rimStrength: 0.42, alwaysAwake: true });
  const satchelMat = createGhibliMaterial({ color: '#7a4526', map: TEXTURES.wood, rimStrength: 0.32, alwaysAwake: true });
  const brassMat = createGhibliMaterial({ color: '#f2c764', emissive: '#ffbe4a', emissiveIntensity: 0.35, alwaysAwake: true });
  const envMat = createGhibliMaterial({ color: '#fff8e6', alwaysAwake: true });
  const waxMat = createGhibliMaterial({ color: '#c4463c', alwaysAwake: true });

  // Plump pear-shaped woodland torso
  const torso = new THREE.Mesh(sculptOrganicBlob(0.46, 2, 1001, 0.08, [0.95, 1.12, 0.92]), furMat);
  torso.position.y = 0.56;
  addInkOutline(torso, 0.024, '#362116');
  const belly = new THREE.Mesh(sculptOrganicBlob(0.35, 2, 1002, 0.06, [0.92, 1.05, 0.72]), bellyMat);
  belly.position.set(0, 0.52, 0.18);
  bodyRig.add(torso, belly);

  // Expressive Head Group (swivels smoothly to track camera/targets!)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.12, 0.04);
  bodyRig.add(headGroup);

  const head = new THREE.Mesh(sculptOrganicBlob(0.38, 2, 1003, 0.07, [1.08, 0.95, 1.0]), furMat);
  addInkOutline(head, 0.022, '#362116');
  const snout = new THREE.Mesh(sculptOrganicBlob(0.16, 1, 1004, 0.08, [1.15, 0.8, 0.9]), bellyMat);
  snout.position.set(0, -0.06, 0.32);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), createGhibliMaterial({ color: '#3b2418', alwaysAwake: true }));
  nose.position.set(0, -0.02, 0.43);

  // Cute tufted owl-fox ears
  [-0.26, 0.26].forEach((ex, idx) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.28, 7), furMat);
    ear.position.set(ex, 0.28, -0.04);
    ear.rotation.z = idx === 0 ? 0.35 : -0.35;
    addInkOutline(ear, 0.015, '#362116');
    headGroup.add(ear);
  });

  // Leafy Postman Cap with Brass Bell!
  const capDome = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), capMat);
  capDome.position.set(0, 0.22, -0.02);
  capDome.rotation.x = -0.14;
  addInkOutline(capDome, 0.018, '#223828');
  const capBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 0.06, 14, 1, false, -0.9, 1.8), capMat);
  capBrim.position.set(0, 0.22, 0.14);
  capBrim.rotation.x = 0.12;
  const capBell = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), brassMat);
  capBell.position.set(0.06, 0.56, 0.05);
  headGroup.add(head, snout, nose, capDome, capBrim, capBell);

  const eyeRig = buildExpressiveEyes(0.145, 0.072, 0.33, 0.04);
  headGroup.add(eyeRig.group);

  // Leather Postman Satchel slung across chest with a peeking wax-sealed letter!
  const strap = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.045, 6, 18), satchelMat);
  strap.position.set(0, 0.64, 0.02);
  strap.rotation.set(0.2, 0.3, 0.72);
  const bag = new THREE.Mesh(sculptBeveledBox(0.34, 0.32, 0.2, 0.04, 0.01, 1010), satchelMat);
  bag.position.set(0.36, 0.46, 0.16);
  bag.rotation.y = 0.45;
  addInkOutline(bag, 0.016, '#2b180e');
  const letterPeek = new THREE.Mesh(sculptBeveledBox(0.24, 0.18, 0.04, 0.01, 0.003, 1011), envMat);
  letterPeek.position.set(0.38, 0.64, 0.18);
  letterPeek.rotation.set(0.1, 0.45, -0.18);
  const letterSeal = new THREE.Mesh(new THREE.SphereGeometry(0.036, 7, 6), waxMat);
  letterSeal.position.set(0.41, 0.64, 0.21);
  bodyRig.add(strap, bag, letterPeek, letterSeal);

  // Expressive stubby arms & feet
  const armL = new THREE.Mesh(sculptOrganicBlob(0.13, 1, 1012, 0.08, [0.8, 1.5, 0.8]), furMat);
  armL.position.set(-0.44, 0.66, 0.08);
  const armR = armL.clone();
  armR.position.x = 0.44;
  const footL = new THREE.Mesh(sculptOrganicBlob(0.14, 1, 1013, 0.08, [1.0, 0.65, 1.35]), satchelMat);
  footL.position.set(-0.18, 0.09, 0.08);
  const footR = footL.clone();
  footR.position.x = 0.18;
  bodyRig.add(armL, armR, footL, footR);

  // Carried Gift Box (shown in Chapter 9: The Gift!)
  const giftBoxGroup = new THREE.Group();
  giftBoxGroup.position.set(0, 0.62, 0.56);
  giftBoxGroup.visible = false;
  const gBase = new THREE.Mesh(sculptBeveledBox(0.56, 0.44, 0.56, 0.03, 0.008, 1020), createGhibliMaterial({ color: '#fbf2dc', alwaysAwake: true }));
  const gRib1 = new THREE.Mesh(sculptBeveledBox(0.59, 0.46, 0.1, 0.01, 0.002, 1021), createGhibliMaterial({ color: CONFIG.favorites.color, alwaysAwake: true }));
  const gRib2 = new THREE.Mesh(sculptBeveledBox(0.1, 0.46, 0.59, 0.01, 0.002, 1022), createGhibliMaterial({ color: CONFIG.favorites.color, alwaysAwake: true }));
  const gLid = new THREE.Mesh(sculptBeveledBox(0.62, 0.12, 0.62, 0.03, 0.008, 1023), createGhibliMaterial({ color: '#f3e3c2', alwaysAwake: true }));
  gLid.position.y = 0.26;
  const gBowL = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.035, 6, 12), createGhibliMaterial({ color: '#c4463c', alwaysAwake: true }));
  gBowL.position.set(-0.08, 0.38, 0);
  gBowL.rotation.z = 0.5;
  const gBowR = gBowL.clone();
  gBowR.position.x = 0.08;
  gBowR.rotation.z = -0.5;
  addInkOutline(gBase, 0.018, '#4a301e');
  giftBoxGroup.add(gBase, gRib1, gRib2, gLid, gBowL, gBowR);
  // Generous clickable hit box for opening the gift in Ch 9!
  const giftHit = new THREE.Mesh(new THREE.SphereGeometry(1.1, 8, 8), new THREE.MeshBasicMaterial({ visible: false }));
  giftHit.userData = { interactType: 'gift_box' };
  giftBoxGroup.add(giftHit);
  bodyRig.add(giftBoxGroup);

  // Squash-and-stretch + hop animation state
  let targetPos = new THREE.Vector3(2.8, 1.0, 2.8);
  root.position.copy(targetPos);
  let squashVal = 1.0;
  let squashVel = 0.0;
  let hopPhase = 0.0;
  let cheering = 0.0;
  let waving = false;
  let giftOpenAnim = 0.0;

  function triggerBounce(impulse = 4.2) {
    squashVel += impulse;
  }

  function moveTo(pos, instant = false) {
    targetPos.copy(pos);
    if (instant) {
      root.position.copy(pos);
    } else {
      // Anticipation crouch before hopping!
      squashVal = 0.78;
      squashVel = 5.2;
    }
  }

  function update(dt, time, lookTarget) {
    // Move smoothly toward target with rhythmic bouncy hops!
    const dist = root.position.distanceTo(targetPos);
    if (dist > 0.08) {
      const step = Math.min(dist, dt * 5.2);
      const dir = targetPos.clone().sub(root.position).normalize();
      root.position.addScaledVector(dir, step);
      const desiredY = Math.atan2(dir.x, dir.z);
      root.rotation.y = THREE.MathUtils.lerp(root.rotation.y, desiredY, 1.0 - Math.exp(-8 * dt));
      hopPhase += dt * 11.5;
      const hopArc = Math.abs(Math.sin(hopPhase));
      bodyRig.position.y = hopArc * 0.42;
      squashVal = 0.88 + hopArc * 0.24;
      footL.position.z = 0.08 + Math.sin(hopPhase) * 0.14;
      footR.position.z = 0.08 - Math.sin(hopPhase) * 0.14;
    } else {
      // Springy squash-stretch settle + gentle idle breathing
      const acc = (1.0 - squashVal) * 48.0 - squashVel * 8.5;
      squashVel += acc * dt;
      squashVal = THREE.MathUtils.clamp(squashVal + squashVel * dt, 0.72, 1.32);

      const breathe = Math.sin(time * 2.6) * 0.032;
      const cheerBounce = cheering > 0 ? Math.abs(Math.sin(time * 11.0)) * 0.48 : 0;
      if (cheering > 0) cheering = Math.max(0, cheering - dt);
      bodyRig.position.y = cheerBounce;
      footL.position.z = 0.08;
      footR.position.z = 0.08;

      // Turn gently toward camera/lookTarget
      if (lookTarget) {
        const dx = lookTarget.x - root.position.x;
        const dz = lookTarget.z - root.position.z;
        const wantYaw = Math.atan2(dx, dz);
        let diff = wantYaw - root.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        root.rotation.y += diff * Math.min(1, dt * 4.0);
      }

      const sy = squashVal + breathe;
      const sxz = 1.0 / Math.sqrt(Math.max(0.5, sy));
      bodyRig.scale.set(sxz, sy, sxz);
    }

    if (dist > 0.08) {
      const sy = squashVal;
      const sxz = 1.0 / Math.sqrt(Math.max(0.5, sy));
      bodyRig.scale.set(sxz, sy, sxz);
    }

    // Arm gestures: wave warmly or hold gift box
    if (giftBoxGroup.visible) {
      armL.rotation.x = -0.95;
      armR.rotation.x = -0.95;
      if (giftOpenAnim > 0) {
        giftOpenAnim = Math.min(1, giftOpenAnim + dt * 1.4);
        gLid.position.y = 0.26 + giftOpenAnim * 0.75;
        gLid.rotation.x = -giftOpenAnim * 1.15;
        gLid.position.z = -giftOpenAnim * 0.42;
      }
    } else if (waving || cheering > 0) {
      armR.rotation.z = -2.4 + Math.sin(time * 10.0) * 0.45;
      armL.rotation.z = 0.25 + Math.sin(time * 4.0) * 0.1;
      armL.rotation.x = 0;
      armR.rotation.x = 0;
    } else {
      armL.rotation.set(0, 0, 0.18 + Math.sin(time * 2.5) * 0.08);
      armR.rotation.set(0, 0, -0.18 - Math.sin(time * 2.5) * 0.08);
    }

    // Subtle head tilt & eye tracking
    headGroup.rotation.z = Math.sin(time * 1.8) * 0.06;
    eyeRig.update(dt, lookTarget, headGroup);
  }

  return {
    root,
    giftBoxGroup,
    giftHit,
    moveTo,
    triggerBounce,
    cheer(dur = 2.4) { cheering = dur; triggerBounce(5.5); },
    setWaving(w) { waving = w; },
    showGiftBox(show) {
      giftBoxGroup.visible = show;
      if (show) {
        giftOpenAnim = 0;
        gLid.position.set(0, 0.26, 0);
        gLid.rotation.set(0, 0, 0);
      }
    },
    openGiftBox() { giftOpenAnim = 0.01; triggerBounce(5.0); },
    update,
  };
}

// ============================================================================
// 2. FIVE ORIGINAL FOREST SPIRITS (Distinct Shapes & Idle Behaviors!)
// ============================================================================

function buildForestSpirits(scene, homeIsland) {
  const spirits = [];

  const specs = [
    {
      id: 0,
      role: 'sleeping',
      color: '#eef5e4',
      accent: '#7db862',
      shape: [1.15, 0.78, 1.05],
      homePos: new THREE.Vector3(-4.1, homeIsland.getHeight(-4.1, -0.1), -0.1),
    },
    {
      id: 1,
      role: 'peeking',
      color: '#f5e8d0',
      accent: '#9c6b43', // Acorn cap!
      shape: [0.95, 1.08, 0.95],
      homePos: new THREE.Vector3(-4.4, homeIsland.getHeight(-4.4, 4.4), 4.4),
    },
    {
      id: 2,
      role: 'juggling',
      color: '#e0f4e8',
      accent: '#68b074',
      shape: [0.92, 1.24, 0.92],
      homePos: new THREE.Vector3(4.5, homeIsland.getHeight(4.5, 2.3), 2.3),
    },
    {
      id: 3,
      role: 'cursor',
      color: '#fff6e4',
      accent: CONFIG.favorites.color,
      shape: [1.0, 1.05, 1.0],
      homePos: new THREE.Vector3(0.9, homeIsland.getHeight(0.9, 5.4), 5.4),
    },
    {
      id: 4,
      role: 'lantern',
      color: '#e4eef8',
      accent: '#82a9d6',
      shape: [0.88, 1.38, 0.88],
      homePos: new THREE.Vector3(4.2, homeIsland.getHeight(4.2, -3.5), -3.5),
    },
  ];

  specs.forEach((sp, idx) => {
    const root = new THREE.Group();
    const rig = new THREE.Group();
    root.add(rig);
    root.position.copy(sp.homePos);
    scene.add(root);

    const bodyMat = createGhibliMaterial({
      color: sp.color,
      emissive: sp.color,
      emissiveIntensity: 0.14,
      alwaysAwake: true,
      rimStrength: 0.55,
    });
    const accMat = createGhibliMaterial({ color: sp.accent, alwaysAwake: true, rimStrength: 0.4 });

    const body = new THREE.Mesh(sculptOrganicBlob(0.36, 2, 1100 + idx * 17, 0.1, sp.shape), bodyMat);
    body.position.y = 0.36 * sp.shape[1];
    addInkOutline(body, 0.02, '#3a342e');
    rig.add(body);

    // Distinct silhouette headgear per forest spirit!
    if (sp.role === 'peeking') {
      // Cute sculpted acorn cap!
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.48), accMat);
      cap.position.y = 0.62;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.18, 5), accMat);
      stem.position.y = 0.96;
      rig.add(cap, stem);
    } else {
      // Twin cute sprout leaves on top of head!
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.028, 0.24, 5), accMat);
      stem.position.y = 0.72 * sp.shape[1] + 0.06;
      const leaf1 = new THREE.Mesh(sculptOrganicBlob(0.11, 1, 1120 + idx, 0.12, [1.6, 0.35, 0.8]), accMat);
      leaf1.position.set(0.11, 0.72 * sp.shape[1] + 0.18, 0);
      leaf1.rotation.z = 0.42;
      const leaf2 = leaf1.clone();
      leaf2.position.x = -0.11;
      leaf2.rotation.z = -0.42;
      rig.add(stem, leaf1, leaf2);
    }

    const eyes = buildExpressiveEyes(0.115, 0.056, 0.30 * sp.shape[2], 0.42 * sp.shape[1]);
    if (sp.role === 'sleeping') eyes.setClosed(true);
    rig.add(eyes.group);

    // Role-specific props!
    let extraProps = null;
    if (sp.role === 'sleeping') {
      // Floating sleep bubbles!
      const bubbles = [];
      for (let b = 0; b < 3; b++) {
        const bm = new THREE.Mesh(
          new THREE.SphereGeometry(0.055 + b * 0.018, 8, 8),
          createGhibliMaterial({ color: '#eef7ff', transparent: true, opacity: 0.75, alwaysAwake: true })
        );
        root.add(bm);
        bubbles.push(bm);
      }
      extraProps = { bubbles };
    } else if (sp.role === 'juggling') {
      // 3 sculpted juggling acorns!
      const acorns = [];
      const acornMat = createGhibliMaterial({ color: '#9c6238', alwaysAwake: true });
      for (let a = 0; a < 3; a++) {
        const ac = new THREE.Mesh(sculptOrganicBlob(0.08, 1, 1150 + a, 0.12, [0.9, 1.2, 0.9]), acornMat);
        addInkOutline(ac, 0.012, '#3a2212');
        root.add(ac);
        acorns.push(ac);
      }
      extraProps = { acorns };
    } else if (sp.role === 'lantern') {
      // Tiny glowing firefly twig lantern held by Spirit 4!
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.85, 5), createGhibliMaterial({ color: '#7a5236', alwaysAwake: true }));
      stick.position.set(0.38, 0.68, 0.14);
      stick.rotation.z = -0.22;
      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 8, 8),
        createGhibliMaterial({ color: '#fff3c4', emissive: '#ffbe55', emissiveIntensity: 2.2, alwaysAwake: true })
      );
      orb.position.set(0.5, 0.98, 0.14);
      rig.add(stick, orb);
      extraProps = { orb };
    }

    spirits.push({
      id: idx,
      role: sp.role,
      root,
      rig,
      eyes,
      homePos: sp.homePos.clone(),
      overrideTarget: null, // Used in Ch 1 lamp demo & Ch 6-9 Feast!
      extraProps,
      hopBurst: 0,
    });
  });

  function update(dt, time, lookTarget, cursorWorldPos) {
    for (const s of spirits) {
      if (s.overrideTarget) {
        // Hop smoothly to story/minigame target!
        const d = s.root.position.distanceTo(s.overrideTarget);
        if (d > 0.08) {
          const step = Math.min(d, dt * 6.0);
          s.root.position.addScaledVector(s.overrideTarget.clone().sub(s.root.position).normalize(), step);
          const arc = Math.abs(Math.sin(time * 12 + s.id));
          s.rig.position.y = arc * 0.45;
          const sy = 0.85 + arc * 0.3;
          s.rig.scale.set(1 / Math.sqrt(sy), sy, 1 / Math.sqrt(sy));
        } else {
          const hop = s.hopBurst > 0 ? Math.abs(Math.sin(time * 11 + s.id)) * 0.42 : Math.abs(Math.sin(time * 3.5 + s.id)) * 0.08;
          s.rig.position.y = hop;
          const sy = 1.0 + Math.sin(time * 3.5 + s.id) * 0.06;
          s.rig.scale.set(1 / Math.sqrt(sy), sy, 1 / Math.sqrt(sy));
        }
        if (s.hopBurst > 0) s.hopBurst = Math.max(0, s.hopBurst - dt);
        s.eyes.setClosed(false);
        if (lookTarget) {
          const yaw = Math.atan2(lookTarget.x - s.root.position.x, lookTarget.z - s.root.position.z);
          s.root.rotation.y = THREE.MathUtils.lerp(s.root.rotation.y, yaw, 1.0 - Math.exp(-5 * dt));
        }
        s.eyes.update(dt, lookTarget, s.rig);
        continue;
      }

      // Unique charming idle behaviors per Forest Spirit!
      if (s.role === 'sleeping') {
        s.eyes.setClosed(true);
        const breath = Math.sin(time * 1.9);
        const sy = 0.88 + breath * 0.09;
        s.rig.scale.set(1 / Math.sqrt(sy), sy, 1 / Math.sqrt(sy));
        s.rig.position.y = 0;
        s.extraProps.bubbles.forEach((bm, bi) => {
          const u = ((time * 0.45 + bi * 0.33) % 1.0);
          bm.position.set(0.2 + Math.sin(u * 5 + bi) * 0.14, 0.55 + u * 1.15, 0.15);
          bm.scale.setScalar(0.5 + u * 0.75);
          bm.material.uniforms.uAlpha.value = Math.sin(u * Math.PI) * 0.75;
        });
      } else if (s.role === 'peeking') {
        s.eyes.setClosed(false);
        // Playfully pops up, peeks around, ducks down!
        const cycle = (time * 0.45) % 1.0;
        let peekH = 0;
        if (cycle < 0.2) peekH = smoothstep01(cycle / 0.2);
        else if (cycle < 0.65) peekH = 1.0;
        else if (cycle < 0.82) peekH = 1.0 - smoothstep01((cycle - 0.65) / 0.17);
        s.rig.position.y = -0.45 + peekH * 0.52;
        const sy = 0.88 + peekH * 0.18;
        s.rig.scale.set(1 / Math.sqrt(sy), sy, 1 / Math.sqrt(sy));
        s.root.rotation.y = Math.sin(time * 1.4) * 0.45 + 0.4;
      } else if (s.role === 'juggling') {
        s.eyes.setClosed(false);
        const beat = Math.sin(time * 5.2);
        const sy = 0.94 + Math.abs(beat) * 0.12;
        s.rig.scale.set(1 / Math.sqrt(sy), sy, 1 / Math.sqrt(sy));
        s.rig.position.y = Math.max(0, beat) * 0.1;
        s.extraProps.acorns.forEach((ac, ai) => {
          const ph = (time * 2.6 + (ai / 3) * Math.PI * 2);
          ac.position.set(
            Math.cos(ph) * 0.52,
            0.78 + Math.abs(Math.sin(ph)) * 0.88,
            0.22 + Math.sin(ph * 2) * 0.12
          );
          ac.rotation.x += dt * 4.0;
        });
        s.root.rotation.y = 0.25 + Math.sin(time * 1.1) * 0.18;
      } else if (s.role === 'cursor') {
        s.eyes.setClosed(false);
        // Follows pointer/finger eagerly within Home Meadow bounds!
        let desired = s.homePos.clone();
        if (cursorWorldPos && cursorWorldPos.distanceTo(ISLANDS_META[0].pos) < 7.8) {
          desired.set(
            THREE.MathUtils.clamp(cursorWorldPos.x, -6.5, 6.5),
            homeIsland.getHeight(THREE.MathUtils.clamp(cursorWorldPos.x, -6.5, 6.5), THREE.MathUtils.clamp(cursorWorldPos.z, -6.5, 6.5)),
            THREE.MathUtils.clamp(cursorWorldPos.z, -6.5, 6.5)
          );
          // Keep respectfully outside cottage center
          if (Math.hypot(desired.x + 1.65, desired.z + 2.1) < 3.4) desired.copy(s.homePos);
        }
        const dist = s.root.position.distanceTo(desired);
        if (dist > 0.25) {
          const dir = desired.clone().sub(s.root.position).normalize();
          s.root.position.addScaledVector(dir, Math.min(dist, dt * 3.1));
          const hop = Math.abs(Math.sin(time * 10.5));
          s.rig.position.y = hop * 0.34;
          const sy = 0.86 + hop * 0.26;
          s.rig.scale.set(1 / Math.sqrt(sy), sy, 1 / Math.sqrt(sy));
          s.root.rotation.y = Math.atan2(dir.x, dir.z);
        } else {
          const sy = 1.0 + Math.sin(time * 3.2) * 0.05;
          s.rig.scale.set(1 / Math.sqrt(sy), sy, 1 / Math.sqrt(sy));
          s.rig.position.y = 0;
        }
      } else if (s.role === 'lantern') {
        s.eyes.setClosed(false);
        const sway = Math.sin(time * 2.1);
        s.rig.rotation.z = sway * 0.08;
        const sy = 1.0 + Math.cos(time * 2.1) * 0.045;
        s.rig.scale.set(1 / Math.sqrt(sy), sy, 1 / Math.sqrt(sy));
        s.extraProps.orb.position.y = 0.98 + Math.sin(time * 3.6) * 0.06;
      }

      s.eyes.update(dt, cursorWorldPos || lookTarget, s.rig);
    }
  }

  return {
    spirits,
    setOverrides(targets) {
      spirits.forEach((s, i) => {
        s.overrideTarget = targets && targets[i] ? targets[i].clone() : null;
      });
    },
    clearOverrides() {
      spirits.forEach((s) => { s.overrideTarget = null; });
    },
    pulseSpirit(idx, dur = 1.1) {
      if (spirits[idx]) spirits[idx].hopBurst = dur;
    },
    update,
  };
}

// ============================================================================
// 3. MOMO THE SLEEPY CAT-SIZED GUARDIAN (Wakes & Stretches on Restoration!)
// ============================================================================

function buildGuardianCat(scene, homeIsland) {
  const root = new THREE.Group();
  const rig = new THREE.Group();
  root.add(rig);

  const restX = 1.75, restZ = -0.35;
  const restPos = new THREE.Vector3(restX, homeIsland.getHeight(restX, restZ), restZ);
  root.position.copy(restPos);
  root.rotation.y = 0.55;
  scene.add(root);

  const furMat = createGhibliMaterial({ color: '#e6944e', rimStrength: 0.46, alwaysAwake: true });
  const stripeMat = createGhibliMaterial({ color: '#c46c32', rimStrength: 0.35, alwaysAwake: true });
  const creamMat = createGhibliMaterial({ color: '#fff5df', rimStrength: 0.38, alwaysAwake: true });
  const collarMat = createGhibliMaterial({ color: CONFIG.favorites.color, alwaysAwake: true });
  const bellMat = createGhibliMaterial({ color: '#f7d06b', emissive: '#ffbe4a', emissiveIntensity: 0.4, alwaysAwake: true });

  // Plump Cat Body + Chest Fluff
  const body = new THREE.Mesh(sculptOrganicBlob(0.42, 2, 1201, 0.08, [0.95, 0.78, 1.38]), furMat);
  body.position.set(0, 0.34, 0);
  addInkOutline(body, 0.022, '#4a2914');
  const chest = new THREE.Mesh(sculptOrganicBlob(0.28, 1, 1202, 0.08, [0.95, 0.9, 0.8]), creamMat);
  chest.position.set(0, 0.32, 0.42);
  // Subtle tabby back stripes
  const stripe1 = new THREE.Mesh(sculptOrganicBlob(0.22, 1, 1203, 0.08, [1.35, 0.25, 0.25]), stripeMat);
  stripe1.position.set(0, 0.62, 0.05);
  const stripe2 = stripe1.clone();
  stripe2.position.z = -0.22;
  rig.add(body, chest, stripe1, stripe2);

  // Expressive Head Group
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.55, 0.48);
  const head = new THREE.Mesh(sculptOrganicBlob(0.32, 2, 1204, 0.07, [1.12, 0.94, 0.96]), furMat);
  addInkOutline(head, 0.02, '#4a2914');
  const muzzle = new THREE.Mesh(sculptOrganicBlob(0.14, 1, 1205, 0.06, [1.25, 0.75, 0.85]), creamMat);
  muzzle.position.set(0, -0.08, 0.25);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.042, 7, 6), createGhibliMaterial({ color: '#d4746a', alwaysAwake: true }));
  nose.position.set(0, -0.04, 0.35);
  [-0.22, 0.22].forEach((ex, i) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 6), furMat);
    ear.position.set(ex, 0.25, -0.02);
    ear.rotation.z = i === 0 ? 0.32 : -0.32;
    addInkOutline(ear, 0.015, '#4a2914');
    headGroup.add(ear);
  });
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.042, 6, 16), collarMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, -0.18, -0.08);
  const bell = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), bellMat);
  bell.position.set(0, -0.24, 0.16);
  headGroup.add(head, muzzle, nose, collar, bell);

  const eyes = buildExpressiveEyes(0.125, 0.058, 0.27, 0.02);
  eyes.setClosed(true);
  headGroup.add(eyes.group);
  rig.add(headGroup);

  // Front & Back Paws (animated cleanly during classic cat stretch!)
  const pawFL = new THREE.Mesh(sculptOrganicBlob(0.11, 1, 1210, 0.08, [0.95, 0.65, 1.45]), creamMat);
  pawFL.position.set(-0.2, 0.08, 0.44);
  const pawFR = pawFL.clone();
  pawFR.position.x = 0.2;
  const pawBL = pawFL.clone();
  pawBL.position.set(-0.24, 0.08, -0.36);
  const pawBR = pawFL.clone();
  pawBR.position.set(0.24, 0.08, -0.36);
  rig.add(pawFL, pawFR, pawBL, pawBR);

  // Fluffy Banded Tail!
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.36, -0.52);
  const tailGeo = sculptTaperedTube([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0.25, -0.36),
    new THREE.Vector3(0, 0.68, -0.45),
    new THREE.Vector3(0, 0.92, -0.24),
  ], 0.11, 0.075, 12, 7, 1220);
  const tailMesh = new THREE.Mesh(tailGeo, furMat);
  addInkOutline(tailMesh, 0.016, '#4a2914');
  tailPivot.add(tailMesh);
  rig.add(tailPivot);

  let state = 'sleeping'; // 'sleeping' | 'stretching' | 'awake'
  let stretchT = 0.0;
  let overridePos = null;

  function wakeUp() {
    if (state === 'sleeping') {
      state = 'stretching';
      stretchT = 0.0;
    }
  }

  function update(dt, time, lookTarget) {
    if (overridePos) {
      root.position.lerp(overridePos, 1.0 - Math.exp(-3.5 * dt));
      if (lookTarget) {
        const yaw = Math.atan2(lookTarget.x - root.position.x, lookTarget.z - root.position.z);
        root.rotation.y = THREE.MathUtils.lerp(root.rotation.y, yaw, 1.0 - Math.exp(-4 * dt));
      }
    }

    if (state === 'sleeping') {
      eyes.setClosed(true);
      const breath = Math.sin(time * 1.6);
      rig.scale.set(1.06 + breath * 0.04, 0.78 - breath * 0.04, 0.96);
      headGroup.position.set(0.08, 0.36, 0.44);
      headGroup.rotation.set(0.32, 0.35, 0.25);
      tailPivot.rotation.set(-0.95, 0.85, 0);
      pawFL.position.set(-0.2, 0.08, 0.42);
      pawFR.position.set(0.2, 0.08, 0.42);
    } else if (state === 'stretching') {
      stretchT += dt * 0.38;
      // Classic adorable cat stretch: front bows down & paws reach forward, rump & tail arch high!
      const s = Math.sin(Math.min(1, stretchT) * Math.PI);
      eyes.setClosed(stretchT < 0.65);
      rig.scale.set(1.0 - s * 0.14, 0.96 + s * 0.14, 1.0 + s * 0.34);
      body.rotation.x = s * 0.36;
      headGroup.position.set(0, 0.56 - s * 0.22, 0.48 + s * 0.24);
      headGroup.rotation.set(s * 0.22, 0, 0);
      pawFL.position.set(-0.2, 0.08, 0.44 + s * 0.42);
      pawFR.position.set(0.2, 0.08, 0.44 + s * 0.42);
      tailPivot.rotation.set(s * 0.45, Math.sin(time * 6) * 0.15, 0);
      if (stretchT >= 1.0) {
        state = 'awake';
        body.rotation.x = 0;
        eyes.setClosed(false);
      }
    } else {
      // Cozy awake sitting/purring guardian!
      eyes.setClosed(false);
      const purr = Math.sin(time * 2.8) * 0.025;
      rig.scale.set(1.0, 1.0 + purr, 1.0);
      body.rotation.x = 0;
      headGroup.position.set(0, 0.62, 0.48);
      headGroup.rotation.set(-0.08, Math.sin(time * 0.9) * 0.22, Math.sin(time * 1.4) * 0.07);
      pawFL.position.set(-0.2, 0.08, 0.44);
      pawFR.position.set(0.2, 0.08, 0.44);
      tailPivot.rotation.set(0.12, Math.sin(time * 2.4) * 0.35, Math.cos(time * 2.4) * 0.12);
    }

    eyes.update(dt, lookTarget, headGroup);
  }

  return {
    root,
    wakeUp,
    setState(st) { state = st; },
    moveTo(pos) { overridePos = pos ? pos.clone() : null; },
    resetHome() { overridePos = null; root.position.copy(restPos); root.rotation.y = 0.55; state = 'sleeping'; },
    update,
  };
}

// ============================================================================
// 4. FLOCKING WILDLIFE (Birds, Butterflies, Articulated Koi Fish, Fireflies)
// ============================================================================

function buildFlockingWildlife(scene, waterIsland) {
  const rng = createRng(1400);

  // ---- A. FLOCKING SKY BIRDS (14 painted swallows) ----
  const birds = [];
  const birdBodyMat = createGhibliMaterial({ color: '#fbf6ec', rimStrength: 0.45, alwaysAwake: true });
  const birdWingMat = createGhibliMaterial({ color: '#6b94bd', side: THREE.DoubleSide, alwaysAwake: true });
  const wingGeo = new THREE.PlaneGeometry(0.45, 0.2);
  wingGeo.translate(0.22, 0, 0);

  for (let i = 0; i < 14; i++) {
    const bg = new THREE.Group();
    const bBody = new THREE.Mesh(sculptOrganicBlob(0.14, 1, 1410 + i, 0.08, [0.75, 0.72, 1.85]), birdBodyMat);
    const wL = new THREE.Mesh(wingGeo, birdWingMat);
    wL.rotation.x = Math.PI / 2;
    wL.scale.x = -1;
    const wR = new THREE.Mesh(wingGeo, birdWingMat);
    wR.rotation.x = Math.PI / 2;
    bg.add(bBody, wL, wR);
    scene.add(bg);

    birds.push({
      group: bg,
      wL,
      wR,
      angle: (i / 14) * Math.PI * 2,
      radius: 16 + (i % 4) * 7.5 + rng() * 5,
      height: 11 + rng() * 9,
      speed: 0.24 + rng() * 0.14,
      flapPhase: rng() * Math.PI * 2,
      flockOffset: (i % 3) * 0.18,
    });
  }

  // ---- B. BUTTERFLIES (24 colorful double-winged painted butterflies) ----
  const butterflies = [];
  const bPalette = [CONFIG.favorites.color, '#f7b8cc', '#9fd6f0', '#ffe38a', '#d8b6f2'];
  const bWingGeo = new THREE.CircleGeometry(0.16, 7);
  bWingGeo.translate(0.14, 0, 0);

  for (let i = 0; i < 24; i++) {
    const islandIdx = i % 5;
    const center = ISLANDS_META[islandIdx].pos;
    const bf = new THREE.Group();
    const wMat = createGhibliMaterial({ color: bPalette[i % bPalette.length], side: THREE.DoubleSide, alwaysAwake: true });
    const lW = new THREE.Mesh(bWingGeo, wMat);
    lW.scale.x = -1;
    const rW = new THREE.Mesh(bWingGeo, wMat);
    bf.add(lW, rW);
    scene.add(bf);

    butterflies.push({
      group: bf,
      lW,
      rW,
      islandIdx,
      center: center.clone(),
      ang: rng() * Math.PI * 2,
      rad: 2.2 + rng() * 5.2,
      baseY: center.y + 1.8 + rng() * 2.2,
      speed: 0.55 + rng() * 0.65,
      phase: rng() * Math.PI * 2,
    });
  }

  // ---- C. ARTICULATED KOI FISH IN WATER GARDEN POND (7 koi!) ----
  const koiList = [];
  const koiColors = ['#f06c38', '#fff7eb', '#f5a83b', '#e65445', '#fff4e0', '#f28238', '#f7c548'];
  const pondWorldCenter = ISLANDS_META[2].pos.clone().add(new THREE.Vector3(0, waterIsland.pondY - 0.12, 0.2));

  for (let i = 0; i < 7; i++) {
    const kg = new THREE.Group();
    const kMat = createGhibliMaterial({ color: koiColors[i], rimStrength: 0.5, alwaysAwake: true });
    const kBody = new THREE.Mesh(sculptOrganicBlob(0.16, 1, 1460 + i, 0.08, [0.68, 0.72, 2.05]), kMat);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.34, 4), kMat);
    tail.rotation.x = Math.PI / 2;
    tail.scale.set(0.32, 1.0, 1.15);
    tail.position.z = -0.38;
    kg.add(kBody, tail);
    scene.add(kg);

    koiList.push({
      group: kg,
      tail,
      phase: (i / 7) * Math.PI * 2,
      radX: 1.4 + (i % 3) * 0.95,
      radZ: 1.2 + ((i + 1) % 3) * 0.85,
      speed: 0.52 + rng() * 0.25,
      leapT: 0,
    });
  }

  function triggerKoiLeap(idx) {
    const k = koiList[idx % koiList.length];
    if (k && k.leapT <= 0) k.leapT = 0.01;
  }

  // ---- D. POOLED FIREFLIES (Drift warmly at dusk/night + SPELL CONFIG.name in Chapter 8!) ----
  const fireflyCount = 340;
  const ffPositions = new Float32Array(fireflyCount * 3);
  const ffHome = [];
  const ffTargets = []; // 3D dot-matrix letter positions spelling CONFIG.name!
  const ffPhases = new Float32Array(fireflyCount);

  // Rasterize CONFIG.name onto an offscreen canvas to generate crisp 3D firefly sky-spelling coordinates!
  const nameCanvas = document.createElement('canvas');
  nameCanvas.width = 520;
  nameCanvas.height = 110;
  const nctx = nameCanvas.getContext('2d');
  nctx.fillStyle = '#000';
  nctx.fillRect(0, 0, 520, 110);
  nctx.fillStyle = '#fff';
  nctx.font = 'bold 58px Georgia, serif';
  nctx.textAlign = 'center';
  nctx.textBaseline = 'middle';
  nctx.fillText(CONFIG.name, 260, 56);
  const nData = nctx.getImageData(0, 0, 520, 110).data;
  const litPts = [];
  for (let y = 0; y < 110; y += 3) {
    for (let x = 0; x < 520; x += 3) {
      if (nData[(y * 520 + x) * 4] > 140) {
        litPts.push([(x - 260) * 0.048, (55 - y) * 0.052]);
      }
    }
  }
  const spellOrigin = ISLANDS_META[5].pos.clone().add(new THREE.Vector3(0.5, 9.2, -3.0));

  for (let i = 0; i < fireflyCount; i++) {
    const isl = ISLANDS_META[i % 6];
    const ang = rng() * Math.PI * 2;
    const rad = 1.5 + rng() * 9.5;
    const hx = isl.pos.x + Math.cos(ang) * rad;
    const hy = isl.pos.y + 1.4 + rng() * 5.2;
    const hz = isl.pos.z + Math.sin(ang) * rad;
    ffHome.push(new THREE.Vector3(hx, hy, hz));
    ffPositions[i * 3] = hx;
    ffPositions[i * 3 + 1] = hy;
    ffPositions[i * 3 + 2] = hz;
    ffPhases[i] = rng() * Math.PI * 2;

    if (litPts.length > 0) {
      const lp = litPts[Math.floor((i / fireflyCount) * litPts.length)];
      ffTargets.push(new THREE.Vector3(spellOrigin.x + lp[0], spellOrigin.y + lp[1], spellOrigin.z + (rng() - 0.5) * 0.25));
    } else {
      ffTargets.push(spellOrigin.clone());
    }
  }

  const ffGeo = new THREE.BufferGeometry();
  ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPositions, 3));
  const ffMat = new THREE.PointsMaterial({
    map: TEXTURES.softGlow,
    color: '#ffe388',
    size: 0.72,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  });
  const fireflyPoints = new THREE.Points(ffGeo, ffMat);
  scene.add(fireflyPoints);

  let spellNameBlend = 0.0;
  let spellNameTarget = 0.0;

  function update(dt, time, islandAwakeArr) {
    const anyAwake = islandAwakeArr.some(Boolean);

    // 1. Flocking Sky Birds
    for (const b of birds) {
      b.group.visible = anyAwake;
      if (!anyAwake) continue;
      b.angle += dt * b.speed;
      const nx = Math.cos(b.angle) * b.radius;
      const nz = Math.sin(b.angle) * b.radius - 4;
      const ny = b.height + Math.sin(time * 0.8 + b.flapPhase) * 2.2;
      const lookX = Math.cos(b.angle + 0.08) * b.radius;
      const lookZ = Math.sin(b.angle + 0.08) * b.radius - 4;
      b.group.position.set(nx, ny, nz);
      b.group.lookAt(lookX, ny, lookZ);
      const flap = Math.sin(time * 10.5 + b.flapPhase) * 0.68;
      b.wL.rotation.y = flap;
      b.wR.rotation.y = -flap;
    }

    // 2. Butterflies fluttering over awakened islands
    for (const bf of butterflies) {
      const awake = islandAwakeArr[bf.islandIdx];
      bf.group.visible = awake && GLOBAL_UNIFORMS.uNightAmount.value < 0.7 && GLOBAL_UNIFORMS.uRainAmount.value < 0.5;
      if (!bf.group.visible) continue;
      bf.ang += dt * bf.speed;
      const x = bf.center.x + Math.cos(bf.ang) * bf.rad;
      const z = bf.center.z + Math.sin(bf.ang * 1.3 + bf.phase) * bf.rad;
      const y = bf.baseY + Math.sin(time * 3.1 + bf.phase) * 0.65;
      bf.group.position.set(x, y, z);
      bf.group.rotation.y = -bf.ang + Math.PI * 0.5;
      const fl = Math.sin(time * 18.0 + bf.phase) * 0.95;
      bf.lW.rotation.y = fl;
      bf.rW.rotation.y = -fl;
    }

    // 3. Articulated Koi Fish in Water Garden pond
    for (const k of koiList) {
      k.phase += dt * k.speed;
      const x = pondWorldCenter.x + Math.cos(k.phase) * k.radX;
      const z = pondWorldCenter.z + Math.sin(k.phase * 2.0) * k.radZ * 0.65;
      const nx = pondWorldCenter.x + Math.cos(k.phase + 0.08) * k.radX;
      const nz = pondWorldCenter.z + Math.sin((k.phase + 0.08) * 2.0) * k.radZ * 0.65;
      let y = pondWorldCenter.y;
      if (k.leapT > 0) {
        k.leapT += dt * 1.45;
        y += Math.sin(Math.min(1, k.leapT) * Math.PI) * 1.65;
        if (k.leapT >= 1.0) k.leapT = 0;
      }
      k.group.position.set(x, y, z);
      k.group.lookAt(nx, y, nz);
      k.tail.rotation.y = Math.sin(time * 12.0 + k.phase) * 0.42;
    }

    // 4. Pooled Fireflies (ambient + spelling CONFIG.name in Celebration!)
    spellNameBlend = THREE.MathUtils.lerp(spellNameBlend, spellNameTarget, 1.0 - Math.exp(-1.5 * dt));
    const nightGlow = Math.max(GLOBAL_UNIFORMS.uNightAmount.value, spellNameBlend);
    ffMat.opacity = THREE.MathUtils.clamp((anyAwake ? 0.22 : 0.0) + nightGlow * 0.78, 0, 0.96);
    ffMat.size = THREE.MathUtils.lerp(0.62, 0.56, spellNameBlend);

    const posAttr = ffGeo.attributes.position;
    for (let i = 0; i < fireflyCount; i++) {
      const h = ffHome[i];
      const ph = ffPhases[i];
      const hx = h.x + Math.sin(time * 0.9 + ph) * 0.85;
      const hy = h.y + Math.cos(time * 1.2 + ph * 1.3) * 0.55;
      const hz = h.z + Math.cos(time * 0.8 + ph) * 0.85;

      const t = ffTargets[i];
      const tx = t.x + Math.sin(time * 2.5 + ph) * 0.05;
      const ty = t.y + Math.cos(time * 2.2 + ph) * 0.05;
      const tz = t.z;

      posAttr.setXYZ(
        i,
        THREE.MathUtils.lerp(hx, tx, spellNameBlend),
        THREE.MathUtils.lerp(hy, ty, spellNameBlend),
        THREE.MathUtils.lerp(hz, tz, spellNameBlend)
      );
    }
    posAttr.needsUpdate = true;
  }

  return {
    triggerKoiLeap,
    setSpellName(active) { spellNameTarget = active ? 1.0 : 0.0; },
    update,
  };
}
