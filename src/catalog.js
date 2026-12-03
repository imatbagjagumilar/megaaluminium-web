/**
 * Mengubah CSV Google Sheet menjadi katalog terstruktur:
 * kategori, jenis produk (type), merek, warna — semua dikelompokkan otomatis
 * dari NAMA BARANG.
 */
import { slugify } from '../public/assets/js/shared.js';

/* ----------------------------- CSV parser ----------------------------- */
export function parseCSV(text) {
  const rows = [];
  let row = [], field = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; } else q = false;
      } else field += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); rows.push(row); row = []; field = '';
    } else field += c;
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  return rows;
}

/* ------------------------------ Kategori ------------------------------ */
export const CATEGORIES = [
  { slug: 'profil-kusen', name: 'Profil Kusen Aluminium', short: 'Kusen 3" & 4"', shape: 'kusen',
    intro: 'Profil kusen aluminium 3 inci dan 4 inci: Z polos, M polos, openbek, tutup rata, tutup Z/M hingga versi skrup. Tersedia berbagai merek dan warna untuk rumah, ruko maupun proyek.' },
  { slug: 'profil-pintu', name: 'Profil Pintu Aluminium', short: 'Tiang, ambang & stoper', shape: 'tiang',
    intro: 'Profil pintu aluminium: tiang polos, tiang sirip/karet, tiang kaca, tiang engsel, ambang bawah, stoper hingga tutup got untuk pintu swing dan pintu kaca.' },
  { slug: 'profil-jendela-sliding', name: 'Profil Jendela Sliding', short: 'Rel, pentokan & ambang', shape: 'rel',
    intro: 'Profil jendela dan pintu sliding: tiang polos, tiang kait, ambang atas, ambang bawah, pentokan, rel atas dan rel bawah — seri ekonomi hingga premium.' },
  { slug: 'profil-jendela-casement', name: 'Profil Jendela Casement', short: 'Daun, gunung & glass bead', shape: 'casement',
    intro: 'Profil jendela casement: daun jendela, casement gunung, glass bead dan stoper casement untuk jendela buka-tutup yang rapat dan rapi.' },
  { slug: 'jalusi-spandrel-ornamen', name: 'Jalusi, Spandrel & Ornamen', short: 'Ventilasi & dekoratif', shape: 'jalusi',
    intro: 'Jalusi (louver), U jalusi, spandrel single/double, tiang mahkota dan ornamen aluminium untuk ventilasi, partisi dan aksen dekoratif.' },
  { slug: 'hollow-siku-pipa', name: 'Hollow, Siku, Lis & Pipa', short: 'Profil serbaguna', shape: 'hollow',
    intro: 'Hollow aluminium berbagai ukuran, siku, lis U, gepeng, pipa dan plat aluminium — profil serbaguna untuk rangka, partisi, plafon dan finishing.' },
  { slug: 'etalase-kitchen-set', name: 'Profil Etalase & Kitchen Set', short: 'Showcase & kabinet', shape: 'etalase',
    intro: 'Profil etalase/showcase dan frame kitchen set aluminium: rel H, M, U, openbek etalase, frame + handle kitchen set.' },
  { slug: 'acp', name: 'ACP (Aluminium Composite Panel)', short: 'Panel fasad & interior', shape: 'acp',
    intro: 'ACP 3mm & 4mm (PE, PV, PVDF) merek Alcopan, Seven, Marks, Tajima, MC Bond, Mega Panel dan lainnya — untuk fasad, signage, kanopi dan interior.' },
  { slug: 'kaca', name: 'Kaca', short: 'Kaca polos & riben', shape: 'kaca',
    intro: 'Kaca polos dan kaca riben berbagai ketebalan dan ukuran lembar untuk jendela, pintu, etalase dan partisi.' },
  { slug: 'kunci-handle', name: 'Kunci & Handle', short: 'Kunci, handle, rambuncis', shape: 'kunci',
    intro: 'Kunci pintu aluminium, kunci + handle, pull handle, rambuncis, mortise, silinder, flush bolt, door closer dan hardware pintu lainnya.' },
  { slug: 'engsel-roda', name: 'Engsel, Roda & Fitting', short: 'Engsel, roda sliding', shape: 'engsel',
    intro: 'Engsel pintu & jendela (stainless, nilon, casement, expanda), roda sliding, roda etalase, kupingan dan braket.' },
  { slug: 'kasa-amplimesh', name: 'Kasa Nyamuk & Amplimesh', short: 'Pintu & jendela kasa', shape: 'kasa',
    intro: 'Amplimesh dan kasa nyamuk aluminium berbagai ukuran untuk pintu dan jendela agar rumah bebas nyamuk tanpa mengurangi sirkulasi udara.' },
  { slug: 'sealant-karet-aksesoris', name: 'Sealant, Karet & Aksesoris', short: 'Sealant, karet, sekrup', shape: 'sealant',
    intro: 'Sealant netral, karet kaca, bulu mohair, sekrup, paku rivet dan aksesoris pemasangan aluminium lainnya.' },
  { slug: 'perkakas', name: 'Perkakas & Alat Potong', short: 'Cutter & mesin', shape: 'perkakas',
    intro: 'Perkakas pendukung instalasi aluminium dan kaca: pisau potong kaca, mata cutter, mesin dan alat bantu lainnya.' },
  { slug: 'lainnya', name: 'Produk Lainnya', short: 'Aksesoris lainnya', shape: 'box',
    intro: 'Produk aluminium dan aksesoris lainnya yang tersedia di Mega Aluminium.' },
];
const CAT_BY_SLUG = Object.fromEntries(CATEGORIES.map((c) => [c.slug, c]));

