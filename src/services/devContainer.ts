// Dev Container desteği (saf işlevler, testli): yapılandırma üretme, JSONC ayrıştırma, kapsayıcı komutunu güvenli kurma.
// Kapsam: .devcontainer/devcontainer.json'dan YALNIZCA image, forwardPorts ve (21.12.2026) build.dockerfile/context okunur; features, mounts, runArgs, postCreateCommand gibi
// kod çalıştıran/ayrıcalık veren alanlar bilinçli olarak yok sayılır (depo içeriği güvenilmez girdidir). Ayrıntı: docs/brain/actions/devcontainer.md

export type DevKind = 'node' | 'python' | 'generic';

const IMAGE_RE = /^[a-z0-9][a-z0-9._/-]{0,127}(:[A-Za-z0-9._-]{1,128})?(@sha256:[a-f0-9]{64})?$/;
const MAX_PORTS = 10;

/** JSONC → nesne: // ve /* *\/ yorumları ve sondaki virgüller atılır (dizge içindekilere dokunmadan). Geçersizse null. */
export function parseJsonc(text: string): unknown {
  let out = '';
  let i = 0;
  const n = text.length;
  while (i < n) {
    const c = text[i];
    if (c === '"') {
      let j = i + 1;
      while (j < n && text[j] !== '"') j += text[j] === '\\' ? 2 : 1;
      out += text.slice(i, j + 1);
      i = j + 1;
    } else if (c === '/' && text[i + 1] === '/') {
      while (i < n && text[i] !== '\n') i++;
    } else if (c === '/' && text[i + 1] === '*') {
      const e = text.indexOf('*/', i + 2);
      i = e < 0 ? n : e + 2;
    } else {
      out += c;
      i++;
    }
  }
  try { return JSON.parse(out.replace(/,(\s*[}\]])/g, '$1')); } catch { return null; }
}

export const isSafeImage = (v: unknown): v is string => typeof v === 'string' && v.length <= 300 && IMAGE_RE.test(v);

/** Dockerfile ile derleme: yollar çalışma klasörüne GÖRELİ ve doğrulanmış (".." yok, mutlak yok, "-" ile başlamaz). */
export interface DevBuild { dockerfile: string; context: string }
export interface DevConfig { image: string; name: string; ports: number[]; build?: DevBuild }

const REL_RE = /^[A-Za-z0-9_][A-Za-z0-9._/-]{0,119}$/;
/** devcontainer.json'daki (".devcontainer"a göre) göreli yol güvenli mi: mutlak/geri/çift eğik çizgi/seçenek benzeri değil. */
export const isSafeRel = (v: unknown): v is string => typeof v === 'string' && REL_RE.test(v) && !v.includes('..') && !v.includes('//') && !v.endsWith('/');
const DC_DIR = '.devcontainer';

/** devcontainer.json metninden güvenli alt kümeyi çıkarır; { error } ile nedenini söyler. */
export function readDevContainer(text: string): DevConfig | { error: 'invalid-json' | 'no-image' | 'bad-image' | 'bad-dockerfile' } {
  const j = parseJsonc(text);
  if (!j || typeof j !== 'object' || Array.isArray(j)) return { error: 'invalid-json' };
  const o = j as Record<string, unknown>;
  const b = o.build && typeof o.build === 'object' && !Array.isArray(o.build) ? (o.build as Record<string, unknown>) : null;
  const dfRaw = b && typeof b.dockerfile === 'string' ? b.dockerfile : typeof o.dockerFile === 'string' ? o.dockerFile : null;
  let build: DevBuild | undefined;
  if (typeof o.image !== 'string') {
    if (dfRaw === null) return { error: 'no-image' }; // compose/features desteklenmez
    // Yalnız dockerfile (ve bağlam "."/".."): build.args, target, options, cacheFrom vb. bilinçli YOK SAYILIR
    const ctxRaw = b && typeof b.context === 'string' ? b.context : typeof o.context === 'string' ? o.context : '.';
    if (!isSafeRel(dfRaw) || (ctxRaw !== '.' && ctxRaw !== '..')) return { error: 'bad-dockerfile' };
    build = { dockerfile: `${DC_DIR}/${dfRaw}`, context: ctxRaw === '..' ? '.' : DC_DIR };
  } else if (!isSafeImage(o.image)) return { error: 'bad-image' }; // image varsa build yok sayılır (belirsizlik yok)
  const ports = Array.isArray(o.forwardPorts)
    ? o.forwardPorts.filter((p): p is number => Number.isInteger(p) && p >= 1 && p <= 65535).slice(0, MAX_PORTS)
    : [];
  return { image: build ? '' : (o.image as string), name: typeof o.name === 'string' ? o.name.replace(/[\u0000-\u001f]/g, ' ').slice(0, 60) : '', ports, ...(build ? { build } : {}) };
}

