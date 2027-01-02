/** Git farkı (salt okunur sekme): sol/sağ metin Monaco DiffEditor'da gösterilir. */
export interface DiffInfo {
  original: string;
  modified: string;
  /** Gerçek dosya yolu ("dosyayı aç" için); silinmişse bile adı korunur. */
  filePath: string;
  note?: 'binary' | 'tooLarge';
  /** Sekmeyi git durumu değişince yenilemek için kaynak istek (commit farkları sabittir, yenilenmez). */
  source?: { repo: string; path: string; orig?: string; staged?: boolean };
}

/** Kullanıcı snippet'i (ana süreçte doğrulanmış). */
export interface UserSnippet {
  name: string;
  prefix: string[];
  body: string;
  description: string;
  language?: string;
  scope?: 'workspace' | 'user';
}

/** Kayıtlı uzak sunucu (parola/parola cümlesi hiçbir yerde saklanmaz). */
export interface SshHost {
  id: string;
  name: string;
  host: string;
  port: number;
  user: string;
  auth: 'agent' | 'key' | 'password';
  keyName: string;
  root: string;
  /** Son açılan uzak klasör ve zamanı (0 = hiç açılmadı); yalnız bu bilgisayarda tutulur. */
  lastRoot?: string;
  lastUsed?: number;
  connected: boolean;
}
export type SshHostInput = Partial<Pick<SshHost, 'id' | 'port' | 'root'>> & Pick<SshHost, 'name' | 'host' | 'user' | 'auth'> & { keyPath?: string };
export type SshEvent =
  | { type: 'hostkey'; reqId: string; host: string; port: number; fingerprint: string }
  | { type: 'hostkey-changed'; host: string; port: number; fingerprint: string; expected: string }
  | { type: 'disconnected'; id: string; reason: string; /** Kopmadan önce açık uzak terminal oturumu sayısı */ shells?: number }
  | ({ type: 'transfer' } & SshTransfer);
/** SFTP aktarım kaydı: yalnız ad, bayt sayıları, durum ve hata KODU (yerel yol renderer'a gitmez). */
export interface SshTransfer { id: string; dir: 'up' | 'down'; name: string; done: number; total: number; state: 'running' | 'done' | 'error' | 'cancelled' | 'interrupted'; error?: string; /** Kopan aktarım kaldığı yerden sürdürülebilir */ resumable?: boolean; /** Klasör aktarımı: biten/toplam dosya ve atlanan (bağ, özel, gizli, geçersiz ad) sayısı */ folder?: boolean; files?: number; filesTotal?: number; skipped?: number }

export interface ReadFileFailure {
  success: false;
  error: 'file-too-large' | 'binary-file' | string;
  size?: number;
}

export interface GithubPull { number: number; title: string; author: string; draft: boolean; head: string; base: string; sha: string; updated: string; url: string }
export interface GithubPrDetail { number: number; title: string; body: string; mergeable: string; additions: number; deletions: number; changedFiles: number; checks: { state: 'success' | 'failure' | 'pending' | 'none'; items: { name: string; status: string; conclusion: string }[] }; comments: { author: string; at: string; text: string }[]; files?: { name: string; status: string; additions: number; deletions: number }[] }

export interface FileItem {
  id: string;
  name: string;
  path?: string;
  type: 'file' | 'folder';
  content?: string;
  language?: string;
  children?: FileItem[];
  isOpen?: boolean;
  isModified?: boolean;
  /** Dosya diskten silindi/taşındı (açık sekme korunur; kaydedilirse yeniden oluşturulur). */
  missing?: boolean;
  /** Kaydedilmemiş düzenleme varken dosya diskte de değişti. */
  externalChange?: boolean;
  diff?: DiffInfo;
  /** Git izlemiyor / gizli (node_modules, .git, .venv, .gitignore eşleşmesi): ağaçta soluk gösterilir. */
  ignored?: boolean;
  /** Klasörün içi henüz okunmadı (gizli, derin ya da büyük): açılınca yüklenir. */
  lazy?: boolean;
  /** ≥5 MB metin dosyası: içerik yüklenmez, salt okunur parça parça görünümle açılır (yazma/kaydetme kapalı). */
  largeView?: boolean;
}

export interface ConsoleLog {
  id: string;
  type: 'log' | 'info' | 'warn' | 'error';
  text: string;
  time: string;
}

export interface GitChange {
  code: string;
  file: string;
}

export interface GitFile {
  path: string;
  orig?: string;
  index: string; // sahnelenmiş durum harfi ('' = yok)
  worktree: string; // çalışma ağacı durum harfi ('' = yok, 'U' = izlenmiyor)
  untracked: boolean;
  conflict: boolean;
}

/** Commit yazarının GitHub profili (yalnız bağlı hesapla ve GitHub remote'uyla) */
export interface GithubCommitAuthor {
  login: string | null;
  avatarUrl: string | null;
  profileUrl: string | null;
  name: string | null;
}

export interface GitCommitInfo {
  hash: string;
  author: string;
  when: string;
  subject: string;
  refs?: string[];
  /** Üst commit'ler (kısa karma); graf düzeni için */
  parents?: string[];
  /** Commit zamanı (ms, UTC) */
  ts?: number;
  files?: number;
  added?: number;
  deleted?: number;
}

export interface GitCommitFile {
  status: string;
  path: string;
  orig?: string;
  /** Eklenen/silinen satır (ikili dosyada yok) */
  added?: number;
  deleted?: number;
  binary?: boolean;
}

export interface GitRefs {
  success: boolean;
  local: { name: string; hash: string; current: boolean; upstream?: string; subject?: string }[];
  remote: { name: string; hash: string; subject?: string }[];
  tags: { name: string; hash: string; subject?: string }[];
}

export interface GitDiffResult {
  success: boolean;
  stderr?: string;
  original?: string;
  modified?: string;
  binary?: boolean;
  tooLarge?: boolean;
}

/** Bir dosyanın sahnelenebilir değişiklik bloğu (`git diff -U0`). Satır numaraları 1 tabanlı; 0 satırlık aralıkta numara "bu satırdan sonra" demektir. */
export interface GitHunk {
  oldStart: number;
  oldLines: number;
  newStart: number;
  newLines: number;
  added: number;
  removed: number;
  preview: string;
  /** Yalnız `lines: true` istenince ve blok küçükse: görüntülenecek satırlar (yama yine ana süreçte üretilir). */
  removedLines?: string[];
  addedLines?: string[];
}

export interface GitHunksResult {
  success: boolean;
  supported?: boolean;
  /** Desteklenmiyorsa neden: newOrDeleted, noEol, encoding, binary, renamed, tooLarge, tooMany, invalid, git. */
  reason?: string;
  hunks?: GitHunk[];
  /** Dosya türü: yeni/silinen/izlenmeyen dosyada yalnız satır seçimi vardır (blok sahnelemesi yok). */
  kind?: 'modify' | 'new' | 'deleted';
  /** Listelendiği andaki damga; uygulama isteğiyle geri gönderilir, uyuşmazsa 'stale' döner. */
  stamp?: string;
  stderr?: string;
}

export interface GitHunksRequest {
  path: string;
  staged?: boolean;
  /** Satır bazlı seçim için bloklardaki satırları da getir. */
  lines?: boolean;
}

/** Satır seçimi: h = blok numarası, r = kaldırılan, a = eklenen satır numaraları. */
export interface GitLineSelection { h: number; r?: number[]; a?: number[] }

export interface GitApplyLinesRequest {
  path: string;
  mode: 'stage' | 'unstage' | 'discard';
  stamp: string;
  selection: GitLineSelection[];
}

export interface GitHunkLinesRequest { path: string; staged: boolean; stamp: string; h: number; offset: number; limit: number }

export type GitConflictKind = 'text' | 'binary' | 'deleted-by-us' | 'deleted-by-them' | 'special' | 'secret';
export type GitConflictChoice = 'ours' | 'theirs' | 'both' | 'base';
export interface GitConflictFile { path: string; kind: GitConflictKind; stages: { base: boolean; ours: boolean; theirs: boolean }; blocks: number }
export interface GitConflictList extends GitResult {
  /** Sürmekte olan işlem: merge, cherry-pick, revert, rebase; başka (ör. stash apply) → other; çakışma yoksa null. */
  operation?: 'merge' | 'cherry-pick' | 'revert' | 'rebase' | 'other' | null;
  files?: GitConflictFile[];
  /** Bu oturumda çözülüp yedeği tutulan (geri alınabilir) dosyalar. */
  resolved?: string[];
}
export interface GitConflictBlock { line: number; labelOurs: string; labelTheirs: string; ours: string[]; theirs: string[]; base: string[] | null; before: string[]; after: string[]; truncated: boolean }
export interface GitConflictRead extends GitResult {
  path?: string;
  kind?: GitConflictKind;
  stages?: { base: boolean; ours: boolean; theirs: boolean };
  stamp?: string;
  three?: { base: string | null; ours: string | null; theirs: string | null };
  hasMarkers?: boolean;
  malformed?: boolean;
  tooMany?: boolean;
  conflicts?: GitConflictBlock[];
}
export interface GitConflictResolveRequest {
  path: string;
  action: 'ours' | 'theirs' | 'both' | 'blocks';
  /** blocks: blok başına seçim (null = çözülmemiş, işaretler kalır). */
  choices?: Array<GitConflictChoice | null>;
  stamp?: string;
  stage?: boolean;
}

export interface GitApplyHunksRequest extends GitHunksRequest {
  indices: number[];
  stamp: string;
}

export interface GitDiffRequest {
  path: string;
  orig?: string;
  staged?: boolean;
  ref?: string;
  /** Dal karşılaştırma: ref ile birlikte verilirse sol taraf base ile ref'in ortak atasındaki sürümdür. */
  base?: string;
  /** ref ile birlikte: sol taraf o sürümdeki dosya, sağ taraf çalışma ağacındaki güncel dosya (HEAD karşılaştırma, dosya geçmişi). */
  worktree?: boolean;
  /** ref ile birlikte: iki rastgele sürüm; sol taraf ref, sağ taraf ref2 (dosya geçmişinde iki satır seçimi). */
  ref2?: string;
}

/** Geçmiş süzgeci: dal/etiket (`ref`) ve arama (`query`: mesaj, yazar ya da karma). */
export interface GitLogFilter { ref?: string; query?: string }

