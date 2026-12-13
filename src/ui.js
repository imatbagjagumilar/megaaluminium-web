/**
 * Komponen UI dasar: layout, header, footer, ikon, picker WhatsApp.
 */
import { SITE, OUTLETS, NETWORK } from './config.js';
import { esc, formatPhone } from '../public/assets/js/shared.js';

export const ASSET_VERSION = '20261213a';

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
export function icon(name, size = 20, cls = '') {
  return `<svg class="ic ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[name] || ''}</svg>`;
}
export const WA_ICON = (s = 20) =>
  `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm5.8 14.06c-.24.68-1.42 1.33-1.95 1.38-.5.05-.97.23-3.27-.68-2.77-1.09-4.52-3.92-4.66-4.1-.13-.18-1.11-1.48-1.11-2.82 0-1.34.7-2 .95-2.27.24-.27.53-.34.71-.34l.51.01c.16.01.38-.06.6.46.23.55.77 1.89.84 2.03.07.14.11.3.02.48-.09.18-.14.3-.27.46-.14.16-.29.36-.41.48-.14.14-.28.28-.12.56.16.27.71 1.17 1.53 1.9 1.05.94 1.94 1.23 2.21 1.37.27.14.43.11.59-.07.16-.18.68-.79.86-1.06.18-.27.36-.23.61-.14.25.09 1.59.75 1.86.89.27.14.45.2.52.32.07.11.07.66-.17 1.34z"/></svg>`;

/* --------------------------- WA Picker --------------------------- */
/** Komponen pilih cabang -> marketing -> chat WA. product = null untuk tanya umum. */
export function waPicker(id, product) {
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
export function layout(o, catalog) {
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

export function breadcrumb(items) {
  return `<nav class="crumbs" aria-label="Breadcrumb"><ol>${items
    .map((it, i) => (i < items.length - 1 ? `<li><a href="${it.href}">${esc(it.name)}</a></li>` : `<li aria-current="page">${esc(it.name)}</li>`))
    .join('')}</ol></nav>`;
}
export function breadcrumbLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: SITE.url + it.href })),
  };
}

export function outletPhones(o) {
  return o.marketing.map((m) => formatPhone(m.phone)).join(', ');
}
