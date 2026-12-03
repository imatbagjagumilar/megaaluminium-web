/**
 * Mengambil data produk dari Google Sheet dengan cache berlapis:
 *  1. Memori (selama isolate Cloudflare hidup)
 *  2. Cloudflare Cache API (dibagi antar request di data center yang sama)
 *  3. Fallback ke salinan lama ("stale") jika Google Sheet sedang gagal diakses
 */
import { SHEET } from './config.js';
import { buildCatalog, serializeCatalog, deserializeCatalog } from './catalog.js';

const CACHE_KEY = 'https://cache.megaaluminium.internal/catalog-v3';
let memo = null; // { catalog, at }

export function sheetCsvUrl(env) {
  const id = (env && env.SHEET_ID) || SHEET.id;
  const gid = (env && env.SHEET_GID) || SHEET.gid;
  return `https://docs.google.com/spreadsheets/d/${id}/export?format=csv&gid=${gid}`;
}

export async function getCatalog(env, ctx, { force = false } = {}) {
  const ttl = SHEET.cacheMinutes * 60 * 1000;
  const now = Date.now();
  if (!force && memo && now - memo.at < ttl) return memo.catalog;

  const cache = typeof caches !== 'undefined' ? caches.default : null;
  let stale = null;
  if (!force && cache) {
    const hit = await cache.match(CACHE_KEY);
    if (hit) {
      const at = Number(hit.headers.get('x-built-at') || 0);
      const catalog = deserializeCatalog(await hit.text());
      if (now - at < ttl) {
        memo = { catalog, at };
        return catalog;
      }
      stale = { catalog, at };
    }
  }

  try {
    const res = await fetch(sheetCsvUrl(env), {
      redirect: 'follow',
      cf: { cacheTtl: 60, cacheEverything: true },
      headers: { 'user-agent': 'Mozilla/5.0 (compatible; MegaAluminiumSite/1.0)' },
    });
    if (!res.ok) throw new Error('Sheet HTTP ' + res.status);
    const text = await res.text();
    if (/^\s*<!doctype html|<html/i.test(text)) throw new Error('Sheet tidak publik (mendapat HTML login)');
    const catalog = buildCatalog(text);
    if (!catalog.products.length) throw new Error('Sheet kosong');
    memo = { catalog, at: now };
    if (cache) {
      const put = cache.put(
        CACHE_KEY,
        new Response(serializeCatalog(catalog), {
          headers: { 'content-type': 'application/json', 'cache-control': 'max-age=604800', 'x-built-at': String(now) },
        })
      );
      if (ctx && ctx.waitUntil) ctx.waitUntil(put); else await put;
    }
    return catalog;
  } catch (err) {
    console.error('Gagal memuat Google Sheet:', err && err.message);
    if (stale) { memo = { catalog: stale.catalog, at: now - ttl + 60000 }; return stale.catalog; }
    if (memo) return memo.catalog;
    throw err;
  }
}
