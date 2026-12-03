/**
 * Modul bersama (dipakai di server Cloudflare & di browser):
 * util, ilustrasi SVG produk, kartu produk, pencarian, link WhatsApp.
 */

export const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export function slugify(s) {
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
export const PALETTE = {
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
export const swatch = (key) => (PALETTE[key] || PALETTE.silver)[1];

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
export function illustration(shape, colorKey, opts = {}) {
  const pal = PALETTE[colorKey] || PALETTE.silver;
  const id = 'i' + (opts.uid || (++_uid).toString(36) + Math.random().toString(36).slice(2, 6));
  const body = PROFILES[shape] ? extruded(PROFILES[shape], pal, id) : flat(shape, pal, id);
  const label = opts.label ? ` role="img" aria-label="${esc(opts.label)}"` : ' aria-hidden="true"';
  return `<svg viewBox="0 0 240 180" xmlns="http://www.w3.org/2000/svg" class="illus"${label}>${body}</svg>`;
}

/* --------------------------- Kartu produk --------------------------- */
export function productCard(p, typeName) {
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
export function normalize(s) {
  return String(s || '').toLowerCase().replace(/["”“]/g, ' inch ').replace(/[^a-z0-9]+/g, ' ').trim();
}
export function haystack(p, typeName, catName) {
  return normalize([p.name, p.kode, p.brand, typeName, catName, p.colorLabel, p.satuan, p.desc].join(' '));
}
export function matchQuery(hay, q) {
  const terms = normalize(q).split(' ').filter(Boolean);
  return terms.every((t) => hay.includes(t) || (SYN[t] && hay.includes(SYN[t])));
}

/* ------------------------------ WhatsApp ------------------------------ */
export function waNumber(phone) {
  let n = String(phone).replace(/\D/g, '');
  if (n.startsWith('0')) n = '62' + n.slice(1);
  else if (n.startsWith('8')) n = '62' + n;
  return n;
}
export function waLink(phone, text) {
  return `https://wa.me/${waNumber(phone)}?text=${encodeURIComponent(text)}`;
}
export function formatPhone(phone) {
  const n = String(phone).replace(/\D/g, '');
  return n.replace(/^(\d{4})(\d{4})(\d+)$/, '$1-$2-$3');
}
