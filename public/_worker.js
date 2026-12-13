/**
 * Mega Aluminium — Cloudflare Pages _worker.js (file hasil gabungan, dibuat oleh dev/build-worker.rb)
 * JANGAN edit file ini langsung — edit file di folder src/ (mis. src/config.js).
 * File ini dibuat ulang otomatis oleh GitHub Actions setiap ada perubahan.
 */

/* ===================== src/config.js ===================== */

/**
 * ============================================================
 *  KONFIGURASI WEBSITE MEGA ALUMINIUM
 *  Ubah data di file ini lalu push ke GitHub -> Cloudflare
 *  Pages akan otomatis deploy ulang.
 * ============================================================
 */
const SITE = {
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
const SHEET = {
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
const OUTLETS = [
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
const NETWORK = {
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
const PAGE_SIZE = 24;


/* ===================== public/assets/js/shared.js ===================== */

/**
 * Modul bersama (dipakai di server Cloudflare & di browser):
 * util, ilustrasi SVG produk, kartu produk, pencarian, link WhatsApp.
 */

const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function slugify(s) {
  return String(s)
    .toLowerCase()
    .replace(/["”“]/g, ' inch ')
    .replace(/\+/g, ' ')
    .replace(/&/g, ' dan ')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');
}

/* ------------------------------ Warna ------------------------------ */
const PALETTE = {
  putih: ['#fbfbfa', '#e9ebee', '#b9bfc8'],
  hitam: ['#5f6672', '#30353d', '#121418'],
  coklat: ['#9a6a45', '#6b4529', '#3e2716'],
  silver: ['#eef1f5', '#c3cad3', '#7e8895'],
  abu: ['#b4bac2', '#8a919b', '#565d67'],
  kayu: ['#c48d5a', '#9a6534', '#5e3b1d'],
  ebony: ['#6a5040', '#43312a', '#241913'],
  champagne: ['#efe2c4', '#d4bf91', '#9c875a'],
  gold: ['#f6dc84', '#d4ab3a', '#8f6d14'],
  cream: ['#fbf3df', '#ece0c0', '#b8a77f'],
  merah: ['#f0645c', '#d02c25', '#821510'],
  hijau: ['#6fcf8f', '#2f9a57', '#17592f'],
  kuning: ['#ffe27a', '#f0c024', '#9c7a06'],
  biru: ['#6aa1f0', '#2b62c4', '#163a7c'],
  oranye: ['#ffad66', '#f0782a', '#a2470d'],
  ungu: ['#e7a3d8', '#b45fa3', '#6f2f63'],
  kaca: ['#e6f6fb', '#bfe3ef', '#7fb6c9'],
  riben: ['#7d8a95', '#4f5d69', '#2a343d'],
};
const swatch = (key) => (PALETTE[key] || PALETTE.silver)[1];

/* ------------------------- Ilustrasi produk ------------------------- */
// Penampang profil aluminium (koordinat 0..70). Diekstrusi jadi batang 3D.
const PROFILES = {
  tiang: 'M0 0H44V70H0Z M6 6V64H38V6Z M44 18h9v5h-9z M44 47h9v5h-9z',
  tiangkait: 'M0 0H40V70H0Z M6 6V64H34V6Z M40 8h16v22h-6V14H40z',
  tiangsirip: 'M0 0H42V70H0Z M6 6V64H36V6Z M42 10h12v4H42z M42 22h12v4H42z M42 44h12v4H42z M42 56h12v4H42z',
  mahkota: 'M0 70V24L12 34L23 12L35 30L47 12L58 34L70 24V70Z M8 62V44H62V62Z',
  kusen: 'M0 12H70V60H0Z M6 18V54H64V18Z M10 0h6v12h-6z M54 0h6v12h-6z',
  kusenz: 'M0 16H54V70H0Z M6 22V64H48V22Z M38 0h32v6H44v10h-6z',
  openbek: 'M0 0H22V8H10V60H60V8H48V0H70V70H0Z',
  tutup: 'M0 26H70V40H0Z M9 40h6v16H9z M55 40h6v16h-6z',
  ambang: 'M0 48H70V70H0Z M6 54V64H64V54Z M14 26h6v22h-6z M42 26h6v22h-6z',
  rel: 'M0 52H70V70H0Z M12 30h7v22h-7z M46 30h7v22h-7z M26 40h18v12H26z',
  pentokan: 'M0 0h14v70H0z M14 30h36v10H14z M50 0h14v70H50z',
  casement: 'M0 0H48V20H70V70H22V50H0Z M6 6V44H28V64H64V26H42V6Z',
  gunung: 'M0 70V30L35 0L70 30V70Z M8 62V34L35 11L62 34V62Z',
  glassbead: 'M0 26H60V38H12V64H0Z',
  stoper: 'M0 52H70V64H0Z M29 8H41V52H29Z',
  spandrel: 'M0 20H70V50H0Z M6 26V44H32V26Z M38 26V44H64V26Z',
  jalusi: 'M0 48L46 8H70V18H50L12 56H0Z',
  ornamen: 'M0 0H70V70H0Z M35 10a25 25 0 1 0 0.01 0Z M35 22a13 13 0 1 1 -0.01 0Z',
  hollow: 'M0 10H70V60H0Z M7 17V53H63V17Z',
  siku: 'M0 0H12V58H70V70H0Z',
  lisu: 'M0 8H12V58H58V8H70V70H0Z',
  pipa: 'M35 0a35 35 0 1 0 0.01 0Z M35 9a26 26 0 1 0 0.01 0Z',
};

function mix(a, b, t) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

function extruded(path, pal, id) {
  const steps = 60, dx = 1.6, dy = -0.93, bands = 10;
  let copies = '';
  // belakang (gelap) -> depan (lebih terang) = kesan kedalaman; dikelompokkan per pita warna agar HTML ringkas
  for (let b = bands - 1; b >= 0; b--) {
    const c = mix(pal[1], pal[2], 0.15 + 0.75 * ((b + 1) / bands));
    let g = '';
    for (let i = Math.round(((b + 1) * steps) / bands); i > Math.round((b * steps) / bands); i--) {
      g += `<use href="#${id}" x="${(i * dx).toFixed(1)}" y="${(i * dy).toFixed(1)}"/>`;
    }
    copies += `<g fill="${c}" stroke="${c}">${g}</g>`;
  }
  return `<defs><path id="${id}" d="${path}" fill-rule="evenodd"/>
<linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${pal[0]}"/><stop offset="1" stop-color="${pal[1]}"/></linearGradient></defs>
<ellipse cx="120" cy="150" rx="92" ry="9" fill="#0b1f4a" opacity=".08"/>
<g transform="translate(50 74)">
<g stroke-width="2.2" stroke-linejoin="round">${copies}</g>
<use href="#${id}" fill="url(#${id}g)" stroke="${pal[2]}" stroke-width="1.2"/>
</g>`;
}

function flat(shape, pal, id) {
  const [l, m, d] = pal;
  const shadow = `<ellipse cx="120" cy="152" rx="80" ry="8" fill="#0b1f4a" opacity=".08"/>`;
  const grad = `<defs><linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${l}"/><stop offset="1" stop-color="${m}"/></linearGradient></defs>`;
  const G = `url(#${id}g)`;
  switch (shape) {
    case 'acp':
      return grad + shadow +
        `<g stroke="${d}" stroke-width="1.2" stroke-linejoin="round">
<path d="M46 118L150 136L196 102L92 86Z" fill="#c3cad3"/><path d="M46 118v6L150 142v-6Z" fill="#9aa3ae"/><path d="M150 136v6l46-34v-6Z" fill="#7e8895"/>
<path d="M50 98L154 116L200 82L96 66Z" fill="${G}"/><path d="M50 98v7L154 123v-7Z" fill="#b0b8c2"/><path d="M154 116v7l46-34v-7Z" fill="#8f98a4"/>
<path d="M54 76L158 94L204 60L100 44Z" fill="${G}"/><path d="M54 76v7L158 101v-7Z" fill="#c3cad3"/><path d="M158 94v7l46-34v-7Z" fill="#9aa3ae"/>
</g><path d="M76 72L150 85" stroke="#fff" stroke-width="3" opacity=".45" stroke-linecap="round"/>`;
    case 'kaca':
      return `<defs><linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${l}" stop-opacity=".95"/><stop offset="1" stop-color="${m}" stop-opacity=".8"/></linearGradient></defs>` + shadow +
        `<path d="M70 30L178 46V150L70 134Z" fill="url(#${id}g)" stroke="${d}" stroke-width="1.5"/><path d="M178 46l8-4v104l-8 4Z" fill="${d}" opacity=".5"/>
<path d="M88 52l30 4M88 64l58 8M150 118l16 2" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>`;
    case 'kunci':
      return grad + shadow +
        `<rect x="96" y="30" width="44" height="116" rx="8" fill="${G}" stroke="${d}" stroke-width="1.5"/>
<rect x="104" y="40" width="28" height="96" rx="5" fill="none" stroke="${d}" stroke-opacity=".35"/>
<circle cx="118" cy="66" r="11" fill="${m}" stroke="${d}" stroke-width="1.5"/><path d="M118 66h66a9 9 0 0 1 0 18h-58" fill="${G}" stroke="${d}" stroke-width="1.5"/>
<circle cx="118" cy="114" r="7" fill="${d}"/><rect x="116" y="114" width="4" height="12" rx="2" fill="${d}"/>`;
    case 'handle':
      return grad + shadow +
        `<rect x="70" y="40" width="30" height="100" rx="10" fill="${G}" stroke="${d}" stroke-width="1.5"/>
<circle cx="85" cy="70" r="12" fill="${m}" stroke="${d}" stroke-width="1.5"/><path d="M85 62h86a10 10 0 0 1 0 20H95" fill="${G}" stroke="${d}" stroke-width="1.5"/>`;
    case 'pullhandle':
      return grad + shadow +
        `<rect x="140" y="20" width="16" height="128" rx="8" fill="${G}" stroke="${d}" stroke-width="1.5"/>
<rect x="100" y="38" width="40" height="10" rx="3" fill="${m}" stroke="${d}"/><rect x="100" y="120" width="40" height="10" rx="3" fill="${m}" stroke="${d}"/>
<rect x="86" y="26" width="14" height="116" rx="3" fill="#c3cad3" stroke="#7e8895"/>`;
    case 'rambuncis':
      return grad + shadow +
        `<rect x="56" y="70" width="110" height="34" rx="5" fill="${G}" stroke="${d}" stroke-width="1.5"/>
<rect x="40" y="80" width="150" height="14" rx="7" fill="${m}" stroke="${d}" stroke-width="1.5"/>
<rect x="104" y="46" width="12" height="38" rx="6" fill="${G}" stroke="${d}" stroke-width="1.5"/>
<circle cx="70" cy="87" r="3" fill="${d}"/><circle cx="152" cy="87" r="3" fill="${d}"/>`;
    case 'closer':
      return grad + shadow +
        `<rect x="40" y="70" width="110" height="40" rx="10" fill="${G}" stroke="${d}" stroke-width="1.5"/>
<path d="M140 80L190 58" stroke="${d}" stroke-width="10" stroke-linecap="round"/><path d="M190 58L200 96" stroke="${m}" stroke-width="9" stroke-linecap="round"/>
<circle cx="140" cy="80" r="8" fill="${d}"/>`;
    case 'engsel':
      return grad + shadow +
        `<rect x="60" y="34" width="54" height="112" rx="4" fill="${G}" stroke="${d}" stroke-width="1.5"/>
<rect x="124" y="34" width="54" height="112" rx="4" fill="${G}" stroke="${d}" stroke-width="1.5"/>
<rect x="111" y="30" width="16" height="120" rx="8" fill="${m}" stroke="${d}" stroke-width="1.5"/>
${[58, 90, 122].map((y) => `<circle cx="87" cy="${y}" r="5" fill="${d}" opacity=".6"/><circle cx="151" cy="${y}" r="5" fill="${d}" opacity=".6"/>`).join('')}`;
    case 'roda':
      return grad + shadow +
        `<path d="M70 40H170V96H70Z" fill="${G}" stroke="${d}" stroke-width="1.5"/>
<circle cx="120" cy="104" r="34" fill="#3a3f47"/><circle cx="120" cy="104" r="22" fill="${m}" stroke="${d}" stroke-width="1.5"/><circle cx="120" cy="104" r="6" fill="${d}"/>`;
    case 'braket':
      return grad + shadow +
        `<path d="M60 40H86V120H180V146H60Z" fill="${G}" stroke="${d}" stroke-width="1.5" stroke-linejoin="round"/>
<circle cx="73" cy="64" r="5" fill="${d}"/><circle cx="73" cy="96" r="5" fill="${d}"/><circle cx="118" cy="133" r="5" fill="${d}"/><circle cx="152" cy="133" r="5" fill="${d}"/>`;
    case 'kasa': {
      let mesh = '';
      for (let x = 82; x < 172; x += 8) mesh += `<path d="M${x} 34V146"/>`;
      for (let y = 42; y < 146; y += 8) mesh += `<path d="M74 ${y}H170"/>`;
      return grad + shadow +
        `<rect x="66" y="26" width="112" height="128" rx="3" fill="${G}" stroke="${d}" stroke-width="1.5"/>
<rect x="76" y="36" width="92" height="108" fill="#dfe6ee"/><g stroke="#8a95a3" stroke-width=".8" opacity=".7">${mesh}</g>`;
    }
    case 'sealant':
      return grad + shadow +
        `<rect x="50" y="78" width="120" height="44" rx="8" fill="${G}" stroke="${d}" stroke-width="1.5"/>
<rect x="76" y="80" width="56" height="40" fill="#fff" opacity=".85"/><rect x="82" y="92" width="36" height="5" rx="2" fill="#1d3f91"/><rect x="82" y="102" width="26" height="4" rx="2" fill="#e1251b"/>
<path d="M170 88h14l26 8v8l-26 8h-14Z" fill="#e9ebee" stroke="#7e8895" stroke-width="1.5"/><rect x="40" y="84" width="10" height="32" rx="3" fill="${d}"/>`;
    case 'karet':
      return shadow +
        `<g fill="none" stroke="${d}" stroke-width="7">
<ellipse cx="120" cy="94" rx="70" ry="40"/><ellipse cx="120" cy="94" rx="54" ry="30" stroke="${m}"/><ellipse cx="120" cy="94" rx="38" ry="20"/></g>`;
    case 'sekrup':
      return grad + shadow +
        `<path d="M70 70h30v40H70Z" fill="${G}" stroke="${d}" stroke-width="1.5"/>
<path d="M100 80H180L196 90L180 100H100Z" fill="${m}" stroke="${d}" stroke-width="1.5"/>
<g stroke="${d}" stroke-width="2">${[112, 126, 140, 154, 168].map((x) => `<path d="M${x} 78l-6 24"/>`).join('')}</g>`;
    case 'perkakas':
      return grad + shadow +
        `<path d="M50 112L150 72H176L196 84L176 92H150L70 126Z" fill="#dfe6ee" stroke="#7e8895" stroke-width="1.5"/>
<path d="M40 104L120 74L132 96L52 128Z" fill="#1d3f91" stroke="#0b1f4a" stroke-width="1.5"/><path d="M56 112L116 90" stroke="#e1251b" stroke-width="4"/>`;
    case 'etalase':
      return grad + shadow +
        `<rect x="56" y="30" width="128" height="120" rx="3" fill="#e6f6fb" stroke="${d}" stroke-width="5"/>
<path d="M56 70H184M56 110H184M120 30V150" stroke="${m}" stroke-width="4"/>
<path d="M68 42l20 3M128 82l22 3" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`;
    default:
      return grad + shadow +
        `<path d="M70 60L120 40L170 60V120L120 140L70 120Z" fill="${G}" stroke="${d}" stroke-width="1.5"/>
<path d="M70 60L120 80L170 60M120 80V140" fill="none" stroke="${d}" stroke-width="1.5"/>`;
  }
}

let _uid = 0;
/** Ilustrasi SVG untuk produk/kategori. */
function illustration(shape, colorKey, opts = {}) {
  const pal = PALETTE[colorKey] || PALETTE.silver;
  const id = 'i' + (opts.uid || (++_uid).toString(36) + Math.random().toString(36).slice(2, 6));
  const body = PROFILES[shape] ? extruded(PROFILES[shape], pal, id) : flat(shape, pal, id);
  const label = opts.label ? ` role="img" aria-label="${esc(opts.label)}"` : ' aria-hidden="true"';
  return `<svg viewBox="0 0 240 180" xmlns="http://www.w3.org/2000/svg" class="illus"${label}>${body}</svg>`;
}

/* --------------------------- Kartu produk --------------------------- */
function productCard(p, typeName) {
  const meta = [p.colorLabel, p.satuan].filter(Boolean).join(' · ');
  return `<a class="pcard" href="/sku/${esc(p.slug)}">
<div class="pcard-media">${illustration(p.shape, p.color, { label: p.name })}${p.isNew ? '<span class="tag-new">Baru</span>' : ''}</div>
<div class="pcard-body">
<div class="pcard-eyebrow">${[p.brand !== 'Lainnya' ? p.brand : '', typeName].filter(Boolean).map(esc).join(' · ')}</div>
<h3 class="pcard-title">${esc(p.name)}</h3>
<div class="pcard-meta">${p.color ? `<span class="dot" style="background:${swatch(p.color)}"></span>` : ''}<span>${esc(meta || '—')}</span></div>
<div class="pcard-foot"><span class="pcard-code">${esc(p.kode)}</span><span class="pcard-cta">Detail<svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true"><path d="M7 4l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2"/></svg></span></div>
</div></a>`;
}

/* ------------------------------ Pencarian ------------------------------ */
const SYN = { putih: 'white', hitam: 'black', coklat: 'brown', abu: 'grey', silver: 'ca', perak: 'silver', kusen: 'kusen', engsel: 'engsel' };
function normalize(s) {
  return String(s || '').toLowerCase().replace(/["”“]/g, ' inch ').replace(/[^a-z0-9]+/g, ' ').trim();
}
function haystack(p, typeName, catName) {
  return normalize([p.name, p.kode, p.brand, typeName, catName, p.colorLabel, p.satuan, p.desc].join(' '));
}
function matchQuery(hay, q) {
  const terms = normalize(q).split(' ').filter(Boolean);
  return terms.every((t) => hay.includes(t) || (SYN[t] && hay.includes(SYN[t])));
}

/* ------------------------------ WhatsApp ------------------------------ */
function waNumber(phone) {
  let n = String(phone).replace(/\D/g, '');
  if (n.startsWith('0')) n = '62' + n.slice(1);
  else if (n.startsWith('8')) n = '62' + n;
  return n;
}
function waLink(phone, text) {
  return `https://wa.me/${waNumber(phone)}?text=${encodeURIComponent(text)}`;
}
function formatPhone(phone) {
  const n = String(phone).replace(/\D/g, '');
  return n.replace(/^(\d{4})(\d{4})(\d+)$/, '$1-$2-$3');
}


/* ===================== public/assets/js/filter.js ===================== */

/**
 * Logika filter & facet — dipakai server (render awal, SEO) dan browser (filter instan).
 */
/** f = { q, cat, type:[], brand:[], color:[], sort } ; scope = { cat?, type?, brand? } */
function applyFilters(products, f, names, scope = {}, skip = '') {
  const out = [];
  const q = (f.q || '').trim();
  for (const p of products) {
    if (scope.cat && p.cat !== scope.cat) continue;
    if (scope.type && p.type !== scope.type) continue;
    if (scope.brand && p.brand !== scope.brand) continue;
    if (skip !== 'cat' && f.cat && p.cat !== f.cat) continue;
    if (skip !== 'type' && f.type && f.type.length && !f.type.includes(p.type)) continue;
    if (skip !== 'brand' && f.brand && f.brand.length && !f.brand.includes(p.brand)) continue;
    if (skip !== 'color' && f.color && f.color.length && !f.color.includes(p.color)) continue;
    if (q) {
      const hay = p._h || (p._h = haystack(p, names.types[p.type], names.cats[p.cat]));
      if (!matchQuery(hay, q)) continue;
    }
    out.push(p);
  }
  return out;
}

function sortProducts(list, sort) {
  const a = list.slice();
  if (sort === 'za') a.sort((x, y) => y.name.localeCompare(x.name, 'id'));
  else if (sort === 'baru') a.sort((x, y) => (y.isNew - x.isNew) || x.name.localeCompare(y.name, 'id'));
  else if (sort === 'kode') a.sort((x, y) => x.kode.localeCompare(y.kode));
  return a;
}

/** Hitung jumlah per facet (masing-masing mengabaikan filternya sendiri) */
function facets(products, f, names, scope) {
  const count = (key, skip) => {
    const m = {};
    for (const p of applyFilters(products, f, names, scope, skip)) if (p[key]) m[p[key]] = (m[p[key]] || 0) + 1;
    return m;
  };
  return { cat: count('cat', 'cat'), type: count('type', 'type'), brand: count('brand', 'brand'), color: count('color', 'color') };
}


/* ===================== src/catalog.js ===================== */

/**
 * Mengubah CSV Google Sheet menjadi katalog terstruktur:
 * kategori, jenis produk (type), merek, warna — semua dikelompokkan otomatis
 * dari NAMA BARANG.
 */
/* ----------------------------- CSV parser ----------------------------- */
function parseCSV(text) {
  const rows = [];
  let row = [], field = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; } else q = false;
      } else field += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); rows.push(row); row = []; field = '';
    } else field += c;
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  return rows;
}

/* ------------------------------ Kategori ------------------------------ */
const CATEGORIES = [
  { slug: 'profil-kusen', name: 'Profil Kusen Aluminium', short: 'Kusen 3" & 4"', shape: 'kusen',
    intro: 'Profil kusen aluminium 3 inci dan 4 inci: Z polos, M polos, openbek, tutup rata, tutup Z/M hingga versi skrup. Tersedia berbagai merek dan warna untuk rumah, ruko maupun proyek.' },
  { slug: 'profil-pintu', name: 'Profil Pintu Aluminium', short: 'Tiang, ambang & stoper', shape: 'tiang',
    intro: 'Profil pintu aluminium: tiang polos, tiang sirip/karet, tiang kaca, tiang engsel, ambang bawah, stoper hingga tutup got untuk pintu swing dan pintu kaca.' },
  { slug: 'profil-jendela-sliding', name: 'Profil Jendela Sliding', short: 'Rel, pentokan & ambang', shape: 'rel',
    intro: 'Profil jendela dan pintu sliding: tiang polos, tiang kait, ambang atas, ambang bawah, pentokan, rel atas dan rel bawah — seri ekonomi hingga premium.' },
  { slug: 'profil-jendela-casement', name: 'Profil Jendela Casement', short: 'Daun, gunung & glass bead', shape: 'casement',
    intro: 'Profil jendela casement: daun jendela, casement gunung, glass bead dan stoper casement untuk jendela buka-tutup yang rapat dan rapi.' },
  { slug: 'jalusi-spandrel-ornamen', name: 'Jalusi, Spandrel & Ornamen', short: 'Ventilasi & dekoratif', shape: 'jalusi',
    intro: 'Jalusi (louver), U jalusi, spandrel single/double, tiang mahkota dan ornamen aluminium untuk ventilasi, partisi dan aksen dekoratif.' },
  { slug: 'hollow-siku-pipa', name: 'Hollow, Siku, Lis & Pipa', short: 'Profil serbaguna', shape: 'hollow',
    intro: 'Hollow aluminium berbagai ukuran, siku, lis U, gepeng, pipa dan plat aluminium — profil serbaguna untuk rangka, partisi, plafon dan finishing.' },
  { slug: 'etalase-kitchen-set', name: 'Profil Etalase & Kitchen Set', short: 'Showcase & kabinet', shape: 'etalase',
    intro: 'Profil etalase/showcase dan frame kitchen set aluminium: rel H, M, U, openbek etalase, frame + handle kitchen set.' },
  { slug: 'acp', name: 'ACP (Aluminium Composite Panel)', short: 'Panel fasad & interior', shape: 'acp',
    intro: 'ACP 3mm & 4mm (PE, PV, PVDF) merek Alcopan, Seven, Marks, Tajima, MC Bond, Mega Panel dan lainnya — untuk fasad, signage, kanopi dan interior.' },
  { slug: 'kaca', name: 'Kaca', short: 'Kaca polos & riben', shape: 'kaca',
    intro: 'Kaca polos dan kaca riben berbagai ketebalan dan ukuran lembar untuk jendela, pintu, etalase dan partisi.' },
  { slug: 'kunci-handle', name: 'Kunci & Handle', short: 'Kunci, handle, rambuncis', shape: 'kunci',
    intro: 'Kunci pintu aluminium, kunci + handle, pull handle, rambuncis, mortise, silinder, flush bolt, door closer dan hardware pintu lainnya.' },
  { slug: 'engsel-roda', name: 'Engsel, Roda & Fitting', short: 'Engsel, roda sliding', shape: 'engsel',
    intro: 'Engsel pintu & jendela (stainless, nilon, casement, expanda), roda sliding, roda etalase, kupingan dan braket.' },
  { slug: 'kasa-amplimesh', name: 'Kasa Nyamuk & Amplimesh', short: 'Pintu & jendela kasa', shape: 'kasa',
    intro: 'Amplimesh dan kasa nyamuk aluminium berbagai ukuran untuk pintu dan jendela agar rumah bebas nyamuk tanpa mengurangi sirkulasi udara.' },
  { slug: 'sealant-karet-aksesoris', name: 'Sealant, Karet & Aksesoris', short: 'Sealant, karet, sekrup', shape: 'sealant',
    intro: 'Sealant netral, karet kaca, bulu mohair, sekrup, paku rivet dan aksesoris pemasangan aluminium lainnya.' },
  { slug: 'perkakas', name: 'Perkakas & Alat Potong', short: 'Cutter & mesin', shape: 'perkakas',
    intro: 'Perkakas pendukung instalasi aluminium dan kaca: pisau potong kaca, mata cutter, mesin dan alat bantu lainnya.' },
  { slug: 'lainnya', name: 'Produk Lainnya', short: 'Aksesoris lainnya', shape: 'box',
    intro: 'Produk aluminium dan aksesoris lainnya yang tersedia di Mega Aluminium.' },
];
const CAT_BY_SLUG = Object.fromEntries(CATEGORIES.map((c) => [c.slug, c]));

/* Aturan kategori — urutan penting (yang lebih spesifik di atas). */
const CAT_RULES = [
  ['perkakas', /\b(MATA (CUTTER|BOR|OBENG)|PISAU|MESIN|MASKING)\b/],
  ['acp', /\bACP|ALCOPAN|ALOCPAN|MC BOND|MEGA PANEL|TOP PANEL/],
  ['etalase-kitchen-set', /KITCHEN|SHOWCASE|ETALASE|\bREIL [HMU]\b|^4106\b/],
  ['kunci-handle', /\bKUNCI|HANDLE|RAMBUNCIS|MORTISE|CILINDER|CYLINDER|CAMLOCK|PUSLOK|FLASH ?BOLT|FLUSH ?BOLT|DOOR CLOSER|KOP KACA|GAGANG|BODY PELOR|\bTEROT/],
  ['engsel-roda', /^ENGSEL|(?<!TIANG )ENGSEL|\bRODA\b|KUPINGAN|BRAKET|FLOOR HINGE|^FLOOR/],
  ['kasa-amplimesh', /AMPLIMESH|\bKASA\b/],
  ['sealant-karet-aksesoris', /SEAL[AE]NT|^KARET|\bKARET \d|BULU|^SKRUP|^PAKU|RIVET|TAPING/],
  ['kaca', /^KACA\b/],
  ['hollow-siku-pipa', /HOLLOW?|\bHL\b|PROFIL (H|U|OMEGA)\b|LIS (H|OMEGA)|^U (\d|GARIS)|^SIKU|\bSIKU\b|\bLISH?\b|^PIPA|\bPIPA\b|GEPENG|U GARIS|OMEGA|^PLAT|SPIGOT|BORDES|REL ALUMINIUM|HOLESHOW/],
  ['jalusi-spandrel-ornamen', /JAL?U?SI\b|SPANDREL|SAPNDREL|ORNAMEN|DAUN VARIASI|MAHKOTA/],
  ['profil-jendela-casement', /CASE?M[AE]N|CESM[AE]N|CASMEN|CSEMENT|SEMENT KOTAK|\b1827\b|GLAS+ ?BE+A?D|GLASPIT|\b1825\b|\b1826\b|\b1828\b|INKALUM1828|\b8309\b|STOPER CESMENT/],
  ['profil-pintu', /ESPANDA|EXPANDA|DOOR ?J[AE]M|TIANG (POLOS|SIRIP|KARET|KACA|ENGSEL)? ?(B\b|\d)|TIANG SIRIP|TIANG KARET|TIANG KACA|TIANG ENGSEL|PINTU|DOOR JAM|STOP+ER|TUTUP GOT|SOPER|HOLLO GOT|\b0489\b|\b0490\b|\b0491\b|\b0492\b|\b5705\b|\b57012\b|\b2000\b|\b2002\b|\b2005\b|\b0495\b|\b2398\b|\b8130\b|\b5564\b|\b5565\b/],
  ['profil-jendela-sliding', /TIANG MOHER|EKONOMI|SLI?[DE]ING|TIANG KAIT|PENTOKAN|\bREL (ATAS|BAWAH|SAMPING)|AMBANG|TIANG POLOS|\b0?3[5-9]\b|\b040\b|\b0668\b|\b90[5-9]\d\b|\b910\d\b|^A-0/],
  ['profil-kusen', /\bZ ?(POLOS|SKRUP|SEKRUP)|\bM ?(POLOS|S?E?KRUP)|OPENBEK|TUTUP|KUSEN|\b0?41[1-5]\b|\b042[89]\b|\b055[4-9]\b|\b056[0-2]\b|\b6041\d|\b6042\d|\b6055\d|\b6056\d|E-?6056|E-?0562|^E-?05/],
];

/* Jenis produk (dipakai untuk halaman /produk/{jenis}) */
const TYPES = [
  ['kunci-handle-set', 'Kunci + Handle', /KUNCI ?\+ ?HANDLE/],
  ['frame-kitchen-set', 'Frame Kitchen Set', /KITCHEN/],
  ['rel-showcase', 'Rel Etalase / Showcase', /SHOWCASE|ETALASE|\bREIL\b|^4106/],
  ['tiang-polos', 'Tiang Polos', /TIANG POLOS|9055 TIANG|\b0490 TIANG KACA/],
  ['tiang-kait', 'Tiang Kait', /TIANG KAIT/],
  ['tiang-moher', 'Tiang Moher', /TIANG MOHER/],
  ['expanda', 'Profil Pintu Expanda', /(TIANG|FRAME|PROFIL).*(ESPANDA|EXPANDA)/],
  ['tiang-sirip', 'Tiang Sirip / Karet', /TIANG (SIRIP|KARET)/],
  ['tiang-kaca', 'Tiang Kaca', /TIANG KACA/],
  ['tiang-engsel', 'Tiang Engsel', /TIANG ENGSEL/],
  ['tiang-mahkota', 'Tiang Mahkota', /MAHKOTA/],
  ['ambang-atas', 'Ambang Atas', /AMBANG ATAS/],
  ['ambang-bawah', 'Ambang Bawah', /AMBANG BAWAH/],
  ['pentokan', 'Pentokan', /PENTOKAN/],
  ['rel-atas', 'Rel Atas', /REL ATAS/],
  ['rel-bawah', 'Rel Bawah', /REL BAWAH/],
  ['rel-samping', 'Rel Samping', /REL SAMPING/],
  ['u-jalusi', 'U Jalusi', /U JAL?U?SI/],
  ['jalusi', 'Jalusi', /JAL?U?SI\b/],
  ['spandrel', 'Spandrel', /SPANDREL|SAPNDREL/],
  ['ornamen', 'Ornamen', /ORNAMEN|DAUN VARIASI/],
  ['casement-kotak', 'Casement Kotak', /SEMENT KOTAK|CASEMENT KOTAK|\b1827\b/],
  ['daun-casement', 'Daun Jendela Casement', /DAUN (JENDELA )?C|\b1826\b/],
  ['casement-gunung', 'Casement Gunung', /GUNU?N?G|\b1825\b/],
  ['glass-bead', 'Glass Bead', /GLAS+ ?BE+A?D|GLAS+PIT|\b1828\b/],
  ['tutup-got', 'Tutup Got', /TUTUP GOT|HOLLO GOT|SOPER/],
  ['stoper', 'Stoper', /STOP+ER/],
  ['door-jam', 'Door Jam', /DOOR ?J[AE]M/],
  ['z-skrup', 'Kusen Z Skrup', /\bZ ?S?E?KRUP/],
  ['m-skrup', 'Kusen M Skrup', /\bM ?S?E?KRUP/],
  ['openbek-skrup', 'Openbek Skrup', /OPENBEK S?E?KRUP/],
  ['z-polos', 'Kusen Z Polos', /\bZ ?POLOS/],
  ['m-polos', 'Kusen M Polos', /\bM ?POLOS/],
  ['openbek-polos', 'Openbek Polos', /OPENBEK/],
  ['tutup-rata', 'Tutup Rata', /[TR]UTUP RATA/],
  ['tutup-z', 'Tutup Z', /[TR]UTUP (KUSEN )?Z/],
  ['tutup-m', 'Tutup M', /TUTUP ?M/],
  ['kusen-lengkung', 'Kusen Lengkung', /LENGKUNG/],
  ['pintu-polos', 'Profil Pintu', /PINTU/],
  ['hollow', 'Hollow Aluminium', /HOLLOW?|\bHL\b/],
  ['siku', 'Siku Aluminium', /SIKU/],
  ['lis-u', 'Lis U & Gepeng', /\bLISH?\b|U GARIS|GEPENG|OMEGA|REL ALUMINIUM|PROFIL [HU]\b|^U \d/],
  ['pipa', 'Pipa Aluminium', /PIPA|SPIGOT/],
  ['plat-aluminium', 'Plat Aluminium', /^PLAT SHEET|BORDES/],
  ['acp-4mm', 'ACP 4mm', /ACP.*4 ?MM|4 ?MM.*ACP|ACP SEVEN|PVDF/],
  ['acp-3mm', 'ACP 3mm', /ACP|PANEL|ALCOPAN/],
  ['kaca', 'Kaca Lembaran', /^KACA/],
  ['pull-handle', 'Pull Handle', /PULL HANDLE|FULL HANDLE/],
  ['handle', 'Handle', /HANDLE|GAGANG/],
  ['rambuncis', 'Rambuncis', /RAMBUNCIS/],
  ['kunci', 'Kunci', /KUNCI|MORTISE|CILINDER|CYLINDER|CAMLOCK|PUSLOK|BODY PELOR/],
  ['flush-bolt', 'Flush Bolt', /FLASH|FLUSH/],
  ['door-closer', 'Door Closer', /DOOR CLOSER/],
  ['engsel', 'Engsel', /ENGSEL|FLOOR/],
  ['roda', 'Roda Sliding & Etalase', /RODA/],
  ['kupingan', 'Kupingan & Braket', /KUPINGAN|BRAKET/],
  ['amplimesh', 'Amplimesh', /AMPLIMESH/],
  ['kasa-nyamuk', 'Kasa Nyamuk', /KASA/],
  ['sealant', 'Sealant', /SEAL[AE]NT/],
  ['karet', 'Karet & Bulu', /KARET|BULU/],
  ['sekrup-rivet', 'Sekrup & Rivet', /SKRUP|PAKU|RIVET|TAPING/],
];

/* Shape ilustrasi per jenis */
const TYPE_SHAPE = {
  'tiang-polos': 'tiang', 'tiang-kait': 'tiangkait', 'tiang-sirip': 'tiangsirip', 'tiang-kaca': 'tiang',
  'tiang-engsel': 'tiang', 'tiang-mahkota': 'mahkota', 'ambang-atas': 'ambang', 'ambang-bawah': 'ambang',
  pentokan: 'pentokan', 'rel-atas': 'rel', 'rel-bawah': 'rel', 'rel-samping': 'rel', 'u-jalusi': 'lisu',
  jalusi: 'jalusi', spandrel: 'spandrel', ornamen: 'ornamen', 'daun-casement': 'casement',
  'casement-gunung': 'gunung', 'glass-bead': 'glassbead', 'tutup-got': 'tutup', stoper: 'stoper',
  'door-jam': 'kusen', 'z-skrup': 'kusenz', 'm-skrup': 'kusen', 'openbek-skrup': 'openbek',
  'z-polos': 'kusenz', 'm-polos': 'kusen', 'openbek-polos': 'openbek', 'tutup-rata': 'tutup',
  'tutup-z': 'tutup', 'tutup-m': 'tutup', 'kusen-lengkung': 'kusen', 'pintu-polos': 'tiang',
  hollow: 'hollow', siku: 'siku', 'lis-u': 'lisu', pipa: 'pipa', 'plat-aluminium': 'acp',
  'acp-4mm': 'acp', 'acp-3mm': 'acp', kaca: 'kaca', 'kunci-handle-set': 'kunci', 'pull-handle': 'pullhandle',
  handle: 'handle', rambuncis: 'rambuncis', kunci: 'kunci', 'flush-bolt': 'rambuncis', 'door-closer': 'closer',
  engsel: 'engsel', roda: 'roda', kupingan: 'braket', amplimesh: 'kasa', 'kasa-nyamuk': 'kasa',
  sealant: 'sealant', karet: 'karet', 'sekrup-rivet': 'sekrup', 'frame-kitchen-set': 'etalase',
  'rel-showcase': 'lisu',
};

/* Merek */
const BRANDS = [
  ['Dacon', /\bDACON\b|^DCN\b/], ['Inkalum', /INKALUM|INKLAUM|^INALUM/], ['Alexindo', /ALEXINDO|AEXINDO|AKEXINDO/],
  ['Global', /\bGLOBAL(BOND)?\b/], ['Forta', /\bFORTA\b/], ['YKK', /\bYKK\b/],
  ['Alko', /^ALKO\b/], ['Alcomexindo', /ALCOMEXINDO/], ['Aluprima', /ALUPRIMA/], ['Alushark', /ALUSHARK/],
  ['Dekson', /DEKSON|DEKOSN/], ['Glatino', /GLATINO|\bGLT\b/], ['Huben', /HUBEN/], ['Dows', /\bDOWS\b/],
  ['Alcopan', /ALCOPAN|ALOCPAN/], ['Seven', /ACP SEVEN/], ['Marks', /ACP MARKS/], ['Tajima', /TAJIMA/],
  ['MC Bond', /MC BOND/], ['Mega Panel', /MEGA PANEL/], ['Top Panel', /TOP PA[MN]+EL/], ['Alcotuff', /ALCOTUFF/], ['Decobond', /DECOBOND/], ['Maco', /ACP MACO/], ['Brilon', /BRILON/], ['Tekiro', /TEKIRO/], ['Toho', /TOHO/], ['Fellun', /FELLUN/], ['Wacker', /WACKER/],
  ['Damai Abadi', /DAMAI/], ['Alumas', /ALUMAS/], ['Kenko', /KENKO/], ['Toyo', /TOYO/], ['Weldom', /WELDOM/],
  ['Faster', /FASTER/], ['Orchard', /ORCHARD/], ['New Alu', /^NEW ALU/],
];

/* Warna -> key palet ilustrasi */
const COLORS = [
  ['kayu', 'Motif Kayu', /NEOWOOD|WOOD|MAHOGANI|MAHONI|WALNUT|CHER+Y|MAPLE|URAT KAYU|CORNEL|WOODEN/],
  ['ebony', 'Ebony', /EBONY/],
  ['champagne', 'Champagne', /CHAMPAGNE/],
  ['gold', 'Gold', /GOLD|GOLDEN/],
  ['cream', 'Cream', /CREAM|IVORY|ALMOND/],
  ['coklat', 'Coklat', /BROWN|BRWON|\bBR\b|COKLAT|\bYB\b|COFFEE|MOCHA|BRONZE|ESPRESSO|HAZE?LE?|CO+PER/],
  ['hitam', 'Hitam', /BLACK|HITAM|\bBK\b|\bYK1N\b|\bTK 10\b/],
  ['merah', 'Merah', /\bRED\b|MERAH/],
  ['hijau', 'Hijau', /GREEN|HIJAU|JADE/],
  ['kuning', 'Kuning', /YELLOW|KUNING/],
  ['biru', 'Biru', /BLUE|BIRU/],
  ['oranye', 'Oranye', /ORAN+GE/],
  ['ungu', 'Ungu / Pink', /PURPLE|PINK|ORCHID/],
  ['abu', 'Abu-abu', /GREY|GRAY|\bABU/],
  ['putih', 'Putih', /WHIT|\bWITE\b|PUTIH|MARBLE|\bWH\b|\bWMPC\b|\bTW02\b|ARTIC/],
  ['silver', 'Silver / CA', /SILVER|SIPVER|\bCA\b|\bMF\b|ALUMAS|\bAL1?\b|ANODI[SZ]E?D?\b(?!.*(BROWN|BLACK))|\bUK\b|MIRRO|S\/S|STAINLES/],
  ['kaca', 'Bening', /^KACA POLOS/],
  ['riben', 'Riben', /RYBEN|RIBEN/],
];

/* ------------------------- Normalisasi nama ------------------------- */
const UPPER_WORDS = new Set(['PC', 'CA', 'ACP', 'MM', 'CM', 'YKK', 'UK', 'MF', 'PE', 'PV', 'PVDF', 'KPF', 'QS', 'HS', 'MP',
  'GP-N', 'S/S', 'AS', 'RA', 'RL', 'DCN', 'HL', 'H.O', 'PHB', 'GLT', 'TK', 'YB', 'YK1N', 'TW02', 'WMPC', 'MC', 'U', 'Z',
  'M', 'H', 'L', 'B', 'X', 'AL1', 'AL1CA', 'II', 'III', 'PAB', 'DOPP', 'N']);
function prettyName(raw) {
  return raw
    .replace(/&#34;|&quot;|”|“/g, '"')
    .replace(/’/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .map((w) => {
      const up = w.toUpperCase();
      if (UPPER_WORDS.has(up.replace(/[(),]/g, '')) || /\d/.test(w) || /^[A-Z]{1,2}[-.]/.test(up)) return up;
      if (/^[("']/.test(w)) return w[0] + w.slice(1, 2).toUpperCase() + w.slice(2).toLowerCase();
      return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
    })
    .join(' ');
}

function pick(list, s) {
  for (const item of list) if (item[item.length - 1].test(s)) return item;
  return null;
}

function findColIndex(header, names) {
  for (const n of names) {
    const i = header.findIndex((h) => h.trim().toUpperCase() === n);
    if (i >= 0) return i;
  }
  return -1;
}

/* ----------------------------- Build ----------------------------- */
function buildCatalog(csvText) {
  const rows = parseCSV(csvText);
  const hIdx = rows.findIndex((r) => r.some((c) => c.trim().toUpperCase() === 'KODE'));
  if (hIdx < 0) throw new Error('Header KODE tidak ditemukan di Google Sheet');
  const header = rows[hIdx];
  const col = {
    kode: findColIndex(header, ['KODE', 'SKU']),
    nama: findColIndex(header, ['NAMA BARANG', 'NAMA', 'NAMA PRODUK']),
    desc: findColIndex(header, ['DESKRIPSI', 'KETERANGAN']),
    satuan: findColIndex(header, ['SATUAN', 'UNIT']),
    berat: findColIndex(header, ['BERAT']),
    status: findColIndex(header, ['STATUS']),
    kategori: findColIndex(header, ['KATEGORI']),
    merek: findColIndex(header, ['MEREK', 'BRAND']),
    warna: findColIndex(header, ['WARNA']),
  };
  const get = (r, i) => (i >= 0 && r[i] != null ? String(r[i]).trim() : '');

  const products = [];
  const seen = new Set();
  for (let i = hIdx + 1; i < rows.length; i++) {
    const r = rows[i];
    const kode = get(r, col.kode);
    const raw = get(r, col.nama);
    if (!kode || !raw || /^kategori\s*:/i.test(r[0] || '')) continue;
    if (/^disable|^nonaktif|^tidak/i.test(get(r, col.status))) continue;
    if (seen.has(kode.toUpperCase())) continue;
    seen.add(kode.toUpperCase());

    const name = prettyName(raw);
    const U = ' ' + name.toUpperCase().replace(/[“”]/g, '"') + ' ';
    const UN = U.trim();

    // kategori
    let cat = 'lainnya';
    const catOverride = get(r, col.kategori);
    if (catOverride) {
      const found = CATEGORIES.find((c) => c.slug === slugify(catOverride) || c.name.toUpperCase() === catOverride.toUpperCase());
      cat = found ? found.slug : 'lainnya';
    } else {
      const hit = pick(CAT_RULES, UN);
      if (hit) cat = hit[0];
    }
    // jenis
    const t = pick(TYPES, UN);
    let type = t ? t[0] : null;
    // merek
    const bOverride = get(r, col.merek);
    const b = pick(BRANDS, UN);
    const brand = bOverride ? prettyName(bOverride) : b ? b[0] : (/^A-0|^A-9|^E-/.test(UN) ? 'Ekonomi' : 'Lainnya');
    // warna
    const wOverride = get(r, col.warna);
    let color = null, colorLabel = '';
    if (wOverride) {
      const w = pick(COLORS, wOverride.toUpperCase());
      color = w ? w[0] : 'silver';
      colorLabel = prettyName(wOverride);
    } else {
      const w = pick(COLORS, U);
      if (w) { color = w[0]; colorLabel = w[1]; }
    }

    let desc = get(r, col.desc);
    const isNew = /barang baru|^baru$|new/i.test(desc);
    if (/^(-|barang baru|baru|x|0)$/i.test(desc)) desc = '';
    let berat = get(r, col.berat);
    if (/^(-|0|x)?$/i.test(berat)) berat = '';
    let satuan = get(r, col.satuan);
    if (/^(-|x)?$/i.test(satuan)) satuan = '';
    satuan = satuan ? satuan.charAt(0).toUpperCase() + satuan.slice(1).toLowerCase() : '';

    const shape = (type && TYPE_SHAPE[type]) || CAT_BY_SLUG[cat].shape;
    products.push({
      kode, name, slug: slugify(name) + '-' + slugify(kode), cat, type: type || '', brand,
      color: color || '', colorLabel, satuan, berat, desc, isNew, shape,
    });
  }

  products.sort((a, b) => a.name.localeCompare(b.name, 'id'));
  return indexCatalog(products);
}

/** Bangun indeks/facet. Dipanggil juga setelah katalog di-load dari cache JSON. */
function indexCatalog(products) {
  const byKode = new Map();
  const catCount = {}, typeMap = {}, brandMap = {}, colorMap = {};
  for (const p of products) {
    byKode.set(p.kode.toLowerCase(), p);
    catCount[p.cat] = (catCount[p.cat] || 0) + 1;
    if (p.type) {
      const t = (typeMap[p.type] ||= { slug: p.type, name: TYPES.find((x) => x[0] === p.type)[1], count: 0, cats: {} });
      t.count++; t.cats[p.cat] = (t.cats[p.cat] || 0) + 1;
    }
    (brandMap[p.brand] ||= { name: p.brand, slug: slugify(p.brand), count: 0 }).count++;
    if (p.color) (colorMap[p.color] ||= { key: p.color, name: p.colorLabel, count: 0 }).count++;
  }
  const categories = CATEGORIES.filter((c) => catCount[c.slug]).map((c) => ({ ...c, count: catCount[c.slug] }));
  const types = Object.values(typeMap).map((t) => {
    // kategori utama untuk jenis = kategori dengan jumlah terbanyak
    t.cat = Object.entries(t.cats).sort((a, b) => b[1] - a[1])[0][0];
    delete t.cats;
    return t;
  });
  types.sort((a, b) => b.count - a.count);
  const brands = Object.values(brandMap).sort((a, b) => (a.name === 'Lainnya') - (b.name === 'Lainnya') || b.count - a.count);
  const colors = Object.values(colorMap).sort((a, b) => b.count - a.count);
  return { products, byKode, categories, types, brands, colors, catBySlug: CAT_BY_SLUG, builtAt: Date.now() };
}

/** Bentuk ringan untuk disimpan di cache */
function serializeCatalog(c) {
  return JSON.stringify({ products: c.products, builtAt: c.builtAt });
}
function deserializeCatalog(json) {
  const o = JSON.parse(json);
  const c = indexCatalog(o.products);
  c.builtAt = o.builtAt;
  return c;
}


/* ===================== src/data.js ===================== */

/**
 * Mengambil data produk dari Google Sheet dengan cache berlapis:
 *  1. Memori (selama isolate Cloudflare hidup)
 *  2. Cloudflare Cache API (dibagi antar request di data center yang sama)
 *  3. Fallback ke salinan lama ("stale") jika Google Sheet sedang gagal diakses
 */
const CACHE_KEY = 'https://cache.megaaluminium.internal/catalog-v3';
let memo = null; // { catalog, at }

function sheetCsvUrl(env) {
  const id = (env && env.SHEET_ID) || SHEET.id;
  const gid = (env && env.SHEET_GID) || SHEET.gid;
  return `https://docs.google.com/spreadsheets/d/${id}/export?format=csv&gid=${gid}`;
}

async function getCatalog(env, ctx, { force = false } = {}) {
  const ttl = SHEET.cacheMinutes * 60 * 1000;
  const now = Date.now();
  if (!force && memo && now - memo.at < ttl) return memo.catalog;

  const cache = typeof caches !== 'undefined' ? caches.default : null;
  let stale = null;
  if (!force && cache) {
    const hit = await cache.match(CACHE_KEY);
    if (hit) {
      const at = Number(hit.headers.get('x-built-at') || 0);
      const catalog = deserializeCatalog(await hit.text());
      if (now - at < ttl) {
        memo = { catalog, at };
        return catalog;
      }
      stale = { catalog, at };
    }
  }

  try {
    const res = await fetch(sheetCsvUrl(env), {
      redirect: 'follow',
      cf: { cacheTtl: 60, cacheEverything: true },
      headers: { 'user-agent': 'Mozilla/5.0 (compatible; MegaAluminiumSite/1.0)' },
    });
    if (!res.ok) throw new Error('Sheet HTTP ' + res.status);
    const text = await res.text();
    if (/^\s*<!doctype html|<html/i.test(text)) throw new Error('Sheet tidak publik (mendapat HTML login)');
    const catalog = buildCatalog(text);
    if (!catalog.products.length) throw new Error('Sheet kosong');
    memo = { catalog, at: now };
    if (cache) {
      const put = cache.put(
        CACHE_KEY,
        new Response(serializeCatalog(catalog), {
          headers: { 'content-type': 'application/json', 'cache-control': 'max-age=604800', 'x-built-at': String(now) },
        })
      );
      if (ctx && ctx.waitUntil) ctx.waitUntil(put); else await put;
    }
    return catalog;
  } catch (err) {
    console.error('Gagal memuat Google Sheet:', err && err.message);
    if (stale) { memo = { catalog: stale.catalog, at: now - ttl + 60000 }; return stale.catalog; }
    if (memo) return memo.catalog;
    throw err;
  }
}


/* ===================== src/ui.js ===================== */

/**
 * Komponen UI dasar: layout, header, footer, ikon, picker WhatsApp.
 */
const ASSET_VERSION = '20261213a';

/* ------------------------------ Ikon ------------------------------ */
const I = {
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  chevron: '<path d="M9 6l6 6-6 6"/>',
  down: '<path d="M6 9l6 6 6-6"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 0 1 1-1h9"/>',
  share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/>',
  truck: '<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
  shield: '<path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
  store: '<path d="M4 9l1.5-5h13L20 9M4 9v11h16V9M4 9h16"/><path d="M9 20v-6h6v6"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  ruler: '<path d="M3 17L17 3l4 4L7 21z"/><path d="M7 13l2 2M10 10l2 2M13 7l2 2"/>',
  box: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>',
};
function icon(name, size = 20, cls = '') {
  return `<svg class="ic ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[name] || ''}</svg>`;
}
const WA_ICON = (s = 20) =>
  `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm5.8 14.06c-.24.68-1.42 1.33-1.95 1.38-.5.05-.97.23-3.27-.68-2.77-1.09-4.52-3.92-4.66-4.1-.13-.18-1.11-1.48-1.11-2.82 0-1.34.7-2 .95-2.27.24-.27.53-.34.71-.34l.51.01c.16.01.38-.06.6.46.23.55.77 1.89.84 2.03.07.14.11.3.02.48-.09.18-.14.3-.27.46-.14.16-.29.36-.41.48-.14.14-.28.28-.12.56.16.27.71 1.17 1.53 1.9 1.05.94 1.94 1.23 2.21 1.37.27.14.43.11.59-.07.16-.18.68-.79.86-1.06.18-.27.36-.23.61-.14.25.09 1.59.75 1.86.89.27.14.45.2.52.32.07.11.07.66-.17 1.34z"/></svg>`;

/* --------------------------- WA Picker --------------------------- */
/** Komponen pilih cabang -> marketing -> chat WA. product = null untuk tanya umum. */
function waPicker(id, product) {
  const data = product
    ? esc(JSON.stringify({ kode: product.kode, name: product.name, brand: product.brand, color: product.colorLabel, satuan: product.satuan, cat: product.catName, url: product.url }))
    : '';
  return `<div class="wap" id="${id}" data-product="${data}">
  <div class="wap-step"><span class="wap-num">1</span><span class="wap-label">Pilih cabang terdekat</span></div>
  <div class="wap-outlets" role="radiogroup" aria-label="Pilih cabang">
    ${OUTLETS.map((o) => `<label class="wap-outlet">
      <input type="radio" name="${id}-outlet" value="${esc(o.id)}">
      <span class="wap-outlet-card">${icon('store', 18)}<span><strong>${esc(o.short)}</strong><small>${esc(o.city !== o.short ? o.city : o.region)}</small></span>${icon('check', 16, 'wap-tick')}</span>
    </label>`).join('')}
  </div>
  <div class="wap-step"><span class="wap-num">2</span><span class="wap-label">Pilih marketing</span></div>
  <div class="wap-marketing" aria-live="polite"><p class="wap-hint">Pilih cabang terlebih dahulu.</p></div>
  ${product ? `<div class="wap-step"><span class="wap-num">3</span><span class="wap-label">Jumlah (opsional)</span></div>
  <div class="wap-qty"><button type="button" class="qty-btn" data-qty="-1" aria-label="Kurangi">−</button><input type="number" min="0" inputmode="numeric" placeholder="0" aria-label="Jumlah"><button type="button" class="qty-btn" data-qty="1" aria-label="Tambah">+</button><span class="wap-unit">${esc(product.satuan || 'pcs')}</span></div>` : ''}
  <textarea class="wap-note" rows="2" placeholder="${product ? 'Catatan: ukuran, lokasi pengiriman, dll. (opsional)' : 'Tulis kebutuhan Anda (opsional)'}"></textarea>
  <a class="btn btn-wa btn-block wap-go is-disabled" href="#" target="_blank" rel="noopener" aria-disabled="true">${WA_ICON(20)}<span>Pilih cabang &amp; marketing</span></a>
  <noscript><p class="wap-hint">Aktifkan JavaScript, atau hubungi langsung nomor di halaman <a href="/lokasi">Lokasi</a>.</p></noscript>
</div>`;
}

/* ------------------------------ Layout ------------------------------ */
function layout(o, catalog) {
  const canonical = SITE.url + (o.path || '/');
  const title = o.title ? `${o.title}` : `${SITE.name} — ${SITE.tagline}`;
  const desc = (o.description || SITE.description).slice(0, 300);
  const cats = catalog ? catalog.categories : [];
  const jsonld = [].concat(o.jsonld || []).map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`).join('\n');
  const outletsJson = JSON.stringify(OUTLETS.map((x) => ({ id: x.id, name: x.name, short: x.short, city: x.city, marketing: x.marketing }))).replace(/</g, '\\u003c');
  const nav = (href, label, key) => `<a href="${href}" class="nav-link${o.active === key ? ' is-active' : ''}"${o.active === key ? ' aria-current="page"' : ''}>${label}</a>`;

  return `<!doctype html>
<html lang="${SITE.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${esc(canonical)}">
${o.robots ? `<meta name="robots" content="${o.robots}">` : '<meta name="robots" content="index, follow, max-image-preview:large">'}
${o.prev ? `<link rel="prev" href="${esc(SITE.url + o.prev)}">` : ''}${o.next ? `<link rel="next" href="${esc(SITE.url + o.next)}">` : ''}
<meta name="theme-color" content="#0f2a6b">
<meta property="og:type" content="${o.ogType || 'website'}">
<meta property="og:site_name" content="${esc(SITE.name)}">
<meta property="og:locale" content="${SITE.locale}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:image" content="${SITE.url}/assets/img/og-image.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/css/style.css?v=${ASSET_VERSION}">
${jsonld}
</head>
<body class="${o.bodyClass || ''}">
<a class="skip" href="#main">Langsung ke konten</a>
<div class="topbar"><div class="wrap topbar-in">
  <span>${icon('pin', 14)} ${OUTLETS.length} cabang: ${OUTLETS.map((x) => esc(x.city)).join(' · ')}</span>
  <span class="topbar-r">${icon('chat', 14)} Konsultasi &amp; pemesanan via WhatsApp</span>
</div></div>
<header class="header" id="top">
  <div class="wrap header-in">
    <a class="brand" href="/" aria-label="${esc(SITE.name)} — Beranda"><img src="${SITE.logo}" alt="${esc(SITE.name)}" width="296" height="57"></a>
    <form class="hsearch" action="/produk" method="get" role="search">
      ${icon('search', 18)}
      <input type="search" name="q" placeholder="Cari produk, kode, merek… (mis. tiang polos dacon)" aria-label="Cari produk" autocomplete="off" value="${esc(o.q || '')}">
      <div class="suggest" hidden></div>
    </form>
    <nav class="nav" aria-label="Menu utama">
      ${nav('/', 'Beranda', 'home')}
      <div class="nav-mega">
        <a href="/kategori" class="nav-link${o.active === 'kategori' ? ' is-active' : ''}">Kategori ${icon('down', 14)}</a>
        <div class="mega"><div class="mega-in">
          ${cats.map((c) => `<a href="/kategori/${c.slug}" class="mega-item"><span class="mega-name">${esc(c.name)}</span><span class="mega-count">${c.count}</span></a>`).join('')}
        </div><a class="mega-all" href="/kategori">Lihat semua kategori ${icon('arrow', 16)}</a></div>
      </div>
      ${nav('/produk', 'Produk', 'produk')}
      ${nav('/lokasi', 'Lokasi', 'lokasi')}
      ${nav('/tentang', 'Tentang', 'tentang')}
    </nav>
    <button class="btn btn-wa btn-sm header-cta" type="button" data-open-wa>${WA_ICON(18)}<span>Chat</span></button>
    <button class="menu-btn" type="button" aria-label="Buka menu" aria-expanded="false" aria-controls="drawer">${icon('menu', 24)}</button>
  </div>
</header>
<div class="drawer" id="drawer" hidden>
  <div class="drawer-panel">
    <div class="drawer-head"><img src="${SITE.logo}" alt="" width="180" height="35"><button class="drawer-close" type="button" aria-label="Tutup menu">${icon('close', 24)}</button></div>
    <form action="/produk" method="get" class="drawer-search">${icon('search', 18)}<input type="search" name="q" placeholder="Cari produk…" aria-label="Cari produk"></form>
    <a href="/">Beranda</a><a href="/produk">Semua Produk</a><a href="/kategori">Kategori</a><a href="/merek">Merek</a>
    <div class="drawer-cats">${cats.map((c) => `<a href="/kategori/${c.slug}">${esc(c.name)} <small>${c.count}</small></a>`).join('')}</div>
    <a href="/lokasi">Lokasi Cabang</a><a href="/tentang">Tentang Kami</a>
    <button class="btn btn-wa btn-block" type="button" data-open-wa>${WA_ICON(18)} Chat WhatsApp</button>
  </div>
</div>
<main id="main">
${o.body}
</main>
<footer class="footer">
  <div class="wrap footer-grid">
    <div class="footer-brand">
      <img src="${SITE.logo}" alt="${esc(SITE.name)}" width="220" height="42" loading="lazy">
      <p>${esc(SITE.description)}</p>
      <button class="btn btn-wa" type="button" data-open-wa>${WA_ICON(18)} Konsultasi Gratis</button>
    </div>
    <div><h3>Kategori</h3><ul>${cats.slice(0, 9).map((c) => `<li><a href="/kategori/${c.slug}">${esc(c.name)}</a></li>`).join('')}<li><a href="/kategori">Semua kategori →</a></li></ul></div>
    <div><h3>Cabang</h3><ul class="footer-outlets">${OUTLETS.map((x) => `<li><a href="/lokasi#${x.id}"><strong>${esc(x.name)}</strong><span>${esc(x.address)}</span></a></li>`).join('')}</ul></div>
    <div><h3>Informasi</h3><ul><li><a href="/produk">Semua Produk</a></li><li><a href="/produk?sort=baru">Produk Terbaru</a></li><li><a href="/merek">Merek</a></li><li><a href="/lokasi">Lokasi &amp; Kontak</a></li><li><a href="/tentang">Tentang Kami</a></li><li><a href="/sitemap.xml">Sitemap</a></li></ul></div>
  </div>
  <nav class="wrap footer-network" aria-label="${esc(NETWORK.title)}">
    <span class="footer-network-title">${esc(NETWORK.title)}</span>
    <ul>${NETWORK.links.map((l) => `<li><a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.name)}${icon('arrow', 14, 'ext')}</a></li>`).join('')}</ul>
  </nav>
  <div class="wrap footer-bottom"><span>© ${new Date().getFullYear()} ${esc(SITE.legalName)}. Seluruh hak cipta dilindungi.</span><span>Ilustrasi produk bersifat representatif.</span></div>
</footer>
<button class="fab" type="button" data-open-wa aria-label="Chat WhatsApp">${WA_ICON(28)}<span class="fab-label">Butuh bantuan?</span></button>
<dialog class="modal" id="wa-modal" aria-labelledby="wa-modal-title">
  <div class="modal-head"><div><h2 id="wa-modal-title">Chat dengan Marketing</h2><p>Pilih cabang dan marketing yang ingin Anda hubungi.</p></div><button type="button" class="modal-close" aria-label="Tutup">${icon('close', 22)}</button></div>
  ${waPicker('wa-general', null)}
</dialog>
<script>window.MA_OUTLETS=${outletsJson};</script>
<script type="module" src="/assets/js/app.js?v=${ASSET_VERSION}"></script>
</body>
</html>`;
}

function breadcrumb(items) {
  return `<nav class="crumbs" aria-label="Breadcrumb"><ol>${items
    .map((it, i) => (i < items.length - 1 ? `<li><a href="${it.href}">${esc(it.name)}</a></li>` : `<li aria-current="page">${esc(it.name)}</li>`))
    .join('')}</ol></nav>`;
}
function breadcrumbLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: SITE.url + it.href })),
  };
}

function outletPhones(o) {
  return o.marketing.map((m) => formatPhone(m.phone)).join(', ');
}


/* ===================== src/pages.js ===================== */

/**
 * Halaman-halaman website.
 */
const names = (c) => ({
  types: Object.fromEntries(c.types.map((t) => [t.slug, t.name])),
  cats: Object.fromEntries(c.categories.map((x) => [x.slug, x.name])),
});
const fmt = (n) => n.toLocaleString('id-ID');
/** URL halaman merek. "Lainnya" tidak punya halaman sendiri. */
const brandHref = (c, name) => {
  const b = c.brands.find((x) => x.name === name);
  return b && b.name !== 'Lainnya' ? `/merek/${b.slug}` : '';
};
const brandLink = (c, name) => {
  const h = brandHref(c, name);
  return h ? `<a href="${h}">${esc(name)}</a>` : esc(name);
};

const orgLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': SITE.url + '/#org',
  name: SITE.name,
  url: SITE.url,
  logo: SITE.url + SITE.logo,
  contactPoint: OUTLETS.flatMap((o) => o.marketing.map((m) => ({ '@type': 'ContactPoint', telephone: '+62' + m.phone.replace(/\D/g, '').replace(/^0/, ''), contactType: 'sales', areaServed: 'ID', availableLanguage: ['id'] }))).slice(0, 3),
});
const storeLd = (o) => ({
  '@context': 'https://schema.org',
  '@type': 'HardwareStore',
  '@id': `${SITE.url}/lokasi#${o.id}`,
  name: o.name,
  image: SITE.url + SITE.logo,
  url: `${SITE.url}/lokasi#${o.id}`,
  telephone: '+62' + o.marketing[0].phone.replace(/\D/g, '').replace(/^0/, ''),
  address: { '@type': 'PostalAddress', streetAddress: o.address.split(',')[0], addressLocality: o.city, addressRegion: o.region, postalCode: o.postalCode, addressCountry: 'ID' },
  parentOrganization: { '@id': SITE.url + '/#org' },
});

/* ================================ HOME ================================ */
function homePage(c) {
  const n = names(c);
  // produk baru, diambil bergiliran per jenis supaya bervariasi
  const newest = [];
  const pool = c.products.filter((p) => p.isNew);
  const seenType = new Set();
  for (const p of pool) if (newest.length < 8 && !seenType.has(p.type + p.brand)) { seenType.add(p.type + p.brand); newest.push(p); }
  for (const p of pool) if (newest.length < 8 && !newest.includes(p)) newest.push(p);
  const featured = newest.length >= 4 ? newest : c.products.slice(0, 8);
  const topTypes = c.types.slice(0, 14);
  const brandList = c.brands.filter((b) => b.name !== 'Lainnya' && b.name !== 'Ekonomi').slice(0, 16);
  const heroShapes = [
    ['kusen', 'silver'], ['tiang', 'hitam'], ['acp', 'biru'], ['casement', 'coklat'], ['hollow', 'putih'], ['jalusi', 'kayu'],
  ];
  const faqs = [
    ['Bagaimana cara memesan produk di Mega Aluminium?', 'Buka halaman produk, pilih cabang terdekat dan marketing yang ingin dihubungi, lalu klik tombol WhatsApp. Pesan otomatis berisi nama, kode dan detail produk akan terkirim sehingga marketing kami bisa langsung memberikan harga dan info stok.'],
    ['Apakah harga produk tercantum di website?', 'Harga dapat berubah sewaktu-waktu, sehingga harga terbaru diberikan langsung oleh marketing kami via WhatsApp sesuai jumlah dan cabang pengambilan.'],
    ['Merek aluminium apa saja yang tersedia?', `Kami menyediakan ${brandList.slice(0, 8).map((b) => b.name).join(', ')} dan merek lainnya — total ${fmt(c.products.length)} produk aktif.`],
    ['Di mana lokasi cabang Mega Aluminium?', OUTLETS.map((o) => (o.name.includes(o.city) ? o.name : `${o.name} (${o.city})`)).join(', ') + '. Detail alamat dan peta ada di halaman Lokasi.'],
    ['Apakah bisa melayani kebutuhan proyek?', 'Bisa. Tim kami melayani kebutuhan rumah tinggal, toko/ruko, hingga proyek dalam jumlah besar. Hubungi marketing cabang terdekat untuk penawaran.'],
  ];

  const body = `
<section class="hero">
  <div class="hero-bg" aria-hidden="true"></div>
  <div class="wrap hero-in">
    <div class="hero-copy">
      <span class="eyebrow">${icon('shield', 16)} Distributor aluminium & aksesoris kusen</span>
      <h1>Semua kebutuhan <span class="hl">aluminium</span> untuk rumah &amp; proyek Anda</h1>
      <p class="lead">Profil kusen, pintu, jendela sliding &amp; casement, ACP, kaca, hollow hingga kunci dan engsel — ${fmt(c.products.length)} produk dari ${c.brands.length - 1}+ merek, siap dikonsultasikan langsung dengan marketing cabang terdekat.</p>
      <form class="hero-search" action="/produk" method="get" role="search">
        ${icon('search', 20)}<input type="search" name="q" placeholder="Cari: tiang polos, ACP 4mm, engsel…" aria-label="Cari produk"><button class="btn btn-primary" type="submit">Cari</button>
      </form>
      <div class="hero-tags">Populer: ${topTypes.slice(0, 5).map((t) => `<a href="/produk/${t.slug}">${esc(t.name)}</a>`).join('')}</div>
      <dl class="stats">
        <div><dt>Produk aktif</dt><dd>${fmt(c.products.length)}</dd></div>
        <div><dt>Kategori</dt><dd>${c.categories.length}</dd></div>
        <div><dt>Merek</dt><dd>${c.brands.length - 1}+</dd></div>
        <div><dt>Cabang</dt><dd>${OUTLETS.length}</dd></div>
      </dl>
    </div>
    <div class="hero-visual" aria-hidden="true">
      ${heroShapes.map(([s, col], i) => `<div class="hv hv-${i + 1}">${illustration(s, col)}</div>`).join('')}
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="section-head"><div><span class="kicker">Kategori</span><h2>Belanja berdasarkan kategori</h2></div><a class="link-more" href="/kategori">Semua kategori ${icon('arrow', 16)}</a></div>
    <div class="cat-grid">
      ${c.categories.map((cat) => `<a class="cat-card" href="/kategori/${cat.slug}">
        <div class="cat-media">${illustration(cat.shape, 'silver')}</div>
        <div class="cat-body"><h3>${esc(cat.name)}</h3><p>${esc(cat.short)}</p><span class="cat-count">${fmt(cat.count)} produk ${icon('chevron', 14)}</span></div>
      </a>`).join('')}
    </div>
  </div>
</section>

<section class="section section-alt">
  <div class="wrap">
    <div class="section-head"><div><span class="kicker">Jenis produk</span><h2>Paling banyak dicari</h2></div><a class="link-more" href="/produk">Semua produk ${icon('arrow', 16)}</a></div>
    <div class="type-chips">${topTypes.map((t) => `<a class="type-chip" href="/produk/${t.slug}"><span>${esc(t.name)}</span><small>${t.count}</small></a>`).join('')}</div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="section-head"><div><span class="kicker">${newest.length >= 4 ? 'Baru masuk' : 'Pilihan'}</span><h2>${newest.length >= 4 ? 'Produk terbaru' : 'Produk pilihan'}</h2></div><a class="link-more" href="/produk?sort=baru">Lihat semua ${icon('arrow', 16)}</a></div>
    <div class="pgrid">${featured.map((p) => productCard(p, n.types[p.type])).join('')}</div>
  </div>
</section>

<section class="section how">
  <div class="wrap">
    <div class="section-head center"><div><span class="kicker">Cara pesan</span><h2>Pesan semudah 3 langkah</h2><p class="muted">Tanpa perlu login. Detail produk otomatis terisi di WhatsApp.</p></div></div>
    <ol class="steps">
      <li><span class="step-ic">${icon('search', 26)}</span><h3>Temukan produk</h3><p>Cari atau filter berdasarkan kategori, jenis, merek dan warna.</p></li>
      <li><span class="step-ic">${icon('store', 26)}</span><h3>Pilih cabang &amp; marketing</h3><p>Tentukan cabang terdekat dan marketing yang ingin Anda hubungi.</p></li>
      <li><span class="step-ic">${WA_ICON(26)}</span><h3>Chat via WhatsApp</h3><p>Pesan berisi nama, kode &amp; link produk terkirim otomatis — tinggal tunggu penawaran.</p></li>
    </ol>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="section-head"><div><span class="kicker">Merek</span><h2>Merek yang kami sediakan</h2></div><a class="link-more" href="/merek">Semua merek ${icon('arrow', 16)}</a></div>
    <div class="brands">${brandList.map((b) => `<a class="brand-pill" href="/merek/${b.slug}">${esc(b.name)}<small>${b.count}</small></a>`).join('')}</div>
  </div>
</section>

<section class="section section-alt">
  <div class="wrap">
    <div class="section-head"><div><span class="kicker">Lokasi</span><h2>Kunjungi cabang kami</h2></div><a class="link-more" href="/lokasi">Detail lokasi ${icon('arrow', 16)}</a></div>
    <div class="outlet-grid">${OUTLETS.map((o) => outletCard(o, false)).join('')}</div>
  </div>
</section>

<section class="section">
  <div class="wrap faq-wrap">
    <div><span class="kicker">FAQ</span><h2>Pertanyaan yang sering diajukan</h2><p class="muted">Belum menemukan jawaban? Tim kami siap membantu via WhatsApp.</p><button class="btn btn-wa" type="button" data-open-wa>${WA_ICON(18)} Tanya Marketing</button></div>
    <div class="faq">${faqs.map(([q, a]) => `<details><summary>${esc(q)}${icon('down', 18)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
  </div>
</section>

<section class="cta">
  <div class="wrap cta-in">
    <div><h2>Butuh aluminium untuk rumah atau proyek?</h2><p>Konsultasikan kebutuhan Anda, dapatkan rekomendasi produk dan penawaran harga terbaik dari cabang terdekat.</p></div>
    <button class="btn btn-wa btn-lg" type="button" data-open-wa>${WA_ICON(22)} Chat WhatsApp Sekarang</button>
  </div>
</section>`;

  return layout({
    path: '/', active: 'home', bodyClass: 'page-home',
    title: `${SITE.name} — Distributor Aluminium, Kusen, ACP & Aksesoris | Jakarta, Karawang, Bogor`,
    description: SITE.description,
    jsonld: [
      orgLd(),
      { '@context': 'https://schema.org', '@type': 'WebSite', url: SITE.url, name: SITE.name },
      { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    ],
    body,
  }, c);
}

function outletCard(o, full) {
  return `<article class="outlet" id="${full ? o.id : ''}">
  <div class="outlet-head"><span class="outlet-ic">${icon('store', 22)}</span><div><h3>${esc(o.name)}</h3><span class="muted">${esc(o.city)}, ${esc(o.region)}</span></div></div>
  <p class="outlet-addr">${icon('pin', 16)}<span>${esc(o.address)}</span></p>
  ${o.hours ? `<p class="outlet-addr">${icon('clock', 16)}<span>${esc(o.hours)}</span></p>` : ''}
  ${full ? `<div class="outlet-map"><iframe title="Peta ${esc(o.name)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${encodeURIComponent(o.mapsQuery)}&output=embed"></iframe></div>` : ''}
  <ul class="outlet-mkt">${o.marketing.map((m) => `<li><span>${icon('phone', 15)} ${esc(m.name)} <small>${esc(formatPhone(m.phone))}</small></span><a class="btn btn-wa btn-xs" target="_blank" rel="noopener" href="${esc(waLink(m.phone, `Halo ${m.name} - ${o.name}, saya ingin bertanya tentang produk aluminium.`))}">${WA_ICON(15)} Chat</a></li>`).join('')}</ul>
  <a class="btn btn-ghost btn-sm" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(o.mapsQuery)}">${icon('pin', 16)} Petunjuk arah</a>
</article>`;
}

/* ============================== KATEGORI ============================== */
function categoriesPage(c) {
  const crumbs = [{ name: 'Beranda', href: '/' }, { name: 'Kategori', href: '/kategori' }];
  const body = `
<section class="page-head"><div class="wrap">${breadcrumb(crumbs)}<h1>Kategori Produk Aluminium</h1><p class="lead">${c.categories.length} kategori dan ${c.types.length} jenis produk — dari profil kusen hingga aksesoris pemasangan.</p></div></section>
<section class="section"><div class="wrap cat-list">
${c.categories.map((cat) => {
  const types = c.types.filter((t) => t.cat === cat.slug);
  return `<article class="cat-row">
  <a class="cat-row-media" href="/kategori/${cat.slug}">${illustration(cat.shape, 'silver', { label: cat.name })}</a>
  <div class="cat-row-body">
    <h2><a href="/kategori/${cat.slug}">${esc(cat.name)}</a> <small>${fmt(cat.count)} produk</small></h2>
    <p>${esc(cat.intro)}</p>
    ${types.length ? `<div class="type-chips sm">${types.map((t) => `<a class="type-chip" href="/produk/${t.slug}"><span>${esc(t.name)}</span><small>${t.count}</small></a>`).join('')}</div>` : ''}
  </div>
  <a class="btn btn-ghost btn-sm cat-row-cta" href="/kategori/${cat.slug}">Lihat produk ${icon('arrow', 16)}</a>
</article>`;
}).join('')}
</div></section>`;
  return layout({
    path: '/kategori', active: 'kategori',
    title: `Kategori Produk Aluminium — ${SITE.name}`,
    description: `Jelajahi ${c.categories.length} kategori produk Mega Aluminium: ${c.categories.slice(0, 6).map((x) => x.name).join(', ')} dan lainnya.`,
    jsonld: [breadcrumbLd(crumbs), {
      '@context': 'https://schema.org', '@type': 'ItemList',
      itemListElement: c.categories.map((x, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE.url}/kategori/${x.slug}`, name: x.name })),
    }],
    body,
  }, c);
}

/* ============================== MEREK ============================== */
function brandsPage(c) {
  const n = names(c);
  const crumbs = [{ name: 'Beranda', href: '/' }, { name: 'Merek', href: '/merek' }];
  const list = c.brands.filter((b) => b.name !== 'Lainnya');
  const catsOf = (b) => Object.entries(c.products.filter((p) => p.brand === b.name).reduce((m, p) => ((m[p.cat] = (m[p.cat] || 0) + 1), m), {}))
    .sort((a, b2) => b2[1] - a[1]).slice(0, 3).map(([k]) => n.cats[k]).filter(Boolean);
  const body = `
<section class="page-head"><div class="wrap">${breadcrumb(crumbs)}<h1>Merek Aluminium &amp; Aksesoris</h1><p class="lead">${list.length} merek tersedia di ${esc(SITE.name)} — profil aluminium, ACP, kaca, kunci, engsel dan aksesoris. Pilih merek untuk melihat semua produknya.</p></div></section>
<section class="section"><div class="wrap">
  <div class="brands">${list.map((b) => `<a class="brand-pill" href="/merek/${b.slug}">${esc(b.name)}<small>${b.count}</small></a>`).join('')}</div>
  <div class="brand-table" style="margin-top:32px"><ul style="list-style:none;padding:0;display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(260px,1fr))">
  ${list.map((b) => `<li><a href="/merek/${b.slug}"><strong>${esc(b.name)}</strong></a> <small class="muted">— ${fmt(b.count)} produk${catsOf(b).length ? ` · ${esc(catsOf(b).join(', '))}` : ''}</small></li>`).join('')}
  </ul></div>
</div></section>`;
  return layout({
    path: '/merek', active: 'produk',
    title: `Merek Aluminium, ACP & Aksesoris — ${SITE.name}`,
    description: `${list.length} merek di ${SITE.name}: ${list.slice(0, 10).map((b) => b.name).join(', ')} dan lainnya. Cek produk tiap merek & hubungi marketing via WhatsApp.`,
    jsonld: [breadcrumbLd(crumbs), {
      '@context': 'https://schema.org', '@type': 'ItemList',
      itemListElement: list.map((b, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE.url}/merek/${b.slug}`, name: b.name })),
    }],
    body,
  }, c);
}

/* ============================== LISTING ============================== */
/**
 * scope: { kind:'all'|'cat'|'type'|'brand', cat?, type?, brand? }
 * query: object dari URL (nilai berupa array)
 */
function listingPage(c, scope, query, path) {
  const n = names(c);
  const one = (k) => (query[k] && query[k][0]) || '';
  const many = (k) => (query[k] || []).flatMap((v) => v.split(',')).map((v) => v.trim()).filter(Boolean);
  const f = { q: one('q'), cat: scope.kind === 'all' ? one('cat') : '', type: many('type'), brand: many('brand'), color: many('color'), sort: one('sort') || 'az' };
  const sc = scope.kind === 'cat' ? { cat: scope.cat } : scope.kind === 'type' ? { type: scope.type } : scope.kind === 'brand' ? { brand: scope.brand } : {};
  const filtered = sortProducts(applyFilters(c.products, f, n, sc), f.sort);
  const fc = facets(c.products, f, n, sc);
  const total = filtered.length;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(pages, Math.max(1, parseInt(one('page'), 10) || 1));
  const items = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const isFiltered = !!(f.q || f.cat || f.type.length || f.brand.length || f.color.length || (f.sort && f.sort !== 'az'));

  let title, h1, intro, crumbs, catObj, typeObj, brandObj, brandItems = [];
  if (scope.kind === 'brand') {
    brandObj = c.brands.find((x) => x.name === scope.brand);
    brandItems = c.products.filter((p) => p.brand === scope.brand);
    const top = (key, nm) => Object.entries(brandItems.reduce((m, p) => (p[key] && (m[p[key]] = (m[p[key]] || 0) + 1), m), {}))
      .sort((a, b) => b[1] - a[1]).map(([k]) => nm[k] || k).filter(Boolean);
    const cats = top('cat', n.cats), types = top('type', n.types);
    const colors = [...new Set(brandItems.map((p) => p.colorLabel).filter(Boolean))];
    const isEko = scope.brand === 'Ekonomi';
    h1 = isEko ? 'Produk Aluminium Ekonomi' : `Produk ${scope.brand}`;
    intro = `Tersedia ${fmt(brandItems.length)} produk ${isEko ? 'aluminium kelas ekonomi' : `merek ${scope.brand}`} di ${SITE.name}${cats.length ? `, meliputi ${cats.slice(0, 4).join(', ').toLowerCase()}` : ''}${types.length ? ` (${types.slice(0, 5).join(', ').toLowerCase()})` : ''}${colors.length > 1 ? ` dengan pilihan warna ${colors.slice(0, 5).join(', ').toLowerCase()}` : ''}. Hubungi marketing cabang terdekat untuk harga dan stok terbaru.`;
    title = `${isEko ? 'Aluminium Ekonomi' : `${scope.brand}`} — ${brandItems.length} Produk, Harga & Stok | ${SITE.name}`;
    crumbs = [{ name: 'Beranda', href: '/' }, { name: 'Merek', href: '/merek' }, { name: scope.brand, href: path }];
  } else if (scope.kind === 'cat') {
    catObj = c.categories.find((x) => x.slug === scope.cat);
    h1 = catObj.name; intro = catObj.intro;
    title = `${catObj.name} — Harga & Stok | ${SITE.name}`;
    crumbs = [{ name: 'Beranda', href: '/' }, { name: 'Kategori', href: '/kategori' }, { name: catObj.name, href: path }];
  } else if (scope.kind === 'type') {
    typeObj = c.types.find((x) => x.slug === scope.type);
    catObj = c.categories.find((x) => x.slug === typeObj.cat);
    const inScope = c.products.filter((p) => p.type === scope.type);
    const brands = [...new Set(inScope.map((p) => p.brand))].filter((b) => b !== 'Lainnya');
    const colors = [...new Set(inScope.map((p) => p.colorLabel).filter(Boolean))];
    h1 = `${typeObj.name} Aluminium`;
    intro = `Tersedia ${inScope.length} varian ${typeObj.name.toLowerCase()}${brands.length ? ` dari merek ${brands.slice(0, 6).join(', ')}` : ''}${colors.length ? ` dengan pilihan warna ${colors.slice(0, 6).join(', ').toLowerCase()}` : ''}. Pilih produk lalu hubungi marketing cabang terdekat untuk harga dan stok terbaru.`;
    title = `${typeObj.name} Aluminium — ${inScope.length} Varian | ${SITE.name}`;
    crumbs = [{ name: 'Beranda', href: '/' }, { name: catObj.name, href: `/kategori/${catObj.slug}` }, { name: typeObj.name, href: path }];
  } else {
    h1 = f.q ? `Hasil pencarian “${f.q}”` : 'Semua Produk';
    intro = `Katalog lengkap ${fmt(c.products.length)} produk aluminium dan aksesoris. Gunakan pencarian dan filter untuk menemukan produk yang Anda butuhkan.`;
    title = f.q ? `Cari “${f.q}” — ${SITE.name}` : `Katalog Produk Aluminium Lengkap | ${SITE.name}`;
    crumbs = [{ name: 'Beranda', href: '/' }, { name: 'Produk', href: '/produk' }];
  }

  const qs = (over) => {
    const o = { q: f.q, cat: f.cat, type: f.type.join(','), brand: f.brand.join(','), color: f.color.join(','), sort: f.sort === 'az' ? '' : f.sort, ...over };
    const s = Object.entries(o).filter(([, v]) => v).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');
    return path + (s ? '?' + s : '');
  };

  const facetBox = (key, label, entries, render, open = true) => entries.length
    ? `<details class="facet" ${open ? 'open' : ''} data-facet="${key}"><summary>${label}${icon('down', 16)}</summary><div class="facet-list${entries.length > 8 ? ' is-long' : ''}">${entries.map(render).join('')}</div>${entries.length > 8 ? '<button type="button" class="facet-more">Tampilkan semua</button>' : ''}</details>`
    : '';

  const check = (name, value, labelHtml, count, checked) =>
    `<label class="fcheck${count ? '' : ' is-zero'}"><input type="checkbox" name="${name}" value="${esc(value)}"${checked ? ' checked' : ''}><span class="fbox">${icon('check', 12)}</span><span class="flabel">${labelHtml}</span><small data-count="${esc(value)}">${count || 0}</small></label>`;

  const catEntries = scope.kind === 'all' ? c.categories : [];
  const typeEntries = c.types.filter((t) => (scope.kind === 'cat' ? t.cat === scope.cat || fc.type[t.slug] : scope.kind === 'brand' ? fc.type[t.slug] || f.type.includes(t.slug) : scope.kind !== 'type'));
  const brandEntries = scope.kind === 'brand' ? [] : c.brands.filter((b) => scope.kind === 'all' || fc.brand[b.name] || f.brand.includes(b.name));
  const colorEntries = c.colors.filter((x) => scope.kind === 'all' || fc.color[x.key] || f.color.includes(x.key));

  const sidebar = `<aside class="filters" id="filters-panel" aria-label="Filter produk">
  <div class="filters-head"><strong>${icon('filter', 18)} Filter</strong><a href="${path}" class="reset" data-reset>Reset</a><button type="button" class="filters-close" aria-label="Tutup filter">${icon('close', 22)}</button></div>
  ${scope.kind === 'all' ? `<details class="facet" open data-facet="cat"><summary>Kategori${icon('down', 16)}</summary><div class="facet-list">
    <label class="fradio"><input type="radio" name="cat" value=""${!f.cat ? ' checked' : ''}><span class="flabel">Semua kategori</span></label>
    ${catEntries.map((x) => `<label class="fradio${fc.cat[x.slug] ? '' : ' is-zero'}"><input type="radio" name="cat" value="${x.slug}"${f.cat === x.slug ? ' checked' : ''}><span class="flabel">${esc(x.name)}</span><small data-count="${x.slug}">${fc.cat[x.slug] || 0}</small></label>`).join('')}
  </div></details>` : ''}
  ${scope.kind !== 'type' ? facetBox('type', 'Jenis produk', typeEntries, (t) => check('type', t.slug, esc(t.name), fc.type[t.slug], f.type.includes(t.slug))) : ''}
  ${facetBox('brand', 'Merek', brandEntries, (b) => check('brand', b.name, esc(b.name), fc.brand[b.name], f.brand.includes(b.name)))}
  ${facetBox('color', 'Warna', colorEntries, (x) => check('color', x.key, `<span class="dot" style="background:${swatch(x.key)}"></span>${esc(x.name)}`, fc.color[x.key], f.color.includes(x.key)))}
  <button class="btn btn-primary btn-block filters-apply" type="submit">Terapkan filter</button>
</aside>`;

  const chips = [];
  if (f.cat) chips.push(['cat', f.cat, n.cats[f.cat]]);
  f.type.forEach((t) => chips.push(['type', t, n.types[t] || t]));
  f.brand.forEach((b) => chips.push(['brand', b, b]));
  f.color.forEach((x) => chips.push(['color', x, (c.colors.find((y) => y.key === x) || {}).name || x]));

  const pager = pages > 1 ? `<nav class="pager" aria-label="Halaman">
    ${page > 1 ? `<a href="${qs({ page: page - 1 > 1 ? page - 1 : '' })}" rel="prev">${icon('chevron', 16, 'flip')} Sebelumnya</a>` : '<span></span>'}
    <span class="pager-info">Halaman ${page} dari ${pages}</span>
    ${page < pages ? `<a href="${qs({ page: page + 1 })}" rel="next">Berikutnya ${icon('chevron', 16)}</a>` : '<span></span>'}
  </nav>` : '';

  const scopeJson = esc(JSON.stringify({ path, scope: sc, kind: scope.kind, pageSize: PAGE_SIZE }));
  const typeList = scope.kind === 'cat' ? c.types.filter((t) => t.cat === scope.cat) : [];
  const siblingTypes = scope.kind === 'type' ? c.types.filter((t) => t.cat === typeObj.cat && t.slug !== typeObj.slug) : [];

  const body = `
<section class="page-head${scope.kind !== 'all' ? ' page-head-media' : ''}"><div class="wrap page-head-in">
  <div>${breadcrumb(crumbs)}<h1>${esc(h1)}</h1><p class="lead">${esc(intro)}</p>
  ${typeList.length ? `<div class="type-chips sm">${typeList.map((t) => `<a class="type-chip" href="/produk/${t.slug}"><span>${esc(t.name)}</span><small>${t.count}</small></a>`).join('')}</div>` : ''}
  </div>
  ${scope.kind !== 'all' ? `<div class="page-head-art" aria-hidden="true">${illustration(scope.kind === 'type' ? (c.products.find((p) => p.type === scope.type) || {}).shape : scope.kind === 'brand' ? (brandItems[0] || {}).shape : catObj.shape, 'silver')}</div>` : ''}
</div></section>
<section class="section listing"><form class="wrap listing-in" id="listing" method="get" action="${path}" data-scope="${scopeJson}">
  ${sidebar}
  <div class="results">
    <div class="toolbar">
      <div class="tsearch">${icon('search', 18)}<input type="search" name="q" value="${esc(f.q)}" placeholder="Cari di ${esc(scope.kind === 'all' ? 'semua produk' : h1)}…" aria-label="Cari"></div>
      <label class="tsort"><span class="sr">Urutkan</span><select name="sort" aria-label="Urutkan">
        <option value="az"${f.sort === 'az' ? ' selected' : ''}>Nama A–Z</option><option value="za"${f.sort === 'za' ? ' selected' : ''}>Nama Z–A</option><option value="baru"${f.sort === 'baru' ? ' selected' : ''}>Terbaru</option><option value="kode"${f.sort === 'kode' ? ' selected' : ''}>Kode</option>
      </select></label>
      <button type="button" class="btn btn-ghost btn-sm filters-open">${icon('filter', 18)} Filter<span class="fcount"${chips.length ? '' : ' hidden'}>${chips.length}</span></button>
    </div>
    <div class="result-meta"><span class="result-count"><strong>${fmt(total)}</strong> produk</span><div class="active-chips">${chips.map(([k, v, l]) => `<a class="achip" href="${qs({ [k]: k === 'cat' ? '' : (k === 'type' ? f.type : k === 'brand' ? f.brand : f.color).filter((x) => x !== v).join(',') })}" data-remove="${k}:${esc(v)}">${esc(l)} ${icon('close', 12)}</a>`).join('')}${chips.length ? `<a class="achip clear" href="${path}" data-reset>Hapus semua</a>` : ''}</div></div>
    <div class="pgrid" id="grid">${items.length ? items.map((p) => productCard(p, n.types[p.type])).join('') : emptyState(path)}</div>
    <div class="loadmore-wrap"></div>
    ${pager}
  </div>
</form></section>
${scope.kind === 'brand' ? `<section class="section section-alt"><div class="wrap"><h2 class="h3">Merek lainnya</h2><div class="brands">${c.brands.filter((b) => b.name !== 'Lainnya' && b.name !== scope.brand).map((b) => `<a class="brand-pill" href="/merek/${b.slug}">${esc(b.name)}<small>${b.count}</small></a>`).join('')}</div></div></section>` : ''}
${siblingTypes.length ? `<section class="section section-alt"><div class="wrap"><h2 class="h3">Jenis lain di ${esc(catObj.name)}</h2><div class="type-chips">${siblingTypes.map((t) => `<a class="type-chip" href="/produk/${t.slug}"><span>${esc(t.name)}</span><small>${t.count}</small></a>`).join('')}</div></div></section>` : ''}`;

  const canonicalPath = page > 1 && !isFiltered ? `${path}?page=${page}` : path;
  return layout({
    path: canonicalPath, active: scope.kind === 'cat' ? 'kategori' : 'produk', q: scope.kind === 'all' ? f.q : '',
    title: page > 1 ? `${title} — Hal. ${page}` : title,
    description: intro,
    robots: isFiltered ? 'noindex, follow' : '',
    prev: !isFiltered && page > 1 ? (page === 2 ? path : `${path}?page=${page - 1}`) : '',
    next: !isFiltered && page < pages ? `${path}?page=${page + 1}` : '',
    jsonld: [breadcrumbLd(crumbs), {
      '@context': 'https://schema.org', '@type': 'CollectionPage', name: h1, url: SITE.url + path,
      mainEntity: { '@type': 'ItemList', numberOfItems: total, itemListElement: items.slice(0, 24).map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE.url}/sku/${p.slug}`, name: p.name })) },
    }],
    body,
  }, c);
}

