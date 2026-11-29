// ============================================================================
// DETERMINISTIC NOISE, PROCEDURAL WATERCOLOR TEXTURES & ORGANIC SCULPTORS
// ============================================================================

function createRng(seed = 1337) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash2(ix, iy, seed = 0) {
  let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function hash3(ix, iy, iz, seed = 0) {
  let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(iz, 2147483647) + Math.imul(seed, 1597334677);
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function smoothstep01(t) {
  return t * t * (3 - 2 * t);
}

function noise2D(x, y, seed = 0) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = smoothstep01(x - ix);
  const fy = smoothstep01(y - iy);
  const v00 = hash2(ix, iy, seed);
  const v10 = hash2(ix + 1, iy, seed);
  const v01 = hash2(ix, iy + 1, seed);
  const v11 = hash2(ix + 1, iy + 1, seed);
  const nx0 = v00 + (v10 - v00) * fx;
  const nx1 = v01 + (v11 - v01) * fx;
  return nx0 + (nx1 - nx0) * fy;
}

function fbm2D(x, y, octaves = 4, seed = 0) {
  let val = 0, amp = 0.5, freq = 1.0, norm = 0;
  for (let i = 0; i < octaves; i++) {
    val += noise2D(x * freq, y * freq, seed + i * 31) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.02;
  }
  return val / norm;
}

function noise3D(x, y, z, seed = 0) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
  const fx = smoothstep01(x - ix), fy = smoothstep01(y - iy), fz = smoothstep01(z - iz);
  const c000 = hash3(ix, iy, iz, seed), c100 = hash3(ix + 1, iy, iz, seed);
  const c010 = hash3(ix, iy + 1, iz, seed), c110 = hash3(ix + 1, iy + 1, iz, seed);
  const c001 = hash3(ix, iy, iz + 1, seed), c101 = hash3(ix + 1, iy, iz + 1, seed);
  const c011 = hash3(ix, iy + 1, iz + 1, seed), c111 = hash3(ix + 1, iy + 1, iz + 1, seed);
  const x00 = c000 + (c100 - c000) * fx;
  const x10 = c010 + (c110 - c010) * fx;
  const x01 = c001 + (c101 - c001) * fx;
  const x11 = c011 + (c111 - c011) * fx;
  const y0 = x00 + (x10 - x00) * fy;
  const y1 = x01 + (x11 - x01) * fy;
  return y0 + (y1 - y0) * fz;
}

function fbm3D(x, y, z, octaves = 3, seed = 0) {
  let val = 0, amp = 0.5, freq = 1.0, norm = 0;
  for (let i = 0; i < octaves; i++) {
    val += noise3D(x * freq, y * freq, z * freq, seed + i * 53) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.03;
  }
  return val / norm;
}