/** Kapsayıcı komutu: yalnız çalışma klasörü bağlanır; ayrıcalık yok. Yol kabuk için güvensizse null. */
export function buildDockerRun(cfg: DevConfig, hostDir: string): string | null {
  const image = cfg.build ? devImageTag(hostDir) : cfg.image;
  if (!isSafeImage(image) || !hostDir || hostDir.length > 400) return null;
  if (/["`$%!\u0000-\u001f]/.test(hostDir)) return null; // tırnak/kabuk genişletme karakterleri
  const ports = cfg.ports.filter((p) => Number.isInteger(p) && p >= 1 && p <= 65535).slice(0, MAX_PORTS).map((p) => `-p 127.0.0.1:${p}:${p}`);
  // Derlenmiş imaj yerelde durur: --pull=never, aynı adlı bir imajın kayıt defterinden çekilip çalıştırılmasını önler
  return ['docker run -it --rm', ...(cfg.build ? ['--pull=never'] : []), '--security-opt no-new-privileges', `-v "${hostDir}:/workspace"`, '-w /workspace', ...ports, image].join(' ');
}

/** Çalışma klasörüne özgü yerel imaj adı: novacode-dev-<8 hex> (FNV-1a, küçük harfli yol). Kayıt defteri adı gibi görünmez. */
export function devImageTag(hostDir: string): string {
  let h = 0x811c9dc5;
  for (const ch of hostDir.toLowerCase().replace(/\\/g, '/').replace(/\/+$/, '')) { h ^= ch.charCodeAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
  return `novacode-dev-${h.toString(16).padStart(8, '0')}`;
}

/** Derleme komutu (Dockerfile kullanıcı kodudur: RUN adımları derleme sırasında AĞ erişimiyle çalışır; bu yüzden ayrı onay istenir). */
export function buildDockerBuild(cfg: DevConfig, hostDir: string): string | null {
  if (!cfg.build || !isSafeRel(cfg.build.dockerfile.replace(/^\.devcontainer\//, '')) || !hostDir || hostDir.length > 400) return null;
  if (/["`$%!\u0000-\u001f]/.test(hostDir)) return null;
  const sep = hostDir.includes('\\') ? '\\' : '/';
  const abs = (rel: string) => (rel === '.' ? hostDir : hostDir.replace(/[\\/]+$/, '') + sep + rel.split('/').join(sep));
  return ['docker build', `-t ${devImageTag(hostDir)}`, '--label novacode.devcontainer=1', `-f "${abs(cfg.build.dockerfile)}"`, `"${abs(cfg.build.context)}"`].join(' ');
}

export interface DockerfileSummary { ok: boolean; froms: string[]; runs: number; remoteAdds: number; bad: string[] }
/** Dockerfile'ı çalıştırmadan özetler: FROM imajları (güvenli desen), RUN adım sayısı, uzaktan ADD. Güvensiz FROM ⇒ ok=false. */
export function lintDockerfile(text: string): DockerfileSummary {
  const lines = text.replace(/\\\r?\n/g, ' ').split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
  const stages = new Set<string>(); const froms: string[] = []; const bad: string[] = []; let runs = 0; let remoteAdds = 0;
  for (const l of lines) {
    const m = /^FROM\s+(?:--\S+\s+)*(\S+)(?:\s+AS\s+(\S+))?\s*$/i.exec(l);
    if (/^FROM\b/i.test(l)) {
      if (!m) { bad.push(l.slice(0, 80)); continue; }
      const img = m[1];
      if (!stages.has(img.toLowerCase()) && img !== 'scratch' && !isSafeImage(img)) bad.push(String(img).slice(0, 80)); else if (img !== 'scratch') froms.push(img);
      if (m[2]) stages.add(m[2].toLowerCase());
    } else if (/^RUN\b/i.test(l)) runs++;
    else if (/^ADD\s+(?:--\S+\s+)*https?:\/\//i.test(l)) remoteAdds++;
  }
  return { ok: froms.length > 0 && bad.length === 0, froms, runs, remoteAdds, bad };
}

const BASE = { node: 'node:22-bookworm', python: 'python:3.13-bookworm', generic: 'debian:bookworm' } as const;
const PORTS: Record<DevKind, number[]> = { node: [3000, 5173], python: [8000], generic: [] };

/** Proje türünü kök dosya adlarından tahmin eder. */
export function detectKind(rootFiles: string[]): DevKind {
  const f = new Set(rootFiles.map((x) => x.toLowerCase()));
  if (f.has('package.json')) return 'node';
  if (f.has('pyproject.toml') || f.has('requirements.txt') || f.has('setup.py')) return 'python';
  return 'generic';
}

/** Başlangıç devcontainer.json içeriği (yalnız güvenli alanlar). */
export function generateDevContainer(kind: DevKind, name: string, withDockerfile = false): string {
  const safe = String(name || 'workspace').replace(/[^A-Za-z0-9._ -]/g, '').slice(0, 60) || 'workspace';
  const cfg: Record<string, unknown> = withDockerfile ? { name: safe, build: { dockerfile: 'Dockerfile', context: '..' } } : { name: safe, image: BASE[kind] };
  if (PORTS[kind].length) cfg.forwardPorts = PORTS[kind];
  return JSON.stringify(cfg, null, 2) + '\n';
}

/** Başlangıç Dockerfile'ı: yalnız güvenli bir FROM; RUN eklemeyi kullanıcıya bırakır (derleme onayı o zaman anlamlı olur). */
export const generateDockerfile = (kind: DevKind): string => `FROM ${BASE[kind]}\n# Gerekli paketleri burada RUN ile kur; derlemeden önce NovaCode tam komutu ve bu dosyanın özetini onaya sunar.\n`;

export const DOCKERFILE_PATH = '.devcontainer/Dockerfile';
export const DEVCONTAINER_PATH = '.devcontainer/devcontainer.json';
