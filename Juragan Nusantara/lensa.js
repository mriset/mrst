'use strict';
/* Tahap akhir gambar: cahaya berpendar, warna, lensa miniatur, dan tepi gelap dalam satu kali lewat.
   Kalau laptopnya kewalahan, yang turun hanya ketajaman hitungan 3D, sedikit demi sedikit, lalu ditajamkan lagi. Efeknya tetap lengkap. */
const Lensa = (() => {
  const T = THREE, V2 = T.Vector2;
  /* mp: batas juta titik, k: skala, a: penghalus tepi, b: bayangan */
  const TANGGA = [{ mp: 3.7, k: 1, a: 4, b: 2048 }, { mp: 2.1, k: 1, a: 4, b: 2048 }, { mp: 2.1, k: 1, a: 2, b: 2048 }, { mp: 2.1, k: .86, a: 2, b: 2048 }, { mp: 2.1, k: .74, a: 2, b: 2048 }, { mp: 2.1, k: .62, a: 2, b: 1024 }];
  const VS = 'varying vec2 U;void main(){U=uv;gl_Position=vec4(position.xy,0.,1.);}', bahan = (u, f, o = {}) => new T.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: 'varying vec2 U;' + f, depthTest: false, depthWrite: false, toneMapped: false, ...o });
  let rd, adegan, kam, kertas, rt, sinar, naik = [], kabut = [], campur, lv = 1, otomatis = true, W = 1, H = 1, skala = 1;
  const segi = () => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2)); return g; };
  /* lima lapis pendar. Sigma dihitung dari pendar aslinya, tapi dikerjakan di gambar yang lebih kecil dengan dua titik sekali ambil */
  const SIGMA = [1, 1.67, 2.33, 3, 3.67], BOBOT = [.64, .62, .6, .58, .56];
  function resep(s) { const n = Math.ceil(s * 3), g = i => Math.exp(-i * i / (2 * s * s)); let t = g(0); const o = []; for (let i = 1; i <= n; i += 2) { const a = g(i), b = i + 1 <= n ? g(i + 1) : 0; o.push([(i * a + (i + 1) * b) / (a + b), a + b]); t += 2 * (a + b); } return `vec3 c=texture2D(t,U).rgb*${(g(0) / t).toFixed(6)};` + o.map(([d, w]) => `c+=(texture2D(t,U+a*${d.toFixed(5)}).rgb+texture2D(t,U-a*${d.toFixed(5)}).rgb)*${(w / t).toFixed(6)};`).join(''); }
  let mSinar, mKabur, mCampur, mAkhir;
  function siap(renderer) {
    rd = renderer; adegan = new T.Scene(); kam = new T.Camera(); kertas = new T.Mesh(segi()); kertas.frustumCulled = false; adegan.add(kertas);
    mSinar = bahan({ t: { value: null } }, 'uniform sampler2D t;void main(){vec3 c=texture2D(t,U).rgb;gl_FragColor=vec4(c*smoothstep(1.3,1.31,dot(c,vec3(.2126,.7152,.0722))),1.);}');
    mKabur = SIGMA.map(s => bahan({ t: { value: null }, a: { value: new V2() } }, `uniform sampler2D t;uniform vec2 a;void main(){${resep(s)}gl_FragColor=vec4(c,1.);}`));
    mCampur = bahan(Object.fromEntries(SIGMA.map((_, i) => ['t' + i, { value: null }])), `${SIGMA.map((_, i) => `uniform sampler2D t${i};`).join('')}void main(){gl_FragColor=vec4((${BOBOT.map((b, i) => `texture2D(t${i},U).rgb*${b}`).join('+')})*.3,1.);}`);
    mAkhir = bahan({ t: { value: null }, p: { value: null }, px: { value: new V2() }, tk: { value: new V2() }, kabur: { value: 1 }, fk: { value: .5 }, tajam: { value: 0 } }, `uniform sampler2D t,p;uniform vec2 px,tk;uniform float kabur,fk,tajam;
      vec3 ambil(vec2 q,vec3 b){return sRGBTransferOETF(vec4(toneMapping(texture2D(t,q).rgb+b),1.)).rgb;}
      void main(){vec3 b=texture2D(p,U).rgb,c=ambil(U,b);float z=smoothstep(.36,.62,abs(U.y-fk))*kabur;
      if(z>.01){vec3 s=c;for(int i=0;i<12;i++){float a=float(i)*2.399,r=sqrt(float(i)+.5)*1.55*z;s+=ambil(U+vec2(cos(a),sin(a))*r*px,b);}c=s/13.;}
      else if(tajam>0.){vec3 n=ambil(U+vec2(0,tk.y),b),e=ambil(U+vec2(tk.x,0),b),s=ambil(U-vec2(0,tk.y),b),w=ambil(U-vec2(tk.x,0),b);c=clamp(c+(4.*c-n-e-s-w)*tajam,min(c,min(min(n,s),min(e,w))),max(c,max(max(n,s),max(e,w))));}
      c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.1);vec2 q=U-.5;c*=1.-smoothstep(.28,.78,dot(q,q)*1.7)*.42;
      c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;gl_FragColor=vec4(c,1.);}`, { toneMapped: true });
  }
  const T_ = (w, h, o = {}) => new T.WebGLRenderTarget(Math.max(1, w), Math.max(1, h), { type: T.HalfFloatType, depthBuffer: false, generateMipmaps: false, ...o });
  const isiTangga = l => { const q = TANGGA[l], pr = Math.min(devicePixelRatio || 1, 2), n = innerWidth * innerHeight * pr * pr, s = Math.min(1, Math.sqrt(q.mp * 1e6 / n)) * q.k; return [Math.round(innerWidth * pr * s), Math.round(innerHeight * pr * s), q.a, q.b, pr]; };
  function ukur() {
    const w = innerWidth, h = innerHeight, [a, b, s, , pr] = isiTangga(lv), layar = pr * Math.min(1, Math.sqrt(3.7e6 / (w * h * pr * pr))); rd.setPixelRatio(layar); rd.setSize(w, h, false); mAkhir.uniforms.px.value.set(1 / w, 1 / h);
    skala = a / (w * layar); mAkhir.uniforms.tajam.value = skala < .97 ? Math.min(.3, (1 - skala) * .75) : 0; mAkhir.uniforms.tk.value.set(1 / a, 1 / b);
    if (rt && W === a && H === b && rt.samples === s) return; W = a; H = b; [rt, sinar, campur, ...naik, ...kabut].forEach(x => x?.dispose());
    rt = T_(a, b, { samples: s, depthBuffer: true, resolveDepthBuffer: false }); sinar = T_(a >> 1, b >> 1); naik = []; kabut = []; for (let i = 0; i < 5; i++) { const x = a >> (i + 2), y = b >> (i + 2); naik.push(T_(x, y)); kabut.push(T_(x, y)); } campur = T_(a >> 2, b >> 2);
  }
  const cap = (m, ke) => { kertas.material = m; rd.setRenderTarget(ke); rd.render(adegan, kam); };
  function gambar(sc, cam, kabur, fk) {
    const oto = rd.autoClear; rd.setRenderTarget(rt); rd.autoClear = true; rd.render(sc, cam); rd.autoClear = false; const sh = rd.shadowMap.enabled; rd.shadowMap.enabled = false;
    mSinar.uniforms.t.value = rt.texture; cap(mSinar, sinar); let dari = sinar;
    for (let i = 0; i < 5; i++) { const u = mKabur[i].uniforms, x = naik[i].width, y = naik[i].height; u.t.value = dari.texture; u.a.value.set(1 / x, 0); cap(mKabur[i], naik[i]); u.t.value = naik[i].texture; u.a.value.set(0, 1 / y); cap(mKabur[i], kabut[i]); dari = kabut[i]; mCampur.uniforms['t' + i].value = kabut[i].texture; }
    cap(mCampur, campur); const u = mAkhir.uniforms; u.t.value = rt.texture; u.p.value = campur.texture; u.kabur.value = kabur; u.fk.value = fk; cap(mAkhir, null); rd.autoClear = oto; rd.shadowMap.enabled = sh;
  }
  /* ---------- menyesuaikan dengan laptop ---------- */
  function kartu() { try { const g = rd.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'), n = x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : ''; return /swiftshader|llvmpipe|software|basic render/i.test(n) ? 5 : /nvidia|geforce|rtx|gtx|radeon (rx|pro)|apple m/i.test(n) ? 0 : /intel/i.test(n) && !/iris|arc/i.test(n) ? 2 : 1; } catch { return 2; } }
  let cat = [], coba = null, kunci = false, atap = 0, tenang = 0, tunggu = 0;
  const beda = (a, b) => isiTangga(a).slice(0, 3).join() !== isiTangga(b).slice(0, 3).join(), turun = l => { do l++; while (l < TANGGA.length - 1 && !beda(l, l - 1)); return Math.min(l, TANGGA.length - 1); }, naikkan = l => { do l--; while (l > 0 && !beda(l, l + 1)); return Math.max(l, 0); };
  /* d: lama bingkai sebenarnya. Mengembalikan true kalau tangganya berubah */
  function pantau(d) {
    if (!otomatis || kunci) return false; if (d > 250) { cat = []; return false; } if (tunggu-- > 0) return false; cat.push(d); if (cat.length < 80) return false;
    const a = cat.sort((x, y) => x - y).slice(0, 64), t = a.reduce((x, y) => x + y, 0) / a.length, l0 = lv; cat = [];
    if (coba) { if (t > coba.t * .93) { if (++coba.gagal >= 2 || lv === TANGGA.length - 1) { lv = coba.awal; kunci = true; coba = null; } else lv = turun(lv); } else coba = null; }
    if (!coba && !kunci && lv === l0) { if (t > 21.5 && lv < TANGGA.length - 1) { coba = { awal: lv, t, gagal: 0 }; atap = Math.max(atap, turun(lv)); lv = turun(lv); tenang = 0; } else if (t < 18 && lv > atap && ++tenang > 12) { lv = naikkan(lv); tenang = 0; } }
    if (lv !== l0) { tunggu = 20; return true; } return false;
  }
  const mutu = m => { otomatis = m === 'auto'; lv = { tinggi: 0, sedang: 2, ringan: 4 }[m] ?? kartu(); cat = []; coba = null; kunci = false; atap = 0; tenang = 0; tunggu = 40; };
  return { _lv(l) { lv = l; tunggu = 0; }, siap, ukur, gambar, pantau, mutu, jeda(n = 60) { tunggu = n; cat = []; }, get rt() { return rt; }, get bayangan() { return TANGGA[lv].b; }, get info() { return { lv, W, H, aa: rt?.samples, skala: +skala.toFixed(2), kunci }; } };
})();
