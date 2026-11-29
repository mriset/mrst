// ============================================================================
// STORY STATE MACHINE, PROLOGUE ENVELOPE->ORIGAMI BIRD, CHAPTER 1-5 MINI-GAMES
// & PROCEDURAL WATERCOLOR POLAROID ILLUSTRATOR
// ============================================================================

const CHAPTER_INFO = [
  { id: 0, kicker: 'Prolog', name: 'Sampul Surat' },
  { id: 1, kicker: 'Bab I · Padang Rumah', name: 'Lentera Pondok' },
  { id: 2, kicker: 'Bab II · Pohon Agung', name: 'Kelopak Musim Semi' },
  { id: 3, kicker: 'Bab III · Taman Air', name: 'Melodi Teratai' },
  { id: 4, kicker: 'Bab IV · Bukit Kincir', name: 'Angin & Layang-Layang' },
  { id: 5, kicker: 'Bab V · Stasiun Langit', name: `Kereta Menuju ${CLEAN_NICKNAME}` },
  { id: 6, kicker: 'Bab VI · Puncak Bintang', name: 'Perjamuan Ulang Tahun' },
  { id: 7, kicker: 'Bab VII · Puncak Bintang', name: 'Permohonan & Tiup Lilin' },
  { id: 8, kicker: 'Bab VIII · Puncak Bintang', name: 'Perayaan Langit' },
  { id: 9, kicker: 'Bab IX · Hadiah Untukmu', name: 'Surat & Kartu Doa' },
  { id: 10, kicker: 'Mode Bebas', name: 'Jelajahi Kepulauan' },
];

// ---- PROCEDURAL WATERCOLOR POLAROID ILLUSTRATOR ----
const POLAROID_CACHE = new Map();

