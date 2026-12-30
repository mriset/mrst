'use strict';
/* Isi permainan. Semua uang dalam juta. */
const DAERAH = [
  { n: 'Ujung Barat', w: '#8a5a2b', h: [60, 60], kota: ['Sabang', 'Medan'], baru: ['Banda Aceh', 1], luas: ['Sabang', 'Banda Aceh', 'Medan', 'Toba'], k: 'Titik Nol', x: 'Gaji di START jadi 400 juta' },
  { n: 'Sumatra', w: '#5cc3ea', h: [100, 120], kota: ['Padang', 'Palembang', 'Lampung'], baru: ['Pekanbaru', 1], luas: ['Padang', 'Pekanbaru', 'Bengkulu', 'Palembang', 'Lampung'], k: 'Jalan Lintas', x: 'Setiap orang yang melewati Sumatra membayar 10 juta' },
  { n: 'Jawa Barat dan Jakarta', w: '#e0559b', h: [140, 160], kota: ['Jakarta', 'Bogor', 'Bandung'], baru: ['Cirebon', 2], luas: ['Jakarta', 'Bekasi', 'Bogor', 'Cirebon', 'Bandung'], k: 'Macet Total', x: 'Yang berhenti di sini hanya melempar satu dadu di giliran berikutnya' },
  { n: 'Jawa Tengah dan Timur', w: '#f08a24', h: [180, 200], kota: ['Semarang', 'Jogja', 'Surabaya'], baru: ['Malang', 2], luas: ['Semarang', 'Magelang', 'Jogja', 'Malang', 'Surabaya'], k: 'Kota Tukang', x: 'Biaya membangun di mana saja setengah harga' },
  { n: 'Kalimantan', w: '#d8342c', h: [220, 240], kota: ['Pontianak', 'Banjarmasin', 'Balikpapan'], baru: ['Samarinda', 2], luas: ['Pontianak', 'Banjarmasin', 'Samarinda', 'Derawan', 'Balikpapan'], k: 'Tambang', x: 'Dapat 40 juta setiap awal giliran' },
  { n: 'Sulawesi', w: '#f5c518', h: [260, 280], kota: ['Makassar', 'Toraja', 'Manado'], baru: ['Kendari', 1], luas: ['Makassar', 'Kendari', 'Wakatobi', 'Toraja', 'Manado'], k: 'Pelaut Ulung', x: 'Boleh menambah atau mengurangi satu langkah dari dadu' },
  { n: 'Bali dan Nusa Tenggara', w: '#23955a', h: [300, 320], kota: ['Bali', 'Lombok', 'Labuan Bajo'], baru: ['Kupang', 2], luas: ['Bali', 'Lombok', 'Sumba', 'Kupang', 'Labuan Bajo'], k: 'Betah Liburan', x: 'Sewanya jadi tiga kali lipat' },
  { n: 'Papua', w: '#2a4fa8', h: [350, 400], kota: ['Raja Ampat', 'Merauke'], baru: ['Jayapura', 1], luas: ['Raja Ampat', 'Jayapura', 'Merauke'], k: 'Undangan ke Timur', x: 'Sekali saja, tarik satu pemain ke Merauke' },
  { n: 'Maluku', w: '#7b3fb5', h: [320, 340], kota: [], baru: null, luas: ['Ambon', 'Ternate', 'Banda Neira'], k: 'Rempah-Rempah', x: 'Dapat 20 juta tiap ada pemain lain yang mengambil kartu' }
];
const KOTAK = { START: 'START', PENJARA: 'Penjara', PARKIR: 'Parkir Bebas', MASUK: 'Masuk Penjara' };
/* Susunan papan: 40 petak, 48 petak, atau 64 petak untuk keluarga besar */
const SUSUN = {
  40: { angkut: [5, 15, 25, 35], util: [12, 28], pajak: [4, 38], kartu: [2, 7, 17, 22, 33, 36], roda: [], kotak: [] },
  48: { angkut: [6, 18, 30, 42], util: [14, 34], pajak: [4, 46], kartu: [2, 9, 20, 27, 38, 44], roda: [], kotak: [] },
  64: { angkut: [8, 24, 40, 56], util: [19, 45], pajak: [5, 61], kartu: [2, 11, 22, 29, 35, 43, 51, 59], roda: [13, 39], kotak: [7, 27] }
};
const papanOtomatis = n => n <= 9 ? 40 : n <= 14 ? 48 : 64;
function susunPapan(n) {
  const u = SUSUN[n], q = n / 4, p = Array(n), taruh = (i, o) => p[i] = o;
  taruh(0, { t: 'start', n: 'START' }); taruh(q, { t: 'penjara', n: 'Penjara' }); taruh(q * 2, { t: 'parkir', n: 'Parkir Bebas' }); taruh(q * 3, { t: 'masuk', n: 'Masuk Penjara' });
  u.angkut.forEach((i, k) => taruh(i, { t: 'angkut', n: ['Stasiun', 'Pelabuhan', 'Bandara', 'Terminal'][k], h: 200 }));
  u.util.forEach((i, k) => taruh(i, { t: 'util', n: ['PLN', 'PDAM'][k], h: 150 }));
  u.pajak.forEach(i => taruh(i, { t: 'pajak', n: 'Pajak' }));
  u.kartu.forEach((i, k) => taruh(i, k % 2 ? { t: 'kartu', k: 'K', n: 'Kesempatan' } : { t: 'kartu', k: 'D', n: 'Dana Umum' }));
  u.roda.forEach(i => taruh(i, { t: 'roda', n: 'Roda Rezeki' })); u.kotak.forEach(i => taruh(i, { t: 'kotak', n: 'Kotak Misteri' }));
  /* Maluku hanya ada di papan 64, letaknya sebelum Papua */
  const kota = (n === 64 ? [0, 1, 2, 3, 4, 5, 6, 8, 7] : [0, 1, 2, 3, 4, 5, 6, 7]).flatMap(g => { const d = DAERAH[g], a = n === 64 ? d.luas : [...d.kota]; if (n === 48) a.splice(d.baru[1], 0, d.baru[0]); return a.map((n, j) => ({ t: 'kota', n, g, h: d.h[j === a.length - 1 ? 1 : 0] })); });
  for (let i = 0; i < n; i++) if (!p[i]) p[i] = kota.shift();
  return p;
}
const TINGKAT = ['tanah', '1 rumah', '2 rumah', '3 rumah', 'hotel'], KALI = [.1, .3, .6, 1.1, 1.7];
const IKON_KOTA = { Sabang: 'Tugu Titik Nol', 'Banda Aceh': 'Masjid Raya', Medan: 'Istana', Padang: 'Rumah Gadang', Pekanbaru: 'Balai Melayu', Palembang: 'Jembatan Ampera', Lampung: 'Menara Siger', Jakarta: 'Monas', Bogor: 'Tugu Kujang', Cirebon: 'Keraton', Bandung: 'Gedung Sate', Semarang: 'Lawang Sewu', Jogja: 'Tugu Jogja', Malang: 'Gunung Bromo', Surabaya: 'Tugu Pahlawan', Pontianak: 'Tugu Khatulistiwa', Banjarmasin: 'Pasar Terapung', Samarinda: 'Rumah Lamin', Balikpapan: 'Beruang Madu', Makassar: 'Kapal Pinisi', Kendari: 'Menara', Toraja: 'Tongkonan', Manado: 'Terumbu Karang', Bali: 'Gapura', Lombok: 'Gunung Rinjani', Kupang: 'Sasando', 'Labuan Bajo': 'Komodo', 'Raja Ampat': 'Pulau Karst', Jayapura: 'Honai', Merauke: 'Tugu Kembar', Toba: 'Rumah Batak', Bengkulu: 'Bunga Rafflesia', Bekasi: 'Planet Bekasi', Magelang: 'Candi Borobudur', Derawan: 'Penyu Raksasa', Wakatobi: 'Lumba-Lumba', Sumba: 'Rumah Menara', Ambon: 'Gong Perdamaian', Ternate: 'Gunung Gamalama', 'Banda Neira': 'Kebun Pala' };