function emptyState(path) {
  return `<div class="empty">${icon('search', 40)}<h3>Produk tidak ditemukan</h3><p>Coba kata kunci lain atau kurangi filter. Atau tanyakan langsung ke marketing kami.</p><div class="empty-act"><a class="btn btn-ghost" href="${path}" data-reset>Reset filter</a><button class="btn btn-wa" type="button" data-open-wa>${WA_ICON(18)} Tanya Marketing</button></div></div>`;
}

/* ============================== PRODUK ============================== */
function productPage(c, p) {
  const n = names(c);
  const cat = c.categories.find((x) => x.slug === p.cat);
  const typeName = n.types[p.type] || '';
  const url = `${SITE.url}/sku/${p.slug}`;
  const crumbs = [{ name: 'Beranda', href: '/' }, { name: cat.name, href: `/kategori/${cat.slug}` }];
  if (p.type) crumbs.push({ name: typeName, href: `/produk/${p.type}` });
  crumbs.push({ name: p.name, href: `/sku/${p.slug}` });

  const variants = c.products.filter((x) => x !== p && x.type === p.type && x.brand === p.brand && p.type).slice(0, 12);
  const related = c.products.filter((x) => x !== p && (p.type ? x.type === p.type : x.cat === p.cat) && x.brand !== p.brand).slice(0, 8);
  const more = related.length < 4 ? c.products.filter((x) => x !== p && x.cat === p.cat && !related.includes(x)).slice(0, 8 - related.length) : [];

  const desc = [
    `${p.name} adalah produk ${typeName ? typeName + ' dalam kategori ' : ''}${cat.name} dari merek ${p.brand}${p.colorLabel ? `, warna ${p.colorLabel.toLowerCase()}` : ''}${p.satuan ? `, dijual per ${p.satuan.toLowerCase()}` : ''}.`,
    p.desc ? p.desc : '',
    cat.intro,
    `Tersedia di ${OUTLETS.map((o) => o.short).join(', ')}. Hubungi marketing kami via WhatsApp untuk harga terbaru dan ketersediaan stok.`,
  ].filter(Boolean);
  const metaDesc = `${p.name} (${p.kode}) — ${typeName || cat.name} merek ${p.brand}${p.colorLabel ? ', ' + p.colorLabel.toLowerCase() : ''}. Cek harga & stok via WhatsApp di Mega Aluminium ${OUTLETS.map((o) => o.short.split(' ')[0]).join(', ')}.`;

  const specs = [
    ['Kode', `<code>${esc(p.kode)}</code>`],
    ['Merek', brandLink(c, p.brand)],
    ['Kategori', `<a href="/kategori/${cat.slug}">${esc(cat.name)}</a>`],
    typeName ? ['Jenis', `<a href="/produk/${p.type}">${esc(typeName)}</a>`] : null,
    p.colorLabel ? ['Warna', `<span class="dot" style="background:${swatch(p.color)}"></span>${esc(p.colorLabel)}`] : null,
    p.satuan ? ['Satuan', esc(p.satuan)] : null,
    p.berat ? ['Berat', esc(p.berat)] : null,
    ['Ketersediaan', 'Tanyakan stok ke cabang'],
  ].filter(Boolean);

  const pick = waPicker('wa-product', { ...p, catName: cat.name, url });

  const body = `
<section class="pdp"><div class="wrap">
  ${breadcrumb(crumbs)}
  <div class="pdp-grid">
    <div class="pdp-media">
      <div class="pdp-figure">${illustration(p.shape, p.color, { label: `Ilustrasi ${p.name}` })}${p.isNew ? '<span class="tag-new">Baru</span>' : ''}<span class="pdp-note">Ilustrasi</span></div>
      ${variants.length ? `<div class="variants"><h2 class="h6">Varian lain ${esc(p.brand)} ${esc(typeName)}</h2><div class="variant-list">${variants.map((v) => {
        const dup = !v.colorLabel || variants.filter((x) => x.colorLabel === v.colorLabel).length > 1;
        const series = (v.name.match(/\b[A-Z]?-?\d{3,5}[A-Z]?\b/) || [])[0];
        const label = dup ? [v.colorLabel, series || v.kode].filter(Boolean).join(' · ') : v.colorLabel;
        return `<a href="/sku/${v.slug}" class="variant" title="${esc(v.name)}"><span class="dot lg" style="background:${swatch(v.color)}"></span><span>${esc(label)}</span></a>`;
      }).join('')}</div></div>` : ''}
    </div>
    <div class="pdp-info">
      <div class="pdp-eyebrow">${brandLink(c, p.brand)}${typeName ? ` · <a href="/produk/${p.type}">${esc(typeName)}</a>` : ''}</div>
      <h1>${esc(p.name)}</h1>
      <div class="pdp-badges">
        <button type="button" class="kode" data-copy="${esc(p.kode)}" title="Salin kode">${icon('copy', 14)} ${esc(p.kode)}</button>
        ${p.colorLabel ? `<span class="badge"><span class="dot" style="background:${swatch(p.color)}"></span>${esc(p.colorLabel)}</span>` : ''}
        ${p.satuan ? `<span class="badge">${icon('box', 14)} Per ${esc(p.satuan.toLowerCase())}</span>` : ''}
        ${p.isNew ? '<span class="badge badge-new">Barang baru</span>' : ''}
      </div>
      <div class="order-card">
        <div class="order-head"><div><h2>Tanya harga &amp; stok</h2><p>Detail produk otomatis terkirim ke WhatsApp marketing.</p></div>${WA_ICON(30)}</div>
        ${pick}
      </div>
      <div class="pdp-assure">
        <span>${icon('shield', 18)} Produk berkualitas</span><span>${icon('store', 18)} ${OUTLETS.length} cabang</span><span>${icon('chat', 18)} Konsultasi via WhatsApp</span>
      </div>
      <div class="pdp-share"><button type="button" class="btn btn-ghost btn-sm" data-share>${icon('share', 16)} Bagikan</button><button type="button" class="btn btn-ghost btn-sm" data-copy="${esc(url)}">${icon('copy', 16)} Salin link</button></div>
    </div>
  </div>

  <div class="pdp-details">
    <div class="pdp-desc"><h2>Deskripsi produk</h2>${desc.map((d) => `<p>${esc(d)}</p>`).join('')}</div>
    <div class="pdp-specs"><h2>Spesifikasi</h2><table>${specs.map(([k, v]) => `<tr><th scope="row">${k}</th><td>${v}</td></tr>`).join('')}</table></div>
  </div>
</div></section>
${related.length + more.length ? `<section class="section section-alt"><div class="wrap">
  <div class="section-head"><div><span class="kicker">Rekomendasi</span><h2>Produk terkait</h2></div>${p.type ? `<a class="link-more" href="/produk/${p.type}">Semua ${esc(typeName)} ${icon('arrow', 16)}</a>` : ''}</div>
  <div class="pgrid">${related.concat(more).map((x) => productCard(x, n.types[x.type])).join('')}</div>
</div></section>` : ''}
<div class="sticky-order"><div><strong>${esc(p.name)}</strong><small>${esc(p.kode)}</small></div><a href="#wa-product" class="btn btn-wa">${WA_ICON(18)} Tanya Harga</a></div>`;

  return layout({
    path: `/sku/${p.slug}`, active: 'produk', ogType: 'product', bodyClass: 'page-pdp',
    title: `${p.name} | ${p.brand} — ${SITE.name}`.slice(0, 90),
    description: metaDesc,
    jsonld: [breadcrumbLd(crumbs), {
      '@context': 'https://schema.org', '@type': 'Product',
      name: p.name, sku: p.kode, mpn: p.kode, category: [cat.name, typeName].filter(Boolean).join(' > '),
      brand: { '@type': 'Brand', name: p.brand },
      color: p.colorLabel || undefined,
      description: desc.slice(0, 2).join(' '),
      image: `${SITE.url}/img/sku/${p.slug}.svg`,
      url,
      manufacturer: p.brand !== 'Lainnya' ? { '@type': 'Organization', name: p.brand } : undefined,
      seller: { '@id': SITE.url + '/#org' },
    }],
    body,
  }, c);
}