function getPolaroidImageUrl(memIndex) {
  const mem = CONFIG.memories[memIndex];
  if (!mem) return '';
  if (mem.photo) return mem.photo;
  if (POLAROID_CACHE.has(memIndex)) return POLAROID_CACHE.get(memIndex);

  const canvas = document.createElement('canvas');
  canvas.width = 480;
  canvas.height = 360;
  const ctx = canvas.getContext('2d');
  const rng = createRng(9000 + memIndex * 111);

  const themes = [
    // 0: Home Meadow warm twilight cottage
    { sky: ['#68a8de', '#f9dfa8', '#fceec9'], hill: '#6fa850', accent: '#c95c46' },
    // 1: Great Tree spring sakura blossoms
    { sky: ['#5ea2db', '#f7d5dc', '#fff1e0'], hill: '#5c9c56', accent: '#f5a3bc' },
    // 2: Water Garden sunlit turquoise pond
    { sky: ['#4998d6', '#bce8ec', '#eef7e0'], hill: '#5b9e6a', accent: '#48b2b8' },
    // 3: Windmill Hill honey golden hour
    { sky: ['#5269a6', '#f2a46c', '#ffe3a3'], hill: '#8cb84c', accent: CONFIG.favorites.color },
    // 4: Sky Station rose-indigo twilight train
    { sky: ['#243366', '#8d5b86', '#f2a280'], hill: '#4c7560', accent: '#e6b85c' },
  ];
  const th = themes[memIndex] || themes[0];

  // Sky watercolor wash
  const skyGrad = ctx.createLinearGradient(0, 0, 0, 260);
  skyGrad.addColorStop(0, th.sky[0]);
  skyGrad.addColorStop(0.62, th.sky[1]);
  skyGrad.addColorStop(1, th.sky[2]);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, 480, 360);

  // Soft painterly cumulus clouds
  ctx.fillStyle = 'rgba(255, 252, 245, 0.72)';
  for (let c = 0; c < 6; c++) {
    const cx = 40 + c * 84 + (rng() - 0.5) * 30;
    const cy = 62 + (c % 2) * 34 + rng() * 20;
    for (let l = 0; l < 4; l++) {
      ctx.beginPath();
      ctx.arc(cx + (l - 1.5) * 24, cy + Math.sin(l) * 8, 22 + rng() * 14, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Rolling distant & foreground hills
  ctx.fillStyle = th.hill;
  ctx.beginPath();
  ctx.moveTo(0, 360);
  ctx.lineTo(0, 245);
  ctx.quadraticCurveTo(130, 200, 250, 242);
  ctx.quadraticCurveTo(375, 275, 480, 222);
  ctx.lineTo(480, 360);
  ctx.closePath();
  ctx.fill();

  // Bespoke scene motif per memory!
  if (memIndex === 0) {
    // Crooked Cottage + glowing windows + curling chimney smoke
    ctx.fillStyle = '#faf0d7';
    ctx.strokeStyle = '#4a3020'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.rect(185, 165, 118, 86); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#b95440';
    ctx.beginPath(); ctx.moveTo(168, 168); ctx.lineTo(246, 108); ctx.lineTo(320, 168); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Chimney & smoke
    ctx.fillStyle = '#8d8074'; ctx.fillRect(202, 105, 18, 36);
    ctx.fillStyle = 'rgba(255,252,244,0.75)';
    for (let s = 0; s < 5; s++) { ctx.beginPath(); ctx.arc(212 + s * 10, 92 - s * 14, 10 + s * 3, 0, Math.PI * 2); ctx.fill(); }
    // Glowing window
    ctx.fillStyle = '#ffd978'; ctx.fillRect(245, 188, 36, 34); ctx.strokeRect(245, 188, 36, 34);
    ctx.beginPath(); ctx.moveTo(263, 188); ctx.lineTo(263, 222); ctx.moveTo(245, 205); ctx.lineTo(281, 205); ctx.stroke();
    ctx.fillStyle = '#7d4d32'; ctx.fillRect(202, 198, 28, 52); ctx.strokeRect(202, 198, 28, 52);
  } else if (memIndex === 1) {
    // Great Tree + cherry blossoms + hanging lanterns
    ctx.fillStyle = '#6e4a32';
    ctx.beginPath(); ctx.moveTo(212, 265); ctx.quadraticCurveTo(222, 175, 230, 145); ctx.lineTo(256, 145); ctx.quadraticCurveTo(260, 185, 272, 265); ctx.closePath(); ctx.fill();
    const lobes = [[240, 118, 66, '#6ca854'], [185, 134, 48, '#f5b3c8'], [296, 130, 52, '#f7c2d2'], [240, 82, 46, '#8ac466']];
    lobes.forEach(([x, y, r, col]) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); });
    // Glowing hanging lanterns & falling petals
    [[180, 195], [295, 185], [240, 212]].forEach(([x, y]) => {
      ctx.fillStyle = '#ffdc82'; ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.fill();
    });
    for (let p = 0; p < 24; p++) {
      ctx.fillStyle = '#ffd5e2';
      ctx.beginPath(); ctx.ellipse(120 + rng() * 240, 130 + rng() * 170, 5, 3, rng() * 3, 0, Math.PI * 2); ctx.fill();
    }
  } else if (memIndex === 2) {
    // Turquoise Pond + Arched Stone Bridge + Lotus Lily Pads
    ctx.fillStyle = '#4fb8bf';
    ctx.beginPath(); ctx.ellipse(240, 265, 165, 62, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8b8378'; ctx.lineWidth = 18;
    ctx.beginPath(); ctx.arc(240, 290, 115, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    ctx.strokeStyle = '#524b42'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(240, 290, 124, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    [[170, 270], [238, 286], [306, 268]].forEach(([x, y]) => {
      ctx.fillStyle = '#6db862'; ctx.beginPath(); ctx.ellipse(x, y, 22, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f9bfd0'; ctx.beginPath(); ctx.arc(x, y - 5, 8, 0, Math.PI * 2); ctx.fill();
    });
  } else if (memIndex === 3) {
    // Windmill + tall golden grass + soaring diamond kite!
    ctx.fillStyle = '#fbf0d8'; ctx.strokeStyle = '#4a3222'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(155, 265); ctx.lineTo(175, 145); ctx.lineTo(220, 145); ctx.lineTo(238, 265); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#bf5b48'; ctx.beginPath(); ctx.arc(198, 145, 25, Math.PI, 0); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#6e4930'; ctx.lineWidth = 5;
    for (let s = 0; s < 4; s++) {
      const a = 0.4 + s * Math.PI / 2;
      ctx.beginPath(); ctx.moveTo(198, 148); ctx.lineTo(198 + Math.cos(a) * 68, 148 + Math.sin(a) * 68); ctx.stroke();
    }
    // Soaring favorite-color diamond kite
    ctx.strokeStyle = 'rgba(255,250,235,0.75)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(275, 265); ctx.quadraticCurveTo(310, 175, 355, 92); ctx.stroke();
    ctx.fillStyle = CONFIG.favorites.color; ctx.strokeStyle = '#4a2e1a'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(355, 66); ctx.lineTo(376, 92); ctx.lineTo(355, 120); ctx.lineTo(334, 92); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else {
    // Twilight Sky Train chugging under sparkling stars!
    for (let s = 0; s < 35; s++) {
      ctx.fillStyle = 'rgba(255,248,210,0.85)';
      ctx.beginPath(); ctx.arc(rng() * 480, rng() * 140, 1.2 + rng() * 2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = '#d9b164'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, 238); ctx.quadraticCurveTo(240, 205, 480, 230); ctx.stroke();
    // Little steam train silhouette
    ctx.fillStyle = '#c44b42'; ctx.fillRect(150, 182, 85, 38);
    ctx.fillStyle = '#467058'; ctx.fillRect(235, 192, 68, 28);
    ctx.fillStyle = '#383d46'; ctx.fillRect(280, 166, 14, 28);
    ctx.fillStyle = '#ffe38c'; ctx.fillRect(166, 192, 18, 14); ctx.fillRect(194, 192, 18, 14);
    ctx.beginPath(); ctx.arc(306, 205, 7, 0, Math.PI * 2); ctx.fill();
  }

  // Subtle watercolor grain & warm framing wash
  for (let i = 0; i < 65; i++) {
    ctx.fillStyle = `rgba(255, 245, 224, ${0.03 + rng() * 0.04})`;
    ctx.beginPath();
    ctx.arc(rng() * 480, rng() * 360, 18 + rng() * 44, 0, Math.PI * 2);
    ctx.fill();
  }

  const url = canvas.toDataURL('image/png');
  POLAROID_CACHE.set(memIndex, url);
  return url;
}

// ============================================================================
// PROLOGUE 3D ENVELOPE -> ANIMATED ORIGAMI PAPER BIRD FLIGHT!
// ============================================================================

function buildPrologueEnvelope(scene) {
  const root = new THREE.Group();
  root.position.set(0, 24, 38);
  scene.add(root);

  const paperTex = createCanvasTexture(512, 340, (ctx, w, h) => {
    ctx.fillStyle = '#fbf3de';
    ctx.fillRect(0, 0, w, h);
    // Warm double storybook border & delicate envelope crease lines
    ctx.strokeStyle = '#c4a678';
    ctx.lineWidth = 6;
    ctx.strokeRect(14, 14, w - 28, h - 28);
    ctx.strokeStyle = 'rgba(138, 104, 68, 0.34)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(14, 326); ctx.lineTo(256, 155); ctx.lineTo(498, 326);
    ctx.stroke();
    ctx.fillStyle = '#5c3f28';
    ctx.font = 'bold italic 28px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Untuk: ${CONFIG.name}`, w / 2, 240, w - 56);
    ctx.fillStyle = '#7d5c3f';
    ctx.font = 'italic 16.5px Georgia, serif';
    ctx.fillText(`Dari: ${CONFIG.from}`, w / 2, 276, w - 56);
    const metaParts = [];
    if (CONFIG.birthDate) metaParts.push(CONFIG.birthDate);
    if (CONFIG.age !== null && CONFIG.age !== undefined && String(CONFIG.age).trim() !== '') {
      metaParts.push(`Selamat Ulang Tahun ke-${CONFIG.age}`);
    }
    if (metaParts.length > 0) {
      ctx.fillStyle = '#9b7857';
      ctx.font = '14.5px Georgia, serif';
      ctx.fillText(metaParts.join(' · '), w / 2, 306, w - 56);
    }
  }, { clamp: true });

  const paperMat = createGhibliMaterial({ color: '#ffffff', map: paperTex, alwaysAwake: true, side: THREE.DoubleSide, rimStrength: 0.28 });
  const wingPaperMat = createGhibliMaterial({ color: '#f5e7c6', alwaysAwake: true, side: THREE.DoubleSide, rimStrength: 0.35 });
  const waxMat = createGhibliMaterial({ color: '#b5302a', emissive: '#8c1c16', emissiveIntensity: 0.22, alwaysAwake: true, rimStrength: 0.45 });
  const starGoldMat = createGhibliMaterial({ color: '#ffe184', emissive: '#ffbe4a', emissiveIntensity: 1.15, alwaysAwake: true });

  // Envelope Assembly (smoothly morphs/folds into Origami Bird!)
  const envGroup = new THREE.Group();
  root.add(envGroup);

  const baseBody = new THREE.Mesh(sculptBeveledBox(3.4, 2.2, 0.14, 0.03, 0.005, 1601), wingPaperMat);
  addInkOutline(baseBody, 0.025, '#59422e');
  const frontFace = new THREE.Mesh(new THREE.PlaneGeometry(3.32, 2.12), paperMat);
  frontFace.position.z = 0.075;
  envGroup.add(baseBody, frontFace);

  // Top triangular flap pivoted along top edge
  const flapShape = new THREE.Shape();
  flapShape.moveTo(-1.7, 0);
  flapShape.lineTo(1.7, 0);
  flapShape.lineTo(0, -1.22);
  flapShape.closePath();
  const topFlapPivot = new THREE.Group();
  topFlapPivot.position.set(0, 1.09, 0.085);
  const topFlap = new THREE.Mesh(new THREE.ShapeGeometry(flapShape), createGhibliMaterial({ color: '#efe0bc', alwaysAwake: true, side: THREE.DoubleSide }));
  addInkOutline(topFlap, 0.014, '#7a5c3f');
  topFlapPivot.add(topFlap);
  envGroup.add(topFlapPivot);

  // Glossy Crimson Wax Seal with Golden Star Emblem!
  const sealGroup = new THREE.Group();
  sealGroup.position.set(0, 0.22, 0.14);
  const sealDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.5, 0.12, 20), waxMat);
  sealDisc.rotation.x = Math.PI / 2;
  addInkOutline(sealDisc, 0.018, '#5a1612');
  const sealStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), starGoldMat);
  sealStar.scale.set(1, 1, 0.35);
  sealStar.position.z = 0.09;
  const sealHalo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: TEXTURES.softGlow,
    color: '#ffbe6b',
    transparent: true,
    opacity: 0.28,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  }));
  sealHalo.scale.set(1.55, 1.55, 1);
  sealHalo.position.z = 0.04;
  sealGroup.add(sealDisc, sealStar, sealHalo);

  // Big clickable hitbox over envelope & seal
  const sealHit = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.0, 1.4), new THREE.MeshBasicMaterial({ visible: false }));
  sealHit.userData = { interactType: 'wax_seal' };
  envGroup.add(sealGroup, sealHit);

  // Origami Paper Bird Assembly (emerges seamlessly as envelope folds!)
  const birdGroup = new THREE.Group();
  birdGroup.visible = false;
  root.add(birdGroup);

  // Sleek folded origami crane/swallow body
  const bBody = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.35, 4), wingPaperMat);
  bBody.rotation.x = Math.PI / 2;
  bBody.scale.set(0.85, 1.0, 0.55);
  addInkOutline(bBody, 0.025, '#59422e');
  const bBeak = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.72, 4), createGhibliMaterial({ color: CONFIG.favorites.color, alwaysAwake: true }));
  bBeak.rotation.x = Math.PI / 2;
  bBeak.position.set(0, 0.12, 1.38);

  // Articulated origami wings
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 0.45);
  wingShape.lineTo(2.45, -0.25);
  wingShape.lineTo(0.85, -0.75);
  wingShape.lineTo(0, -0.45);
  wingShape.closePath();
  const wingGeo = new THREE.ShapeGeometry(wingShape);
  wingGeo.rotateX(Math.PI / 2);

  const wingLPiv = new THREE.Group();
  const wingRPiv = new THREE.Group();
  const wR = new THREE.Mesh(wingGeo, wingPaperMat);
  const wL = new THREE.Mesh(wingGeo, wingPaperMat);
  wL.scale.x = -1;
  addInkOutline(wR, 0.02, '#59422e');
  addInkOutline(wL, 0.02, '#59422e');
  wingRPiv.add(wR);
  wingLPiv.add(wL);
  birdGroup.add(bBody, bBeak, wingLPiv, wingRPiv);

  // Golden ribbon sparkle trail behind flying origami bird
  const trailPts = [];
  for (let i = 0; i < 18; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: TEXTURES.softGlow,
      color: '#ffe08a',
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }));
    sp.scale.set(0.65, 0.65, 1);
    scene.add(sp);
    trailPts.push({ sprite: sp, age: 1.0 });
  }
  let trailCursor = 0;
  let trailTimer = 0;

  // Sweeping flight spline through the clouds into Home Meadow!
  const flightCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 24.0, 38.0),
    new THREE.Vector3(-8.5, 20.5, 26.0),
    new THREE.Vector3(7.5, 15.2, 16.5),
    new THREE.Vector3(2.8, 7.6, 8.8),
    new THREE.Vector3(2.2, 3.2, 2.6),
  ]);

  let phase = 'idle'; // 'idle' | 'folding' | 'flying' | 'done'
  let t = 0;
  let onFlightComplete = null;

  function reset() {
    phase = 'idle';
    t = 0;
    root.visible = true;
    root.position.set(0, 24, 38);
    root.rotation.set(0, 0, 0);
    envGroup.visible = true;
    envGroup.scale.setScalar(1);
    topFlapPivot.rotation.x = 0;
    sealGroup.visible = true;
    sealGroup.scale.setScalar(1);
    birdGroup.visible = false;
    trailPts.forEach((tp) => { tp.sprite.material.opacity = 0; tp.age = 1; });
  }

  function breakSeal(callback) {
    if (phase !== 'idle') return;
    phase = 'folding';
    t = 0;
    onFlightComplete = callback;
    if (APP.audio) APP.audio.playWaxSealCrack();
  }

  function hide() {
    phase = 'done';
    root.visible = false;
    trailPts.forEach((tp) => { tp.sprite.material.opacity = 0; });
  }

  function update(dt, time, camera) {
    // Update golden trail particles
    for (const tp of trailPts) {
      if (tp.age < 1.0) {
        tp.age += dt * 1.15;
        tp.sprite.material.opacity = Math.max(0, (1.0 - tp.age) * 0.85);
        tp.sprite.scale.setScalar(0.75 * (1.0 - tp.age * 0.5));
      } else {
        tp.sprite.material.opacity = 0;
      }
    }

    if (!root.visible) return;

    if (phase === 'idle') {
      root.position.set(0, 24.0 + Math.sin(time * 1.8) * 0.24, 38.0);
      root.rotation.set(Math.sin(time * 1.1) * 0.06, Math.sin(time * 0.7) * 0.14, Math.cos(time * 1.3) * 0.04);
      const pulse = 1.0 + Math.sin(time * 3.8) * 0.12;
      sealHalo.scale.set(1.85 * pulse, 1.85 * pulse, 1);
      sealStar.rotation.z = time * 0.8;
    } else if (phase === 'folding') {
      t += dt * (APP.reducedMotion ? 2.2 : 0.92);
      if (t < 0.35) {
        // Seal bursts & flap lifts open!
        const u = t / 0.35;
        sealGroup.scale.setScalar(1.0 + u * 0.6);
        sealGroup.position.z = 0.14 + u * 0.8;
        topFlapPivot.rotation.x = -u * Math.PI * 0.92;
      } else {
        sealGroup.visible = false;
        const u = Math.min(1, (t - 0.35) / 0.65);
        // Envelope folds sharply inward as origami bird unfurls!
        envGroup.scale.set(1.0 - u * 0.85, 1.0 - u * 0.65, 1.0 + u * 0.4);
        envGroup.rotation.y = u * Math.PI;
        if (u > 0.45) {
          birdGroup.visible = true;
          const bu = (u - 0.45) / 0.55;
          birdGroup.scale.setScalar(0.2 + bu * 0.8);
          wingLPiv.rotation.z = Math.sin(bu * Math.PI) * 0.65;
          wingRPiv.rotation.z = -Math.sin(bu * Math.PI) * 0.65;
        }
      }
      if (t >= 1.0) {
        envGroup.visible = false;
        birdGroup.visible = true;
        birdGroup.scale.setScalar(1);
        phase = 'flying';
        t = 0;
        if (APP.audio) APP.audio.playPaperBirdFly();
      }
    } else if (phase === 'flying') {
      const speed = APP.reducedMotion ? 0.78 : 0.34;
      t = Math.min(1.0, t + dt * speed);
      const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const pos = flightCurve.getPoint(ease);
      const nextPos = flightCurve.getPoint(Math.min(1.0, ease + 0.02));
      root.position.copy(pos);
      root.lookAt(nextPos);

      // Graceful flapping wings!
      const flap = Math.sin(time * 9.5) * 0.58;
      wingLPiv.rotation.z = flap;
      wingRPiv.rotation.z = -flap;

      // Camera follows right behind the paper bird swooping down to the floating archipelago!
      const tangent = flightCurve.getTangent(ease).normalize();
      const camFollow = pos.clone().addScaledVector(tangent, -7.8).add(new THREE.Vector3(0, 3.0, 0));
      const lookAhead = pos.clone().lerp(ISLANDS_META[0].pos, Math.min(1, ease * 1.15));
      camera.position.lerp(camFollow, 1.0 - Math.exp(-5.0 * dt));
      camera.lookAt(lookAhead);

      // Spawn trail sparkles
      trailTimer -= dt;
      if (trailTimer <= 0) {
        trailTimer = 0.06;
        const tp = trailPts[trailCursor];
        tp.sprite.position.copy(pos);
        tp.age = 0;
        trailCursor = (trailCursor + 1) % trailPts.length;
      }

      if (t >= 1.0) {
        hide();
        // Keep camera target aligned cleanly on Home Meadow so transition never swings up into empty sky!
        if (APP.camRig) {
          APP.camRig.target.copy(ISLANDS_META[0].cameraTarget);
          APP.camRig.desiredTarget.copy(ISLANDS_META[0].cameraTarget);
        }
        if (onFlightComplete) onFlightComplete();
      }
    }
  }

  return { root, sealHit, reset, breakSeal, hide, update, getPhase() { return phase; } };
}