/** Bisect durumu (yalnız yerel). `first`: bulunan ilk kötü commit. */
export interface GitBisectState {
  success: boolean;
  stderr?: string;
  active?: boolean;
  good?: number;
  bad?: number;
  skips?: number;
  first?: { hash: string; subject: string } | null;
  current?: { hash: string; subject: string };
  left?: number | null;
  steps?: number | null;
}

export interface GitCompareResult {
  success: boolean;
  stderr?: string;
  ahead?: number;
  behind?: number;
  commits?: Array<{ hash: string; author: string; when: string; subject: string }>;
  commitsTruncated?: boolean;
  files?: Array<{ status: string; path: string; orig?: string }>;
  filesTruncated?: boolean;
}

/** Git çalışma ağacı (worktree) satırı; ilk kayıt ana ağaçtır. */
export interface GitWorktree { path: string; head: string; branch: string; detached: boolean; bare: boolean; locked: boolean; prunable: boolean; isMain: boolean }
export interface GitStash {
  index: number;
  message: string;
  when: string;
}

export interface GitResult {
  success: boolean;
  stdout?: string;
  stderr?: string;
  step?: string;
  /** commitAll: sahnelenmeyen gizli dosyalar (ad) ve commit'e giren dosya sayısı. */
  skipped?: string[];
  committed?: number;
  pulled?: number;
  pushed?: number;
}

export interface GitStatus {
  isRepo: boolean;
  branch?: string;
  ahead?: number;
  behind?: number;
  hasUpstream?: boolean;
  locked?: boolean;
  detached?: boolean;
  files?: GitFile[];
  hasRemote?: boolean;
  merging?: boolean;
  /** Çalışma klasörünün depo köküne göre yolu ("paket/ui/"); kök ise boş. Dosya yolları depo köküne görelidir. */
  prefix?: string;
  changes: GitChange[];
}

export interface GithubProfile {
  login: string;
  name: string;
  avatarUrl: string;
  bio?: string;
  /** Yalnız GitHub'da herkese açık e-posta (ek yetki istenmez); yoksa boş. */
  email?: string;
  blog?: string;
  location?: string;
  company?: string;
  publicRepos?: number;
  followers?: number;
  following?: number;
  createdAt?: string;
}

/** Kullanıcının erişebildiği GitHub deposu (yalnız gösterim alanları; token yok). */
export interface SshTunnel { id: string; hostId: string; hostName: string; localPort: number; remoteHost: string; remotePort: number }

export interface GithubRepo {
  fullName: string; name: string; owner: string; private: boolean; fork: boolean; archived: boolean;
  description: string; language: string; stars: number; pushedAt: string; defaultBranch: string;
}

/** Klonlamadan gözatılan depo: klasör yapısı (boyutlarla) ve son commit'ler. */
export interface GithubRepoBrowse {
  ok: true; fullName: string; branch: string; private: boolean; truncated: boolean; url: string;
  tree: { path: string; dir: boolean; size: number }[];
  commits: { sha: string; message: string; author: string; date: string }[];
}

export interface GithubAuthStatus {
  connected: boolean;
  profile: GithubProfile | null;
  hasClientId: boolean;
  canStoreToken: boolean;
}

export type GithubAuthEvent =
  | { state: 'connected'; profile: GithubProfile; stored?: boolean }
  | { state: 'disconnected' }
  | { state: 'error'; error: string };

export interface GithubRepoInfo {
  available: boolean;
  error?: string;
  fullName?: string;
  defaultBranch?: string;
  url?: string;
  stars?: number;
  openIssues?: number;
  runs?: { id: number; name: string; status: string; conclusion: string | null; url: string; branch: string }[];
  pulls?: { number: number; title: string; url: string; author?: string }[];
}

export interface UpdateState {
  status: 'idle' | 'checking' | 'available' | 'none' | 'downloading' | 'ready' | 'installing' | 'error' | 'unsupported';
  current: string;
  latest: string;
  notes: string;
  percent: number;
  transferred: number;
  total: number;
  speed: number;
  error: '' | 'network' | 'no-release' | 'checksum' | 'failed';
  checkedAt: number;
  supported: boolean;
  /** 'stable' = kurulu uygulama (gerçek güncelleme); 'dev' = kaynaktan çalışan sürüm (yalnız yayınla karşılaştırır). */
  channel: 'stable' | 'dev';
  releaseUrl: string;
  /** Bulunan sürüm kurulu sürümden ESKİ (sürüm seçiciyle geri dönüş). */
  downgrade: boolean;
  /** İndirmeyi kullanıcı başlattı: arayüz tam pencere güncelleme ekranı gösterir (arka plan indirmesinde false). */
  foreground: boolean;
}

/** Sürüm seçicide listelenen yayın (yalnız numara, tarih, adres; notlar ayrı alınır). */
export interface SelectableVersion {
  version: string;
  prerelease: boolean;
  date: string;
  url: string;
  current: boolean;
}

export interface ReleaseInfo {
  version: string;
  name: string;
  date: string;
  notes: string;
  url: string;
}

export type SecretKey = 'collabToken' | 'collabInvite';

/** Bul-değiştir isteği: 'preview' diske dokunmaz; 'apply' yalnız `selection` satırlarını değiştirir. */
export interface ReplaceOpts {
  mode: 'preview' | 'apply';
  query: string;
  replacement: string;
  regex?: boolean;
  caseSensitive?: boolean;
  wholeWord?: boolean;
  /** Dosya kapsamı (virgülle ayrılmış glob listesi); yalnız önizlemede kullanılır. */
  include?: string;
  exclude?: string;
  id?: string;
  selection?: { path: string; lines: number[] }[];
}
export interface ReplaceHit { path: string; rel: string; line: number; before: string; after: string }
export interface ReplaceResult {
  results?: ReplaceHit[];
  truncated?: boolean;
  cancelled?: boolean;
  error?: string;
  success?: boolean;
  files?: number;
  lines?: number;
  skipped?: number;
  failed?: string[];
}

export interface SmartHit extends SearchHit {
  /** Satırda bulunan terimlerin indeksleri (terms dizisine göre). */
  t: number[];
}
export interface SmartName {
  path: string;
  rel: string;
  t: number[];
}
export interface SmartSearchResult {
  results: SmartHit[];
  names: SmartName[];
  terms: string[];
  truncated: boolean;
  error?: string;
  cancelled?: boolean;
  timedOut?: boolean;
}

export interface SearchHit {
  path: string;
  rel: string;
  line: number;
  text: string;
}

export type AiProvider = 'ollama';


export interface LspDiagnostic {
  message: string;
  severity?: number;
  range: { start: { line: number; character: number }; end: { line: number; character: number } };
  source?: string;
  code?: string | number | { value: string };
}
export type LspEvent =
  | { type: 'diagnostics'; name: string; path: string; diagnostics: LspDiagnostic[] }
  | { type: 'state'; name: string; state: 'starting' | 'ready' | 'error' | 'stopped'; detail?: string };

export interface DebugVar { name: string; value: string; type: string; ref: string | null }
export interface DebugFrame { id: string; name: string; file: string | null; url: string; line: number; column: number }
export type DebugEvent =
  | { type: 'started'; file: string }
  | { type: 'paused'; reason: string; frames: DebugFrame[]; hit: number }
  | { type: 'resumed' }
  | { type: 'bpVerified'; file: string; line: number }
  | { type: 'output'; stream: 'stdout' | 'stderr'; text: string }
  | { type: 'exited'; code: number }
  | { type: 'error'; message: string };

export interface AgentHistory { enabled: boolean; retentionDays: number; entries: Array<Pick<AgentRunInfo, 'runId' | 'label' | 'status' | 'step' | 'startedAt' | 'endedAt' | 'files' | 'error' | 'steps'>> }
/** Geçmişe yazılan adım: yalnız güvenli araç adı, çalıştırma başından kayma (ms), süre (ms), başarı. Girdi/çıktı/yol yoktur. */
export interface AgentStep { name: string; at: number; ms: number; ok: boolean }
export interface AgentRunInfo {
  runId: string; label: string; status: 'running' | 'queued' | 'approval' | 'done' | 'error' | 'cancelled';
  step: number; startedAt: number; endedAt: number; files: string[]; conflicts: string[]; error: string; commands?: number;
  /** Yalnız geçmişte (ayar açıksa) dolu gelir; canlı panoda yoktur. */
  steps?: AgentStep[];
}

export interface AiRunRequest {
  runId: string;
  /** Çoklu ajan panosu için kısa etiket (sohbet başlığı, ≤60 karakter); istem metni değildir. */
  label?: string;
  /** Ajan görevini ayrı git çalışma ağacında çalıştır (G26). */
  worktree?: boolean;
  /** Alt görev devri (G27): 0/yok = kapalı, 1–4 = eşzamanlı alt ajan sınırı. */
  delegateMax?: number;
  /** Ağ yok kipi (G14): komut ortamında kısmi ağ kısıtı; tam yalıtım değildir. */
  noNet?: boolean;
  noNetStrict?: boolean;
  provider: AiProvider;
  model: string;
  maxTokens?: number;
  mode: 'ask' | 'agent';
  lang: string;
  autoApproveEdits?: boolean;
  /** Otonom mod: güvenli derleme/test/lint komutları onaysız çalışır (motorda sıkı izin listesi). */
  autoSafeCommands?: boolean;
  autonomy?: 'ask' | 'edits' | 'auto';
  /** Kısıtlama profili: tam / salt okunur (danış) / yalnız bir klasör / yalnız testler. */
  profile?: { mode: 'full' | 'readonly' | 'folder' | 'tests'; dir?: string };
  /** Tek adım kipi: her araç turundan sonra onay sorulur. */
  stepMode?: boolean;
  /** Bitirmeden önce projenin kendi doğrulama komutlarını (typecheck/lint/test) çalıştır; başarısızsa düzelt. */
  verify?: boolean;
  /** Aynı hata bu kadar tekrarlanınca ajan durur (2–10, varsayılan 3). */
  maxRepeat?: number;
  /** Ajanın bir görevde yapabileceği en çok araç turu (5–40). */
  maxSteps?: number;
  allowCommands?: boolean;
  useProject?: boolean;
  /** Düşünme seviyesi (hızlı / dengeli / derin): sıcaklık ve çalışma biçimini ayarlar. */
  thinking?: 'fast' | 'balanced' | 'deep';
  /** Moda özel kullanıcı yönergesi (en çok ~1500 karakter, sistem istemine eklenir). */
  instructions?: string;
  /** Kişiselleştirme: yanıt tarzı, ton, deneyim seviyesi, kısa profil (yalnız yerel modele gider). */
  persona?: { style: string; tone: string; level: string; profile: string; langNote?: string };
  messages: { role: 'user' | 'assistant'; text: string; images?: { mediaType: string; data: string }[] }[];
}

