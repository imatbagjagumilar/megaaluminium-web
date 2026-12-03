// Dipakai server preview lokal (dev/serve.rb). Jalankan dengan JavaScriptCore.
import { buildCatalog } from '../src/catalog.js';
import { route } from '../src/app.js';
const [path, search] = [arguments[0] || '/', arguments[1] || ''];
const c = buildCatalog(readFile('dev/sample.csv'));
const r = route(c, path, search);
print(JSON.stringify({ status: r.status, type: r.type || '', location: r.location || '' }));
if (r.body) print(r.body);
