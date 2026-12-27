// PreToolUse (Read, Bash): konuşmaya 30 KB'den büyük dosya içeriği girecekse okumayı engeller (oturum sürer).
// Satır sayısı değil okunacak boy ölçülür; terminalden okuma (cat, head, tail, sed, nl) da sayılır.
// okuyucu ajanı muaftır. Uzun test/derleme çıktısında yalnız uyarır. Hata olursa sessiz geçer.
import { readFileSync, statSync, readdirSync, openSync, readSync, closeSync } from 'node:fs';
import { resolve } from 'node:path';

const SINIR = 30 * 1024;
const MUAF_UZANTI = /\.(png|jpe?g|gif|webp|bmp|pdf|ipynb)$/i; // Read bunları metin olarak vermez

const dosyaBoyu = (yol) => { try { const s = statSync(yol); return s.isFile() ? s.size : 0; } catch { return 0; } };

// [ilk, son] satır aralığının bayt boyu; sınır aşılınca saymayı bırakır.
function aralikBoyu(yol, ilk, son) {
  const toplam = dosyaBoyu(yol);
  if (!toplam || (ilk <= 1 && son === Infinity)) return toplam;
  const fd = openSync(yol, 'r');
  try {
    const tampon = Buffer.alloc(64 * 1024);
    let satir = 1, boy = 0, n;
    while ((n = readSync(fd, tampon, 0, tampon.length, null)) > 0) {
      for (let i = 0; i < n; i++) {
        if (satir >= ilk) boy++;
        if (tampon[i] === 10 && ++satir > son) return boy;
      }
      if (boy > SINIR) return boy;
    }
    return boy;
  } finally { closeSync(fd); }
}

// Son `adet` satırın boyu (dosyanın sonundan geriye; sınırı aşan kadarı yeter).
function sonBoy(yol, adet) {
  const toplam = dosyaBoyu(yol);
  const n = Math.min(toplam, SINIR + 2);
  if (!n || adet <= 0) return 0;
  const fd = openSync(yol, 'r');
  try {
    const t = Buffer.alloc(n);
    readSync(fd, t, 0, n, toplam - n);
    let kalan = adet;
    for (let i = n - 2; i >= 0; i--) if (t[i] === 10 && --kalan === 0) return n - 1 - i;
    return n;
  } finally { closeSync(fd); }
}

// --- Kabuk komutu ---------------------------------------------------------

