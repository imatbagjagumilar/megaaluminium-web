/**
 * Router utama. route() murni (tanpa I/O) supaya bisa diuji/di-preview lokal.
 */
import { illustration } from '../public/assets/js/shared.js';
import {
  homePage, categoriesPage, brandsPage, listingPage, productPage, locationsPage, aboutPage, notFoundPage,
  sitemapXml, robotsTxt, catalogJson,
} from './pages.js';

const HTML = 'text/html; charset=utf-8';

// URL lama (website sebelumnya) -> URL baru
const REDIRECTS = {
  '/locations': '/lokasi', '/location': '/lokasi', '/contact': '/lokasi', '/kontak': '/lokasi',
  '/products': '/produk', '/product': '/produk', '/categories': '/kategori', '/about': '/tentang',
  '/home': '/', '/index.html': '/',
};

export function parseQuery(search) {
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
export function route(catalog, pathname, search) {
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
