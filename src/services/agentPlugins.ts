import { getMcpServers, refreshMcp } from './mcpStore';

// Ajan eklentileri: sohbet/ajan istemine eklenen küçük, yerel uzmanlık paketleri.
// Veri yalnız bu cihazda (localStorage) durur; etkin eklentilerin yönergesi, mevcut yönergeler gibi, kullanıcının seçtiği
// yerel modele (Ollama) gider. Yeni 3. parti servis, hesap ya da yurt dışı aktarım yoktur. Ayrıntı: docs/brain/actions/ai-assistant.md

export type PluginScope = 'both' | 'chat' | 'agent';
export type PluginDepth = 'brief' | 'normal' | 'thorough';
export type LiveKind = 'git' | 'mcp' | 'workspace';
export type PluginIconName = 'review' | 'test' | 'docs' | 'shield' | 'wand' | 'git' | 'school' | 'spark' | 'branch' | 'plug' | 'folder';

export interface PluginConfig {
  enabled: boolean;
  scope: PluginScope;
  depth: PluginDepth;
  /** true: yanıtlar arayüz dilinde; false: İngilizce (kod yorumları, commit vb. için). */
  followLang: boolean;
  /** Boşsa her dosyada; doluysa yalnız eşleşen etkin dosyada (ör. `*.ts, *.tsx`). */
  filePattern: string;
}

export interface PluginDef {
  id: string;
  builtin: boolean;
  /** Yerleşiklerde ad/açıklama i18n anahtarından gelir; özelde bunlar kullanıcının metnidir. */
  nameKey?: string;
  descKey?: string;
  name?: string;
  desc?: string;
  icon: PluginIconName;
  /** Canlı bağlantı: çalışan uygulamadan (git, MCP, klasör) her mesajda anlık veri okunur ve isteme eklenir. */
  live?: LiveKind;
  /** Yerleşik: modele giden İngilizce yönerge. Özel: kullanıcının yazdığı yönerge. */
  instruction: string;
}

export const PLUGIN_BUDGET = 880; // yönergelere ayrılan toplam karakter (sunucu sınırı 1500, 600'ü kullanıcı yönergesine kalır)
export const CUSTOM_MAX = 400;
export const CUSTOM_LIMIT = 12;

export const BUILTIN_PLUGINS: PluginDef[] = [
  { id: 'reviewer', builtin: true, nameKey: 'plgReviewer', descKey: 'plgReviewerD', icon: 'review',
    instruction: 'Code reviewer: when you see code changes, list concrete problems first (bugs, edge cases, readability), most severe first, each with file/line and a one-line fix. Skip praise and style nitpicks.' },
  { id: 'tests', builtin: true, nameKey: 'plgTests', descKey: 'plgTestsD', icon: 'test',
    instruction: 'Test writer: whenever you write or change logic, also propose focused tests using the project\'s existing test framework and naming. Cover the happy path, one edge case and one failure case.' },
  { id: 'docs', builtin: true, nameKey: 'plgDocs', descKey: 'plgDocsD', icon: 'docs',
    instruction: 'Docs writer: keep documentation in sync. After a behaviour change, say which README/doc section to update and draft the short text. Use plain, concrete wording and examples.' },
  { id: 'security', builtin: true, nameKey: 'plgSecurity', descKey: 'plgSecurityD', icon: 'shield',
    instruction: 'Security auditor: check changes for injection, path traversal, unsafe HTML, secrets in code and missing input validation. Never print secrets; suggest placeholders. Flag personal-data handling (KVKK/GDPR).' },
  { id: 'simplify', builtin: true, nameKey: 'plgSimplify', descKey: 'plgSimplifyD', icon: 'wand',
    instruction: 'Simplifier: prefer the smallest change that works. Point out duplicated code and over-engineering, and suggest removing code instead of adding it. Do not refactor unrelated code.' },
  { id: 'commit', builtin: true, nameKey: 'plgCommit', descKey: 'plgCommitD', icon: 'git',
    instruction: 'Commit helper: when asked for a commit message use Conventional Commits (type(scope): summary, imperative, under 72 chars) and a short body that explains why. Suggest splitting unrelated changes.' },
  { id: 'teacher', builtin: true, nameKey: 'plgTeacher', descKey: 'plgTeacherD', icon: 'school',
    instruction: 'Teacher: explain step by step in simple words, define any jargon once, give one small example, and end with a one-line takeaway. Ask before assuming the user\'s level.' },
];

