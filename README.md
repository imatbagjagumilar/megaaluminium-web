# Website Mega Aluminium

Website katalog produk Mega Aluminium — **SEO-friendly**, data produk langsung dari **Google Sheet**, hosting di **Cloudflare Pages**.

## Cara kerja singkat

```
Google Sheet  ──(CSV, cache 10 menit)──▶  Cloudflare Pages Function  ──(HTML lengkap)──▶  Pengunjung & Google
```

- Setiap halaman dirender **di server Cloudflare** (bukan di browser), sehingga Google langsung membaca judul, deskripsi, nama produk, dll. Website lama (AI Studio/Vite) adalah SPA: HTML-nya kosong (`<div id="root">`) sehingga sulit diindeks.
- **Tidak perlu build/deploy ulang** saat produk berubah. Edit Google Sheet → maksimal ±10 menit kemudian website & sitemap ikut berubah.
- Produk dikelompokkan **otomatis** dari kolom *NAMA BARANG* menjadi kategori, jenis, merek dan warna.
- Gambar produk = **ilustrasi SVG** yang dibuat otomatis sesuai jenis & warna produk (tidak perlu upload foto).

## Struktur URL (konsep seperti smsperkasa.com)

| URL | Isi |
|---|---|
| `/` | Beranda |
| `/kategori` | Semua kategori |
| `/kategori/profil-kusen` | Produk per kategori (+ filter & pencarian) |
| `/produk` | Semua produk (+ filter kategori, jenis, merek, warna, pencarian) |
| `/produk/tiang-polos` | Halaman jenis produk (semua merek & warna) |
| `/merek` | Semua merek |
| `/merek/dacon` | Semua produk satu merek (+ filter & pencarian) |
| `/sku/dacon-035-tiang-polos-black-pc-alm1234` | Detail produk + tombol WhatsApp |
| `/lokasi` | Cabang, peta & kontak marketing |
| `/tentang` | Tentang kami |
| `/sitemap.xml` | Sitemap otomatis (semua halaman di atas) |
| `/robots.txt` | Robots |

URL lama (`/locations`, `/products`, dll.) otomatis di-redirect 301 ke URL baru. URL filter merek lama `/produk?brand=Dacon` di-redirect 301 ke `/merek/dacon`.

## Mengelola data

### Produk → Google Sheet
Kolom yang dibaca (berdasarkan **judul kolom**, urutan bebas):

| Kolom | Keterangan |
|---|---|
| `KODE` | Wajib & unik. Dipakai di URL produk. **Jangan diubah** setelah online (URL akan berubah). |
| `NAMA BARANG` | Wajib. Sumber pengelompokan otomatis. |
| `DESKRIPSI` | Opsional. Isi `BARANG BARU` → muncul label **Baru**. |
| `SATUAN`, `BERAT` | Opsional. |
| `STATUS` | `Disable` = disembunyikan dari website. |
| `KATEGORI`, `MEREK`, `WARNA` | **Opsional** — tambahkan kolom ini bila ingin mengoreksi hasil pengelompokan otomatis untuk produk tertentu. |

Sheet harus dibagikan **"Siapa saja yang memiliki link → Viewer"**.

### Cabang & marketing → `src/config.js`
Ubah nama marketing (saat ini "Marketing 1/2/3"), nomor WhatsApp, alamat, jam buka. Setelah diubah, commit/push ke GitHub → Cloudflare otomatis deploy.

### Aturan pengelompokan → `src/catalog.js`
Daftar kategori (`CATEGORIES`), aturan kata kunci (`CAT_RULES`, `TYPES`), merek (`BRANDS`) dan warna (`COLORS`).

## Deploy ke Cloudflare Pages

Semua kode server sudah digabung menjadi **satu file `public/_worker.js`** (Cloudflare Pages *advanced mode*). Yang dibutuhkan Cloudflare **hanya isi folder `public/`**.

> **Jangan edit `public/_worker.js` langsung.** Edit file di `src/` (mis. `src/config.js`). File `_worker.js` dibuat ulang otomatis oleh GitHub Actions (lihat bagian berikut), atau manual dengan `ruby dev/build-worker.rb`.

## Mengubah website dari komputer mana saja (GitHub)

