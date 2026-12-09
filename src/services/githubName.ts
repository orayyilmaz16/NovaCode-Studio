import type { GithubProfile } from '../types';

/** Yalnız ilk ad (ilk sözcük); kullanıcı adı (login) arayüzde gösterilmez. Ad yoksa boş döner. */
export const firstName = (p: GithubProfile | null) => (p?.name ?? '').trim().split(/\s+/)[0] ?? '';
