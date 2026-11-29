// ============================================================================
// MAIN ORCHESTRATOR, CAMERA CONTROLLER, STORYBOOK UI, RAYCASTING & LOOP
// ============================================================================

const APP = {
  scene: null,
  camera: null,
  renderer: null,
  post: null,
  quality: null,
  skySystem: null,
  cloudSea: null,
  islands: {},
  bridges: null,
  leviathan: null,
  postman: null,
  spirits: null,
  momo: null,
  wildlife: null,
  prologue: null,
  story: null,
  finale: null,
  audio: null,
  camRig: null,
  islandAwake: [false, false, false, false, false, false],
  waveState: ISLANDS_META.map(() => ({ active: false, radius: 0, maxRadius: 26 })),
  paletteTarget: 'asleep',
  reducedMotion: window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  clock: new THREE.Clock(),
  elapsed: 0,
  cursorWorldPos: null,
};

// ============================================================================
// STORYBOOK UI CONTROLLER
// ============================================================================

const UI = {
  intertitleTimer: null,
  toastTimer: null,
  polaroidCallback: null,

  updateChapterHeader(info) {
    document.getElementById('hud-kicker').textContent = info.kicker;
    document.getElementById('hud-chapter-name').textContent = info.name;
    const skipBtn = document.getElementById('btn-skip');
    if (skipBtn) skipBtn.style.display = info.id >= 10 ? 'none' : 'inline-flex';
  },

  showIntertitle(sub, main) {
    const el = document.getElementById('chapter-intertitle');
    document.getElementById('intertitle-sub').textContent = sub;
    document.getElementById('intertitle-main').textContent = main;
    el.classList.add('visible');
    clearTimeout(this.intertitleTimer);
    this.intertitleTimer = setTimeout(() => el.classList.remove('visible'), 3100);
  },

  showSpeech(text) {
    const el = document.getElementById('speech-bubble');
    const body = document.getElementById('speech-text');
    if (!text) {
      el.classList.remove('visible');
      return;
    }
    body.textContent = text;
    el.classList.add('visible');
  },

  hideSpeech() {
    document.getElementById('speech-bubble').classList.remove('visible');
  },

  showMiniHud(content, isHtml = false) {
    const el = document.getElementById('minigame-hud');
    if (isHtml) el.innerHTML = content;
    else el.textContent = content;
    el.classList.add('visible');
  },

  hideMiniHud() {
    document.getElementById('minigame-hud').classList.remove('visible');
  },

  showHint(text) {
    const el = document.getElementById('hint-pill');
    el.textContent = text;
    el.classList.add('visible');
  },

  hideHint() {
    document.getElementById('hint-pill').classList.remove('visible');
  },

  showToast(text, duration = 3600) {
    const el = document.getElementById('toast');
    el.textContent = text;
    el.classList.add('visible');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => el.classList.remove('visible'), duration);
  },

  setActionBar(buttons = []) {
    const bar = document.getElementById('action-bar');
    bar.innerHTML = '';
    buttons.forEach((b) => {
      const btn = document.createElement('button');
      btn.className = 'story-btn' + (b.secondary ? ' secondary' : '');
      btn.textContent = b.label;
      if (b.id) btn.id = b.id;
      btn.addEventListener('click', () => {
        if (APP.audio) APP.audio.unlock();
        b.onClick();
      });
      bar.appendChild(btn);
    });
  },

  setFreeModeDock(visible) {
    document.getElementById('freemode-dock').classList.toggle('visible', !!visible);
  },

  showPolaroidReward(memIndex, onContinue) {
    const mem = CONFIG.memories[memIndex];
    if (!mem) { if (onContinue) onContinue(); return; }
    this.polaroidCallback = onContinue;
    document.getElementById('polaroid-img').src = getPolaroidImageUrl(memIndex);
    document.getElementById('polaroid-date').textContent = `Doa & Harapan #${mem.id} · ${mem.date}`;
    document.getElementById('polaroid-title').textContent = mem.title;
    document.getElementById('polaroid-story').textContent = mem.story;
    document.getElementById('modal-polaroid').classList.add('visible');
  },

  closePolaroid() {
    document.getElementById('modal-polaroid').classList.remove('visible');
    const cb = this.polaroidCallback;
    this.polaroidCallback = null;
    if (cb) cb();
  },

  openGiftModal(initialTab = 'letter') {
    document.getElementById('gift-modal-heading').textContent = `Hadiah untuk ${CONFIG.nickname}`;
    document.getElementById('letter-salutation').textContent = `Untuk ${CONFIG.name},`;
    document.getElementById('letter-body').textContent = CONFIG.letter;
    document.getElementById('letter-sign').textContent = `Dengan segenap cinta dan doa terbaik,\n${CONFIG.from}`;
    document.getElementById('closing-wish-quote').textContent = `"${CONFIG.closingWish}"`;
    const wishMetaParts = [];
    if (CONFIG.birthDate) wishMetaParts.push(CONFIG.birthDate);
    const hasAge = CONFIG.age !== null && CONFIG.age !== undefined && String(CONFIG.age).trim() !== '';
    wishMetaParts.push(hasAge ? `Selamat Ulang Tahun ke-${CONFIG.age}` : `Selamat Ulang Tahun, ${CONFIG.name}`);
    document.getElementById('closing-wish-meta').textContent = wishMetaParts.join(' · ');

    // Populate Album grid
    const grid = document.getElementById('album-grid');
    grid.innerHTML = '';
    CONFIG.memories.forEach((mem, idx) => {
      const unlocked = APP.story.unlockedMemories.has(idx) || APP.story.chapter >= 9;
      const card = document.createElement('div');
      card.className = 'album-mini';
      if (unlocked) {
        card.innerHTML = `
          <img src="${getPolaroidImageUrl(idx)}" alt="${mem.title}" />
          <div style="font-size:0.72rem;font-weight:800;color:var(--accent);margin-top:6px;">Doa #${mem.id} · ${mem.date}</div>
          <h4>${mem.title}</h4>
          <p>${mem.story}</p>
        `;
      } else {
        card.style.opacity = '0.55';
        card.innerHTML = `
          <div style="aspect-ratio:4/3;background:#e4d6b8;border-radius:4px;display:flex;align-items:center;justify-content:center;font-size:1.8rem;">🔒</div>
          <h4>Doa &amp; Harapan #${mem.id}</h4>
          <p>Pulihkan ${ISLANDS_META[idx].name} untuk membuka kartu doa ini.</p>
        `;
      }
      grid.appendChild(card);
    });

    this.selectGiftTab(initialTab);
    document.getElementById('modal-gift').classList.add('visible');
  },

  selectGiftTab(tabName) {
    document.querySelectorAll('.gift-tab').forEach((t) => {
      t.classList.toggle('active', t.dataset.tab === tabName);
    });
    document.getElementById('gift-tab-letter').style.display = tabName === 'letter' ? 'block' : 'none';
    document.getElementById('gift-tab-album').style.display = tabName === 'album' ? 'block' : 'none';
    document.getElementById('gift-tab-wish').style.display = tabName === 'wish' ? 'block' : 'none';
  },

  closeGiftModal() {
    document.getElementById('modal-gift').classList.remove('visible');
  },

  openMapModal() {
    const grid = document.getElementById('map-grid');
    grid.innerHTML = '';
    ISLANDS_META.forEach((m, idx) => {
      const ch = idx + 1;
      const awake = APP.islandAwake[idx] || (idx === 5 && APP.story.maxUnlockedChapter >= 6);
      const unlocked = ch <= Math.max(APP.story.maxUnlockedChapter, APP.story.chapter) || APP.story.chapter === 10;
      const node = document.createElement('button');
      node.className = 'map-node ' + (awake ? 'awake' : (unlocked ? '' : 'locked'));
      node.innerHTML = `
        <span class="map-node-title">${awake ? '✨ ' : (unlocked ? '🧭 ' : '🌫️ ')}${m.name}</span>
        <span class="map-node-meta">${m.kicker} · ${awake ? (APP.story.chapter === 10 ? 'Kunjungi / Ulangi' : 'Terbangun') : (unlocked ? 'Sedang Aktif' : 'Tertidur')}</span>
      `;
      node.addEventListener('click', () => {
        this.closeMapModal();
        if (APP.story.chapter === 10) {
          if (APP.finale) APP.finale.focusIsland(idx);
          if (idx < 5) {
            UI.setActionBar([
              { label: `🔁 Mainkan Ulang ${m.name}`, secondary: true, onClick: () => APP.story.enterChapter(ch, { revisit: true }) },
            ]);
          }
        } else if (unlocked) {
          APP.story.enterChapter(ch);
        } else {
          this.showToast(`Selesaikan bab sebelumnya untuk membuka ${m.name} ya!`);
        }
      });
      grid.appendChild(node);
    });
    document.getElementById('modal-map').classList.add('visible');
  },

  closeMapModal() {
    document.getElementById('modal-map').classList.remove('visible');
  },

  updateSecretsBadge(count) {
    const btn = document.getElementById('btn-secrets-status');
    if (btn) btn.textContent = `✨ Rahasia: ${count}/10`;
  },
};

