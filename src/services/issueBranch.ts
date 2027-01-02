// Issue'dan dal adı (GT11): `123-kisa-ad`. Saf işlevler, ağ yok. Ad yalnız küçük ASCII harf/rakam/tire; git ref kurallarına uygun.
const MAP: Record<string, string> = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u', ə: 'e', ß: 'ss', ä: 'a', é: 'e', è: 'e', ñ: 'n' };
export const MAX_BRANCH = 50;

export function issueBranchName(number: number, title: string): string {
  if (!Number.isInteger(number) || number < 1 || number > 1e9) return '';
  const words = String(title ?? '').toLocaleLowerCase('tr').replace(/[\u0300-\u036f]/g, '').replace(/[çğıöşüâîûəßäéèñ]/g, (c) => MAP[c] ?? c)
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const head = String(number);
  const room = MAX_BRANCH - head.length - 1;
  const slug = words.slice(0, room).replace(/-+$/g, '');
  return slug ? `${head}-${slug}` : head;
}

/** Dal adı `123-...` biçimindeyse issue numarası, değilse 0. */
export function issueFromBranch(branch: string | null | undefined): number {
  const m = /^(\d{1,9})(?:-|$)/.exec(String(branch ?? ''));
  return m ? Number(m[1]) : 0;
}

/** PR gövdesine issue'ya atıf ekler (`Refs #N`, kapatmaz); zaten #N geçiyorsa dokunmaz. */
export function withIssueRef(body: string, branch: string | null | undefined): string {
  const n = issueFromBranch(branch);
  if (!n || new RegExp(`#${n}(?!\\d)`).test(body)) return body;
  return (body.trimEnd() ? body.trimEnd() + '\n\n' : '') + `Refs #${n}`;
}