/* ============================== LOKASI ============================== */
function locationsPage(c) {
  const crumbs = [{ name: 'Beranda', href: '/' }, { name: 'Lokasi Cabang', href: '/lokasi' }];
  const body = `
<section class="page-head"><div class="wrap">${breadcrumb(crumbs)}<h1>Lokasi Cabang Mega Aluminium</h1><p class="lead">Kunjungi cabang terdekat untuk melihat produk secara langsung, atau hubungi marketing kami via WhatsApp.</p></div></section>
<section class="section"><div class="wrap outlet-grid full">${OUTLETS.map((o) => outletCard(o, true)).join('')}</div></section>`;
  return layout({
    path: '/lokasi', active: 'lokasi',
    title: `Lokasi Cabang & Kontak Marketing — ${SITE.name}`,
    description: `Alamat dan nomor WhatsApp marketing Mega Aluminium: ${OUTLETS.map((o) => (o.city !== o.short ? `${o.short} (${o.city})` : o.short)).join(', ')}.`,
    jsonld: [breadcrumbLd(crumbs), orgLd(), ...OUTLETS.map(storeLd)],
    body,
  }, c);
}

/* ============================== TENTANG ============================== */
function aboutPage(c) {
  const crumbs = [{ name: 'Beranda', href: '/' }, { name: 'Tentang Kami', href: '/tentang' }];
  const body = `
<section class="page-head"><div class="wrap">${breadcrumb(crumbs)}<h1>Tentang Mega Aluminium</h1><p class="lead">Mitra penyedia aluminium dan aksesoris kusen untuk tukang, kontraktor, toko dan pemilik rumah.</p></div></section>
<section class="section"><div class="wrap about">
  <div class="about-text">
    <p>Mega Aluminium hadir untuk memenuhi kebutuhan aluminium Anda dengan pelayanan terbaik, pilihan produk lengkap, dan dukungan cabang yang siap melayani di ${OUTLETS.map((o) => o.city).join(', ')}.</p>
    <p>Kami menyediakan ${fmt(c.products.length)} produk aktif dalam ${c.categories.length} kategori — mulai dari profil kusen 3" dan 4", profil pintu dan jendela (sliding maupun casement), jalusi dan spandrel, hollow dan siku, ACP untuk fasad dan signage, kaca, hingga hardware seperti kunci, handle, engsel dan roda.</p>
    <p>Produk tersedia dari berbagai merek terpercaya seperti ${c.brands.filter((b) => !['Lainnya', 'Ekonomi'].includes(b.name)).slice(0, 10).map((b) => b.name).join(', ')}, dengan pilihan warna lengkap.</p>
    <h2>Mengapa memilih kami?</h2>
    <ul class="checklist">
      <li>${icon('check', 18)} Pilihan produk lengkap dalam satu tempat</li>
      <li>${icon('check', 18)} Cocok untuk rumah tinggal, ruko maupun proyek</li>
      <li>${icon('check', 18)} Konsultasi cepat via WhatsApp dengan marketing cabang</li>
      <li>${icon('check', 18)} ${OUTLETS.length} cabang siap melayani Anda</li>
    </ul>
    <button class="btn btn-wa" type="button" data-open-wa>${WA_ICON(18)} Hubungi Kami</button>
  </div>
  <div class="about-art" aria-hidden="true">${['kusen', 'rel', 'acp', 'engsel'].map((s, i) => `<div>${illustration(s, ['silver', 'hitam', 'biru', 'coklat'][i])}</div>`).join('')}</div>
</div></section>`;
  return layout({ path: '/tentang', active: 'tentang', title: `Tentang Kami — ${SITE.name}`, description: `Profil ${SITE.name}: penyedia aluminium dan aksesoris kusen dengan ${OUTLETS.length} cabang di ${OUTLETS.map((o) => o.city).join(', ')}.`, jsonld: [breadcrumbLd(crumbs), orgLd()], body }, c);
}