/* w: warna bidak. bila: kapan jurus bisa dipakai. pilih: apa yang harus ditunjuk */
const KARAKTER = {
  pakrt: { n: 'Pak RT', i: 'person-with-skullcap', w: '#c62828', j: 'Tarik iuran 20 juta dari setiap pemain', s: 'Tarik iuran' },
  arisan: { n: 'Ibu Arisan', i: 'woman-with-headscarf', w: '#ec407a', j: 'Semua pemain menyetor 30 juta, satu nama acak mendapat semuanya', s: 'Kocok arisan' },
  becak: { n: 'Tukang Becak', i: 'man-biking', w: '#ff7043', j: 'Maju lagi 1 sampai 3 langkah setelah melempar dadu', s: 'Kayuh lagi' },
  pesulap: { n: 'Pesulap', i: 'man-mage', w: '#7e57c2', j: 'Lempar tiga dadu, pilih dua', s: 'Tiga dadu' },
  pilot: { n: 'Pilot', i: 'woman-pilot', w: '#1e88e5', j: 'Terbang ke petak mana saja, pengganti melempar dadu', s: 'Terbang' },
  dalang: { n: 'Dalang', i: 'performing-arts', w: '#6d4c41', j: 'Tukar posisi dengan pemain lain. Kalau dipakai saat ditagih sewa, dia yang membayar', s: 'Tukar posisi' },
  nelayan: { n: 'Nelayan', i: 'fishing-pole', w: '#00acc1', j: 'Tarik satu pemain ke kotamu yang terdekat darinya, ia membayar sewa', s: 'Pancing pemain' },
  satpam: { n: 'Satpam', i: 'man-police-officer', w: '#283593', j: 'Kirim satu pemain ke Penjara', s: 'Tangkap' },
  pengacara: { n: 'Pengacara', i: 'woman-judge', w: '#455a64', j: 'Batalkan satu sewa yang harus kamu bayar', s: 'Batalkan sewa' },
  nenek: { n: 'Nenek Sakti', i: 'old-woman', w: '#ab47bc', j: 'Satu kali sewa dibayar oleh pemain terkaya', s: 'Limpahkan sewa' },
  kos: { n: 'Juragan Kos', i: 'old-key', w: '#f9a825', j: 'Sewa semua kotamu dua kali lipat sampai giliranmu berikutnya', s: 'Naikkan sewa' },
  mandor: { n: 'Mandor', i: 'man-construction-worker', w: '#ef6c00', j: 'Bangun satu rumah gratis', s: 'Bangun gratis' },
  makelar: { n: 'Makelar', i: 'man-office-worker', w: '#00897b', j: 'Beli kota kosong yang kamu injak setengah harga', s: 'Beli setengah harga' },
  pedagang: { n: 'Pedagang', i: 'convenience-store', w: '#d81b60', j: 'Jual satu kota ke bank seharga dua kali lipat', s: 'Jual mahal' },
  petani: { n: 'Petani', i: 'man-farmer', w: '#558b2f', j: 'Panen 40 juta untuk setiap kota milikmu', s: 'Panen' },
  parkir: { n: 'Tukang Parkir', i: 'p-button', w: '#0277bd', j: 'Ambil semua uang di Parkir Bebas dari mana saja', s: 'Ambil uang parkir' },
  pawang: { n: 'Pawang Hujan', i: 'cloud-with-rain', w: '#5c6bc0', j: 'Ganti musim ronde ini dengan musim pilihanmu', s: 'Ganti musim' },
  notaris: { n: 'Notaris', i: 'scroll', w: '#a1887f', j: 'Tukar satu kotamu dengan kota orang lain yang harganya sama atau lebih murah', s: 'Tukar kota' },
  bongkar: { n: 'Tukang Bongkar', i: 'hammer', w: '#78909c', j: 'Robohkan satu rumah milik pemain lain', s: 'Robohkan' },
  kurir: { n: 'Kurir', i: 'motor-scooter', w: '#43a047', j: 'Pindah ke transportasi mana saja tanpa bayar sewa, pengganti melempar dadu', s: 'Antar paket' }
};
const MUSIM = {
  cerah: { n: 'Cuaca Cerah', i: 'sun', x: 'Semua aturan normal' },
  mudik: { n: 'Mudik Lebaran', i: 'delivery-truck', x: 'Gaji di START dua kali lipat, sewa transportasi juga' },
  libur: { n: 'Liburan Sekolah', i: 'beach-with-umbrella', x: 'Sewa dari Bali sampai Papua dua kali lipat' },
  hujan: { n: 'Musim Hujan', i: 'umbrella-with-rain-drops', x: 'Semua orang hanya melempar satu dadu' },
  tua: { n: 'Tanggal Tua', i: 'money-with-wings', x: 'Semua sewa setengah harga' },
  obral: { n: 'Obral Tanah', i: 'label', x: 'Kota kosong diskon 30 persen' },
  gelap: { n: 'Mati Lampu', i: 'candle', x: 'Pemilik kota tidak terlihat, jadi harus ingat sendiri' }
};
/* [judul, isi, jenis, nilai].
   u uang, ke nama petak, mundur, angkut, penjara, bebas, terima dari semua, bagi ke semua, rumah per bangunan, kaya dari terkaya, bantu yang termiskin
   Yang interaktif: tantang (berhasil dapat nilai, gagal bayar setengahnya), adu (menang ambil nilai dari lawan), kotak misteri, roda rezeki,
   siapa (semua yang cocok dapat nilai dari bank), tunjuk (yang ditunjuk membayar kamu), hadiah (yang ditunjuk dapat uang dari bank, kamu juga) */
