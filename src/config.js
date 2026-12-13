/**
 * ============================================================
 *  KONFIGURASI WEBSITE MEGA ALUMINIUM
 *  Ubah data di file ini lalu push ke GitHub -> Cloudflare
 *  Pages akan otomatis deploy ulang.
 * ============================================================
 */
export const SITE = {
  name: 'Mega Aluminium',
  legalName: 'Mega Aluminium',
  // Domain utama (tanpa garis miring di akhir). Dipakai untuk canonical & sitemap.
  url: 'https://www.megaaluminium.co.id',
  tagline: 'Pusat Aluminium & Aksesoris Kusen',
  description:
    'Mega Aluminium menyediakan profil kusen aluminium, pintu, jendela sliding & casement, ACP, kaca, hollow, kunci, engsel dan aksesoris lengkap. Cabang Jakarta Timur, Karawang & Bogor. Konsultasi & order via WhatsApp.',
  logo: '/assets/img/logo-mega-aluminium.webp',
  locale: 'id_ID',
  lang: 'id',
};

/**
 * DATABASE PRODUK = Google Sheet.
 * Sheet harus bisa diakses "Siapa saja yang memiliki link" (Viewer).
 * Kolom yang dibaca otomatis (berdasarkan judul kolom):
 *   KODE, NAMA BARANG, DESKRIPSI, SATUAN, BERAT, STATUS
 * Kolom opsional (boleh ditambahkan kapan saja untuk override otomatisasi):
 *   KATEGORI, MEREK, WARNA
 * Produk dengan STATUS = "Disable" tidak ditampilkan.
 */
export const SHEET = {
  id: '1NJKXV1uJ63puPgenrhqyiebex8_mI5IXic2ke7-OoAo',
  gid: '0',
  // Berapa menit data sheet di-cache di server Cloudflare.
  // Perubahan di Google Sheet akan tampil di website maksimal setelah X menit.
  cacheMinutes: 10,
};

/**
 * CABANG & MARKETING
 * - phone: boleh format 08xx / +62xx / 62xx (otomatis dikonversi untuk WhatsApp)
 * - name : nama marketing yang tampil ke pengunjung. Silakan ganti dengan nama asli.
 */
export const OUTLETS = [
  {
    id: 'duren-sawit',
    name: 'Mega Aluminium Jakarta Timur',
    short: 'Jakarta Timur',
    city: 'Jakarta Timur',
    region: 'DKI Jakarta',
    postalCode: '13430',
    address:
      'Jl. Kolonel Sugiono No.17, RT.4/RW.6, Duren Sawit, Kec. Duren Sawit, Kota Jakarta Timur, DKI Jakarta 13430',
    mapsQuery: 'Mega Aluminium, Jl. Kolonel Sugiono No.17, Duren Sawit, Jakarta Timur',
    hours: '',
    marketing: [
      { name: 'Marketing 1', phone: '082130009945' },
      { name: 'Marketing 2', phone: '082123038428' },
      { name: 'Marketing 3', phone: '081294992168' },
    ],
  },
  {
    id: 'karawang',
    name: 'Mega Aluminium Karawang',
    short: 'Karawang',
    city: 'Karawang',
    region: 'Jawa Barat',
    postalCode: '41371',
    address: 'Jl. Raya Klari No.68A, Klari, Kec. Klari, Karawang, Jawa Barat 41371',
    mapsQuery: 'Mega Aluminium, Jl. Raya Klari No.68A, Klari, Karawang',
    hours: '',
    marketing: [
      { name: 'Marketing 1', phone: '085282055509' },
      { name: 'Marketing 2', phone: '085282055508' },
    ],
  },
  {
    id: 'bogor',
    name: 'Mega Aluminium Bogor',
    short: 'Bogor (Leuwiliang)',
    city: 'Kabupaten Bogor',
    region: 'Jawa Barat',
    postalCode: '16640',
    address: 'Jl. Raya Leuwiliang No.14, Cibeber I, Kec. Leuwiliang, Kabupaten Bogor, Jawa Barat 16640',
    mapsQuery: 'Mega Aluminium, Jl. Raya Leuwiliang No.14, Leuwiliang, Bogor',
    hours: '',
    marketing: [
      { name: 'Marketing 1', phone: '082124048063' },
      { name: 'Marketing 2', phone: '085183078474' },
    ],
  },
];

/** Jaringan MGI Corp — tampil di footer */
export const NETWORK = {
  title: 'Jaringan MGI Corp',
  links: [
    { name: 'MGI Corp', url: 'https://www.megagroupindonesia.co.id/' },
    { name: 'Mega Baja', url: 'https://www.megabaja.co.id/' },
    { name: 'Outlet Mega Baja', url: 'https://www.officialmegabaja.com/' },
    { name: 'Sobat Mega Baja', url: 'https://sobatmegabaja.com/' },
    { name: 'Mega Granit', url: 'https://www.megagranit.co.id/' },
    { name: 'Mega Warna', url: 'https://www.megawarna.co.id/' },
  ],
};

/** Jumlah produk per halaman di listing */
export const PAGE_SIZE = 24;