/* =============================== 404 =============================== */
function notFoundPage(c, path) {
  const body = `<section class="section"><div class="wrap nf">${illustration('box', 'silver')}<h1>Halaman tidak ditemukan</h1><p class="lead">Produk atau halaman yang Anda cari mungkin sudah dipindah atau tidak aktif.</p>
  <form class="hero-search" action="/produk" method="get">${icon('search', 20)}<input type="search" name="q" placeholder="Cari produk…" aria-label="Cari produk"><button class="btn btn-primary">Cari</button></form>
  <p><a class="btn btn-ghost" href="/">Kembali ke beranda</a></p></div></section>`;
  return layout({ path, title: `Halaman tidak ditemukan — ${SITE.name}`, robots: 'noindex, follow', body }, c);
}

/* ============================== SEO files ============================== */
function sitemapXml(c) {
  const d = new Date(c.builtAt).toISOString().slice(0, 10);
  const u = (loc, pr, freq) => `<url><loc>${SITE.url}${loc}</loc><lastmod>${d}</lastmod><changefreq>${freq}</changefreq><priority>${pr}</priority></url>`;
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[
  u('/', '1.0', 'daily'), u('/produk', '0.9', 'daily'), u('/kategori', '0.8', 'weekly'), u('/lokasi', '0.7', 'monthly'), u('/tentang', '0.5', 'monthly'),
  ...c.categories.map((x) => u(`/kategori/${x.slug}`, '0.8', 'weekly')),
  ...c.types.map((x) => u(`/produk/${x.slug}`, '0.7', 'weekly')),
  u('/merek', '0.7', 'weekly'),
  ...c.brands.filter((b) => b.name !== 'Lainnya').map((b) => u(`/merek/${b.slug}`, '0.7', 'weekly')),
  ...c.products.map((p) => u(`/sku/${p.slug}`, '0.6', 'weekly')),
].join('\n')}
</urlset>`;
}

function robotsTxt() {
  return `User-agent: *