/* Aturan kategori — urutan penting (yang lebih spesifik di atas). */
const CAT_RULES = [
  ['perkakas', /\b(MATA (CUTTER|BOR|OBENG)|PISAU|MESIN|MASKING)\b/],
  ['acp', /\bACP|ALCOPAN|ALOCPAN|MC BOND|MEGA PANEL|TOP PANEL/],
  ['etalase-kitchen-set', /KITCHEN|SHOWCASE|ETALASE|\bREIL [HMU]\b|^4106\b/],
  ['kunci-handle', /\bKUNCI|HANDLE|RAMBUNCIS|MORTISE|CILINDER|CYLINDER|CAMLOCK|PUSLOK|FLASH ?BOLT|FLUSH ?BOLT|DOOR CLOSER|KOP KACA|GAGANG|BODY PELOR|\bTEROT/],
  ['engsel-roda', /^ENGSEL|(?<!TIANG )ENGSEL|\bRODA\b|KUPINGAN|BRAKET|FLOOR HINGE|^FLOOR/],
  ['kasa-amplimesh', /AMPLIMESH|\bKASA\b/],
  ['sealant-karet-aksesoris', /SEAL[AE]NT|^KARET|\bKARET \d|BULU|^SKRUP|^PAKU|RIVET|TAPING/],
  ['kaca', /^KACA\b/],
  ['hollow-siku-pipa', /HOLLOW?|\bHL\b|PROFIL (H|U|OMEGA)\b|LIS (H|OMEGA)|^U (\d|GARIS)|^SIKU|\bSIKU\b|\bLISH?\b|^PIPA|\bPIPA\b|GEPENG|U GARIS|OMEGA|^PLAT|SPIGOT|BORDES|REL ALUMINIUM|HOLESHOW/],
  ['jalusi-spandrel-ornamen', /JAL?U?SI\b|SPANDREL|SAPNDREL|ORNAMEN|DAUN VARIASI|MAHKOTA/],
  ['profil-jendela-casement', /CASE?M[AE]N|CESM[AE]N|CASMEN|CSEMENT|SEMENT KOTAK|\b1827\b|GLAS+ ?BE+A?D|GLASPIT|\b1825\b|\b1826\b|\b1828\b|INKALUM1828|\b8309\b|STOPER CESMENT/],
  ['profil-pintu', /ESPANDA|EXPANDA|DOOR ?J[AE]M|TIANG (POLOS|SIRIP|KARET|KACA|ENGSEL)? ?(B\b|\d)|TIANG SIRIP|TIANG KARET|TIANG KACA|TIANG ENGSEL|PINTU|DOOR JAM|STOP+ER|TUTUP GOT|SOPER|HOLLO GOT|\b0489\b|\b0490\b|\b0491\b|\b0492\b|\b5705\b|\b57012\b|\b2000\b|\b2002\b|\b2005\b|\b0495\b|\b2398\b|\b8130\b|\b5564\b|\b5565\b/],
  ['profil-jendela-sliding', /TIANG MOHER|EKONOMI|SLI?[DE]ING|TIANG KAIT|PENTOKAN|\bREL (ATAS|BAWAH|SAMPING)|AMBANG|TIANG POLOS|\b0?3[5-9]\b|\b040\b|\b0668\b|\b90[5-9]\d\b|\b910\d\b|^A-0/],
  ['profil-kusen', /\bZ ?(POLOS|SKRUP|SEKRUP)|\bM ?(POLOS|S?E?KRUP)|OPENBEK|TUTUP|KUSEN|\b0?41[1-5]\b|\b042[89]\b|\b055[4-9]\b|\b056[0-2]\b|\b6041\d|\b6042\d|\b6055\d|\b6056\d|E-?6056|E-?0562|^E-?05/],
];

