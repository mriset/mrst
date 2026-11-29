// ============================================================================
// CUSTOM GHIBLI CEL + PAINTED COLOR WAVE SHADERS, SKY, CLOUDS & POST-PROCESS
// ============================================================================

const COLOR_SCRIPT = {
  asleep: {
    skyTop: new THREE.Color('#708499'),
    skyHorizon: new THREE.Color('#c8d4de'),
    fogColor: new THREE.Color('#bcc9d4'),
    sunColor: new THREE.Color('#e3ecf2'),
    shadowColor: new THREE.Color('#5a6a7d'),
    rimColor: new THREE.Color('#d8e6f2'),
    sunDir: new THREE.Vector3(0.42, 0.62, 0.66).normalize(),
    nightAmount: 0.0,
    rainAmount: 0.0,
    gradeWarmth: 0.04,
  },
  morning: {
    skyTop: new THREE.Color('#2f82cf'),
    skyHorizon: new THREE.Color('#c8e4f5'),
    fogColor: new THREE.Color('#cde3ec'),
    sunColor: new THREE.Color('#fff4d0'),
    shadowColor: new THREE.Color('#4f6b99'),
    rimColor: new THREE.Color('#ffe5a8'),
    sunDir: new THREE.Vector3(0.55, 0.68, 0.48).normalize(),
    nightAmount: 0.0,
    rainAmount: 0.0,
    gradeWarmth: 0.14,
  },
  afternoon: {
    skyTop: new THREE.Color('#2878c8'),
    skyHorizon: new THREE.Color('#f7e4bc'),
    fogColor: new THREE.Color('#dbe3d6'),
    sunColor: new THREE.Color('#fff0bc'),
    shadowColor: new THREE.Color('#4e6296'),
    rimColor: new THREE.Color('#ffd996'),
    sunDir: new THREE.Vector3(0.66, 0.56, 0.49).normalize(),
    nightAmount: 0.0,
    rainAmount: 0.0,
    gradeWarmth: 0.18,
  },
  dusk: {
    skyTop: new THREE.Color('#3b4278'),
    skyHorizon: new THREE.Color('#f59a74'),
    fogColor: new THREE.Color('#c78b88'),
    sunColor: new THREE.Color('#ffb87a'),
    shadowColor: new THREE.Color('#493c66'),
    rimColor: new THREE.Color('#ffc48c'),
    sunDir: new THREE.Vector3(-0.68, 0.25, -0.68).normalize(),
    nightAmount: 0.38,
    rainAmount: 0.0,
    gradeWarmth: 0.24,
  },
  night: {
    skyTop: new THREE.Color('#0c1530'),
    skyHorizon: new THREE.Color('#273b69'),
    fogColor: new THREE.Color('#1d2c52'),
    sunColor: new THREE.Color('#a4c4ff'),
    shadowColor: new THREE.Color('#182442'),
    rimColor: new THREE.Color('#9ac2ff'),
    sunDir: new THREE.Vector3(-0.38, 0.72, -0.58).normalize(),
    nightAmount: 1.0,
    rainAmount: 0.0,
    gradeWarmth: 0.06,
  },
  rain: {
    skyTop: new THREE.Color('#52677c'),
    skyHorizon: new THREE.Color('#9eb1be'),
    fogColor: new THREE.Color('#8ba0ae'),
    sunColor: new THREE.Color('#d2e0ea'),
    shadowColor: new THREE.Color('#3c4f66'),
    rimColor: new THREE.Color('#c3d8e6'),
    sunDir: new THREE.Vector3(0.25, 0.85, 0.45).normalize(),
    nightAmount: 0.22,
    rainAmount: 1.0,
    gradeWarmth: 0.02,
  },
};

const GLOBAL_UNIFORMS = {
  uTime: { value: 0 },
  uSunDir: { value: COLOR_SCRIPT.asleep.sunDir.clone() },
  uSunColor: { value: COLOR_SCRIPT.asleep.sunColor.clone() },
  uSkyTop: { value: COLOR_SCRIPT.asleep.skyTop.clone() },
  uSkyHorizon: { value: COLOR_SCRIPT.asleep.skyHorizon.clone() },
  uShadowColor: { value: COLOR_SCRIPT.asleep.shadowColor.clone() },
  uRimColor: { value: COLOR_SCRIPT.asleep.rimColor.clone() },
  uFogColor: { value: COLOR_SCRIPT.asleep.fogColor.clone() },
  uFogNear: { value: 48.0 },
  uFogFar: { value: 165.0 },
  uNightAmount: { value: 0.0 },
  uRainAmount: { value: 0.0 },
  uWindStrength: { value: 1.0 },
  uGlobalAwake: { value: 0.0 },
  uPaperTex: { value: null },
  uRestoreOrigins: {
    value: ISLANDS_META.map((m) => m.pos.clone()),
  },
  uRestoreRadii: {
    value: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
  },
  uRestoreWaveActive: {
    value: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
  },
};

// GLSL snippet shared by world surfaces for the expanding Painted Color Wave
const PAINTED_WAVE_GLSL = /* glsl */ `
  uniform vec3 uRestoreOrigins[6];
  uniform float uRestoreRadii[6];
  uniform float uRestoreWaveActive[6];
  uniform float uGlobalAwake;

  float waveNoise(vec3 p) {
    return sin(p.x * 0.55 + p.z * 0.42) * 0.45
         + cos(p.z * 0.78 - p.x * 0.35 + p.y * 0.5) * 0.35
         + sin((p.x + p.z) * 1.15) * 0.20;
  }

  // Returns vec2(awakeFactor 0..1, wavefrontGlow 0..1)
  vec2 computePaintedWave(vec3 worldPos, float alwaysAwake) {
    if (alwaysAwake > 0.5) return vec2(1.0, 0.0);
    float awake = uGlobalAwake;
    float waveGlow = 0.0;
    float nWarp = waveNoise(worldPos) * 1.55;
    for (int i = 0; i < 6; i++) {
      float rad = uRestoreRadii[i];
      if (rad > 0.01) {
        float d = length(worldPos - uRestoreOrigins[i]) + nWarp;
        float inside = 1.0 - smoothstep(rad - 1.6, rad + 0.55, d);
        awake = max(awake, inside);
        // Painted brushstroke luminous frontier ring while wave expands
        float edge = exp(-pow((d - rad) * 1.05, 2.0)) * uRestoreWaveActive[i];
        waveGlow = max(waveGlow, edge);
      }
    }
    return vec2(clamp(awake, 0.0, 1.0), clamp(waveGlow, 0.0, 1.0));
  }
`;

