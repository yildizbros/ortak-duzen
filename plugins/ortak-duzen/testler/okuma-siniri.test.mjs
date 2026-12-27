// Koşu: node --test plugins/ortak-duzen/testler/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const kok = join(dirname(fileURLToPath(import.meta.url)), '..');
const kanca = join(kok, 'hooks', 'okuma-siniri.mjs');

const dizin = mkdtempSync(join(tmpdir(), 'okuma-test-'));
process.on('exit', () => rmSync(dizin, { recursive: true, force: true }));
const yaz = (ad, icerik) => writeFileSync(join(dizin, ad), icerik);
// buyuk.md: 1000 satır × 100 bayt ≈ 98 KB · kisa_satirli.txt: 2000 satır, 4 KB · tek.json: tek satır 50 KB
yaz('buyuk.md', ('x'.repeat(99) + '\n').repeat(1000));
yaz('kisa_satirli.txt', 'a\n'.repeat(2000));
yaz('tek.json', 'y'.repeat(50 * 1024));
yaz('orta.md', 'z'.repeat(20 * 1024) + '\n');
yaz('resim.png', 'p'.repeat(90 * 1024));
mkdirSync(join(dizin, 'alt'));
writeFileSync(join(dizin, 'alt', 'ic.md'), 'q'.repeat(40 * 1024));

function kos(tool_name, tool_input, ek = {}) {
  const r = spawnSync(process.execPath, [kanca], { input: JSON.stringify({ tool_name, tool_input, cwd: dizin, ...ek }), encoding: 'utf8' });
  assert.equal(r.status, 0);
  return r.stdout ? JSON.parse(r.stdout).hookSpecificOutput : null;
}
const read = (ad, ek = {}, girdi = {}) => kos('Read', { file_path: join(dizin, ad), ...ek }, girdi);
const bash = (command, girdi = {}) => kos('Bash', { command }, girdi);
const engel = (s, ad) => assert.equal(s?.permissionDecision, 'deny', `engellenmeliydi: ${ad}`);
const gec = (s, ad) => assert.equal(s?.permissionDecision, undefined, `engellenmemeliydi: ${ad}`);

test('hooks.json: Read ve Bash öncesinde çalışır', () => {
  const { hooks } = JSON.parse(readFileSync(join(kok, 'hooks', 'hooks.json'), 'utf8'));
  const grup = hooks.PreToolUse.find((g) => g.hooks.some((h) => h.command.includes('okuma-siniri')));
  assert.equal(grup?.matcher, 'Read|Bash');
});

test('Read: 30 KB üstü engellenir, gerekçe seçenek verir', () => {
  const s = read('buyuk.md');
  engel(s, 'bütün dosya');
  assert.match(s.permissionDecisionReason, /30 KB.*(offset|grep).*okuyucu/s);
  engel(read('tek.json'), 'tek satır 50 KB');
});

test('Read: satır sayısı değil okunan boy ölçülür', () => {
  gec(read('kisa_satirli.txt'), '2000 kısa satır');
  gec(read('orta.md'), '20 KB');
  gec(read('buyuk.md', { limit: 100 }), '10 KB aralık');
  gec(read('buyuk.md', { offset: 900 }), 'son 101 satır');
  engel(read('buyuk.md', { offset: 2, limit: 500 }), '49 KB aralık');
});

test('görsel, okuyucu ajan ve olmayan dosya muaf', () => {
  gec(read('resim.png'), 'görsel');
  gec(read('yok.md'), 'olmayan');
  gec(read('buyuk.md', {}, { agent_type: 'ortak-duzen:okuyucu', agent_id: 'a' }), 'okuyucu Read');
  gec(bash('cat buyuk.md', { agent_type: 'okuyucu', agent_id: 'a' }), 'okuyucu Bash');
  engel(read('buyuk.md', {}, { agent_type: 'general-purpose', agent_id: 'b' }), 'başka alt ajan');
});

test('terminalden okuma da sayılır', () => {
  for (const k of [
    'cat buyuk.md', 'cat ./buyuk.md 2>/dev/null', 'cat < buyuk.md', `cat "${join(dizin, 'buyuk.md')}"`,
    'cd alt && cat ic.md', 'cat alt/*.md', 'cat orta.md orta.md', 'cat orta.md; cat orta.md',
    'sed -n 1,500p buyuk.md', "sed -n '1,200p;500,700p' buyuk.md", 'sed s/x/z/ buyuk.md',
    'head -n 500 buyuk.md', 'head -500 buyuk.md', 'tail -n +2 buyuk.md', 'tail -n 400 buyuk.md',
    'head -c 40000 tek.json', 'cat buyuk.md | head -n 500', 'cat buyuk.md | cat', 'nl buyuk.md', 'cat buyuk.md | tee k.txt',
  ]) engel(bash(k), k);
});

test('bağlama girmeyen ya da küçük terminal çıktısı serbest', () => {
  for (const k of [
    'cat buyuk.md > kopya.md', 'cat buyuk.md >> kopya.md', 'cat buyuk.md | grep x', 'cat buyuk.md | wc -l', 'grep x buyuk.md',
    'sed -n 1,50p buyuk.md', 'sed -i s/x/z/ buyuk.md', "sed -n '/x/p' buyuk.md", 'head buyuk.md', 'tail -20 buyuk.md',
    'head -c 2000 tek.json', 'cat buyuk.md | head', 'cat orta.md', 'wc -c buyuk.md', 'git commit -m "cat buyuk.md"', 'x=$(cat buyuk.md)', 'echo $(wc -l $(ls)) >&2',
    "cat > yeni.md <<'EOF'\ncat buyuk.md\nEOF",
  ]) gec(bash(k), k);
});