/** Büyük JSON akışlı dizini (ana süreç, electron/workspace/json-index.cjs). start/end: dosyadaki bayt aralığı; sig: dosya imzası (değişirse 'changed'). */
export type JsonKind = 'object' | 'array' | 'string' | 'number' | 'boolean' | 'null';
export interface JsonIndexChild { i: number; key?: string; kind: JsonKind; start: number; end: number; /** Kapsayıcıda doğrudan çocuk sayısı. */ count: number; /** Skaler değerin kısa metni (dize kırpılmış olabilir). */ preview?: string; more?: boolean }
export interface JsonNodeReq { start: number; end: number; sig: string; skip?: number; limit?: number }
export type JsonOpenResult = { ok: true; size: number; sig: string; root: { kind: JsonKind; start: number; end: number; count: number }; children: JsonIndexChild[]; total: number | null; hasMore: boolean } | { ok: false; error: string; reason?: string; size?: number };
export type JsonChildrenResult = { ok: true; children: JsonIndexChild[]; hasMore: boolean; total: number | null } | { ok: false; error: string; reason?: string };
export type TestRunEvent = { runId: string } & (
  | { type: 'start'; label: string; command: string; at: number }
  | { type: 'out'; text: string }
  | { type: 'truncated' }
  | { type: 'exit'; code: number; signal: string | null; ms: number; cancelled: boolean; error?: string }
);

export type AiEvent = { runId: string } & (
  | { type: 'text'; text: string }
  | { type: 'tool'; id: string; name: string; input: Record<string, unknown> }
  | { type: 'tool_result'; id: string; ok: boolean; text: string }
  | { type: 'approval'; id: string; tool: string; summary: string; preview: string; risk?: string; riskReasons?: string[]; server?: string; mcpTool?: string; destructive?: boolean; /** Dış içerikte talimat kalıbı bulundu (G15): oturum izni/otomatik onay geçmez. */ tainted?: boolean; /** Satır satır kabul için değişen satırlar (ana süreç; sanitizeOps ile doğrulanır). */ ops?: unknown; total?: number }
  | { type: 'done'; usage?: { in: number; out: number }; changed?: string[]; cancelled?: boolean }
  | { type: 'error'; error: string }
);

