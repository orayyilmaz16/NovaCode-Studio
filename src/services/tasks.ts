// Görev çalıştırıcı: çalışma klasöründeki `.nova/tasks.json` ve `package.json` scripts'i → entegre terminalde çalışır.
// Yeni alt süreç yok: komut metin olarak terminal köprüsüyle (terminalBridge) gönderilir.
// Şema: { "tasks": [{ "label": string, "command": string, "cwd"?: string, "env"?: {AD: değer}, "explorer"?: "file" | "folder" | "any" }] }
// `explorer` (eklenti noktası, bildirimsel): görev gezgin sağ tık menüsünde de çıkar; komutta ${file}, ${rel}, ${dir}, ${name} yer tutucuları
// seçilen öğenin yolu olarak (tırnak içinde, güvenli karakterlerle) doldurulur. Kod çalıştıran eklenti yoktur: komut yine kullanıcının tanımıdır.
// Komut kullanıcının kendi tanımıdır (terminale olduğu gibi gider); label ve cwd doğrulanır, cwd çalışma klasöründe kalır.
import { sendTerminalWhenReady } from './terminalBridge';
import { getTrust, grantTrust } from './trustService';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAi';
import { askConfirm } from './confirmBridge';
import { loadHistory, recordRun, storeHistory } from './taskHistory';
import { isSafeEnvEntry } from './terminalText';

export interface Task {
  label: string;
  command: string;
  /** Çalışma klasörüne göre göreli alt dizin. */
  cwd?: string;
  source: 'nova' | 'npm';
  /** Gezgin sağ tık menüsünde göster: dosya, klasör ya da her ikisi. */
  explorer?: 'file' | 'folder' | 'any';
  /** Ortam değişkenleri (yalnız güvenli ad/değer; gizli görünen adlar görev dosyasında kabul edilmez). */
  env?: Record<string, string>;
}

export const TASKS_FILE = '.nova/tasks.json';
const MAX_TASKS = 100;
// eslint-disable-next-line no-control-regex
const CTRL = /[\u0000-\u001f\u007f]/;
const SCRIPT_NAME = /^[A-Za-z0-9_:.@/-]{1,80}$/;

export const isValidLabel = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0 && v.length <= 80 && !CTRL.test(v);
// Komut tek satır olmalı (satır sonu = ikinci komut çalıştırmak olurdu)
export const isValidCommand = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0 && v.length <= 2000 && !CTRL.test(v);

