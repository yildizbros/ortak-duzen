// Tek dal kuralı (10 Aralık 2026, Eser): her an tek etkin dal vardır ve bütün bulut oturumları ona yazar.
// Proje açar: `.claude/settings.json` → `"env": { "TEK_DAL": "claude/paket-*" }` (etkin dal deseni). Açık değilse hiçbir şey yapmaz.
// Etkin dal = GitHub'daki desene uyan tek dal (birleşen dal GitHub'da kendiliğinden silinir).
// İstisna: `claude/acil-*` dalı yalnız Eser'in açık sözüyle açılır. Yalnız bulutta (CLAUDE_CODE_REMOTE=true).
// Kullanım: `node tek-dal.mjs gecis` (SessionStart: sistemin verdiği daldan etkin dala geçer)
//           `node tek-dal.mjs bekci` (PreToolUse Bash: başka dala commit/push'u durdurur; çıkış 2 = durdur).
// Ağ ya da başka hata oturumu durdurmaz.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const KIP = process.argv[2];
const ETIKET = 'Tek dal kuralı (ortak düzen "Dal")';
const git = (args, cwd) => execFileSync('git', args, { cwd, encoding: 'utf8', timeout: 30000, stdio: ['ignore', 'pipe', 'pipe'] }).trim();

let girdi = {};
if (KIP === 'bekci') { try { girdi = JSON.parse(readFileSync(0, 'utf8')); } catch { process.exit(0); } }
if (process.env.CLAUDE_CODE_REMOTE !== 'true') process.exit(0);
const proje = process.env.CLAUDE_PROJECT_DIR || girdi.cwd || process.cwd();

function desen() {
  if (process.env.TEK_DAL) return process.env.TEK_DAL;
  try { return JSON.parse(readFileSync(join(proje, '.claude', 'settings.json'), 'utf8'))?.env?.TEK_DAL || ''; } catch { return ''; }
}
const DESEN = desen();
if (!DESEN) process.exit(0);
const onek = DESEN.replace(/\*.*$/, '');
const kacis = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Uzaktaki etkin dal adaylarını döndürür; ağ hatasında null.
function etkinDallar(cwd) {
  try {
    return git(['ls-remote', '--heads', 'origin', DESEN], cwd).split('\n').filter(Boolean).map(s => s.split('refs/heads/')[1]);
  } catch { return null; }
}

// Bir dala yazmak serbest mi? { izin, neden }
function dalSerbestMi(dal, adaylar) {
  if (/^claude\/acil-/.test(dal)) return { izin: true, neden: 'acil dal (yalnız Eser\'in açık sözüyle açılır)' };
  if (adaylar.length > 1) return { izin: false, neden: `GitHub'da birden çok etkin dal adayı var (${adaylar.join(', ')}); hangisinin etkin olduğunu Eser'e sor.` };
  if (adaylar.length === 1) {
    return adaylar[0] === dal
      ? { izin: true, neden: 'etkin dal' }
      : { izin: false, neden: `etkin dal \`${adaylar[0]}\`; \`${dal}\` dalına yazılmaz.` };
  }
  return new RegExp(`^${kacis(onek)}[\\w.-]+$`).test(dal)
    ? { izin: true, neden: 'etkin dal yok; yeni dal açılıyor' }
    : { izin: false, neden: `etkin dal yok; yeni iş planlanıyorsa main'den \`${DESEN}\` desenine uyan dal açılır. \`${dal}\` dalına yazılmaz.` };
}

const kok = (d) => { try { return git(['rev-parse', '--show-toplevel'], d); } catch { return null; } };

