import { esc, productCard, waLink, normalize, matchQuery, haystack } from './shared.js';
import { applyFilters, sortProducts, facets } from './filter.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const OUTLETS = window.MA_OUTLETS || [];
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem('ma:' + k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem('ma:' + k, JSON.stringify(v)); } catch {} },
};

/* ------------------------------ Katalog JSON ------------------------------ */
let catalogPromise;
function loadCatalog() {
  if (!catalogPromise) {
    catalogPromise = fetch('/api/catalog.json')
      .then((r) => r.json())
      .then((d) => ({
        names: { cats: d.cats, types: d.types },
        products: d.p.map(([kode, name, slug, cat, type, brand, color, colorLabel, satuan, isNew, shape]) =>
          ({ kode, name, slug, cat, type, brand, color, colorLabel, satuan, isNew: !!isNew, shape })),
      }))
      .catch(() => (catalogPromise = null));
  }
  return catalogPromise;
}

/* ------------------------------ Drawer menu ------------------------------ */
const drawer = $('#drawer');
const menuBtn = $('.menu-btn');
function setDrawer(open) {
  if (!drawer) return;
  drawer.hidden = !open;
  document.body.classList.toggle('no-scroll', open);
  menuBtn && menuBtn.setAttribute('aria-expanded', String(open));
}
menuBtn && menuBtn.addEventListener('click', () => setDrawer(true));
drawer && drawer.addEventListener('click', (e) => { if (e.target === drawer || e.target.closest('.drawer-close')) setDrawer(false); });

/* ------------------------------ Header shadow ------------------------------ */
const header = $('.header');
const onScroll = () => header && header.classList.toggle('is-stuck', window.scrollY > 8);
window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

/* ------------------------------ WhatsApp picker ------------------------------ */
function buildMessage(outlet, mkt, product, qty, note) {
  const lines = [`Halo Kak ${mkt.name} (${outlet.name}),`];
  if (product) {
    lines.push('', 'Saya tertarik dengan produk berikut:', '', `*${product.name}*`, `Kode: ${product.kode}`);
    if (product.brand) lines.push(`Merek: ${product.brand}`);
    if (product.color) lines.push(`Warna: ${product.color}`);
    if (product.cat) lines.push(`Kategori: ${product.cat}`);
    if (qty) lines.push(`Jumlah: ${qty} ${product.satuan || 'pcs'}`);
    else if (product.satuan) lines.push(`Satuan: ${product.satuan}`);
    lines.push(`Link: ${product.url}`);
    if (note) lines.push('', `Catatan: ${note}`);
    lines.push('', `Mohon info harga dan ketersediaan stok di cabang ${outlet.short}. Terima kasih.`);
  } else {
    lines.push('', note ? note : 'Saya ingin konsultasi mengenai produk aluminium.', '', `(Dari website ${location.host})`);
  }
  return lines.join('\n');
}