export interface ElectronBridge {
  isElectron: boolean;
  versions: { electron: string; chrome: string; node: string };
  ui: { setZoom: (factor: number) => void; setTheme: (mode: 'dark' | 'light') => Promise<{ success: boolean }> };
  secrets: {
    get: (key: SecretKey) => Promise<{ value: string } | { error: string }>;
    has: (key: SecretKey) => Promise<{ has: boolean } | { error: string }>;
    set: (key: SecretKey, value: string) => Promise<{ success: boolean; error?: string }>;
  };
  search: {
    files: () => Promise<{ root: string; files: string[] }>;
    text: (opts: { query: string; regex?: boolean; caseSensitive?: boolean; wholeWord?: boolean; include?: string; exclude?: string; id?: string }) => Promise<{ results: SearchHit[]; truncated: boolean; error?: string; partial?: boolean; cancelled?: boolean }>;
    /** Çok terimli akıllı arama (en çok 8 düz terim): isabetler hangi terimleri içerdiğini (t) taşır; names = yol/dosya adı eşleşmeleri. */
    smart: (opts: { terms: string[]; caseSensitive?: boolean; include?: string; exclude?: string; id?: string }) => Promise<SmartSearchResult>;
    cancel: (id: string) => Promise<{ success: boolean }>;
    replace: (opts: ReplaceOpts) => Promise<ReplaceResult>;
    structural?: (opts: { mode: 'preview' | 'apply'; pattern: string; replacement?: string; include?: string; exclude?: string; confirmed?: boolean; selection?: { path: string; lines: number[] }[] }) => Promise<{ results: { path: string; rel: string; line: number; text: string; after?: string }[]; total: number; truncated: boolean; error?: string; success?: boolean; files?: number; matches?: number; failed?: string[] }>;
    recipes?: () => Promise<{ recipes: { id: string; source: 'builtin' | 'file'; kind: 'search' | 'prompt' | 'structural'; name?: string; description?: string; structural?: { pattern: string; replacement: string }; search?: { query: string; replacement: string; regex: boolean; caseSensitive: boolean; wholeWord: boolean; include: string; exclude: string }; prompt?: string }[]; errors: number }>;
  };
  analytics: {
    status: () => Promise<{ configured: boolean; enabled: boolean; asked: boolean }>;
    setConsent: (on: boolean) => Promise<{ configured: boolean; enabled: boolean; asked: boolean }>;
    markAsked: () => Promise<{ configured: boolean; enabled: boolean; asked: boolean }>;
    payload: () => Promise<{ v: number; app: string; os: string; lang: string; counts: Record<string, number> } | null>;
    setLang: (lang: string) => void;
    track: (name: string) => void;
  };
  update: {
    state: () => Promise<UpdateState>;
    check: (opts?: { autoDownload?: boolean; beta?: boolean }) => Promise<UpdateState>;
    download: (opts?: { lang?: string }) => Promise<UpdateState>;
    install: (opts?: { lang?: string }) => Promise<{ success: boolean }>;
    releases: () => Promise<{ success: boolean; error?: string; releases: ReleaseInfo[] }>;
    versions: (opts?: { beta?: boolean }) => Promise<{ success: boolean; supported: boolean; error?: string; current: string; versions: SelectableVersion[] }>;
    switchTo: (opts: { version: string }) => Promise<UpdateState>;
    runtimeLatest: () => Promise<{ success: boolean; supported: boolean; error?: string; electron?: string; chrome?: string; node?: string }>;
    onState: (callback: (s: UpdateState) => void) => () => void;
  };
  openLink: (url: string) => Promise<{ success: boolean }>;
  revealInFolder: (target: string) => Promise<{ success: boolean }>;
  formatExternal: (tool: string, ext: string, text: string) => Promise<{ ok: true; text: string } | { ok: false; error: string }>;
  securityInfo: () => Promise<import('./services/securityReport').SecurityInfo | null>;
  isOnBattery: () => Promise<boolean>;
  onBatteryChange: (callback: (onBattery: boolean) => void) => () => void;
  netActivity: () => Promise<{ total: number; since: number; capped: boolean; hosts: { host: string; count: number; last: number }[] } | null>;
  netActivityClear: () => Promise<boolean>;
  envCheck: () => Promise<{ items: { key: string; version: string | null }[]; platform: string; arch: string } | null>;
  collabCreateInvite: (input: { server: string; room: string; role: 'r' | 'rw' | 'owner'; ttlSec: number }) => Promise<{ success: true; invite: string; expires: number } | { success: false; error: 'invalid-input' | 'no-token' | 'disabled' | 'unauthorized' | 'failed' }>;
  diskUsage: () => Promise<{ items: { key: string; bytes: number; files: number; truncated: boolean }[]; totalBytes: number } | null>;
  memoryUsage: () => Promise<{ items: { type: string; count: number; mb: number }[]; totalMb: number; high: boolean } | null>;
  crashlog?: {
    report: (kind: 'renderer-error' | 'renderer-rejection' | 'render-boundary', info: { name?: string; message?: string; stack?: string } | string) => void;
    count: () => Promise<number>;
    text: () => Promise<string>;
    clear: () => Promise<boolean>;
  };
  ext: {
    search: (opts: { query: string; category?: 'Themes' | ''; offset?: number }) => Promise<{ success: boolean; total: number; items: import('./services/extensionsService').StoreItem[]; error?: string }>;
    list: () => Promise<import('./services/extensionsService').InstalledExt[]>;
    details: (namespace: string, name: string) => Promise<{ success: boolean; error?: string; details?: import('./services/extensionsService').ExtDetails }>;
    install: (namespace: string, name: string) => Promise<{ success: boolean; error?: string; partial?: boolean }>;
    uninstall: (id: string) => Promise<{ success: boolean }>;
    checkUpdates: () => Promise<{ id: string; latest: string }[]>;
  };
  ai: {
    run: (req: AiRunRequest) => Promise<{ success: boolean; error?: string }>;
    cancel: (runId: string) => Promise<{ success: boolean }>;
    /** allow: true/false ya da satır satır kabul için seçilen değişiklik sıra numaraları. */
    approve: (runId: string, id: string, allow: boolean | number[], reason?: string) => Promise<{ success: boolean }>;
    /** Ajan eylem günlüğü (yalnız bellekte; maskeli) ve Markdown dışa aktarımı. */
    actionLog: (runId: string) => Promise<{ entries: { n: number; at: number; tool: string; target: string; risk?: string; ok: boolean; ms: number }[]; markdown: string }>;
    whisperModels: () => Promise<{ default: string; models: { id: string; size: number }[] }>;
    transcribe: (req: { audio: ArrayBuffer; mime: string; lang?: string; model?: string }) => Promise<{ success: boolean; text?: string; error?: string }>;
    commands: () => Promise<{ name: string; template: string }[]>;
    /** Şablonu <kök>/.nova/commands/<ad>.md olarak yazar (ana süreç doğrular; var olan dosya yalnız overwrite ile ezilir). */
    commandWrite: (req: { name: string; text: string; overwrite?: boolean }) => Promise<{ success: true; rel: string; overwritten: boolean } | { success: false; error: 'no-workspace' | 'untrusted' | 'bad-name' | 'bad-text' | 'bad-dir' | 'bad-target' | 'exists' | 'write-failed' }>;
    /** Klasördeki komutlar (.nova/commands): yalnız düz dosyalar; `editable` false ise yalnız silinebilir. */
    commandList: () => Promise<{ success: boolean; trusted: boolean; items: { name: string; text: string; editable: boolean; bytes: number }[] }>;
    commandDelete: (req: { name: string }) => Promise<{ success: true; rel: string } | { success: false; error: 'no-workspace' | 'untrusted' | 'bad-name' | 'bad-dir' | 'bad-target' | 'not-found' | 'write-failed' }>;
    /** Çalışma alanı ayarı (.nova/settings.json): yalnız güvenilen klasör; içerik "yalnız fark" biçimidir (src/services/workspaceSettings.ts süzer). */
    wsSettingsWrite: (req: { text: string; overwrite?: boolean }) => Promise<{ success: true; rel: string; overwritten: boolean } | { success: false; error: 'no-workspace' | 'untrusted' | 'bad-text' | 'bad-dir' | 'bad-target' | 'exists' | 'write-failed' }>;
    wsSettingsRead: () => Promise<{ success: true; exists: false } | { success: true; exists: true; text: string } | { success: false; error: 'no-workspace' | 'untrusted' | 'bad-dir' | 'bad-target' | 'bad-text' | 'read-failed' }>;
    /** Ollama model yöneticisi (yalnız yerel uç nokta). Çekme/silme `confirmed: true` ister (arayüz onayı). */
    appendLesson?: (req: { text: string; confirmed: boolean }) => Promise<{ success: boolean; file?: string; error?: 'invalid' | 'empty' | 'too-big' | 'failed' | 'not-confirmed' | 'no-root' }>;
    evalList?: () => Promise<{ success: boolean; error?: string; evals: { name: string; prompt: string; checks: { type: string; command: string }[] }[]; errors: string[] }>;
    evalCheck?: (req: { name: string; confirmedCommands: boolean }) => Promise<{ success: boolean; error?: string; results?: { label: string; status: 'pass' | 'fail' | 'skipped'; detail: string }[] }>;
    ctrStatus?: () => Promise<{ running: boolean; docker: boolean; image?: string; network?: boolean; root?: string }>;
    ctrStart?: (req: { image: string; local?: boolean; network?: boolean; confirmed?: boolean }) => Promise<{ ok: boolean; error?: string; cmd?: string; name?: string }>;
    ctrStop?: () => Promise<{ ok: boolean }>;
    wtList?: () => Promise<{ id: string; label: string; branch: string; state: 'running' | 'ready' | 'empty' | 'merged' | 'undone' | 'error' | 'gone'; files: number; createdAt: number; repo: string }[]>;
    wtPreview?: (id: string) => Promise<{ ok: boolean; error?: string; stat?: string; diff?: string; truncated?: boolean }>;
    wtAct?: (req: { id: string; action: 'merge' | 'undo' | 'discard'; confirmed: boolean }) => Promise<{ ok: boolean; error?: string }>;
    semStatus?: () => Promise<{ ready: boolean; files: number; chunks: number; model: string; at: number; truncated: boolean; building: boolean; done: number; total: number; error: string }>;
    semBuild?: (req: { confirmed: boolean }) => Promise<{ success: boolean; error?: 'not-confirmed' | 'no-root' | 'busy' }>;
    semCancel?: () => Promise<{ success: boolean }>;
    semClear?: () => Promise<{ ready: boolean; files: number; chunks: number }>;
    semSearch?: (query: string, opts?: { refresh?: boolean }) => Promise<{ success: boolean; error?: string; hits: { file: string; startLine: number; endLine: number; score: number; text: string }[] }>;
    cpList?: (runId: string) => Promise<{ turn: number; files: string[] }[]>;
    cpPlan?: (runId: string, turn: number) => Promise<{ rel: string; action: 'restore' | 'delete'; skipped: boolean; userChanged: boolean; same: boolean; before: string | null; current: string | null }[]>;
    cpApply?: (req: { runId: string; turn: number; files: string[]; confirmed: boolean }) => Promise<{ success: boolean; error?: 'not-confirmed' | 'invalid'; restored?: string[]; failed?: { rel: string; reason: string }[] }>;
    extToolsSet?: (list: { ext: string; tool: string; description: string }[]) => Promise<{ count: number }>;
    extToolResult?: (id: number, ok: boolean, text: string) => Promise<boolean>;
    onExtToolCall?: (cb: (req: { id: number; ext: string; tool: string; input: string }) => void) => () => void;
    ideMcpStatus?: () => Promise<{ enabled: boolean; url: string; token: string }>;
    ideMcpSet?: (req: { enabled: boolean; confirmed?: boolean }) => Promise<{ success: boolean; error?: 'invalid' | 'not-confirmed' | 'failed'; enabled?: boolean; url?: string; token?: string }>;
    auditRun?: (req: { confirmed: boolean }) => Promise<{ success: boolean; error?: 'not-confirmed' | 'no-root' | 'no-lock' | 'timeout' | 'failed'; json?: string }>;
    libraryStatus?: () => Promise<{ folder: string; files: number; chunks: number; truncated: boolean }>;
    libraryChoose?: () => Promise<{ folder: string; files: number; chunks: number; truncated: boolean }>;
    libraryClear?: () => Promise<{ folder: string; files: number; chunks: number; truncated: boolean }>;
    librarySearch?: (query: string) => Promise<{ success: boolean; error?: string; hits: { file: string; text: string }[] }>;
    systemMemory?: () => Promise<{ totalGB: number; freeGB: number }>;
    ollamaList: () => Promise<{ success: boolean; error?: string; models: { name: string; size: number; modified: string; params: string }[] }>;
    ollamaPull: (req: { name: string; confirmed: boolean }) => Promise<{ success: boolean; error?: string; message?: string }>;
    ollamaPullCancel: () => Promise<{ success: boolean }>;
    ollamaDelete: (req: { name: string; confirmed: boolean }) => Promise<{ success: boolean; error?: string }>;
    onOllamaPull?: (callback: (ev: { name: string; status?: string; percent?: number | null; total?: number; completed?: number; done?: boolean }) => void) => () => void;
    complete: (req: { id: string; prefix: string; suffix: string; fileName?: string; languageId?: string; singleLine?: boolean; stopAtBlank?: boolean; lineMode?: boolean; model?: string; maxTokens?: number; temperature?: number; prefixChars?: number; suffixChars?: number; count?: number }) => Promise<{ success: boolean; text?: string; alternatives?: string[]; truncated?: boolean; error?: string; skipped?: string }>;
    completeCancel: (id: string) => Promise<{ success: boolean }>;
    completeWarm?: (model?: string) => Promise<{ success: boolean; error?: string }>;
    ollamaModels: (baseUrl?: string) => Promise<{ running: boolean; models: string[] }>;
    /** Sahnelenmiş değişikliklerden commit mesajı taslağı (yalnız yerel Ollama). Hatalar: nothing-staged, ollama-down, no-model, timeout, aborted, empty, github-required... */
    commitMessage: (repoPath: string, opts?: { model?: string }) => Promise<{ success: boolean; message?: string; error?: string; model?: string; truncated?: boolean }>;
    commitMessageCancel: () => Promise<{ success: boolean }>;
    /** Dal farkından PR başlığı + açıklaması taslağı (yerel Ollama; yayınlanmaz). */
    prDraft?: (repoPath: string) => Promise<{ success: boolean; title?: string; body?: string; error?: string; model?: string; base?: string; truncated?: boolean }>;
    prDraftCancel?: () => Promise<{ success: boolean }>;
    /** AI arama: doğal dil sorgusunu arama terimlerine genişletir (yalnız yerel Ollama, yalnız sorgu metni gider). Hatalar: invalid, not-local, ollama-down, no-model, timeout, aborted, empty. */
    searchExpand: (query: string) => Promise<{ success: boolean; terms?: string[]; model?: string; error?: string }>;
    searchExpandCancel: () => Promise<{ success: boolean }>;
    /** Terminalde "# istek" → komut önerisi (yalnız yerel Ollama; çalıştırılmaz). */
    shellSuggest: (request: string, shell: string) => Promise<{ success: boolean; command?: string; risk?: { level: string; reasons: string[] }; model?: string; error?: string }>;
    /** Yerel modelle akıllı başlık ve takip önerileri (ek istek, yalnız loopback). */
    insight?: (req: { user: string; answer: string; lang: string; model?: string }) => Promise<{ success: boolean; title?: string; followups?: string[]; error?: string }>;
    /** Hata ayıklama/test çıktısını yerel modelle açıklar (yalnız loopback, düz metin döner). */
    explain?: (req: { kind: 'debug' | 'test' | 'code-explain' | 'code-simplify' | 'code-perf' | 'code-security' | 'code-review' | 'conflict' | 'commit-split' | 'compare' | 'lesson' | 'dep-audit' | 'next-edit' | 'code-edit' | 'crash-log' | 'chat-summary' | 'line-why'; context: string; lang: string; model?: string }) => Promise<{ success: boolean; text?: string; model?: string; error?: 'empty' | 'aborted' | 'no-model' | 'failed' }>;
    explainCancel?: () => Promise<{ success: boolean }>;
    onEvent: (callback: (ev: AiEvent) => void) => () => void;
    /** Çoklu ajan panosu: etkin/biten ajan çalıştırmaları ve dosya çakışmaları (yalnız bellekte). */
    runs?: () => Promise<AgentRunInfo[]>;
    runsClear?: () => Promise<{ success: boolean }>;
    /** Sağlayıcıya her istekte giden proje yönerge dosyası (içerik dönmez): ad, karakter sayısı, kesildi mi. */
    modelContext?: (model: string) => Promise<{ success: true; context: number | null } | { success: false; error: string }>;
    projectInstructions?: () => Promise<{ file: string; chars: number; truncated: boolean; max: number; user?: { chars: number; truncated: boolean; max: number } | null; folders?: number } | null>;
    /** Ajan geçmişi (isteğe bağlı, varsayılan kapalı, yalnız yerel, 30 gün). */
    history?: () => Promise<AgentHistory>;
    historyEnable?: (on: boolean) => Promise<{ success: boolean }>;
    historyClear?: () => Promise<{ success: boolean }>;
    onRuns?: (callback: (runs: AgentRunInfo[]) => void) => () => void;
  };
  mcpHost?: {
    status: () => Promise<McpHostStatus>;
    enable: (on: boolean) => Promise<McpHostStatus>;
    rotate: () => Promise<McpHostStatus>;
    writes: (on: boolean) => Promise<McpHostStatus>;
  };
  mcp?: {
    list: () => Promise<{ servers: McpServerInfo[]; errors: { source: string; name: string; error: string; file?: string }[] }>;
    start: (id: string) => Promise<{ ok: boolean; error?: string }>;
    stop: (id: string) => Promise<{ ok: boolean }>;
    restart: (id: string) => Promise<{ ok: boolean; error?: string }>;
    trust: (id: string, allow: boolean) => Promise<{ ok: boolean }>;
    logs: (id: string) => Promise<{ t: number; k: string; m: string }[]>;
    getConfig: () => Promise<{ text: string; path: string }>;
    saveConfig: (text: string) => Promise<{ ok: boolean; errors: { name: string; error: string }[] }>;
    report: () => Promise<string>;
    approve: (id: string, allow: boolean) => Promise<{ ok: boolean }>;
    setToolBlocked: (name: string, tool: string, blocked: boolean) => Promise<{ ok: boolean; error?: string }>;
    setOption: (name: string, key: 'sampling' | 'elicitation' | 'disabled' | 'allowPrivateNetwork', value: boolean) => Promise<{ ok: boolean; error?: string }>;
    /** Eklenti pazaryeri (GitHub `sahip/depo`, gerçek zamanlı, anonim): liste ve bir eklentinin uzak sunucuları. Yazma yapmaz. */
    marketList: (repo: string) => Promise<McpMarketList>;
    marketResolve: (repo: string, name: string) => Promise<McpPluginScan>;
    loginDevice: (id: string) => Promise<{ ok: boolean; error?: string }>;
    cancelDevice: (id: string) => Promise<{ ok: boolean }>;
    answer: (id: string, ans: { action: 'accept'; values: Record<string, string | number | boolean> } | { action: 'decline' } | null) => Promise<{ ok: boolean }>;
    test: (id: string) => Promise<{ ok: boolean; ms?: number; tools?: number; error?: string }>;
    cancel: (id: string) => Promise<{ ok: boolean }>;
    openTokenPage: (url: string) => Promise<{ ok: boolean }>;
    subscribe: (id: string, uri: string, on: boolean) => Promise<{ ok: boolean; error?: string }>;
    login: (id: string) => Promise<{ ok: boolean; error?: string }>;
    logout: (id: string) => Promise<{ ok: boolean }>;
    readResource: (id: string, uri: string) => Promise<{ ok: boolean; text?: string; error?: string }>;
    getPrompt: (id: string, name: string, args?: Record<string, string>) => Promise<{ ok: boolean; description?: string; messages?: { role: 'user' | 'assistant'; text: string }[]; error?: string }>;
    onEvent: (cb: (ev: McpEvent) => void) => () => void;
  };
  lsp?: {
    status: (lang: string) => Promise<{ supported: boolean; name?: string; available?: boolean; hint?: string; state?: string }>;
    start: (lang: string) => Promise<{ success: boolean; error?: string; name?: string; hint?: string; triggers?: string[]; signatureTriggers?: string[] }>;
    notify: (lang: string, method: string, path: string, params: unknown) => Promise<{ success: boolean; error?: string }>;
    request: (lang: string, method: string, path: string, params: unknown) => Promise<{ success: boolean; result?: unknown; error?: string }>;
    onEvent: (cb: (ev: LspEvent) => void) => () => void;
  };
  pty?: {
    available: () => Promise<{ available: boolean; gitBash?: boolean }>;
    /** Kurulu kabuk profilleri (PowerShell, CMD, Git Bash, WSL dağıtımları, Cygwin, MSYS2, Nushell…). */
    profiles: (force?: boolean) => Promise<{ id: string; label: string }[]>;
    start: (req: { id: string; shell: string; cwd: string; cols: number; rows: number; integration?: boolean }) => Promise<{ success: boolean; error?: string; integrated?: boolean }>;
    write: (id: string, data: string) => Promise<{ success: boolean }>;
    resize: (id: string, cols: number, rows: number) => Promise<{ success: boolean }>;
    stop: (id: string) => Promise<{ success: boolean }>;
    /** Metni düz dosyaya kaydeder: kayıt penceresini ana süreç açar, yalnız kullanıcının seçtiği yola yazar (en çok 16 MB). */
    saveText: (text: string, name: string) => Promise<{ ok: true; bytes: number } | { ok: false; error: 'invalid' | 'cancelled' | 'write' }>;
    onData: (cb: (m: { id: string; data: string }) => void) => () => void;
    onExit: (cb: (m: { id: string; code: number | null }) => void) => () => void;
  };
  /** Test paneli çalıştırıcısı: görev ADI yollanır (komut değil); çıktı canlı akar. */
  testrun?: {
    start: (label: string, filter?: { runner: 'jest' | 'vitest' | 'node' | 'pytest'; names: string[] }) => Promise<{ success: boolean; runId?: string; label?: string; error?: 'bad-filter' | 'no-folder' | 'untrusted' | 'busy' | 'not-found' | 'bad-cwd' | 'spawn-failed' }>;
    cancel: () => Promise<{ success: boolean }>;
    onEvent: (cb: (ev: TestRunEvent) => void) => () => void;
  };
  /** SQLite görüntüleyici: salt okunur, ayrı iş parçacığı, 5 sn / 500 satır sınırı. */
  sqlite?: {
    tables: (file: string) => Promise<{ ok: true; tables: { name: string; type: string; sql?: string; columns: { name: string; type: string; pk: boolean }[] }[] } | { ok: false; error: string; message?: string }>;
    /** params: `?` yer tutucularına bağlanan değerler (sütun süzme: WHERE "c" LIKE ?); en çok 16, metin ya da sayı. */
    query: (file: string, sql: string, params?: (string | number)[]) => Promise<{ ok: true; columns: string[]; rows: unknown[][]; truncated: boolean } | { ok: false; error: string; message?: string }>;
    /** Sorguyu yeniden çalıştırıp CSV yapar: 'file' kayıt diyaloğu, 'clipboard' panoya (en çok 50.000 satır). */
    exportCsv: (file: string, sql: string, mode: 'file' | 'clipboard', delim?: ',' | ';' | '\t' | '|', fmt?: 'json', params?: (string | number)[]) => Promise<{ ok: true; rows: number; truncated: boolean } | { ok: false; error: string }>;
  };
  /** Görüntüleyici yardımcıları: JSON yolu panoya (ana süreç; yalnız $.a.b[0] biçimi). */
  viewer?: {
    copyPath: (path: string) => Promise<{ success: boolean }>;
    copyText: (text: string) => Promise<{ success: boolean }>;
    /** Büyük JSON (≤ 64 MB) akışlı dizin: kök sayfası, çocuk sayfası, tek değer metni (bayt aralığı + dosya imzası ile). */
    jsonOpen: (file: string) => Promise<JsonOpenResult>;
    jsonChildren: (file: string, node: JsonNodeReq) => Promise<JsonChildrenResult>;
    jsonValue: (file: string, node: JsonNodeReq) => Promise<{ ok: true; text: string } | { ok: false; error: string }>;
    /** CSV görüntüleyiciden dosyaya aktar (kayıt diyaloğu ana süreçte; hücre başına formül enjeksiyonu önlemi). */
    exportCsv: (name: string, columns: string[], rows: string[][], delim?: ',' | ';' | '\t' | '|') => Promise<{ ok: true; rows: number } | { ok: false; error: string }>;
  };
  /** Notebook çekirdeği (Python): yalnız güvenilen klasörde, kullanıcı tıklayınca çalışır; durum hücreler arasında kalır. */
  notebook?: {
    run: (code: string) => Promise<{ ok: true; outputs: unknown[]; count: number } | { ok: false; error: string }>;
    restart: () => Promise<{ ok: boolean }>;
    stop: () => Promise<{ ok: boolean }>;
    status: () => Promise<{ running: boolean }>;
    exportPy: (name: string, text: string) => Promise<{ ok: boolean; error?: string }>;
    /** Markdown/HTML/metin olarak kaydet (kayıt yolu ana sürecin diyaloğundan). */
    exportDoc: (name: string, text: string, ext: 'md' | 'html' | 'txt') => Promise<{ ok: boolean; error?: string }>;
  };
  /** Başlangıç şablonları: üst klasörü işletim sistemi diyaloğu seçtirir, yeni proje klasörü oluşturup açar (üzerine yazmaz). */
  templates?: {
    list: () => Promise<{ id: string; files: number }[]>;
    create: (id: string, name: string) => Promise<{ ok: true; workspace: { rootPath: string; rootName: string; trusted?: boolean; tree: FileItem[] } } | { ok: false; error: string }>;
    /** Yerel şablon paketi (.json): seçip doğrular (önizleme), sonra ad + üst klasörle oluşturur. */
    packPick: () => Promise<{ ok: true; title: string; files: { path: string; size: number }[] } | { ok: false; error: string }>;
    packCreate: (name: string) => Promise<{ ok: true; workspace: { rootPath: string; rootName: string; trusted?: boolean; tree: FileItem[] } } | { ok: false; error: string }>;
  };
  /** .http istemcisi: istek ana süreçte korumalı gider (netguard); yanıt boyutu/süre sınırlı. */
  httpClient?: {
    send: (req: { method: string; url: string; headers: Record<string, string>; body: string }) => Promise<
      | { ok: true; status: number; statusText: string; headers: Record<string, string>; body: string; binary: boolean; truncated: boolean; bytes: number; ms: number }
      | { ok: false; error: string; detail?: string }
    >;
  };
  ports?: {
    list: () => Promise<{ success: boolean; ports: PortInfo[]; error?: string }>;
    kill: (pid: number, port: number) => Promise<{ success: boolean; error?: 'invalid' | 'self' | 'gone' }>;
  };
  debug?: {
    start: (req: { file: string; args?: string[]; stopOnEntry?: boolean }) => Promise<{ success: boolean; error?: string }>;
    stop: () => Promise<{ success: boolean }>;
    setBreakpoints: (file: string, lines: number[], conds?: Record<number, string>) => Promise<{ success: boolean; error?: string; breakpoints?: { line: number; verified: boolean }[] }>;
    resume: () => Promise<{ success: boolean }>;
    stepOver: () => Promise<{ success: boolean }>;
    stepInto: () => Promise<{ success: boolean }>;
    stepOut: () => Promise<{ success: boolean }>;
    pause: () => Promise<{ success: boolean }>;
    scopes: (frameId: string) => Promise<{ success: boolean; scopes?: { name: string; ref: string; expanded: boolean }[] }>;
    properties: (ref: string, offset?: number) => Promise<{ success: boolean; props?: DebugVar[]; total?: number; offset?: number }>;
    evaluate: (expr: string, frameId?: string | null, watch?: boolean) => Promise<{ success: boolean; value?: string; type?: string; ref?: string | null; error?: string }>;
    onEvent: (cb: (ev: DebugEvent) => void) => () => void;
  };
  /** Çalışma klasörü güveni ve kalıcı rızalar. Ekleme yok: yalnız açık klasöre güven verme ve kaldırma. */
  /** Uzak çalışma alanı (SSH/SFTP). Yollar `ssh://<ana>/<yol>` biçimindedir. */
  ssh?: {
    status: () => Promise<{ available: boolean; hosts: SshHost[]; active: { hostId: string; root: string } | null }>;
    hostSave: (host: SshHostInput) => Promise<{ success: boolean; host?: SshHost; error?: string }>;
    hostRemove: (id: string) => Promise<{ success: boolean }>;
    pickKey: () => Promise<{ success: boolean; path?: string; name?: string; error?: string }>;
    connect: (id: string, secret?: string) => Promise<{ success: boolean; home?: string; error?: string }>;
    hostKeyAnswer: (reqId: string, allow: boolean) => Promise<{ success: boolean }>;
    forgetHostKey: (id: string) => Promise<{ success: boolean }>;
    disconnect: (id: string) => Promise<{ success: boolean }>;
    browse: (id: string, dir?: string) => Promise<{ success: boolean; path?: string; parent?: string | null; dirs?: string[]; error?: string }>;
    open: (id: string, dir?: string) => Promise<{ rootPath: string; rootName: string; trusted?: boolean; remote?: { hostId: string; name: string }; tree: FileItem[] } | { error: string }>;
    close: () => Promise<{ success: boolean }>;
    /** Port tüneli (127.0.0.1 → uzak ana bilgisayar:port), bağlı SSH oturumu üzerinden. */
    tunnelList: () => Promise<{ success: boolean; hosts?: { id: string; name: string; connected: boolean }[]; tunnels?: SshTunnel[]; error?: string }>;
    tunnelOpen: (id: string, spec: { localPort?: number; remoteHost?: string; remotePort: number }) => Promise<{ success: boolean; tunnel?: SshTunnel; error?: string }>;
    tunnelClose: (id: string) => Promise<{ success: boolean }>;
    transferUpload: (destDir: string) => Promise<{ success: boolean; error?: string; started?: string[]; skipped?: { name: string; error: string }[] }>;
    transferDownload: (remote: string) => Promise<{ success: boolean; error?: string; id?: string }>;
    transferUploadFolder: (destDir: string) => Promise<{ success: boolean; error?: string; started?: string[]; skipped?: { name: string; error: string }[] }>;
    transferDownloadFolder: (remote: string) => Promise<{ success: boolean; error?: string; id?: string; skipped?: { links: number; special: number; secret: number; name: number } }>;
    transferResume: (id: string) => Promise<{ success: boolean; error?: string; id?: string; offset?: number }>;
    /** Sürükle-bırak: `files` bırakılan File nesneleridir; yollar preload'da çıkarılır. */
    transferDrop: (destDir: string, files: FileList | File[]) => Promise<{ success: boolean; error?: string; started?: string[]; skipped?: { name: string; error: string }[] }>;
    transferCancel: (id: string) => Promise<{ success: boolean }>;
    transferList: () => Promise<{ success: boolean; items?: SshTransfer[] }>;
    onEvent: (cb: (ev: SshEvent) => void) => () => void;
  };
  /** Çoklu klasör çalışma alanı (G69). */
  workspaceRoots?: {
    list: () => Promise<{ primary: string; extras: { path: string; name: string; trusted: boolean }[] }>;
    pick: () => Promise<{ ok: boolean; error?: string; path?: string; name?: string; trusted?: boolean }>;
    add: (req: { confirmed: boolean; trust?: boolean }) => Promise<{ ok: boolean; error?: string; reason?: string; path?: string }>;
    remove: (req: { path: string }) => Promise<{ ok: boolean; reason?: string }>;
    exportFile: () => Promise<{ ok: boolean; error?: string; count?: number }>;
    importFile: () => Promise<{ ok: boolean; error?: string; folders?: { path: string; ok: boolean; reason: string; trusted: boolean }[] }>;
    importApply: (req: { confirmed: boolean; trust?: boolean }) => Promise<{ ok: boolean; error?: string; added?: number; failed?: string[] }>;
  };
  trust?: {
    status: () => Promise<{ root: string; trusted: boolean }>;
    grant: () => Promise<{ success: boolean; trusted: boolean }>;
    /** Açık klasörün güvenini kaldırır (kısıtlı mod). Yalnız açık klasör; yol gönderilmez. */
    restrict: () => Promise<{ success: boolean; trusted: boolean }>;
    list: () => Promise<{ folders: { key: string; label: string }[]; consent: string[]; bases: string[] }>;
    revoke: (kind: 'folders' | 'consent' | 'bases', value: string) => Promise<{ success: boolean }>;
    onChange: (callback: (s: { root: string; trusted: boolean }) => void) => () => void;
  };
  /** Yerel eklenti çalışma ortamı (varsayılan KAPALI; ana süreç ayar/güven/yerel kapısını uygular). */
  extSandbox?: {
    enable: (on: boolean) => Promise<boolean>;
    scan: () => Promise<{ ok: boolean; reason?: string; items: { dir: string; manifest?: unknown; manifestBytes?: number; digest?: string; approved?: boolean; error?: string; sig?: { state: 'dev' | 'signed' | 'invalid'; code?: string; publisher?: string; keyId?: string; version?: string; firstSeen?: boolean; keyChanged?: boolean } }[] }>;
    /** İmzalı pakette `keyId` (kullanıcının gördüğü yazar parmak izi) zorunlu; imzasız pakette verilmez. */
    approve: (dir: string, digest: string, keyId?: string) => Promise<{ ok: boolean; reason?: string }>;
    revoke: (dir: string | null) => Promise<{ ok: boolean; removed: number }>;
    load: (dir: string) => Promise<{ ok: boolean; reason?: string; code?: string; digest?: string }>;
    canRead: (path: string) => Promise<boolean>;
    watch: (on: boolean) => Promise<{ ok: boolean; reason?: string }>;
    metrics: () => Promise<{ ok: boolean; items: Record<string, { memBytes: number; cpu: number }>; limits?: { warnMb: number; killMb: number } }>;
    /** Bellek eşiklerini (MB) ana sürece bildirir; ana süreç aralığı/uyarı<sonlandırma kuralını uygular ve ETKİN değeri döndürür. */
    setLimits: (warnMb: number, killMb: number) => Promise<{ ok: boolean; warnMb?: number; killMb?: number; adjusted?: boolean }>;
    /** workspace.search: eklenti adı + düz metin sorgusu; ana süreç her çağrıda izin/onay/hız/kök/gizli dosya denetler. */
    search: (dir: string, query: string, opts?: { regex?: boolean; caseSensitive?: boolean; wholeWord?: boolean; files?: boolean }) => Promise<{ ok: boolean; reason?: string; results?: { rel: string; line: number; text: string }[]; truncated?: boolean }>;
    /** Eklenti şablonu (nova-ext init): var olanın üzerine yazmaz. */
    init: (name: string, kind?: 'hello' | 'active-file' | 'search') => Promise<{ ok: boolean; reason?: string; dir?: string }>;
    onChanged: (callback: (names: string[]) => void) => () => void;
  };
  quitApp: () => Promise<void>;
  /** Pencere kapatılmak istenince ana süreç sorar; yanıt `respondClose(true|false)` ile verilir. Abonelik kaldırıcı döner. */
  onCloseRequest?: (callback: () => void) => () => void;
  respondClose?: (allow: boolean) => void;
  /** Onay penceresi açılınca çağrılır: ana süreç kapanış zaman aşımını karar gelene kadar durdurur. */
  closePending?: () => void;
  platform?: string;
  /** Ayrı Ajanlar penceresi (görev çubuğunda kendi öğesi). open/isOpen/onState ana pencere, toMain/context/onRequest ajan penceresi içindir. */
  agentWin?: {
    open: () => Promise<{ success: boolean }>;
    isOpen: () => Promise<boolean>;
    /** Ön ısıtma: pencere gizli yüklenir, açılış anında olur. */
    prewarm: (on: boolean) => Promise<{ success: boolean }>;
    setAlwaysOnTop: (on: boolean) => Promise<{ success: boolean }>;
    onState: (cb: (open: boolean) => void) => () => void;
    toMain: (kind: 'open-file' | 'open-settings' | 'open-mcp' | 'open-remote' | 'remote-opened' | 'dock', payload?: string) => Promise<{ success: boolean }>;
    /** Uzak (SSH) bağlantı özeti, yalnız okunur; bağlanma/parola/parmak izi onayı ana pencerede kalır. */
    remoteStatus: () => Promise<{ success: boolean; available?: boolean; hosts?: { id: string; name: string; connected: boolean }[]; active?: { hostId: string } | null; error?: string }>;
    context: () => Promise<{ root: string }>;
    /** Klasör seç (diyalog) ve çalışma alanı olarak aç; ana pencereye de bildirilir. İptal = null. */
    pickFolder: () => Promise<{ rootPath: string; rootName: string } | { error: string } | null>;
    /** Yalnız son klasörler listesindeki bir yolu aç. */
    openRecent: (folderPath: string) => Promise<{ rootPath: string; rootName: string } | { error: string }>;
    /** GitHub deposunu klonla (hedef klasörü diyalogla seçilir) ve klasör olarak aç; iptalde null. Hata kodları: unknown-repo, bad-path, exists, clone-failed, forbidden. */
    githubClone: (fullName: string) => Promise<{ rootPath: string; rootName: string } | { error: string } | null>;
    onRequest: (cb: (kind: string, data?: unknown) => void) => () => void;
  };
  /** WSL (yalnız Windows). Ana pencerede tam sonuç (applyWorkspace), ajan penceresinde özet döner (ana pencereye ayrıca bildirilir). İptal = null. */
  wsl?: {
    distros: () => Promise<string[]>;
    pickFolder: (distro: string) => Promise<{ rootPath: string; rootName: string; trusted?: boolean; tree?: FileItem[] } | { error: string } | null>;
  };
  windowControls?: {
    minimize: () => Promise<void>;
    toggleMaximize: () => Promise<boolean>;
    close: () => Promise<void>;
    isMaximized: () => Promise<boolean>;
    onMaximized: (cb: (maximized: boolean) => void) => () => void;
  };
  openFolderDialog: () => Promise<{ rootPath: string; rootName: string; trusted?: boolean; tree: FileItem[] } | { error: string } | null>;
  recentFolders: () => Promise<{ path: string; name: string }[]>;
  /** Son klasörler listesinden çıkarır (diske dokunmaz); null = listeyi temizle. */
  forgetRecentFolder?: (folderPath: string | null) => Promise<{ success: boolean }>;
  openRecentFolder: (folderPath: string) => Promise<{ rootPath: string; rootName: string; trusted?: boolean; tree: FileItem[] } | { error: string }>;
  openFileDialog: () => Promise<FileItem[]>;
  readDirectory: (dirPath: string, opts?: { shallow?: boolean }) => Promise<FileItem[]>;
  /** Başarıda metin; çok büyük/ikili dosyada `{ success:false, error:'file-too-large' | 'binary-file' }`. */
  /** optional: dosya yoksa hata fırlatmaz (ana süreç günlüğüne düşmez), `{success:false}` döner */
  readFile: (filePath: string, opts?: { maxBytes?: number; optional?: boolean }) => Promise<string | ReadFileFailure>;
  /** opts.viewer: görsel görüntüleyici (üst sınır 4 MB yerine 16 MB). */
  readDataUrl: (filePath: string, opts?: { viewer?: boolean }) => Promise<{ success: boolean; dataUrl?: string; error?: string }>;
  /** Önizleme HTML'ini ayrı kökene (nova-preview://) yükler; kimlik döner (null: reddedildi/çok büyük). */
  previewPut?: (html: string) => Promise<string | null>;
  previewDrop?: (id: string) => Promise<boolean>;
  writeFile: (filePath: string, content: string) => Promise<{ success: boolean; error?: string }>;
  createFile: (filePath: string) => Promise<{ success: boolean; error?: string }>;
  createFolder: (folderPath: string) => Promise<{ success: boolean; error?: string }>;
  deleteItem: (targetPath: string, opts?: { permanent?: boolean }) => Promise<{ success: boolean; error?: string; trashed?: boolean; trashFailed?: boolean }>;
  history?: {
    list: (filePath: string) => Promise<{ id: string; time: number; size: number; source?: 'user' | 'agent' | 'delete' }[]>;
    read: (filePath: string, id: string) => Promise<{ success: boolean; content?: string }>;
    deleted: () => Promise<{ path: string; versions: number; last: number }[]>;
    clear: (scope: 'file' | 'workspace' | 'all', filePath?: string) => Promise<{ success: boolean }>;
    config: (cfg: { enabled?: boolean; maxVersions?: number }) => Promise<{ success: boolean }>;
  };
  snippets?: {
    load: () => Promise<{ snippets: UserSnippet[]; errors: string[] }>;
    read: (scope: 'workspace' | 'user') => Promise<{ success: boolean; text?: string; error?: string }>;
    save: (scope: 'workspace' | 'user', text: string) => Promise<{ success: boolean; error?: string; errors?: string[]; count?: number }>;
  };
  renameItem: (oldPath: string, newPath: string) => Promise<{ success: boolean; error?: string }>;
  copyItem: (srcPath: string, destPath: string) => Promise<{ success: boolean; error?: string }>;
  /** Büyük dosya salt okunur parça okuma (en çok 256 KB, satır sınırına hizalı; `skipPartial`: konumu sonraki satır başına çek). */
  readBytes: (filePath: string, offset: number, length: number) => Promise<{ success: true; size: number; start: number; b64: string } | { success: false; error: string }>;
  readChunk: (filePath: string, offset: number, length: number, opts?: { skipPartial?: boolean }) => Promise<{ success: true; text: string; start: number; end: number; size: number } | { success: false; error: string }>;
  statMany: (paths: string[]) => Promise<{ success: boolean; error?: string; stats?: Record<string, [number, number]> }>;
  zipItems: (paths: string[]) => Promise<{ success: boolean; error?: string; path?: string; count?: number; skipped?: number }>;
  unzip: (zipPath: string) => Promise<{ success: boolean; error?: string; path?: string; files?: number; skipped?: number }>;
  importFiles: (targetDir: string) => Promise<{ success: boolean; error?: string; copied?: string[]; skipped?: number }>;
  statItem: (target: string) => Promise<{ success: boolean; error?: string; isDir?: boolean; isLink?: boolean; size?: number; mtimeMs?: number; entries?: number }>;
  getGitStatus: (repoPath: string) => Promise<GitStatus>;
  gitCommit: (repoPath: string, message: string) => Promise<{ success: boolean; stdout?: string; stderr?: string }>;
  gitPush: (repoPath: string) => Promise<{ success: boolean; stdout?: string; stderr?: string }>;
  gitPull: (repoPath: string) => Promise<{ success: boolean; stdout?: string; stderr?: string }>;
  onFileChanged: (callback: (data: { filename: string; rootPath: string; changed?: string[] }) => void) => () => void;
  termStart: (shell: 'powershell' | 'cmd', cwd: string, id: string) => Promise<{ success: boolean; error?: string; shell?: string; reused?: boolean }>;
  termInput: (id: string, line: string) => Promise<{ success: boolean; error?: string }>;
  termStop: (id: string) => Promise<{ success: boolean }>;
  onTermOutput: (callback: (data: { id: string; shell: 'powershell' | 'cmd'; text: string; stream?: 'stdout' | 'stderr' }) => void) => () => void;
  onTermExit: (callback: (data: { id: string; shell: 'powershell' | 'cmd'; code: number | null }) => void) => () => void;
  onTermCwd: (callback: (data: { id: string; shell: 'powershell' | 'cmd'; cwd: string }) => void) => () => void;
  onTermReady?: (callback: (data: { id: string; shell: 'powershell' | 'cmd'; cwd: string; reused?: boolean }) => void) => () => void;
  gitFetch: (repoPath: string) => Promise<GitResult>;
  gitStage: (repoPath: string, paths: string[]) => Promise<GitResult>;
  gitStageAll: (repoPath: string) => Promise<GitResult>;
  gitUnstage: (repoPath: string, paths: string[]) => Promise<GitResult>;
  gitDiscard: (repoPath: string, files: { path: string; untracked: boolean }[]) => Promise<GitResult>;
  gitSync: (repoPath: string) => Promise<GitResult>;
  gitBranches: (repoPath: string) => Promise<{ success: boolean; branches: string[]; current: string }>;
  gitCheckout: (repoPath: string, name: string) => Promise<GitResult>;
  gitCreateBranch: (repoPath: string, name: string) => Promise<GitResult>;
  /** Dosya başına eklenen/silinen satır (HEAD'e göre, izlenmeyenler satır sayısıyla); yalnız sayı. */
  gitNumstat?: (repoPath: string) => Promise<{ success: boolean; files?: Record<string, { add: number; del: number; binary: boolean }>; total?: { files: number; add: number; del: number } }>;
  gitLog: (repoPath: string, limit?: number, all?: boolean, skip?: number, opts?: GitLogFilter) => Promise<{ success: boolean; stderr?: string; commits: GitCommitInfo[]; search?: boolean }>;
  gitBlameLine: (repoPath: string, relPath: string, line: number) => Promise<{ success: boolean; stderr?: string; none?: boolean; uncommitted?: boolean; hash?: string; author?: string; ts?: number; summary?: string }>;
  gitInit: (repoPath: string) => Promise<GitResult>;
  gitDiffFile: (repoPath: string, opts: GitDiffRequest) => Promise<GitDiffResult>;
  /** Çalışma ağacı farkı (sohbet @diff bağlamı): gizli dosyalar atılmış, en çok 60 KB. */
  gitSecretScan: (repoPath: string, opts?: { all?: boolean }) => Promise<{ success: true; findings: { file: string; line: number; rule: string }[] } | { success: false; error: string }>;
  gitDiffText: (repoPath: string) => Promise<{ success: true; text: string; files: number; dropped: number; truncated: boolean } | { success: false; error: string }>;
  /** Sahne boşken tüm değişiklikleri (gizli dosyalar hariç) sahneleyip commit eder; hata olursa dizin geri alınır. */
  gitCommitAll: (repoPath: string, message: string) => Promise<GitResult>;
  /** Geçerli dalı origin'e gönderir ve yukarı akışı kurar. Hatalar: detached, no-remote, invalid-branch. */
  gitPublishBranch: (repoPath: string) => Promise<GitResult>;
  /** Commit'i geri alan YENİ commit oluşturur (tam hash). Hatalar: dirty, conflict (otomatik iptal), merge-commit, operation-in-progress, invalid-ref, no-commits. */
  gitRevert: (repoPath: string, hash: string, opts?: { keepConflicts?: boolean }) => Promise<GitResult>;
  /** Commit'i geçerli dala yeni commit olarak uygular (tam hash). Hatalar revert ile aynı, ayrıca empty. */
  gitCherryPick: (repoPath: string, hash: string, opts?: { keepConflicts?: boolean }) => Promise<GitResult>;
  gitHunks: (repoPath: string, opts: GitHunksRequest) => Promise<GitHunksResult>;
  gitApplyHunks: (repoPath: string, opts: GitApplyHunksRequest) => Promise<GitResult>;
  gitApplyLines: (repoPath: string, opts: GitApplyLinesRequest) => Promise<GitResult & { lines?: number; eol?: 'mixed' | 'mismatch' }>;
  /** Büyük bloğun sayfalı satır listesi (yalnız görüntü). Hatalar: stale, invalid-page. */
  gitHunkLines: (repoPath: string, opts: GitHunkLinesRequest) => Promise<GitResult & { total?: number; offset?: number; items?: Array<{ k: 'r' | 'a'; n: number; text: string }> }>;
  gitConflictList: (repoPath: string) => Promise<GitConflictList>;
  gitConflictRead: (repoPath: string, opts: { path: string }) => Promise<GitConflictRead>;
  gitConflictResolve: (repoPath: string, opts: GitConflictResolveRequest) => Promise<GitResult & { staged?: boolean; unresolved?: number; markersLeft?: boolean; removed?: boolean }>;
  gitConflictUndo: (repoPath: string, opts?: { paths?: string[] }) => Promise<GitResult & { restored?: string[]; failed?: string[] }>;
  gitConflictContinue: (repoPath: string) => Promise<GitResult>;
  gitConflictAbort: (repoPath: string) => Promise<GitResult>;
  gitCommitFiles: (repoPath: string, hash: string) => Promise<{ success: boolean; files: GitCommitFile[] }>;
  gitRefs: (repoPath: string) => Promise<GitRefs>;
  gitCheckoutRef: (repoPath: string, ref: string) => Promise<GitResult>;
  gitCreateBranchFrom: (repoPath: string, name: string, from: string) => Promise<GitResult>;
  gitDeleteBranch: (repoPath: string, name: string, force?: boolean) => Promise<GitResult>;
  gitMerge: (repoPath: string, ref: string) => Promise<GitResult>;
  gitMergeAbort: (repoPath: string) => Promise<GitResult>;
  gitMergeContinue: (repoPath: string) => Promise<GitResult>;
  gitResolve: (repoPath: string, file: string, side: 'ours' | 'theirs') => Promise<GitResult>;
  gitAmend: (repoPath: string, message?: string) => Promise<GitResult>;
  gitUndoCommit: (repoPath: string) => Promise<GitResult>;
  gitCreateTag: (repoPath: string, name: string, message?: string, ref?: string) => Promise<GitResult>;
  gitDeleteTag: (repoPath: string, name: string) => Promise<GitResult>;
  gitPushTag: (repoPath: string, name: string) => Promise<GitResult>;
  gitStashList: (repoPath: string) => Promise<{ success: boolean; stashes: GitStash[] }>;
  gitRebaseList: (repoPath: string, count: number) => Promise<{ success: true; stderr?: string; branch: string; dirty: boolean; busy: boolean; hasUpstream: boolean; commits: { hash: string; short: string; subject: string; pushed: boolean }[] } | { success: false; stderr: string }>;
  gitRebaseRun: (repoPath: string, plan: { hash: string; action: string; message?: string }[]) => Promise<GitResult & { backup?: string }>;
  gitReleaseDraft: (repoPath: string) => Promise<{ success: boolean; tag: string; subjects: string[] }>;
  gitSubmodules: (repoPath: string) => Promise<{ success: boolean; submodules: { path: string; sha: string; state: 'ok' | 'uninitialized' | 'modified' | 'conflict'; describe: string }[]; lfs: { patterns: string[]; installed: boolean | null } }>;
  gitHooks: (repoPath: string) => Promise<{ success: boolean; hooks: { name: string; size: number; executable: boolean }[] }>;
  gitWorktreeList: (repoPath: string) => Promise<{ success: boolean; worktrees: GitWorktree[] }>;
  gitWorktreeAdd: (repoPath: string, dir: string, branch: string, create: boolean) => Promise<GitResult>;
  gitWorktreeRemove: (repoPath: string, dir: string) => Promise<GitResult>;
  gitStashFiles: (repoPath: string, index: number) => Promise<{ success: boolean; stderr?: string; files?: Array<{ status: string; path: string }> }>;
  /** Salt okunur dal karşılaştırma: head'de olup base'de olmayan commit'ler ve ortak atadan beri değişen dosyalar. Hatalar: invalid-ref, compare-failed. */
  gitCompare: (repoPath: string, base: string, head: string) => Promise<GitCompareResult>;
  /** `commit.template` ayarındaki şablon metni ('#' satırları atılmış); yoksa boş. */
  gitCommitTemplate: (repoPath: string) => Promise<{ success: boolean; template?: string }>;
  gitFileLog: (repoPath: string, relPath: string, limit?: number) => Promise<{ success: boolean; stderr?: string; commits?: Array<{ hash: string; author: string; when: string; subject: string }> }>;
  gitStashPush: (repoPath: string, message?: string, includeUntracked?: boolean, paths?: string[]) => Promise<GitResult>;
  gitStashApply: (repoPath: string, index: number) => Promise<GitResult>;
  gitStashPop: (repoPath: string, index: number) => Promise<GitResult>;
  gitStashDrop: (repoPath: string, index: number) => Promise<GitResult>;
  /** Stash'i yeniden adlandırır (yeni ad en üste girer). Hatalar: invalid-stash, invalid-name. */
  gitStashRename: (repoPath: string, index: number, name: string) => Promise<GitResult>;
  gitBisectState: (repoPath: string) => Promise<GitBisectState>;
  /** Hatalar: invalid-ref, bisect-active, dirty-tree (kaydedilmemiş izlenen değişiklik var). */
  gitBisectStart: (repoPath: string, badRef: string, goodRef: string) => Promise<GitBisectState & GitResult>;
  gitBisectMark: (repoPath: string, kind: 'good' | 'bad' | 'skip') => Promise<GitBisectState & GitResult>;
  gitBisectReset: (repoPath: string) => Promise<GitBisectState>;
  onGitChanged: (callback: (data: { rootPath: string }) => void) => () => void;
  github: {
    status: (opts?: { refresh?: boolean }) => Promise<GithubAuthStatus>;
    login: () => Promise<{ success: boolean; error?: string; userCode?: string; verificationUri?: string; expiresIn?: number }>;
    copyCode: () => Promise<{ success: boolean }>;
    /** Ortak düzenleme sunucusu oturum kanıtı (alt protokol değeri; sunucu GitHub modunda değilse boş). Hata: url | signed-out | denied | busy | net. GitHub token'ı renderer'a gelmez. */
    collabProof: (url: string) => Promise<{ ok: true; proof: string } | { ok: false; error: string }>;
    cancel: () => Promise<{ success: boolean }>;
    logout: () => Promise<{ success: boolean }>;
    listRepos: (opts?: { refresh?: boolean }) => Promise<{ ok: true; repos: GithubRepo[] } | { ok: false; error: string }>;
    repoBrowse: (fullName: string) => Promise<GithubRepoBrowse | { ok: false; error: string }>;
    repoFile: (fullName: string, path: string) => Promise<{ ok: true; text: string } | { ok: false; error: string }>;
    repoCommit: (fullName: string, sha: string) => Promise<{ ok: true; files: { name: string; status: string; add: number; del: number }[] } | { ok: false; error: string }>;
    repoInfo: (repoPath: string) => Promise<GithubRepoInfo>;
    prList: (repoPath: string) => Promise<{ success: true; pulls: GithubPull[] } | { success: false; error: string; detail?: string }>;
    issueList: (repoPath: string) => Promise<{ success: true; issues: { number: number; title: string; author: string; labels: string[]; url: string }[] } | { success: false; error: string; detail?: string }>;
    prDetail: (repoPath: string, number: number) => Promise<{ success: true; detail: GithubPrDetail } | { success: false; error: string; detail?: string }>;
    createPr: (repoPath: string, input: { title: string; body?: string; draft?: boolean }) => Promise<{ success: boolean; url?: string; number?: number; error?: string; detail?: string }>;
    publishRepo: (repoPath: string, input: { name: string; isPrivate: boolean }) => Promise<{ success: boolean; url?: string; error?: string; detail?: string }>;
    openExternal: (url: string) => Promise<{ success: boolean }>;
    commitAuthor: (repoPath: string, hash: string) => Promise<GithubCommitAuthor | null>;
    copyHash: (hash: string) => Promise<{ success: boolean }>;
    onAuth: (callback: (event: GithubAuthEvent) => void) => () => void;
  };
}

