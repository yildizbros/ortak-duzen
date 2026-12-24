import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const KANCA = fileURLToPath(new URL('../hooks/tek-dal.mjs', import.meta.url));
const ETKIN = 'claude/paket-30';
const ORTAM = {
  ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t',
};
const git = (cwd, ...a) => execFileSync('git', a, { cwd, env: ORTAM, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const commit = (d, ad) => { writeFileSync(join(d, ad), ad); git(d, 'add', ad); git(d, 'commit', '-qm', ad); };

// main: 2 commit; etkin dal: main + 2 commit. `klon` sığdır ve yalnız `dal` dalını bilir.
function kur(t, dal = ETKIN) {
  const kok = mkdtempSync(join(tmpdir(), 'tek-dal-'));
  t.after(() => rmSync(kok, { recursive: true, force: true }));
  const uzak = join(kok, 'uzak.git'), yazar = join(kok, 'yazar'), klon = join(kok, 'klon');
  git(kok, 'init', '-q', '--bare', '-b', 'main', uzak);
  git(kok, 'clone', '-q', uzak, yazar);
  git(yazar, 'checkout', '-q', '-b', 'main');
  commit(yazar, 'a'); commit(yazar, 'b');
  git(yazar, 'push', '-q', 'origin', 'main');
  git(yazar, 'checkout', '-q', '-b', ETKIN);
  commit(yazar, 'c'); commit(yazar, 'd');
  git(yazar, 'push', '-q', 'origin', ETKIN);
  git(kok, 'clone', '-q', '--depth', '1', '--single-branch', '--branch', dal, `file://${uzak}`, klon);
  return { yazar, klon };
}
const ilerlet = (yazar) => { commit(yazar, 'e'); commit(yazar, 'f'); git(yazar, 'push', '-q', 'origin', ETKIN); };
const gecis = (klon) => execFileSync('node', [KANCA, 'gecis'], {
  cwd: klon, encoding: 'utf8', env: { ...ORTAM, CLAUDE_CODE_REMOTE: 'true', CLAUDE_PROJECT_DIR: klon, TEK_DAL: 'claude/paket-*' },
});
const gecti = (klon, cikti) => {
  assert.match(cikti, /geçirildi/);
  assert.equal(git(klon, 'branch', '--show-current'), ETKIN);
  assert.equal(git(klon, 'rev-parse', 'HEAD'), git(klon, 'ls-remote', 'origin', `refs/heads/${ETKIN}`).split('\t')[0]);
};

test('etkin daldan açılan sığ, tek dallı, ayrık HEAD klon uyarısız geçer', (t) => {
  const { klon } = kur(t);
  git(klon, 'checkout', '-q', '--detach');
  gecti(klon, gecis(klon));
});

test('aynı klon, yerel etkin dal yokken ve uzak dal ilerlemişken de geçer', (t) => {
  const { yazar, klon } = kur(t);
  git(klon, 'checkout', '-q', '--detach');
  ilerlet(yazar);
  gecti(klon, gecis(klon)); // yerel dal geride: ileri sarılır
  git(klon, 'checkout', '-q', '--detach');
  git(klon, 'branch', '-q', '-d', ETKIN);
  gecti(klon, gecis(klon));
});

test('main\'den açılan tek dallı klonda sistem dalından etkin dala geçer', (t) => {
  const { klon } = kur(t, 'main');
  git(klon, 'checkout', '-q', '-b', 'claude/sistem');
  gecti(klon, gecis(klon));
});

const korunur = (ad, hazirla) => test(`uyarır ve dokunmaz: ${ad}`, (t) => {
  const { yazar, klon } = kur(t);
  git(klon, 'checkout', '-q', '--detach');
  hazirla(klon, yazar);
  const bas = git(klon, 'rev-parse', 'HEAD');
  const yerel = git(klon, 'for-each-ref', 'refs/heads');
  assert.match(gecis(klon), /içinde iş var/);
  assert.equal(git(klon, 'rev-parse', 'HEAD'), bas);
  assert.equal(git(klon, 'for-each-ref', 'refs/heads'), yerel);
});
korunur('kirli çalışma alanı', (klon) => writeFileSync(join(klon, 'yeni'), 'x'));
korunur('ayrık HEAD\'de gönderilmemiş commit', (klon) => commit(klon, 'x'));
korunur('gönderilmemiş commit ve uzak dal ilerlemiş', (klon, yazar) => { commit(klon, 'x'); ilerlet(yazar); });
korunur('yerel etkin dalda gönderilmemiş commit (HEAD eski yerde)', (klon) => {
  git(klon, 'checkout', '-q', ETKIN); commit(klon, 'x'); git(klon, 'checkout', '-q', '--detach', `origin/${ETKIN}`);
});