function initPicker(root) {
  if (!root || root.dataset.ready) return;
  root.dataset.ready = '1';
  const product = root.dataset.product ? JSON.parse(root.dataset.product) : null;
  const mktBox = $('.wap-marketing', root);
  const go = $('.wap-go', root);
  const qty = $('.wap-qty input', root);
  const note = $('.wap-note', root);
  let outlet = null, mkt = null;

  const update = () => {
    const ready = outlet && mkt;
    go.classList.toggle('is-disabled', !ready);
    go.setAttribute('aria-disabled', String(!ready));
    $('span', go).textContent = ready ? `Chat ${mkt.name} via WhatsApp` : outlet ? 'Pilih marketing' : 'Pilih cabang & marketing';
    go.href = ready ? waLink(mkt.phone, buildMessage(outlet, mkt, product, qty && qty.value > 0 ? qty.value : '', note.value.trim())) : '#';
  };

  const renderMkt = () => {
    if (!outlet) { mktBox.innerHTML = '<p class="wap-hint">Pilih cabang terlebih dahulu.</p>'; return; }
    mktBox.innerHTML = `<div class="wap-mkt-list" role="radiogroup" aria-label="Pilih marketing">${outlet.marketing.map((m, i) => `
      <label class="wap-mkt"><input type="radio" name="${root.id}-mkt" value="${i}">
      <span class="wap-mkt-card"><span class="avatar">${esc(m.name.replace(/[^A-Za-z0-9 ]/g, '').split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase())}</span>
      <span><strong>${esc(m.name)}</strong><small>${esc(m.phone.replace(/^(\d{4})(\d{4})(\d+)$/, '$1-$2-$3'))}</small></span></span></label>`).join('')}</div>`;
    const saved = store.get('pick');
    if (saved && saved.outlet === outlet.id && outlet.marketing[saved.mkt]) {
      const r = $$(`input[value="${saved.mkt}"]`, mktBox)[0];
      if (r) { r.checked = true; mkt = outlet.marketing[saved.mkt]; }
    }
  };

  root.addEventListener('change', (e) => {
    const t = e.target;
    if (t.name === `${root.id}-outlet`) {
      outlet = OUTLETS.find((o) => o.id === t.value); mkt = null; renderMkt();
    } else if (t.name === `${root.id}-mkt`) {
      mkt = outlet.marketing[+t.value];
      store.set('pick', { outlet: outlet.id, mkt: +t.value });
    }
    update();
  });
  root.addEventListener('input', update);
  $$('.qty-btn', root).forEach((b) => b.addEventListener('click', () => {
    qty.value = Math.max(0, (parseInt(qty.value, 10) || 0) + +b.dataset.qty) || ''; update();
  }));
  go.addEventListener('click', (e) => {
    if (go.classList.contains('is-disabled')) {
      e.preventDefault();
      const target = outlet ? mktBox : $('.wap-outlets', root);
      target.classList.remove('shake'); void target.offsetWidth; target.classList.add('shake');
    } else if (window.gtag) window.gtag('event', 'whatsapp_click', { outlet: outlet.id, product: product && product.kode });
  });

  // pulihkan pilihan terakhir
  const saved = store.get('pick');
  if (saved) {
    const r = $(`input[name="${root.id}-outlet"][value="${saved.outlet}"]`, root);
    if (r) { r.checked = true; outlet = OUTLETS.find((o) => o.id === saved.outlet); renderMkt(); }
  }
  update();
}
$$('.wap').forEach(initPicker);

/* ------------------------------ Modal WA ------------------------------ */
const modal = $('#wa-modal');
document.addEventListener('click', (e) => {
  const opener = e.target.closest('[data-open-wa]');
  if (opener && modal) {
    e.preventDefault(); setDrawer(false);
    if (modal.showModal) modal.showModal(); else modal.setAttribute('open', '');
    document.body.classList.add('no-scroll');
  }
  if (e.target === modal || e.target.closest('.modal-close')) { modal.close ? modal.close() : modal.removeAttribute('open'); }
});
modal && modal.addEventListener('close', () => document.body.classList.remove('no-scroll'));

