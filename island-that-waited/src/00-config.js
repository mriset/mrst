import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

// ============================================================================
// EDITABLE GIFT CONFIGURATION — Ubah semua detail hadiah di sini!
// ============================================================================
const CONFIG = {
  // Penerima hadiah
  name: 'Hani Febiana',          // [NAME] Nama lengkap untuk ejaan kunang-kunang & surat
  nickname: 'Hani',              // [NICKNAME] 2-8 huruf, dipakai untuk mini-game huruf di Stasiun Langit
  age: 22,                       // [AGE] Lahir Juni 2005 -> Ulang tahun ke-22 di tahun 2027
  birthDate: 'Juni 2005',        // [DATE] Bulan & tahun lahir yang terukir di sampul & tiket rahasia
  from: 'Seseorang yang sangat mencintai dan menyayangimu', // [YOUR NAME] Pengirim hadiah

  // Surat pribadi dalam Bahasa Indonesia (bebas diubah, mendukung baris baru)
  letter: `Selamat ulang tahun yang ke-22, Hani Febiana.

Di hari yang istimewa ini, ada begitu banyak doa baik dan harapan tulus yang ingin kutitipkan untukmu. Pulau kecil ini kubuat sebagai pengingat bahwa di tengah dunia yang kadang terasa melelahkan, selalu ada seseorang yang sangat mencintai, menyayangi, dan tak pernah berhenti menginginkan yang terbaik untukmu.

Semoga kamu selalu diberi kesehatan, ketenangan batin, dan hati yang lapang dalam menjalani setiap hari. Semoga segala urusanmu dimudahkan, rezekimu dilapangkan dan penuh berkah, serta setiap mimpi baik yang diam-diam kamu simpan dapat terwujud satu per satu di waktu yang paling indah.

Terima kasih sudah hadir dan menjadi dirimu yang hangat, kuat, dan penuh kebaikan. Semoga langkahmu senantiasa dijaga, dijauhkan dari segala duka, dipertemukan dengan orang-orang yang tulus, dan selalu dipenuhi alasan untuk tersenyum.

Ke mana pun hidup membawamu nanti, ketahuilah bahwa aku akan selalu mendoakan segala hal yang baik dan terbaik untukmu, Hani.`,

  // Lima kartu doa & harapan (satu per pulau).
  // Isi `photo` dengan URL gambar atau data URL base64 jika ingin memakai foto asli;
  // biarkan `null` untuk ilustrasi cat air otomatis khas masing-masing pulau.
  memories: [
    {
      id: 1,
      islandKey: 'home',
      title: 'Semoga Hatimu Selalu Merasa Pulang',
      date: 'Ketenangan',
      story: 'Semoga di setiap lelah yang datang, kamu selalu punya tempat yang hangat untuk beristirahat. Semoga harimu, langkahmu, dan hatimu senantiasa dipeluk ketenangan dan rasa aman.',
      photo: null,
    },
    {
      id: 2,
      islandKey: 'tree',
      title: 'Semoga Hidupmu Mekar dengan Kebaikan',
      date: 'Kesehatan & Berkah',
      story: 'Semoga kamu selalu diberi kesehatan, umur yang penuh berkah, dan hati yang kuat. Seperti pohon agung yang terus bertumbuh, semoga hal-hal baik selalu bersemi di sekitarmu.',
      photo: null,
    },
    {
      id: 3,
      islandKey: 'water',
      title: 'Semoga Setiap Beban Mengalir Ringan',
      date: 'Kelapangan Hati',
      story: 'Semoga segala gundahmu perlahan larut seperti riak air yang tenang. Semoga hatimu selalu jernih, dijauhkan dari segala kesedihan, dan dipenuhi kedamaian setiap hari.',
      photo: null,
    },
    {
      id: 4,
      islandKey: 'windmill',
      title: 'Semoga Mimpimu Terbang Setinggi Langit',
      date: 'Langkah & Mimpi',
      story: 'Semoga segala urusanmu dimudahkan, rezekimu dilapangkan, dan setiap cita-citamu menemukan jalannya. Terbanglah setinggi yang kamu impikan—doa terbaikku selalu menyertaimu.',
      photo: null,
    },
    {
      id: 5,
      islandKey: 'station',
      title: 'Menuju Hari-Hari Penuh Kebahagiaan',
      date: 'Masa Depan Terbaik',
      story: 'Setiap huruf namamu menyalakan cahaya di pulau ini. Semoga perjalanan barumu dipenuhi keajaiban kecil, orang-orang yang tulus, dan kebahagiaan terbaik yang pantas kamu terima, Hani.',
      photo: null,
    },
  ],

  // Hal-hal favorit penerima — disembunyikan di dunia & mekar jadi kembang api!
  favorites: {
    color: '#f2a65a',            // Warna hex favorit (mewarnai pita, lentera, kincir mini, kembang api)
    colorName: 'Kuning Senja',   // Nama warna favorit dalam Bahasa Indonesia
    flower: 'Bunga Matahari',    // Nama bunga favorit
    flowerType: 'sunflower',     // Pilihan bentuk kembang api: 'sunflower' | 'sakura' | 'rose' | 'tulip' | 'starflower'
    animal: 'Kucing Oren',       // Hewan favorit (menginspirasi penjaga tidur & patung rahasia)
    food: 'Kue Stroberi',        // Makanan favorit (disembunyikan di jendela pondok & keranjang piknik)
  },

  // Satu kalimat harapan penutup
  closingWish: 'Semoga segala hal yang baik dan terbaik di dunia ini selalu menemukan jalan menuju hidupmu—hari ini, esok, dan seterusnya. Doa dan kasih sayangku akan selalu menyertaimu, Hani Febiana.',
};