// ============================================================================
// STORY DIRECTOR (Manages Chapters 0-10, Mini-Games, Hints & Persistence!)
// ============================================================================

const SAVE_KEY = 'island_that_waited_hani_v1';

class StoryDirector {
  constructor() {
    this.chapter = 0;
    this.maxUnlockedChapter = 0;
    this.unlockedMemories = new Set();
    this.foundSecrets = new Set();
    this.idleSeconds = 0;
    this.hintShown = false;

    // Chapter-specific state
    this.ch1Order = [0, 2, 1];
    this.ch1Step = 0;
    this.ch1DemoActive = false;
    this.ch1DemoTimers = [];

    this.ch2Caught = 0;
    this.ch2Goal = 6;

    this.ch3Melody = [0, 2, 1, 4, 3];
    this.ch3Step = 0;

    this.ch4GoalReached = false;
    this.ch5Step = 0;

    this.inTransition = false;
    this.revisitMode = false; // If replaying an older chapter from Free Mode
    this.pendingReward = null; // { timer, memIndex } — synced to animation loop!
  }

  saveProgress() {
    try {
      const payload = {
        chapter: this.chapter,
        maxUnlockedChapter: Math.max(this.maxUnlockedChapter, this.chapter),
        islandAwake: APP.islandAwake,
        memories: Array.from(this.unlockedMemories),
        secrets: Array.from(this.foundSecrets),
        reducedMotion: APP.reducedMotion,
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
    } catch { /* ignore private browsing quota */ }
  }

  loadProgress() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      const data = JSON.parse(raw);
      if (typeof data.maxUnlockedChapter === 'number') this.maxUnlockedChapter = data.maxUnlockedChapter;
      if (Array.isArray(data.memories)) data.memories.forEach((m) => this.unlockedMemories.add(m));
      if (Array.isArray(data.secrets)) data.secrets.forEach((s) => this.foundSecrets.add(s));
      if (Array.isArray(data.islandAwake)) {
        data.islandAwake.forEach((aw, i) => {
          if (aw) {
            APP.islandAwake[i] = true;
            APP.waveState[i].radius = 36;
            GLOBAL_UNIFORMS.uRestoreRadii.value[i] = 36;
            if (i < 5) APP.bridges.grow(i, true);
          }
        });
        if (APP.islandAwake[0]) APP.momo.setState('awake');
        if (APP.islandAwake[4]) {
          APP.islands.station.startTrain();
          APP.islands.peak.setRevealed(true, true);
          APP.bridges.grow(4, true);
        }
      }
      return data;
    } catch {
      return false;
    }
  }

  clearDemoTimers() {
    this.ch1DemoTimers.forEach((id) => clearTimeout(id));
    this.ch1DemoTimers = [];
  }

  resetIdle() {
    this.idleSeconds = 0;
    if (this.hintShown) {
      this.hintShown = false;
      UI.hideHint();
    }
  }

  // ---- ENTER ANY CHAPTER CLEANLY ----
  enterChapter(ch, opts = {}) {
    this.clearDemoTimers();
    this.pendingReward = null;
    this.chapter = ch;
    this.maxUnlockedChapter = Math.max(this.maxUnlockedChapter, ch);
    this.revisitMode = !!opts.revisit;
    this.inTransition = false;
    this.resetIdle();

    UI.updateChapterHeader(CHAPTER_INFO[ch] || CHAPTER_INFO[0]);
    UI.hideMiniHud();
    UI.setActionBar([]);
    UI.setFreeModeDock(ch === 10);
    UI.hideHint();
    if (APP.finale) APP.finale.onChapterChange(ch);
    if (APP.audio) APP.audio.onChapterChange(ch, APP.islandAwake);

    // Ensure previous islands/bridges look consistent if jumping ahead
    if (ch > 0 && APP.prologue) APP.prologue.hide();
    for (let i = 0; i < Math.min(ch - 1, 5); i++) {
      if (!APP.islandAwake[i]) {
        APP.islandAwake[i] = true;
        GLOBAL_UNIFORMS.uRestoreRadii.value[i] = 36;
      }
      APP.bridges.grow(i, true);
    }
    if (ch >= 6) {
      APP.islands.station.startTrain();
      APP.islands.peak.setRevealed(true, true);
      APP.bridges.grow(4, true);
    }

    // Reset spirit overrides unless Chapter 6-9 feast
    if (ch < 6 || ch === 10) {
      APP.spirits.clearOverrides();
      APP.postman.showGiftBox(false);
    }

    switch (ch) {
      case 0: this._startPrologue(); break;
      case 1: this._startChapter1(); break;
      case 2: this._startChapter2(); break;
      case 3: this._startChapter3(); break;
      case 4: this._startChapter4(); break;
      case 5: this._startChapter5(); break;
      case 6: if (APP.finale) APP.finale.startFeast(); break;
      case 7: if (APP.finale) APP.finale.startWish(); break;
      case 8: if (APP.finale) APP.finale.startCelebration(); break;
      case 9: if (APP.finale) APP.finale.startGift(); break;
      case 10: if (APP.finale) APP.finale.startFreeMode(); break;
    }

    this.saveProgress();
  }

  _startPrologue() {
    setPaletteTarget('asleep');
    APP.prologue.reset();
    APP.camRig.orbitEnabled = false;
    APP.camRig.snapTo(new THREE.Vector3(0, 24.4, 44.8), new THREE.Vector3(0, 24.0, 38.0));
    UI.showIntertitle('Prolog', 'Pulau yang Menunggumu');
    UI.showSpeech(`Ada surat khusus untukmu, ${CONFIG.nickname}. Ketuk segel merahnya untuk membuka perjalanan ini.`);
    UI.setActionBar([
      {
        label: '💌 Buka Segel Surat',
        onClick: () => this.triggerPrologueSeal(),
      },
    ]);
  }

  triggerPrologueSeal() {
    if (this.chapter !== 0 || APP.prologue.getPhase() !== 'idle') return;
    if (APP.audio) APP.audio.unlock();
    UI.setActionBar([]);
    UI.showSpeech('Lihat! Suratnya terlipat menjadi burung kertas... Ayo kita ikuti menembus awan!');
    APP.prologue.breakSeal(() => {
      APP.camRig.orbitEnabled = true;
      this.enterChapter(1);
    });
  }

  _startChapter1() {
    setPaletteTarget(APP.islandAwake[0] ? 'morning' : 'asleep');
    const m = ISLANDS_META[0];
    APP.camRig.orbitEnabled = true;
    APP.camRig.flyTo(m.cameraPos, m.cameraTarget, 1.9);
    APP.postman.moveTo(new THREE.Vector3(2.9, APP.islands.home.getHeight(2.9, 2.7), 2.7));
    APP.postman.setWaving(true);

    this.ch1Step = 0;
    APP.islands.home.lamps.forEach((l) => { l.lit = false; l.pulse = 0; });

    UI.showIntertitle('Bab I · Padang Rumah', 'Lentera Pondok');
    UI.showSpeech(`Selamat datang, ${CONFIG.nickname}! Pulau ini tertidur tanpa warna. Perhatikan urutan lentera yang ditunjukkan para roh hutan ya!`);
    UI.showMiniHud('🏮 Lentera Menyala: 0 / 3');
    UI.setActionBar([
      { label: '✨ Lihat Urutan Lagi', secondary: true, onClick: () => this._demoChapter1Order() },
    ]);

    this.ch1DemoTimers.push(setTimeout(() => this._demoChapter1Order(), 1250));
  }

  _demoChapter1Order() {
    if (this.chapter !== 1) return;
    this.clearDemoTimers();
    this.ch1DemoActive = true;
    const lamps = APP.islands.home.lamps;
    // Send spirits 1, 2, 3 beside the 3 lamps to demonstrate joyfully!
    APP.spirits.setOverrides([
      null,
      lamps[0].worldPos.clone().add(new THREE.Vector3(-0.7, -1.6, 0.5)),
      lamps[1].worldPos.clone().add(new THREE.Vector3(0.7, -1.6, 0.5)),
      lamps[2].worldPos.clone().add(new THREE.Vector3(-0.7, -1.6, 0.6)),
      null,
    ]);

    this.ch1Order.forEach((lampIdx, stepIdx) => {
      const id = setTimeout(() => {
        if (this.chapter !== 1) return;
        lamps[lampIdx].pulse = 1.25;
        APP.spirits.pulseSpirit(lampIdx + 1, 0.9);
        if (APP.audio) APP.audio.playChime(stepIdx);
      }, 550 + stepIdx * 950);
      this.ch1DemoTimers.push(id);
    });

    this.ch1DemoTimers.push(setTimeout(() => {
      this.ch1DemoActive = false;
      if (this.chapter === 1) {
        UI.showSpeech('Nah, sekarang giliranmu! Sentuh ketiga lentera itu sesuai urutan tadi.');
      }
    }, 550 + this.ch1Order.length * 950 + 250));
  }

  handleLampTap(lampIdx) {
    if (this.chapter !== 1 || this.inTransition) return;
    this.resetIdle();
    const lamps = APP.islands.home.lamps;
    const expected = this.ch1Order[this.ch1Step];
    if (lampIdx === expected) {
      lamps[lampIdx].lit = true;
      lamps[lampIdx].pulse = 1.2;
      if (APP.audio) APP.audio.playChime(this.ch1Step + 1);
      APP.postman.triggerBounce(3.8);
      this.ch1Step++;
      UI.showMiniHud(`🏮 Lentera Menyala: ${this.ch1Step} / 3`);

      if (this.ch1Step >= this.ch1Order.length) {
        this._completeIslandChapter(0, 1, () => {
          APP.momo.wakeUp();
          APP.spirits.clearOverrides();
        });
      }
    } else {
      // Friendly, zero-fail wobble + gentle clue!
      lamps[lampIdx].wobble = 1.0;
      lamps[expected].pulse = 1.1;
      if (APP.audio) APP.audio.playSoftWobble();
      UI.showSpeech('Ups, hampir tepat! Coba ketuk lentera yang baru saja berkedip hangat itu.');
    }
  }

  _startChapter2() {
    setPaletteTarget('morning');
    const m = ISLANDS_META[1];
    APP.camRig.orbitEnabled = true;
    APP.camRig.flyTo(m.cameraPos, m.cameraTarget, 2.2);
    const pPos = m.pos.clone().add(new THREE.Vector3(-2.4, APP.islands.tree.getHeight(-2.4, 3.6), 3.6));
    APP.postman.moveTo(pPos);

    this.ch2Caught = 0;
    APP.islands.tree.setLanternFill(0);

    UI.showIntertitle('Bab II · Pohon Agung', 'Kelopak Musim Semi');
    UI.showSpeech('Pohon Agung merindukan musim semi! Tangkap 6 kelopak bunga yang berjatuhan untuk menyalakan lentera pohonnya.');
    UI.showMiniHud('🌸 Kelopak Tertangkap: 0 / 6');
    UI.setActionBar([
      {
        label: '🌸 Tangkap Kelopak Terdekat',
        secondary: true,
        onClick: () => {
          const target = APP.islands.tree.blossoms.find((b) => !b.caught && b.interactive);
          if (target) this.handleBlossomTap(target.hit.userData.blossomIndex);
        },
      },
    ]);
  }

  handleBlossomTap(blossomIdx) {
    if (this.chapter !== 2 || this.inTransition) return;
    const b = APP.islands.tree.blossoms[blossomIdx];
    if (!b || b.caught) return;
    this.resetIdle();
    b.caught = true;
    b.flyT = 0;
    b.flyStart.copy(b.mesh.position);
    this.ch2Caught++;
    APP.islands.tree.setLanternFill(this.ch2Caught / this.ch2Goal);
    if (APP.audio) APP.audio.playChime(this.ch2Caught);
    APP.postman.triggerBounce(3.5);
    UI.showMiniHud(`🌸 Kelopak Tertangkap: ${this.ch2Caught} / ${this.ch2Goal}`);

    if (this.ch2Caught >= this.ch2Goal) {
      this._completeIslandChapter(1, 2);
    }
  }

  _startChapter3() {
    setPaletteTarget('afternoon');
    const m = ISLANDS_META[2];
    APP.camRig.orbitEnabled = true;
    APP.camRig.flyTo(m.cameraPos, m.cameraTarget, 2.2);
    const pPos = m.pos.clone().add(new THREE.Vector3(-4.2, APP.islands.water.getHeight(-4.2, 3.5), 3.5));
    APP.postman.moveTo(pPos);

    this.ch3Step = 0;
    this._updateLilyHints();

    UI.showIntertitle('Bab III · Taman Air', 'Melodi Teratai');
    UI.showSpeech('Kolam ini menyanyikan melodi lama! Sentuh daun teratai yang berkilau satu per satu untuk menghidupkan airnya.');
    UI.showMiniHud('🎵 Nada Melodi: 0 / 5');
  }

  _updateLilyHints() {
    const pads = APP.islands.water.lilyPads;
    const expected = this.ch3Melody[this.ch3Step];
    pads.forEach((p, idx) => { p.hintGlow = idx === expected ? 0.95 : 0.0; });
  }

  handleLilyPadTap(padIdx) {
    if (this.chapter !== 3 || this.inTransition) return;
    this.resetIdle();
    APP.islands.water.triggerRipple(padIdx);
    APP.wildlife.triggerKoiLeap(padIdx);
    if (APP.audio) APP.audio.playLilyNote(padIdx);

    const expected = this.ch3Melody[this.ch3Step];
    if (padIdx === expected) {
      this.ch3Step++;
      APP.postman.triggerBounce(3.4);
      UI.showMiniHud(`🎵 Nada Melodi: ${this.ch3Step} / ${this.ch3Melody.length}`);
      if (this.ch3Step >= this.ch3Melody.length) {
        APP.islands.water.lilyPads.forEach((p) => { p.hintGlow = 0; });
        this._completeIslandChapter(2, 3);
      } else {
        this._updateLilyHints();
      }
    } else {
      UI.showSpeech('Indah sekali bunyinya! Coba sentuh teratai yang bercahaya lembut berikutnya.');
    }
  }

  _startChapter4() {
    setPaletteTarget('afternoon');
    const m = ISLANDS_META[3];
    APP.camRig.orbitEnabled = true;
    APP.camRig.flyTo(m.cameraPos, m.cameraTarget, 2.2);
    const pPos = m.pos.clone().add(new THREE.Vector3(1.5, APP.islands.windmill.getHeight(1.5, 4.4), 4.4));
    APP.postman.moveTo(pPos);

    this.ch4GoalReached = false;
    APP.islands.windmill.setKiteAltitude(0.05);

    UI.showIntertitle('Bab IV · Bukit Kincir', 'Angin & Layang-Layang');
    UI.showSpeech('Bukit Kincir menunggu hembusan angin! Usap ke atas di layar (atau tekan tombol angin) untuk menerbangkan layang-layangnya.');
    UI.showMiniHud('🪁 Ketinggian Layang-Layang: 5%');
    UI.setActionBar([
      {
        label: '🌬️ Tiup Angin ke Atas',
        onClick: () => this.handleWindSwipe(0.32),
      },
    ]);
  }

  handleWindSwipe(strength = 0.30) {
    if (this.chapter !== 4 || this.inTransition || this.ch4GoalReached) return;
    this.resetIdle();
    APP.islands.windmill.triggerWindGust(strength);
    if (APP.audio) APP.audio.playWindGust();
    APP.postman.triggerBounce(3.2);
    const pct = Math.min(100, Math.round(APP.islands.windmill.getKiteAltitude() * 100));
    UI.showMiniHud(`🪁 Ketinggian Layang-Layang: ${pct}%`);

    if (APP.islands.windmill.getKiteAltitude() >= 0.96) {
      this.ch4GoalReached = true;
      this._completeIslandChapter(3, 4);
    }
  }

  _startChapter5() {
    setPaletteTarget('dusk');
    const m = ISLANDS_META[4];
    APP.camRig.orbitEnabled = true;
    APP.camRig.flyTo(m.cameraPos, m.cameraTarget, 2.2);
    const pPos = m.pos.clone().add(new THREE.Vector3(3.4, APP.islands.station.getHeight(3.4, 2.2), 2.2));
    APP.postman.moveTo(pPos);

    this.ch5Step = 0;
    APP.islands.station.letterLanterns.forEach((ll) => {
      ll.collected = false;
      ll.hintPulse = 0;
    });
    if (APP.islands.station.letterLanterns[0]) APP.islands.station.letterLanterns[0].hintPulse = 1;

    UI.showIntertitle('Bab V · Stasiun Langit', `Kereta Menuju ${CLEAN_NICKNAME}`);
    UI.showSpeech(`Satu pulau lagi! Kumpulkan huruf-huruf berkilau yang mengeja "${CLEAN_NICKNAME}" untuk membangunkan Kereta Langit!`);
    this._renderLetterHud();
  }

  _renderLetterHud() {
    const html = CLEAN_NICKNAME.split('')
      .map((ch, i) => `<span class="letter-slot ${i < this.ch5Step ? 'filled' : ''}">${i < this.ch5Step ? ch : ch}</span>`)
      .join('');
    UI.showMiniHud(`<span style="margin-right:4px;">🚂</span> ${html}`, true);
  }

  handleLetterTap(letterIdx) {
    if (this.chapter !== 5 || this.inTransition) return;
    const lanterns = APP.islands.station.letterLanterns;
    const item = lanterns[letterIdx];
    if (!item || item.collected) return;
    this.resetIdle();

    const expectedChar = CLEAN_NICKNAME[this.ch5Step];
    if (item.char === expectedChar) {
      item.collected = true;
      item.hintPulse = 0;
      if (APP.audio) APP.audio.playChime(this.ch5Step + 2);
      APP.postman.triggerBounce(3.8);
      this.ch5Step++;
      this._renderLetterHud();

      if (this.ch5Step >= CLEAN_NICKNAME.length) {
        APP.islands.station.startTrain();
        if (APP.audio) APP.audio.playTrainWhistle();
        APP.islands.peak.setRevealed(true, false);
        this._completeIslandChapter(4, 5);
      } else {
        const nextChar = CLEAN_NICKNAME[this.ch5Step];
        const nextItem = lanterns.find((ll) => !ll.collected && ll.char === nextChar);
        if (nextItem) nextItem.hintPulse = 1.0;
      }
    } else {
      if (APP.audio) APP.audio.playSoftWobble();
      const nextItem = lanterns.find((ll) => !ll.collected && ll.char === expectedChar);
      if (nextItem) nextItem.hintPulse = 1.4;
      UI.showSpeech(`Cari huruf "${expectedChar}" dulu ya, yang sedang berkilau terang!`);
    }
  }

  _completeIslandChapter(islandIdx, memNumber, extraFn = null) {
    this.inTransition = true;
    UI.setActionBar([]);
    UI.hideMiniHud();
    UI.hideHint();

    // Trigger gorgeous Painted Color Wave outward across this island (bounded cleanly to this region!)
    triggerPaintedWave(islandIdx, islandIdx === 0 ? 15.8 : 15.2);
    APP.bridges.grow(islandIdx, false);
    if (extraFn) extraFn();
    APP.postman.cheer(2.8);
    if (APP.audio) {
      APP.audio.playRegionRestored();
      APP.audio.onChapterChange(this.chapter, APP.islandAwake);
    }

    // Smooth color script step
    const palettes = ['morning', 'morning', 'afternoon', 'dusk', 'dusk'];
    setPaletteTarget(palettes[islandIdx] || 'morning');

    const memIndex = memNumber - 1;
    this.unlockedMemories.add(memIndex);
    this.saveProgress();

    const praises = [
      'Indahnya! Warna kembali mengalir ke Padang Rumah — dan lihat, Momo ikut terbangun!',
      'Pohon Agung kembali mekar! Jembatan menuju Taman Air mulai tumbuh di antara awan!',
      'Air terjun dan kincir air berputar lagi! Mari lanjut ke Bukit Kincir!',
      'Layang-layangnya terbang tinggi! Stasiun Langit menunggumu di seberang sana!',
      'Kereta Langit menyala! Lihat ke utara — Puncak Bintang muncul dari balik kabut!',
    ];
    UI.showSpeech(praises[islandIdx] || 'Doa dan harapan indah terpulihkan!');

    // Dramatic close-up & Polaroid reward card after enjoying the painted wave!
    this.pendingReward = {
      timer: APP.reducedMotion ? 0.8 : 1.9,
      memIndex,
    };
  }

  skipCurrentChapter() {
    if (this.chapter === 0) {
      APP.prologue.hide();
      APP.camRig.orbitEnabled = true;
      this.enterChapter(1);
    } else if (this.chapter >= 1 && this.chapter <= 5) {
      const idx = this.chapter - 1;
      triggerPaintedWave(idx, idx === 0 ? 15.8 : 15.2);
      APP.bridges.grow(idx, true);
      if (idx === 0) APP.momo.wakeUp();
      if (idx === 4) {
        APP.islands.station.startTrain();
        APP.islands.peak.setRevealed(true, true);
      }
      this.unlockedMemories.add(idx);
      this.enterChapter(this.revisitMode ? 10 : this.chapter + 1);
    } else if (this.chapter < 10) {
      this.enterChapter(this.chapter + 1);
    }
  }

  replayFromStart() {
    try { localStorage.removeItem(SAVE_KEY); } catch { /* ignore */ }
    this.maxUnlockedChapter = 0;
    this.unlockedMemories.clear();
    this.foundSecrets.clear();
    for (let i = 0; i < 6; i++) {
      APP.islandAwake[i] = false;
      APP.waveState[i] = { active: false, radius: 0, maxRadius: 26 };
      GLOBAL_UNIFORMS.uRestoreRadii.value[i] = 0;
      GLOBAL_UNIFORMS.uRestoreWaveActive.value[i] = 0;
    }
    APP.bridges.resetAll();
    APP.momo.resetHome();
    APP.islands.peak.setRevealed(false, true);
    APP.islands.peak.feastGroup.visible = false;
    APP.islands.station.setBannerVisible(false);
    APP.wildlife.setSpellName(false);
    this.enterChapter(0);
  }

  update(dt) {
    if (this.pendingReward) {
      this.pendingReward.timer -= dt;
      if (this.pendingReward.timer <= 0) {
        const memIndex = this.pendingReward.memIndex;
        this.pendingReward = null;
        UI.showPolaroidReward(memIndex, () => {
          if (this.revisitMode) this.enterChapter(10);
          else this.enterChapter(this.chapter + 1);
        });
      }
      return;
    }
    if (this.inTransition || this.chapter === 0 || this.chapter >= 6) return;
    this.idleSeconds += dt;
    if (this.idleSeconds > 6.5 && !this.hintShown) {
      this.hintShown = true;
      if (this.chapter === 1) {
        const expected = this.ch1Order[this.ch1Step];
        if (APP.islands.home.lamps[expected]) APP.islands.home.lamps[expected].pulse = 1.6;
        UI.showHint('Petunjuk: Ketuk lentera yang berkedip hangat, atau klik "Lihat Urutan Lagi".');
      } else if (this.chapter === 2) {
        UI.showHint('Petunjuk: Sentuh kelopak merah muda yang sedang melayang turun!');
      } else if (this.chapter === 3) {
        this._updateLilyHints();
        UI.showHint('Petunjuk: Ketuk daun teratai dengan kuncup bunga yang bersinar terang.');
      } else if (this.chapter === 4) {
        UI.showHint('Petunjuk: Usap jarimu/mouse ke atas di layar, atau tekan tombol "Tiup Angin".');
      } else if (this.chapter === 5) {
        const ch = CLEAN_NICKNAME[this.ch5Step];
        const nextL = APP.islands.station.letterLanterns.find((ll) => !ll.collected && ll.char === ch);
        if (nextL) nextL.hintPulse = 1.6;
        UI.showHint(`Petunjuk: Ketuk kotak huruf "${ch}" yang sedang melayang bercahaya.`);
      }
    }
  }
}