/* ------------------------------ Copy & share ------------------------------ */
function toast(msg) {
  let t = $('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.textContent = msg; t.classList.add('show');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 1800);
}
document.addEventListener('click', async (e) => {
  const c = e.target.closest('[data-copy]');
  if (c) {
    try { await navigator.clipboard.writeText(c.dataset.copy); toast('Disalin: ' + (c.dataset.copy.length > 40 ? 'link produk' : c.dataset.copy)); } catch { toast('Gagal menyalin'); }
  }
  const s = e.target.closest('[data-share]');
  if (s) {
    const data = { title: document.title, url: location.href };
    if (navigator.share) { try { await navigator.share(data); } catch {} }
    else window.open(waLink('', `${document.title}\n${location.href}`).replace('wa.me/?', 'wa.me/?'), '_blank');
  }
});

/* ------------------------------ Sticky order bar ------------------------------ */
const orderCard = $('.order-card');
const sticky = $('.sticky-order');
if (orderCard && sticky && 'IntersectionObserver' in window) {
  new IntersectionObserver(([en]) => sticky.classList.toggle('show', !en.isIntersecting && en.boundingClientRect.top < 0)).observe(orderCard);
}

/* ------------------------------ Saran pencarian ------------------------------ */
$$('.hsearch').forEach((form) => {
  const input = $('input', form);
  const box = $('.suggest', form);
  let timer, idx = -1;
  input.addEventListener('focus', loadCatalog, { once: true });
  input.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(async () => {
      const q = input.value.trim();
      if (q.length < 2) { box.hidden = true; return; }
      const cat = await loadCatalog(); if (!cat) return;
      const typeHits = Object.entries(cat.names.types).filter(([, n]) => matchQuery(normalize(n), q)).slice(0, 3);
      const hits = [];
      for (const p of cat.products) {
        const h = p._h || (p._h = haystack(p, cat.names.types[p.type], cat.names.cats[p.cat]));
        if (matchQuery(h, q)) { hits.push(p); if (hits.length >= 7) break; }
      }
      idx = -1;
      box.innerHTML = (typeHits.length ? `<div class="sg-group">Jenis</div>${typeHits.map(([s, n]) => `<a class="sg-item" href="/produk/${s}"><span>${esc(n)}</span></a>`).join('')}` : '') +
        (hits.length ? `<div class="sg-group">Produk</div>${hits.map((p) => `<a class="sg-item" href="/sku/${p.slug}"><span>${esc(p.name)}</span><small>${esc(p.kode)}</small></a>`).join('')}` : '<div class="sg-empty">Tidak ada hasil</div>') +
        `<a class="sg-all" href="/produk?q=${encodeURIComponent(q)}">Lihat semua hasil untuk “${esc(q)}” →</a>`;
      box.hidden = false;
    }, 120);
  });
  input.addEventListener('keydown', (e) => {
    const items = $$('a', box);
    if (box.hidden || !items.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault(); idx = (idx + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
      items.forEach((a, i) => a.classList.toggle('is-active', i === idx));
    } else if (e.key === 'Enter' && idx >= 0) { e.preventDefault(); location.href = items[idx].href; }
    else if (e.key === 'Escape') box.hidden = true;
  });
  document.addEventListener('click', (e) => { if (!form.contains(e.target)) box.hidden = true; });
});

/* ------------------------------ Listing: filter instan ------------------------------ */
const listing = $('#listing');
if (listing) initListing(listing);