/* Jenis produk (dipakai untuk halaman /produk/{jenis}) */
export const TYPES = [
  ['kunci-handle-set', 'Kunci + Handle', /KUNCI ?\+ ?HANDLE/],
  ['frame-kitchen-set', 'Frame Kitchen Set', /KITCHEN/],
  ['rel-showcase', 'Rel Etalase / Showcase', /SHOWCASE|ETALASE|\bREIL\b|^4106/],
  ['tiang-polos', 'Tiang Polos', /TIANG POLOS|9055 TIANG|\b0490 TIANG KACA/],
  ['tiang-kait', 'Tiang Kait', /TIANG KAIT/],
  ['tiang-moher', 'Tiang Moher', /TIANG MOHER/],
  ['expanda', 'Profil Pintu Expanda', /(TIANG|FRAME|PROFIL).*(ESPANDA|EXPANDA)/],
  ['tiang-sirip', 'Tiang Sirip / Karet', /TIANG (SIRIP|KARET)/],
  ['tiang-kaca', 'Tiang Kaca', /TIANG KACA/],
  ['tiang-engsel', 'Tiang Engsel', /TIANG ENGSEL/],
  ['tiang-mahkota', 'Tiang Mahkota', /MAHKOTA/],
  ['ambang-atas', 'Ambang Atas', /AMBANG ATAS/],
  ['ambang-bawah', 'Ambang Bawah', /AMBANG BAWAH/],
  ['pentokan', 'Pentokan', /PENTOKAN/],
  ['rel-atas', 'Rel Atas', /REL ATAS/],
  ['rel-bawah', 'Rel Bawah', /REL BAWAH/],
  ['rel-samping', 'Rel Samping', /REL SAMPING/],
  ['u-jalusi', 'U Jalusi', /U JAL?U?SI/],
  ['jalusi', 'Jalusi', /JAL?U?SI\b/],
  ['spandrel', 'Spandrel', /SPANDREL|SAPNDREL/],
  ['ornamen', 'Ornamen', /ORNAMEN|DAUN VARIASI/],
  ['casement-kotak', 'Casement Kotak', /SEMENT KOTAK|CASEMENT KOTAK|\b1827\b/],
  ['daun-casement', 'Daun Jendela Casement', /DAUN (JENDELA )?C|\b1826\b/],
  ['casement-gunung', 'Casement Gunung', /GUNU?N?G|\b1825\b/],
  ['glass-bead', 'Glass Bead', /GLAS+ ?BE+A?D|GLAS+PIT|\b1828\b/],
  ['tutup-got', 'Tutup Got', /TUTUP GOT|HOLLO GOT|SOPER/],
  ['stoper', 'Stoper', /STOP+ER/],
  ['door-jam', 'Door Jam', /DOOR ?J[AE]M/],
  ['z-skrup', 'Kusen Z Skrup', /\bZ ?S?E?KRUP/],
  ['m-skrup', 'Kusen M Skrup', /\bM ?S?E?KRUP/],
  ['openbek-skrup', 'Openbek Skrup', /OPENBEK S?E?KRUP/],
  ['z-polos', 'Kusen Z Polos', /\bZ ?POLOS/],
  ['m-polos', 'Kusen M Polos', /\bM ?POLOS/],
  ['openbek-polos', 'Openbek Polos', /OPENBEK/],
  ['tutup-rata', 'Tutup Rata', /[TR]UTUP RATA/],
  ['tutup-z', 'Tutup Z', /[TR]UTUP (KUSEN )?Z/],
  ['tutup-m', 'Tutup M', /TUTUP ?M/],
  ['kusen-lengkung', 'Kusen Lengkung', /LENGKUNG/],
  ['pintu-polos', 'Profil Pintu', /PINTU/],
  ['hollow', 'Hollow Aluminium', /HOLLOW?|\bHL\b/],
  ['siku', 'Siku Aluminium', /SIKU/],
  ['lis-u', 'Lis U & Gepeng', /\bLISH?\b|U GARIS|GEPENG|OMEGA|REL ALUMINIUM|PROFIL [HU]\b|^U \d/],
  ['pipa', 'Pipa Aluminium', /PIPA|SPIGOT/],
  ['plat-aluminium', 'Plat Aluminium', /^PLAT SHEET|BORDES/],
  ['acp-4mm', 'ACP 4mm', /ACP.*4 ?MM|4 ?MM.*ACP|ACP SEVEN|PVDF/],
  ['acp-3mm', 'ACP 3mm', /ACP|PANEL|ALCOPAN/],
  ['kaca', 'Kaca Lembaran', /^KACA/],
  ['pull-handle', 'Pull Handle', /PULL HANDLE|FULL HANDLE/],
  ['handle', 'Handle', /HANDLE|GAGANG/],
  ['rambuncis', 'Rambuncis', /RAMBUNCIS/],
  ['kunci', 'Kunci', /KUNCI|MORTISE|CILINDER|CYLINDER|CAMLOCK|PUSLOK|BODY PELOR/],
  ['flush-bolt', 'Flush Bolt', /FLASH|FLUSH/],
  ['door-closer', 'Door Closer', /DOOR CLOSER/],
  ['engsel', 'Engsel', /ENGSEL|FLOOR/],
  ['roda', 'Roda Sliding & Etalase', /RODA/],
  ['kupingan', 'Kupingan & Braket', /KUPINGAN|BRAKET/],
  ['amplimesh', 'Amplimesh', /AMPLIMESH/],
  ['kasa-nyamuk', 'Kasa Nyamuk', /KASA/],
  ['sealant', 'Sealant', /SEAL[AE]NT/],
  ['karet', 'Karet & Bulu', /KARET|BULU/],
  ['sekrup-rivet', 'Sekrup & Rivet', /SKRUP|PAKU|RIVET|TAPING/],
];

