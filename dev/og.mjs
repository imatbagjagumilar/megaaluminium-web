import { illustration } from '../public/assets/js/shared.js';
const logo = arguments[0];
const shapes = [['kusen','silver'],['tiang','hitam'],['acp','biru'],['casement','coklat'],['hollow','putih'],['jalusi','kayu']];
const cells = shapes.map(([s,c],i)=>{ const x=640+(i%3)*180, y=150+Math.floor(i/3)*200 + (i%2?24:0);
  return `<g transform="translate(${x} ${y})"><rect width="168" height="176" rx="18" fill="#fff" opacity=".96"/><svg x="4" y="20" width="160" height="120" viewBox="0 0 240 180">${illustration(s,c,{uid:'o'+i}).replace(/^<svg[^>]*>|<\/svg>$/g,'')}</svg></g>`; }).join('');
print(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1200" height="1200" viewBox="0 0 1200 1200"><rect width="1200" height="1200" fill="#0b1f4a"/><g transform="translate(0 285)">
<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#071436"/><stop offset=".6" stop-color="#0f2a6b"/><stop offset="1" stop-color="#1d3f91"/></linearGradient>
<pattern id="grid" width="44" height="44" patternUnits="userSpaceOnUse"><path d="M44 0H0V44" fill="none" stroke="#fff" stroke-opacity=".06"/></pattern></defs>
<rect width="1200" height="630" fill="url(#bg)"/><rect width="1200" height="630" fill="url(#grid)"/>
<circle cx="1180" cy="-20" r="170" fill="none" stroke="#e1251b" stroke-opacity=".5" stroke-width="40"/>
<rect x="64" y="64" width="330" height="72" rx="14" fill="#fff"/><image x="82" y="74" width="296" height="57" href="data:image/webp;base64,${logo}" xlink:href="data:image/webp;base64,${logo}"/>
<text x="64" y="230" font-family="Helvetica Neue, Helvetica, Arial" font-size="54" font-weight="800" fill="#fff">Pusat Aluminium &amp;</text>
<text x="64" y="295" font-family="Helvetica Neue, Helvetica, Arial" font-size="54" font-weight="800" fill="#fff">Aksesoris Kusen</text>
<text x="64" y="355" font-family="Helvetica Neue, Helvetica, Arial" font-size="24" fill="#c8d3ea">Profil kusen · pintu · jendela · ACP · kaca · hardware</text>
<rect x="64" y="410" width="350" height="64" rx="14" fill="#1fae5a"/><text x="96" y="451" font-family="Helvetica Neue, Helvetica, Arial" font-size="24" font-weight="700" fill="#fff">Konsultasi via WhatsApp</text>
<text x="64" y="560" font-family="Helvetica Neue, Helvetica, Arial" font-size="22" fill="#a9b6d3">Jakarta Timur · Karawang · Bogor  —  megaaluminium.co.id</text>
${cells}</g></svg>`);
