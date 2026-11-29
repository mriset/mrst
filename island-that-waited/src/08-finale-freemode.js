// ============================================================================
// FINALE (Ch 6 Feast, Ch 7 Wish & Blow, Ch 8 Celebration, Ch 9 Gift)
// & CHAPTER 10 FREE MODE (Weather/Rain, Train Ride, 10 Hidden Secrets!)
// ============================================================================

class FinaleAndFreeMode {
  constructor(scene) {
    this.scene = scene;
    this.blowIntensity = 0.0;
    this.blowProgress = 0.0;
    this.isBlowing = false;

    this.feastTimer = 0;
    this.candlesLitCount = 0;
    this.celebrationTimer = 0;
    this.fireworkCooldown = 0;

    // 1. Wish Shooting Star Orb
    this.wishStar = new THREE.Group();
    const wsCore = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.38, 1),
      createGhibliMaterial({ color: '#fff9d6', emissive: '#ffd262', emissiveIntensity: 2.8, alwaysAwake: true })
    );
    const wsHalo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: TEXTURES.softGlow,
      color: '#ffe07d',
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }));
    wsHalo.scale.set(3.4, 3.4, 1);
    this.wishStar.add(wsCore, wsHalo);
    this.wishStar.visible = false;
    scene.add(this.wishStar);
    this.wishStarT = 0;

    // 2. Pooled Instanced Rising Sky Lanterns (34 lanterns in ONE single draw call!)
    this.skyLanterns = [];
    const lGeo = sculptOrganicBlob(0.28, 1, 1700, 0.06, [0.88, 1.35, 0.88]);
    const lMat = createGhibliMaterial({
      color: '#ffdf9e',
      emissive: '#ff9f40',
      emissiveIntensity: 1.9,
      alwaysAwake: true,
    });
    const rng = createRng(1750);
    const peakPos = ISLANDS_META[5].pos;
    this.skyLanternInst = new THREE.InstancedMesh(lGeo, lMat, 34);
    this.skyLanternInst.visible = false;
    this._lDummy = new THREE.Object3D();
    scene.add(this.skyLanternInst);
    for (let i = 0; i < 34; i++) {
      this.skyLanterns.push({
        ang: rng() * Math.PI * 2,
        rad: 5.5 + rng() * 19.0,
        y: peakPos.y - 4 + rng() * 24,
        speed: 0.95 + rng() * 0.95,
        phase: rng() * Math.PI * 2,
      });
    }

    // 3. Flower-Shaped Fireworks System (bursts in silhouette of CONFIG.favorites.flowerType!)
    this.fireworks = [];
    for (let b = 0; b < 5; b++) {
      const pCount = 78;
      const positions = new Float32Array(pCount * 3);
      const colors = new Float32Array(pCount * 3);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      const mat = new THREE.PointsMaterial({
        map: TEXTURES.softGlow,
        size: 1.15,
        vertexColors: true,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const pts = new THREE.Points(geo, mat);
      pts.visible = false;
      scene.add(pts);

      this.fireworks.push({
        points: pts,
        geo,
        mat,
        active: false,
        age: 0,
        life: 2.8,
        origin: new THREE.Vector3(),
        dirs: [],
      });
    }

    // 4. Pooled 3D Rain Streaks (for Free Mode Rain Weather!)
    const rainCount = 360;
    const rainPos = new Float32Array(rainCount * 6); // 2 vertices per line segment
    for (let i = 0; i < rainCount; i++) {
      const rx = (rng() - 0.5) * 62;
      const ry = rng() * 34;
      const rz = (rng() - 0.5) * 62;
      rainPos[i * 6 + 0] = rx;
      rainPos[i * 6 + 1] = ry;
      rainPos[i * 6 + 2] = rz;
      rainPos[i * 6 + 3] = rx - 0.14;
      rainPos[i * 6 + 4] = ry - 1.05;
      rainPos[i * 6 + 5] = rz;
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
    this.rainLines = new THREE.LineSegments(
      rainGeo,
      new THREE.LineBasicMaterial({ color: '#d4e6f5', transparent: true, opacity: 0.42, depthWrite: false })
    );
    this.rainLines.visible = false;
    scene.add(this.rainLines);

    // 5. TEN HIDDEN SECRETS TIED TO CONFIG.favorites (spread across all 6 islands!)
    this.secrets = [];
    this._buildHiddenSecrets(scene);

    this._bindFinaleUiEvents();
  }

  _buildHiddenSecrets(scene) {
    const fav = CONFIG.favorites;
    const fromInline = CONFIG.from.startsWith('Seseorang')
      ? CONFIG.from[0].toLowerCase() + CONFIG.from.slice(1)
      : CONFIG.from;
    const hm = APP.islands.home, tr = APP.islands.tree, wg = APP.islands.water;
    const wm = APP.islands.windmill, st = APP.islands.station, pk = APP.islands.peak;

    const defs = [
      {
        id: 0, islandIdx: 0, local: [-0.8, 1.9, -0.35], color: '#e85d6b',
        title: `${fav.food} di Ambang Jendela`,
        desc: `Sepiring mini ${fav.food} hangat tersembunyi di dekat jendela pondok!`,
      },
      {
        id: 1, islandIdx: 0, local: [-6.4, 0.75, 4.3], color: '#f7c948',
        title: `${fav.flower} Emas di Balik Pagar`,
        desc: `Setangkai ${fav.flower} berkilau diam-diam mekar di belakang kebun sayur.`,
      },
      {
        id: 2, islandIdx: 0, local: [5.4, 0.75, -0.75], color: fav.color,
        title: `Gulungan Benang ${fav.colorName}`,
        desc: `Mainan benang berwarna ${fav.colorName} milik Momo di bawah jemuran!`,
      },
      {
        id: 3, islandIdx: 1, local: [1.85, 3.65, -0.8], color: '#e89652',
        title: `Ukiran Kecil ${fav.animal}`,
        desc: `Patung kayu mungil berbentuk ${fav.animal} bertengger di tangga spiral Pohon Agung.`,
      },
      {
        id: 4, islandIdx: 1, local: [2.65, 4.15, 2.2], color: '#9cdcf0',
        title: 'Botol Pesan Rumah Pohon',
        desc: `Sebuah botol kaca kecil berisi doa dan catatan rahasia dari ${fromInline} di bawah rumah pohon.`,
      },
      {
        id: 5, islandIdx: 2, local: [-0.5, 0.85, -1.55], color: '#ffd966',
        title: `Teratai ${fav.flower} Bawah Jembatan`,
        desc: `Kuncup ${fav.flower} bercahaya tersembunyi manis di tepi jembatan batu!`,
      },
      {
        id: 6, islandIdx: 2, local: [-4.9, 1.25, -0.35], color: '#d87556',
        title: `Keranjang Piknik ${fav.food}`,
        desc: `Keranjang piknik mini berisi ${fav.food} di samping kincir air Taman Air!`,
      },
      {
        id: 7, islandIdx: 3, local: [4.2, 1.35, -2.8], color: fav.color,
        title: `Kincir Mini ${fav.colorName}`,
        desc: `Kincir kertas mungil berwarna ${fav.colorName} berputar pelan di sela rumput tinggi.`,
      },
      {
        id: 8, islandIdx: 4, local: [0.85, 1.85, -1.65], color: '#f7cd65',
        title: CONFIG.birthDate ? `Tiket Emas ${CONFIG.birthDate}` : `Tiket Emas untuk ${CONFIG.nickname}`,
        desc: CONFIG.birthDate
          ? `Tiket kereta emas bertuliskan "${CONFIG.birthDate}${CONFIG.age ? ` · Ulang Tahun ke-${CONFIG.age}` : ''}" tertinggal di bangku stasiun!`
          : `Tiket kereta emas bertuliskan "Untuk ${CONFIG.name}, dengan segenap doa terbaik" tertinggal di bangku stasiun!`,
      },
      {
        id: 9, islandIdx: 5, local: [-1.1, 2.25, -2.5], color: '#ffe694',
        title: `Jimat Bintang ${fav.animal}`,
        desc: `Gantungan bintang berbentuk ${fav.animal} berkilau di dekat teleskop observatorium!`,
      },
    ];

    const islandsArr = [hm, tr, wg, wm, st, pk];

    defs.forEach((d) => {
      const m = ISLANDS_META[d.islandIdx];
      const isl = islandsArr[d.islandIdx];
      const baseH = isl && d.local[1] < 1.5 ? isl.getHeight(d.local[0], d.local[2]) : 0;
      const worldPos = m.pos.clone().add(new THREE.Vector3(d.local[0], baseH + d.local[1], d.local[2]));

      const sg = new THREE.Group();
      sg.position.copy(worldPos);

      const charm = new THREE.Mesh(
        sculptOrganicBlob(0.28, 1, 1900 + d.id * 11, 0.16, [1.1, 0.95, 1.1]),
        createGhibliMaterial({
          color: d.color,
          emissive: d.color,
          emissiveIntensity: 0.72,
          alwaysAwake: true,
          rimStrength: 0.65,
        })
      );
      addInkOutline(charm, 0.018, '#3b2514');
      const starHalo = new THREE.Sprite(new THREE.SpriteMaterial({
        map: TEXTURES.softGlow,
        color: '#ffe696',
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }));
      starHalo.scale.set(1.35, 1.35, 1);

      const hit = new THREE.Mesh(new THREE.SphereGeometry(0.95, 8, 8), new THREE.MeshBasicMaterial({ visible: false }));
      hit.userData = { interactType: 'hidden_secret', secretId: d.id };
      sg.add(charm, starHalo, hit);
      sg.visible = false; // Visible in Free Mode (Ch 10)
      scene.add(sg);

      this.secrets.push({
        ...d,
        group: sg,
        charm,
        starHalo,
        hit,
        baseY: worldPos.y,
      });
    });
  }

  getSecretHitMeshes() {
    return this.secrets.filter((s) => s.group.visible && !APP.story.foundSecrets.has(s.id)).map((s) => s.hit);
  }

  collectSecret(secretId) {
    const s = this.secrets.find((item) => item.id === secretId);
    if (!s || APP.story.foundSecrets.has(secretId)) return;
    APP.story.foundSecrets.add(secretId);
    APP.story.saveProgress();
    s.starHalo.material.opacity = 0.15;
    s.charm.scale.setScalar(1.32);
    if (APP.audio) APP.audio.playSecretFound();
    const count = APP.story.foundSecrets.size;
    UI.updateSecretsBadge(count);
    UI.showToast(`✨ Rahasia ${count}/10: ${s.title} — ${s.desc}`, 5200);
    if (count === 10) {
      setTimeout(() => UI.showToast(`🎉 Luar biasa! Kamu menemukan semua 10 rahasia favoritmu, ${CONFIG.nickname}!`, 6000), 2600);
    }
  }

  _bindFinaleUiEvents() {
    // Wish Modal Step 1 -> Step 2 (Blow Candles)
    document.getElementById('btn-wish-ready').addEventListener('click', () => {
      if (APP.audio) APP.audio.unlock();
      // Clear private wish input from memory right after moving to blow step — NEVER stored or transmitted!
      document.getElementById('wish-input').value = '';
      document.getElementById('wish-step-1').style.display = 'none';
      document.getElementById('wish-step-2').style.display = 'block';
      document.getElementById('wish-input').style.display = 'none';
      UI.showSpeech('Tahan tombol tiup untuk memadamkan semua lilin dan menerbangkan harapanmu ke bintang...');
    });

    const blowBtn = document.getElementById('btn-blow-candles');
    const startBlow = (e) => {
      e.preventDefault();
      if (APP.story.chapter !== 7) return;
      if (APP.audio) APP.audio.unlock();
      if (blowBtn.setPointerCapture && e.pointerId !== undefined) {
        try { blowBtn.setPointerCapture(e.pointerId); } catch { /* ignore */ }
      }
      this.isBlowing = true;
      blowBtn.classList.add('blowing');
      if (APP.audio) APP.audio.playBreathBlow();
    };
    const stopBlow = () => {
      this.isBlowing = false;
      blowBtn.classList.remove('blowing');
    };
    blowBtn.addEventListener('pointerdown', startBlow);
    blowBtn.addEventListener('contextmenu', (e) => e.preventDefault());
    blowBtn.addEventListener('lostpointercapture', stopBlow);
    window.addEventListener('pointerup', stopBlow);
    window.addEventListener('pointercancel', stopBlow);

    // Free Mode Dock: Weather Switcher
    document.querySelectorAll('#freemode-dock [data-weather]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const w = btn.dataset.weather;
        this.setFreeModeWeather(w);
        document.querySelectorAll('#freemode-dock [data-weather]').forEach((b) => b.classList.toggle('active', b === btn));
      });
    });

    // Free Mode Dock: Ride the Sky Train!
    const rideBtn = document.getElementById('btn-ride-train');
    rideBtn.addEventListener('click', () => {
      APP.camRig.trainRideMode = !APP.camRig.trainRideMode;
      rideBtn.classList.toggle('active', APP.camRig.trainRideMode);
      rideBtn.textContent = APP.camRig.trainRideMode ? '🚂 Turun Kereta' : '🚂 Naik Kereta';
      if (APP.camRig.trainRideMode) {
        APP.islands.station.startTrain();
        if (APP.audio) APP.audio.playTrainWhistle();
        UI.showToast('Menikmati pemandangan kepulauan dari atas Kereta Langit!');
      } else {
        this.focusIsland(0);
      }
    });

    // Free Mode Dock: Secrets Counter Hint
    document.getElementById('btn-secrets-status').addEventListener('click', () => {
      const next = this.secrets.find((s) => !APP.story.foundSecrets.has(s.id));
      if (!next) {
        UI.showToast('🎉 Semua 10 rahasia sudah ditemukan!');
      } else {
        const islName = ISLANDS_META[next.islandIdx].name;
        this.focusIsland(next.islandIdx);
        UI.showToast(`🔍 Petunjuk rahasia berikutnya: cari benda berkilau di ${islName}!`, 4500);
      }
    });

    // Free Mode Dock: Re-open Gift Letter & Album
    document.getElementById('btn-open-gift').addEventListener('click', () => {
      UI.openGiftModal('letter');
    });
  }

  onChapterChange(ch) {
    document.getElementById('modal-wish').classList.remove('visible');
    this.isBlowing = false;
    this.blowIntensity = 0;
    this.blowProgress = 0;
    this.rainLines.visible = false;
    this.secrets.forEach((s) => { s.group.visible = ch === 10; });

    if (ch < 8) {
      this.wishStar.visible = false;
      this.skyLanternInst.visible = false;
      this.fireworks.forEach((fw) => { fw.active = false; fw.points.visible = false; });
      APP.wildlife.setSpellName(false);
    }
  }

  // ---- CHAPTER 6: FEAST (Gathering around tiered birthday cake & lighting candles!) ----
  startFeast() {
    setPaletteTarget('night');
    const pk = APP.islands.peak;
    const pm = ISLANDS_META[5];
    pk.setRevealed(true, true);
    triggerPaintedWave(5, 22);
    APP.bridges.grow(4, true);
    pk.feastGroup.visible = true;
    pk.cakeDecorations.forEach((d) => d.scale.setScalar(0.01));
    pk.candles.forEach((c) => { c.lit = false; c.smokeAge = 0; });

    // Gather ALL characters warmly around the Feast table!
    const tableCenter = pm.pos.clone().add(new THREE.Vector3(0.55, pk.getHeight(0.55, 0.75) + 0.36, 0.75));
    APP.postman.moveTo(tableCenter.clone().add(new THREE.Vector3(2.8, 0, 1.6)), true);
    APP.postman.cheer(4.0);
    APP.momo.setState('awake');
    APP.momo.moveTo(tableCenter.clone().add(new THREE.Vector3(-2.7, 0, 1.7)));
    const spiritRing = [];
    for (let i = 0; i < 5; i++) {
      const a = -0.35 + (i / 4) * Math.PI * 1.15;
      spiritRing.push(tableCenter.clone().add(new THREE.Vector3(Math.cos(a) * 3.1, 0, Math.sin(a) * 3.1)));
    }
    APP.spirits.setOverrides(spiritRing);

    APP.camRig.orbitEnabled = true;
    APP.camRig.flyTo(
      pm.pos.clone().add(new THREE.Vector3(7.6, 5.8, 9.6)),
      tableCenter.clone().add(new THREE.Vector3(0, 1.85, 0)),
      2.2
    );

    this.feastTimer = 0;
    this.candlesLitCount = 0;
    UI.showIntertitle('Bab VI · Puncak Bintang', 'Perjamuan Ulang Tahun');
    const agePhrase = CONFIG.age !== null && CONFIG.age !== undefined && String(CONFIG.age).trim() !== ''
      ? ` yang ke-${CONFIG.age}`
      : '';
    UI.showSpeech(`Semua penghuni pulau berkumpul untuk merayakan ulang tahunmu${agePhrase}, ${CONFIG.nickname}! Lihat mereka menyalakan lilin satu per satu...`);
    UI.setActionBar([
      { label: '🕯️ Lanjut Buat Permohonan', onClick: () => APP.story.enterChapter(7) },
    ]);
  }

  // ---- CHAPTER 7: WISH & BLOW OUT CANDLES ----
  startWish() {
    setPaletteTarget('night');
    const pk = APP.islands.peak;
    const pm = ISLANDS_META[5];
    pk.setRevealed(true, true);
    pk.feastGroup.visible = true;
    pk.cakeDecorations.forEach((d) => d.scale.setScalar(1));
    pk.candles.forEach((_, i) => pk.lightCandle(i));

    const tableCenter = pm.pos.clone().add(new THREE.Vector3(0.55, pk.getHeight(0.55, 0.75) + 0.36, 0.75));
    APP.camRig.flyTo(
      pm.pos.clone().add(new THREE.Vector3(4.6, 4.3, 6.2)),
      tableCenter.clone().add(new THREE.Vector3(0, 2.2, 0)),
      1.6
    );

    this.blowProgress = 0;
    this.blowIntensity = 0;
    this.isBlowing = false;
    document.getElementById('wish-input').value = '';
    document.getElementById('wish-input').style.display = 'block';
    document.getElementById('wish-step-1').style.display = 'block';
    document.getElementById('wish-step-2').style.display = 'none';
    document.getElementById('blow-meter-fill').style.width = '0%';

    UI.showIntertitle('Bab VII · Puncak Bintang', 'Permohonan & Tiup Lilin');
    UI.showSpeech('Semuanya menjadi tenang sejenak... Buat satu harapan terbaikmu, lalu tiup lilinnya.');
    setTimeout(() => {
      if (APP.story.chapter === 7) document.getElementById('modal-wish').classList.add('visible');
    }, APP.reducedMotion ? 350 : 950);
  }

  // ---- CHAPTER 8: CELEBRATION (Wish Star + Sky Lanterns + Flower Fireworks + Firefly Name + Train Banner!) ----
  startCelebration() {
    document.getElementById('modal-wish').classList.remove('visible');
    setPaletteTarget('night');
    const pk = APP.islands.peak;
    const pm = ISLANDS_META[5];
    pk.setRevealed(true, true);
    pk.feastGroup.visible = true;
    pk.extinguishAllCandles();

    // Launch Wish Shooting Star from cake top!
    this.wishStar.visible = true;
    this.wishStarT = 0;
    this.wishStar.position.copy(pk.topperWorldPos);

    // Reveal floating Sky Lanterns
    this.skyLanternInst.visible = true;

    // Morph 210 golden fireflies into spelling CONFIG.name in the night sky!
    APP.wildlife.setSpellName(true);

    // Unfurl festive Birthday Banner behind the Sky Train!
    APP.islands.station.startTrain();
    APP.islands.station.setBannerVisible(true);

    APP.postman.cheer(8.0);
    APP.camRig.orbitEnabled = true;
    APP.camRig.flyTo(
      pm.pos.clone().add(new THREE.Vector3(11.5, 8.2, 19.5)),
      pm.pos.clone().add(new THREE.Vector3(0.4, 7.6, -2.0)),
      2.4
    );

    this.celebrationTimer = 0;
    this.fireworkCooldown = 0.4;
    this._launchFlowerFirework(0);

    UI.showIntertitle('Selamat Ulang Tahun!', CONFIG.name);
    UI.showSpeech(`Harapanmu telah menjadi bintang! Lihat kembang api ${CONFIG.favorites.flower}, lampion langit, dan kunang-kunang yang mengeja namamu!`);
    UI.setActionBar([
      { label: '🎁 Terima Hadiah dari Posi', onClick: () => APP.story.enterChapter(9) },
    ]);
  }

  _launchFlowerFirework(slotIdx) {
    const fw = this.fireworks[slotIdx % this.fireworks.length];
    const pm = ISLANDS_META[5].pos;
    fw.origin.set(
      pm.x + (Math.random() - 0.5) * 18,
      pm.y + 10.5 + Math.random() * 6.5,
      pm.z - 5.0 + (Math.random() - 0.5) * 8
    );
    fw.active = true;
    fw.age = 0;
    fw.points.visible = true;
    fw.dirs = [];

    const posAttr = fw.geo.attributes.position;
    const colAttr = fw.geo.attributes.color;
    const favCol = new THREE.Color(CONFIG.favorites.color);
    const petalPalette = {
      sunflower: [new THREE.Color('#ffd84a'), favCol, new THREE.Color('#7a4318')],
      sakura: [new THREE.Color('#ffb8cf'), new THREE.Color('#ffe8f0'), new THREE.Color('#f78fb3')],
      rose: [new THREE.Color('#f25c66'), new THREE.Color('#ff9eb0'), favCol],
      tulip: [favCol, new THREE.Color('#ff8c78'), new THREE.Color('#ffe08c')],
      starflower: [new THREE.Color('#fff2a6'), favCol, new THREE.Color('#9cd8ff')],
    }[CONFIG.favorites.flowerType] || [favCol, new THREE.Color('#ffe07d'), new THREE.Color('#ff9c78')];

    const count = posAttr.count;
    const fType = CONFIG.favorites.flowerType || 'sunflower';
    for (let i = 0; i < count; i++) {
      const u = i / count;
      const theta = u * Math.PI * 2;
      let r = 1.0;
      let col = petalPalette[0];

      if (i < 16) {
        // Warm glowing flower center disc
        r = 0.28 * Math.sqrt(i / 16);
        col = fType === 'sunflower' ? new THREE.Color('#ff9838') : petalPalette[2];
      } else {
        // Parametric polar rose curve forming recognizable flower petals!
        const petals = fType === 'sakura' ? 5 : (fType === 'sunflower' ? 12 : (fType === 'tulip' ? 3 : 8));
        const t = ((i - 16) / (count - 16)) * Math.PI * 2;
        const lobe = Math.abs(Math.sin(t * petals * 0.5));
        r = 0.42 + Math.pow(lobe, 0.72) * 0.85;
        col = i % 2 === 0 ? petalPalette[0] : petalPalette[1];
      }

      const dx = Math.cos(theta) * r * 5.2;
      const dy = Math.sin(theta) * r * 5.2;
      const dz = (Math.random() - 0.5) * 1.1;
      fw.dirs.push(new THREE.Vector3(dx, dy, dz));
      posAttr.setXYZ(i, fw.origin.x, fw.origin.y, fw.origin.z);
      colAttr.setXYZ(i, col.r, col.g, col.b);
    }
    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
    if (APP.audio) APP.audio.playFireworkPop();
  }

  // ---- CHAPTER 9: THE GIFT (Postman delivers 3D ribboned box -> Letter, Album & Closing Wish!) ----
  startGift() {
    setPaletteTarget('dusk');
    const pk = APP.islands.peak;
    const pm = ISLANDS_META[5];
    pk.setRevealed(true, true);
    pk.feastGroup.visible = true;
    APP.islands.station.setBannerVisible(true);
    APP.wildlife.setSpellName(true);

    const deliverPos = pm.pos.clone().add(new THREE.Vector3(1.55, pk.getHeight(1.55, 3.85) + 0.35, 3.85));
    APP.postman.moveTo(deliverPos, true);
    APP.postman.showGiftBox(true);
    APP.postman.triggerBounce(4.5);

    APP.camRig.orbitEnabled = true;
    APP.camRig.flyTo(
      deliverPos.clone().add(new THREE.Vector3(0.95, 2.15, 4.95)),
      deliverPos.clone().add(new THREE.Vector3(0, 0.85, 0)),
      1.9
    );

    UI.showIntertitle('Bab IX · Hadiah Untukmu', 'Bingkisan dari Posi');
    const fromInline = CONFIG.from.startsWith('Seseorang')
      ? CONFIG.from[0].toLowerCase() + CONFIG.from.slice(1)
      : CONFIG.from;
    UI.showSpeech(`Ini titipan terakhir dari ${fromInline}, ${CONFIG.nickname}! Ketuk kotak hadiahnya untuk membuka surat dan semua doa terbaik untukmu.`);
    UI.setActionBar([
      { label: '🎁 Buka Kotak Hadiah', onClick: () => this.openPostmanGift() },
    ]);
  }

  openPostmanGift() {
    APP.postman.openGiftBox();
    if (APP.audio) APP.audio.playRegionRestored();
    setTimeout(() => UI.openGiftModal('letter'), APP.reducedMotion ? 220 : 650);
  }

  // ---- CHAPTER 10: FREE MODE (Explore, Weather/Rain, Ride Train, 10 Hidden Secrets!) ----
  startFreeMode() {
    APP.postman.showGiftBox(false);
    APP.postman.moveTo(new THREE.Vector3(2.9, APP.islands.home.getHeight(2.9, 2.7), 2.7), true);
    APP.spirits.clearOverrides();
    APP.momo.resetHome();
    APP.momo.setState('awake');
    APP.islands.peak.setRevealed(true, true);
    APP.islands.peak.feastGroup.visible = true;
    APP.islands.station.startTrain();
    APP.islands.station.setBannerVisible(true);
    for (let i = 0; i < 6; i++) {
      APP.islandAwake[i] = true;
      GLOBAL_UNIFORMS.uRestoreRadii.value[i] = 28;
      if (i < 5) APP.bridges.grow(i, true);
    }

    this.secrets.forEach((s) => { s.group.visible = true; });
    UI.updateSecretsBadge(APP.story.foundSecrets.size);
    this.setFreeModeWeather('day');
    document.querySelectorAll('#freemode-dock [data-weather]').forEach((b) => {
      b.classList.toggle('active', b.dataset.weather === 'day');
    });

    APP.camRig.orbitEnabled = true;
    APP.camRig.flyTo(new THREE.Vector3(2.5, 26.5, 44.0), new THREE.Vector3(0, 3.0, -4.0), 2.1);

    UI.showIntertitle('Mode Bebas', 'Pulau Ini Milikmu');
    UI.showSpeech('Selamat menjelajah! Ganti cuaca, naik Kereta Langit, buka peta, atau temukan 10 rahasia berkilau! (Ketuk pesan ini untuk menyembunyikan)');
    setTimeout(() => { if (APP.story.chapter === 10) UI.hideSpeech(); }, 8500);
  }

  setFreeModeWeather(weather) {
    const map = { day: 'morning', dusk: 'dusk', night: 'night', rain: 'rain' };
    setPaletteTarget(map[weather] || 'morning');
    this.rainLines.visible = weather === 'rain';
    const isNight = weather === 'night';
    this.skyLanternInst.visible = isNight;
    APP.wildlife.setSpellName(isNight);
    if (APP.audio) APP.audio.setWeatherAmbience(weather);
  }

  focusIsland(idx) {
    const m = ISLANDS_META[idx];
    if (!m) return;
    APP.camRig.trainRideMode = false;
    const rideBtn = document.getElementById('btn-ride-train');
    if (rideBtn) { rideBtn.classList.remove('active'); rideBtn.textContent = '🚂 Naik Kereta'; }
    APP.camRig.flyTo(m.cameraPos, m.cameraTarget, 1.6);
  }

  update(dt, time) {
    const ch = APP.story ? APP.story.chapter : 0;

    // Chapter 6 Feast animation: pop decorations + ignite candles one by one!
    if (ch === 6) {
      this.feastTimer += dt;
      const pk = APP.islands.peak;
      pk.cakeDecorations.forEach((d, i) => {
        const u = THREE.MathUtils.clamp((this.feastTimer - i * 0.06) * 2.5, 0, 1);
        d.scale.setScalar(Math.max(0.01, u));
      });
      const shouldLit = Math.min(pk.candles.length, Math.floor(Math.max(0, this.feastTimer - 1.1) / 0.55));
      while (this.candlesLitCount < shouldLit) {
        pk.lightCandle(this.candlesLitCount);
        if (APP.audio) APP.audio.playCandleLight(this.candlesLitCount);
        APP.spirits.pulseSpirit(this.candlesLitCount % 5, 0.7);
        this.candlesLitCount++;
      }
      if (this.feastTimer > 6.6) {
        APP.story.enterChapter(7);
      }
    }

    // Chapter 7 Wish: Hold-to-blow candles meter!
    if (ch === 7) {
      if (this.isBlowing) {
        this.blowProgress = Math.min(1.0, this.blowProgress + dt * 0.55);
        this.blowIntensity = THREE.MathUtils.lerp(this.blowIntensity, 1.0, 1.0 - Math.exp(-8 * dt));
      } else {
        this.blowProgress = Math.max(0, this.blowProgress - dt * 0.14);
        this.blowIntensity = THREE.MathUtils.lerp(this.blowIntensity, 0.0, 1.0 - Math.exp(-6 * dt));
      }
      const fillEl = document.getElementById('blow-meter-fill');
      if (fillEl) fillEl.style.width = `${Math.round(this.blowProgress * 100)}%`;

      // Gradually extinguish candles as breath crosses 60% -> 100%
      const pk = APP.islands.peak;
      if (this.blowProgress >= 0.99) {
        this.isBlowing = false;
        this.blowIntensity = 0;
        pk.extinguishAllCandles();
        APP.story.enterChapter(8);
      }
    }

    // Chapter 8 Celebration animations (Wish Star + Sky Lanterns + Flower Fireworks!)
    if (ch === 8) {
      this.celebrationTimer += dt;
      if (this.wishStar.visible) {
        this.wishStarT = Math.min(1.0, this.wishStarT + dt * 0.28);
        const start = APP.islands.peak.topperWorldPos;
        const end = start.clone().add(new THREE.Vector3(0, 16.5, -9.5));
        const p = start.clone().lerp(end, 1 - Math.pow(1 - this.wishStarT, 2));
        p.x += Math.sin(this.wishStarT * Math.PI * 2.5) * 1.6;
        this.wishStar.position.copy(p);
        this.wishStar.rotation.y += dt * 3.0;
        if (this.wishStarT >= 1.0) this.wishStar.scale.setScalar(0.85 + Math.sin(time * 5.0) * 0.15);
      }

      this.fireworkCooldown -= dt;
      if (this.fireworkCooldown <= 0) {
        this.fireworkCooldown = 1.65;
        this._launchFlowerFirework(Math.floor(this.celebrationTimer));
      }
    }

    // Update instanced rising Sky Lanterns whenever visible (Ch 8 or Free Mode Night)
    if (this.skyLanternInst.visible) {
      const peakY = ISLANDS_META[5].pos.y;
      const d = this._lDummy;
      for (let i = 0; i < this.skyLanterns.length; i++) {
        const l = this.skyLanterns[i];
        l.y += l.speed * dt;
        if (l.y > peakY + 26) l.y = peakY - 4;
        d.position.set(
          ISLANDS_META[5].pos.x + Math.cos(l.ang + time * 0.08) * l.rad,
          l.y,
          ISLANDS_META[5].pos.z + Math.sin(l.ang + time * 0.08) * l.rad
        );
        d.rotation.set(0, 0, Math.sin(time * 1.4 + l.phase) * 0.1);
        d.scale.setScalar(1);
        d.updateMatrix();
        this.skyLanternInst.setMatrixAt(i, d.matrix);
      }
      this.skyLanternInst.instanceMatrix.needsUpdate = true;
    }

    // Update active flower-shaped fireworks
    for (const fw of this.fireworks) {
      if (!fw.active) continue;
      fw.age += dt;
      const u = fw.age / fw.life;
      if (u >= 1.0) {
        fw.active = false;
        fw.points.visible = false;
        continue;
      }
      const expand = 1.0 - Math.pow(1.0 - Math.min(1, u * 1.45), 3);
      const grav = u * u * 2.4;
      const posAttr = fw.geo.attributes.position;
      for (let i = 0; i < fw.dirs.length; i++) {
        const d = fw.dirs[i];
        posAttr.setXYZ(
          i,
          fw.origin.x + d.x * expand,
          fw.origin.y + d.y * expand - grav,
          fw.origin.z + d.z * expand
        );
      }
      posAttr.needsUpdate = true;
      fw.mat.opacity = u < 0.15 ? (u / 0.15) : Math.max(0, 1.0 - (u - 0.15) / 0.85);
      fw.mat.size = 1.25 * (1.0 - u * 0.35);
    }

    // Update 3D falling rain streaks around camera during Free Mode Rain!
    if (this.rainLines.visible && APP.camera) {
      const posAttr = this.rainLines.geometry.attributes.position;
      const camP = APP.camera.position;
      for (let i = 0; i < posAttr.count; i += 2) {
        let x = posAttr.getX(i) - dt * 2.2;
        let y = posAttr.getY(i) - dt * 26.0;
        let z = posAttr.getZ(i);
        if (y < camP.y - 18) {
          x = camP.x + (Math.random() - 0.5) * 56;
          y = camP.y + 14 + Math.random() * 14;
          z = camP.z + (Math.random() - 0.5) * 56;
        }
        posAttr.setXYZ(i, x, y, z);
        posAttr.setXYZ(i + 1, x - 0.12, y - 1.05, z);
      }
      posAttr.needsUpdate = true;
    }

    // Subtle magical bobbing & twinkle for 10 Hidden Secrets in Free Mode!
    if (ch === 10) {
      for (const s of this.secrets) {
        const found = APP.story.foundSecrets.has(s.id);
        s.group.position.y = s.baseY + Math.sin(time * 2.4 + s.id) * 0.12;
        s.charm.rotation.y += dt * (found ? 0.6 : 1.6);
        if (!found) {
          const p = 0.45 + 0.35 * Math.sin(time * 4.2 + s.id * 1.7);
          s.starHalo.material.opacity = p;
        }
      }
    }
  }
}