// ============================================================================
// BOUNDED ORBIT + CINEMATIC SPLINE CAMERA CONTROLLER
// ============================================================================

class CameraRig {
  constructor(camera, domElement) {
    this.camera = camera;
    this.dom = domElement;
    this.target = ISLANDS_META[0].cameraTarget.clone();
    this.spherical = new THREE.Spherical();
    this.desiredSpherical = new THREE.Spherical();
    this.desiredTarget = this.target.clone();

    const offset = ISLANDS_META[0].cameraPos.clone().sub(this.target);
    this.spherical.setFromVector3(offset);
    this.desiredSpherical.copy(this.spherical);

    this.minRadius = 7.2;
    this.maxRadius = 64.0;
    this.minPhi = 0.24;
    this.maxPhi = Math.PI * 0.47;

    this.transition = null;
    this.dragging = false;
    this.pointerMoved = false;
    this.downX = 0;
    this.downY = 0;
    this.lastX = 0;
    this.lastY = 0;
    this.pointers = new Map();
    this.pinchDist = 0;
    this.windSwipeAccum = 0;
    this.orbitEnabled = true;
    this.trainRideMode = false;

    this._bindEvents();
  }

  _bindEvents() {
    this.dom.addEventListener('pointerdown', (e) => {
      if (APP.audio) APP.audio.unlock();
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, type: e.pointerType || 'mouse' });
      if (this.pointers.size === 1) {
        this.dragging = true;
        this.pointerMoved = false;
        this.windSwipeAccum = 0;
        this.downX = this.lastX = e.clientX;
        this.downY = this.lastY = e.clientY;
      } else if (this.pointers.size === 2) {
        const pts = Array.from(this.pointers.values());
        this.pinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        this.pointerMoved = true;
      }
    });

    window.addEventListener('pointermove', (e) => {
      if (!this.pointers.has(e.pointerId)) return;
      const prev = this.pointers.get(e.pointerId);
      const pType = e.pointerType || prev.type || 'mouse';
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, type: pType });
      if (this.trainRideMode) return;

      // Chapter 4 Windmill Hill: upward swipe creates wind instead of tilting camera down!
      if (APP.story && APP.story.chapter === 4 && this.dragging && this.pointers.size === 1) {
        const dy = this.lastY - e.clientY;
        const dx = e.clientX - this.lastX;
        this.lastX = e.clientX;
        this.lastY = e.clientY;
        const moveTol = pType === 'touch' ? 12 : 4;
        if (Math.hypot(e.clientX - this.downX, e.clientY - this.downY) > moveTol) this.pointerMoved = true;
        if (dy > 0) {
          this.windSwipeAccum += dy;
          if (this.windSwipeAccum >= 26) {
            const strength = Math.min(0.30, this.windSwipeAccum * 0.0068);
            this.windSwipeAccum = 0;
            APP.story.handleWindSwipe(strength);
          }
        } else {
          this.windSwipeAccum = Math.max(0, this.windSwipeAccum + dy * 0.5);
          if (Math.abs(dx) > 3 && this.orbitEnabled && !this.transition) {
            this.desiredSpherical.theta -= dx * 0.0042;
          }
        }
        return;
      }

      if (!this.orbitEnabled || this.transition) return;

      if (this.pointers.size === 2) {
        const pts = Array.from(this.pointers.values());
        const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (this.pinchDist > 0) {
          const delta = (this.pinchDist - d) * 0.055;
          this.desiredSpherical.radius = THREE.MathUtils.clamp(this.desiredSpherical.radius + delta, this.minRadius, this.maxRadius);
        }
        this.pinchDist = d;
        this.pointerMoved = true;
        return;
      }

      if (this.dragging) {
        const dx = e.clientX - this.lastX;
        const dy = e.clientY - this.lastY;
        const tapThresh = pType === 'touch' ? 14 : 7;
        if (Math.hypot(e.clientX - this.downX, e.clientY - this.downY) > tapThresh) this.pointerMoved = true;
        this.lastX = e.clientX;
        this.lastY = e.clientY;
        this.desiredSpherical.theta -= dx * 0.0052;
        this.desiredSpherical.phi = THREE.MathUtils.clamp(this.desiredSpherical.phi - dy * 0.0046, this.minPhi, this.maxPhi);
      }
    });

    const releasePtr = (e, allowTap) => {
      if (this.pointers.has(e.pointerId)) {
        const info = this.pointers.get(e.pointerId);
        const wasTap = allowTap && !this.pointerMoved && this.pointers.size === 1;
        this.pointers.delete(e.pointerId);
        if (wasTap) handleCanvasTap(e.clientX, e.clientY, e.pointerType || info.type || 'mouse');
      }
      if (this.pointers.size < 2) this.pinchDist = 0;
      if (this.pointers.size === 0) {
        this.dragging = false;
        this.windSwipeAccum = 0;
      }
    };
    window.addEventListener('pointerup', (e) => releasePtr(e, true));
    window.addEventListener('pointercancel', (e) => releasePtr(e, false));

    this.dom.addEventListener('wheel', (e) => {
      if (!this.orbitEnabled || this.transition || this.trainRideMode) return;
      e.preventDefault();
      this.desiredSpherical.radius = THREE.MathUtils.clamp(
        this.desiredSpherical.radius + e.deltaY * 0.018,
        this.minRadius,
        this.maxRadius
      );
    }, { passive: false });
  }

  flyTo(pos, target, duration = 2.0, onComplete = null) {
    this.trainRideMode = false;
    if (APP.reducedMotion) duration = Math.min(duration, 0.35);
    const startPos = this.camera.position.clone();
    const startTarget = this.target.clone();
    const midPos = startPos.clone().lerp(pos, 0.5);
    midPos.y += Math.min(6.5, startPos.distanceTo(pos) * 0.14);
    const midTarget = startTarget.clone().lerp(target, 0.5);

    this.transition = {
      curvePos: new THREE.CatmullRomCurve3([startPos, midPos, pos.clone()]),
      curveTarget: new THREE.CatmullRomCurve3([startTarget, midTarget, target.clone()]),
      elapsed: 0,
      duration: Math.max(0.15, duration),
      onComplete,
    };
  }

  snapTo(pos, target) {
    this.trainRideMode = false;
    this.transition = null;
    this.target.copy(target);
    this.desiredTarget.copy(target);
    const off = pos.clone().sub(target);
    this.spherical.setFromVector3(off);
    this.desiredSpherical.copy(this.spherical);
    this.camera.position.copy(pos);
    this.camera.lookAt(target);
  }

  update(dt, time) {
    // Ride the Sky Train camera mode in Free Mode!
    if (this.trainRideMode && APP.islands.station) {
      const pose = APP.islands.station.getTrainCameraPose();
      this.camera.position.lerp(pose.camPos, 1.0 - Math.exp(-5.0 * dt));
      this.target.lerp(pose.lookAt, 1.0 - Math.exp(-5.0 * dt));
      this.camera.lookAt(this.target);
      return;
    }

    // Prologue flight controls camera directly while flying
    if (APP.story && APP.story.chapter === 0 && APP.prologue && APP.prologue.getPhase() === 'flying') {
      return;
    }

    if (this.transition) {
      this.transition.elapsed += dt;
      const u = Math.min(1, this.transition.elapsed / this.transition.duration);
      const ease = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
      const p = this.transition.curvePos.getPoint(ease);
      const t = this.transition.curveTarget.getPoint(ease);
      this.camera.position.copy(p);
      this.target.copy(t);
      this.desiredTarget.copy(t);
      this.camera.lookAt(this.target);
      if (u >= 1) {
        const off = p.clone().sub(t);
        this.spherical.setFromVector3(off);
        this.desiredSpherical.copy(this.spherical);
        const cb = this.transition.onComplete;
        this.transition = null;
        if (cb) cb();
      }
      return;
    }

    const damp = 1.0 - Math.exp(-7.5 * dt);
    this.spherical.theta = THREE.MathUtils.lerp(this.spherical.theta, this.desiredSpherical.theta, damp);
    this.spherical.phi = THREE.MathUtils.lerp(this.spherical.phi, this.desiredSpherical.phi, damp);
    this.spherical.radius = THREE.MathUtils.lerp(this.spherical.radius, this.desiredSpherical.radius, damp);
    this.target.lerp(this.desiredTarget, damp);

    const pos = new THREE.Vector3().setFromSpherical(this.spherical).add(this.target);
    if (!APP.reducedMotion && APP.story && APP.story.chapter !== 0) {
      pos.x += Math.sin(time * 0.48) * 0.13;
      pos.y += Math.cos(time * 0.62) * 0.09;
    }
    this.camera.position.copy(pos);
    this.camera.lookAt(this.target);
  }
}

