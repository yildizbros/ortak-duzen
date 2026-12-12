// Belge bekçisi: projenin `.claude/belge-tavan.json` dosyasındaki tavanları denetler.
// Kullanım: node belge-bekci.mjs [proje-klasörü]   (verilmezse geçerli klasör)
// Çıkış 0 = temiz (ya da ayar dosyası yok), 1 = tavan aşıldı (kısa Türkçe ileti).
// Ayar örneği:
// { "tavan":  { "CLAUDE.md": 5, "DURUM.md": 2, "belgeler/**/*.md": 40 },   // KB, dosya başına
//   "kelime": { "belgeler/devir/*.md": 300 },                               // isteğe bağlı
//   "madde":  { "SONRAYA.md": 10 },                                         // isteğe bağlı ("- " ya da "1." satırları)
//   "arsiv":  ["arsiv/"],                                                   // denetlenmez, kanca okumayı sorar
//   "devir":  ["belgeler/devir/"], "devirEnCok": 15 }                       // devir yoksa adı "devir" olan klasörler
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';

const kok = resolve(process.argv[2] || process.cwd());
const ayarYolu = join(kok, '.claude', 'belge-tavan.json');
if (!existsSync(ayarYolu)) process.exit(0);

let ayar;
try { ayar = JSON.parse(readFileSync(ayarYolu, 'utf8')); } catch (h) {
  console.log(`Belge bekçisi: .claude/belge-tavan.json okunamadı (${h.message}).`);
  process.exit(1);
}

const duz = (s) => String(s).replace(/\\/g, '/').replace(/^\.\//, '').replace(/\/+$/, '');
const arsiv = (ayar.arsiv || []).map(duz).filter(Boolean);
const arsivde = (f) => arsiv.some((a) => f === a || f.startsWith(a + '/'));

// Basit glob: ** = her klasör, * = / dışında her şey, ? = tek karakter. Glob değilse tam yol.
function globRe(g) {
  let s = '';
  const d = duz(g);
  for (let i = 0; i < d.length; i++) {
    const c = d[i];
    if (c === '*' && d[i + 1] === '*') { s += d[i + 2] === '/' ? '(?:.*/)?' : '.*'; i += d[i + 2] === '/' ? 2 : 1; }
    else if (c === '*') s += '[^/]*';
    else if (c === '?') s += '[^/]';
    else s += c.replace(/[.+^${}()|[\]\\]/g, '\\$&');
  }
  return new RegExp(`^${s}$`, 'i');
}

function dosyalar() {
  try {
    return execFileSync('git', ['ls-files', '-co', '--exclude-standard'], { cwd: kok, encoding: 'utf8', maxBuffer: 64e6, stdio: ['ignore', 'pipe', 'ignore'] })
      .split('\n').filter(Boolean).map(duz);
  } catch {
    const sonuc = [];
    const gez = (d, on) => {
      for (const e of readdirSync(d, { withFileTypes: true })) {
        if (e.name === '.git' || e.name === 'node_modules') continue;
        const r = on ? `${on}/${e.name}` : e.name;
        if (e.isDirectory()) gez(join(d, e.name), r); else sonuc.push(r);
      }
    };
    gez(kok, '');
    return sonuc;
  }
}

const tum = dosyalar().filter((f) => !arsivde(f) && existsSync(join(kok, f)));
const hatalar = [];
const oku = (f) => readFileSync(join(kok, f), 'utf8');

for (const [g, kb] of Object.entries(ayar.tavan || {})) {
  const re = globRe(g);
  for (const f of tum.filter((x) => re.test(x))) {
    const boy = statSync(join(kok, f)).size / 1024;
    if (boy > kb) hatalar.push(`${f}: ${boy.toFixed(1)} KB, tavan ${kb} KB`);
  }
}
for (const [g, en] of Object.entries(ayar.kelime || {})) {
  const re = globRe(g);
  for (const f of tum.filter((x) => re.test(x))) {
    const n = oku(f).split(/\s+/).filter(Boolean).length;
    if (n > en) hatalar.push(`${f}: ${n} kelime, tavan ${en}`);
  }
}
for (const [g, en] of Object.entries(ayar.madde || {})) {
  const re = globRe(g);
  for (const f of tum.filter((x) => re.test(x))) {
    const n = oku(f).split('\n').filter((l) => /^\s{0,1}(?:[-*]|\d+[.)])\s+\S/.test(l)).length;
    if (n > en) hatalar.push(`${f}: ${n} madde, tavan ${en}`);
  }
}
if (ayar.devirEnCok != null) {
  const yerler = (ayar.devir || []).map(duz);
  const devirMi = yerler.length
    ? (f) => yerler.some((y) => f.startsWith(y + '/'))
    : (f) => /(^|\/)devir\//i.test(f);
  const n = tum.filter((f) => devirMi(f) && /\.md$/i.test(f)).length;
  if (n > ayar.devirEnCok) hatalar.push(`arşiv dışında ${n} devir notu var, en çok ${ayar.devirEnCok}; biten paketin notlarını arşive taşı`);
}

if (hatalar.length) {
  console.log('Belge bekçisi: tavan aşıldı.');
  for (const h of hatalar) console.log(`- ${h}`);
  console.log('Belgeyi kısalt, bölümlere ayır ya da işi biten kısmı arşive taşı (ortak düzen "Belgeler").');
  process.exit(1);
}
process.exit(0);