// Sanitasi nickname untuk huruf mini-game (2..8 huruf kapital A-Z)
const CLEAN_NICKNAME = (CONFIG.nickname || 'KAMU')
  .toUpperCase()
  .replace(/[^A-Z0-9]/g, '')
  .slice(0, 8) || 'KAMU';

// Koordinat tetap keenam pulau dalam kepulauan melayang
const ISLANDS_META = [
  {
    index: 0,
    key: 'home',
    name: 'Padang Rumah',
    kicker: 'Bab I',
    subtitle: 'Nyalakan lentera pondok mengikuti urutan para roh hutan',
    pos: new THREE.Vector3(0, 0, 0),
    radius: 10.5,
    cameraPos: new THREE.Vector3(14.5, 11.2, 18.0),
    cameraTarget: new THREE.Vector3(0.4, 2.2, -0.5),
  },
  {
    index: 1,
    key: 'tree',
    name: 'Pohon Agung',
    kicker: 'Bab II',
    subtitle: 'Tangkap kelopak yang jatuh untuk mengisi lentera pohon',
    pos: new THREE.Vector3(-21, 2.6, -10.5),
    radius: 8.6,
    cameraPos: new THREE.Vector3(-12.5, 13.5, 6.2),
    cameraTarget: new THREE.Vector3(-21.0, 6.4, -10.5),
  },
  {
    index: 2,
    key: 'water',
    name: 'Taman Air',
    kicker: 'Bab III',
    subtitle: 'Sentuh daun teratai untuk memainkan melodi air',
    pos: new THREE.Vector3(20.5, 1.6, -11.5),
    radius: 8.8,
    cameraPos: new THREE.Vector3(27.0, 12.2, 4.8),
    cameraTarget: new THREE.Vector3(20.5, 2.4, -11.5),
  },
  {
    index: 3,
    key: 'windmill',
    name: 'Bukit Kincir',
    kicker: 'Bab IV',
    subtitle: 'Usap ke atas untuk menciptakan angin dan menerbangkan layang-layang',
    pos: new THREE.Vector3(17.5, 4.0, 14.5),
    radius: 8.6,
    cameraPos: new THREE.Vector3(29.0, 13.4, 28.5),
    cameraTarget: new THREE.Vector3(17.5, 6.8, 14.5),
  },
  {
    index: 4,
    key: 'station',
    name: 'Stasiun Langit',
    kicker: 'Bab V',
    subtitle: `Kumpulkan huruf untuk mengeja ${CLEAN_NICKNAME} dan menyalakan kereta`,
    pos: new THREE.Vector3(-18.5, 1.5, 13.5),
    radius: 8.6,
    cameraPos: new THREE.Vector3(-28.5, 11.4, 28.0),
    cameraTarget: new THREE.Vector3(-18.5, 4.2, 13.5),
  },
  {
    index: 5,
    key: 'peak',
    name: 'Puncak Bintang',
    kicker: 'Bab VI · Puncak',
    subtitle: 'Observatorium tersembunyi tempat semua bintang merayakanmu',
    pos: new THREE.Vector3(0, 11.2, -26.5),
    radius: 9.2,
    cameraPos: new THREE.Vector3(12.2, 19.6, -12.8),
    cameraTarget: new THREE.Vector3(0, 13.4, -26.5),
  },
];