// Heredoc gövdesi komut değildir.
function heredocsuz(c) {
  const cikti = [];
  let bitis = null;
  for (const satir of c.split('\n')) {
    if (bitis) { if (satir.trim() === bitis) bitis = null; continue; }
    cikti.push(satir);
    const m = satir.match(/(?<!<)<<-?\s*["']?([A-Za-z_]\w*)/);
    if (m) bitis = m[1];
  }
  return cikti.join('\n');
}

function parcala(c) {
  const sozler = [];
  const re = /\s*(?:(\n|;|&&|\|\||\|&?|(?:\d|&)?>>?(?:&\d)?|<+|&|\(|\))|((?:"(?:\\.|[^"\\])*"|'[^']*'|\\.|[^\s;&|<>()"'\\])+))/gy;
  let m;
  while ((m = re.exec(c))) {
    if (m[1]) sozler.push({ is: m[1] });
    else {
      const tirnakli = /["'\\]/.test(m[2]);
      const s = m[2].replace(/"((?:\\.|[^"\\])*)"|'([^']*)'|\\(.)/g, (_, a, b, d) => a ?? b ?? d);
      sozler.push({ s, tirnakli });
    }
  }
  return sozler;
}

function yolCoz(cwd, p) {
  const g = /^\/[a-z]\//i.test(p) && process.platform === 'win32' ? `${p[1]}:${p.slice(2)}` : p; // Git Bash /d/...
  return resolve(cwd, g);
}

// Basit * ve ? açılımı (yalnız dosya adında).
function ac(cwd, soz) {
  if (soz.tirnakli || !/[*?]/.test(soz.s)) return [yolCoz(cwd, soz.s)];
  const i = soz.s.lastIndexOf('/');
  const dizin = yolCoz(cwd, i < 0 ? '.' : soz.s.slice(0, i) || '/');
  const kalip = new RegExp('^' + soz.s.slice(i + 1).replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$');
  try { return readdirSync(dizin).filter((a) => !a.startsWith('.') && kalip.test(a)).map((a) => resolve(dizin, a)); } catch { return []; }
}

// Bir aşamanın çıktısı: [{ boy, dosya }] listesi (dosya bilinmiyorsa null); boy kestirilemiyorsa çıktı null.
const veri = (boy, dosya = null) => ({ boy, dosya });
const dosyadan = (yol) => veri(dosyaBoyu(yol), yol);

function headTail(ad, args, girdiler) {
  let adet = 10, bayt = null, basla = false;
  const dosyalar = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i].s;
    let m;
    if ((m = a.match(/^(?:-n|--lines=?)(.*)$/))) { const v = m[1] || args[++i]?.s || ''; basla = v.startsWith('+'); adet = v.startsWith('-') && ad === 'head' ? Infinity : Math.abs(parseInt(v, 10)); }
    else if ((m = a.match(/^(?:-c|--bytes=?)(.*)$/))) { const v = m[1] || args[++i]?.s || ''; bayt = v.startsWith('+') || v.startsWith('-') && ad === 'head' ? Infinity : Math.abs(parseInt(v, 10)) * (/k/i.test(v) ? 1024 : /m/i.test(v) ? 1048576 : 1); }
    else if (/^-\d+$/.test(a)) adet = -Number(a);
    else if (!a.startsWith('-')) dosyalar.push(args[i]);
  }
  return (cwd) => {
    const kaynak = dosyalar.length ? dosyalar.flatMap((d) => ac(cwd, d)).map(dosyadan) : girdiler;
    if (!kaynak) return null;
    return kaynak.map((k) => {
      if (bayt != null) return veri(Math.min(k.boy, bayt));
      // Borudan gelen ve dosyası bilinmeyen veride satır boyu bilinmez: satır başına 200 bayt sayılır.
      if (!k.dosya) return veri(Math.min(k.boy, adet * 200));
      if (ad === 'head') return veri(aralikBoyu(k.dosya, 1, adet));
      return veri(basla ? aralikBoyu(k.dosya, adet, Infinity) : sonBoy(k.dosya, adet));
    });
  };
}

function sed(args, girdiler) {
  let sessiz = false;
  const betikler = [], kalan = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i].s;
    if (a === '--quiet' || a === '--silent') sessiz = true;
    else if (a === '-e' || a === '--expression') betikler.push(args[++i]?.s || '');
    else if (/^-[a-zA-Z]+$/.test(a)) { if (a.includes('i')) return () => null; if (a.includes('n')) sessiz = true; }
    else if (a.startsWith('--in-place')) return () => null;
    else kalan.push(args[i]);
  }
  if (!betikler.length && kalan.length) betikler.push(kalan.shift().s);
  const komutlar = betikler.join(';').split(';').map((k) => k.trim()).filter(Boolean);
  const araliklar = [];
  if (sessiz) {
    for (const k of komutlar) {
      const m = k.match(/^(\d+)(?:,(\+?\d+|\$))?p$/);
      if (!m) return () => null; // desenle süzme: boy kestirilemez
      const ilk = Number(m[1]);
      const son = !m[2] ? ilk : m[2] === '$' ? Infinity : m[2].startsWith('+') ? ilk + Number(m[2]) : Number(m[2]);
      araliklar.push([ilk, son]);
    }
  } else {
    const q = komutlar.length === 1 && komutlar[0].match(/^(\d+)q$/);
    araliklar.push([1, q ? Number(q[1]) : Infinity]);
  }
  return (cwd) => {
    const kaynak = kalan.length ? kalan.flatMap((d) => ac(cwd, d)).map(dosyadan) : girdiler;
    if (!kaynak) return null;
    return kaynak.map((k) => veri(araliklar.reduce((t, [i, s]) => t + (k.dosya ? aralikBoyu(k.dosya, i, s) : Math.min(k.boy, (s - i + 1) * 200)), 0)));
  };
}