Repository ini dilengkapi **GitHub Actions** (`.github/workflows/build.yml`). Setiap ada perubahan yang di-commit ke GitHub, otomatis:
1. `public/_worker.js` dibuat ulang dari folder `src/` dan disimpan kembali ke repository;
2. disiapkan **ZIP siap-upload** untuk Cloudflare Pages.

**Alur kerja (tanpa perlu install apa pun):**
1. Buka repository di github.com → buka file yang ingin diubah (mis. `src/config.js`) → ikon ✏️ → edit → **Commit changes**.
2. Buka tab **Actions** → klik run **"Build website"** paling atas → tunggu tanda ✅ hijau (±1 menit).
3. Di bagian bawah halaman run, **Artifacts** → unduh **`megaaluminium-cloudflare-upload`** (file ZIP).
4. Upload ZIP tersebut ke Cloudflare Pages (Cara A di bawah).

Ingat: **perubahan produk cukup di Google Sheet** — tidak perlu ke GitHub maupun Cloudflare.
Bila tanda ❌ merah muncul di Actions, buka run tersebut untuk melihat pesan error-nya; website yang sedang online tidak terpengaruh.

### Cara A — Upload langsung (drag & drop)
1. Cloudflare → *Workers & Pages* → project → **Create deployment** (upload assets).
2. Upload ZIP dari GitHub Actions (atau **`megaaluminium-cloudflare-upload.zip`**), atau seret **isi** folder `public/` (`_worker.js`, `_routes.json`, `_headers`, `favicon.svg`, folder `assets`). **Jangan** seret folder induknya — kalau itu yang di-upload, semua file akan berada di sub-folder dan beranda 404.
3. Buka situs. Jika beranda masih 404, berarti `_worker.js` tidak aktif di mode upload langsung (dokumentasi resmi Cloudflare tidak menjamin dukungan Functions di upload dashboard) → pakai Cara B.

### Cara B — Lewat GitHub (didukung resmi, direkomendasikan)
1. Upload seluruh isi folder project ini ke repo GitHub (lewat web: *Add file → Upload files* → seret semua folder → *Commit changes*).
2. Cloudflare → *Workers & Pages* → *Create* → *Pages* → *Connect to Git* → pilih repo. Pengaturan build:
   - Framework preset: **None**
   - Build command: **kosongkan**
   - Build output directory: **`public`**
3. Setiap commit akan otomatis deploy.

### Setelah deploy
1. Pastikan custom domain `www.megaaluminium.co.id` (dan `megaaluminium.co.id`) terpasang di tab *Custom domains*.
2. (Opsional) *Settings → Variables and Secrets*: tambah `REFRESH_KEY` (teks rahasia bebas). Setelah edit sheet, buka `https://www.megaaluminium.co.id/?refresh=<REFRESH_KEY>` untuk memaksa data diperbarui saat itu juga di data center terdekat. Bisa juga `SHEET_ID` / `SHEET_GID` untuk mengganti sheet tanpa edit kode.

> Catatan kuota: Cloudflare Pages gratis memberi 100.000 request per hari untuk bagian server. Halaman di-cache per URL, sehingga render ulang jarang terjadi. Jika di log muncul error *"exceeded CPU"* saat trafik tinggi, upgrade ke Workers Paid (USD 5/bulan).

## Google Search Console

1. Tambah property **Domain** `megaaluminium.co.id` → verifikasi DNS (record TXT di Cloudflare DNS, tombol otomatis tersedia).
2. *Sitemaps* → submit: `https://www.megaaluminium.co.id/sitemap.xml`
3. Gunakan *URL Inspection* untuk halaman penting (beranda, kategori) → *Request indexing*.

SEO yang sudah disiapkan: title & meta description unik per halaman, canonical, Open Graph (gambar share WhatsApp/Facebook), JSON-LD (Organization, HardwareStore per cabang, Product, BreadcrumbList, FAQPage, ItemList, WebSite SearchAction), halaman filter = `noindex`, pagination crawlable, redirect 301 URL lama, `robots.txt`, `sitemap.xml`.

## Preview lokal (opsional)

- Dengan Node.js: `npm install` lalu `npm run dev` (Wrangler menjalankan `public/_worker.js`, data langsung dari Google Sheet).
- Tanpa Node.js (macOS): `sh dev/fetch-sheet.sh` lalu `ruby dev/serve.rb` → buka http://localhost:8788 (memakai salinan sheet `dev/sample.csv`).
