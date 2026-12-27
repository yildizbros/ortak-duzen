// Koşu: node --test plugins/ortak-duzen/testler/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync, appendFileSync, readFileSync, truncateSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const kok = join(dirname(fileURLToPath(import.meta.url)), '..');
const kanca = join(kok, 'hooks', 'baglam-uyarisi.mjs');

const yanit = (boy, ek = {}) => JSON.stringify({
  type: 'assistant', ...ek,
  message: { usage: { input_tokens: 1000, cache_read_input_tokens: boy - 3000, cache_creation_input_tokens: 2000 } },
}) + '\n';

function oturum(t, ilk = '') {
  const dizin = mkdtempSync(join(tmpdir(), 'baglam-test-'));
  t.after(() => rmSync(dizin, { recursive: true, force: true }));
  const kayit = join(dizin, 'kayit.jsonl');
  writeFileSync(kayit, ilk);
  const kos = (ek = {}) => new Promise((tamam, hata) => {
    const p = spawn(process.execPath, [kanca], { env: { ...process.env, TMPDIR: dizin, TMP: dizin, TEMP: dizin } });
    let cikti = '';
    p.stdout.on('data', (d) => { cikti += d; });
    p.on('error', hata);
    p.on('close', (kod) => {
      assert.equal(kod, 0);
      tamam(cikti ? JSON.parse(cikti).hookSpecificOutput : null);
    });
    p.stdin.end(JSON.stringify({ session_id: 's1', transcript_path: kayit, hook_event_name: 'PostToolUse', tool_name: 'Bash', ...ek }));
  });
  return { kayit, kos, ekle: (s) => appendFileSync(kayit, s) };
}

test('hooks.json: kanca hem kullanıcı mesajında hem her araçtan sonra çalışır', () => {
  const { hooks } = JSON.parse(readFileSync(join(kok, 'hooks', 'hooks.json'), 'utf8'));
  for (const olay of ['UserPromptSubmit', 'PostToolUse']) {
    const grup = (hooks[olay] || []).find((g) => g.hooks.some((h) => h.command.includes('baglam-uyarisi')));
    assert.ok(grup, `${olay} kaydı yok`);
    assert.equal(grup.matcher, undefined, `${olay} araç süzmemeli`);
  }
});

test('araç sonrasında 185 binde bir kez, 200 binde uyarır', async (t) => {
  const o = oturum(t, yanit(100000));
  assert.equal(await o.kos(), null);
  o.ekle(yanit(184999));
  assert.equal(await o.kos(), null);
  o.ekle(yanit(190000));
  const a = await o.kos();
  assert.equal(a.hookEventName, 'PostToolUse');
  assert.match(a.additionalContext, /185 BİNİ.*ölçülen: 190 bin/s);
  assert.equal(await o.kos(), null);
  o.ekle(yanit(205000));
  assert.match((await o.kos()).additionalContext, /200 BİNİ/);
  assert.equal(await o.kos(), null);
});

test('200 binden sonra bağlam büyüdükçe ve her kullanıcı mesajında uyarı yinelenir', async (t) => {
  const o = oturum(t, yanit(201000));
  assert.ok(await o.kos());
  o.ekle(yanit(203000));
  assert.equal(await o.kos(), null); // 5 binlik aynı dilim
  o.ekle(yanit(207000));
  assert.match((await o.kos()).additionalContext, /200 BİNİ.*207 bin/s);
  o.ekle(yanit(214000));
  assert.ok(await o.kos());
  for (let i = 0; i < 2; i++) assert.match((await o.kos({ hook_event_name: 'UserPromptSubmit' })).additionalContext, /200 BİNİ/);
});

test('kullanıcı mesajında verilen uyarı araç sonrasında yinelenmez', async (t) => {
  const o = oturum(t, yanit(190000));
  assert.equal((await o.kos({ hook_event_name: 'UserPromptSubmit' })).hookEventName, 'UserPromptSubmit');
  assert.equal(await o.kos(), null);
});

test('aynı anda biten araçlar tek uyarı verir', async (t) => {
  const o = oturum(t, yanit(190000));
  const sonuc = await Promise.all(Array.from({ length: 12 }, () => o.kos()));
  assert.equal(sonuc.filter(Boolean).length, 1);
});

test('alt ajanın araç çağrısı uyarı vermez ve ana oturumun uyarısını tüketmez', async (t) => {
  const o = oturum(t, yanit(190000));
  assert.equal(await o.kos({ agent_id: 'a1', agent_type: 'okuyucu' }), null);
  assert.match((await o.kos()).additionalContext, /185 BİNİ/);
});

test('--agent ile açılan ana oturum (yalnız agent_type) uyarılır', async (t) => {
  const o = oturum(t, yanit(190000));
  assert.ok(await o.kos({ agent_type: 'claude' }));
});

test('kayıttaki alt ajan yanıtı ana bağlam sayılmaz', async (t) => {
  const o = oturum(t, yanit(40000) + yanit(250000, { isSidechain: true }));
  assert.equal(await o.kos(), null);
});

test('son yanıttan sonra çok büyük araç çıktısı olsa da ölçer', async (t) => {
  const o = oturum(t, yanit(190000) + JSON.stringify({ type: 'user', icerik: 'ç'.repeat(900000) }) + '\n');
  assert.ok(await o.kos());
});

test('kaydın tamamını okumaz (600 MB kayıtta da uyarır)', async (t) => {
  const o = oturum(t);
  truncateSync(o.kayit, 600 * 1024 * 1024); // seyrek dosya, diskte yer tutmaz
  o.ekle('\n' + yanit(190000));
  assert.ok(await o.kos());
});