Allow: /
Disallow: /api/
Disallow: /*?*q=
Disallow: /*?*color=
Disallow: /*?*type=
Disallow: /*?*sort=

Sitemap: ${SITE.url}/sitemap.xml
`;
}

function catalogJson(c) {
  return JSON.stringify({
    v: c.builtAt,
    cats: Object.fromEntries(c.categories.map((x) => [x.slug, x.name])),
    types: Object.fromEntries(c.types.map((x) => [x.slug, x.name])),
    p: c.products.map((p) => [p.kode, p.name, p.slug, p.cat, p.type, p.brand, p.color, p.colorLabel, p.satuan, p.isNew ? 1 : 0, p.shape]),
  });
}


/* ===================== src/app.js ===================== */

/**
 * Router utama. route() murni (tanpa I/O) supaya bisa diuji/di-preview lokal.
 */
const HTML = 'text/html; charset=utf-8';

// URL lama (website sebelumnya) -> URL baru
const REDIRECTS = {
  '/locations': '/lokasi', '/location': '/lokasi', '/contact': '/lokasi', '/kontak': '/lokasi',
  '/products': '/produk', '/product': '/produk', '/categories': '/kategori', '/about': '/tentang',
  '/home': '/', '/index.html': '/',
};

function parseQuery(search) {
  const q = {};
  (search || '').replace(/^\?/, '').split('&').filter(Boolean).forEach((pair) => {
    const i = pair.indexOf('=');
    const k = decodeURIComponent((i < 0 ? pair : pair.slice(0, i)).replace(/\+/g, ' '));
    let v = '';
    try { v = i < 0 ? '' : decodeURIComponent(pair.slice(i + 1).replace(/\+/g, ' ')); } catch { v = pair.slice(i + 1); }
    (q[k] ||= []).push(v);
  });
  return q;
}

