// Sürüm notu taslağı (GT12): son etiketten beri commit konularını Conventional Commits türüne göre gruplar. Saf, ağ yok.
// Konu metni olduğu gibi alınır (çeviri/uydurma yok); taslak kullanıcı tarafından gözden geçirilip düzenlenir. Rakam/etki iddiası eklenmez.
export type Lang = 'tr' | 'en';
const GROUPS: { id: string; types: string[]; h: Record<Lang, string> }[] = [
  { id: 'breaking', types: [], h: { tr: 'Uyumsuz değişiklikler', en: 'Breaking changes' } },
  { id: 'feat', types: ['feat'], h: { tr: 'Yeni özellikler', en: 'New features' } },
  { id: 'fix', types: ['fix'], h: { tr: 'Düzeltmeler', en: 'Fixes' } },
  { id: 'improve', types: ['perf', 'refactor', 'improve', 'style'], h: { tr: 'İyileştirmeler', en: 'Improvements' } },
  { id: 'docs', types: ['docs'], h: { tr: 'Belgeler', en: 'Documentation' } },
  { id: 'other', types: ['chore', 'build', 'ci', 'test', 'revert'], h: { tr: 'Diğer', en: 'Other' } },
];
const RE = /^(\w+)(?:\(([^)]*)\))?(!)?:\s*(.+)$/;
export const MAX_SUBJECTS = 300;

export function draftReleaseNotes(subjects: string[], lang: Lang, version = ''): string {
  const by = new Map<string, string[]>();
  for (const raw of (Array.isArray(subjects) ? subjects : []).slice(0, MAX_SUBJECTS)) {
    const s = String(raw ?? '').replace(/[\r\n\u0000]/g, ' ').trim().slice(0, 200);
    if (!s || /^merge\b/i.test(s)) continue;
    const m = RE.exec(s);
    let gid = 'other'; let text = s;
    if (m) {
      const type = m[1].toLowerCase();
      text = (m[2] ? `**${m[2]}:** ` : '') + m[4];
      gid = m[3] ? 'breaking' : GROUPS.find((g) => g.types.includes(type))?.id ?? 'other';
    }
    if (!by.has(gid)) by.set(gid, []);
    by.get(gid)!.push(text);
  }
  const out: string[] = [version ? `## ${version}` : '## ' + (lang === 'tr' ? 'Sürüm notları (taslak)' : 'Release notes (draft)'), ''];
  for (const g of GROUPS) {
    const items = by.get(g.id);
    if (!items?.length) continue;
    out.push(`### ${g.h[lang]}`, ...items.map((i) => `- ${i}`), '');
  }
  return out.length > 2 ? out.join('\n').trimEnd() + '\n' : '';
}