const GHIBLI_VERT = /* glsl */ `
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying vec2 vUv;
  varying vec3 vVertColor;
  varying float vViewDist;

  uniform float uTime;
  uniform float uWindStrength;
  uniform float uWindAmp;
  uniform float uWindPhase;
  uniform vec2 uUvRepeat;

  void main() {
    vUv = uv * uUvRepeat;
    #ifdef USE_COLOR
      vVertColor = color;
    #else
      vVertColor = vec3(1.0);
    #endif

    vec3 pos = position;
    vec3 nrm = normal;
    #ifdef USE_INSTANCING
      vec4 wp = modelMatrix * instanceMatrix * vec4(pos, 1.0);
      nrm = mat3(instanceMatrix) * nrm;
    #else
      vec4 wp = modelMatrix * vec4(pos, 1.0);
    #endif

    if (uWindAmp > 0.0001) {
      float sway = sin(uTime * 2.1 + wp.x * 0.45 + wp.z * 0.38 + uWindPhase) * 0.7
                 + cos(uTime * 3.4 + wp.x * 0.9 - wp.z * 0.6) * 0.3;
      float hFactor = clamp(position.y * 0.5 + 0.5, 0.0, 1.0);
      wp.x += sway * uWindAmp * uWindStrength * hFactor;
      wp.z += sway * uWindAmp * 0.65 * uWindStrength * hFactor;
    }

    vWorldPos = wp.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * nrm);
    vec4 mvPos = viewMatrix * wp;
    vViewDist = -mvPos.z;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const GHIBLI_FRAG = /* glsl */ `
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying vec2 vUv;
  varying vec3 vVertColor;
  varying float vViewDist;

  uniform vec3 uColor;
  uniform vec3 uEmissive;
  uniform float uEmissiveIntensity;
  uniform float uEmissiveAwakeOnly;
  uniform float uRimStrength;
  uniform float uAlpha;
  uniform float uAlwaysAwake;
  uniform float uHasMap;
  uniform sampler2D uMap;
  uniform sampler2D uPaperTex;

  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  uniform vec3 uSkyTop;
  uniform vec3 uSkyHorizon;
  uniform vec3 uShadowColor;
  uniform vec3 uRimColor;
  uniform vec3 uFogColor;
  uniform float uFogNear;
  uniform float uFogFar;
  uniform float uNightAmount;
  uniform float uRainAmount;

  ${PAINTED_WAVE_GLSL}

  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(uSunDir);

    vec3 baseCol = uColor * vVertColor;
    if (uHasMap > 0.5) {
      vec4 texel = texture2D(uMap, vUv);
      baseCol *= pow(max(texel.rgb, vec3(0.0)), vec3(2.2));
      if (texel.a < 0.25) discard;
    }

    // Subtle watercolor paper & pigment wash modulation in world space
    vec2 paperUv = fract(vWorldPos.xz * 0.09 + vWorldPos.xy * 0.05);
    float paper = texture2D(uPaperTex, paperUv).r;
    baseCol *= (0.91 + paper * 0.16);

    // Painted Color Wave calculation
    vec2 wave = computePaintedWave(vWorldPos, uAlwaysAwake);
    float awake = wave.x;
    float waveGlow = wave.y;

    // 3-step painterly Ghibli cel lighting with soft colored shadows
    float ndl = dot(N, L);
    float shadowBand = smoothstep(-0.14, 0.16, ndl);
    float hiBand = smoothstep(0.58, 0.80, ndl);

    // Sky hemisphere ambient fill so underside never collapses to dead black
    float hemi = N.y * 0.5 + 0.5;
    vec3 ambientFill = mix(uShadowColor * 0.85, mix(uSkyHorizon, uSkyTop, 0.35), hemi);

    // Colored shadow tint (warm-cool Ghibli gouache shadow, never muddy gray)
    vec3 shadowTint = mix(baseCol * uShadowColor * 1.18, baseCol * ambientFill * 0.92, 0.35);
    vec3 litMid = baseCol * mix(vec3(1.0), uSunColor, 0.35);
    vec3 litHi = mix(litMid, litMid * 1.14 + uSunColor * 0.09, hiBand);

    vec3 shaded = mix(shadowTint, litHi, shadowBand);
    // Night cool ambiance scaling (keeps silhouettes rich while letting lamps pop)
    shaded *= mix(1.0, 0.52, uNightAmount);
    // Rain subtle saturation/wetness sheen
    shaded *= mix(1.0, 0.86, uRainAmount);

    // Soft anime Fresnel rim light
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.8);
    float rimMask = smoothstep(-0.2, 0.6, ndl) * 0.65 + 0.35;
    shaded += uRimColor * fresnel * uRimStrength * rimMask * mix(0.45, 1.0, awake);

    // Desaturated misty sleeping state before color wave restores the region
    float lum = dot(shaded, vec3(0.299, 0.587, 0.114));
    vec3 sleepyTone = mix(vec3(lum) * vec3(0.76, 0.84, 0.94), vec3(0.64, 0.72, 0.80), 0.28);
    vec3 finalCol = mix(sleepyTone, shaded, awake);

    // Luminous golden-peach brushstroke glow along the expanding painted wavefront!
    vec3 waveBrushCol = mix(vec3(1.0, 0.62, 0.22), vec3(1.0, 0.88, 0.52), paper);
    finalCol += waveBrushCol * waveGlow * 0.82;

    // Emissive contribution (windows, lanterns, candles, sparkles)
    float emMask = uEmissiveAwakeOnly > 0.5 ? mix(0.06, 1.0, awake) : 1.0;
    // Windows and warm lamps glow even brighter at dusk/night/rain!
    float nightBoost = 1.0 + (uNightAmount * 0.65 + uRainAmount * 0.35) * uEmissiveAwakeOnly;
    finalCol += uEmissive * uEmissiveIntensity * emMask * nightBoost;

    // Atmospheric aerial perspective fog
    float fogT = smoothstep(uFogNear, uFogFar, vViewDist);
    // Extra soft mist when asleep
    float mistLift = (1.0 - awake) * 0.16;
    finalCol = mix(finalCol, uFogColor, clamp(fogT + mistLift * 0.45, 0.0, 0.92));

    gl_FragColor = vec4(finalCol, uAlpha);
  }