/** @returns {{status:number, type?:string, body?:string, location?:string, cache?:string}} */
function route(catalog, pathname, search) {
  let path = decodeURIComponent(pathname || '/');
  if (path.length > 1 && path.endsWith('/')) return { status: 301, location: path.replace(/\/+$/, '') + (search || '') };
  const lower = path.toLowerCase();
  if (REDIRECTS[lower]) return { status: 301, location: REDIRECTS[lower] };
  if (lower.startsWith('/products/') || lower.startsWith('/product/')) return { status: 301, location: '/produk' };
  const query = parseQuery(search);

  if (path === '/') return { status: 200, type: HTML, body: homePage(catalog) };
  if (path === '/kategori') return { status: 200, type: HTML, body: categoriesPage(catalog) };
  if (path === '/produk') {
    // URL lama filter merek (/produk?brand=Dacon) -> halaman merek (/merek/dacon)
    const keys = Object.keys(query).filter((k) => query[k].some(Boolean));
    if (keys.length === 1 && keys[0] === 'brand' && query.brand.length === 1 && !query.brand[0].includes(',')) {
      const b = catalog.brands.find((x) => x.name.toLowerCase() === query.brand[0].trim().toLowerCase());
      if (b && b.name !== 'Lainnya') return { status: 301, location: `/merek/${b.slug}` };
    }
  }
  if (path === '/merek') return { status: 200, type: HTML, body: brandsPage(catalog) };
  if (path === '/produk') return { status: 200, type: HTML, body: listingPage(catalog, { kind: 'all' }, query, path) };
  if (path === '/lokasi') return { status: 200, type: HTML, body: locationsPage(catalog) };
  if (path === '/tentang') return { status: 200, type: HTML, body: aboutPage(catalog) };
  if (path === '/sitemap.xml') return { status: 200, type: 'application/xml; charset=utf-8', body: sitemapXml(catalog) };
  if (path === '/robots.txt') return { status: 200, type: 'text/plain; charset=utf-8', body: robotsTxt() };
  if (path === '/api/catalog.json') return { status: 200, type: 'application/json; charset=utf-8', body: catalogJson(catalog), cache: 'public, max-age=300' };

  let m;
  if ((m = path.match(/^\/kategori\/([a-z0-9-]+)$/))) {
    if (catalog.categories.some((c) => c.slug === m[1])) return { status: 200, type: HTML, body: listingPage(catalog, { kind: 'cat', cat: m[1] }, query, path) };
  }
  if ((m = path.match(/^\/merek\/([a-z0-9-]+)$/))) {
    const b = catalog.brands.find((x) => x.slug === m[1] && x.name !== 'Lainnya');
    if (b) return { status: 200, type: HTML, body: listingPage(catalog, { kind: 'brand', brand: b.name }, query, path) };
  }
  if ((m = path.match(/^\/produk\/([a-z0-9-]+)$/))) {
    if (catalog.types.some((t) => t.slug === m[1])) return { status: 200, type: HTML, body: listingPage(catalog, { kind: 'type', type: m[1] }, query, path) };
    if (catalog.categories.some((c) => c.slug === m[1])) return { status: 301, location: `/kategori/${m[1]}` };
  }
  if ((m = path.match(/^\/(sku|img\/sku)\/([^/]+?)(\.svg)?$/))) {
    const slug = m[2].toLowerCase();
    // kode produk = bagian setelah tanda '-' terakhir (mis. ...-alm2417)
    const kode = slug.split('-').pop();
    const p = catalog.byKode.get(kode) || catalog.products.find((x) => x.slug === slug);
    if (p) {
      if (m[1] === 'img/sku') {
        return { status: 200, type: 'image/svg+xml', body: illustration(p.shape, p.color, { uid: 'x', label: p.name }).replace('<svg ', '<svg width="960" height="720" style="background:#f3f6fb" '), cache: 'public, max-age=86400' };
      }
      if (slug !== p.slug) return { status: 301, location: `/sku/${p.slug}` };
      return { status: 200, type: HTML, body: productPage(catalog, p) };
    }
  }
  return { status: 404, type: HTML, body: notFoundPage(catalog, path) };
}


