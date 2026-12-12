// PreToolUse (Read, Grep, Glob, Bash, Edit): projenin `.claude/belge-tavan.json` "arsiv" listesindeki
// bir yola okuma/arama/düzenleme girişiminde izin istemi açar ("ask"). Arşive taşıma (mv, git mv) serbest.
// Ayar yoksa ya da hata olursa sessiz geçer.
import { readFileSync } from 'node:fs';
import { join, resolve, isAbsolute } from 'node:path';

try {
  const inp = JSON.parse(readFileSync(0, 'utf8'));
  const proje = resolve(process.env.CLAUDE_PROJECT_DIR || inp.cwd || process.cwd());
  const ayar = JSON.parse(readFileSync(join(proje, '.claude', 'belge-tavan.json'), 'utf8'));
  const duz = (s) => String(s).replace(/\\/g, '/').replace(/\/+$/, '');
  const kucuk = process.platform === 'win32' ? (s) => s.toLowerCase() : (s) => s;
  const arsiv = (ayar.arsiv || []).map((a) => kucuk(duz(a).replace(/^\.\//, ''))).filter(Boolean);
  if (!arsiv.length) process.exit(0);
  const kokD = kucuk(duz(proje));
  const cwd = resolve(inp.cwd || proje);

  // Yol arşivde mi? Göreli yol çalışma klasörüne göre çözülür.
  const arsivde = (p) => {
    if (!p) return false;
    let y = String(p).replace(/^["']|["']$/g, '');
    if (/^\/[a-z]\//i.test(y)) y = `${y[1]}:${y.slice(2)}`; // Git Bash /d/... biçimi
    const tam = kucuk(duz(isAbsolute(y) ? y : resolve(cwd, y)));
    if (tam !== kokD && !tam.startsWith(kokD + '/')) return false;
    const r = tam.slice(kokD.length + 1);
    return arsiv.some((a) => r === a || r.startsWith(a + '/'));
  };

  const ti = inp.tool_input || {};
  let sor = false;
  switch (inp.tool_name) {
    case 'Read': case 'Edit': case 'Write': case 'NotebookEdit':
      sor = arsivde(ti.file_path || ti.notebook_path); break;
    case 'Grep': case 'Glob': {
      const yol = ti.path || '.';
      sor = arsivde(yol) || [ti.glob, inp.tool_name === 'Glob' && ti.pattern].some((g) => g && /[\\/]/.test(g) && arsivde(join(yol, String(g).replace(/[*?].*$/, '') || '.')));
      break;
    }
    case 'Bash': {
      const c = String(ti.command || '');
      const serbest = /^\s*(git\s+(mv|add|commit|status|rm\s+--cached)|mv|mkdir)\b/;
      for (const parca of c.split(/&&|\|\||[;|\n]/)) {
        const sozler = parca.match(/"[^"]*"|'[^']*'|\S+/g) || [];
        if (!sozler.some((s) => arsivde(s.replace(/^[<>]+/, '')))) continue;
        if (!serbest.test(parca)) { sor = true; break; }
      }
      break;
    }
  }
  if (sor) {
    process.stdout.write(JSON.stringify({ hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      permissionDecision: 'ask',
      permissionDecisionReason: 'Arşiv dosyası; Eser izin verirse okunur (ortak düzen "Belgeler"). Arşive taşımak serbesttir.',
    } }));
  }
} catch { /* sessiz geç */ }
process.exit(0);
