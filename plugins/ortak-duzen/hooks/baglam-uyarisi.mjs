// UserPromptSubmit: konuşma kaydındaki son asistan yanıtının kullanımından bağlam boyunu hesaplar
// (input + cache_read + cache_creation). 150 bin ve 200 bin eşiklerinde oturum başına birer kez uyarır.
// Hiçbir şeyi durdurmaz. Hata olursa sessiz geçer.
import { readFileSync, existsSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const ESIKLER = [
  [200000, '200', 'BAĞLAM 200 BİNİ GEÇTİ (kesin): yeni iş başlatma. Şimdi alt işi bitir, DURUM.md ve devir notunu (yarımsa YARIM) yaz, gönder ve Eser\'e yeni oturum aç diye söyle.'],
  [150000, '150', 'BAĞLAM 150 BİNİ GEÇTİ: devir notunu yaz ve yeni oturum öner. Yalnız 1-2 turluk yarım iş varsa 200 bine kadar bitir.'],
];
try {
  const inp = JSON.parse(readFileSync(0, 'utf8'));
  const tp = inp.transcript_path;
  if (!tp || !existsSync(tp)) process.exit(0);
  const satirlar = readFileSync(tp, 'utf8').split('\n');
  let boy = null;
  for (let i = satirlar.length - 1; i >= 0; i--) {
    const s = satirlar[i].trim();
    if (!s) continue;
    let o; try { o = JSON.parse(s); } catch { continue; }
    if (o.type !== 'assistant' || o.isSidechain) continue;
    const u = o.message && o.message.usage;
    if (!u) continue;
    boy = (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0);
    break;
  }
  if (boy == null) process.exit(0);
  const sid = String(inp.session_id || 'x').replace(/[^\w-]/g, '');
  const durum = join(tmpdir(), `ortak-duzen-baglam-${sid}.json`);
  let verilen = [];
  try { verilen = JSON.parse(readFileSync(durum, 'utf8')); } catch {}
  const hedef = ESIKLER.find(([e, k]) => boy >= e && !verilen.includes(k));
  if (!hedef) process.exit(0);
  // geçilen alt eşikler de verilmiş sayılır (ör. doğrudan 200 bine çıkıldıysa 150 ayrıca söylenmez)
  for (const [e, k] of ESIKLER) if (boy >= e && !verilen.includes(k)) verilen.push(k);
  writeFileSync(durum, JSON.stringify(verilen));
  const ileti = `${hedef[2]} (ölçülen: ${Math.round(boy / 1000)} bin token)`;
  process.stdout.write(JSON.stringify({
    systemMessage: ileti,
    hookSpecificOutput: { hookEventName: 'UserPromptSubmit', additionalContext: ileti },
  }));
} catch { /* sessiz geç */ }
process.exit(0);