function createCanvasTexture(width, height, drawFn, opts = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = opts.clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.wrapT = opts.clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  if (opts.repeat) tex.repeat.set(opts.repeat[0], opts.repeat[1]);
  tex.colorSpace = opts.linear ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// Library of procedurally painted watercolor textures
const TEXTURES = {};

function initProceduralTextures() {
  // 1. Watercolor Meadow (layered painterly brushstrokes)
  TEXTURES.meadow = createCanvasTexture(512, 512, (ctx, w, h) => {
    const rng = createRng(101);
    ctx.fillStyle = '#79a857';
    ctx.fillRect(0, 0, w, h);
    const washes = ['#8ec164', '#6b9a4a', '#a3c96e', '#5d8a45', '#92b963', '#b1cf7c'];
    for (let i = 0; i < 420; i++) {
      const x = rng() * w;
      const y = rng() * h;
      const rx = 14 + rng() * 54;
      const ry = 8 + rng() * 28;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rng() * Math.PI);
      ctx.globalAlpha = 0.12 + rng() * 0.16;
      ctx.fillStyle = washes[Math.floor(rng() * washes.length)];
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Delicate painted grass strokes & clover dabs
    for (let i = 0; i < 900; i++) {
      const x = rng() * w;
      const y = rng() * h;
      ctx.strokeStyle = rng() > 0.45 ? 'rgba(210, 232, 134, 0.28)' : 'rgba(58, 96, 44, 0.25)';
      ctx.lineWidth = 1.2 + rng() * 1.4;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + (rng() - 0.5) * 8, y - 6 - rng() * 8, x + (rng() - 0.5) * 10, y - 10 - rng() * 10);
      ctx.stroke();
    }
  }, { repeat: [2.5, 2.5] });

  // 2. Hand-Painted Stratified Stone / Cliff Rock
  TEXTURES.stone = createCanvasTexture(512, 512, (ctx, w, h) => {
    const rng = createRng(202);
    ctx.fillStyle = '#8d7d6e';
    ctx.fillRect(0, 0, w, h);
    const tones = ['#9d8c7b', '#7b6c5e', '#a99985', '#6e6258', '#887b6e', '#768265'];
    for (let y = 0; y < h; y += 26) {
      ctx.fillStyle = tones[Math.floor(rng() * tones.length)];
      ctx.globalAlpha = 0.25;
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= w; x += 32) {
        ctx.lineTo(x, y + Math.sin(x * 0.03 + y) * 6 + (rng() - 0.5) * 8);
      }
      ctx.lineTo(w, y + 36);
      ctx.lineTo(0, y + 36);
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (let i = 0; i < 340; i++) {
      const x = rng() * w, y = rng() * h;
      ctx.fillStyle = tones[Math.floor(rng() * tones.length)];
      ctx.globalAlpha = 0.16 + rng() * 0.18;
      ctx.beginPath();
      ctx.ellipse(x, y, 10 + rng() * 34, 6 + rng() * 18, (rng() - 0.5) * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Hand-inked fissure cracks
    ctx.globalAlpha = 0.24;
    ctx.strokeStyle = '#3d3129';
    for (let i = 0; i < 42; i++) {
      let cx = rng() * w, cy = rng() * h;
      ctx.lineWidth = 1 + rng() * 1.5;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      for (let s = 0; s < 5; s++) {
        cx += (rng() - 0.3) * 28;
        cy += (rng() - 0.5) * 16;
        ctx.lineTo(cx, cy);
      }
      ctx.stroke();
    }
  }, { repeat: [2, 2] });

  // 3. Hand-Painted Timber Planks
  TEXTURES.wood = createCanvasTexture(512, 512, (ctx, w, h) => {
    const rng = createRng(303);
    ctx.fillStyle = '#9c6e49';
    ctx.fillRect(0, 0, w, h);
    const plankCount = 8;
    const ph = h / plankCount;
    for (let p = 0; p < plankCount; p++) {
      const y = p * ph;
      const shade = ['#a87750', '#946542', '#b08057', '#8a5d3d'][p % 4];
      ctx.fillStyle = shade;
      ctx.fillRect(0, y, w, ph);
      // Grain lines
      ctx.strokeStyle = 'rgba(66, 39, 20, 0.22)';
      for (let g = 0; g < 12; g++) {
        const gy = y + (g + 0.5) * (ph / 12);
        ctx.lineWidth = 1 + rng();
        ctx.beginPath();
        ctx.moveTo(0, gy);
        for (let x = 0; x <= w; x += 32) {
          ctx.lineTo(x, gy + Math.sin(x * 0.02 + p * 2 + g) * 2.2);
        }
        ctx.stroke();
      }
      // Plank seam ink line
      ctx.strokeStyle = 'rgba(54, 32, 18, 0.52)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(0, y + 1);
      ctx.lineTo(w, y + 1);
      ctx.stroke();
    }
  }, { repeat: [1.5, 1.5] });

  // 4. Scalloped Fairytale Roof Shingles
  TEXTURES.shingle = createCanvasTexture(512, 512, (ctx, w, h) => {
    const rng = createRng(404);
    ctx.fillStyle = '#b45a46';
    ctx.fillRect(0, 0, w, h);
    const palette = ['#c2624c', '#b0513f', '#cd7258', '#9f4a3c', '#bd664f', '#d38362'];
    const rows = 12;
    const cols = 10;
    const rh = h / rows;
    const cw = w / cols;
    for (let r = -1; r <= rows; r++) {
      const offset = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols + 1; c++) {
        const x = c * cw + offset;
        const y = r * rh;
        ctx.fillStyle = palette[Math.floor(rng() * palette.length)];
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + cw, y);
        ctx.lineTo(x + cw, y + rh * 0.72);
        ctx.quadraticCurveTo(x + cw * 0.5, y + rh * 1.24, x, y + rh * 0.72);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(68, 28, 20, 0.42)';
        ctx.lineWidth = 2;
        ctx.stroke();
        // Subtle top highlight dab
        ctx.fillStyle = 'rgba(255, 224, 186, 0.14)';
        ctx.beginPath();
        ctx.ellipse(x + cw * 0.45, y + rh * 0.4, cw * 0.25, rh * 0.18, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }, { repeat: [2, 2] });

  // 5. Warm Cream Cottage Stucco Plaster
  TEXTURES.stucco = createCanvasTexture(512, 512, (ctx, w, h) => {
    const rng = createRng(505);
    ctx.fillStyle = '#f3e7cf';
    ctx.fillRect(0, 0, w, h);
    const washes = ['#faf1de', '#e9d8b7', '#f1e1c4', '#e3cfa9', '#fff7e8'];
    for (let i = 0; i < 360; i++) {
      ctx.globalAlpha = 0.15 + rng() * 0.14;
      ctx.fillStyle = washes[Math.floor(rng() * washes.length)];
      ctx.beginPath();
      ctx.ellipse(rng() * w, rng() * h, 18 + rng() * 55, 14 + rng() * 44, rng() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 0.12;
    for (let i = 0; i < 600; i++) {
      ctx.fillStyle = rng() > 0.5 ? '#b99d79' : '#ffffff';
      ctx.fillRect(rng() * w, rng() * h, 2 + rng() * 3, 2);
    }
  }, { repeat: [1.5, 1.5] });

  // 6. Cold-Press Watercolor Paper Grain (Seamless)
  TEXTURES.paperGrain = createCanvasTexture(256, 256, (ctx, w, h) => {
    const img = ctx.createImageData(w, h);
    const data = img.data;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        // Tileable multi-frequency tooth
        const tx = x / w, ty = y / h;
        const fine = hash2(x % w, y % h, 77);
        const tooth = (Math.sin(tx * Math.PI * 16 + Math.cos(ty * Math.PI * 12)) * 0.5 + 0.5) * 0.35
                    + (Math.cos(ty * Math.PI * 20 - Math.sin(tx * Math.PI * 14)) * 0.5 + 0.5) * 0.25
                    + fine * 0.4;
        const v = Math.floor(175 + tooth * 78);
        const idx = (y * w + x) * 4;
        data[idx] = v;
        data[idx + 1] = v - 2;
        data[idx + 2] = v - 6;
        data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }, { linear: true });

  // 7. Soft Radial Glow Particle
  TEXTURES.softGlow = createCanvasTexture(128, 128, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.28, 'rgba(255,248,225,0.85)');
    g.addColorStop(0.65, 'rgba(255,220,160,0.22)');
    g.addColorStop(1, 'rgba(255,200,120,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }, { clamp: true });

  // 8. Painterly Smoke / Cloud Puff Dab
  TEXTURES.smoke = createCanvasTexture(128, 128, (ctx, w, h) => {
    const rng = createRng(808);
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2 + rng() * 0.4;
      const rad = rng() * 20;
      const cx = w / 2 + Math.cos(ang) * rad;
      const cy = h / 2 + Math.sin(ang) * rad;
      const r = 22 + rng() * 22;
      const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
      g.addColorStop(0, 'rgba(255,252,245,0.45)');
      g.addColorStop(0.75, 'rgba(240,236,230,0.22)');
      g.addColorStop(1, 'rgba(235,232,228,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }, { clamp: true });

  // 9. Brush-Stroke Foliage Clump (for lush Ghibli trees)
  TEXTURES.foliage = createCanvasTexture(256, 256, (ctx, w, h) => {
    const rng = createRng(909);
    const shades = ['#d7f0a6', '#b8e07f', '#95c962', '#73ae4e', '#eef7bd'];
    for (let i = 0; i < 65; i++) {
      const a = rng() * Math.PI * 2;
      const dist = Math.pow(rng(), 0.7) * 76;
      const cx = w / 2 + Math.cos(a) * dist;
      const cy = h / 2 + Math.sin(a) * dist;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(a + (rng() - 0.5) * 0.8);
      ctx.fillStyle = shades[Math.floor(rng() * shades.length)];
      ctx.beginPath();
      ctx.ellipse(0, 0, 18 + rng() * 18, 10 + rng() * 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }, { clamp: true });

  // 10. Delicate Painted Blossom Petal
  TEXTURES.petal = createCanvasTexture(128, 128, (ctx, w, h) => {
    ctx.translate(w / 2, h / 2);
    const g = ctx.createRadialGradient(0, -10, 4, 0, 0, 52);
    g.addColorStop(0, '#fff9fb');
    g.addColorStop(0.55, '#ffd0de');
    g.addColorStop(1, '#f49cb8');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, 42);
    ctx.bezierCurveTo(-40, 18, -42, -32, -8, -44);
    ctx.quadraticCurveTo(0, -32, 8, -44);
    ctx.bezierCurveTo(42, -32, 40, 18, 0, 42);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(184, 92, 122, 0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }, { clamp: true });
}

// ============================================================================
// ORGANIC GEOMETRY SCULPTORS (NO BARE PRIMITIVES)
// ============================================================================

/**
 * Sculpts an organic floating island:
 * - topGeo: softly undulating grassy hilltop with overhanging mossy rim
 * - rockGeo: chiseled tapered basalt/terracotta cliff underside
 * - getHeight(localX, localZ): returns accurate surface height for placing props
 */
function sculptFloatingIsland(radius, depth, seed = 11, opts = {}) {
  const flatCenter = opts.flatCenter ?? 0.55;
  const hillAmp = opts.hillAmp ?? 0.72;
  const pondHollow = opts.pondHollow ?? null; // { x, z, r, depth }

  const getEdgeRadius = (angle) => {
    const n1 = Math.sin(angle * 3 + seed) * 0.08;
    const n2 = Math.cos(angle * 5 - seed * 1.7) * 0.045;
    const n3 = (noise2D(Math.cos(angle) * 1.8 + 4, Math.sin(angle) * 1.8 + 4, seed) - 0.5) * 0.16;
    return radius * (1.0 + n1 + n2 + n3);
  };

  const getHeight = (lx, lz) => {
    const r = Math.hypot(lx, lz);
    const ang = Math.atan2(lz, lx);
    const edgeR = getEdgeRadius(ang);
    const rn = Math.min(1.0, r / edgeR);
    // Gentle rolling meadow hill
    const rolling = (fbm2D(lx * 0.14 + 10, lz * 0.14 + 10, 3, seed + 5) - 0.5) * 2.0 * hillAmp;
    const edgeFalloff = Math.pow(Math.max(0, 1.0 - rn * rn), 0.45);
    const dome = (1.0 - rn * rn) * (opts.domeHeight ?? 0.95);
    let h = dome + rolling * Math.min(1, (rn / flatCenter)) * edgeFalloff;
    // Slight rim bevel
    if (rn > 0.86) {
      h -= Math.pow((rn - 0.86) / 0.14, 1.8) * 0.65;
    }
    if (pondHollow) {
      const pd = Math.hypot(lx - pondHollow.x, lz - pondHollow.z) / pondHollow.r;
      if (pd < 1.0) {
        h -= Math.cos(pd * Math.PI * 0.5) * pondHollow.depth;
      }
    }
    return h;
  };

  // --- Top grassy cap + overhanging mossy lip ---
  const rings = 14;
  const segs = 40;
  const topPositions = [];
  const topUvs = [];
  const topColors = [];
  const topIndices = [];

  const grassLight = new THREE.Color(opts.grassLight ?? '#92c461');
  const grassMid = new THREE.Color(opts.grassMid ?? '#74a84f');
  const mossEdge = new THREE.Color(opts.mossEdge ?? '#5b8a47');
  const tmpCol = new THREE.Color();

  // Center vertex
  const h0 = getHeight(0, 0);
  topPositions.push(0, h0, 0);
  topUvs.push(0.5, 0.5);
  topColors.push(grassLight.r, grassLight.g, grassLight.b);

  for (let ri = 1; ri <= rings; ri++) {
    const isLip = ri === rings;
    const t = isLip ? 1.03 : ri / (rings - 1);
    for (let si = 0; si < segs; si++) {
      const ang = (si / segs) * Math.PI * 2;
      const er = getEdgeRadius(ang);
      const r = er * t;
      const lx = Math.cos(ang) * r;
      const lz = Math.sin(ang) * r;
      let ly = getHeight(lx, lz);
      if (isLip) {
        // Thick mossy turf overhang drooping organically over rock
        ly -= 0.72 + (noise2D(lx * 0.45, lz * 0.45, seed + 99) * 0.48);
      }
      topPositions.push(lx, ly, lz);
      topUvs.push(0.5 + lx / (radius * 2.2), 0.5 + lz / (radius * 2.2));
      const cNoise = fbm2D(lx * 0.25, lz * 0.25, 2, seed + 19);
      tmpCol.copy(grassMid).lerp(grassLight, cNoise);
      if (t > 0.82) tmpCol.lerp(mossEdge, (t - 0.82) / 0.22);
      if (pondHollow) {
        const pd = Math.hypot(lx - pondHollow.x, lz - pondHollow.z) / pondHollow.r;
        if (pd < 1.15) tmpCol.lerp(new THREE.Color('#6b8f74'), Math.max(0, 1.0 - pd));
      }
      topColors.push(tmpCol.r, tmpCol.g, tmpCol.b);
    }
  }

  // Center fan triangles
  for (let si = 0; si < segs; si++) {
    const next = (si + 1) % segs;
    topIndices.push(0, 1 + next, 1 + si);
  }
  // Ring quads
  for (let ri = 1; ri < rings; ri++) {
    const baseA = 1 + (ri - 1) * segs;
    const baseB = 1 + ri * segs;
    for (let si = 0; si < segs; si++) {
      const next = (si + 1) % segs;
      topIndices.push(baseA + si, baseA + next, baseB + si);
      topIndices.push(baseA + next, baseB + next, baseB + si);
    }
  }

  const topGeo = new THREE.BufferGeometry();
  topGeo.setAttribute('position', new THREE.Float32BufferAttribute(topPositions, 3));
  topGeo.setAttribute('uv', new THREE.Float32BufferAttribute(topUvs, 2));
  topGeo.setAttribute('color', new THREE.Float32BufferAttribute(topColors, 3));
  topGeo.setIndex(topIndices);
  topGeo.computeVertexNormals();

  // --- Tapered Sculpted Rock Underside (stratified floating cliff crags) ---
  const rockRings = 11;
  const rockSegs = 32;
  const rockPositions = [];
  const rockUvs = [];
  const rockColors = [];
  const rockIndices = [];

  const rockTop = new THREE.Color('#8e7a67');
  const rockMid = new THREE.Color('#776557');
  const rockDeep = new THREE.Color('#5c5150');

  for (let ri = 0; ri < rockRings; ri++) {
    const v = ri / (rockRings - 1); // 0 top -> 1 bottom tip
    // Stepped strata profile + organic taper
    const strataStep = Math.sin(v * Math.PI * 5.0) * 0.045 * (1 - v);
    const taper = Math.pow(Math.max(0.02, 1.0 - Math.pow(v, 1.38)), 0.78) + strataStep;
    const yBase = -0.58 - v * depth;
    for (let si = 0; si < rockSegs; si++) {
      const ang = (si / rockSegs) * Math.PI * 2;
      const er = getEdgeRadius(ang) * (ri === 0 ? 0.91 : 0.95);
      const crag = (fbm3D(Math.cos(ang) * 2.1, v * 3.2, Math.sin(ang) * 2.1, 3, seed + 41) - 0.5) * 0.30;
      const r = Math.max(0.18, er * taper * (1.0 + crag * (1.0 - v * 0.4)));
      const lx = Math.cos(ang) * r;
      const lz = Math.sin(ang) * r;
      const ly = yBase + (noise2D(lx * 0.3, lz * 0.3, seed + ri * 7) - 0.5) * 0.55 * v;
      rockPositions.push(lx, ly, lz);
      rockUvs.push(si / rockSegs * 3.0, v * 2.5);
      tmpCol.copy(rockTop).lerp(rockMid, Math.min(1, v * 1.4)).lerp(rockDeep, Math.max(0, (v - 0.4) / 0.6));
      const band = (ri % 2 === 0 ? 0.04 : -0.03);
      rockColors.push(
        THREE.MathUtils.clamp(tmpCol.r + band, 0, 1),
        THREE.MathUtils.clamp(tmpCol.g + band, 0, 1),
        THREE.MathUtils.clamp(tmpCol.b + band, 0, 1)
      );
    }
  }
  // Bottom point vertex
  const tipIndex = rockRings * rockSegs;
  rockPositions.push(0, -depth - 0.95, 0);
  rockUvs.push(0.5, 3.0);
  rockColors.push(rockDeep.r, rockDeep.g, rockDeep.b);

  for (let ri = 0; ri < rockRings - 1; ri++) {
    const a = ri * rockSegs;
    const b = (ri + 1) * rockSegs;
    for (let si = 0; si < rockSegs; si++) {
      const next = (si + 1) % rockSegs;
      rockIndices.push(a + si, a + next, b + si);
      rockIndices.push(a + next, b + next, b + si);
    }
  }
  const lastRing = (rockRings - 1) * rockSegs;
  for (let si = 0; si < rockSegs; si++) {
    const next = (si + 1) % rockSegs;
    rockIndices.push(lastRing + si, lastRing + next, tipIndex);
  }

  const rockGeo = new THREE.BufferGeometry();
  rockGeo.setAttribute('position', new THREE.Float32BufferAttribute(rockPositions, 3));
  rockGeo.setAttribute('uv', new THREE.Float32BufferAttribute(rockUvs, 2));
  rockGeo.setAttribute('color', new THREE.Float32BufferAttribute(rockColors, 3));
  rockGeo.setIndex(rockIndices);
  rockGeo.computeVertexNormals();

  return { topGeo, rockGeo, getHeight, getEdgeRadius };
}

/**
 * Sculpts a smooth organic lumpy volume (indexed SphereGeometry for silky Ghibli cel shading — zero faceted triangles!).
 */
function sculptOrganicBlob(radius = 1, detail = 2, seed = 1, amp = 0.18, squash = [1, 1, 1]) {
  const segW = detail >= 2 ? 20 : 14;
  const segH = detail >= 2 ? 15 : 10;
  const geo = new THREE.SphereGeometry(radius, segW, segH);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const n = fbm3D(v.x * 1.1 + seed, v.y * 1.1 + seed * 0.7, v.z * 1.1 - seed, 3, seed);
    const disp = 1.0 + (n - 0.5) * 2.0 * amp;
    v.multiplyScalar(disp);
    v.set(v.x * squash[0], v.y * squash[1], v.z * squash[2]);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Sculpts a beveled plank / beam / stone block so nothing looks like a raw cube.
 */
function sculptBeveledBox(w, h, d, bevel = 0.06, wobble = 0.015, seed = 1) {
  const shape = new THREE.Shape();
  const hw = Math.max(0.01, w * 0.5 - bevel);
  const hh = Math.max(0.01, h * 0.5 - bevel);
  shape.moveTo(-hw, -hh);
  shape.lineTo(hw, -hh);
  shape.lineTo(hw, hh);
  shape.lineTo(-hw, hh);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.01, d - bevel * 2),
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 2,
  });
  geo.center();
  if (wobble > 0) {
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const n = (noise3D(x * 2.5, y * 2.5, z * 2.5, seed) - 0.5) * 2.0 * wobble;
      pos.setXYZ(i, x + n, y + n * 0.7, z + n);
    }
    geo.computeVertexNormals();
  }
  return geo;
}

/**
 * Sculpts a curved, gently sagging storybook gable roof with thick eaves.
 */
function sculptStorybookRoof(width, length, height, sag = 0.24, overhang = 0.42) {
  const segX = 10, segZ = 12;
  const geo = new THREE.BoxGeometry(width + overhang * 2, 0.22, length + overhang * 2, segX, 1, segZ);
  const pos = geo.attributes.position;
  const halfW = (width + overhang * 2) * 0.5;
  const halfL = (length + overhang * 2) * 0.5;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const nx = Math.abs(x) / halfW; // 0 ridge -> 1 eaves
    const nz = z / halfL;           // -1..1 front to back
    // Curved upward flare at eaves (Ghibli / fairytale roof curve!)
    const pitchY = height * (1.0 - Math.pow(nx, 0.86));
    // Gentle cozy sag in the middle along length
    const ridgeSag = -sag * (1.0 - nz * nz) * (1.0 - nx * 0.5);
    // Subtle organic wave along eaves
    const eaveWave = Math.sin(nz * Math.PI * 2.0) * 0.04 * nx;
    pos.setXYZ(i, x, y + pitchY + ridgeSag + eaveWave, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Sculpts a tapered organic tube along a 3D CatmullRom path (trunks, branches, roots, stems).
 */
function sculptTaperedTube(points, rStart = 0.5, rEnd = 0.12, tubularSegs = 22, radialSegs = 9, seed = 7) {
  const curve = new THREE.CatmullRomCurve3(points);
  const frames = curve.computeFrenetFrames(tubularSegs, false);
  const positions = [];
  const uvs = [];
  const indices = [];
  const p = new THREE.Vector3();
  const n = new THREE.Vector3();

  for (let i = 0; i <= tubularSegs; i++) {
    const t = i / tubularSegs;
    curve.getPointAt(t, p);
    const baseR = THREE.MathUtils.lerp(rStart, rEnd, Math.pow(t, 0.85));
    const N = frames.normals[i];
    const B = frames.binormals[i];
    for (let j = 0; j <= radialSegs; j++) {
      const u = j / radialSegs;
      const theta = u * Math.PI * 2;
      const bark = 1.0 + (noise2D(u * 5.0, t * 8.0, seed) - 0.5) * 0.22;
      const r = baseR * bark;
      const sin = Math.sin(theta), cos = -Math.cos(theta);
      n.set(
        cos * N.x + sin * B.x,
        cos * N.y + sin * B.y,
        cos * N.z + sin * B.z
      );
      positions.push(p.x + r * n.x, p.y + r * n.y, p.z + r * n.z);
      uvs.push(u * 2.0, t * 4.0);
    }
  }
  const stride = radialSegs + 1;
  for (let i = 0; i < tubularSegs; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + j + 1;
      const d = i * stride + j + 1;
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Sculpts a charming Ghibli miniature tree (twisted trunk + layered painterly canopy billows).
 */
function buildMiniGhibliTree(seed, scale = 1.0, islandIndex = 0, foliageColor = '#6ea84b', highlightColor = '#a7d668') {
  const rng = createRng(seed);
  const group = new THREE.Group();

  const trunkPts = [
    new THREE.Vector3(0, -0.1, 0),
    new THREE.Vector3((rng() - 0.5) * 0.22, 0.8 * scale, (rng() - 0.5) * 0.22),
    new THREE.Vector3((rng() - 0.5) * 0.35, 1.75 * scale, (rng() - 0.5) * 0.35),
    new THREE.Vector3((rng() - 0.5) * 0.25, 2.5 * scale, (rng() - 0.5) * 0.25),
  ];
  const trunkGeo = sculptTaperedTube(trunkPts, 0.28 * scale, 0.1 * scale, 12, 7, seed);
  const trunkMat = createGhibliMaterial({
    color: '#7c553b',
    map: TEXTURES.wood,
    islandIndex,
  });
  const trunk = new THREE.Mesh(trunkGeo, trunkMat);
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  addInkOutline(trunk, 0.025 * scale);
  group.add(trunk);

  // Layered cloud-like foliage lobes
  const top = trunkPts[trunkPts.length - 1];
  const lobes = [
    { off: [0, 0.35, 0], r: 1.05, col: foliageColor },
    { off: [-0.62, 0.05, 0.36], r: 0.78, col: foliageColor },
    { off: [0.64, 0.1, 0.25], r: 0.75, col: highlightColor },
    { off: [0.1, 0.12, -0.62], r: 0.82, col: foliageColor },
    { off: [-0.22, 0.78, 0.12], r: 0.68, col: highlightColor },
  ];
  lobes.forEach((l, idx) => {
    const geo = sculptOrganicBlob(l.r * scale, 2, seed + idx * 17, 0.2, [1.15, 0.84, 1.1]);
    const mat = createGhibliMaterial({
      color: l.col,
      map: TEXTURES.meadow,
      islandIndex,
      windAmp: 0.045,
      rimStrength: 0.52,
    });
    const m = new THREE.Mesh(geo, mat);
    m.position.set(top.x + l.off[0] * scale, top.y + l.off[1] * scale, top.z + l.off[2] * scale);
    if (idx === 0) addInkOutline(m, 0.028 * scale, '#2b4224');
    group.add(m);
  });

  // Painterly brush-stroke leaf tufts around canopy edges for hand-painted Ghibli silhouette!
  const cardGeo = new THREE.PlaneGeometry(1.15 * scale, 1.15 * scale);
  const cardMat = createGhibliMaterial({
    color: highlightColor,
    map: TEXTURES.foliage,
    side: THREE.DoubleSide,
    windAmp: 0.07,
    rimStrength: 0.42,
  });
  for (let c = 0; c < 6; c++) {
    const ang = (c / 6) * Math.PI * 2 + seed;
    const card = new THREE.Mesh(cardGeo, cardMat);
    card.position.set(
      top.x + Math.cos(ang) * 0.88 * scale,
      top.y + (0.15 + (c % 2) * 0.38) * scale,
      top.z + Math.sin(ang) * 0.88 * scale
    );
    card.rotation.set((rng() - 0.5) * 0.5, ang + Math.PI * 0.5, (rng() - 0.5) * 0.4);
    group.add(card);
  }

  return group;
}
