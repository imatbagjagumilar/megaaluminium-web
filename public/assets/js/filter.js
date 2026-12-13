/**
 * Logika filter & facet — dipakai server (render awal, SEO) dan browser (filter instan).
 */
import { haystack, matchQuery } from './shared.js';

/** f = { q, cat, type:[], brand:[], color:[], sort } ; scope = { cat?, type?, brand? } */
export function applyFilters(products, f, names, scope = {}, skip = '') {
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

export function sortProducts(list, sort) {
  const a = list.slice();
  if (sort === 'za') a.sort((x, y) => y.name.localeCompare(x.name, 'id'));
  else if (sort === 'baru') a.sort((x, y) => (y.isNew - x.isNew) || x.name.localeCompare(y.name, 'id'));
  else if (sort === 'kode') a.sort((x, y) => x.kode.localeCompare(y.kode));
  return a;
}

/** Hitung jumlah per facet (masing-masing mengabaikan filternya sendiri) */
export function facets(products, f, names, scope) {
  const count = (key, skip) => {
    const m = {};
    for (const p of applyFilters(products, f, names, scope, skip)) if (p[key]) m[p[key]] = (m[p[key]] || 0) + 1;
    return m;
  };
  return { cat: count('cat', 'cat'), type: count('type', 'type'), brand: count('brand', 'brand'), color: count('color', 'color') };
}
