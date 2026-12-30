/* Suara panggung. Rekaman orkestra dan penonton ada di bunyi.js, efek kecil dibuat langsung oleh browser. Musik panggung ada di musik.js. Tidak ada narator. */
const Suara = (() => {
  let c, kering, gema, derau, induk, ukur, spek, lambat = 0; const set = { nyala: true, penonton: true, tegang: true, musik: true }, B = {}, putaran = {}, loop = {};
  const siap = () => {
    if (c) { if (c.state !== 'running' && !document.hidden) c.resume().catch(() => {}); return true; }
    try {
      c = new (window.AudioContext || window.webkitAudioContext)(); const k = c.createDynamicsCompressor(); k.threshold.value = -14; k.ratio.value = 4; k.release.value = .18; induk = c.createGain(); induk.connect(k); ukur = c.createAnalyser(); ukur.fftSize = 256; ukur.smoothingTimeConstant = .6; spek = new Uint8Array(ukur.frequencyBinCount); k.connect(ukur); k.connect(c.destination); muat();
      kering = c.createGain(); kering.connect(k); gema = c.createConvolver(); const g = c.createGain(); g.gain.value = .5; gema.connect(g).connect(k); kering.connect(gema);
      const n = c.sampleRate * 1.8, b = c.createBuffer(2, n, c.sampleRate); for (let s = 0; s < 2; s++) { const d = b.getChannelData(s); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.2; } gema.buffer = b;
      derau = c.createBuffer(1, c.sampleRate * 3, c.sampleRate); const d = derau.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return true;
    } catch { return false; }
  };
  /* rekaman dibuka sejak halaman tampil, tanpa menunggu klik, supaya musik pembuka langsung terdengar */
  let janji;
  function muat() {
    return janji ||= (() => {
      let o; try { o = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(2, 1, 44100); } catch { o = c; } if (!o) return Promise.resolve();
      const buka = (n, d) => new Promise(ok => { try { const b = atob(d), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); const p = o.decodeAudioData(u.buffer, x => { B[n] = x; ok(); }, () => ok()); p?.catch?.(() => ok()); } catch { ok(); } });
      const s = window.BUNYI || {}, dulu = ['tema', 'alunan', 'tepuk3', 'babak'], urut = [...dulu.filter(n => s[n]), ...Object.keys(s).filter(n => !dulu.includes(n))]; return Promise.all(urut.map(n => buka(n, s[n])));
    })();
  }
  const bunyi = () => c?.state === 'running', tidur = ms => new Promise(r => setTimeout(r, ms));
  /* tunggu sampai rekaman terbuka dan browser benar-benar bersuara, paling lama beberapa detik */
  const siaga = async (ms = 6000) => { if (!set.nyala || !siap()) return; await Promise.race([Promise.all([muat(), bunyi() ? 0 : c.resume()]).catch(() => {}), tidur(ms)]); };
  /* mainkan rekaman; mengembalikan false kalau belum siap supaya efek buatan browser dipakai sebagai cadangan */
  const main = (n, t, v = .8, { laju = 1, mulai = 0, lama, geser = 0 } = {}) => { const b = B[n]; if (!b) return false; const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = laju; g.gain.value = v; let u = s.connect(g); if (geser && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = geser; u = u.connect(p); } u.connect(induk); hidup.add(s); s.nama = n; s.g = g; s.onended = () => hidup.delete(s); lama ? s.start(t, mulai, lama) : s.start(t, mulai); return true; };
  const hidup = new Set(), stop = (...n) => { if (c) hidup.forEach(s => { if (n.includes(s.nama)) { s.g.gain.setTargetAtTime(0, c.currentTime, .12); s.stop(c.currentTime + .7); } }); };
  const gilir = (n, k) => n + (putaran[n] = ((putaran[n] ?? -1) + 1) % k), acakan = (a, b) => a + Math.random() * (b - a), orang = (n, t, v, o) => set.penonton ? main(n, t, v, o) : true;
  const riuh = (t, v) => setTimeout(() => window.Studio?.riuh?.(v), Math.max(0, (t - c.currentTime) * 1000));
  /* rekaman panggung. Nama yang ada di sini didahulukan, selebihnya memakai efek buatan browser di bawah */
  const P = {
    tepuk(t, d = 2) { const b = d >= 4 ? 3 : d >= 2.2 ? 2 : 1; riuh(t, [0, .55, .9, 1.4][b]); return orang('tepuk' + b, t, [0, .75, .85, 1][b], { laju: acakan(.96, 1.05) }); },
    fanfar: t => main('fanfar', t, .85), babak: t => main('babak', t, .9), juara: t => main('juara', t, .95), jeder: t => main('jeder', t, .85), riser: t => main('riser', t, .7), soal: t => main('soal', t, .7),
    puncak: t => main(gilir('benar', 3), t, .85), agung: t => main('puncak', t, .95), ding: t => main('ding', t, .7), bintang: t => main('bintang', t, .8),
    salah(t) { const a = main(gilir('salah', 3), t, .8); if (a && Math.random() < .75) orang(Math.random() < .3 ? 'tawa' : 'yah', t + .55, .5, { laju: acakan(.95, 1.06) }); return a; },
    /* membuka sisa jawaban: nadanya naik tiap panel, panel terakhir ditutup megah */
    ungkap(t, sisa = 0, teratas = false) { stop('ungkap0', 'ungkap1', 'ungkap2', 'ungkap3', 'ungkap4', 'ungkap5'); if (sisa < 1) { const a = main('ungkapakhir', t, .95); if (a) { orang('wow', t + 1.25, .6); orang('tepuk2', t + 1.4, .75); riuh(t + 1.25, 1); } return a; }
      const a = main('ungkap' + Math.max(0, 6 - sisa), t, .72); if (a && teratas !== null) { orang(teratas ? 'wow' : gilir('ooh', 2) === 'ooh0' ? 'yah' : 'tepuk1', t + .45, teratas ? .65 : .32, { laju: acakan(.96, 1.05) }); riuh(t + .3, teratas ? .8 : .35); } return a; },
    dentum: t => main('dentum', t, .8, { laju: acakan(.95, 1.05) }), ledak(t) { const a = main('ledak', t, 1, { laju: acakan(.92, 1.06) }); if (a) { orang('kaget', t + .12, .75); orang('tawa', t + 1.1, .55); riuh(t, .8); } return a; },
    genderang(t, d = 1.5) { const b = B.genderang; if (!b) return false; d = Math.min(d, 4.9); main('genderang', t, .75, { mulai: b.duration - d - .05, lama: d }); return main('jeder', t + d, .6); },
    bel0: t => main('bel0', t, .95, { geser: -.45 }), bel1: t => main('bel2', t, .95, { geser: .45 }),
    tema: t => main('tema', t, .9), survei: t => main('survei', t, .9), rebut: t => main('rebut', t, .95), sapu(t) { orang('wow', t + .3, .6); riuh(t + .3, 1); return main('sapu', t, .95); },
    habis(t) { const a = main('habis', t, .9); if (a) orang('yah', t + .35, .35); return a; }, tik: t => main('tik', t, .55), tikcepat: t => main('tikcepat', t, .8), koin: t => main('koin', t, .4, { laju: acakan(.94, 1.12), geser: acakan(-.5, .5) }),
    kembang: t => { riuh(t, .5); return main('kembang' + (Math.random() < .5 ? 0 : 1), t, .7, { laju: acakan(.85, 1.15), geser: acakan(-.7, .7) }); }, wow: t => { riuh(t, .5); return orang('wow', t, .75, { laju: acakan(.96, 1.06) }); }, yah: t => orang('yah', t, .6), tawa: t => orang('tawa', t, .7), kaget: t => orang('kaget', t, .75)
  };
  /* bunyi yang berputar terus: alas tegang saat waktu berjalan, alunan ringan di sela permainan */
  const PUTAR = { tegang: [.5, 8.5], alunan: [.5, .5 + 8 * 4 * 60 / 112] };
  function alas(n, v = 0, laju = 1) {
    const ok = set.nyala && (n === 'alunan' ? set.musik : set.tegang), [awal, ujung] = PUTAR[n]; if (!ok) v = 0; let l = loop[n]; if (!l) { if (!v || !c || !B[n]) return; const s = c.createBufferSource(), g = c.createGain(); s.buffer = B[n]; s.loop = true; s.loopStart = awal; s.loopEnd = ujung; g.gain.value = 0; s.connect(g).connect(induk); s.start(0, .5); l = loop[n] = { s, g, v: 0 }; }
    if (l.v !== v) { l.v = v; l.g.gain.cancelScheduledValues(c.currentTime); l.g.gain.setTargetAtTime(v, c.currentTime, v ? .5 : .16); } if (l.laju !== laju) { l.laju = laju; l.s.playbackRate.setTargetAtTime(laju, c.currentTime, .4); } if (!v) { delete loop[n]; l.s.stop(c.currentTime + 1.2); }
  }
  /* kerasnya suara saat ini, 0 sampai 1, untuk lampu yang ikut berdenyut */
  const tingkat = () => { if (!ukur || c.state !== 'running') return 0; ukur.getByteFrequencyData(spek); let a = 0; for (let i = 0; i < 40; i++) a += spek[i]; a = a / 40 / 255; lambat += (a - lambat) * .04; return Math.min(1, Math.max(0, (a - lambat * .55) * 1.7)); };
  const amp = (t, d, v, a = .006) => { const g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + d); g.connect(kering); return g; };
  const nada = (f, t, d, w = 'sine', v = .2, ke = 0, a) => { const o = c.createOscillator(); o.type = w; o.frequency.setValueAtTime(f, t); if (ke) o.frequency.exponentialRampToValueAtTime(ke, t + d); o.connect(amp(t, d, v, a)); o.start(t); o.stop(t + d + .05); };
  const desis = (t, d, v, f, q = 1, ke = 0, jenis = 'bandpass', a) => { const s = c.createBufferSource(), b = c.createBiquadFilter(); s.buffer = derau; b.type = jenis; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (ke) b.frequency.exponentialRampToValueAtTime(ke, t + d); s.connect(b).connect(amp(t, d, v, a)); s.start(t, Math.random() * 1.2); s.stop(t + d + .05); };
  const lonceng = (f, t, v = .2, d = 1.4) => [[1, 1], [2, .5], [2.76, .28], [5.4, .12]].forEach(([k, m]) => nada(f * k, t, d / k ** .5, 'sine', v * m));
  const akor = (n, t, d, v = .07) => n.forEach(f => { nada(f, t, d, 'sawtooth', v, 0, .015); nada(f * 1.006, t, d, 'sawtooth', v * .8, 0, .015); });
  const dentum = (t, v = .8) => { nada(150, t, .9, 'sine', v, 34); desis(t, .25, v * .5, 900, .7, 120, 'lowpass'); };
  const E = {
    dentum,
    ledak(t) { desis(t, 1.5, 1, 1400, .5, 60, 'lowpass'); desis(t, .35, .8, 3000, .6, 400); nada(95, t, 1.3, 'sine', 1, 22); nada(60, t + .05, .9, 'square', .16, 25); for (let i = 0; i < 7; i++) desis(t + .25 + i * .09 + Math.random() * .05, .08, .3, 900 + Math.random() * 1800, 3); },
    luncur(t) { nada(220, t, .8, 'sawtooth', .12, 1500); desis(t, .85, .55, 500, 1.2, 4200, 'bandpass', .08); dentum(t, .5); }, siul(t) { nada(1900, t, .85, 'sine', .13, 420); },
    kocok(t) { for (let i = 0; i < 18; i++) { desis(t + i * .075, .05, .35 + (i % 2) * .25, 2400 + (i % 3) * 800, 2.5); if (i % 2) nada(700 + (i % 5) * 90, t + i * .075, .03, 'triangle', .07); } },
    kertas(t) { for (let i = 0; i < 9; i++) desis(t + i * .045, .06, .3, 3200 + Math.random() * 2600, 1.4); }, plop(t) { nada(320, t, .16, 'sine', .4, 980); desis(t, .06, .3, 1800, 2); },
    sumbu(t, d = 1) { desis(t, d, .22, 5200, .8, 7500); for (let x = 0; x < d; x += Math.max(.07, .2 - x * .13)) nada(1300, t + x, .04, 'square', .1); }, bintang(t) { [784, 988, 1175, 1568, 1976, 2349].forEach((f, i) => lonceng(f, t + i * .06, .17, 1.4)); },
    detak(t) { nada(62, t, .22, 'sine', .7, 40); nada(56, t + .2, .26, 'sine', .55, 36); }, klik(t) { nada(900, t, .05, 'triangle', .16); }, bel2(t) { nada(880, t, .5, 'square', .12); nada(1319, t + .07, .7, 'square', .12); dentum(t, .5); }, gelitik(t) { nada(440, t, .09, 'triangle', .16, 660); }, lampu(t) { desis(t, .06, .5, 2200, 1.5); dentum(t, .55); nada(98, t, .5, 'square', .07); },
    desir(t) { desis(t, .75, .5, 300, .9, 3200, 'bandpass', .3); }, putar(t) { desis(t, .4, .3, 700, 1.2, 2600, 'bandpass', .15); for (let i = 0; i < 6; i++) desis(t + i * .045, .025, .25, 3800, 4); },
    ding(t) { lonceng(1047, t, .26); lonceng(1568, t + .08, .24); dentum(t, .35); desis(t, .5, .09, 7000, 1, 0, 'highpass'); }, puncak(t) { [1047, 1319, 1568, 2093].forEach((f, i) => lonceng(f, t + i * .085, .24, 1.8)); dentum(t, .6); akor([262, 330, 392, 523], t + .05, 1.2, .05); },
    salah(t) { dentum(t, 1); [116, 123, 174].forEach(f => nada(f, t, .85, 'sawtooth', .2, f * .82)); nada(58, t, .85, 'square', .22); desis(t, .15, .5, 500, .6); },
    bel0(t) { nada(523, t, .5, 'square', .13); nada(784, t + .07, .7, 'square', .13); dentum(t, .5); }, bel1(t) { nada(698, t, .5, 'square', .13); nada(1047, t + .07, .7, 'square', .13); dentum(t, .5); },
    genderang(t, d = 1.5) { let x = t, j = .07; while (x < t + d) { const v = .18 + (x - t) / d * .5; desis(x, .09, v, 260, .7); desis(x, .04, v * .35, 1900, 1); nada(130, x, .07, 'sine', v * .5); x += j; j = Math.max(.034, j * .975); } nada(70, t, d, 'sawtooth', .07, 150, d * .8); },
    loncat(t) { nada(1500, t, .05, 'sine', .1); }, koin(t) { nada(1976, t, .09, 'triangle', .13); nada(2637, t + .045, .18, 'triangle', .11); }, komet(t) { nada(500, t, .5, 'sine', .1, 2200, .2); desis(t, .5, .16, 1500, 2, 6000, 'bandpass', .3); },
    soal(t) { akor([196, 294, 392], t, .3, .06); akor([220, 330, 440], t + .18, .3, .06); akor([262, 392, 523], t + .36, .9, .07); dentum(t + .36, .6); }, ketik(t) { desis(t, .015, .14, 4200, 3); },
    fanfar(t) { [[[262, 330, 392], 0, .18], [[262, 330, 392], .2, .1], [[262, 330, 392], .32, .1], [[349, 440, 523], .46, .3], [[392, 494, 587], .8, .3], [[523, 659, 784], 1.14, 1.7]].forEach(([n, d, l]) => { akor(n, t + d, l, .075); nada(n[0] / 2, t + d, l, 'triangle', .22); dentum(t + d, .3); }); desis(t + 1.14, 1.8, .16, 6500, .8, 0, 'highpass'); lonceng(2093, t + 1.2, .14, 2); },
    tepuk(t, d = 3) { for (let i = 0; i < 90 * d; i++) { const x = Math.random() * d; desis(t + x, .035 + Math.random() * .03, (.16 + Math.random() * .3) * Math.min(1, x * 3 + .3) * (1 - (x / d) ** 2), 800 + Math.random() * 1900, 1.2); } desis(t, d, .14, 1300, .6, 900, 'bandpass', .5); [0, .35, .9].forEach((x, i) => nada(1100 + i * 150, t + .2 + x, .42, 'sine', .045, 2100 + i * 200, .1)); },
    tik(t) { nada(1250, t, .05, 'square', .09); desis(t, .02, .2, 3000, 3); }, tikcepat(t) { nada(1700, t, .06, 'square', .12); nada(1700, t + .12, .06, 'square', .1); }, habis(t) { [0, .24, .48].forEach(x => { nada(311, t + x, .2, 'sawtooth', .16); nada(233, t + x, .2, 'square', .13); }); dentum(t + .48, .9); }, jawab(t) { lonceng(880, t, .16, .5); }, riser(t) { desis(t, 1.5, .4, 200, 1.4, 6000, 'bandpass', 1.4); nada(80, t, 1.5, 'sawtooth', .09, 640, 1.3); }
  };
  document.addEventListener('visibilitychange', () => { if (c) document.hidden ? c.suspend() : c.resume(); });
  return { set, siap, siaga, muat, bunyi, stop, E, P, B, alas, tingkat, efek(n, jeda = 0, ...a) { if (set.nyala && siap()) try { const t = c.currentTime + .02 + jeda; if (!P[n] || !P[n](t, ...a)) E[n]?.(t, ...a); } catch {} }, diam() { Object.keys(loop).forEach(n => alas(n, 0)); } };
})();
