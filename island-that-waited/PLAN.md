# The Island That Waited for You — Implementation Plan & Living Checklist

> **Project**: Interactive 3D Animated Short Film Birthday Gift ("Pulau yang Menunggumu")  
> **Deliverable**: Single self-contained HTML file at `/home/mrsetiawan/island-that-waited/index.html` (~376 KB, Three.js r170 via jsDelivr CDN, all 3D geometry, shaders, watercolor textures, polaroid illustrations, and Web Audio music/SFX generated in code).

---

## Key Architectural & Creative Decisions

1. **Single Self-Contained HTML Output**: Modular sections (`src/00-config.js`..`src/09-ui-camera-main.js`, `src/head.html`, `src/styles.css`, `src/body.html`) are compiled cleanly by `build.py` into `/home/mrsetiawan/island-that-waited/index.html` with `const CONFIG = { ... }` at the very top of `<script type="module">`. Zero local asset dependencies; only Three.js r170 from jsDelivr CDN and optional Google Fonts (`Caveat`, `Cormorant Garamond`, `Nunito`) with serif/cursive fallbacks.
2. **Pure-Core Post-Processing Pipeline**: Implemented selective bloom (bright threshold `1.08` + quarter-res separable 9-tap Gaussian blur), tilt-shift + depth-assisted miniature DoF (`DepthTexture` on `WebGLRenderTarget`), warm Ghibli filmic color grading, cold-press watercolor paper grain, and soft vignette using core Three.js `WebGLRenderTarget` — zero fragile addon imports.
3. **Painted Color Wave Cel Shader**: Shared global uniforms (`uRestoreOrigins[6]`, `uRestoreRadii[6]`, `uRestoreWaveActive[6]`, `uSunDir`, `uSkyTop`, `uSkyHorizon`, `uShadowColor`, `uRimColor`, `uNightAmount`, `uRainAmount`) drive a noise-warped painted watercolor restoration wave across every island, building, water surface, and instanced grass meadow.
4. **Variable-Width Hand-Inked Outlines**: Distance-compensated warm sepia/indigo `BackSide` outlines on hero architecture, characters, and props (automatically hidden on `'low'` quality tier as a draw-call LOD optimization).
5. **Sample Editable CONFIG**: Populated with clearly editable Indonesian sample content (`Alya Ramadhani` / `ALYA`, age `23`, birth date `29 November 2003`, from `Raka`, five memories with `photo: null` triggering procedural watercolor polaroid artwork, favorites: `#f2a65a` Kuning Senja / Bunga Matahari / Kucing Oren / Kue Stroberi).
6. **GPU Instancing & Object Pooling**: Meadow grass (1,450+ blades), Windmill Hill tall grass waves (1,650 blades), Great Tree & Sky Station grass, wildflowers, elevated sky railway sleepers (150), cumulus cloud lobes (~128), dandelions (36), rising sky lanterns (34), fireflies (340), rain streaks (360), chimney/train smoke puffs, falling blossoms, and fireworks are instanced or pooled.

---

## Phase Checklist (All Complete)

### Phase 1: Rendering Style and Central Island — DONE
- [x] `build.py`, storybook HTML/CSS shell, origami loading screen, and WebGL-unavailable fallback.
- [x] Editable `CONFIG` block at top of `<script type="module">`.
- [x] Procedural watercolor/paper/wood/shingle/stucco/foliage/petal textures.
- [x] Custom Ghibli Cel + Painted Color Wave shaders & variable-width ink outlines.
- [x] Pure-core Post-Processing pipeline + dynamic sky dome (sun, moon, circular stars, shooting stars) & layered cumulus cloud sea.
- [x] Sculpted Home Meadow: floating rock base, hanging roots, crooked cottage with real cut-out paned windows revealing a visible 3D lit interior (hanging lamp, table, teapot, books), chimney smoke, swaying clothesline, vegetable garden (cabbages, carrots, tomatoes, pumpkin, watering can, crooked fence), instanced swaying grass & wildflowers, 3 interactive cottage lamps.
- [x] Verified in Chromium (asleep, mid-wave, awake, dusk cottage close-up); fixed vertex-color flag, faceted sphere normals, cliff-rim outline spikes, real window cutouts, and sky horizon gradient. Zero console errors.

### Phase 2: All Islands and Characters — DONE
- [x] Great Tree: gnarled trunk & buttress roots, spiral wooden staircase, unobstructed treehouse, swaying rope swing, hanging lanterns, blossom shrine, falling blossom pool.
- [x] Water Garden: animated turquoise pond shader with tap ripples & rain micro-rings, 5 musical lotus lily pads, arched mossy stone bridge, turning wooden waterwheel, twin waterfalls into clouds.
- [x] Windmill Hill: tapered stone/timber windmill with 4 rotating cloth sails, 1,650 GPU-instanced tall grass waves, dandelions + drifting seeds, launchable diamond kite with fluttering ribbon tail & wind ribbons.
- [x] Sky Station: raised timber/stone platform, awning canopy, painted clock, waiting bench, semaphore, elevated looping sky viaduct (150 instanced sleepers), miniature steam locomotive + glowing passenger coach + celebration banner.
- [x] Starlight Peak: hidden observatory & celestial mosaic amphitheater, brass telescope, rotating astrolabe rings, festoon string lights, feast table & detailed 3-tier birthday cake with `[AGE]` emblem topper and 7 flickering candles.
- [x] 5 progressive catenary rope/starlight bridges + giant gentle original Sky Leviathan swimming through distant clouds.
- [x] Original cast with squash-and-stretch, anticipation, blinking, and 3D eye tracking: Posi the Postman, 5 distinct Forest Spirits (sleeping, peeking, juggling acorns, cursor-following, lantern), Momo the cat-guardian (with wake-up stretch), flocking sky birds, butterflies, articulated leaping koi fish, and 340 pooled fireflies.
- [x] Verified in Chromium across all 6 islands & cast; added `USE_INSTANCING` support to cel shader, cleared treehouse canopy overlap, aligned tracks, and fixed cake topper orientation. Zero console errors.