/* Shape ilustrasi per jenis */
const TYPE_SHAPE = {
  'tiang-polos': 'tiang', 'tiang-kait': 'tiangkait', 'tiang-sirip': 'tiangsirip', 'tiang-kaca': 'tiang',
  'tiang-engsel': 'tiang', 'tiang-mahkota': 'mahkota', 'ambang-atas': 'ambang', 'ambang-bawah': 'ambang',
  pentokan: 'pentokan', 'rel-atas': 'rel', 'rel-bawah': 'rel', 'rel-samping': 'rel', 'u-jalusi': 'lisu',
  jalusi: 'jalusi', spandrel: 'spandrel', ornamen: 'ornamen', 'daun-casement': 'casement',
  'casement-gunung': 'gunung', 'glass-bead': 'glassbead', 'tutup-got': 'tutup', stoper: 'stoper',
  'door-jam': 'kusen', 'z-skrup': 'kusenz', 'm-skrup': 'kusen', 'openbek-skrup': 'openbek',
  'z-polos': 'kusenz', 'm-polos': 'kusen', 'openbek-polos': 'openbek', 'tutup-rata': 'tutup',
  'tutup-z': 'tutup', 'tutup-m': 'tutup', 'kusen-lengkung': 'kusen', 'pintu-polos': 'tiang',
  hollow: 'hollow', siku: 'siku', 'lis-u': 'lisu', pipa: 'pipa', 'plat-aluminium': 'acp',
  'acp-4mm': 'acp', 'acp-3mm': 'acp', kaca: 'kaca', 'kunci-handle-set': 'kunci', 'pull-handle': 'pullhandle',
  handle: 'handle', rambuncis: 'rambuncis', kunci: 'kunci', 'flush-bolt': 'rambuncis', 'door-closer': 'closer',
  engsel: 'engsel', roda: 'roda', kupingan: 'braket', amplimesh: 'kasa', 'kasa-nyamuk': 'kasa',
  sealant: 'sealant', karet: 'karet', 'sekrup-rivet': 'sekrup', 'frame-kitchen-set': 'etalase',
  'rel-showcase': 'lisu',
};

