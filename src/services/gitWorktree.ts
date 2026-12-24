// Çalışma ağacı (worktree) arayüz yardımcıları: önerilen klasör adı ve satır etiketi. Saf işlevler; ağ/dosya erişimi yok.
// Kural: docs/brain/actions/git-github.md (Çalışma ağaçları)

/** Depo klasörünün yanına önerilen klasör: "<depo>-<dal>" (dal adındaki \ / ve boşluk "-" olur). Ayırıcı stili depo yolundan alınır. */
export function suggestWorktreeDir(repo: string, branch: string): string {
  const sep = repo.includes('\\') && !repo.includes('/') ? '\\' : '/';
  const base = repo.replace(/[\\/]+$/, '');
  const slug = branch.trim().replace(/[^A-Za-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
  return `${base}-${slug || 'worktree'}`.split(/[\\/]/).join(sep).replace(/^$/, sep);
}

/** Yolun son bölümü (satırda gösterilen kısa ad). */
export function worktreeName(p: string): string {
  const parts = p.split(/[\\/]+/).filter(Boolean);
  return parts[parts.length - 1] ?? p;
}
