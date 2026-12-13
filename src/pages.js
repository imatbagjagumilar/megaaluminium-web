/**
 * Halaman-halaman website.
 */
import { SITE, OUTLETS, PAGE_SIZE } from './config.js';
import { esc, illustration, productCard, swatch, waLink, formatPhone } from '../public/assets/js/shared.js';
import { applyFilters, sortProducts, facets } from '../public/assets/js/filter.js';
import { layout, icon, WA_ICON, waPicker, breadcrumb, breadcrumbLd } from './ui.js';

const names = (c) => ({
  types: Object.fromEntries(c.types.map((t) => [t.slug, t.name])),
  cats: Object.fromEntries(c.categories.map((x) => [x.slug, x.name])),
});
const fmt = (n) => n.toLocaleString('id-ID');
/** URL halaman merek. "Lainnya" tidak punya halaman sendiri. */
export const brandHref = (c, name) => {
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
export function homePage(c) {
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
export function categoriesPage(c) {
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
export function brandsPage(c) {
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
export function listingPage(c, scope, query, path) {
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
export function productPage(c, p) {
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
export function locationsPage(c) {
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
export function aboutPage(c) {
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
export function notFoundPage(c, path) {
  const body = `<section class="section"><div class="wrap nf">${illustration('box', 'silver')}<h1>Halaman tidak ditemukan</h1><p class="lead">Produk atau halaman yang Anda cari mungkin sudah dipindah atau tidak aktif.</p>
  <form class="hero-search" action="/produk" method="get">${icon('search', 20)}<input type="search" name="q" placeholder="Cari produk…" aria-label="Cari produk"><button class="btn btn-primary">Cari</button></form>
  <p><a class="btn btn-ghost" href="/">Kembali ke beranda</a></p></div></section>`;
  return layout({ path, title: `Halaman tidak ditemukan — ${SITE.name}`, robots: 'noindex, follow', body }, c);
}

/* ============================== SEO files ============================== */
export function sitemapXml(c) {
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

export function robotsTxt() {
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

export function catalogJson(c) {
  return JSON.stringify({
    v: c.builtAt,
    cats: Object.fromEntries(c.categories.map((x) => [x.slug, x.name])),
    types: Object.fromEntries(c.types.map((x) => [x.slug, x.name])),
    p: c.products.map((p) => [p.kode, p.name, p.slug, p.cat, p.type, p.brand, p.color, p.colorLabel, p.satuan, p.isNew ? 1 : 0, p.shape]),
  });
}