// Canlı bağlantılar: veri sahte değil, çalışan uygulamadan her mesajda okunur (kaydedilmez, yalnız yerel modele gider)
BUILTIN_PLUGINS.push(
  { id: 'live-git', builtin: true, nameKey: 'plgLiveGit', descKey: 'plgLiveGitD', icon: 'branch', live: 'git',
    instruction: 'Live Git: a <live-data source="git"> block holds the real branch and changed files right now. Use it to answer about current changes; do not guess files that are not listed.' },
  { id: 'live-mcp', builtin: true, nameKey: 'plgLiveMcp', descKey: 'plgLiveMcpD', icon: 'plug', live: 'mcp',
    instruction: 'Live MCP: a <live-data source="mcp"> block lists the MCP servers that are ready and their tools right now. Prefer these tools when they fit the task; never invent tools.' },
  { id: 'live-workspace', builtin: true, nameKey: 'plgLiveWs', descKey: 'plgLiveWsD', icon: 'folder', live: 'workspace',
    instruction: 'Live workspace: a <live-data source="workspace"> block lists the real top-level files and folders of the open project. Use it to orient yourself before searching.' },
);

export const PLUGIN_ICONS: PluginIconName[] = ['spark', 'review', 'test', 'docs', 'shield', 'wand', 'git', 'school'];

const KEY_CFG = 'nova.agent.plugins.cfg';
const KEY_CUSTOM = 'nova.agent.plugins.custom';

export const DEFAULT_CFG: PluginConfig = { enabled: false, scope: 'both', depth: 'normal', followLang: true, filePattern: '' };

interface Snapshot { cfg: Record<string, PluginConfig>; custom: PluginDef[] }
let snap: Snapshot | null = null;
const listeners = new Set<() => void>();

const clean = (s: unknown, n: number) => String(s ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, n);

function cleanCfg(x: unknown): PluginConfig {
  const o = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>;
  return {
    enabled: o.enabled === true,
    scope: o.scope === 'chat' || o.scope === 'agent' ? o.scope : 'both',
    depth: o.depth === 'brief' || o.depth === 'thorough' ? o.depth : 'normal',
    followLang: o.followLang !== false,
    filePattern: clean(o.filePattern, 80),
  };
}

function load(): Snapshot {
  const cfg: Record<string, PluginConfig> = {};
  let custom: PluginDef[] = [];
  try {
    const raw = JSON.parse(localStorage.getItem(KEY_CFG) || '{}');
    if (raw && typeof raw === 'object') for (const [id, v] of Object.entries(raw)) cfg[String(id).slice(0, 40)] = cleanCfg(v);
  } catch { /* bozuk kayıt: varsayılan */ }
  try {
    const raw = JSON.parse(localStorage.getItem(KEY_CUSTOM) || '[]');
    if (Array.isArray(raw)) {
      custom = raw.slice(0, CUSTOM_LIMIT).map((p) => {
        const o = p as Record<string, unknown>;
        return {
          id: clean(o.id, 40), builtin: false, name: clean(o.name, 40), desc: clean(o.desc, 120), instruction: clean(o.instruction, CUSTOM_MAX),
          icon: (PLUGIN_ICONS as string[]).includes(String(o.icon)) ? (o.icon as PluginIconName) : 'spark',
        } as PluginDef;
      }).filter((p) => p.id && p.name && p.instruction);
    }
  } catch { /* bozuk kayıt */ }
  return { cfg, custom };
}

function persist() {
  if (!snap) return;
  try {
    localStorage.setItem(KEY_CFG, JSON.stringify(snap.cfg));
    localStorage.setItem(KEY_CUSTOM, JSON.stringify(snap.custom));
  } catch { /* depolama kapalı veya dolu */ }
}

function emit() { for (const l of listeners) l(); }

export function getPluginState(): Snapshot {
  if (!snap) snap = load();
  return snap;
}