// ============================================================================
// RAYCAST INTERACTION DISPATCHER (Taps across Prologue, Ch 1-5, Gift & Secrets)
// ============================================================================

const tapRaycaster = new THREE.Raycaster();
const tapNdc = new THREE.Vector2();

function handleCanvasTap(clientX, clientY, pointerType = 'mouse') {
  if (!APP.camera || !APP.story || !APP.renderer) return;
  // Ignore clicks when a modal is open
  if (document.querySelector('.modal-backdrop.visible')) return;

  const ch = APP.story.chapter;
  let targets = [];

  if (ch === 0 && APP.prologue) {
    targets = [APP.prologue.sealHit];
  } else if (ch === 1 && APP.islands.home) {
    targets = APP.islands.home.lamps.map((l) => l.hitMesh);
  } else if (ch === 2 && APP.islands.tree) {
    targets = APP.islands.tree.blossoms.filter((b) => !b.caught && b.mesh.visible).map((b) => b.hit);
  } else if (ch === 3 && APP.islands.water) {
    targets = APP.islands.water.lilyPads.map((p) => p.hitMesh);
  } else if (ch === 5 && APP.islands.station) {
    targets = APP.islands.station.letterLanterns.filter((ll) => !ll.collected && ll.group.visible).map((ll) => ll.hitMesh);
  } else if (ch === 9 && APP.postman) {
    targets = [APP.postman.giftHit];
  }

  // Also check hidden secrets in Free Mode (Chapter 10) + playable lily pads/lamps for joy!
  if (ch === 10 && APP.finale) {
    targets = targets.concat(APP.finale.getSecretHitMeshes());
    targets = targets.concat(APP.islands.water.lilyPads.map((p) => p.hitMesh));
  }

  if (targets.length === 0) return;

  const rect = APP.renderer.domElement.getBoundingClientRect();
  const rw = rect.width || window.innerWidth;
  const rh = rect.height || window.innerHeight;
  const testRayAt = (px, py) => {
    tapNdc.x = ((px - rect.left) / rw) * 2 - 1;
    tapNdc.y = -((py - rect.top) / rh) * 2 + 1;
    tapRaycaster.setFromCamera(tapNdc, APP.camera);
    return tapRaycaster.intersectObjects(targets, false);
  };

  let hits = testRayAt(clientX, clientY);
  // Forgiving touch hit-radius ring (±18px) for fingers on mobile touchscreens
  if (hits.length === 0 && pointerType === 'touch') {
    const offsets = [[18, 0], [-18, 0], [0, 18], [0, -18]];
    for (let i = 0; i < offsets.length; i++) {
      hits = testRayAt(clientX + offsets[i][0], clientY + offsets[i][1]);
      if (hits.length > 0) break;
    }
  }
  if (hits.length === 0) return;

  const data = hits[0].object.userData;
  if (!data) return;

  if (data.interactType === 'wax_seal') APP.story.triggerPrologueSeal();
  else if (data.interactType === 'cottage_lamp') APP.story.handleLampTap(data.lampIndex);
  else if (data.interactType === 'falling_blossom') APP.story.handleBlossomTap(data.blossomIndex);
  else if (data.interactType === 'lily_pad') {
    if (ch === 3) APP.story.handleLilyPadTap(data.padIndex);
    else {
      APP.islands.water.triggerRipple(data.padIndex);
      APP.wildlife.triggerKoiLeap(data.padIndex);
      if (APP.audio) APP.audio.playLilyNote(data.padIndex);
    }
  }
  else if (data.interactType === 'station_letter') APP.story.handleLetterTap(data.letterIndex);
  else if (data.interactType === 'gift_box' && APP.finale) APP.finale.openPostmanGift();
  else if (data.interactType === 'hidden_secret' && APP.finale) APP.finale.collectSecret(data.secretId);
}

