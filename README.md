# ortak-duzen
Projelerden bağımsız çalışma düzeni (Claude Code eklentisi). Şimdilik deneme sürümü.

## Belge bekçisi (0.2.7)
Proje `.claude/belge-tavan.json` yazar (biçim: `plugins/ortak-duzen/araclar/belge-bekci.mjs` başındaki örnek). Arşiv koruma kancası aynı dosyanın `arsiv` listesini okur.
Projenin hızlı testi bekçiyi şu küçük dosyayla çağırır; iki projede aynıdır, `.claude/belge-bekci.mjs` olarak kopyalanır ve `node .claude/belge-bekci.mjs` ile koşulur (çıkış 1 = kırmızı). Eklenti bulunamazsa (ör. GitHub Actions) sessizce geçer.

```js
// Ortak düzen belge bekçisini bulup koşar; eklenti yoksa sessizce geçer (çıkış 0).
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const ek = 'araclar/belge-bekci.mjs', p = join(homedir(), '.claude', 'plugins');
const onbellek = join(p, 'cache', 'yildizbros', 'ortak-duzen');
const surumler = existsSync(onbellek) ? readdirSync(onbellek).sort((a, b) => b.localeCompare(a, undefined, { numeric: true })).map((s) => join(onbellek, s, ek)) : [];
const yol = [process.env.ORTAK_DUZEN_KOK && join(process.env.ORTAK_DUZEN_KOK, ek), join(p, 'marketplaces', 'yildizbros', 'plugins', 'ortak-duzen', ek), ...surumler].find((y) => y && existsSync(y));
if (!yol) process.exit(0);
process.exit(spawnSync(process.execPath, [yol, fileURLToPath(new URL('..', import.meta.url))], { stdio: 'inherit' }).status ?? 0);
```

## Bağlam uyarısı (0.2.9)
`hooks/baglam-uyarisi.mjs` (UserPromptSubmit ve PostToolUse): konuşma kaydındaki son asistan yanıtının `input + cache_read + cache_creation` token toplamını bağlam boyu sayar; 185 binde oturum başına bir kez uyarır; 200 binden sonra her kullanıcı mesajında ve bağlam her 5 bin büyüdüğünde yineler (durum: geçici klasörde `ortak-duzen-baglam-<oturum>-185` / `-200-<dilim>`). PostToolUse sayesinde kendi başına uzun çalışan oturum da uyarılır. Alt ajanın araç çağrıları atlanır; kaydın yalnız sonu okunur. Hiçbir şeyi durdurmaz.

## Okuma sınırı (0.2.13)
`hooks/okuma-siniri.mjs` (PreToolUse: Read, Bash): konuşmaya 30 KB'den büyük dosya içeriği sokacak okumayı engeller; oturum sürer. Satır sayısı değil okunacak boy ölçülür (Read'de `offset`/`limit` aralığı; terminalde `cat`, `head`, `tail`, `sed`, `nl`, boru ve yönlendirme hesaba katılır). `okuyucu` ajanı, görsel, PDF ve defter (`.ipynb`) muaftır. Betik içinden ya da `$(...)` ile okuma ölçülmez.

Test: `node --test plugins/ortak-duzen/testler/*.test.mjs`
