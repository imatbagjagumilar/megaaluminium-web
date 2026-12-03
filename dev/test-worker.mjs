// Uji functions/[[path]].js dengan runtime Workers tiruan (mock) di JavaScriptCore
const CSV = readFile('dev/sample.csv');
let fetchCount = 0, failFetch = false;
class Headers { constructor(h = {}) { this.m = {}; for (const k in h) this.m[k.toLowerCase()] = String(h[k]); } get(k) { return this.m[k.toLowerCase()] ?? null; } set(k, v) { this.m[k.toLowerCase()] = v; } }
globalThis.Response = class { constructor(body, init = {}) { this.body = body; this.status = init.status || 200; this.headers = init.headers instanceof Headers ? init.headers : new Headers(init.headers || {}); this.ok = this.status < 300; }
  async text() { return this.body; } clone() { return new Response(this.body, { status: this.status, headers: this.headers }); }
  static redirect(u, s) { return new Response(null, { status: s, headers: { location: u } }); } };
globalThis.Request = class { constructor(u) { this.url = u; } };
globalThis.URL = class { constructor(u) { const m = u.match(/^(https?:)\/\/([^/?#]+)([^?#]*)(\?[^#]*)?/); this.protocol = m[1]; this.hostname = m[2]; this.pathname = m[3] || '/'; this.search = m[4] || ''; this.origin = m[1] + '//' + m[2];
  const s = this.search; this.searchParams = { get: (k) => { const r = s.match(new RegExp('[?&]' + k + '=([^&]*)')); return r ? decodeURIComponent(r[1]) : null; } }; }
  toString() { return this.origin + this.pathname + this.search; } };
const store = new Map();
globalThis.caches = { default: { match: async (k) => { const v = store.get(typeof k === 'string' ? k : k.url); return v ? v.clone() : undefined; }, put: async (k, r) => { store.set(typeof k === 'string' ? k : k.url, r); } } };
globalThis.fetch = async (u) => { fetchCount++; if (failFetch) throw new Error('network'); return new Response(CSV, { status: 200 }); };
globalThis.console = { error: (...a) => print('console.error:', ...a), log: print };
const W = (await import('../public/_worker.js')).default; const onRequest = (c) => W.fetch(c.request, { ASSETS: { fetch: async (r) => new Response('ASSET ' + r.url, { status: 200, headers: { 'content-type': 'text/plain' } }) } }, c);
const ctx = (url) => ({ request: { method: 'GET', url }, waitUntil: (p) => p });
const show = async (url) => { const r = await onRequest(ctx(url)); print(r.status, url, r.headers.get('location') || r.headers.get('content-type'), r.body ? r.body.length + 'B' : ''); return r; };
await show('https://www.megaaluminium.co.id/');
await show('https://www.megaaluminium.co.id/produk/tiang-polos');
await show('https://www.megaaluminium.co.id/sku/x-alm2417');
await show('https://megaaluminium.co.id/lokasi');
await show('https://www.megaaluminium.co.id/locations');
await show('https://www.megaaluminium.co.id/sitemap.xml');
print('fetches so far (expect 1):', fetchCount);
await show('https://www.megaaluminium.co.id/');
print('html cache entries:', store.size);
failFetch = true; store.clear();
await show('https://www.megaaluminium.co.id/kategori');
await show('https://www.megaaluminium.co.id/assets/css/style.css');
await show('https://www.megaaluminium.co.id/kategori/acp?brand=Seven');
await show('https://www.megaaluminium.co.id/api/catalog.json');