// ============================================================================
// ATMOSPHERE & PAINTED WAVE ENGINE
// ============================================================================

function triggerPaintedWave(islandIdx, maxRadius = 26) {
  APP.islandAwake[islandIdx] = true;
  APP.waveState[islandIdx] = { active: true, radius: 0.2, maxRadius };
  GLOBAL_UNIFORMS.uRestoreWaveActive.value[islandIdx] = 1.0;
}

function setPaletteTarget(key) {
  if (COLOR_SCRIPT[key]) APP.paletteTarget = key;
}

function updateAtmosphere(dt) {
  const target = COLOR_SCRIPT[APP.paletteTarget] || COLOR_SCRIPT.morning;
  const k = 1.0 - Math.exp(-2.2 * dt);
  GLOBAL_UNIFORMS.uSkyTop.value.lerp(target.skyTop, k);
  GLOBAL_UNIFORMS.uSkyHorizon.value.lerp(target.skyHorizon, k);
  GLOBAL_UNIFORMS.uFogColor.value.lerp(target.fogColor, k);
  GLOBAL_UNIFORMS.uSunColor.value.lerp(target.sunColor, k);
  GLOBAL_UNIFORMS.uShadowColor.value.lerp(target.shadowColor, k);
  GLOBAL_UNIFORMS.uRimColor.value.lerp(target.rimColor, k);
  GLOBAL_UNIFORMS.uSunDir.value.lerp(target.sunDir, k).normalize();
  GLOBAL_UNIFORMS.uNightAmount.value = THREE.MathUtils.lerp(GLOBAL_UNIFORMS.uNightAmount.value, target.nightAmount, k);
  GLOBAL_UNIFORMS.uRainAmount.value = THREE.MathUtils.lerp(GLOBAL_UNIFORMS.uRainAmount.value, target.rainAmount, k);
  if (APP.post) {
    APP.post.gradeWarmth = THREE.MathUtils.lerp(APP.post.gradeWarmth, target.gradeWarmth, k);
  }

  for (let i = 0; i < 6; i++) {
    const ws = APP.waveState[i];
    if (ws.active) {
      ws.radius += dt * 7.8;
      GLOBAL_UNIFORMS.uRestoreRadii.value[i] = ws.radius;
      const fadeStart = ws.maxRadius * 0.72;
      if (ws.radius > fadeStart) {
        GLOBAL_UNIFORMS.uRestoreWaveActive.value[i] = Math.max(0, 1.0 - (ws.radius - fadeStart) / (ws.maxRadius * 0.28));
      }
      if (ws.radius >= ws.maxRadius) {
        ws.active = false;
        GLOBAL_UNIFORMS.uRestoreWaveActive.value[i] = 0.0;
      }
    }
  }
}