/* Merek */
const BRANDS = [
  ['Dacon', /\bDACON\b|^DCN\b/], ['Inkalum', /INKALUM|INKLAUM|^INALUM/], ['Alexindo', /ALEXINDO|AEXINDO|AKEXINDO/],
  ['Global', /\bGLOBAL(BOND)?\b/], ['Forta', /\bFORTA\b/], ['YKK', /\bYKK\b/],
  ['Alko', /^ALKO\b/], ['Alcomexindo', /ALCOMEXINDO/], ['Aluprima', /ALUPRIMA/], ['Alushark', /ALUSHARK/],
  ['Dekson', /DEKSON|DEKOSN/], ['Glatino', /GLATINO|\bGLT\b/], ['Huben', /HUBEN/], ['Dows', /\bDOWS\b/],
  ['Alcopan', /ALCOPAN|ALOCPAN/], ['Seven', /ACP SEVEN/], ['Marks', /ACP MARKS/], ['Tajima', /TAJIMA/],
  ['MC Bond', /MC BOND/], ['Mega Panel', /MEGA PANEL/], ['Top Panel', /TOP PA[MN]+EL/], ['Alcotuff', /ALCOTUFF/], ['Decobond', /DECOBOND/], ['Maco', /ACP MACO/], ['Brilon', /BRILON/], ['Tekiro', /TEKIRO/], ['Toho', /TOHO/], ['Fellun', /FELLUN/], ['Wacker', /WACKER/],
  ['Damai Abadi', /DAMAI/], ['Alumas', /ALUMAS/], ['Kenko', /KENKO/], ['Toyo', /TOYO/], ['Weldom', /WELDOM/],
  ['Faster', /FASTER/], ['Orchard', /ORCHARD/], ['New Alu', /^NEW ALU/],
];

/* Warna -> key palet ilustrasi */
const COLORS = [
  ['kayu', 'Motif Kayu', /NEOWOOD|WOOD|MAHOGANI|MAHONI|WALNUT|CHER+Y|MAPLE|URAT KAYU|CORNEL|WOODEN/],
  ['ebony', 'Ebony', /EBONY/],
  ['champagne', 'Champagne', /CHAMPAGNE/],
  ['gold', 'Gold', /GOLD|GOLDEN/],
  ['cream', 'Cream', /CREAM|IVORY|ALMOND/],
  ['coklat', 'Coklat', /BROWN|BRWON|\bBR\b|COKLAT|\bYB\b|COFFEE|MOCHA|BRONZE|ESPRESSO|HAZE?LE?|CO+PER/],
  ['hitam', 'Hitam', /BLACK|HITAM|\bBK\b|\bYK1N\b|\bTK 10\b/],
  ['merah', 'Merah', /\bRED\b|MERAH/],
  ['hijau', 'Hijau', /GREEN|HIJAU|JADE/],
  ['kuning', 'Kuning', /YELLOW|KUNING/],
  ['biru', 'Biru', /BLUE|BIRU/],
  ['oranye', 'Oranye', /ORAN+GE/],
  ['ungu', 'Ungu / Pink', /PURPLE|PINK|ORCHID/],
  ['abu', 'Abu-abu', /GREY|GRAY|\bABU/],
  ['putih', 'Putih', /WHIT|\bWITE\b|PUTIH|MARBLE|\bWH\b|\bWMPC\b|\bTW02\b|ARTIC/],
  ['silver', 'Silver / CA', /SILVER|SIPVER|\bCA\b|\bMF\b|ALUMAS|\bAL1?\b|ANODI[SZ]E?D?\b(?!.*(BROWN|BLACK))|\bUK\b|MIRRO|S\/S|STAINLES/],
  ['kaca', 'Bening', /^KACA POLOS/],
  ['riben', 'Riben', /RYBEN|RIBEN/],
];

