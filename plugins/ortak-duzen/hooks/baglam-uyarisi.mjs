// UserPromptSubmit ve PostToolUse: konuşma kaydındaki son asistan yanıtının kullanımından bağlam boyunu
// hesaplar (input + cache_read + cache_creation). 185 binde oturum başına bir kez uyarır; 200 binden sonra uyarı
// yinelenir (her kullanıcı mesajında ve bağlam her 5 bin büyüdüğünde).
// PostToolUse, kullanıcı mesajı almadan uzun süre çalışan oturumlar içindir. Alt ajanın araç çağrısı
// (agent_id dolu) atlanır. Kaydın yalnız sonu okunur. Hiçbir şeyi durdurmaz. Hata olursa sessiz geçer.
import { readFileSync, existsSync, writeFileSync, openSync, readSync, fstatSync, closeSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const ESIKLER = [
  [200000, '200', 'BAĞLAM 200 BİNİ GEÇTİ (kesin): yeni iş başlatma. Şimdi alt işi bitir, DURUM.md ve devir notunu (yarımsa YARIM) yaz, gönder ve Eser\'e yeni oturum aç diye söyle.'],
  [185000, '185', 'BAĞLAM 185 BİNİ GEÇTİ: devir notunu yaz ve yeni oturum öner. Yalnız 1-2 turluk yarım iş varsa 200 bine kadar bitir.'],
];
// Son ana oturum yanıtının bağlam boyu. Sondan 256 KB okur; bulamazsa (ör. çok büyük araç çıktısı) büyütür.
function sonBoy(yol) {
  const fd = openSync(yol, 'r');
  try {
    const toplam = fstatSync(fd).size;
    for (let parca = 256 * 1024; ; parca *= 4) {
      const n = Math.min(parca, toplam);
      const tampon = Buffer.alloc(n);
      readSync(fd, tampon, 0, n, toplam - n);
      const satirlar = tampon.toString('utf8').split('\n');
      for (let i = satirlar.length - 1; i >= 0; i--) {
        const s = satirlar[i].trim();
        if (!s) continue;
        let o; try { o = JSON.parse(s); } catch { continue; }
        if (o.type !== 'assistant' || o.isSidechain) continue;
        const u = o.message && o.message.usage;
        if (!u) continue;
        return (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0);
      }
      if (n === toplam) return null;
    }
  } finally { closeSync(fd); }
}
try {
  const inp = JSON.parse(readFileSync(0, 'utf8'));
  const tp = inp.transcript_path;
  if (inp.agent_id || !tp || !existsSync(tp)) process.exit(0);
  const sid = String(inp.session_id || 'x').replace(/[^\w-]/g, '');
  const isaret = (k) => join(tmpdir(), `ortak-duzen-baglam-${sid}-${k}`);
  const boy = sonBoy(tp);
  if (boy == null) process.exit(0);
  const gecilen = ESIKLER.filter(([e]) => boy >= e); // büyükten küçüğe
  if (!gecilen.length) process.exit(0);
  const [esik, ad] = gecilen[0];
  const yineler = ad === '200';
  // 200 binden sonra her 5 binlik dilim ayrı işaret alır. 'wx': aynı anda biten araçlardan yalnız biri uyarır.
  const dilim = yineler ? `${ad}-${Math.floor((boy - esik) / 5000)}` : ad;
  try { writeFileSync(isaret(dilim), '', { flag: 'wx' }); } catch {
    if (!(yineler && inp.hook_event_name === 'UserPromptSubmit')) process.exit(0);
  }
  // geçilen alt eşikler de verilmiş sayılır (ör. doğrudan 200 bine çıkıldıysa 185 ayrıca söylenmez)
  for (const [, k] of gecilen.slice(1)) writeFileSync(isaret(k), '');
  const ileti = `${gecilen[0][2]} (ölçülen: ${Math.round(boy / 1000)} bin token)`;
  process.stdout.write(JSON.stringify({
    systemMessage: ileti,
    hookSpecificOutput: { hookEventName: inp.hook_event_name || 'UserPromptSubmit', additionalContext: ileti },
  }));
} catch { /* sessiz geç */ }
process.exit(0);