`;

function createGhibliMaterial(opts = {}) {
  const mat = new THREE.ShaderMaterial({
    vertexShader: GHIBLI_VERT,
    fragmentShader: GHIBLI_FRAG,
    transparent: opts.transparent ?? false,
    depthWrite: opts.depthWrite ?? !(opts.transparent ?? false),
    side: opts.side ?? THREE.FrontSide,
    vertexColors: !!opts.vertexColors,
    uniforms: {
      uColor: { value: new THREE.Color(opts.color ?? '#ffffff') },
      uEmissive: { value: new THREE.Color(opts.emissive ?? '#000000') },
      uEmissiveIntensity: { value: opts.emissiveIntensity ?? 0.0 },
      uEmissiveAwakeOnly: { value: opts.emissiveAwakeOnly ? 1.0 : 0.0 },
      uRimStrength: { value: opts.rimStrength ?? 0.34 },
      uAlpha: { value: opts.opacity ?? 1.0 },
      uAlwaysAwake: { value: opts.alwaysAwake ? 1.0 : 0.0 },
      uHasMap: { value: opts.map ? 1.0 : 0.0 },
      uMap: { value: opts.map ?? TEXTURES.stucco },
      uUvRepeat: { value: new THREE.Vector2(opts.repeatX ?? 1, opts.repeatY ?? 1) },
      uWindAmp: { value: opts.windAmp ?? 0.0 },
      uWindPhase: { value: opts.windPhase ?? 0.0 },
      // Shared references to GLOBAL_UNIFORMS so every material updates for free!
      uTime: GLOBAL_UNIFORMS.uTime,
      uSunDir: GLOBAL_UNIFORMS.uSunDir,
      uSunColor: GLOBAL_UNIFORMS.uSunColor,
      uSkyTop: GLOBAL_UNIFORMS.uSkyTop,
      uSkyHorizon: GLOBAL_UNIFORMS.uSkyHorizon,
      uShadowColor: GLOBAL_UNIFORMS.uShadowColor,
      uRimColor: GLOBAL_UNIFORMS.uRimColor,
      uFogColor: GLOBAL_UNIFORMS.uFogColor,
      uFogNear: GLOBAL_UNIFORMS.uFogNear,
      uFogFar: GLOBAL_UNIFORMS.uFogFar,
      uNightAmount: GLOBAL_UNIFORMS.uNightAmount,
      uRainAmount: GLOBAL_UNIFORMS.uRainAmount,
      uWindStrength: GLOBAL_UNIFORMS.uWindStrength,
      uGlobalAwake: GLOBAL_UNIFORMS.uGlobalAwake,
      uPaperTex: GLOBAL_UNIFORMS.uPaperTex,
      uRestoreOrigins: GLOBAL_UNIFORMS.uRestoreOrigins,
      uRestoreRadii: GLOBAL_UNIFORMS.uRestoreRadii,
      uRestoreWaveActive: GLOBAL_UNIFORMS.uRestoreWaveActive,
    },
  });
  return mat;
}

// ============================================================================
// VARIABLE-WIDTH HAND-INKED ANIME OUTLINES
// ============================================================================

const OUTLINE_VERT = /* glsl */ `
  uniform float uThickness;
  varying float vViewDist;
  void main() {
    // Organic pen-pressure variation by position
    float pressure = 0.78 + 0.42 * sin(position.x * 5.2 + position.y * 4.1 + position.z * 3.7);
    vec4 mvOrigin = modelViewMatrix * vec4(position, 1.0);
    float distScale = clamp((-mvOrigin.z) * 0.042, 0.55, 1.85);
    vec3 extruded = position + normalize(normal) * (uThickness * pressure * distScale);
    vec4 mvPos = modelViewMatrix * vec4(extruded, 1.0);
    vViewDist = -mvPos.z;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const OUTLINE_FRAG = /* glsl */ `
  uniform vec3 uInkColor;
  uniform vec3 uFogColor;
  uniform float uFogNear;
  uniform float uFogFar;
  varying float vViewDist;
  void main() {
    float fogT = smoothstep(uFogNear, uFogFar, vViewDist);
    vec3 col = mix(uInkColor, uFogColor, clamp(fogT * 0.92, 0.0, 0.92));
    gl_FragColor = vec4(col, 1.0);
  }
`;

const outlineMatCache = new Map();
function getOutlineMaterial(thickness = 0.032, colorHex = '#3c2c24') {
  const key = `${thickness.toFixed(3)}_${colorHex}`;
  if (!outlineMatCache.has(key)) {
    outlineMatCache.set(key, new THREE.ShaderMaterial({
      vertexShader: OUTLINE_VERT,
      fragmentShader: OUTLINE_FRAG,
      side: THREE.BackSide,
      uniforms: {
        uThickness: { value: thickness },
        uInkColor: { value: new THREE.Color(colorHex) },
        uFogColor: GLOBAL_UNIFORMS.uFogColor,
        uFogNear: GLOBAL_UNIFORMS.uFogNear,
        uFogFar: GLOBAL_UNIFORMS.uFogFar,
      },
    }));
  }
  return outlineMatCache.get(key);
}

function addInkOutline(mesh, thickness = 0.03, colorHex = '#3c2c24') {
  const outline = new THREE.Mesh(mesh.geometry, getOutlineMaterial(thickness, colorHex));
  outline.name = '__inkOutline';
  outline.renderOrder = -1;
  mesh.add(outline);
  return outline;
}

// ============================================================================
// GPU-INSTANCED SWAYING GRASS BLADE SHADER (with Painted Color Wave)
// ============================================================================

function createInstancedGrassMaterial(baseCol = '#5c9342', tipCol = '#b5dc6e', windBoost = 1.0) {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: {
      uBaseColor: { value: new THREE.Color(baseCol) },
      uTipColor: { value: new THREE.Color(tipCol) },
      uWindBoost: { value: windBoost },
      uTime: GLOBAL_UNIFORMS.uTime,
      uSunDir: GLOBAL_UNIFORMS.uSunDir,
      uSunColor: GLOBAL_UNIFORMS.uSunColor,
      uShadowColor: GLOBAL_UNIFORMS.uShadowColor,
      uFogColor: GLOBAL_UNIFORMS.uFogColor,
      uFogNear: GLOBAL_UNIFORMS.uFogNear,
      uFogFar: GLOBAL_UNIFORMS.uFogFar,
      uNightAmount: GLOBAL_UNIFORMS.uNightAmount,
      uWindStrength: GLOBAL_UNIFORMS.uWindStrength,
      uGlobalAwake: GLOBAL_UNIFORMS.uGlobalAwake,
      uRestoreOrigins: GLOBAL_UNIFORMS.uRestoreOrigins,
      uRestoreRadii: GLOBAL_UNIFORMS.uRestoreRadii,
      uRestoreWaveActive: GLOBAL_UNIFORMS.uRestoreWaveActive,
    },
    vertexShader: /* glsl */ `
      varying float vH;
      varying vec3 vWorldPos;
      varying float vViewDist;
      varying float vWaveCrest;

      uniform float uTime;
      uniform float uWindStrength;
      uniform float uWindBoost;

      void main() {
        vH = clamp(uv.y, 0.0, 1.0);
        vec4 worldBase = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        vec3 pos = position;

        // Traveling wind waves across the meadow / hillside!
        float gust = sin(uTime * 2.2 + worldBase.x * 0.42 + worldBase.z * 0.36) * 0.65
                   + sin(uTime * 3.8 + worldBase.x * 0.85 - worldBase.z * 0.55) * 0.35;
        float bend = vH * vH * 0.34 * uWindStrength * uWindBoost;
        pos.x += (0.28 + gust) * bend;
        pos.z += (0.14 + gust * 0.6) * bend;
        vWaveCrest = gust * 0.5 + 0.5;

        vec4 wp = modelMatrix * instanceMatrix * vec4(pos, 1.0);
        vWorldPos = wp.xyz;
        vec4 mv = viewMatrix * wp;
        vViewDist = -mv.z;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      varying float vH;
      varying vec3 vWorldPos;
      varying float vViewDist;
      varying float vWaveCrest;

      uniform vec3 uBaseColor;
      uniform vec3 uTipColor;
      uniform vec3 uSunColor;
      uniform vec3 uShadowColor;
      uniform vec3 uFogColor;
      uniform float uFogNear;
      uniform float uFogFar;
      uniform float uNightAmount;

      ${PAINTED_WAVE_GLSL}

      void main() {
        vec2 wave = computePaintedWave(vWorldPos, 0.0);
        float awake = wave.x;
        float waveGlow = wave.y;

        vec3 col = mix(uBaseColor, uTipColor, pow(vH, 0.85));
        // Sunlit wind-wave highlight shimmering across swaying grass
        col = mix(col, col * 1.18 + uSunColor * 0.09, vWaveCrest * vH * 0.65);
        col = mix(col * uShadowColor * 1.25, col, 0.35 + vH * 0.65);
        col *= mix(1.0, 0.48, uNightAmount);

        float lum = dot(col, vec3(0.299, 0.587, 0.114));
        vec3 sleepy = mix(vec3(lum) * vec3(0.75, 0.84, 0.93), vec3(0.62, 0.70, 0.78), 0.32);
        vec3 finalCol = mix(sleepy, col, awake);
        finalCol += vec3(1.0, 0.84, 0.48) * waveGlow * 1.2;

        float fogT = smoothstep(uFogNear, uFogFar, vViewDist);
        finalCol = mix(finalCol, uFogColor, clamp(fogT, 0.0, 0.92));
        gl_FragColor = vec4(finalCol, 1.0);
      }
    `,
  });
}