/* ------------------------- Normalisasi nama ------------------------- */
const UPPER_WORDS = new Set(['PC', 'CA', 'ACP', 'MM', 'CM', 'YKK', 'UK', 'MF', 'PE', 'PV', 'PVDF', 'KPF', 'QS', 'HS', 'MP',
  'GP-N', 'S/S', 'AS', 'RA', 'RL', 'DCN', 'HL', 'H.O', 'PHB', 'GLT', 'TK', 'YB', 'YK1N', 'TW02', 'WMPC', 'MC', 'U', 'Z',
  'M', 'H', 'L', 'B', 'X', 'AL1', 'AL1CA', 'II', 'III', 'PAB', 'DOPP', 'N']);
export function prettyName(raw) {
  return raw
    .replace(/&#34;|&quot;|”|“/g, '"')
    .replace(/’/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .map((w) => {
      const up = w.toUpperCase();
      if (UPPER_WORDS.has(up.replace(/[(),]/g, '')) || /\d/.test(w) || /^[A-Z]{1,2}[-.]/.test(up)) return up;
      if (/^[("']/.test(w)) return w[0] + w.slice(1, 2).toUpperCase() + w.slice(2).toLowerCase();
      return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
    })
    .join(' ');
}

function pick(list, s) {
  for (const item of list) if (item[item.length - 1].test(s)) return item;
  return null;
}

function findColIndex(header, names) {
  for (const n of names) {
    const i = header.findIndex((h) => h.trim().toUpperCase() === n);
    if (i >= 0) return i;
  }
  return -1;
}

/* ----------------------------- Build ----------------------------- */
export function buildCatalog(csvText) {
  const rows = parseCSV(csvText);
  const hIdx = rows.findIndex((r) => r.some((c) => c.trim().toUpperCase() === 'KODE'));
  if (hIdx < 0) throw new Error('Header KODE tidak ditemukan di Google Sheet');
  const header = rows[hIdx];
  const col = {
    kode: findColIndex(header, ['KODE', 'SKU']),
    nama: findColIndex(header, ['NAMA BARANG', 'NAMA', 'NAMA PRODUK']),
    desc: findColIndex(header, ['DESKRIPSI', 'KETERANGAN']),
    satuan: findColIndex(header, ['SATUAN', 'UNIT']),
    berat: findColIndex(header, ['BERAT']),
    status: findColIndex(header, ['STATUS']),
    kategori: findColIndex(header, ['KATEGORI']),
    merek: findColIndex(header, ['MEREK', 'BRAND']),
    warna: findColIndex(header, ['WARNA']),
  };
  const get = (r, i) => (i >= 0 && r[i] != null ? String(r[i]).trim() : '');

  const products = [];
  const seen = new Set();
  for (let i = hIdx + 1; i < rows.length; i++) {
    const r = rows[i];
    const kode = get(r, col.kode);
    const raw = get(r, col.nama);
    if (!kode || !raw || /^kategori\s*:/i.test(r[0] || '')) continue;
    if (/^disable|^nonaktif|^tidak/i.test(get(r, col.status))) continue;
    if (seen.has(kode.toUpperCase())) continue;
    seen.add(kode.toUpperCase());

    const name = prettyName(raw);
    const U = ' ' + name.toUpperCase().replace(/[“”]/g, '"') + ' ';
    const UN = U.trim();

    // kategori
    let cat = 'lainnya';
    const catOverride = get(r, col.kategori);
    if (catOverride) {
      const found = CATEGORIES.find((c) => c.slug === slugify(catOverride) || c.name.toUpperCase() === catOverride.toUpperCase());
      cat = found ? found.slug : 'lainnya';
    } else {
      const hit = pick(CAT_RULES, UN);
      if (hit) cat = hit[0];
    }
    // jenis
    const t = pick(TYPES, UN);
    let type = t ? t[0] : null;
    // merek
    const bOverride = get(r, col.merek);
    const b = pick(BRANDS, UN);
    const brand = bOverride ? prettyName(bOverride) : b ? b[0] : (/^A-0|^A-9|^E-/.test(UN) ? 'Ekonomi' : 'Lainnya');
    // warna
    const wOverride = get(r, col.warna);
    let color = null, colorLabel = '';
    if (wOverride) {
      const w = pick(COLORS, wOverride.toUpperCase());
      color = w ? w[0] : 'silver';
      colorLabel = prettyName(wOverride);
    } else {
      const w = pick(COLORS, U);
      if (w) { color = w[0]; colorLabel = w[1]; }
    }

    let desc = get(r, col.desc);
    const isNew = /barang baru|^baru$|new/i.test(desc);
    if (/^(-|barang baru|baru|x|0)$/i.test(desc)) desc = '';
    let berat = get(r, col.berat);
    if (/^(-|0|x)?$/i.test(berat)) berat = '';
    let satuan = get(r, col.satuan);
    if (/^(-|x)?$/i.test(satuan)) satuan = '';
    satuan = satuan ? satuan.charAt(0).toUpperCase() + satuan.slice(1).toLowerCase() : '';

    const shape = (type && TYPE_SHAPE[type]) || CAT_BY_SLUG[cat].shape;
    products.push({
      kode, name, slug: slugify(name) + '-' + slugify(kode), cat, type: type || '', brand,
      color: color || '', colorLabel, satuan, berat, desc, isNew, shape,
    });
  }

  products.sort((a, b) => a.name.localeCompare(b.name, 'id'));
  return indexCatalog(products);
}

/** Bangun indeks/facet. Dipanggil juga setelah katalog di-load dari cache JSON. */
export function indexCatalog(products) {
  const byKode = new Map();
  const catCount = {}, typeMap = {}, brandMap = {}, colorMap = {};
  for (const p of products) {
    byKode.set(p.kode.toLowerCase(), p);
    catCount[p.cat] = (catCount[p.cat] || 0) + 1;
    if (p.type) {
      const t = (typeMap[p.type] ||= { slug: p.type, name: TYPES.find((x) => x[0] === p.type)[1], count: 0, cats: {} });
      t.count++; t.cats[p.cat] = (t.cats[p.cat] || 0) + 1;
    }
    (brandMap[p.brand] ||= { name: p.brand, slug: slugify(p.brand), count: 0 }).count++;
    if (p.color) (colorMap[p.color] ||= { key: p.color, name: p.colorLabel, count: 0 }).count++;
  }
  const categories = CATEGORIES.filter((c) => catCount[c.slug]).map((c) => ({ ...c, count: catCount[c.slug] }));
  const types = Object.values(typeMap).map((t) => {
    // kategori utama untuk jenis = kategori dengan jumlah terbanyak
    t.cat = Object.entries(t.cats).sort((a, b) => b[1] - a[1])[0][0];
    delete t.cats;
    return t;
  });
  types.sort((a, b) => b.count - a.count);
  const brands = Object.values(brandMap).sort((a, b) => (a.name === 'Lainnya') - (b.name === 'Lainnya') || b.count - a.count);
  const colors = Object.values(colorMap).sort((a, b) => b.count - a.count);
  return { products, byKode, categories, types, brands, colors, catBySlug: CAT_BY_SLUG, builtAt: Date.now() };
}

/** Bentuk ringan untuk disimpan di cache */
export function serializeCatalog(c) {
  return JSON.stringify({ products: c.products, builtAt: c.builtAt });
}
export function deserializeCatalog(json) {
  const o = JSON.parse(json);
  const c = indexCatalog(o.products);
  c.builtAt = o.builtAt;
  return c;
}
