// ============================================================================
// PROCEDURAL WEB AUDIO ENGINE (Original Layered Ghibli Theme + Ambience + SFX)
// Zero external audio files — 100% Web Audio API synthesis!
// ============================================================================

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.musicBus = null;
    this.ambienceBus = null;
    this.sfxBus = null;
    this.reverbNode = null;
    this.muted = false;
    this.started = false;

    this.activeLayers = 1; // 1 = Music box only; gains +1 layer per restored island (up to 6!)
    this.quietWishMode = false;
    this.stepIndex = 0;
    this.schedulerId = null;
    this.cricketTimer = 0;

    // Ambience gain handles for smooth crossfading
    this.ambGains = { wind: null, water: null, rain: null };
    this.ambTargets = { wind: 0.14, water: 0.0, rain: 0.0, crickets: 0.0 };

    // Original warm F-major / D-minor lyrical 3/4 waltz-lullaby progression (8 bars = 24 beats)
    // Frequencies in Hz
    this.chords = [
      { root: 174.61, notes: [349.23, 440.00, 523.25, 659.25] }, // Fmaj7
      { root: 164.81, notes: [329.63, 392.00, 523.25, 659.25] }, // C/E
      { root: 146.83, notes: [293.66, 349.23, 440.00, 659.25] }, // Dm9
      { root: 116.54, notes: [233.08, 349.23, 440.00, 587.33] }, // Bbmaj7
      { root: 196.00, notes: [392.00, 466.16, 587.33, 698.46] }, // Gm7
      { root: 130.81, notes: [261.63, 349.23, 392.00, 587.33] }, // C9sus4
      { root: 174.61, notes: [349.23, 440.00, 523.25, 698.46] }, // Fmaj7
      { root: 130.81, notes: [261.63, 329.63, 392.00, 523.25] }, // C
    ];
    // Original flute lead melody over the 24 beats (0 = rest)
    this.fluteMelody = [
      659.25, 0, 698.46,  783.99, 0, 659.25,  587.33, 659.25, 523.25,  440.00, 0, 523.25,
      587.33, 0, 698.46,  659.25, 587.33, 523.25,  587.33, 0, 659.25,  523.25, 0, 0,
    ];
  }

  unlock() {
    if (this.started) {
      if (this.ctx && this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      this.ctx = new AC();
      if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
      this.started = true;

      // Master bus + gentle compressor
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.ratio.value = 4;
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0.0001 : 0.72;
      comp.connect(this.master);
      this.master.connect(this.ctx.destination);

      // Algorithmic warm stereo shimmer reverb (synthetic impulse response!)
      this.reverbNode = this._createReverb(2.1, 2.6);
      const revGain = this.ctx.createGain();
      revGain.gain.value = 0.34;
      this.reverbNode.connect(revGain);
      revGain.connect(comp);

      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = 0.56;
      this.musicBus.connect(comp);
      this.musicBus.connect(this.reverbNode);

      this.ambienceBus = this.ctx.createGain();
      this.ambienceBus.gain.value = 0.42;
      this.ambienceBus.connect(comp);

      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.value = 0.72;
      this.sfxBus.connect(comp);
      this.sfxBus.connect(this.reverbNode);

      this._initAmbienceLoops();
      this._startMusicSequencer();
    } catch {
      this.started = false;
    }
  }

  suspendForBackground() {
    if (this.ctx && this.ctx.state === 'running') {
      this.ctx.suspend().catch(() => {});
    }
  }

  resumeFromBackground() {
    if (this.started && !this.muted && this.ctx && this.ctx.state !== 'running') {
      this.ctx.resume().catch(() => {});
    }
  }

  _createReverb(duration, decay) {
    const rate = this.ctx.sampleRate;
    const len = Math.floor(rate * duration);
    const buf = this.ctx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
      }
    }
    const conv = this.ctx.createConvolver();
    conv.buffer = buf;
    return conv;
  }

  _createPinkNoiseBuffer(seconds = 4) {
    const rate = this.ctx.sampleRate;
    const len = rate * seconds;
    const buf = this.ctx.createBuffer(1, len, rate);
    const out = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.05;
      b6 = white * 0.115926;
    }
    return buf;
  }

  _initAmbienceLoops() {
    const noiseBuf = this._createPinkNoiseBuffer(4);

    // 1. Soft mountain breeze (wind)
    const windSrc = this.ctx.createBufferSource();
    windSrc.buffer = noiseBuf;
    windSrc.loop = true;
    const windFilter = this.ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.value = 420;
    windFilter.Q.value = 1.6;
    const windGain = this.ctx.createGain();
    windGain.gain.value = 0.12;
    windSrc.connect(windFilter).connect(windGain).connect(this.ambienceBus);
    windSrc.start();
    this.ambGains.wind = windGain;

    // 2. Gentle babbling pond & waterfall (water)
    const watSrc = this.ctx.createBufferSource();
    watSrc.buffer = noiseBuf;
    watSrc.loop = true;
    const watFilter = this.ctx.createBiquadFilter();
    watFilter.type = 'bandpass';
    watFilter.frequency.value = 1050;
    watFilter.Q.value = 0.8;
    const watGain = this.ctx.createGain();
    watGain.gain.value = 0.0001;
    watSrc.connect(watFilter).connect(watGain).connect(this.ambienceBus);
    watSrc.start();
    this.ambGains.water = watGain;

    // 3. Cozy soft pattering rain
    const rainSrc = this.ctx.createBufferSource();
    rainSrc.buffer = noiseBuf;
    rainSrc.loop = true;
    const rainFilter = this.ctx.createBiquadFilter();
    rainFilter.type = 'highpass';
    rainFilter.frequency.value = 1450;
    const rainGain = this.ctx.createGain();
    rainGain.gain.value = 0.0001;
    rainSrc.connect(rainFilter).connect(rainGain).connect(this.ambienceBus);
    rainSrc.start();
    this.ambGains.rain = rainGain;
  }

  _startMusicSequencer() {
    // 3/4 gentle waltz beat (~650ms per beat)
    const beatMs = 640;
    this.schedulerId = setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running' || this.muted) return;
      const now = this.ctx.currentTime + 0.04;
      this._scheduleBeat(now, this.stepIndex);
      this.stepIndex = (this.stepIndex + 1) % 24;
      this._crossfadeAmbience(now);
      // Night crickets pulse occasionally
      if (this.ambTargets.crickets > 0.08 && Math.random() < 0.45) {
        this._playCricketChirp(now + Math.random() * 0.25, this.ambTargets.crickets);
      }
    }, beatMs);
  }

  _crossfadeAmbience(now) {
    if (this.ambGains.wind) this.ambGains.wind.gain.setTargetAtTime(this.ambTargets.wind, now, 0.8);
    if (this.ambGains.water) this.ambGains.water.gain.setTargetAtTime(this.ambTargets.water, now, 0.8);
    if (this.ambGains.rain) this.ambGains.rain.gain.setTargetAtTime(this.ambTargets.rain, now, 0.8);
  }

  _scheduleBeat(now, step) {
    const bar = Math.floor(step / 3);
    const beatInBar = step % 3;
    const chord = this.chords[bar];
    const layers = this.quietWishMode ? 1 : this.activeLayers;

    // Layer 0: Delicate Music Box arpeggio (always present!)
    const mbFreq = chord.notes[(beatInBar + bar) % chord.notes.length] * 2.0;
    this._playMusicBoxTone(now, mbFreq, this.quietWishMode ? 0.14 : 0.12);

    // Layer 1 (Home Meadow awake): Warm Felt Piano chords & root bass
    if (layers >= 2) {
      if (beatInBar === 0) {
        this._playPianoNote(now, chord.root, 0.15, 1.8);
      } else {
        this._playPianoNote(now, chord.notes[0], 0.07, 1.1);
        this._playPianoNote(now, chord.notes[1], 0.06, 1.1);
      }
    }

    // Layer 2 (Great Tree awake): Airy Harp / Kalimba off-beat flourish
    if (layers >= 3 && beatInBar === 2) {
      const harpFreq = chord.notes[2] * 2.0;
      this._playMusicBoxTone(now + 0.16, harpFreq, 0.075);
      this._playMusicBoxTone(now + 0.32, chord.notes[3] * 2.0, 0.065);
    }

    // Layer 3 (Water Garden awake): Gentle sparkling marimba counter-note
    if (layers >= 4 && beatInBar === 1) {
      this._playMarimba(now + 0.02, chord.notes[2], 0.09);
    }

    // Layer 4 (Windmill Hill awake): Warm Legato Strings pad on bar downbeat
    if (layers >= 5 && beatInBar === 0) {
      this._playStringsPad(now, chord.notes[0], 0.055, 2.05);
      this._playStringsPad(now, chord.notes[2], 0.048, 2.05);
    }

    // Layer 5 (Sky Station awake): Expressive Ocarina / Wooden Flute lead melody!
    if (layers >= 6) {
      const f = this.fluteMelody[step];
      if (f > 0) this._playFluteNote(now, f, 0.08, 0.92);
    }
  }

  _playMusicBoxTone(t, freq, gainAmt) {
    const osc = this.ctx.createOscillator();
    const over = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    over.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t);
    over.frequency.setValueAtTime(freq * 3.0, t);
    const overG = this.ctx.createGain();
    overG.gain.value = 0.09;

    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gainAmt, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.45);

    osc.connect(g);
    over.connect(overG).connect(g);
    g.connect(this.musicBus);
    osc.start(t); over.start(t);
    osc.stop(t + 1.5); over.stop(t + 1.5);
  }

  _playPianoNote(t, freq, gainAmt, dur) {
    const osc = this.ctx.createOscillator();
    const filt = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t);
    filt.type = 'lowpass';
    filt.frequency.setValueAtTime(950, t);
    filt.frequency.exponentialRampToValueAtTime(340, t + dur);

    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gainAmt, t + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    osc.connect(filt).connect(g).connect(this.musicBus);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  _playMarimba(t, freq, gainAmt) {
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gainAmt, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
    osc.connect(g).connect(this.musicBus);
    osc.start(t);
    osc.stop(t + 0.45);
  }

  _playStringsPad(t, freq, gainAmt, dur) {
    [-3, 3].forEach((cents) => {
      const osc = this.ctx.createOscillator();
      const filt = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);
      osc.detune.value = cents;
      filt.type = 'lowpass';
      filt.frequency.value = 820;

      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(gainAmt, t + 0.45);
      g.gain.setValueAtTime(gainAmt * 0.9, t + dur - 0.5);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      osc.connect(filt).connect(g).connect(this.musicBus);
      osc.start(t);
      osc.stop(t + dur + 0.05);
    });
  }

  _playFluteNote(t, freq, gainAmt, dur) {
    const osc = this.ctx.createOscillator();
    const lfo = this.ctx.createOscillator();
    const lfoG = this.ctx.createGain();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);
    lfo.frequency.value = 5.2;
    lfoG.gain.value = 3.2;
    lfo.connect(lfoG).connect(osc.frequency);

    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gainAmt, t + 0.14);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    osc.connect(g).connect(this.musicBus);
    osc.start(t); lfo.start(t);
    osc.stop(t + dur + 0.05); lfo.stop(t + dur + 0.05);
  }

  _playCricketChirp(t, level) {
    for (let k = 0; k < 2; k++) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(4250 + k * 90, t + k * 0.07);
      g.gain.setValueAtTime(0.0001, t + k * 0.07);
      g.gain.linearRampToValueAtTime(0.018 * level, t + k * 0.07 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + k * 0.07 + 0.055);
      osc.connect(g).connect(this.ambienceBus);
      osc.start(t + k * 0.07);
      osc.stop(t + k * 0.07 + 0.06);
    }
  }

  onChapterChange(ch, islandAwakeArr) {
    const awakeCount = islandAwakeArr.slice(0, 5).filter(Boolean).length;
    this.activeLayers = Math.min(6, 1 + awakeCount);
    this.quietWishMode = ch === 7;
    this.ambTargets.wind = ch === 4 ? 0.28 : 0.13;
    this.ambTargets.water = ch === 3 ? 0.24 : 0.03;
    this.ambTargets.crickets = ch >= 5 && ch <= 9 ? 0.65 : 0.0;
    this.ambTargets.rain = 0.0;
  }

  setWeatherAmbience(weather) {
    this.ambTargets.rain = weather === 'rain' ? 0.34 : 0.0;
    this.ambTargets.crickets = (weather === 'night' || weather === 'dusk') ? 0.65 : 0.0;
    this.ambTargets.wind = weather === 'rain' ? 0.22 : 0.14;
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0.0001 : 0.72, this.ctx.currentTime, 0.08);
    }
    return this.muted;
  }

  // ---- EXPRESSIVE FOLEY & SFX ----
  playWaxSealCrack() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    // Crisp paper crack burst + golden arpeggio
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this._playMusicBoxTone(now + i * 0.07, f, 0.16));
  }

  playPaperBirdFly() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(680, now + 0.55);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.11, now + 0.12);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
    osc.connect(g).connect(this.sfxBus);
    osc.start(now); osc.stop(now + 0.7);
  }

  playChime(step = 0) {
    if (!this.ctx || this.muted) return;
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];
    const f = scale[step % scale.length];
    this._playMusicBoxTone(this.ctx.currentTime, f, 0.22);
  }

  playLilyNote(padIdx) {
    if (!this.ctx || this.muted) return;
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0];
    const now = this.ctx.currentTime;
    this._playMarimba(now, scale[padIdx % scale.length], 0.26);
    this._playMusicBoxTone(now + 0.02, scale[padIdx % scale.length] * 2.0, 0.1);
  }

  playSoftWobble() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(195, now + 0.14);
    g.gain.setValueAtTime(0.12, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    osc.connect(g).connect(this.sfxBus);
    osc.start(now); osc.stop(now + 0.18);
  }

  playWindGust() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this._createPinkNoiseBuffer(1.2);
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.setValueAtTime(320, now);
    f.frequency.exponentialRampToValueAtTime(1180, now + 0.45);
    f.frequency.exponentialRampToValueAtTime(420, now + 1.0);
    f.Q.value = 2.0;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.28, now + 0.25);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.05);
    src.connect(f).connect(g).connect(this.sfxBus);
    src.start(now); src.stop(now + 1.1);
  }

  playTrainWhistle() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25].forEach((freq) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.13, now + 0.08);
      g.gain.setValueAtTime(0.12, now + 0.65);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);
      osc.connect(g).connect(this.sfxBus);
      osc.start(now); osc.stop(now + 1.2);
    });
  }

  playRegionRestored() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const arp = [349.23, 440.0, 523.25, 659.25, 783.99, 1046.5, 1318.51];
    arp.forEach((f, idx) => this._playMusicBoxTone(now + idx * 0.085, f, 0.18));
  }

  playCandleLight(idx) {
    if (!this.ctx || this.muted) return;
    this.playChime(idx);
  }

  playBreathBlow() {
    this.playWindGust();
  }

  playFireworkPop() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    // Soft low pop + shimmering sparkle chimes
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.24);
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    osc.connect(g).connect(this.sfxBus);
    osc.start(now); osc.stop(now + 0.3);
    [1046.5, 1318.51, 1567.98].forEach((f, i) => this._playMusicBoxTone(now + 0.05 + i * 0.05, f, 0.09));
  }

  playSecretFound() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    [587.33, 783.99, 987.77, 1174.66].forEach((f, i) => this._playMusicBoxTone(now + i * 0.075, f, 0.2));
  }
}