declare global {
  interface Window {
    electronAPI?: ElectronBridge;
  }
  // vite.config.mts içinde package.json'dan enjekte edilir
  const __APP_VERSION__: string;
}

export type McpPluginScan =
  | { ok: true; plugin: { name: string; description: string; version: string }; servers: { name: string; url: string }[]; skipped: { name: string; reason: 'command' | 'secrets' | 'url' | 'shape' }[] }
  | { ok: false; error: string };

export interface McpMarketPlugin { name: string; description: string; category: string; version: string; author: string; homepage: string; hasInline: boolean }
export type McpMarketList = { ok: true; name: string; plugins: McpMarketPlugin[] } | { ok: false; error: string };

export interface McpServerInfo {
  id: string;
  name: string;
  source: 'user' | 'workspace';
  transport: 'stdio' | 'http';
  target: string;
  disabled: boolean;
  trusted: boolean;
  state: 'stopped' | 'starting' | 'ready' | 'error' | 'auth';
  error: string;
  info: { name: string; version: string; protocol: string; instructions: string } | null;
  tools: { name: string; title: string; description: string; readOnly: boolean; destructive: boolean; blocked?: boolean }[];
  resources: { uri: string; name: string; description: string; mimeType: string }[];
  templates: { uriTemplate: string; name: string; description: string }[];
  prompts: { name: string; title: string; description: string; arguments: { name: string; description: string; required: boolean }[] }[];
  oauth: boolean;
  signedIn: boolean;
  /** Yapılandırmada Authorization başlığı (belirteç) var: OAuth girişi gerekmez. */
  authHeader?: boolean;
  sampling: boolean;
  elicitation: boolean;
  canSubscribe: boolean;
  allowPrivate: boolean;
  sse: boolean;
  attempt: number;
  /** Bağlanma aşaması (yalnız 'starting' iken): input = anahtar bekleniyor, connect = sunucuya bağlanılıyor, tools = araçlar alınıyor. */
  stage?: 'input' | 'connect' | 'tools' | '';
}