/** cwd: göreli, '..' yok, mutlak/sürücü/UNC yok, kabuk özel karakteri yok. */
export function isSafeCwd(v: unknown): v is string {
  if (typeof v !== 'string' || !v || v.length > 200 || CTRL.test(v)) return false;
  if (/^[\\/]|^[A-Za-z]:|["'`$&|<>^%;]/.test(v)) return false;
  return !v.split(/[\\/]+/).some((seg) => seg === '..');
}

/** env alanı: yok → undefined; geçerli → kopya; herhangi bir girdi güvensizse null (görev reddedilir). En çok 20 değişken. */
function parseEnv(raw: unknown): Record<string, string> | undefined | null {
  if (raw === undefined) return undefined;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const ent = Object.entries(raw as Record<string, unknown>);
  if (ent.length > 20) return null;
  const out: Record<string, string> = {};
  for (const [k, v] of ent) { if (!isSafeEnvEntry(k, v)) return null; out[k] = v as string; }
  return out;
}

/** Ham JSON'dan geçerli görevleri süzer; geçersiz madde sayısı da döner. */
export function validateTasks(raw: unknown): { tasks: Task[]; invalid: number } {
  const list = raw && typeof raw === 'object' && Array.isArray((raw as { tasks?: unknown }).tasks) ? (raw as { tasks: unknown[] }).tasks : null;
  if (!list) return { tasks: [], invalid: 0 };
  const tasks: Task[] = [];
  let invalid = 0;
  for (const it of list.slice(0, MAX_TASKS)) {
    const o = it as { label?: unknown; command?: unknown; cwd?: unknown; explorer?: unknown } | null;
    if (!o || typeof o !== 'object' || !isValidLabel(o.label) || !isValidCommand(o.command) || (o.cwd !== undefined && !isSafeCwd(o.cwd))) { invalid++; continue; }
    if (o.explorer !== undefined && o.explorer !== 'file' && o.explorer !== 'folder' && o.explorer !== 'any') { invalid++; continue; }
    const env = parseEnv((o as { env?: unknown }).env);
    if (env === null) { invalid++; continue; }
    tasks.push({ label: o.label.trim(), command: o.command.trim(), cwd: o.cwd as string | undefined, source: 'nova', explorer: o.explorer as Task['explorer'], ...(env ? { env } : {}) });
  }
  invalid += Math.max(0, list.length - MAX_TASKS);
  return { tasks, invalid };
}

const ITEM_VAR = /\$\{(file|rel|dir|name)\}/g;
// Yer tutucu değeri komuta tırnaklı girer; kabuğun (bash/PowerShell/cmd) özel saydığı karakter içeren yol REDDEDİLİR (kaçış yerine ret: kabuklar arası tutarlı güvenlik)
// eslint-disable-next-line no-control-regex
const SAFE_VALUE = /^[^\u0000-\u001f\u007f"'`$&|<>^%;!*?()\[\]{}~#]+$/;
export interface ItemVars { file: string; rel: string; dir: string; name: string }

/** Komut yer tutucu içeriyor mu (gezgin menüsünde seçilen öğeye bağlı mı)? */
export const usesItemVars = (command: string) => /\$\{(file|rel|dir|name)\}/.test(command);

/** `${file}` vb. yer tutucuları tırnaklı değerle doldurur; güvensiz karakter varsa null (görev çalıştırılmaz). */
export function expandItemVars(command: string, vars: ItemVars): string | null {
  let bad = false;
  const out = command.replace(ITEM_VAR, (_m, k: keyof ItemVars) => {
    const v = vars[k];
    if (typeof v !== 'string' || !v || !SAFE_VALUE.test(v)) { bad = true; return ''; }
    return `"${v}"`;
  });
  return bad ? null : out;
}

/** Görev bu öğe türünde gezgin menüsünde gösterilir mi? */
export const showsFor = (task: Task, isFolder: boolean) => !!task.explorer && (task.explorer === 'any' || (task.explorer === 'folder') === isFolder);

/** Gezgin menüsü için görevler (yalnız `explorer` işaretli, en çok 12); uzak (ssh://) çalışma alanında boş. */
export async function loadItemTasks(root: string | null): Promise<Task[]> {
  if (!root || root.startsWith('ssh://')) return [];
  const { tasks } = await loadTasks(root);
  return tasks.filter((x) => x.explorer).slice(0, 12);
}

/** Seçilen öğe için görevi çalıştırır (yer tutucular doldurulur); false: güvensiz yol, iptal ya da hata. */
export async function runItemTask(task: Task, item: { path?: string; name: string }, root: string): Promise<boolean> {
  if (!item.path) return false;
  const norm = (p: string) => p.replace(/\\/g, '/');
  const full = norm(item.path), base = norm(root).replace(/\/+$/, '');
  const rel = full.startsWith(base + '/') ? full.slice(base.length + 1) : full;
  const dir = full.slice(0, Math.max(0, full.lastIndexOf('/'))) || full;
  const command = expandItemVars(task.command, { file: item.path, rel, dir: root.includes('\\') ? dir.replace(/\//g, '\\') : dir, name: item.name });
  if (!command) return false;
  return runTask({ ...task, command }, root);
}

/** package.json scripts → "npm run <ad>" görevleri (ad doğrulanır). */
export function scriptsToTasks(pkg: unknown): Task[] {
  const sc = pkg && typeof pkg === 'object' ? (pkg as { scripts?: unknown }).scripts : null;
  if (!sc || typeof sc !== 'object') return [];
  return Object.keys(sc as Record<string, unknown>)
    .filter((n) => SCRIPT_NAME.test(n) && typeof (sc as Record<string, unknown>)[n] === 'string')
    .slice(0, MAX_TASKS)
    .map((n) => ({ label: `npm run ${n}`, command: `npm run ${n}`, source: 'npm' as const }));
}

const join = (root: string, rel: string) => `${root.replace(/[\\/]+$/, '')}${root.includes('\\') ? '\\' : '/'}${rel.replace(/[\\/]+/g, root.includes('\\') ? '\\' : '/')}`;

async function readJson(path: string): Promise<unknown> {
  try {
    const r = await window.electronAPI?.readFile(path, { optional: true });
    if (typeof r !== 'string') return null;
    return JSON.parse(r);
  } catch { return null; }
}

export async function loadTasks(root: string): Promise<{ tasks: Task[]; invalid: number }> {
  const [nova, pkg] = await Promise.all([readJson(join(root, TASKS_FILE)), readJson(join(root, 'package.json'))]);
  const v = validateTasks(nova);
  return { tasks: [...v.tasks, ...scriptsToTasks(pkg)], invalid: v.invalid };
}

/** Görevi terminalde çalıştırır; güvenilmeyen klasörde komut gösterilip onay (ve klasör güveni) istenir. false: iptal/başarısız. */
export async function runTask(task: Task, root: string, opts: { stay?: boolean } = {}): Promise<boolean> {
  if (!isValidLabel(task.label) || !isValidCommand(task.command) || (task.cwd !== undefined && !isSafeCwd(task.cwd))) return false;
  const tr = getTrust();
  const trustedHere = tr.trusted && (tr.root === root || tr.root === ''); // web: güven kavramı yok, her zaman güvenilir
  if (!trustedHere) {
    if (!(await askConfirm(t('taskTrust').replace('{cmd}', task.env ? `${task.command}  [env: ${Object.keys(task.env).join(', ')}]` : task.command), { danger: true }))) return false;
    await grantTrust(); // onay klasör güveni olarak da kaydedilir (ana süreç kararı saklar)
  }
  storeHistory(recordRun(loadHistory(), root, task, Date.now())); // son çalıştırılanlar (G74)
  await sendTerminalWhenReady({ action: 'cd', dir: task.cwd ? join(root, task.cwd) : root, stay: opts.stay });
  if (task.env && Object.keys(task.env).length) await sendTerminalWhenReady({ action: 'env', vars: task.env, stay: opts.stay });
  await sendTerminalWhenReady({ action: 'run', command: task.command, stay: opts.stay });
  return true;
}