function checkWebGLSupport() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
}

function bindGlobalUiEvents() {
  document.getElementById('btn-polaroid-continue').addEventListener('click', () => UI.closePolaroid());
  document.getElementById('btn-map').addEventListener('click', () => UI.openMapModal());
  document.getElementById('btn-close-map').addEventListener('click', () => UI.closeMapModal());
  document.getElementById('btn-close-map-ok').addEventListener('click', () => UI.closeMapModal());
  document.getElementById('modal-map').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) UI.closeMapModal();
  });
  document.getElementById('btn-replay-all').addEventListener('click', () => {
    UI.closeMapModal();
    APP.story.replayFromStart();
  });

  document.getElementById('btn-album').addEventListener('click', () => UI.openGiftModal('album'));
  document.getElementById('btn-close-gift').addEventListener('click', () => UI.closeGiftModal());
  document.getElementById('modal-gift').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) UI.closeGiftModal();
  });
  document.querySelectorAll('.gift-tab').forEach((tab) => {
    tab.addEventListener('click', () => UI.selectGiftTab(tab.dataset.tab));
  });
  document.getElementById('btn-enter-freemode').addEventListener('click', () => {
    UI.closeGiftModal();
    APP.story.enterChapter(10);
  });

  document.getElementById('btn-skip').addEventListener('click', () => {
    if (APP.audio) APP.audio.unlock();
    APP.story.skipCurrentChapter();
  });

  const motionBtn = document.getElementById('btn-motion');
  motionBtn.classList.toggle('active', APP.reducedMotion);
  motionBtn.addEventListener('click', () => {
    APP.reducedMotion = !APP.reducedMotion;
    motionBtn.classList.toggle('active', APP.reducedMotion);
    UI.showToast(APP.reducedMotion ? 'Mode gerakan tenang aktif' : 'Mode animasi penuh aktif');
    APP.story.saveProgress();
  });

  // Click speech bubble in Free Mode to dismiss for unobstructed views!
  document.getElementById('speech-bubble').addEventListener('click', () => {
    if (APP.story && APP.story.chapter === 10) UI.hideSpeech();
  });

  // Keyboard Spacebar also works for holding "Tiup Lilin" in Chapter 7!
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && APP.story && APP.story.chapter === 7 && document.getElementById('wish-step-2').style.display !== 'none') {
      e.preventDefault();
      if (APP.finale) APP.finale.isBlowing = true;
    }
  });
  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space' && APP.finale) APP.finale.isBlowing = false;
  });

  const muteBtn = document.getElementById('btn-mute');
  muteBtn.addEventListener('click', () => {
    if (!APP.audio) return;
    APP.audio.unlock();
    const muted = APP.audio.toggleMute();
    document.getElementById('icon-sound-on').style.display = muted ? 'none' : 'block';
    document.getElementById('icon-sound-off').style.display = muted ? 'block' : 'none';
    muteBtn.classList.toggle('active', muted);
  });
}

