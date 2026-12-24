import React, { useEffect, useRef, useState } from 'react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextDev';
import '../i18n/uiTextEdNav';
import { useFocusTrap } from '../services/useFocusTrap';
import { checkImportText, downloadJson, exportNeedsConfirm, MAX_IMPORT_BYTES, snippetsExportName } from '../services/snippetsIo';
import { hasSecret } from '../services/secretScan';
import { mergeDraft, type SnippetEntry } from '../services/snippetFromSelection';

type Scope = 'user' | 'workspace';

const SAMPLE = `{
  "Log": {
    "prefix": "clg",
    "body": ["console.log($1);", "$0"],
    "description": "console.log",
    "language": "javascript"
  }
}
`;

/** Snippet ekle/düzenle: genel dosya (userData) veya çalışma klasörü .nova/snippets.json. Doğrulama ana süreçte yapılır. */
export const SnippetsEditor: React.FC<{ hasFolder: boolean; onSaved: () => void; onClose: () => void; draft?: { name: string; entry: SnippetEntry } | null }> = ({ hasFolder, onSaved, onClose, draft }) => {
  const api = window.electronAPI?.snippets;
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(ref, true, onClose);
  const [scope, setScope] = useState<Scope>('user');
  const [text, setText] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const [armed, setArmed] = useState(false); // gizli değer uyarısı gösterildi: ikinci tıklama dışa aktarır
  const secret = hasSecret(text);
  useEffect(() => { setArmed(false); }, [text]);

  useEffect(() => {
    setMsg(null);
    if (!api) return;
    if (scope === 'workspace' && !hasFolder) { setText(''); setMsg({ ok: false, text: t('snNoFolder') }); return; }
    let live = true;
    void api.read(scope).then((r) => {
      if (!live) return;
      const base = r.success ? (r.text?.trim() ? r.text : SAMPLE) : '';
      setText(draft && r.success ? mergeDraft(base, draft.name, draft.entry, SAMPLE) : base); // editörden gelen taslak: mevcut parçalara eklenir, Kaydet'e basılana dek yazılmaz
    });
    return () => { live = false; };
  }, [api, scope, hasFolder, draft]);

  const save = async () => {
    if (!api || busy) return;
    setBusy(true);
    try {
      const r = await api.save(scope, text);
      if (r.success) {
        setMsg({ ok: true, text: t('snSaved').replace('{n}', String(r.count ?? 0)) });
        onSaved();
      } else if (r.error === 'no-folder') setMsg({ ok: false, text: t('snNoFolder') });
      else if (r.error === 'invalid') setMsg({ ok: false, text: t('snInvalid').replace('{e}', (r.errors ?? []).slice(0, 3).join(', ')) });
      else setMsg({ ok: false, text: t('snFailed') });
    } finally {
      setBusy(false);
    }
  };

  const exportJson = () => {
    if (!text.trim()) return;
    if (exportNeedsConfirm(secret, armed)) { setArmed(true); setMsg({ ok: false, text: t('ednSnSecret') }); return; } // gizli değer olabilir: önce uyar, ikinci tıklamada indir
    downloadJson(text, snippetsExportName(scope));
  };
  const importFile = async (f: File | undefined) => {
    if (!f) return;
    if (f.size > MAX_IMPORT_BYTES) { setMsg({ ok: false, text: t('snImportBig') }); return; }
    const r = checkImportText(await f.text());
    if (r.ok) { setText(r.text); setMsg(hasSecret(r.text) ? { ok: false, text: t('ednSnSecret') } : { ok: true, text: t('snImported') }); }
    else setMsg({ ok: false, text: t(r.error === 'too-large' ? 'snImportBig' : 'snImportBad') });
  };
  const scopeBtn = (id: Scope, label: string) => (
    <button onClick={() => setScope(id)} className={`motion-fade px-3 h-7 rounded text-[12px] ${scope === id ? 'bg-zinc-800 text-zinc-100' : 'text-zinc-400 hover:text-zinc-200'}`}>{label}</button>
  );

  return (
    <div className="app-no-drag fixed inset-0 z-[200] flex items-center justify-center bg-black/65 p-4 animate-editor-in">
      <div ref={ref} role="dialog" aria-modal="true" aria-label={t('snTitle')} className="animate-dialog flex max-h-[85vh] w-[min(640px,100%)] flex-col rounded-xl border border-nv-border bg-nv-editor p-5 text-zinc-300">
        <h2 className="mb-1 text-[15px] font-medium text-zinc-100">{t('snTitle')}</h2>
        <p className="mb-3 text-[12px] leading-relaxed text-zinc-500">{t('snHint')}</p>
        <div className="mb-2 flex flex-wrap gap-1">
          {scopeBtn('user', t('snScopeUser'))}
          {scopeBtn('workspace', t('snScopeWorkspace'))}
        </div>
        <textarea
          data-autofocus
          value={text}
          onChange={(e) => { setText(e.target.value); setMsg(null); }}
          spellCheck={false}
          dir="ltr"
          disabled={!api || (scope === 'workspace' && !hasFolder)}
          className="min-h-[240px] flex-1 resize-none rounded border border-nv-border bg-nv-side p-3 font-mono text-[12px] leading-relaxed text-zinc-200 outline-none focus:border-zinc-500"
        />
        {secret && !msg && <p className="mt-2 text-[12px] text-amber-300">{t('ednSnSecret')}</p>}
        <div className="mt-3 flex items-center justify-end gap-2">
          {msg && <span className={`me-auto text-[12px] ${msg.ok ? 'text-zinc-400' : 'text-red-400'}`} role="status">{msg.text}</span>}
          <input ref={fileRef} type="file" accept=".json,application/json" hidden aria-label={t('snImport')} onChange={(e) => { void importFile(e.target.files?.[0]); e.target.value = ''; }} />
          <button className="btn-ghost" disabled={!api || (scope === 'workspace' && !hasFolder)} onClick={() => fileRef.current?.click()}>{t('snImport')}</button>
          <button className="btn-ghost" disabled={!text.trim()} onClick={exportJson}>{t('snExport')}</button>
          <button className="btn-ghost" onClick={onClose}>{t('snClose')}</button>
          <button className="btn-primary" disabled={busy || !api || (scope === 'workspace' && !hasFolder)} onClick={() => void save()}>{t('snSave')}</button>
        </div>
      </div>
    </div>
  );
};
