// Gezgin'de dosya/klasör oluşturma ve silme (disk yolu): App.tsx'ten taşındı, davranış aynı. Saf bağımlılık enjeksiyonu: Electron, günlük ve
// sekme işlemleri dışarıdan verilir, böylece `scripts/tests/file-ops.test.cjs` gerçek arayüz olmadan sınar.
// Güvenlik ana süreçte de denetlenir (fs:createFile/createFolder/deleteItem: çalışma klasörü kapsamı, kök silinemez).
import type { FileItem } from '../types';
import type { TextKey } from '../i18n/uiText';

type Log = (type: 'info' | 'log' | 'warn' | 'error', text: string) => void;
type Tr = (key: TextKey) => string;

const sepOf = (p: string) => (p.includes('\\') ? '\\' : '/');
const norm = (p: string) => p.split('\\').join('/').toLowerCase();

/** Ad içindeki her ayırıcıyı klasörün kendi ayırıcısına çevirir ("a/b\\c" → "a\\b\\c"), boş parçaları atar. */
export function buildTargetPath(baseDir: string, name: string): string {
  const sep = sepOf(baseDir);
  const relative = name.split(/[\\/]+/).filter(Boolean).join(sep);
  return baseDir.replace(/[\\/]+$/, '') + sep + relative;
}

/** Silinen yolun kendisi ve altındaki açık sekmelerin kimlikleri (ayırıcıdan ve büyük/küçük harften bağımsız; "a/bc" "a/b"nin altı sayılmaz). */
export function tabIdsUnder(removedPath: string, open: Array<{ id: string; path?: string }>): string[] {
  const gone = norm(removedPath);
  return open.filter((f) => f.path && (norm(f.path) === gone || norm(f.path).startsWith(gone + '/'))).map((f) => f.id);
}

interface CreateDeps {
  api: {
    createFile: (p: string) => Promise<{ success?: boolean; error?: string } | void>;
    createFolder: (p: string) => Promise<{ success?: boolean; error?: string } | void>;
  };
  rootPath: string;
  parentDir?: string;
  name: string;
  isFolder: boolean;
  addLog: Log;
  t: Tr;
  refreshTree: () => Promise<void>;
  /** Oluşan dosyayı ağaçta bulup açar (klasörlerde çağrılmaz). */
  openCreated: (targetPath: string) => Promise<void>;
}

/** @returns true: oluşturuldu; false: hata (günlüğe yazıldı). */
export async function createOnDisk(d: CreateDeps): Promise<boolean> {
  const targetPath = buildTargetPath(d.parentDir || d.rootPath, d.name);
  const res = d.isFolder ? await d.api.createFolder(targetPath) : await d.api.createFile(targetPath);
  if (res && res.success === false) {
    d.addLog('error', d.t('appCreateFail').replace('{e}', res.error ?? d.name));
    return false;
  }
  await d.refreshTree();
  d.addLog('info', d.t(d.isFolder ? 'appCreatedFolder' : 'appCreatedFile').replace('{n}', d.name));
  if (!d.isFolder) await d.openCreated(targetPath);
  return true;
}

interface DeleteDeps {
  api: { deleteItem: (p: string, o?: { permanent?: boolean }) => Promise<{ success?: boolean; error?: string; trashFailed?: boolean }> };
  file: Pick<FileItem, 'name'> & { path: string };
  openFiles: Array<{ id: string; path?: string }>;
  confirm: (msg: string) => boolean | Promise<boolean>;
  addLog: Log;
  t: Tr;
  closeTabs: (ids: string[]) => void;
  reloadTree: () => Promise<void>;
  refreshGit: () => void;
}

/** Önce çöp kutusu; taşınamazsa kullanıcı onaylarsa kalıcı silme. Başarısızsa sekme kapanmaz ve "Silindi" yazılmaz. @returns true: silindi. */
export async function deleteOnDisk(d: DeleteDeps): Promise<boolean> {
  let res = await d.api.deleteItem(d.file.path);
  if (!res?.success && res?.trashFailed && (await d.confirm(d.t('appDeletePermanentConfirm')))) {
    res = await d.api.deleteItem(d.file.path, { permanent: true });
  }
  if (!res?.success) {
    d.addLog('error', d.t('appDeleteFail').replace('{e}', res?.error ?? d.file.name));
    return false;
  }
  const ids = tabIdsUnder(d.file.path, d.openFiles);
  if (ids.length > 0) d.closeTabs(ids);
  await d.reloadTree();
  d.addLog('warn', d.t('appDeleted').replace('{n}', d.file.name));
  d.refreshGit();
  return true;
}