/* ===================== entry (_worker.js) ===================== */
const STATIC_RE = /^\/(assets\/|favicon\.(svg|ico)$|google[\w-]*\.html$|BingSiteAuth\.xml$)/;

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (STATIC_RE.test(url.pathname)) return env.ASSETS.fetch(request);
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method not allowed', { status: 405 });

    if (url.hostname === 'megaaluminium.co.id') {
      return Response.redirect('https://www.megaaluminium.co.id' + url.pathname + url.search, 301);
    }

    const force = !!env.REFRESH_KEY && url.searchParams.get('refresh') === env.REFRESH_KEY;
    const cache = caches.default;
    const cacheKey = new Request(url.origin + url.pathname + url.search, { method: 'GET' });
    if (!force) {
      const hit = await cache.match(cacheKey);
      if (hit) return hit;
    }

    let catalog;
    try {
      catalog = await getCatalog(env, ctx, { force });
    } catch (e) {
      return new Response('<!doctype html><meta charset="utf-8"><title>Sedang pemeliharaan</title><body style="font-family:sans-serif;padding:40px;text-align:center"><h1>Katalog sedang dimuat ulang</h1><p>Silakan coba beberapa saat lagi.</p></body>',
        { status: 503, headers: { 'content-type': 'text/html; charset=utf-8', 'retry-after': '60' } });
    }

    const r = route(catalog, url.pathname, url.search.replace(/[?&]refresh=[^&]*/, ''));
    if (r.location) return new Response(null, { status: r.status, headers: { location: r.location } });

    const res = new Response(request.method === 'HEAD' ? null : r.body, {
      status: r.status,
      headers: {
        'content-type': r.type,
        'cache-control': r.cache || `public, max-age=60, s-maxage=${SHEET.cacheMinutes * 60}`,
        'x-content-type-options': 'nosniff',
        'referrer-policy': 'strict-origin-when-cross-origin',
      },
    });
    if (r.status === 200 && request.method === 'GET') ctx.waitUntil(cache.put(cacheKey, res.clone()));
    return res;
  },
};
