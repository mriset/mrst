'use strict';
/* Mesin aturan. Seluruh permainan ada di satu objek S yang bisa disimpan sebagai JSON. Tiap tindakan mengubah S dan mengembalikan daftar kejadian untuk dianimasikan. */
const Aturan = (() => {
  if (typeof module !== 'undefined') Object.assign(globalThis, require('./data.js'));
  let S, ev = [], PP = {}, acakan = Math.random; const BONUS = { 40: 30, 48: 50, 64: 40 }, SEWA = { 40: 1, 48: 1.25, 64: 1.4 };
  const papan = s => PP[s.papan] ||= susunPapan(s.papan), P = () => papan(S), catat = (t, o = {}) => { ev.push({ t, ...o }); };
  const r = n => Math.floor(acakan() * n), pilih = a => a[r(a.length)], kocokArr = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = r(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const kini = () => S.pl[S.g], hidup = s => s.pl.map((p, i) => i).filter(i => !s.pl[i].mati && !s.pl[i].keluar), lain = () => hidup(S).filter(i => i !== S.g);
  const punya = (i, s = S) => Object.keys(s.t).map(Number).filter(k => s.t[k].o === i);
  const seKota = (g, s = S) => papan(s).map((x, i) => i).filter(i => papan(s)[i].t === 'kota' && papan(s)[i].g === g);
  /* papan 40: semua kota daerah itu. Papan 48 dan 64: cukup 3 kota, atau 2 kalau daerahnya kecil, karena pemainnya jauh lebih banyak */
  const perlu = (g, s = S) => { const n = seKota(g, s).length; return s.papan === 40 ? n : n > 3 ? 3 : 2; };
  const pemilikDaerah = (g, s = S) => { const n = {}; for (const i of seKota(g, s)) { const o = s.t[i]?.o; if (o !== undefined && (n[o] = (n[o] || 0) + 1) >= perlu(g, s)) return o; } return null; };
  /* tanpa batas waktu, mulai ronde 21 harga sewa terus naik, gaji berhenti, dan hantu tidak bisa hidup lagi, supaya pasti selesai */
  const genting = (s = S) => !s.menit && s.ronde > 20;
  const kuasa = (i, g) => pemilikDaerah(g) === i && !S.pl[i].mati;
  const ramai = (s = S) => !!s.akhir && s.ronde > s.akhir - 2;
  const nilai = (k, s = S) => { const x = papan(s)[k]; return x.h + (x.t === 'kota' ? x.h * .5 * s.t[k].h : 0); };
  const kaya = (i, s = S) => s.pl[i].mati ? 0 : s.pl[i].uang + punya(i, s).reduce((a, k) => a + nilai(k, s), 0);
  const hargaBeli = k => Math.round(P()[k].h * (S.musim === 'obral' && P()[k].t === 'kota' ? .7 : 1));
  const biaya = (k, i = S.g) => Math.round(P()[k].h * .5 * (kuasa(i, 3) ? .5 : 1));
  const jualKotaNilai = k => Math.round(P()[k].h * .5), jualRumahNilai = k => Math.round(P()[k].h * .25);
  const bisaBangun = (i = S.g, gratis = false) => punya(i).filter(k => P()[k].t === 'kota' && S.t[k].h < (pemilikDaerah(P()[k].g) === i ? 4 : 2) && (gratis || S.pl[i].uang >= biaya(k, i)));
  function sewa(k, dadu = 7, s = S, h = null) {
    const x = papan(s)[k], y = s.t[k]; if (!y) return 0; let n;
    if (x.t === 'angkut') n = 25 * 2 ** (papan(s).filter((q, i) => q.t === 'angkut' && s.t[i]?.o === y.o).length - 1) * (s.musim === 'mudik' ? 2 : 1);
    else if (x.t === 'util') n = dadu * (papan(s).filter((q, i) => q.t === 'util' && s.t[i]?.o === y.o).length === 2 ? 10 : 5);
    else { n = x.h * KALI[h ?? y.h] * SEWA[s.papan]; if (pemilikDaerah(x.g, s) === y.o) n *= x.g === 6 ? 3 : 2; if (s.musim === 'libur' && x.g >= 6) n *= 2; if (s.pl[y.o].kos) n *= 2; }
    if (s.musim === 'tua') n *= .5; if (ramai(s)) n *= 2; if (genting(s)) n *= 1 + (s.ronde - 20) * .15; return Math.max(1, Math.round(n));
  }
  /* ---------- uang ---------- */
  function pindah(dari, ke, n, sebab) { n = Math.round(n); if (n <= 0) return; if (dari !== null) S.pl[dari].uang -= n; if (ke === 'pot') S.pot += n; else if (ke !== null) S.pl[ke].uang += n; catat('uang', { dari, ke, n, sebab }); }
  const sanggup = i => S.pl[i].uang + punya(i).reduce((a, k) => a + jualKotaNilai(k) + jualRumahNilai(k) * S.t[k].h, 0);
  function lepas(k, i, diam) { const n = jualKotaNilai(k); delete S.t[k]; S.pl[i].uang += n; catat('jual', { i, k, n, diam }); }
  function runtuh(k, i, diam) { S.t[k].h--; const n = jualRumahNilai(k); S.pl[i].uang += n; catat('jualrumah', { i, k, n, diam }); }
  function jualSampai(i, n) { while (S.pl[i].uang < n) { const a = punya(i).sort((x, y) => (pemilikDaerah(P()[x].g) === i) - (pemilikDaerah(P()[y].g) === i) || nilai(x) - nilai(y)); if (!a.length) return; S.t[a[0]].h ? runtuh(a[0], i) : lepas(a[0], i); } }
  /* pembayaran tanpa pilihan, dipakai untuk orang yang sedang tidak bergiliran */
  function bayarOto(i, ke, n, sebab) { if (n <= 0 || S.pl[i].mati) return; if (sanggup(i) < n) return bangkrut(i, ke, sebab); jualSampai(i, n); pindah(i, ke, n, sebab); if (sebab === 'sewa') catatSewa(i, ke, n); }
  const catatSewa = (i, ke, n) => { S.pl[i].st.bayar += n; if (typeof ke === 'number') S.pl[ke].st.terima += n; };
  function bayar(n, ke, sebab) { const i = S.g; if (sanggup(i) < n) { bangkrut(i, ke, sebab); return S.fase !== 'tamat' && berikut(); } if (S.pl[i].uang < n) { S.fase = 'utang'; S.d = { n, ke, sebab }; return; } pindah(i, ke, n, sebab); if (sebab === 'sewa') catatSewa(i, ke, n); S.fase = 'aksi'; S.d = {}; }
  function bangkrut(i, ke) {
    punya(i).forEach(k => { while (S.t[k].h) runtuh(k, i, true); lepas(k, i, true); }); const p = S.pl[i]; if (p.uang > 0) pindah(i, ke, p.uang, 'bangkrut'); p.uang = 0; p.mati = true; p.jarah = 0; p.penjara = false; p.kos = false; p.st.bangkrut++; catat('bangkrut', { i }); cekAkhir();
  }
  function cekAkhir() { const n = hidup(S).length; if (!n || (n === 1 && !S.menit) || S.pl.filter(p => !p.keluar).length < 2) tamat(); }
  function tamat() { if (S.fase === 'tamat') return; S.fase = 'tamat'; S.d = {}; catat('tamat'); }
  function cekLengkap() { DAERAH.forEach((d, g) => { const o = pemilikDaerah(g); if (o !== (S.lk[g] ?? null)) { S.lk[g] = o; if (o !== null) catat('lengkap', { g, i: o }); } }); }
  /* ---------- bergerak ---------- */
  const gaji = i => genting() ? 0 : 200 * (kuasa(i, 0) ? 2 : 1) * (S.musim === 'mudik' ? 2 : 1);
  function langkahkan(i, n) {
    const N = S.papan, p = S.pl[i], arah = Math.sign(n), jalur = []; let tol = false, lewat = false;
    for (let a = 1; a <= Math.abs(n); a++) { const k = ((p.pos + arah * a) % N + N) % N; jalur.push(k); if (k === 0 && arah > 0) lewat = true; if (P()[k].t === 'kota' && P()[k].g === 1 && arah > 0) tol = true; }
    const dari = p.pos; p.pos = jalur[jalur.length - 1] ?? p.pos; catat('jalan', { i, dari, jalur });
    if (p.mati) return; if (lewat) pindah(null, i, gaji(i), 'gaji'); const o = pemilikDaerah(1); if (tol && o !== null && o !== i) bayarOto(i, o, 10, 'tol');
  }
  function terbang(i, k) { const dari = S.pl[i].pos; S.pl[i].pos = k; catat('terbang', { i, dari, ke: k }); }
  function kePenjara(i) { const p = S.pl[i]; terbang(i, S.papan / 4); p.penjara = true; p.st.penjara++; if (i === S.g) S.lagi = false; catat('penjara', { i }); }
  function curi(i) {
    const p = S.pl[i]; let n = 0; const mangsa = hidup(S).filter(j => S.pl[j].pos === p.pos), o = S.t[p.pos]?.o; [...mangsa, ...(o !== undefined ? [o] : [])].forEach(j => { const x = Math.min(50, S.pl[j].uang); if (x > 0) { S.pl[j].uang -= x; n += x; catat('curi', { i, dari: j, n: x }); } });
    p.jarah += n; p.st.curi += n; if (p.jarah >= 150 && !genting()) { p.mati = false; p.uang = p.jarah + 250; p.jarah = 0; p.st.lahir++; catat('hidup', { i, n: p.uang }); }
  }
  function mendarat() {
    const i = S.g, p = kini(), k = p.pos, x = P()[k], y = S.t[k]; S.d = {}; if (p.mati) { curi(i); return berikut(); }
    catat('injak', { i, k });
    if (x.t === 'masuk') { kePenjara(i); S.fase = 'aksi'; } else if (x.t === 'parkir') { if (S.pot) { const n = S.pot; S.pot = 0; pindah(null, i, n, 'parkir'); } S.fase = 'aksi'; } else if (x.t === 'pajak') bayar(100, 'pot', 'pajak'); else if (x.t === 'kartu') ambilKartu(x.k); else if (x.t === 'roda') S.fase = 'roda'; else if (x.t === 'kotak') { S.fase = 'kotak'; S.d = { isi: kocokArr([150, 50, -50]) }; }
    else if ('h' in x) {
      if (!y) { S.fase = 'beli'; S.d = { k, n: hargaBeli(k) }; } else if (y.o === i || S.gratis) S.fase = 'aksi'; else {
        const n = sewa(k, S.dadu); if (x.g === 2 && pemilikDaerah(2) === y.o) { p.satu = true; catat('macet', { i }); }
        if (p.jurus && ['pengacara', 'nenek', 'dalang'].includes(p.k) && bisaJurus('sewa')) { S.fase = 'sewa'; S.d = { k, n, ke: y.o }; } else bayar(n, y.o, 'sewa');
      }
    } else S.fase = 'aksi';
    S.gratis = false;
  }
  function ambilKartu(j) {
    const i = S.g; if (!S.dek[j].length) S.dek[j] = kocokArr(KARTU[j].map((_, n) => n)); const n = S.dek[j].pop(), [, , e, v] = KARTU[j][n], N = S.papan, pos = kini().pos; catat('kartu', { i, j, n }); S.fase = 'aksi'; const rp = pemilikDaerah(8); if (rp !== null && rp !== i) pindah(null, rp, 20, 'rempah');
    const terjauh = f => lain().sort((a, b) => f * (kaya(b) - kaya(a)))[0];
    if (e === 'u') v > 0 ? pindah(null, i, v, 'kartu') : bayar(-v, 'pot', 'kartu');
    else if (e === 'ke' || e === 'angkut') { let k; if (e === 'ke') k = P().findIndex(x => x.n === v); else { k = pos; do k = (k + 1) % N; while (P()[k].t !== 'angkut'); } langkahkan(i, (k - pos + N) % N || N); if (!kini().mati && S.fase !== 'tamat') mendarat(); else if (S.fase !== 'tamat') berikut(); }
    else if (e === 'mundur') { langkahkan(i, -v); mendarat(); } else if (e === 'penjara') kePenjara(i); else if (e === 'bebas') { kini().bebas++; }
    else if (e === 'terima') lain().forEach(a => bayarOto(a, i, v, 'kartu')); else if (e === 'bagi') { const a = lain(), t = a.length * v; if (sanggup(i) < t) { bangkrut(i, 'pot'); if (S.fase !== 'tamat') berikut(); } else { jualSampai(i, t); a.forEach(b => pindah(i, b, v, 'kartu')); } }
    else if (e === 'rumah') { const b = punya(i).reduce((a, k) => a + S.t[k].h, 0); if (b) bayar(b * v, 'pot', 'kartu'); } else if (e === 'kaya') { const a = terjauh(1); if (a !== undefined) bayarOto(a, i, v, 'kartu'); } else if (e === 'bantu') { const a = terjauh(-1); if (a !== undefined) bayar(v, a, 'kartu'); }
    else if (e === 'kotak') { S.fase = 'kotak'; S.d = { isi: kocokArr([150, 50, -50]) }; } else if (e === 'roda') { S.fase = 'roda'; S.d = {}; } else if (e === 'tantang') { S.fase = 'tantang'; S.d = { j, n, v }; }
    else if (['adu', 'tunjuk', 'hadiah'].includes(e)) { if (lain().length) { S.fase = e; S.d = { j, n, v, lawan: null }; } } else if (e === 'siapa') { S.fase = 'siapa'; S.d = { j, n, v }; }
  }
  /* ---------- giliran dan ronde ---------- */
  function mulai() { const p = kini(), i = S.g; S.fase = 'giliran'; S.d = {}; S.lagi = S.dobel = S.sudahBangun = S.sudahTawar = S.tiga = S.gratis = false; p.kos = false; catat('giliran', { i }); if (kuasa(i, 4)) pindah(null, i, 40, 'tambang'); }
  function berikut() {
    if (S.fase === 'tamat') return; let a = S.g; do { a++; if (a >= S.pl.length) { a = 0; if (!rondeBaru()) return; } } while (S.pl[a].keluar); S.g = a; mulai();
  }
  function rondeBaru() {
    if (S.akhir && S.ronde >= S.akhir) { tamat(); return false; } const rata = S.waktu / S.ronde; S.ronde++; const a = Object.keys(MUSIM).filter(m => m !== S.musim); S.musim = pilih(a); catat('ronde', { n: S.ronde, musim: S.musim });
    if (S.menit && !S.akhir && S.waktu + rata * 2 >= S.menit * 60) { S.akhir = S.ronde + 1; catat('ramai'); } if (!S.menit && S.ronde === 21) catat('genting'); return true;
  }
  function setelahDadu(d) {
    const p = kini(), i = S.g, n = d.reduce((a, b) => a + b, 0), kembar = d.length > 1 && d[0] === d[1]; S.dadu = n;
    if (p.penjara) { p.penjara = false; if (kembar) catat('bebas', { i, cara: 'kembar' }); else if (p.bebas) { p.bebas--; catat('bebas', { i, cara: 'kartu' }); } else { catat('bebas', { i, cara: 'bayar' }); bayarOto(i, 'pot', 50, 'penjara'); if (p.mati) return S.fase !== 'tamat' && berikut(); } } else if (kembar && !S.dobel && !p.mati) S.lagi = true;
    const o = !p.mati && kuasa(i, 5), b = !p.mati && p.k === 'becak' && p.jurus; if (o || b) { S.fase = 'atur'; S.d = { n, pilihan: [...(o && n > 1 ? [-1] : []), 0, ...(o || b ? [1] : []), ...(b ? [2, 3] : [])] }; return; }
    langkahkan(i, n); if (p.mati && !ev.some(e => e.t === 'bangkrut' && e.i === i)) return mendarat(); if (p.mati) return S.fase !== 'tamat' && berikut(); mendarat();
  }
  /* ---------- jurus ---------- */
  /* mengembalikan null kalau tidak bisa, atau { pilih, dari } */
  function bisaJurus(f = S.fase) {
    const p = kini(), i = S.g, biasa = f === 'giliran' || f === 'aksi', awal = f === 'giliran' && !p.penjara; if (!p.jurus || p.mati) return null; const L = lain(), ya = { pilih: null }, org = a => a.length ? { pilih: 'pemain', dari: a } : null, ptk = a => a.length ? { pilih: 'petak', dari: a } : null;
    switch (p.k) {
      case 'pakrt': case 'arisan': return biasa && L.length ? ya : null; case 'kos': return biasa && punya(i).length ? ya : null; case 'petani': return biasa && punya(i).some(k => P()[k].t === 'kota') ? ya : null; case 'parkir': return biasa && S.pot > 0 ? ya : null;
      case 'pesulap': return f === 'giliran' && !S.tiga ? ya : null; case 'pilot': return awal ? ptk(P().map((_, k) => k).filter(k => k !== p.pos && P()[k].t !== 'masuk')) : null; case 'kurir': return awal ? ptk(P().map((_, k) => k).filter(k => k !== p.pos && P()[k].t === 'angkut')) : null;
      case 'dalang': return biasa && !p.penjara || f === 'sewa' ? org(L.filter(j => !S.pl[j].penjara && S.pl[j].pos !== p.pos)) : null; case 'satpam': return biasa ? org(L.filter(j => !S.pl[j].penjara)) : null; case 'nelayan': return biasa && punya(i).some(k => P()[k].t === 'kota') ? org(L.filter(j => !S.pl[j].penjara)) : null;
      case 'pengacara': return f === 'sewa' ? ya : null; case 'nenek': return f === 'sewa' && L.some(j => j !== (S.d.ke ?? S.t[p.pos]?.o)) ? ya : null; case 'mandor': return biasa ? ptk(bisaBangun(i, true)) : null; case 'makelar': return f === 'beli' && P()[p.pos].t === 'kota' && p.uang >= Math.round(S.d.n / 2) ? ya : null;
      case 'pedagang': return biasa || f === 'utang' ? ptk(punya(i).filter(k => P()[k].t === 'kota')) : null; case 'pawang': return biasa ? { pilih: 'musim', dari: Object.keys(MUSIM).filter(m => m !== S.musim) } : null; case 'bongkar': return biasa ? ptk(L.flatMap(j => punya(j)).filter(k => S.t[k].h > 0)) : null;
      case 'notaris': { if (!biasa) return null; const a = punya(i).filter(k => P()[k].t === 'kota' && sasaranTukar(k).length); return a.length ? { pilih: 'tukar', dari: a } : null; }
    } return null;
  }
  const sasaranTukar = a => lain().flatMap(j => punya(j)).filter(k => P()[k].t === 'kota' && S.t[k].h < 4 && P()[k].h <= P()[a].h);
  function jarakKe(a, b) { const d = Math.abs(a - b); return Math.min(d, S.papan - d); }
  function tarik(j, k) { terbang(j, k); if (S.t[k] && S.t[k].o !== j) bayarOto(j, S.t[k].o, sewa(k, 7), 'sewa'); }
  function pakaiJurus(arg) {
    const b = bisaJurus(); if (!b) return; if (b.pilih && b.pilih !== 'tukar' && !b.dari.includes(arg)) return; const p = kini(), i = S.g, L = lain(); if (b.pilih === 'tukar' && !(b.dari.includes(arg?.a) && sasaranTukar(arg.a).includes(arg.b))) return; p.jurus = false; catat('jurus', { i, k: p.k, arg });
    switch (p.k) {
      case 'pakrt': L.forEach(j => bayarOto(j, i, 20, 'iuran')); break;
      case 'arisan': { const semua = hidup(S), dapat = pilih(semua); let n = 0; semua.forEach(j => { const x = Math.min(30, S.pl[j].uang); n += x; pindah(j, null, x, 'setor'); }); catat('arisan', { i: dapat, n }); pindah(null, dapat, n, 'arisan'); break; }
      case 'kos': p.kos = true; break; case 'petani': pindah(null, i, 40 * punya(i).filter(k => P()[k].t === 'kota').length, 'panen'); break; case 'parkir': { const n = S.pot; S.pot = 0; pindah(null, i, n, 'parkir'); break; } case 'pesulap': S.tiga = true; break;
      case 'pilot': terbang(i, arg); if (arg === 0) pindah(null, i, gaji(i), 'gaji'); S.dadu = 7; mendarat(); break; case 'kurir': S.gratis = true; terbang(i, arg); mendarat(); break;
      case 'dalang': { const a = p.pos, q = S.pl[arg]; catat('tukar', { a: i, b: arg }); p.pos = q.pos; q.pos = a; if (S.fase === 'sewa') { const { k, n, ke } = S.d; S.fase = 'aksi'; S.d = {}; p.satu = false; if (arg !== ke) bayarOto(arg, ke, n, 'sewa'); } break; }
      case 'satpam': kePenjara(arg); break; case 'nelayan': { const a = punya(i).filter(k => P()[k].t === 'kota').sort((x, y) => jarakKe(x, S.pl[arg].pos) - jarakKe(y, S.pl[arg].pos)); tarik(arg, a[0]); break; }
      case 'pengacara': S.fase = 'aksi'; S.d = {}; break; case 'nenek': { const { n, ke } = S.d, j = L.filter(j => j !== ke).sort((a, b) => kaya(b) - kaya(a))[0]; S.fase = 'aksi'; S.d = {}; bayarOto(j, ke, n, 'sewa'); break; }
      case 'mandor': S.t[arg].h++; p.st.bangun++; catat('bangun', { i, k: arg, h: S.t[arg].h, n: 0 }); break; case 'makelar': beli(Math.round(S.d.n / 2)); break;
      case 'pedagang': { const n = P()[arg].h * 2 + jualRumahNilai(arg) * S.t[arg].h; delete S.t[arg]; p.uang += n; catat('jual', { i, k: arg, n }); if (S.fase === 'utang' && p.uang >= S.d.n) lunasi(); break; }
      case 'pawang': S.musim = arg; catat('musim', { musim: arg }); break; case 'bongkar': S.t[arg].h--; catat('roboh', { k: arg, h: S.t[arg].h }); break;
      case 'notaris': { const j = S.t[arg.b].o; S.t[arg.b].o = i; S.t[arg.a].o = j; catat('ganti', { a: arg.a, b: arg.b, i, j }); break; }
    }
  }
  function beli(n) { const { k } = S.d; pindah(S.g, null, n, 'beli'); S.t[k] = { o: S.g, h: 0 }; catat('beli', { i: S.g, k, n }); S.fase = 'aksi'; S.d = {}; }
  function lunasi() { const { n, ke, sebab } = S.d; pindah(S.g, ke, n, sebab); if (sebab === 'sewa') catatSewa(S.g, ke, n); S.fase = 'aksi'; S.d = {}; }
  function akhiriLelang(i) { const { k, n } = S.d; if (i !== undefined) { pindah(i, null, n, 'beli'); S.t[k] = { o: i, h: 0 }; catat('beli', { i, k, n, lelang: true }); } else catat('taklaku', { k }); S.fase = 'aksi'; S.d = {}; }
  /* harga pantas untuk kota yang sudah dimiliki orang: lebih mahal kalau melengkapi daerah pembeli atau memecah daerah penjual */
  function wajar(k, beli) { const x = P()[k], y = S.t[k], a = x.t === 'kota' ? seKota(x.g) : P().map((q, i) => q.t === x.t ? i : -1).filter(i => i >= 0), lengkap = x.t === 'kota' && pemilikDaerah(x.g) !== beli && a.filter(i => i === k || S.t[i]?.o === beli).length >= perlu(x.g), pecah = x.t === 'kota' && pemilikDaerah(x.g) === y.o; return Math.round(nilai(k) * (1.3 + (lengkap ? .7 : 0) + (pecah ? .8 : 0)) / 10) * 10; }
  const melengkapi = (k, i) => { const x = P()[k]; return x.t === 'kota' && pemilikDaerah(x.g) !== i && seKota(x.g).filter(c => c === k || S.t[c]?.o === i).length >= perlu(x.g); };
  function sahTawar({ a, b, ka = [], kb = [], ua = 0, ub = 0 }) { const p = S.pl[a], q = S.pl[b]; return a !== b && p && q && !p.mati && !q.mati && !p.keluar && !q.keluar && ua >= 0 && ub >= 0 && p.uang >= ua && q.uang >= ub && ka.every(k => S.t[k]?.o === a) && kb.every(k => S.t[k]?.o === b) && (ka.length || kb.length) && (ka.length || ua || kb.length && ub) && (kb.length || ub || ua || ka.length); }

  const T = {
    kocok() { if (S.fase !== 'giliran') return; const p = kini(), n = S.tiga ? 3 : p.satu || S.musim === 'hujan' ? 1 : 2; p.satu = false; /* papan 64: dadu kilat ikut dilempar supaya satu putaran tidak lama */ const kilat = S.papan === 64 && n === 2; const d = Array.from({ length: kilat ? 3 : n }, () => r(6) + 1); catat('dadu', { i: S.g, d, kilat }); if (S.tiga) { S.tiga = false; S.fase = 'pilihdadu'; S.d = { d }; } else setelahDadu(d); },
    pilihdadu(a) { if (S.fase !== 'pilihdadu' || a?.length !== 2) return; const d = a.map(i => S.d.d[i]); setelahDadu(d); },
    kotak(x) { if (S.fase !== 'kotak' || !(x in S.d.isi)) return; const n = S.d.isi[x], isi = S.d.isi; S.fase = 'aksi'; S.d = {}; catat('kotak', { i: S.g, x, isi }); n > 0 ? pindah(null, S.g, n, 'kartu') : bayar(-n, 'pot', 'kartu'); },
    roda() { if (S.fase !== 'roda') return; const x = r(RODA.length), v = RODA[x][1]; S.fase = 'aksi'; S.d = {}; catat('roda', { i: S.g, x }); if (v === 'semua') lain().forEach(a => bayarOto(a, S.g, 10, 'kartu')); else if (v === 'start') { langkahkan(S.g, (S.papan - kini().pos) % S.papan || S.papan); mendarat(); } else if (v > 0) pindah(null, S.g, v, 'kartu'); else if (v < 0) bayar(-v, 'pot', 'kartu'); },
    tantang(ok) { if (S.fase !== 'tantang') return; const v = S.d.v; S.fase = 'aksi'; S.d = {}; catat('tantang', { i: S.g, ok: !!ok }); ok ? pindah(null, S.g, v, 'kartu') : bayar(v / 2, 'pot', 'kartu'); },
    lawan(j) { if (!['adu', 'tunjuk', 'hadiah'].includes(S.fase) || S.d.lawan !== null || !lain().includes(j)) return; const { v } = S.d; if (S.fase === 'adu') { S.d.lawan = j; catat('adu', { i: S.g, j }); return; } const h = S.fase === 'hadiah'; S.fase = 'aksi'; S.d = {}; catat('tunjuk', { i: S.g, j }); if (h) { pindah(null, j, v, 'kartu'); pindah(null, S.g, v, 'kartu'); } else bayarOto(j, S.g, v, 'kartu'); },
    menang(aku) { if (S.fase !== 'adu' || S.d.lawan === null) return; const { v, lawan: j } = S.d; S.fase = 'aksi'; S.d = {}; catat('menang', { i: aku ? S.g : j, j: aku ? j : S.g }); aku ? bayarOto(j, S.g, v, 'kartu') : bayar(v, j, 'kartu'); },
    siapa(a) { if (S.fase !== 'siapa' || !Array.isArray(a)) return; const { v } = S.d; S.fase = 'aksi'; S.d = {}; const b = a.filter(i => hidup(S).includes(i)); catat('siapa', { a: b }); b.forEach(i => pindah(null, i, v, 'bonus')); },
    atur(x) { if (S.fase !== 'atur' || !S.d.pilihan.includes(x)) return; const p = kini(), n = S.d.n + x; if (x > 1 || (x === 1 && !kuasa(S.g, 5))) { p.jurus = false; catat('jurus', { i: S.g, k: 'becak', arg: x }); } langkahkan(S.g, n); if (p.mati) return S.fase !== 'tamat' && berikut(); mendarat(); },
    beli() { if (S.fase === 'beli' && kini().uang >= S.d.n) beli(S.d.n); },
    lewati() { if (S.fase === 'beli') { S.fase = 'aksi'; S.d = {}; } },
    lelang() { if (S.fase !== 'beli') return; const k = S.d.k; S.fase = 'lelang'; S.d = { k, n: Math.max(10, Math.round(P()[k].h * .5 / 10) * 10), ikut: null }; },
    lelangikut(a) { if (S.fase !== 'lelang' || S.d.ikut) return; S.d.ikut = a.filter(i => hidup(S).includes(i) && S.pl[i].uang >= S.d.n); if (S.d.ikut.length < 2) akhiriLelang(S.d.ikut[0]); },
    lelangturun(i) { if (S.fase !== 'lelang' || !S.d.ikut?.includes(i)) return; S.d.ikut = S.d.ikut.filter(j => j !== i); if (S.d.ikut.length < 2) akhiriLelang(S.d.ikut[0]); },
    lelangnaik() { if (S.fase !== 'lelang' || !S.d.ikut) return; const n = S.d.n + 10, a = S.d.ikut.filter(i => S.pl[i].uang >= n); if (!a.length) return akhiriLelang(pilih(S.d.ikut)); S.d.n = n; S.d.ikut = a; if (a.length < 2) akhiriLelang(a[0]); },
    bayar() { if (S.fase === 'sewa') { const { n, ke } = S.d; bayar(n, ke, 'sewa'); } },
    jurus: pakaiJurus,
    undang(j) { const i = S.g; if (!['giliran', 'aksi'].includes(S.fase) || !kuasa(i, 7) || !kini().undang || !lain().includes(j)) return; kini().undang = false; catat('undang', { i, j }); S.pl[j].penjara = false; tarik(j, P().findIndex(x => x.n === 'Merauke')); },
    bangun(k) { if (!['giliran', 'aksi'].includes(S.fase) || S.sudahBangun || !bisaBangun().includes(k)) return; const n = biaya(k); pindah(S.g, null, n, 'bangun'); S.t[k].h++; S.sudahBangun = true; kini().st.bangun++; catat('bangun', { i: S.g, k, h: S.t[k].h, n }); },
    jualrumah(k) { if (S.fase !== 'utang' || S.t[k]?.o !== S.g || !S.t[k].h) return; runtuh(k, S.g); if (kini().uang >= S.d.n) lunasi(); },
    jualkota(k) { if (S.fase !== 'utang' || S.t[k]?.o !== S.g || S.t[k].h) return; lepas(k, S.g); if (kini().uang >= S.d.n) lunasi(); },
    jualoto() { if (S.fase !== 'utang') return; jualSampai(S.g, S.d.n); lunasi(); },
    /* a pemilik giliran, b orang yang diajak. Satu kali tiap giliran, jadi atau tidak jadi */
    tawar(o) { if (!['giliran', 'aksi'].includes(S.fase) || S.sudahTawar || o.a !== S.g || !sahTawar(o)) return; const { a, b, ka = [], kb = [], ua = 0, ub = 0 } = o; ka.forEach(k => S.t[k].o = b); kb.forEach(k => S.t[k].o = a); S.pl[a].uang += ub - ua; S.pl[b].uang += ua - ub; S.pl[a].st.tawar++; S.pl[b].st.tawar++; S.sudahTawar = true; catat('tawar', { a, b, ka, kb, ua, ub }); },
    tolaktawar({ a, b }) { if (!['giliran', 'aksi'].includes(S.fase) || S.sudahTawar || a !== S.g) return; S.sudahTawar = true; catat('ditolak', { a, b }); },
    selesai() { if (S.fase !== 'aksi') return; if (S.lagi && !kini().penjara) { S.lagi = false; S.dobel = true; S.fase = 'giliran'; S.d = {}; catat('lagi', { i: S.g }); } else berikut(); },
    lewatgiliran() { if (['giliran', 'aksi', 'beli', 'atur', 'pilihdadu', 'kotak', 'roda', 'tantang', 'adu', 'tunjuk', 'hadiah', 'siapa'].includes(S.fase)) { S.lagi = false; berikut(); } },
    keluarkan(i) { const p = S.pl[i]; if (!p || p.keluar || S.fase === 'tamat') return; punya(i).forEach(k => delete S.t[k]); p.keluar = true; p.uang = 0; catat('keluar', { i }); if (S.fase === 'lelang') { if (i === S.g) { S.fase = 'aksi'; S.d = {}; } else if (S.d.ikut) S.d.ikut.includes(i) && T.lelangturun(i); } cekAkhir(); if (S.fase !== 'tamat' && i === S.g) berikut(); else if (S.fase === 'sewa' && S.d.ke === i) { S.fase = 'aksi'; S.d = {}; } else if (S.fase === 'utang' && S.d.ke === i) S.d.ke = 'pot'; else if (S.fase === 'adu' && S.d.lawan === i) S.d.lawan = null; },
    akhiri() { if (S.fase !== 'tamat') { S.akhir = S.ronde; catat('akhiri'); } },
    ubah({ i, n }) { S.pl[i].uang = Math.max(0, S.pl[i].uang + n); }
  };
  function aksi(s, nama, arg) { S = s; ev = []; T[nama]?.(arg); if (S.fase !== 'tamat') cekLengkap(); const e = ev; ev = []; return e; }
  function buat({ pemain, papan: pp = 'auto', menit = 90, hantu = 'tuyul' }) {
    const pl = kocokArr(pemain), n = pl.length, N = pp === 'auto' ? papanOtomatis(n) : pp, bonus = BONUS[N];
    S = { v: 1, papan: N, menit, hantu, ronde: 1, musim: 'cerah', akhir: null, g: 0, pot: 0, waktu: 0, t: {}, lk: {}, dek: { K: [], D: [] }, fase: 'giliran', d: {}, dadu: 7, pl: pl.map((p, i) => ({ n: p.n, k: p.k, uang: 1500 + bonus * i, pos: 0, penjara: false, mati: false, keluar: false, jarah: 0, jurus: true, undang: true, satu: false, kos: false, bebas: 0, st: { bayar: 0, terima: 0, penjara: 0, curi: 0, lahir: 0, bangun: 0, tawar: 0, bangkrut: 0 } })) };
    const kota = kocokArr(P().map((x, k) => k).filter(k => P()[k].t === 'kota')); S.pl.forEach((p, i) => { for (let a = 0; a < (n <= 8 ? 2 : 1); a++) { const k = kota.pop(); S.t[k] = { o: i, h: 0 }; p.uang -= P()[k].h; } }); ev = []; cekLengkap(); mulai(); ev = []; return S;
  }
  const lihat = (s, f) => { S = s; return f(); };
  return { buat, aksi, papan, sewa: (s, k, h = null) => sewa(k, s.dadu, s, h), kaya: (s, i) => kaya(i, s), punya: (s, i) => punya(i, s), hidup, pemilikDaerah: (s, g) => pemilikDaerah(g, s), perlu: (s, g) => perlu(g, s), genting, seKota: (s, g) => seKota(g, s), ramai, bisaJurus: s => lihat(s, () => bisaJurus()), sasaranTukar: (s, a) => lihat(s, () => sasaranTukar(a)), bisaBangun: s => lihat(s, () => S.sudahBangun ? [] : bisaBangun()), biaya: (s, k) => lihat(s, () => biaya(k)), kuasa: (s, i, g) => lihat(s, () => kuasa(i, g)), wajar: (s, k, i) => lihat(s, () => wajar(k, i)), melengkapi: (s, k, i) => lihat(s, () => melengkapi(k, i)), nilai: (s, k) => nilai(k, s), sahTawar: (s, o) => lihat(s, () => sahTawar(o)), jualKotaNilai: (s, k) => lihat(s, () => jualKotaNilai(k)), jualRumahNilai: (s, k) => lihat(s, () => jualRumahNilai(k)), benih: f => acakan = f, _set: { BONUS, SEWA } };
})();
if (typeof module !== 'undefined') module.exports = Aturan;
