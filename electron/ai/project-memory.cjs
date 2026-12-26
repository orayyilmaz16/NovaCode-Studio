// Çok katmanlı proje hafızası (G22): (1) kullanıcı genel hafızası ~/.nova/NOVA.md (tüm projeler, yalnız bu bilgisayar), (2) proje hafızası (mevcut
// NOVA.md/AGENTS.md, ai-prompts.cjs), (3) KLASÖR hafızası: alt klasördeki NOVA.md/AGENTS.md yalnız ajan o klasörde bir dosyaya dokunduğunda, çalıştırma
// başına BİR kez araç sonucuna eklenir. Yalnız düz dosya okunur (sembolik bağ ve klasör bağı izlenmez), kök dışına çıkılmaz, uzunluk sınırlıdır.
// Ağ yok; içerik yalnız modele (yerel ya da onaylı sağlayıcı; metin ai.cjs'de gizli kalıplardan temizlenir) gider. Test: scripts/tests/project-memory.test.cjs
const path = require('path');
const fs = require('fs');
const os = require('os');

const FOLDER_FILES = ['NOVA.md', 'AGENTS.md'];
const USER_MAX = 3000;
const FOLDER_MAX = 3000;
const TURN_MAX = 6000;
const SCAN_MAX_DIRS = 300;
const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', 'release', 'coverage', '.next', 'out', 'target', 'vendor']);

function readPlain(file, max) {
  try {
    const st = fs.lstatSync(file);
    if (!st.isFile() || st.isSymbolicLink() || st.size === 0) return null;
    return { text: fs.readFileSync(file, 'utf8').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').slice(0, max), size: st.size };
  } catch { return null; }
}

/** Kullanıcı genel hafızası: <home>/.nova/NOVA.md. `home` testte verilir. */
function userMemoryFile(home) { return path.join(home || os.homedir(), '.nova', 'NOVA.md'); }
function loadUserMemory(home) {
  const r = readPlain(userMemoryFile(home), USER_MAX);
  return r && r.text.trim() ? `\n\n# Kullanıcı genel hafızası (tüm projeler)\n${r.text.trim()}` : '';
}

/**
 * `target` (kök göreli ya da mutlak) bir dosya/klasör yolu. Kök ile hedef arasındaki alt klasörlerde (kökün kendisi hariç) bulunan klasör hafızalarını,
 * `seen` kümesinde olmayanlar için döndürür ve `seen`'e ekler. Kök dışı hedef, sembolik klasör ya da okunamayan dosya sessizce atlanır.
 */
function folderMemory(root, target, seen) {
  if (!root || typeof target !== 'string' || !target || !seen) return '';
  const base = path.resolve(root);
  const abs = path.resolve(base, target);
  const rel = path.relative(base, abs);
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) return '';
  const parts = rel.split(path.sep);
  parts.pop(); // dosya adı (hedef klasör olsa bile üst klasörler yeterli; klasör hedefinde kendisi de aşağıda denenir)
  try { if (fs.lstatSync(abs).isDirectory()) parts.push(path.basename(abs)); } catch { /* yok: yalnız üst klasörler */ }
  let cur = base; let out = ''; let n = 0;
  for (const seg of parts) {
    cur = path.join(cur, seg);
    try { const st = fs.lstatSync(cur); if (!st.isDirectory() || st.isSymbolicLink()) break; } catch { break; }
    if (SKIP_DIRS.has(seg)) break; // bağımlılık/derleme klasörlerinin içi hiç yüklenmez
    if (seen.has(cur)) continue;
    seen.add(cur);
    for (const name of FOLDER_FILES) {
      const r = readPlain(path.join(cur, name), FOLDER_MAX);
      if (r && r.text.trim()) {
        const label = path.relative(base, path.join(cur, name)).split(path.sep).join('/');
        const piece = `\n\n[Klasör yönergesi: ${label}]\n${r.text.trim()}`;
        if (out.length + piece.length > TURN_MAX) return out;
        out += piece; n++;
        break;
      }
    }
  }
  return n ? out : '';
}

/** Önizleme için: kökün altında kaç klasör hafızası var (en çok SCAN_MAX_DIRS klasör, derinlik ≤4; içerik dönmez). */
function countFolderMemories(root) {
  if (!root) return 0;
  const base = path.resolve(root); let dirs = 0; let found = 0;
  const walk = (dir, depth) => {
    if (depth > 4 || dirs >= SCAN_MAX_DIRS) return;
    let ents; try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const e of ents) {
      if (!e.isDirectory() || e.isSymbolicLink() || SKIP_DIRS.has(e.name) || e.name.startsWith('.')) continue;
      dirs++; if (dirs > SCAN_MAX_DIRS) return;
      const d = path.join(dir, e.name);
      if (FOLDER_FILES.some((f) => readPlain(path.join(d, f), 1))) found++;
      walk(d, depth + 1);
    }
  };
  walk(base, 1);
  return found;
}

function describeUserMemory(home) {
  const r = readPlain(userMemoryFile(home), USER_MAX);
  return r && r.text.trim() ? { chars: Math.min(r.size, USER_MAX), truncated: r.size > USER_MAX, max: USER_MAX } : null;
}

const LESSON_MAX = 1200;
const LESSON_FILE_MAX = 8000; // ai-prompts INSTR_MAX: bunun ötesi modele gitmez, dosya şişirilmez
/**
 * Ders ekleme (G9): kullanıcı onaylı metni proje yönerge dosyasının SONUNA ekler (var olan NOVA.md/.nova/instructions.md/AGENTS.md, yoksa kökte NOVA.md).
 * `find(root)` mevcut dosyayı bulur ({rel,file,size}); sembolik bağ izlenmez, kök dışına yazılmaz, sır kalıpları `scrub` ile temizlenir. Üzerine yazmaz.
 */
function appendLesson(root, text, find, scrub, dateStr) {
  if (!root || typeof text !== 'string' || typeof find !== 'function') return { success: false, error: 'invalid' };
  const clean = String(scrub ? scrub(text) : text).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/\r\n/g, '\n').trim().slice(0, LESSON_MAX);
  if (!clean) return { success: false, error: 'empty' };
  const base = path.resolve(root);
  const hit = find(base);
  const rel = hit ? hit.rel : 'NOVA.md';
  const abs = path.resolve(base, rel);
  const r = path.relative(base, abs);
  if (!r || r.startsWith('..') || path.isAbsolute(r)) return { success: false, error: 'invalid' };
  try {
    let size = 0;
    try { const st = fs.lstatSync(abs); if (!st.isFile() || st.isSymbolicLink()) return { success: false, error: 'invalid' }; size = st.size; } catch { /* yok: yeni dosya */ }
    if (size > LESSON_FILE_MAX) return { success: false, error: 'too-big', file: rel };
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    const head = size ? '\n\n' : '# Proje hafızası\n\n';
    fs.appendFileSync(abs, `${head}## Ders (${String(dateStr || '').slice(0, 10)})\n${clean}\n`, { encoding: 'utf8', flag: 'a' });
    return { success: true, file: rel };
  } catch { return { success: false, error: 'failed' }; }
}

module.exports = { appendLesson, LESSON_MAX, LESSON_FILE_MAX, loadUserMemory, folderMemory, countFolderMemories, describeUserMemory, userMemoryFile, FOLDER_FILES, USER_MAX, FOLDER_MAX, TURN_MAX };
