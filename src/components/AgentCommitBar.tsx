import { useRef, useState } from 'react';
import { Loader2, Sparkles, UploadCloud } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextScm';
import '../i18n/uiTextTheme';
import '../i18n/uiTextAgentWin';
import { aiErrorKey } from '../services/aiCommitButton';
import { useConfirm } from './ConfirmDialog';

interface Props {
  root: string;
  staged: number;
  unstaged: number;
  ahead: number;
  hasRemote: boolean;
  /** Commit/push sonrası git durumunu yenile. */
  onChanged: () => void;
}

type Res = { success: boolean; stderr?: string; skipped?: string[] };

/**
 * Agent Window "Değişiklikler" sekmesinde commit/push: GitHub'a ya da editöre gitmeden. Sahnelenen dosyalar commit edilir
 * (sahne boşsa onayla tüm değişiklikler, gizli dosyalar ana süreçte hariç); mesaj elle ya da yerel yapay zekâyla yazılır.
 * Git işleri ana süreçteki mevcut kanallarla (git:commit, git:commitAll, git:push) yapılır; GitHub bağlı değilse ana süreç reddeder.
 */
export function AgentCommitBar({ root, staged, unstaged, ahead, hasRemote, onChanged }: Props) {
  const api = window.electronAPI;
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState<'' | 'commit' | 'push' | 'ai'>('');
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const aiBusy = useRef(false);
  const { confirm, dialog } = useConfirm();

  const fail = (r: Res) => setNote({ ok: false, text: r.stderr === 'github-required' ? t('agentWinGhConnect') : (r.stderr || t('scmAiFail')).split('\n')[0].slice(0, 160) });

  const push = async (): Promise<boolean> => {
    const r = (await api!.gitPush(root)) as Res;
    if (!r.success) { fail(r); return false; }
    setNote({ ok: true, text: t('gitDone') });
    return true;
  };

  const commit = async (andPush: boolean) => {
    if (!api || busy || !message.trim()) return;
    if (staged === 0 && unstaged === 0) return;
    if (staged === 0 && !(await confirm(t('scmCommitAllConfirm').replace('{n}', String(unstaged))))) return;
    setBusy('commit'); setNote(null);
    try {
      const r = (staged > 0 ? await api.gitCommit(root, message) : await api.gitCommitAll(root, message)) as Res;
      if (!r.success) { fail(r); return; }
      setMessage('');
      setNote({ ok: true, text: t('gitCommitDone') });
      if (andPush && hasRemote) { setBusy('push'); await push(); }
    } catch { setNote({ ok: false, text: t('scmAiFail') }); }
    finally { setBusy(''); onChanged(); }
  };

  const pushOnly = async () => {
    if (!api || busy) return;
    setBusy('push'); setNote(null);
    try { await push(); } catch { setNote({ ok: false, text: t('scmAiFail') }); } finally { setBusy(''); onChanged(); }
  };

  const aiMessage = async () => {
    const ai = api?.ai;
    if (!ai?.commitMessage) return;
    if (aiBusy.current) { void ai.commitMessageCancel?.(); return; }
    if (staged === 0 && unstaged === 0) { setNote({ ok: false, text: t('scmAiNoChanges') }); return; }
    if (message.trim() && !(await confirm(t('scmAiOverwrite')))) return;
    aiBusy.current = true; setBusy('ai'); setNote(null);
    try {
      const r = await ai.commitMessage(root); // model ana süreçte, yalnız yerel Ollama
      if (r.success && r.message) setMessage(r.message);
      else if (r.error !== 'aborted') setNote({ ok: false, text: t(aiErrorKey(r.error)) });
    } catch { setNote({ ok: false, text: t('scmAiFail') }); }
    finally { aiBusy.current = false; setBusy(''); }
  };

  const hasChanges = staged + unstaged > 0;
  if (!hasChanges && !(ahead > 0 && hasRemote)) return null;
  const BTN = 'h-7 px-2 inline-flex items-center justify-center gap-1 rounded-md text-[12px] disabled:opacity-50 motion-press';

  return (
    <div className="mx-3 mb-2 space-y-1.5">
      {hasChanges && (
        <>
          <div className="flex items-center gap-1">
            <input value={message} onChange={(e) => setMessage(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void commit(false); } }}
              placeholder={t('gitCommitPlaceholder')} aria-label={t('gitCommitPlaceholder')} maxLength={2000}
              className="flex-1 min-w-0 h-7 px-2 rounded-md bg-white/[0.05] focus:bg-white/[0.08] outline-none text-[12px] text-zinc-100 placeholder:text-zinc-500" />
            {api?.ai?.commitMessage && (
              <button type="button" onClick={() => void aiMessage()} title={busy === 'ai' ? t('scmAiCancel') : t('scmAiCommit')} aria-label={busy === 'ai' ? t('scmAiCancel') : t('scmAiCommit')}
                className="size-7 shrink-0 flex items-center justify-center rounded-md text-zinc-400 hover:bg-white/10 hover:text-zinc-100 motion-press">
                {busy === 'ai' ? <Loader2 size={13} className="animate-spin" /> : <Sparkles size={13} />}
              </button>
            )}
          </div>
          <div className="flex items-center gap-1">
            <button type="button" onClick={() => void commit(false)} disabled={!!busy || !message.trim()} className={`${BTN} flex-1 bg-white/10 text-zinc-100 hover:bg-white/15`}>
              {busy === 'commit' && <Loader2 size={12} className="animate-spin" />}{t('gitCommit')}
            </button>
            {hasRemote && (
              <button type="button" onClick={() => void commit(true)} disabled={!!busy || !message.trim()} className={`${BTN} flex-1 bg-indigo-500/25 text-indigo-100 hover:bg-indigo-500/35`}>
                {busy === 'push' && <Loader2 size={12} className="animate-spin" />}{t('scmCommitPush')}
              </button>
            )}
          </div>
        </>
      )}
      {!hasChanges && ahead > 0 && hasRemote && (
        <button type="button" onClick={() => void pushOnly()} disabled={!!busy} className={`${BTN} w-full bg-indigo-500/25 text-indigo-100 hover:bg-indigo-500/35`}>
          {busy === 'push' ? <Loader2 size={12} className="animate-spin" /> : <UploadCloud size={13} />}{t('gitPush')} · {ahead}
        </button>
      )}
      {note && <p role={note.ok ? 'status' : 'alert'} className={`text-[11.5px] ${note.ok ? 'text-emerald-400' : 'text-rose-300'}`}>{note.text}</p>}
      {dialog}
    </div>
  );
}
