import { buildCatalog } from '../src/catalog.js';
import { route } from '../src/app.js';
let t0 = Date.now();
const c = buildCatalog(readFile('dev/sample.csv'));
print('build catalog ms', Date.now() - t0);
const paths = ['/', '/kategori', '/produk', '/lokasi', '/tentang', '/sitemap.xml', ...c.categories.map(x => '/kategori/' + x.slug), ...c.types.map(x => '/produk/' + x.slug), ...c.products.map(p => '/sku/' + p.slug)];
let bad = 0, bytes = 0, max = 0, maxp = ''; t0 = Date.now();
for (const p of paths) {
  try {
    const r = route(c, p, '');
    if (r.status !== 200) { bad++; print('STATUS', r.status, p); }
    bytes += r.body.length; if (r.body.length > max) { max = r.body.length; maxp = p; }
    if (/undefined|NaN|\[object Object\]/.test(r.body.replace(/"undefined"/g, ''))) { const m = r.body.match(/.{40}(undefined|NaN|\[object Object\]).{40}/); print('SUSPECT', p, m && m[0]); bad++; if (bad > 10) break; }
  } catch (e) { bad++; print('ERR', p, e); if (bad > 10) break; }
}
const ms = Date.now() - t0;
print('pages', paths.length, 'bad', bad, 'avg ms', (ms / paths.length).toFixed(2), 'avg KB', (bytes / paths.length / 1024).toFixed(1), 'max KB', (max / 1024).toFixed(0), maxp);
const sm = route(c, '/sitemap.xml', '').body; print('sitemap urls', (sm.match(/<url>/g) || []).length);