function computeResponsiveFov(aspect) {
  const baseFov = 42;
  if (aspect >= 1.0) return baseFov;
  // Expand vertical FOV on portrait phone screens so the 3D envelope, islands, and firefly name fit horizontally
  const minHorizRad = THREE.MathUtils.degToRad(38);
  const neededVertRad = 2 * Math.atan(Math.tan(minHorizRad / 2) / Math.max(aspect, 0.42));
  return THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(neededVertRad), baseFov, 68);
}

function boot() {
  const loadingBar = document.getElementById('loading-bar');
  const loadingStatus = document.getElementById('loading-status');
  const loadingScreen = document.getElementById('loading-screen');

  if (!checkWebGLSupport()) {
    loadingScreen.classList.add('hidden');
    const fb = document.getElementById('webgl-fallback');
    const preview = document.getElementById('fallback-letter-preview');
    preview.style.whiteSpace = 'pre-line';
    preview.style.textAlign = 'left';
    preview.textContent = `Untuk ${CONFIG.name},\n\n${CONFIG.letter}\n\n"${CONFIG.closingWish}"\n— ${CONFIG.from}`;
    fb.classList.add('visible');
    return;
  }

  loadingBar.style.width = '24%';
  loadingStatus.textContent = 'Melukis tekstur cat air & kertas kanvas...';
  initProceduralTextures();
  GLOBAL_UNIFORMS.uPaperTex.value = TEXTURES.paperGrain;

  loadingBar.style.width = '48%';
  loadingStatus.textContent = 'Menyiapkan langit & lautan awan...';

  const container = document.getElementById('canvas-container');
  const isCompactOrTouch = (window.matchMedia && window.matchMedia('(pointer: coarse)').matches)
    || Math.min(window.innerWidth, window.innerHeight) < 768;

  const initW = container.clientWidth || window.innerWidth;
  const initH = container.clientHeight || window.innerHeight;
  const renderer = new THREE.WebGLRenderer({
    antialias: !isCompactOrTouch,
    powerPreference: isCompactOrTouch ? 'default' : 'high-performance',
  });
  renderer.setSize(initW, initH);
  renderer.setClearColor(0x8798a8, 1);
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const initAspect = initW / Math.max(1, initH);
  const camera = new THREE.PerspectiveCamera(computeResponsiveFov(initAspect), initAspect, 0.25, 320);

  const post = new PostProcessPipeline(renderer, initW, initH);
  const quality = new QualityManager(renderer, post, isCompactOrTouch);

  let contextLost = false;
  renderer.domElement.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    contextLost = true;
  }, false);
  renderer.domElement.addEventListener('webglcontextrestored', () => {
    contextLost = false;
    handleViewportResize();
  }, false);

  APP.scene = scene;
  APP.camera = camera;
  APP.renderer = renderer;
  APP.post = post;
  APP.quality = quality;
  APP.camRig = new CameraRig(camera, renderer.domElement);

  APP.skySystem = createDynamicSkySystem(scene);
  APP.cloudSea = createCloudSea(scene);

  loadingBar.style.width = '72%';
  loadingStatus.textContent = 'Membangun enam pulau melayang...';
  APP.islands.home = buildHomeMeadowIsland(scene);
  APP.islands.tree = buildGreatTreeIsland(scene);
  APP.islands.water = buildWaterGardenIsland(scene);
  APP.islands.windmill = buildWindmillHillIsland(scene);
  APP.islands.station = buildSkyStationAndTrain(scene);
  APP.islands.peak = buildStarlightPeakIsland(scene);
  APP.bridges = buildArchipelagoBridges(scene);
  APP.leviathan = buildSkyLeviathan(scene);

  loadingBar.style.width = '88%';
  loadingStatus.textContent = 'Membangunkan Posi, Momo & para roh hutan...';
  APP.postman = buildPostmanCharacter(scene);
  APP.spirits = buildForestSpirits(scene, APP.islands.home);
  APP.momo = buildGuardianCat(scene, APP.islands.home);
  APP.wildlife = buildFlockingWildlife(scene, APP.islands.water);
  APP.prologue = buildPrologueEnvelope(scene);

  if (typeof AudioEngine !== 'undefined') APP.audio = new AudioEngine();
  APP.story = new StoryDirector();
  if (typeof FinaleAndFreeMode !== 'undefined') APP.finale = new FinaleAndFreeMode(scene);

  bindGlobalUiEvents();

  // Unlock Web Audio cleanly on the very first touch or tap (iOS Safari / Android Chrome)
  const unlockOnce = () => {
    if (APP.audio) APP.audio.unlock();
  };
  window.addEventListener('touchstart', unlockOnce, { passive: true, once: true });
  window.addEventListener('pointerdown', unlockOnce, { passive: true, once: true });

  // Pause audio & avoid dt spikes when phone locks or switches browser tabs
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (APP.audio) APP.audio.suspendForBackground();
    } else {
      APP.clock.getDelta();
      if (APP.audio) APP.audio.resumeFromBackground();
    }
  });

  // Track pointer in world space on Home Meadow for the cursor-following Forest Spirit (skip on touch drags)
  const hoverRay = new THREE.Raycaster();
  const hoverNdc = new THREE.Vector2();
  const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.8);
  renderer.domElement.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    const rect = renderer.domElement.getBoundingClientRect();
    hoverNdc.x = ((e.clientX - rect.left) / (rect.width || window.innerWidth)) * 2 - 1;
    hoverNdc.y = -((e.clientY - rect.top) / (rect.height || window.innerHeight)) * 2 + 1;
    hoverRay.setFromCamera(hoverNdc, camera);
    const hitPt = new THREE.Vector3();
    if (hoverRay.ray.intersectPlane(groundPlane, hitPt)) {
      APP.cursorWorldPos = hitPt;
    }
  });

  function handleViewportResize() {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    if (w <= 0 || h <= 0) return;
    const aspect = w / h;
    camera.aspect = aspect;
    camera.fov = computeResponsiveFov(aspect);
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    quality.applyTier(quality.tier);
  }

  window.addEventListener('resize', handleViewportResize);
  window.addEventListener('orientationchange', () => {
    handleViewportResize();
    setTimeout(handleViewportResize, 180);
  });
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', handleViewportResize);
  }

  // Restore saved progress if available, otherwise start fresh at Prologue!
  const saved = APP.story.loadProgress();
  if (saved && typeof saved.chapter === 'number' && saved.chapter > 0 && saved.chapter <= 10) {
    APP.story.enterChapter(saved.chapter);
  } else {
    APP.story.enterChapter(0);
  }

  // Verification & Debug API
  window.__ISLAND_API__ = {
    app: APP,
    ui: UI,
    uniforms: GLOBAL_UNIFORMS,
    triggerPaintedWave,
    setPaletteTarget,
    setWaveRadius(idx, radius, glow = 0) {
      APP.islandAwake[idx] = radius > 0;
      APP.waveState[idx].active = false;
      APP.waveState[idx].radius = radius;
      GLOBAL_UNIFORMS.uRestoreRadii.value[idx] = radius;
      GLOBAL_UNIFORMS.uRestoreWaveActive.value[idx] = glow;
    },
    snapCamera(px, py, pz, tx, ty, tz) {
      APP.camRig.snapTo(new THREE.Vector3(px, py, pz), new THREE.Vector3(tx, ty, tz));
    },
    getStats() {
      return {
        chapter: APP.story.chapter,
        fps: Math.round(APP.quality.currentFps),
        tier: APP.quality.tier,
        drawCalls: post.lastSceneCalls || renderer.info.render.calls,
        triangles: post.lastSceneTriangles || renderer.info.render.triangles,
      };
    },
  };

  loadingBar.style.width = '100%';
  setTimeout(() => loadingScreen.classList.add('hidden'), 260);

  function animate() {
    requestAnimationFrame(animate);
    if (document.hidden || contextLost) return;
    const dt = Math.min(0.1, APP.clock.getDelta());
    APP.elapsed += dt;
    GLOBAL_UNIFORMS.uTime.value = APP.elapsed;

    updateAtmosphere(dt);
    APP.camRig.update(dt, APP.elapsed);
    APP.skySystem.update(dt, camera);
    APP.cloudSea.update(dt, APP.elapsed);

    const ch = APP.story.chapter;
    if (APP.prologue) APP.prologue.update(dt, APP.elapsed, camera);
    if (APP.islands.home) APP.islands.home.update(dt, APP.elapsed, APP.islandAwake[0]);
    if (APP.islands.tree) APP.islands.tree.update(dt, APP.elapsed, APP.islandAwake[1], ch === 2);
    if (APP.islands.water) APP.islands.water.update(dt, APP.elapsed, APP.islandAwake[2]);
    if (APP.islands.windmill) APP.islands.windmill.update(dt, APP.elapsed, APP.islandAwake[3]);
    if (APP.islands.station) APP.islands.station.update(dt, APP.elapsed, APP.islandAwake[4], ch === 5);
    if (APP.islands.peak) APP.islands.peak.update(dt, APP.elapsed, APP.finale ? APP.finale.blowIntensity : 0);
    if (APP.bridges) APP.bridges.update(dt);
    if (APP.leviathan) APP.leviathan.update(dt, APP.elapsed);
    if (APP.postman) APP.postman.update(dt, APP.elapsed, camera.position);
    if (APP.spirits) APP.spirits.update(dt, APP.elapsed, camera.position, APP.cursorWorldPos);
    if (APP.momo) APP.momo.update(dt, APP.elapsed, camera.position);
    if (APP.wildlife) APP.wildlife.update(dt, APP.elapsed, APP.islandAwake);
    if (APP.story) APP.story.update(dt);
    if (APP.finale) APP.finale.update(dt, APP.elapsed);

    APP.quality.tick(dt);
    post.render(scene, camera);
  }
  animate();
}

boot();