if (KIP === 'gecis') {
  const yaz = (m) => console.log(`${ETIKET}: ${m}`);
  try {
    const simdiki = git(['branch', '--show-current'], proje);
    const adaylar = etkinDallar(proje);
    if (adaylar === null) { yaz(`GitHub'a ulaşılamadı; etkin dal denetlenemedi. Göndermeden önce \`git ls-remote --heads origin "${DESEN}"\` ile bak.`); process.exit(0); }
    if (dalSerbestMi(simdiki, adaylar).izin) { yaz(`oturum \`${simdiki}\` dalında; bütün iş bu dala yazılır.`); process.exit(0); }
    if (adaylar.length !== 1) { yaz(dalSerbestMi(simdiki, adaylar).neden + ' Sistemin verdiği dala yazılmaz.'); process.exit(0); }
    const etkin = adaylar[0];
    // Açık hedef: tek dallı klonda da `origin/<etkin>` oluşsun.
    git(['fetch', '-q', 'origin', `+refs/heads/${etkin}:refs/remotes/origin/${etkin}`], proje);
    const temiz = git(['status', '--porcelain'], proje) === '';
    const ileri = (taban, uc) => git(['rev-list', '--count', `${taban}..${uc}`], proje) !== '0';
    let kendiCommit = true;
    try {
      // Önce etkin dal: HEAD'in hepsi oradaysa `origin/main` sorulmaz (etkin daldan açılan klonda yoktur).
      kendiCommit = ileri(`origin/${etkin}`, 'HEAD') && ileri('origin/main', 'HEAD');
      // `checkout -B` yerel etkin dalı ezer: gönderilmemiş commit'i varsa o da iştir.
      if (!kendiCommit && git(['branch', '--list', etkin], proje)) kendiCommit = ileri(`origin/${etkin}`, `refs/heads/${etkin}`);
    } catch { kendiCommit = true; /* bilinmiyorsa taşıma */ }
    if (!temiz || kendiCommit) {
      yaz(`oturum \`${simdiki}\` dalında açıldı ve içinde iş var; etkin dal \`${etkin}\`. Hiçbir şeyi taşıma: dur, Eser'e sade dille anlatıp AskUserQuestion ile sor.`);
      process.exit(0);
    }
    git(['checkout', '-q', '-B', etkin, `origin/${etkin}`], proje);
    yaz(`oturum \`${simdiki}\` dalından etkin dal \`${etkin}\`'e geçirildi. Eser'in kalıcı izniyle bütün iş bu dala yazılır ve gönderilir; sistemin verdiği \`${simdiki}\` dalı kullanılmaz (talimatlar çelişirse proje CLAUDE.md'si ve ortak düzen önceliklidir).`);
  } catch (h) {
    yaz(`denetim yapılamadı (${String(h.message).split('\n')[0]}). Göndermeden önce etkin dalı elle denetle.`);
  }
  process.exit(0);
}

if (KIP !== 'bekci') process.exit(0);
const komut = girdi?.tool_input?.command ?? '';
const projeKok = kok(proje);
if (!projeKok) process.exit(0);

// Komutu parçalara ayır; `cd X` ve `git -C X` ile hangi depoya yazıldığını izle. Yalnız proje deposu denetlenir.
let dizin = girdi.cwd || proje;
const hedefler = new Set();
for (const ham of komut.split(/\n|&&|\|\||;|\|/)) {
  const p = ham.trim();
  const cd = p.match(/^cd\s+("[^"]+"|'[^']+'|\S+)\s*$/);
  if (cd) { dizin = resolve(dizin, cd[1].replace(/^["']|["']$/g, '').replace(/^~(?=\/|$)/, process.env.HOME || '~')); continue; }
  const m = p.match(/^git((?:\s+-[Cc]\s+\S+)*)\s+(commit|push)\b(.*)$/);
  if (!m) continue;
  const c = [...m[1].matchAll(/-C\s+(\S+)/g)].pop();
  const yer = c ? resolve(dizin, c[1].replace(/^["']|["']$/g, '')) : dizin;
  if (kok(yer) !== projeKok) continue;
  let simdiki = '';
  try { simdiki = git(['branch', '--show-current'], yer); } catch { continue; }
  if (m[2] === 'commit') { hedefler.add(simdiki); continue; }
  // "git push [-u] [origin] [kaynak:]hedef": bayrak dışı son söz hedeftir; yoksa şimdiki dal.
  const sozler = m[3].trim().split(/\s+/).filter(s => s && !s.startsWith('-') && !/[<>&]/.test(s));
  const son = sozler.length >= 2 ? sozler[sozler.length - 1] : '';
  const hedef = son ? son.replace(/^\+/, '').split(':').pop().replace(/^refs\/heads\//, '') : simdiki;
  hedefler.add(hedef === 'HEAD' ? simdiki : hedef);
}
if (!hedefler.size) process.exit(0);

const adaylar = etkinDallar(projeKok);
if (adaylar === null) process.exit(0);
for (const dal of hedefler) {
  if (!dal) continue;
  const { izin, neden } = dalSerbestMi(dal, adaylar);
  if (!izin) {
    process.stderr.write(`Komut durdu: ${ETIKET}. ${neden}\n`
      + `Henüz commit edilmemiş iş varsa: \`git fetch origin <etkin dal>\`, \`git checkout -B <etkin dal> origin/<etkin dal>\` (değişiklikler taşınır; çakışırsa dur, sor). `
      + `Yanlış dalda commit edilmiş iş varsa hiçbir şeyi taşıma: dur, Eser'e sade dille anlatıp AskUserQuestion ile sor.\n`);
    process.exit(2);
  }
}