// Komutun konuşmaya döktüğü dosya içeriğinin toplam boyu.
function komutBoyu(komut, cwd) {
  let toplam = 0, girdiler = null, kelimeler = [], giris = null, yonlendi = false, boruda = false, bekle = null;
  const asamaBitir = (borulu) => {
    let k = kelimeler;
    while (k.length && /^([A-Za-z_]\w*=|sudo$|command$|time$)/.test(k[0].s)) k = k.slice(1);
    if (k[0]?.s === 'timeout') k = k.slice(2);
    const ad = k[0]?.s.replace(/^.*\//, '');
    const args = k.slice(1);
    const gelen = giris ? ac(cwd, giris).map(dosyadan) : girdiler;
    let cikti = null;
    if (ad === 'cd' && !boruda && !borulu) { if (args[0]) cwd = yolCoz(cwd, args[0].s); }
    else if (['cat', 'tac', 'nl', 'less', 'more', 'bat', 'batcat'].includes(ad)) {
      const dosyalar = args.filter((a) => !a.s.startsWith('-'));
      cikti = dosyalar.length ? dosyalar.flatMap((d) => ac(cwd, d)).map(dosyadan) : gelen;
    } else if (ad === 'tee') cikti = gelen;
    else if (ad === 'head' || ad === 'tail') cikti = headTail(ad, args, gelen)(cwd);
    else if (ad === 'sed') cikti = sed(args, gelen)(cwd);
    if (yonlendi) cikti = null;
    if (!borulu && cikti) toplam += cikti.reduce((t, v) => t + v.boy, 0);
    girdiler = borulu ? cikti : null;
    boruda = borulu;
    kelimeler = []; giris = null; yonlendi = false;
  };
  let ic = 0; // $( ... ) içi: çıktısı konuşmaya değil komuta gider
  for (const t of parcala(heredocsuz(komut))) {
    if (ic) { if (t.is === '(') ic++; else if (t.is === ')') ic--; continue; }
    if (t.is === '(' && kelimeler.at(-1)?.s.endsWith('$')) { ic = 1; continue; }
    if (!t.is) {
      if (bekle === '<') giris = t;
      else if (!bekle) kelimeler.push(t);
      bekle = null;
    } else if (/>/.test(t.is)) {
      if (!t.is.startsWith('2')) yonlendi = !/>&2$/.test(t.is) || yonlendi;
      if (!/&\d$/.test(t.is)) bekle = '>'; // sıradaki sözcük hedef dosya
    } else if (t.is.startsWith('<')) bekle = t.is === '<' ? '<' : '<<';
    else asamaBitir(t.is === '|' || t.is === '|&');
  }
  asamaBitir(false);
  return toplam;
}

const engel = (boy) => ({
  permissionDecision: 'deny',
  permissionDecisionReason: `Engellendi: bu okuma konuşmaya yaklaşık ${Math.round(boy / 1024)} KB sokar (sınır 30 KB). offset/limit ile parça parça oku, grep ile ilgili yeri bul ya da okuyucu ajanına ver (Eser'in kalıcı izni var). Oturum sürer.`,
});

try {
  const inp = JSON.parse(readFileSync(0, 'utf8'));
  const ti = inp.tool_input || {};
  const cwd = inp.cwd || process.cwd();
  const okuyucu = /(^|:)okuyucu$/.test(inp.agent_type || '');
  let cikti = null;
  if (inp.tool_name === 'Read') {
    const p = ti.file_path;
    if (!okuyucu && p && !MUAF_UZANTI.test(p)) {
      const ilk = Number(ti.offset) || 1;
      const boy = aralikBoyu(p, ilk, ti.limit ? ilk + Number(ti.limit) - 1 : Infinity);
      if (boy > SINIR) cikti = engel(boy);
    }
  } else if (inp.tool_name === 'Bash') {
    const c = String(ti.command || '');
    const boy = okuyucu ? 0 : komutBoyu(c, cwd);
    if (boy > SINIR) cikti = engel(boy);
    else {
      const uzun = /(^|[\s;&|(])(test_calistir\S*|npm\s+(run\s+)?test\b|npx\s+(vitest|jest|playwright)\b|tsc(\s|$)|pytest\b|vitest\b|jest\b)/.test(c);
      const yonlendi = />|\btail\b|\bhead\b|\bgrep\b|\btee\b/.test(c);
      if (uzun && !yonlendi) cikti = { additionalContext: 'Uyarı: uzun test/derleme çıktısı oturum bağlamına girecek. Çıktıyı dosyaya yönlendir (`> /tmp/cikti.txt 2>&1; tail -20 /tmp/cikti.txt`) ya da koşuyu okuyucu ajanına ver.' };
    }
  }
  if (cikti) process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', ...cikti } }));
} catch { /* sessiz geç */ }
process.exit(0);
