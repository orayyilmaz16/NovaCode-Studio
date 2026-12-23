// Yerel eklenti çalışma ortamı: tarama → onay → yükleme → çerçevede çalıştırma → palet komutları. Yalnız `extSandbox` ayarı AÇIKKEN (gecikmeli) yüklenir.
// Güven kapısı iki yerde: burada erken çıkış (kullanıcıya boş liste), asıl uygulama ana süreçte (electron/workspace/ext-sandbox.cjs): kapalı ayar,
// güvenilmeyen klasör ve uzak (SSH) alan orada reddedilir; renderer'ın iddiasına güvenilmez. Tasarım: docs/brain/details/eklenti-api-tasarimi.md
import { t } from '../i18n/uiText';
import '../i18n/uiTextExtSandbox';
import { validateManifest, type ExtManifest } from './extSandboxPolicy';
import { ExtHost, type ExtStopReason } from './extSandboxHost';
import { closeExtConsent, getExtCommands, openExtConsent, pushExtNotice, setExtCommands, type ExtCommandItem } from './extSandboxStore';

const tx = (k: string) => t(k as Parameters<typeof t>[0]);

export interface ExtSyncOpts {
  enabled: boolean;
  root: string;
  trusted: boolean;
  remote: boolean;
  getActive: () => { path: string; text: string } | null;
}

const WHY: Record<ExtStopReason, string> = { timeout: 'esbWhyTimeout', limit: 'esbWhyLimit', crash: 'esbWhyCrash', 'bad-message': 'esbWhyBad', 'start-failed': 'esbWhyStart' };

let host: ExtHost | null = null;
let seq = 0;
let last: ExtSyncOpts | null = null;
let activeGetter: ExtSyncOpts['getActive'] = () => null;

function getHost(): ExtHost {
  if (host) return host;
  host = new ExtHost({
    readActive: () => activeGetter(),
    canRead: async (p) => !!(await window.electronAPI?.extSandbox?.canRead(p)),
    onMessage: (_name, text) => pushExtNotice(text),
    onStopped: (name, reason) => {
      setExtCommands(getExtCommands().filter((c) => !c.id.startsWith(`extsb.${name}.`))); // durdurulan eklentinin komutları paletten düşer
      pushExtNotice(tx('esbStopped').replace('{name}', name).replace('{reason}', tx(WHY[reason])));
    },
  });
  return host;
}

/** Ayar/klasör/güven değişince çağrılır: her şeyi durdurur, yeniden tarar, onaylıları başlatır, paleti kurar. */
export async function syncExtSandbox(o: ExtSyncOpts): Promise<void> {
  last = o;
  activeGetter = o.getActive;
  const my = ++seq;
  const api = window.electronAPI?.extSandbox;
  if (host) host.stopAll();
  setExtCommands([]);
  closeExtConsent();
  if (!api) return;
  await api.enable(o.enabled);
  if (my !== seq) return;
  if (!o.enabled) { if (host) { host.dispose(); host = null; } return; }
  if (!o.root || !o.trusted || o.remote) return;
  const sc = await api.scan();
  if (my !== seq || !sc.ok) return;
  const h = getHost();
  const cmds: ExtCommandItem[] = [];
  let anyApproved = false;
  for (const it of sc.items) {
    if (!it.manifest || !it.digest) continue;
    const m = validateManifest(it.manifest, it.manifestBytes);
    if (!m.ok) continue;
    const mf: ExtManifest = m.value;
    if (!it.approved) {
      const req = { dir: it.dir, name: mf.name, version: mf.version, permissions: [...mf.permissions], digest: it.digest };
      cmds.push({ id: `extsb.enable.${it.dir}`, label: tx('esbCmdEnable').replace('{name}', mf.name), run: () => openExtConsent(req) });
      continue;
    }
    anyApproved = true;
    if (h.isBanned(mf.name, it.digest)) continue;
    const ld = await api.load(it.dir);
    if (my !== seq) return;
    if (!ld.ok || typeof ld.code !== 'string' || ld.digest !== it.digest) continue;
    const started = await h.start(mf, ld.code, it.digest);
    if (my !== seq) return;
    if (!started) continue;
    for (const c of mf.commands) {
      cmds.push({
        id: `extsb.${mf.name}.${c.id}`,
        label: `${c.title} · ${mf.name}`,
        run: () => { void h.run(mf.name, c.id).then((r) => { if (!r.ok && r.reason !== 'stopped') pushExtNotice(tx('esbRunFailed').replace('{name}', mf.name)); }); },
      });
    }
  }
  if (anyApproved) {
    cmds.push({ id: 'extsb.revoke', label: tx('esbCmdRevoke'), run: () => { void api.revoke(null).then(() => { pushExtNotice(tx('esbRevoked')); if (last) void syncExtSandbox(last); }); } });
  }
  setExtCommands(cmds);
}

/** Onay penceresinden "Etkinleştir": ana süreç kod özetini yeniden doğrular; eşleşmezse onay yazılmaz. */
export async function approveExtension(dir: string, digest: string): Promise<void> {
  const api = window.electronAPI?.extSandbox;
  closeExtConsent();
  if (!api) return;
  const r = await api.approve(dir, digest);
  if (!r.ok) pushExtNotice(tx('esbApproveFailed'));
  if (last) await syncExtSandbox(last);
}
