// SessionStart: 3 günden eski ve temiz (değişikliksiz) ek çalışma kopyası (git worktree) varsa tek satır uyarı.
// Hiçbir şeyi silmez. Hata olursa sessiz geçer.
import { execFileSync } from 'node:child_process';
const git = (args, cwd) => execFileSync('git', args, { cwd, encoding: 'utf8', timeout: 8000, stdio: ['ignore', 'pipe', 'ignore'] }).trim();
try {
  const proje = process.env.CLAUDE_PROJECT_DIR || process.cwd();
  const yollar = git(['worktree', 'list', '--porcelain'], proje)
    .split('\n').filter((l) => l.startsWith('worktree ')).map((l) => l.slice(9));
  const sinir = Date.now() / 1000 - 3 * 86400;
  const eski = [];
  for (const y of yollar.slice(1)) { // ilki ana kopya
    try {
      if (Number(git(['log', '-1', '--format=%ct'], y)) > sinir) continue;
      if (git(['status', '--porcelain'], y) !== '') continue;
      eski.push(y.split(/[\\/]/).pop());
    } catch { /* kayıp klasör: geç */ }
  }
  if (eski.length) console.log(`Ortak düzen: ${eski.length} eski, temiz çalışma kopyası var (3 günden eski: ${eski.slice(0, 5).join(', ')}${eski.length > 5 ? '…' : ''}). Eser'e sorup \`git worktree remove\` ile kaldırılabilir.`);
} catch { /* sessiz geç */ }
process.exit(0);