export function subscribePlugins(cb: () => void): () => void {
  listeners.add(cb);
  // Ana pencere ile Ajanlar penceresi aynı depoyu paylaşır: öbür pencerede yapılan değişiklik burada da görünür
  const onStorage = (e: StorageEvent) => { if (e.key === KEY_CFG || e.key === KEY_CUSTOM) { snap = load(); emit(); } };
  window.addEventListener('storage', onStorage);
  return () => { listeners.delete(cb); window.removeEventListener('storage', onStorage); };
}

function update(fn: (s: Snapshot) => Snapshot) {
  snap = fn(getPluginState());
  persist();
  emit();
}

export const cfgOf = (s: Snapshot, id: string): PluginConfig => s.cfg[id] ?? DEFAULT_CFG;
export const allPlugins = (s: Snapshot): PluginDef[] => [...BUILTIN_PLUGINS, ...s.custom];

export function setPluginCfg(id: string, patch: Partial<PluginConfig>) {
  update((s) => ({ ...s, cfg: { ...s.cfg, [id]: cleanCfg({ ...cfgOf(s, id), ...patch }) } }));
}
export function resetPluginCfg(id: string) {
  update((s) => { const cfg = { ...s.cfg }; delete cfg[id]; return { ...s, cfg }; });
}
export function disableAllPlugins() {
  update((s) => ({ ...s, cfg: Object.fromEntries(Object.entries(s.cfg).map(([k, v]) => [k, { ...v, enabled: false }])) }));
}