const KARTU = {
  K: [
    ['Tukang parkir gaib', 'Datang tidak kelihatan, pulang tiba-tiba ada. Bayar 20 juta.', 'u', -20],
    ['Khilaf jam dua pagi', 'Niatnya cuma lihat-lihat. Besoknya kurir datang tujuh kali. Bayar 100 juta.', 'u', -100],
    ['Videomu viral', 'Kamu kepleset di kondangan dan ditonton sepuluh juta orang. Dapat 150 juta.', 'u', 150],
    ['Uang di saku celana', 'Dicuci dua kali, disetrika sekali, masih laku. Dapat 50 juta.', 'u', 50],
    ['Dipanggil mantan bos', 'Katanya cuma ngobrol, ternyata disuruh lembur. Berangkat ke Jakarta.', 'ke', 'Jakarta'],
    ['Healing dulu', 'Kerjaan belum selesai, badan sudah di pantai. Terbang ke Bali.', 'ke', 'Bali'],
    ['Lapar mata', 'Satu mangkuk coto, sembilan ketupat. Mampir ke Makassar.', 'ke', 'Makassar'],
    ['Kata peta lurus terus', 'Kamu nurut saja. Sekarang kamu di Merauke.', 'ke', 'Merauke'],
    ['Lupa matikan kompor', 'Putar balik! Mundur tiga petak.', 'mundur', 3],
    ['Sandal hilang di masjid', 'Pulang pakai sandal kiri semua. Mundur dua petak.', 'mundur', 2],
    ['Nebeng tetangga', 'Bensin tidak usah diganti, cukup ucapkan terima kasih. Maju ke transportasi terdekat.', 'angkut'],
    ['Menyela antrean minyak goreng', 'Ibu-ibu sudah menelepon satpam. Masuk Penjara.', 'penjara'],
    ['Pamanmu kenal sipirnya', 'Simpan kartu ini. Kamu bebas dari Penjara satu kali.', 'bebas'],
    ['Pinjam dulu seratus', 'Teman lama tiba-tiba bilang "apa kabar". Kamu sudah tahu lanjutannya. Bayar 100 juta.', 'u', -100],
    ['Kaleng biskuit legendaris', 'Kamu buka, isinya bukan alat jahit. Isinya uang! Dapat 100 juta.', 'u', 100],
    ['Sultan sehari', 'Kamu bilang "tenang, aku yang bayar". Semua orang dengar. Beri setiap pemain 10 juta.', 'bagi', 10],
    ['Bos besar lagi senang', 'Pemain terkaya wajib kelihatan dermawan. Dia memberimu 50 juta.', 'kaya', 50],
    ['Genteng diinjak kucing', 'Kucingnya selamat, gentengnya tidak. Bayar 20 juta untuk setiap rumah dan hotel milikmu.', 'rumah', 20],
    ['Kotak misteri', 'Ada tiga kotak. Satu isinya enak, satu lumayan, satu bikin nyesal.', 'kotak'],
    ['Paket salah alamat', 'Tiga kotak, tidak ada namanya. Buka satu saja, ya.', 'kotak'],
    ['Roda rezeki', 'Putar rodanya. Boleh sambil teriak.', 'roda'],
    ['Doorprize jalan sehat', 'Kamu cuma ikut dua ratus meter, tapi kuponmu keluar. Putar rodanya!', 'roda'],
    ['Suit sekarang juga', 'Pilih satu lawan. Suit sekali, tidak ada ulangan. Yang kalah membayar 50 juta.', 'adu', 50],
    ['Adu tatap mata', 'Pilih lawan. Yang duluan ketawa atau berkedip membayar 70 juta.', 'adu', 70],
    ['Panco di tempat', 'Pilih lawan yang kira-kira bisa kamu kalahkan. Yang kalah membayar 50 juta.', 'adu', 50],
    ['Tirukan suara motor mogok', 'Harus sampai nyala. Yang lain menilai berhasil atau tidak.', 'tantang', 100],
    ['Jadi penyiar berita', 'Bacakan berita penting tentang orang di sebelahmu. Minimal tiga kalimat.', 'tantang', 100],
    ['Pose foto KTP', 'Tahan muka KTP selama sepuluh detik. Ketawa berarti gagal.', 'tantang', 80],
    ['Jualan obat', 'Tawarkan barang di dekatmu seperti penjual obat di pasar. Harus ada yang mau beli.', 'tantang', 100],
    ['Pantun dadakan', 'Buat satu pantun yang ada nama orang di ruangan ini. Harus berima!', 'tantang', 120],
    ['Yang pakai kacamata', 'Semua yang sedang memakai kacamata dapat 30 juta dari bank.', 'siapa', 30],
    ['Yang belum mandi sore', 'Jujur saja. Setiap orang yang mengaku dapat 30 juta dari bank.', 'siapa', 30],
    ['Yang paling sering telat', 'Tunjuk satu orang. Dia membayarmu 50 juta, dan tidak boleh protes.', 'tunjuk', 50],
    ['Yang paling lama di kamar mandi', 'Tunjuk orangnya. Dia mengganti uang airmu 40 juta.', 'tunjuk', 40],
    ['Motormu dipinjam sepupu', 'Kembalinya bensin kosong, spion satu. Bayar 50 juta.', 'u', -50],
    ['Juara makan kerupuk', 'Tangan di belakang, mulut di depan. Dapat 100 juta.', 'u', 100]
  ],
  D: [
    ['Selamat ulang tahun!', 'Bukan hari ini juga tidak apa-apa. Setiap pemain memberimu 10 juta.', 'terima', 10],
    ['Namamu keluar di arisan', 'Baru ikut dua kali sudah dapat. Yang lain senyum tipis. Dapat 150 juta.', 'u', 150],
    ['Kondangan empat kali sebulan', 'Amplopmu habis, bajumu itu-itu saja. Bayar 100 juta.', 'u', -100],
    ['Bawa pulang rendang', 'Ketahuan bungkus pakai tisu. Bayar 20 juta.', 'u', -20],
    ['Mangga tetangga', 'Jatuhnya ke halamanmu, jadi secara hukum alam itu milikmu. Dapat 50 juta.', 'u', 50],
    ['Kerja bakti', 'Kamu datang pas makan-makannya saja. Beri setiap pemain 10 juta.', 'bagi', 10],
    ['Tetangga pindahan', 'Kamu bantu angkat kulkas. Beri pemain termiskin 50 juta, sekalian encokmu.', 'bantu', 50],
    ['Kiriman dari kampung', 'Beras satu karung, kelapa dua puluh, ayam satu yang masih hidup. Dapat 100 juta.', 'u', 100],
    ['Uang jajan anak', 'Anaknya satu, jajannya seperti lima. Bayar 50 juta.', 'u', -50],
    ['Pecah celengan ayam', 'Ditabung sejak SD, isinya masih utuh. Dapat 100 juta.', 'u', 100],
    ['Listrik njeglek', 'Setrika, rice cooker, dan pompa air nyala bareng. Bayar 50 juta.', 'u', -50],
    ['Warga teladan', 'Tidak pernah telat iuran. Simpan kartu ini, kamu bebas dari Penjara satu kali.', 'bebas'],
    ['Pulang kampung', 'Ibumu telepon: "Kapan pulang?" Langsung maju ke START.', 'ke', 'START'],
    ['Ketiduran waktu ronda', 'Malingnya sempat bangunkan kamu untuk pamit. Masuk Penjara.', 'penjara'],
    ['Kembalian permen', 'Setahun dikumpulkan, ditukar lagi jadi uang. Dapat 20 juta.', 'u', 20],
    ['Motor tua laku', 'Pembelinya bilang antik. Kamu bilang iya saja. Dapat 100 juta.', 'u', 100],
    ['Cat rumah warna lain', 'Di toko krem, di tembok jadi hijau. Bayar 20 juta untuk setiap rumah dan hotel milikmu.', 'rumah', 20],
    ['Utang dibayar', 'Orangnya sendiri yang datang. Kamu sampai cubit pipimu. Dapat 100 juta.', 'u', 100],
    ['Paman dari kota', 'Turun mobil pakai kacamata hitam. Pemain terkaya memberimu 50 juta.', 'kaya', 50],
    ['Mudik naik apa saja', 'Yang penting jalan. Maju ke transportasi terdekat.', 'angkut'],
    ['Hampers misterius', 'Tiga kotak tanpa nama pengirim. Pilih satu, jangan digoyang.', 'kotak'],
    ['Bingkisan 17-an', 'Panitia bilang isinya kejutan. Panitianya sendiri lupa.', 'kotak'],
    ['Undian warung', 'Beli sabun gratis putar roda. Ayo!', 'roda'],
    ['Lomba balap karung', 'Pilih lawan. Lompat di tempat, yang berhenti duluan kalah dan membayar 50 juta.', 'adu', 50],
    ['Hompimpa pribadi', 'Pilih lawan dan suit. Yang kalah membayar 60 juta.', 'adu', 60],
    ['Nyanyi satu bait', 'Lagu anak-anak apa saja, tapi gaya penyanyi dangdut.', 'tantang', 100],
    ['Tebak gaya', 'Peragakan satu hewan tanpa suara. Harus ada yang bisa menebak.', 'tantang', 80],
    ['Muji orang di sebelah', 'Sebutkan tiga kelebihannya tanpa mikir lebih dari lima detik.', 'tantang', 80],
    ['Joget sepuluh detik', 'Musiknya dari mulut keluargamu. Yang lain wajib bernyanyi.', 'tantang', 120],
    ['Bahasa ibu-ibu', 'Tawar harga ke penjual khayalan sampai turun setengahnya.', 'tantang', 100],
    ['Yang pakai baju merah', 'Semua yang ada warna merah di bajunya dapat 30 juta dari bank.', 'siapa', 30],
    ['Yang tadi nambah makan', 'Setiap orang yang nambah nasi dapat 30 juta dari bank. Yang nambah dua kali juga cuma 30.', 'siapa', 30],
    ['Masakannya paling enak', 'Tunjuk koki terbaik keluarga. Kalian berdua dapat 50 juta dari bank.', 'hadiah', 50],
    ['Yang paling sering bikin ketawa', 'Tunjuk orangnya. Kalian berdua dapat 40 juta dari bank.', 'hadiah', 40],
    ['Yang belum balas pesanmu', 'Centang biru, tapi diam. Tunjuk orangnya, dia membayarmu 40 juta.', 'tunjuk', 40],
    ['Toples kue lebaran', 'Dari luar nastar, isinya rengginang. Bayar 20 juta untuk obat kecewa.', 'u', -20]
  ]
};
/* isi roda rezeki. angka: uang, semua: setiap pemain memberi 10, zonk, start: maju ke START */
const RODA = [['200', 200], ['Zonk', 0], ['50', 50], ['−100', -100], ['100', 100], ['Semua kasih 10', 'semua'], ['20', 20], ['Ke START', 'start']];
/* celetukan bidak. a: yang mengalami, b: pemilik kota atau pihak lain */
const UCAP = {
  sewaA: ['Dompetku menjerit.', 'Mahal amat, dapat sarapan nggak?', 'Cuma numpang lewat, Bos.', 'Bisa dicicil?', 'Aku kira ini gratis.', 'Aduh, salah parkir.', 'Kasih diskon keluarga dong.', 'Tolong jangan bilang istriku.'],
  sewaB: ['Terima kasih, mampir lagi ya!', 'Rezeki anak saleh.', 'Senang berbisnis dengan Anda.', 'Kuitansinya menyusul.', 'Handuk jangan dibawa pulang.', 'Nah, begini kan enak.'],
  sewaBesar: ['Ini sewa atau beli negara?!', 'Pingsan dulu sebentar.', 'Tolong, ada yang bawa minyak angin?', 'Habis sudah tabungan nikah.', 'Aku mau pulang.'],
  gaji: ['Gajian! Lunas semua utang!', 'Akhirnya makan enak.', 'Cair, cair, cair!', 'Numpang lewat, numpang kaya.'],
  beli: ['Sah! Ini punyaku.', 'Investasi masa depan.', 'Mulai besok panggil aku Bos.', 'Nanti kubuka warung di sini.', 'Tanahnya wangi cuan.'],
  penjara: ['Aku dijebak!', 'Titip cucian, ya.', 'Ada wifi nggak di sini?', 'Cuma salah paham, Pak.', 'Besuk aku bawa nasi padang.'],
  bangkrut: ['Dunia ini memang kejam…', 'Aku akan kembali. Lewat jendela.', 'Dompetku tinggal kenangan.'],
  curi: ['Hihihi, permisi!', 'Pinjam selamanya, ya.', 'Pintu nggak dikunci sih.', 'Jangan lapor Pak RT!'],
  hotel: ['Peresmian! Mana guntingnya?', 'Bintang lima, sandal jepit gratis.', 'Sekarang kalian pasti bayar mahal.'],
  bangun: ['Semen, pasir, doa.', 'Kecil dulu, nanti jadi hotel.', 'Awas cat basah!'],
  lengkap: ['Pulau ini milikku semua!', 'Tolong panggil aku Raja.', 'Selamat datang di kerajaanku.'],
  lewati: ['Nanti saja, lagi hemat.', 'Lihat-lihat dulu.', 'Kurang cocok sama fengsui-ku.'],
  tolak: ['Maaf, bukan untuk segitu.', 'Tambah nolnya satu.', 'Hahaha. Tidak.', 'Ini warisan, tahu!'],
  deal: ['Deal! Jangan nyesal ya.', 'Salaman dulu.', 'Sah, saksinya semua orang.'],
  parkir: ['Rezeki nomplok!', 'Uang siapa ini? Uangku!'],
  hidup: ['Aku kembali! Kangen?', 'Bangkit dari kasur!']
};
if (typeof module !== 'undefined') module.exports = { DAERAH, susunPapan, papanOtomatis, TINGKAT, KALI, IKON_KOTA, KARAKTER, MUSIM, KARTU, RODA, UCAP };