function createCurvedBladeGeometry(height = 0.65, width = 0.11) {
  const geo = new THREE.PlaneGeometry(width, height, 1, 3);
  geo.translate(0, height * 0.5, 0);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const t = y / height;
    const x = pos.getX(i) * (1.0 - t * 0.88);
    const z = t * t * 0.12;
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

// ============================================================================
// DYNAMIC SKY DOME (Sun, Moon, Stars, Shooting Stars) & LAYERED CLOUD SEA
// ============================================================================

function createDynamicSkySystem(scene) {
  const skyGeo = new THREE.SphereGeometry(210, 32, 24);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uSkyTop: GLOBAL_UNIFORMS.uSkyTop,
      uSkyHorizon: GLOBAL_UNIFORMS.uSkyHorizon,
      uSunDir: GLOBAL_UNIFORMS.uSunDir,
      uSunColor: GLOBAL_UNIFORMS.uSunColor,
      uNightAmount: GLOBAL_UNIFORMS.uNightAmount,
      uRainAmount: GLOBAL_UNIFORMS.uRainAmount,
      uTime: GLOBAL_UNIFORMS.uTime,
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vDir;
      uniform vec3 uSkyTop;
      uniform vec3 uSkyHorizon;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform float uNightAmount;
      uniform float uRainAmount;
      uniform float uTime;

      float starHash(vec3 p) {
        p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }

      void main() {
        vec3 d = normalize(vDir);
        // Elevated miniature diorama sky gradient: rich Ghibli blue visible right behind islands
        vec3 midSky = mix(uSkyHorizon, uSkyTop, 0.55);
        vec3 col = mix(uSkyHorizon, midSky, smoothstep(-0.32, -0.02, d.y));
        col = mix(col, uSkyTop, smoothstep(-0.04, 0.30, d.y));
        if (d.y < -0.32) {
          col = mix(uSkyHorizon, uSkyHorizon * 0.88 + uSkyTop * 0.12, clamp((-d.y - 0.32) * 2.4, 0.0, 1.0));
        }

        // Painterly Sun disc & soft atmospheric corona
        vec3 sunD = normalize(uSunDir);
        float sDot = max(dot(d, sunD), 0.0);
        float sunVis = (1.0 - uNightAmount * 0.92) * (1.0 - uRainAmount * 0.85);
        float sunDisc = smoothstep(0.9965, 0.9985, sDot);
        float sunHalo = pow(sDot, 16.0) * 0.42 + pow(sDot, 4.0) * 0.16;
        col += uSunColor * (sunDisc * 1.35 + sunHalo) * sunVis;

        // Glowing Crescent/Full Moon at dusk & night
        vec3 moonD = normalize(vec3(-0.32, 0.54, -0.78));
        float mDot = max(dot(d, moonD), 0.0);
        float moonMask = smoothstep(0.9972, 0.9984, mDot);
        // Subtle crescent shadow offset
        vec3 cresOff = normalize(moonD + vec3(0.025, 0.015, 0.0));
        float cresCut = smoothstep(0.9975, 0.9986, max(dot(d, cresOff), 0.0)) * 0.65;
        float moonHalo = pow(mDot, 24.0) * 0.36;
        float moonVis = smoothstep(0.18, 0.72, uNightAmount) * (1.0 - uRainAmount * 0.7);
        col += vec3(0.95, 0.96, 1.0) * (max(0.0, moonMask - cresCut * 0.55) * 1.45 + moonHalo) * moonVis;

        // Crisp circular twinkling Stars in upper hemisphere at dusk/night
        if (d.y > 0.02 && uNightAmount > 0.12) {
          vec3 pStar = d * 120.0;
          vec3 grid = floor(pStar);
          vec3 fPos = fract(pStar) - 0.5;
          float r = starHash(grid);
          if (r > 0.986) {
            float dist = length(fPos);
            float dotShape = smoothstep(0.32, 0.06, dist);
            float twinkle = 0.55 + 0.45 * sin(uTime * (2.5 + r * 6.0) + r * 120.0);
            float starAlpha = smoothstep(0.15, 0.85, uNightAmount) * smoothstep(0.02, 0.25, d.y) * (1.0 - uRainAmount * 0.8);
            vec3 starCol = mix(vec3(0.86, 0.93, 1.0), vec3(1.0, 0.93, 0.76), fract(r * 71.0));
            col += starCol * dotShape * twinkle * starAlpha * 1.45;
          }
        }

        // Soft painted high-altitude cloud wisps
        float wisp = sin(d.x * 7.0 + uTime * 0.04) * cos(d.z * 6.0 - uTime * 0.03);
        float wispBand = smoothstep(0.05, 0.42, d.y) * smoothstep(0.75, 0.25, d.y) * smoothstep(0.25, 0.85, wisp);
        col = mix(col, mix(uSkyHorizon, vec3(1.0, 0.97, 0.92), 0.45), wispBand * 0.14 * (1.0 - uNightAmount * 0.7));

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyMesh = new THREE.Mesh(skyGeo, skyMat);
  skyMesh.frustumCulled = false;
  scene.add(skyMesh);

  // Shooting stars pool (appear gracefully during dusk & night!)
  const shootingStars = [];
  const starTrailGeo = new THREE.PlaneGeometry(5.5, 0.18);
  for (let i = 0; i < 4; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: '#fff6d6',
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const m = new THREE.Mesh(starTrailGeo, mat);
    scene.add(m);
    shootingStars.push({
      mesh: m,
      active: false,
      timer: 2.5 + i * 3.8,
      progress: 0,
      start: new THREE.Vector3(),
      vel: new THREE.Vector3(),
    });
  }

  return {
    skyMesh,
    update(dt, camera) {
      skyMesh.position.copy(camera.position);
      const nightVis = GLOBAL_UNIFORMS.uNightAmount.value * (1.0 - GLOBAL_UNIFORMS.uRainAmount.value);
      for (const s of shootingStars) {
        if (!s.active) {
          s.timer -= dt;
          if (s.timer <= 0 && nightVis > 0.35) {
            s.active = true;
            s.progress = 0;
            const ang = Math.random() * Math.PI * 2;
            s.start.set(Math.cos(ang) * 95, 42 + Math.random() * 28, Math.sin(ang) * 95);
            s.vel.set(-Math.sin(ang) * 38, -14 - Math.random() * 8, Math.cos(ang) * 38);
            s.mesh.position.copy(s.start);
          }
        } else {
          s.progress += dt * 0.95;
          s.mesh.position.addScaledVector(s.vel, dt);
          s.mesh.lookAt(camera.position);
          const fade = Math.sin(Math.min(1, s.progress) * Math.PI) * nightVis;
          s.mesh.material.opacity = fade * 0.9;
          if (s.progress >= 1.0) {
            s.active = false;
            s.mesh.material.opacity = 0;
            s.timer = 4.5 + Math.random() * 7.5;
          }
        }
      }
    },
  };
}

/**
 * Sea of layered cumulus clouds with hand-painted cel edges drifting beneath the archipelago.
 */
function createCloudSea(scene) {
  const cloudGroup = new THREE.Group();
  const rng = createRng(606);

  const cloudMat = new THREE.ShaderMaterial({
    uniforms: {
      uSunDir: GLOBAL_UNIFORMS.uSunDir,
      uSunColor: GLOBAL_UNIFORMS.uSunColor,
      uSkyHorizon: GLOBAL_UNIFORMS.uSkyHorizon,
      uShadowColor: GLOBAL_UNIFORMS.uShadowColor,
      uFogColor: GLOBAL_UNIFORMS.uFogColor,
      uNightAmount: GLOBAL_UNIFORMS.uNightAmount,
      uRainAmount: GLOBAL_UNIFORMS.uRainAmount,
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormalW;
      varying vec3 vWorldPos;
      varying float vDist;
      void main() {
        #ifdef USE_INSTANCING
          vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
          vNormalW = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
        #else
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vNormalW = normalize(mat3(modelMatrix) * normal);
        #endif
        vWorldPos = wp.xyz;
        vec4 mv = viewMatrix * wp;
        vDist = -mv.z;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vNormalW;
      varying vec3 vWorldPos;
      varying float vDist;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform vec3 uSkyHorizon;
      uniform vec3 uShadowColor;
      uniform vec3 uFogColor;
      uniform float uNightAmount;
      uniform float uRainAmount;

      void main() {
        vec3 N = normalize(vNormalW);
        vec3 V = normalize(cameraPosition - vWorldPos);
        float ndl = dot(N, normalize(uSunDir));
        float lit = smoothstep(-0.2, 0.35, ndl * 0.65 + N.y * 0.55);

        vec3 crown = mix(vec3(1.0, 0.98, 0.94), uSunColor, 0.32);
        vec3 belly = mix(uShadowColor * 1.18, uSkyHorizon * 0.88, 0.42);
        vec3 col = mix(belly, crown, lit);

        // Soft hand-drawn painted contour rim on cumulus edges
        float rim = pow(1.0 - max(dot(N, V), 0.0), 2.4);
        col = mix(col, mix(uShadowColor, vec3(0.45, 0.52, 0.66), 0.5), smoothstep(0.58, 0.85, rim) * 0.32);

        col *= mix(1.0, 0.38, uNightAmount);
        col = mix(col, vec3(0.55, 0.63, 0.70), uRainAmount * 0.45);
        float fogT = smoothstep(55.0, 175.0, vDist);
        col = mix(col, uFogColor, clamp(fogT, 0.0, 0.92));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  // Instanced Cumulus Cloud Sea: ~128 sculpted cloud lobes rendered in ONE single draw call!
  const lobeGeo = sculptOrganicBlob(1.0, 2, 707, 0.11, [1.4, 0.68, 1.2]);
  const cloudLobes = [];
  for (let i = 0; i < 32; i++) {
    const layer = i < 18 ? 0 : 1;
    const angle = (i / (layer === 0 ? 18 : 14)) * Math.PI * 2 + rng() * 0.4;
    const radius = layer === 0 ? (18 + rng() * 58) : (48 + rng() * 52);
    const cy = layer === 0 ? (-16.5 - rng() * 9.5) : (-22.0 + rng() * 14.0);
    const cx = Math.cos(angle) * radius;
    const cz = Math.sin(angle) * radius;
    const lobeCount = 3 + Math.floor(rng() * 3);
    const baseScale = layer === 0 ? (1.1 + rng() * 1.2) : (1.7 + rng() * 1.4);
    const speed = 0.25 + rng() * 0.42;
    const bobPhase = rng() * Math.PI * 2;
    for (let l = 0; l < lobeCount; l++) {
      const r = (2.5 + rng() * 2.2) * baseScale;
      cloudLobes.push({
        x: cx + (l - lobeCount * 0.5) * 2.5 * baseScale,
        baseY: cy + (rng() - 0.25) * 1.0 * baseScale,
        z: cz + (rng() - 0.5) * 2.0 * baseScale,
        scale: r,
        rotY: rng() * Math.PI * 2,
        speed,
        bobPhase,
      });
    }
  }
  const cloudInst = new THREE.InstancedMesh(lobeGeo, cloudMat, cloudLobes.length);
  const cDummy = new THREE.Object3D();
  cloudGroup.add(cloudInst);

  // Soft distant cloud sea floor disc so looking straight down always sees painterly mist
  const seaFloorGeo = new THREE.CircleGeometry(195, 32);
  seaFloorGeo.rotateX(-Math.PI / 2);
  const seaFloorMat = new THREE.MeshBasicMaterial({ color: '#c8d6e0' });
  const seaFloor = new THREE.Mesh(seaFloorGeo, seaFloorMat);
  seaFloor.position.y = -32;
  cloudGroup.add(seaFloor);

  scene.add(cloudGroup);

  return {
    cloudGroup,
    update(dt, time) {
      seaFloorMat.color.copy(GLOBAL_UNIFORMS.uFogColor.value).lerp(GLOBAL_UNIFORMS.uSkyHorizon.value, 0.35);
      for (let i = 0; i < cloudLobes.length; i++) {
        const c = cloudLobes[i];
        c.x += c.speed * dt;
        if (c.x > 118) c.x = -118;
        cDummy.position.set(c.x, c.baseY + Math.sin(time * 0.35 + c.bobPhase) * 0.45, c.z);
        cDummy.rotation.set(0, c.rotY, 0);
        cDummy.scale.setScalar(c.scale);
        cDummy.updateMatrix();
        cloudInst.setMatrixAt(i, cDummy.matrix);
      }
      cloudInst.instanceMatrix.needsUpdate = true;
    },
  };
}

// ============================================================================
// PURE THREE.JS POST-PROCESSING PIPELINE (Bloom + Tilt-Shift DoF + Grading)
// ============================================================================

class PostProcessPipeline {
  constructor(renderer, width, height) {
    this.renderer = renderer;
    this.quality = 'high';
    this.reducedMotion = false;
    this.gradeWarmth = 0.12;
    this.focusDepth = 0.04;
    this.bypassPost = false;

    this.orthoCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const quadGeo = new THREE.PlaneGeometry(2, 2);

    // Detect real mobile GPU capabilities before allocating float/depth render targets
    const gl = renderer.getContext();
    const isWebGL2 = !!(renderer.capabilities && renderer.capabilities.isWebGL2);
    const supportsHalfFloatRT = isWebGL2
      ? !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))
      : !!gl.getExtension('EXT_color_buffer_half_float');
    const supportsDepthTex = isWebGL2 || !!gl.getExtension('WEBGL_depth_texture');

    const rtType = supportsHalfFloatRT ? THREE.HalfFloatType : THREE.UnsignedByteType;
    this.usesHalfFloat = supportsHalfFloatRT;
    this.hasDepthTex = supportsDepthTex;

    const sceneOpts = {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      type: rtType,
    };

    if (supportsDepthTex) {
      this.depthTexture = new THREE.DepthTexture(width, height);
      this.depthTexture.type = isWebGL2 ? THREE.UnsignedIntType : THREE.UnsignedShortType;
      sceneOpts.depthTexture = this.depthTexture;
    } else {
      this.depthTexture = null;
    }

    this.sceneRT = new THREE.WebGLRenderTarget(width, height, sceneOpts);

    const bw = Math.max(64, Math.floor(width * 0.25));
    const bh = Math.max(64, Math.floor(height * 0.25));
    const bloomOpts = {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      type: rtType,
      depthBuffer: false,
    };
    this.bloomBrightRT = new THREE.WebGLRenderTarget(bw, bh, bloomOpts);
    this.bloomBlurH = new THREE.WebGLRenderTarget(bw, bh, bloomOpts);
    this.bloomBlurV = new THREE.WebGLRenderTarget(bw, bh, bloomOpts);

    // 1. Bright-Pass Extraction (Selective Bloom; lower threshold if UnsignedByteType clamps to 1.0)
    this.brightMat = new THREE.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      uniforms: {
        tScene: { value: this.sceneRT.texture },
        uThreshold: { value: supportsHalfFloatRT ? 1.08 : 0.86 },
      },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
      fragmentShader: /* glsl */ `
        varying vec2 vUv;
        uniform sampler2D tScene;
        uniform float uThreshold;
        void main() {
          vec3 c = texture2D(tScene, vUv).rgb;
          float br = max(max(c.r, c.g), c.b);
          float soft = smoothstep(uThreshold - 0.12, uThreshold + 0.35, br);
          gl_FragColor = vec4(c * soft, 1.0);
        }
      `,
    });
    this.brightScene = new THREE.Scene();
    this.brightScene.add(new THREE.Mesh(quadGeo, this.brightMat));

    // 2. Separable Gaussian Blur Pass
    this.blurMat = new THREE.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      uniforms: {
        tInput: { value: null },
        uTexelSize: { value: new THREE.Vector2(1 / bw, 1 / bh) },
        uDir: { value: new THREE.Vector2(1, 0) },
      },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
      fragmentShader: /* glsl */ `
        varying vec2 vUv;
        uniform sampler2D tInput;
        uniform vec2 uTexelSize;
        uniform vec2 uDir;
        void main() {
          vec2 off = uDir * uTexelSize * 1.45;
          vec3 sum = texture2D(tInput, vUv).rgb * 0.227027;
          sum += texture2D(tInput, vUv + off * 1.0).rgb * 0.1945946;
          sum += texture2D(tInput, vUv - off * 1.0).rgb * 0.1945946;
          sum += texture2D(tInput, vUv + off * 2.0).rgb * 0.1216216;
          sum += texture2D(tInput, vUv - off * 2.0).rgb * 0.1216216;
          sum += texture2D(tInput, vUv + off * 3.0).rgb * 0.054054;
          sum += texture2D(tInput, vUv - off * 3.0).rgb * 0.054054;
          sum += texture2D(tInput, vUv + off * 4.0).rgb * 0.016216;
          sum += texture2D(tInput, vUv - off * 4.0).rgb * 0.016216;
          gl_FragColor = vec4(sum, 1.0);
        }
      `,
    });
    this.blurScene = new THREE.Scene();
    this.blurScene.add(new THREE.Mesh(quadGeo, this.blurMat));

    // 3. Final Composite (Tilt-Shift DoF + Selective Bloom + Color Grading + Paper Grain + Vignette)
    this.compositeMat = new THREE.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      uniforms: {
        tScene: { value: this.sceneRT.texture },
        tBloom: { value: this.bloomBlurV.texture },
        tDepth: { value: this.depthTexture || TEXTURES.paperGrain },
        uHasDepth: { value: supportsDepthTex ? 1.0 : 0.0 },
        tPaper: { value: TEXTURES.paperGrain },
        uTexelSize: { value: new THREE.Vector2(1 / width, 1 / height) },
        uBloomStrength: { value: 0.58 },
        uDofStrength: { value: 1.0 },
        uGradeWarmth: { value: 0.12 },
        uNightAmount: GLOBAL_UNIFORMS.uNightAmount,
      },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
      fragmentShader: /* glsl */ `
        varying vec2 vUv;
        uniform sampler2D tScene;
        uniform sampler2D tBloom;
        uniform sampler2D tDepth;
        uniform float uHasDepth;
        uniform sampler2D tPaper;
        uniform vec2 uTexelSize;
        uniform float uBloomStrength;
        uniform float uDofStrength;
        uniform float uGradeWarmth;
        uniform float uNightAmount;

        vec3 filmicTone(vec3 x) {
          // Warm gentle Ghibli S-curve tone mapping
          vec3 a = x * (2.51 * x + 0.03);
          vec3 b = x * (2.43 * x + 0.59) + 0.14;
          return clamp(a / b, 0.0, 1.0);
        }

        void main() {
          vec3 sharp = texture2D(tScene, vUv).rgb;
          vec3 col = sharp;

          // Miniature Tilt-Shift + Depth-assisted soft bokeh
          if (uDofStrength > 0.05) {
            float tiltBand = smoothstep(0.24, 0.52, abs(vUv.y - 0.5));
            float farBlur = 0.0;
            if (uHasDepth > 0.5) {
              float dRaw = texture2D(tDepth, vUv).r;
              farBlur = smoothstep(0.968, 0.996, dRaw) * 0.55;
            }
            float coc = clamp((tiltBand * 0.85 + farBlur) * uDofStrength, 0.0, 1.0);
            if (coc > 0.02) {
              float rad = coc * 2.8;
              vec2 t = uTexelSize * rad;
              vec3 blurCol = sharp * 0.24;
              blurCol += texture2D(tScene, vUv + vec2( t.x,  0.0)).rgb * 0.12;
              blurCol += texture2D(tScene, vUv + vec2(-t.x,  0.0)).rgb * 0.12;
              blurCol += texture2D(tScene, vUv + vec2( 0.0,  t.y)).rgb * 0.12;
              blurCol += texture2D(tScene, vUv + vec2( 0.0, -t.y)).rgb * 0.12;
              blurCol += texture2D(tScene, vUv + vec2( t.x,  t.y) * 0.72).rgb * 0.07;
              blurCol += texture2D(tScene, vUv + vec2(-t.x,  t.y) * 0.72).rgb * 0.07;
              blurCol += texture2D(tScene, vUv + vec2( t.x, -t.y) * 0.72).rgb * 0.07;
              blurCol += texture2D(tScene, vUv + vec2(-t.x, -t.y) * 0.72).rgb * 0.07;
              col = mix(sharp, blurCol, coc * 0.82);
            }
          }

          // Selective Bloom
          vec3 bloom = texture2D(tBloom, vUv).rgb;
          col += bloom * (uBloomStrength + uNightAmount * 0.25);

          // Filmic tone mapping + warm storybook color grading
          col = filmicTone(col * 1.08);
          // Warm peach-cream lift in highlights, velvety indigo depth in shadows
          float lum = dot(col, vec3(0.299, 0.587, 0.114));
          vec3 warmLift = mix(vec3(0.96, 0.98, 1.04), vec3(1.05, 1.01, 0.94), smoothstep(0.15, 0.85, lum));
          col *= mix(vec3(1.0), warmLift, 0.45 + uGradeWarmth);

          // Subtle cold-press watercolor paper grain overlay
          float paper = texture2D(tPaper, vUv * vec2(4.2, 2.8)).r;
          col *= (0.965 + paper * 0.06);

          // Soft storybook vignette
          vec2 vc = vUv - 0.5;
          float vig = smoothstep(0.86, 0.24, length(vc * vec2(1.12, 1.05)));
          col *= mix(0.76, 1.0, vig);

          // sRGB output encoding
          col = pow(max(col, 0.0), vec3(1.0 / 2.2));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    this.compositeScene = new THREE.Scene();
    this.compositeScene.add(new THREE.Mesh(quadGeo, this.compositeMat));

    // Verify offscreen FBO completeness once; fall back to direct rendering if a mobile WebView rejects it
    try {
      renderer.setRenderTarget(this.sceneRT);
      const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
      renderer.setRenderTarget(null);
      if (status !== gl.FRAMEBUFFER_COMPLETE) {
        this.bypassPost = true;
      }
    } catch {
      this.bypassPost = true;
    }
  }

  resize(width, height) {
    const w = Math.max(1, Math.floor(width));
    const h = Math.max(1, Math.floor(height));
    this.sceneRT.setSize(w, h);
    const bw = Math.max(64, Math.floor(w * 0.25));
    const bh = Math.max(64, Math.floor(h * 0.25));
    this.bloomBrightRT.setSize(bw, bh);
    this.bloomBlurH.setSize(bw, bh);
    this.bloomBlurV.setSize(bw, bh);
    this.blurMat.uniforms.uTexelSize.value.set(1 / bw, 1 / bh);
    this.compositeMat.uniforms.uTexelSize.value.set(1 / w, 1 / h);
  }

  setQuality(tier) {
    this.quality = tier;
    this.compositeMat.uniforms.uDofStrength.value = tier === 'high' ? 0.95 : (tier === 'medium' ? 0.48 : 0.0);
    this.compositeMat.uniforms.uBloomStrength.value = tier === 'low' ? 0.35 : 0.58;
  }

  render(scene, camera) {
    const r = this.renderer;
    if (this.bypassPost) {
      r.setRenderTarget(null);
      r.clear();
      r.render(scene, camera);
      this.lastSceneCalls = r.info.render.calls;
      this.lastSceneTriangles = r.info.render.triangles;
      return;
    }

    this.compositeMat.uniforms.uGradeWarmth.value = this.gradeWarmth;

    // 1. Main scene -> sceneRT
    r.setRenderTarget(this.sceneRT);
    r.clear();
    r.render(scene, camera);
    this.lastSceneCalls = r.info.render.calls;
    this.lastSceneTriangles = r.info.render.triangles;

    // 2. Selective Bloom extract + separable Gaussian blur
    r.setRenderTarget(this.bloomBrightRT);
    r.render(this.brightScene, this.orthoCam);

    this.blurMat.uniforms.tInput.value = this.bloomBrightRT.texture;
    this.blurMat.uniforms.uDir.value.set(1, 0);
    r.setRenderTarget(this.bloomBlurH);
    r.render(this.blurScene, this.orthoCam);

    this.blurMat.uniforms.tInput.value = this.bloomBlurH.texture;
    this.blurMat.uniforms.uDir.value.set(0, 1);
    r.setRenderTarget(this.bloomBlurV);
    r.render(this.blurScene, this.orthoCam);

    // 3. Final composite to screen
    r.setRenderTarget(null);
    r.render(this.compositeScene, this.orthoCam);
  }
}

// Automatic Quality Scaling Manager
class QualityManager {
  constructor(renderer, post, isMobile) {
    this.renderer = renderer;
    this.post = post;
    this.isMobile = isMobile;
    this.tier = isMobile ? 'medium' : 'high';
    this.samples = [];
    this.cooldown = 3.0;
    this.currentFps = 60;
    this.applyTier(this.tier);
  }

  applyTier(tier) {
    this.tier = tier;
    const baseDpr = Math.min(window.devicePixelRatio || 1, 2);
    const scale = tier === 'high'
      ? Math.min(baseDpr, 1.75)
      : (tier === 'medium' ? Math.min(baseDpr, this.isMobile ? 1.2 : 1.25) : 0.9);
    this.renderer.setPixelRatio(scale);
    const container = document.getElementById('canvas-container');
    const vw = (container && container.clientWidth) || window.innerWidth;
    const vh = (container && container.clientHeight) || window.innerHeight;
    this.post.resize(vw * scale, vh * scale);
    this.post.setQuality(tier);
    // LOD optimization on 'low' tier: hide secondary ink outline passes to slash draw calls nearly in half
    if (typeof APP !== 'undefined' && APP.scene) {
      APP.scene.traverse((obj) => {
        if (obj.name === '__inkOutline') obj.visible = tier !== 'low';
      });
    }
  }

  tick(dt) {
    if (dt <= 0 || dt > 0.5) return;
    const fps = 1.0 / dt;
    this.samples.push(fps);
    if (this.samples.length > 45) this.samples.shift();
    if (this.samples.length >= 20) {
      let sum = 0;
      for (let i = 0; i < this.samples.length; i++) sum += this.samples[i];
      this.currentFps = sum / this.samples.length;
    }
    this.cooldown -= dt;
    if (this.cooldown <= 0 && this.samples.length >= 35) {
      if (this.currentFps < 26 && this.tier === 'high') {
        this.applyTier('medium');
        this.cooldown = 5.0;
      } else if (this.currentFps < 22 && this.tier === 'medium') {
        this.applyTier('low');
        this.cooldown = 6.0;
      }
    }
  }
}
