# Menggabungkan semua kode server menjadi satu file public/_worker.js
# (Cloudflare Pages "advanced mode" — bisa dipakai untuk upload langsung maupun GitHub).
# Jalankan: ruby dev/build-worker.rb
ROOT = File.expand_path('..', __dir__)
MODULES = %w[
  src/config.js
  public/assets/js/shared.js
  public/assets/js/filter.js
  src/catalog.js
  src/data.js
  src/ui.js
  src/pages.js
  src/app.js
]

out = []
out << "/**\n * Mega Aluminium — Cloudflare Pages _worker.js (file hasil gabungan, dibuat oleh dev/build-worker.rb)\n" \
       " * JANGAN edit file ini langsung — edit file di folder src/ (mis. src/config.js).\n * File ini dibuat ulang otomatis oleh GitHub Actions setiap ada perubahan.\n */"
MODULES.each do |m|
  src = File.read(File.join(ROOT, m), encoding: 'UTF-8')
  src = src.gsub(/^import\s+\{[^}]*\}\s+from\s+['"][^'"]+['"];\s*\n/m, '')
  src = src.gsub(/^export\s+(async\s+function|function|const|let|class)\b/, '\1')
  raise "sisa import/export di #{m}" if src =~ /^\s*(import|export)\s/
  out << "\n/* ===================== #{m} ===================== */\n" << src
end

out << <<~'JS'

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
JS

File.write(File.join(ROOT, 'public/_worker.js'), out.join("\n"))
puts "OK: public/_worker.js (#{(File.size(File.join(ROOT, 'public/_worker.js')) / 1024.0).round(1)} KB)"