function initListing(form) {
  const meta = JSON.parse(form.dataset.scope);
  const grid = $('#grid', form);
  const countEl = $('.result-count strong', form);
  const chipsEl = $('.active-chips', form);
  const pager = $('.pager', form);
  const moreWrap = $('.loadmore-wrap', form);
  const panel = $('#filters-panel');
  let shown = meta.pageSize, current = [], data = null;

  $('.filters-open', form).addEventListener('click', () => { panel.classList.add('open'); document.body.classList.add('no-scroll'); });
  $('.filters-close', form).addEventListener('click', closePanel);
  $('.filters-apply', form).addEventListener('click', (e) => { if (data) { e.preventDefault(); closePanel(); } });
  function closePanel() { panel.classList.remove('open'); document.body.classList.remove('no-scroll'); }
  $$('.facet-more', form).forEach((b) => b.addEventListener('click', () => {
    const list = b.previousElementSibling; list.classList.toggle('is-open');
    b.textContent = list.classList.contains('is-open') ? 'Tampilkan lebih sedikit' : 'Tampilkan semua';
  }));

  const readForm = () => {
    const fd = new FormData(form);
    return { q: (fd.get('q') || '').toString(), cat: (fd.get('cat') || '').toString(), type: fd.getAll('type'), brand: fd.getAll('brand'), color: fd.getAll('color'), sort: (fd.get('sort') || 'az').toString() };
  };
  const toQS = (f) => {
    const o = { q: f.q, cat: f.cat, type: f.type.join(','), brand: f.brand.join(','), color: f.color.join(','), sort: f.sort === 'az' ? '' : f.sort };
    const s = Object.entries(o).filter(([, v]) => v).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');
    return meta.path + (s ? '?' + s : '');
  };

  function renderGrid() {
    const slice = current.slice(0, shown);
    grid.innerHTML = slice.length ? slice.map((p) => productCard(p, data.names.types[p.type])).join('') :
      `<div class="empty"><h3>Produk tidak ditemukan</h3><p>Coba kata kunci lain atau kurangi filter.</p><div class="empty-act"><a class="btn btn-ghost" href="${meta.path}" data-reset>Reset filter</a><button class="btn btn-wa" type="button" data-open-wa>Tanya Marketing</button></div></div>`;
    moreWrap.innerHTML = current.length > shown ? `<button type="button" class="btn btn-ghost loadmore">Muat lebih banyak <small>(${current.length - shown} lagi)</small></button>` : '';
  }

  function run(resetPage = true) {
    const f = readForm();
    current = sortProducts(applyFilters(data.products, f, data.names, meta.scope), f.sort);
    if (resetPage) shown = meta.pageSize;
    renderGrid();
    countEl.textContent = current.length.toLocaleString('id-ID');
    // facet counts
    const fc = facets(data.products, f, data.names, meta.scope);
    $$('[data-facet]', form).forEach((box) => {
      const key = box.dataset.facet;
      $$('small[data-count]', box).forEach((s) => {
        const n = fc[key][s.dataset.count] || 0;
        s.textContent = n;
        s.closest('label').classList.toggle('is-zero', !n);
      });
    });
    // chips
    const chips = [];
    if (f.cat) chips.push(['cat', f.cat, data.names.cats[f.cat]]);
    f.type.forEach((t) => chips.push(['type', t, data.names.types[t]]));
    f.brand.forEach((b) => chips.push(['brand', b, b]));
    f.color.forEach((c) => { const l = $(`input[name=color][value="${c}"]`, form); chips.push(['color', c, l ? l.closest('label').querySelector('.flabel').textContent : c]); });
    chipsEl.innerHTML = chips.map(([k, v, l]) => `<button type="button" class="achip" data-remove="${k}:${esc(v)}">${esc(l)} ✕</button>`).join('') + (chips.length ? `<a class="achip clear" href="${meta.path}" data-reset>Hapus semua</a>` : '');
    const fcount = $('.fcount', form); fcount.hidden = !chips.length; fcount.textContent = chips.length;
    history.replaceState(null, '', toQS(f));
  }

  loadCatalog().then((d) => {
    if (!d) return;
    data = d;
    if (pager) pager.hidden = true;
    const startPage = parseInt(new URLSearchParams(location.search).get('page'), 10) || 1;
    shown = meta.pageSize * startPage;
    run(false);
  });

  let t;
  form.addEventListener('input', (e) => { if (!data) return; if (e.target.type === 'search') { clearTimeout(t); t = setTimeout(run, 150); } });
  form.addEventListener('change', (e) => { if (!data) { if (e.target.type !== 'search') form.requestSubmit ? form.requestSubmit() : form.submit(); return; } if (e.target.type !== 'search') run(); });
  form.addEventListener('submit', (e) => { if (data) { e.preventDefault(); run(); } });
  form.addEventListener('click', (e) => {
    const rm = e.target.closest('[data-remove]');
    if (rm && data) {
      e.preventDefault();
      const [k, v] = rm.dataset.remove.split(/:(.*)/s);
      if (k === 'cat') { const all = $('input[name=cat][value=""]', form); if (all) all.checked = true; }
      else { const box = $$(`input[name="${k}"]`, form).find((i) => i.value === v); if (box) box.checked = false; }
      run();
    }
    const reset = e.target.closest('[data-reset]');
    if (reset && data) {
      e.preventDefault();
      form.reset(); $$('input[type=checkbox]', form).forEach((i) => (i.checked = false));
      const all = $('input[name=cat][value=""]', form); if (all) all.checked = true;
      $$('input[type=search]', form).forEach((i) => (i.value = '')); $('select[name=sort]', form).value = 'az';
      run();
    }
    if (e.target.closest('.loadmore')) { shown += meta.pageSize; renderGrid(); }
  });
}