### Phase 3: Story, Mini-Games, and Interactions — DONE
- [x] Story State Machine (Chapters 0–10) + `localStorage` persistence (strictly excluding private wish).
- [x] Cinematic spline camera transitions, gentle handheld drift, bounded orbit/pinch/scroll zoom.
- [x] Prologue: 3D wax-sealed parchment envelope -> break seal -> animated origami paper bird fold -> camera flight through clouds into archipelago.
- [x] Chapters 1–5 interactive mini-games with zero fail states and automatic 6.5s inactivity hints: lamp order with spirit demo, catch 6 falling blossoms, 5-note lily pad melody, upward wind swipe (plus accessible button) to fly kite, collect `[NICKNAME]` letter lanterns to launch train.
- [x] Procedural watercolor Polaroid illustrator + Memory Album rewards + bounded per-island painted color waves + progressive bridge unfurling.
- [x] End-to-end Playwright playthrough verified Chapters 0 -> 6 with all 5 memories unlocked; fixed waterfall `Math.pow` NaN edge case, envelope UV mapping, prologue camera handoff, and synced Polaroid reward timer to animation loop. Zero console errors.

### Phase 4: Finale, Sound, and UI — DONE
- [x] Chapter 6 Feast: all characters gathered around tiered birthday cake decorating while 7 candles ignite sequentially.
- [x] Chapter 7 Wish: quiet solo music box, private wish input (cleared on submit, verified never stored in `localStorage`), tactile hold-to-blow-candles button (plus Spacebar) bending flames into smoke wisps.
- [x] Chapter 8 Celebration: wish rises as golden star, 34 rising sky lanterns, flower-shaped fireworks matching `CONFIG.favorites.flowerType`, 340 fireflies spelling `CONFIG.name`, Sky Train circling with birthday banner.
- [x] Chapter 9 The Gift: Posi delivers ribboned 3D gift box -> opens into Indonesian Personal Letter, 5-Polaroid Memory Album, and Closing Wish.
- [x] Chapter 10 Free Mode: explore all islands, switch Day / Dusk / Night / Rain (3D falling rain streaks + pond ripples + rain audio), Ride the Sky Train camera, revisit chapters via Progress Map, and discover 10 Hidden Secrets tied to `CONFIG.favorites`.
- [x] 100% Web Audio API procedural engine: original 6-layer music box / felt piano / harp / marimba / strings / flute theme (gaining 1 layer per restored island), crossfaded ambience (wind, water, crickets, rain), full foley/SFX, and Mute button.
- [x] Verified end-to-end via Playwright (`audio_ok=True`, `wish_leaked=False`, zero console/page errors).

### Phase 5: Polish, Performance, and Final QA — DONE
- [x] Automatic Quality Scaling (`high` / `medium` / `low`) + low-tier outline LOD + GPU instancing for clouds, sky lanterns, and dandelions.
- [x] Polish fixes verified visually: crisp circular twinkling stars, high-contrast `23` cake topper, denser 340-firefly name spelling, unobstructed gift delivery camera, auto-dismissing Free Mode speech bubble, crisp billboarded letter lantern faces.
- [x] Verified Desktop (`1280x800`), Mobile Portrait (`390x844`, min touch target `44.0px`), Mobile Landscape (`844x390`), window resize, Reduced Motion toggle, `localStorage` reload resume (`chapter 10`), Replay from Start (`chapter 0`), and WebGL-unavailable fallback UI.
- [x] Zero console errors and zero page errors across all verification suites.

---

## Simplifications, Trade-offs & Honest Testing Notes

1. **Procedural 3D Models & Polaroids**: All buildings, characters, hidden secrets (styled luminous themed charms), and default memory polaroid illustrations are generated procedurally in code so the gift works as a single self-contained HTML file with no external media required. Recipients/senders can optionally drop real photos (URLs or base64 data URIs) into `CONFIG.memories[i].photo`.
2. **Origami Folding Transition**: The envelope lifts its top flap, breaks the wax seal, and folds smoothly inward into a separate articulated flapping origami bird mesh rather than a single continuous crease-rigged mesh — visually seamless at short-film pace while staying reliable and crisp.
3. **Offline Verification & Hardware FPS**: All automated browser runs were verified in headless Chromium using software WebGL (**SwiftShader**, where full-archipelago overview measured ~15–22 fps at ~1,160 draw calls / ~290k triangles and auto-scaled quality tiers cleanly). Real hardware-accelerated 60 fps desktop GPUs and physical mid-range mobile devices (≥30 fps) were **not directly tested** in this headless sandbox environment, though GPU instancing, object pooling, and automatic `high -> medium -> low` quality scaling are implemented and verified to activate cleanly.
4. **CDN Dependency**: `index.html` imports Three.js r170 from `https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js` and optional Google Fonts; in headless sandbox testing, the exact downloaded Three.js r170 file was served locally by Playwright route interception, and font fallback rendering was verified when Google Fonts are unreachable.
