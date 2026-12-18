// Dev Container desteği (saf işlevler, testli): yapılandırma üretme, JSONC ayrıştırma, kapsayıcı komutunu güvenli kurma.
// Kapsam: .devcontainer/devcontainer.json'dan YALNIZCA image ve forwardPorts okunur; features, mounts, runArgs, postCreateCommand gibi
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

export interface DevConfig { image: string; name: string; ports: number[] }

/** devcontainer.json metninden güvenli alt kümeyi çıkarır; { error } ile nedenini söyler. */
export function readDevContainer(text: string): DevConfig | { error: 'invalid-json' | 'no-image' | 'bad-image' } {
  const j = parseJsonc(text);
  if (!j || typeof j !== 'object' || Array.isArray(j)) return { error: 'invalid-json' };
  const o = j as Record<string, unknown>;
  if (typeof o.image !== 'string') return { error: 'no-image' }; // dockerFile/compose desteklenmez
  if (!isSafeImage(o.image)) return { error: 'bad-image' };
  const ports = Array.isArray(o.forwardPorts)
    ? o.forwardPorts.filter((p): p is number => Number.isInteger(p) && p >= 1 && p <= 65535).slice(0, MAX_PORTS)
    : [];
  return { image: o.image, name: typeof o.name === 'string' ? o.name.replace(/[\u0000-\u001f]/g, ' ').slice(0, 60) : '', ports };
}

/** Kapsayıcı komutu: yalnız çalışma klasörü bağlanır; ayrıcalık yok. Yol kabuk için güvensizse null. */
export function buildDockerRun(cfg: DevConfig, hostDir: string): string | null {
  if (!isSafeImage(cfg.image) || !hostDir || hostDir.length > 400) return null;
  if (/["`$%!\u0000-\u001f]/.test(hostDir)) return null; // tırnak/kabuk genişletme karakterleri
  const ports = cfg.ports.filter((p) => Number.isInteger(p) && p >= 1 && p <= 65535).slice(0, MAX_PORTS).map((p) => `-p 127.0.0.1:${p}:${p}`);
  return ['docker run -it --rm --security-opt no-new-privileges', `-v "${hostDir}:/workspace"`, '-w /workspace', ...ports, cfg.image].join(' ');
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
export function generateDevContainer(kind: DevKind, name: string): string {
  const safe = String(name || 'workspace').replace(/[^A-Za-z0-9._ -]/g, '').slice(0, 60) || 'workspace';
  const cfg: Record<string, unknown> = { name: safe, image: BASE[kind] };
  if (PORTS[kind].length) cfg.forwardPorts = PORTS[kind];
  return JSON.stringify(cfg, null, 2) + '\n';
}

export const DEVCONTAINER_PATH = '.devcontainer/devcontainer.json';