export type McpEvent =
  | { type: 'state'; servers: McpServerInfo[] }
  | { type: 'give-up'; id: string; error: string }
  | { type: 'approval'; id: string; kind: 'sampling' | 'host-write' | string; server: string; summary: string; preview: string; maxTokens?: number }
  | { type: 'approval-end'; id: string }
  | { type: 'prompt'; id: string; kind: 'elicit' | 'input' | string; server: string; message: string; fields: McpPromptField[] }
  | { type: 'prompt-end'; id: string }
  | { type: 'resource-updated'; id: string; uri: string }
  | { type: 'device-code'; id: string; ended?: boolean; userCode?: string; verificationUri?: string; verificationUriComplete?: string; expiresIn?: number };

export interface McpPromptField {
  key: string;
  type: 'string' | 'number' | 'integer' | 'boolean';
  title: string;
  description?: string;
  enum?: string[];
  secret?: boolean;
  required?: boolean;
}

export interface McpHostStatus {
  enabled: boolean;
  writeTools: boolean;
  running: boolean;
  port: number;
  url: string;
  token: string;
  activity: { t: number; k: string; m: string }[];
}

/** Bu bilgisayarda dinleyen TCP portu (Bağlantı noktaları sekmesi). */
export interface PortInfo { port: number; addr: string; pid: number; name: string; local: boolean; self: boolean }