export function addCustomPlugin(p: { name: string; desc: string; instruction: string; icon: PluginIconName }): string | null {
  const s = getPluginState();
  if (s.custom.length >= CUSTOM_LIMIT) return null;
  const name = clean(p.name, 40), instruction = clean(p.instruction, CUSTOM_MAX);
  if (!name || !instruction) return null;
  const id = `c-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
  update((st) => ({ ...st, custom: [...st.custom, { id, builtin: false, name, desc: clean(p.desc, 120), instruction, icon: p.icon }], cfg: { ...st.cfg, [id]: { ...DEFAULT_CFG, enabled: true } } }));
  return id;
}
export function editCustomPlugin(id: string, p: { name: string; desc: string; instruction: string; icon: PluginIconName }) {
  update((s) => ({ ...s, custom: s.custom.map((c) => (c.id === id ? { ...c, name: clean(p.name, 40) || c.name, desc: clean(p.desc, 120), instruction: clean(p.instruction, CUSTOM_MAX) || c.instruction, icon: p.icon } : c)) }));
}
export function removeCustomPlugin(id: string) {
  update((s) => { const cfg = { ...s.cfg }; delete cfg[id]; return { cfg, custom: s.custom.filter((c) => c.id !== id) }; });
}

/** `*.ts, src/**` biçimli basit desen: virgülle ayrılmış, `*` joker. Boş desen her dosyayla eşleşir. */
export function matchesPattern(pattern: string, fileName?: string): boolean {
  const pats = pattern.split(',').map((x) => x.trim()).filter(Boolean);
  if (!pats.length) return true;
  if (!fileName) return false;
  const base = fileName.split(/[\\/]/).pop() ?? fileName;
  return pats.some((p) => {
    const re = new RegExp(`^${p.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*+/g, '.*').replace(/\?/g, '.')}$`, 'i');
    return re.test(base) || re.test(fileName);
  });
}

const DEPTH_NOTE: Record<PluginDepth, string> = { brief: 'Keep it very short.', normal: '', thorough: 'Be thorough and explain reasoning.' };

export interface ComposeCtx { mode: 'ask' | 'agent'; fileName?: string }
export interface Composed { text: string; used: string[]; truncated: boolean }

/** Etkin eklentilerin yönergelerini kip/dosya filtresine göre birleştirir; toplam PLUGIN_BUDGET ile sınırlıdır. */
export function composePluginInstructions(ctx: ComposeCtx, s: Snapshot = getPluginState()): Composed {
  const parts: string[] = [];
  const used: string[] = [];
  let len = 0, truncated = false;
  for (const p of allPlugins(s)) {
    const c = cfgOf(s, p.id);
    if (!c.enabled) continue;
    if (c.scope === 'chat' && ctx.mode !== 'ask') continue;
    if (c.scope === 'agent' && ctx.mode !== 'agent') continue;
    if (!matchesPattern(c.filePattern, ctx.fileName)) continue;
    let text = `- ${p.instruction}${DEPTH_NOTE[c.depth] ? ' ' + DEPTH_NOTE[c.depth] : ''}${c.followLang ? '' : ' Answer this part in English.'}`;
    if (len + text.length + 1 > PLUGIN_BUDGET) {
      const room = PLUGIN_BUDGET - len - 1;
      truncated = true;
      if (room < 60) continue;
      text = text.slice(0, room);
    }
    parts.push(text); used.push(p.id); len += text.length + 1;
  }
  return { text: parts.length ? `Active plugins:\n${parts.join('\n')}` : '', used, truncated };
}

// ---------- Canlı bağlantılar ----------
export interface LiveResult {
  ok: boolean;
  /** Modele giden metin (en çok LIVE_MAX karakter). */
  data: string;
  /** Arayüzde gösterilen sayılar. */
  a?: string | number;
  b?: string | number;
  reason?: 'no-root' | 'no-repo' | 'no-mcp' | 'error';
}
export const LIVE_MAX = 600;
const clip = (x: string) => (x.length > LIVE_MAX ? x.slice(0, LIVE_MAX - 1) + '…' : x);

/** Çalışan uygulamadan gerçek veriyi okur. Hata/yoksa ok:false (sahte veri üretilmez). */
export async function readLive(kind: LiveKind, root: string): Promise<LiveResult> {
  try {
    const api = typeof window !== 'undefined' ? window.electronAPI : undefined;
    if (kind === 'mcp') {
      if (!api?.mcp) return { ok: false, data: '', reason: 'no-mcp' };
      await refreshMcp();
      const ready = getMcpServers().filter((s) => s.state === 'ready' && !s.disabled);
      if (!ready.length) return { ok: false, data: '', a: 0, b: 0, reason: 'no-mcp' };
      const tools = ready.reduce((n, s) => n + s.tools.length, 0);
      return { ok: true, a: ready.length, b: tools, data: clip(ready.map((s) => `${s.name}: ${s.tools.slice(0, 12).map((x) => x.name).join(', ') || '-'}`).join('\n')) };
    }
    if (!root || !api) return { ok: false, data: '', reason: 'no-root' };
    if (kind === 'git') {
      const st = await api.getGitStatus(root);
      if (!st.isRepo) return { ok: false, data: '', reason: 'no-repo' };
      const files = st.files ?? [];
      const list = files.slice(0, 20).map((f) => `${f.untracked ? 'U' : f.worktree || f.index || 'M'} ${f.path}`).join(', ');
      const sync = [st.ahead ? `ahead ${st.ahead}` : '', st.behind ? `behind ${st.behind}` : ''].filter(Boolean).join(', ');
      return { ok: true, a: st.branch ?? '-', b: files.length, data: clip(`branch: ${st.branch ?? '-'}${sync ? ` (${sync})` : ''}\nchanged (${files.length}): ${list || 'none'}`) };
    }
    const items = (await api.readDirectory(root, { shallow: true })).filter((i) => !/^(node_modules|dist|release|\.git)$/.test(i.name));
    return { ok: true, a: items.length, data: clip(items.slice(0, 60).map((i) => (i.type === 'folder' ? `${i.name}/` : i.name)).join(', ')) };
  } catch {
    return { ok: false, data: '', reason: 'error' };
  }
}

/** Etkin canlı eklentilerin anlık verisini `<live-data>` bloklarına çevirir (kip, dosya deseni ve kapsam süzgeciyle). */
export async function livePluginContext(ctx: ComposeCtx & { root: string }, s: Snapshot = getPluginState()): Promise<string> {
  const blocks: string[] = [];
  for (const p of allPlugins(s)) {
    if (!p.live) continue;
    const c = cfgOf(s, p.id);
    if (!c.enabled) continue;
    if (c.scope === 'chat' && ctx.mode !== 'ask') continue;
    if (c.scope === 'agent' && ctx.mode !== 'agent') continue;
    if (!matchesPattern(c.filePattern, ctx.fileName)) continue;
    const r = await readLive(p.live, ctx.root);
    if (r.ok && r.data) blocks.push(`<live-data source="${p.live}">\n${r.data}\n</live-data>`);
  }
  return blocks.length ? blocks.join('\n') + '\n\n' : '';
}
