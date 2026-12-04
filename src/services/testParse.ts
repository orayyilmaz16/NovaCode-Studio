// Test çıktısı özeti: terminal çıktısından (ANSI temizlenmiş) Jest, Vitest, Node test runner ve pytest özet satırlarını okur.
// Yalnız özet sayılarını ve başarısız test adlarını çıkarır; kod/içerik hiçbir yere gönderilmez.
export interface TestSummary {
  runner: 'jest' | 'vitest' | 'node' | 'pytest' | 'generic';
  passed: number;
  failed: number;
  skipped: number;
  total: number;
  /** saniye */
  duration?: number;
  failures: string[];
}

// eslint-disable-next-line no-control-regex
const ANSI = /\u001b\[[0-9;?]*[ -/]*[@-~]|\u001b\][^\u0007]*\u0007/g;
export const stripAnsi = (s: string) => s.replace(ANSI, '').replace(/\r(?!\n)/g, '\n');

const num = (v: string | undefined) => (v ? Number(v) : 0);
const lastMatch = (re: RegExp, text: string): RegExpExecArray | null => {
  let m: RegExpExecArray | null = null;
  const g = new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g');
  for (let x = g.exec(text); x; x = g.exec(text)) m = x;
  return m;
};

function failuresOf(text: string): string[] {
  const out: string[] = [];
  const re = /^[ \t]*(?:✕|×|✗|✖|FAIL|not ok \d+ -|●)[ \t]+(.{2,160})$/gm;
  for (let m = re.exec(text); m && out.length < 30; m = re.exec(text)) {
    const name = m[1].replace(/\s+\(\d+(\.\d+)?\s*m?s\)$/, '').trim();
    if (name && !out.includes(name)) out.push(name);
  }
  return out;
}

/** Çıktının sonundaki en güncel özeti döndürür; özet satırı yoksa null (test hâlâ çalışıyor olabilir). */
export function parseTestOutput(raw: string): TestSummary | null {
  const text = stripAnsi(raw.length > 400_000 ? raw.slice(-400_000) : raw);

  // Node test runner: "ℹ tests 6 / ℹ pass 5 / ℹ fail 1 / ℹ skipped 0 / ℹ duration_ms 123.4"
  const nTests = lastMatch(/^[ \t]*ℹ[ \t]+tests[ \t]+(\d+)/m, text);
  if (nTests) {
    const pass = lastMatch(/^[ \t]*ℹ[ \t]+pass[ \t]+(\d+)/m, text);
    const fail = lastMatch(/^[ \t]*ℹ[ \t]+fail[ \t]+(\d+)/m, text);
    const skip = lastMatch(/^[ \t]*ℹ[ \t]+skipped[ \t]+(\d+)/m, text);
    const dur = lastMatch(/^[ \t]*ℹ[ \t]+duration_ms[ \t]+([\d.]+)/m, text);
    return { runner: 'node', passed: num(pass?.[1]), failed: num(fail?.[1]), skipped: num(skip?.[1]), total: num(nTests[1]), duration: dur ? Number(dur[1]) / 1000 : undefined, failures: failuresOf(text) };
  }

  // Jest: "Tests:       1 failed, 2 skipped, 5 passed, 8 total" (+ "Time:        1.234 s")
  const jest = lastMatch(/^Tests:[ \t]+(.+?)[ \t]+total\b/m, text);
  if (jest) {
    const part = (w: string) => num(new RegExp(`(\\d+) ${w}`).exec(jest[1])?.[1]);
    const total = num(/(\d+)$/.exec(jest[0].replace(/[ \t]+total\b.*/, ''))?.[1]) || part('passed') + part('failed') + part('skipped');
    const time = lastMatch(/^Time:[ \t]+([\d.]+)[ \t]*s/m, text);
    return { runner: 'jest', passed: part('passed'), failed: part('failed'), skipped: part('skipped') + part('todo'), total, duration: time ? Number(time[1]) : undefined, failures: failuresOf(text) };
  }

  // Vitest: "Tests  1 failed | 5 passed | 1 skipped (7)" (+ "Duration  1.23s")
  const vt = lastMatch(/^[ \t]*Tests[ \t]+(.+?)[ \t]*\((\d+)\)/m, text);
  if (vt) {
    const part = (w: string) => num(new RegExp(`(\\d+) ${w}`).exec(vt[1])?.[1]);
    const dur = lastMatch(/^[ \t]*Duration[ \t]+([\d.]+)(ms|s)/m, text);
    return { runner: 'vitest', passed: part('passed'), failed: part('failed'), skipped: part('skipped') + part('todo'), total: num(vt[2]), duration: dur ? Number(dur[1]) / (dur[2] === 'ms' ? 1000 : 1) : undefined, failures: failuresOf(text) };
  }

  // pytest: "=== 1 failed, 5 passed, 2 skipped in 0.12s ===" ya da "5 passed in 0.03s"
  const py = lastMatch(/^=*[ \t]*((?:\d+ (?:failed|passed|skipped|error|errors|xfailed|xpassed|warnings?)(?:, )?)+)[ \t]+in[ \t]+([\d.]+)s/m, text);
  if (py) {
    const part = (w: string) => num(new RegExp(`(\\d+) ${w}`).exec(py[1])?.[1]);
    const failed = part('failed') + part('errors?');
    return { runner: 'pytest', passed: part('passed'), failed, skipped: part('skipped'), total: part('passed') + failed + part('skipped'), duration: Number(py[2]), failures: failuresOf(text) };
  }
  return null;
}

/** package.json / görev adından test betiği mi? (test, test:unit, vitest, jest, e2e, spec, coverage, pytest) */
export const isTestTask = (label: string) => /(^|[\s:/_-])(test|tests|vitest|jest|mocha|spec|e2e|coverage|pytest|unittest)([\s:/_-]|$)/i.test(label);

// ---------- Canlı ayrıştırma (Test paneli): akan çıktıdan test başına durum ----------
export type LiveStatus = 'pass' | 'fail' | 'skip';
export interface LiveTest { name: string; status: LiveStatus }

const TIME_TAIL = /\s+\(\d+(?:\.\d+)?\s*m?s\)\s*$|\s+\d+(?:\.\d+)?\s*ms\s*$/;
// Geçti: ✓ ✔ √ ad · "ok   ad" (iki+ boşluk) · TAP "ok 3 - ad"
const PASS_LINE = /^[ \t]*(?:[✓✔√]|ok(?:[ \t]{2,}|[ \t]+\d+[ \t]+-[ \t]+))[ \t]*(.{2,160})$/;
// Kaldı: ✕ × ✗ ✖ · FAIL/FAILED ad · TAP "not ok 3 - ad"
const FAIL_LINE = /^[ \t]*(?:[✕×✗✖]|FAIL(?:ED)?\b|not ok(?:[ \t]+\d+[ \t]+-)?)[ \t]+(.{2,160})$/;
// Atlandı: ○ ↓ ⊘ · SKIP/SKIPPED ad
const SKIP_LINE = /^[ \t]*(?:[○↓⊘]|SKIP(?:PED)?\b)[ \t]+(.{2,160})$/;
// pytest: "tests/a.py::test_x PASSED  [ 50%]"
const PYTEST_LINE = /^(\S+::\S+)[ \t]+(PASSED|FAILED|SKIPPED|ERROR|XFAIL|XPASS)\b/;

function classify(line: string): LiveTest | null {
  const py = PYTEST_LINE.exec(line);
  if (py) return { name: py[1], status: py[2] === 'PASSED' || py[2] === 'XPASS' ? 'pass' : py[2] === 'SKIPPED' || py[2] === 'XFAIL' ? 'skip' : 'fail' };
  const clean = (n: string) => { const x = n.replace(TIME_TAIL, '').trim(); return x.includes('::') ? x.replace(/[ \t]+-[ \t]+\S.*$/, '') : x; }; // pytest özeti: "yol::ad - mesaj"
  let m = FAIL_LINE.exec(line);
  if (m) return { name: clean(m[1]), status: 'fail' };
  m = SKIP_LINE.exec(line);
  if (m) return { name: clean(m[1]), status: 'skip' };
  m = PASS_LINE.exec(line);
  if (m) {
    const name = clean(m[1]);
    return /#\s*skip\b/i.test(name) ? { name: name.replace(/\s*#\s*skip.*$/i, ''), status: 'skip' } : { name, status: 'pass' };
  }
  return null;
}

/** Çıktıdaki test satırlarını sırayla verir (aynı ad tekrar ederse son durum geçerli; en çok 2000 test). */
export function liveTests(raw: string): LiveTest[] {
  const text = stripAnsi(raw.length > 600_000 ? raw.slice(-600_000) : raw);
  const order: string[] = [];
  const map = new Map<string, LiveStatus>();
  for (const line of text.split('\n')) {
    const t = classify(line.replace(/\r$/, ''));
    if (!t || !t.name) continue;
    if (!map.has(t.name)) { if (order.length >= 2000) continue; order.push(t.name); }
    map.set(t.name, t.status);
  }
  return order.map((name) => ({ name, status: map.get(name) as LiveStatus }));
}

export const countLive = (tests: LiveTest[]) => ({
  passed: tests.filter((x) => x.status === 'pass').length,
  failed: tests.filter((x) => x.status === 'fail').length,
  skipped: tests.filter((x) => x.status === 'skip').length
});

/** Başarısız testin altındaki ayrıntı satırları (sonraki test satırına ya da çift boş satıra kadar, en çok 16 satır / 1500 karakter). */
export function failureSnippet(raw: string, name: string): string {
  const lines = stripAnsi(raw.length > 600_000 ? raw.slice(-600_000) : raw).split('\n');
  const i = lines.findIndex((l) => { const c = classify(l.replace(/\r$/, '')); return !!c && c.status === 'fail' && c.name === name; });
  if (i < 0) return '';
  const out: string[] = [];
  let blank = 0;
  for (let k = i + 1; k < lines.length && out.length < 16; k++) {
    const l = lines[k].replace(/\r$/, '');
    if (classify(l)) break;
    if (l.trim() === '') { if (++blank >= 2) break; } else blank = 0;
    out.push(l);
  }
  return out.join('\n').replace(/\s+$/, '').slice(0, 1500);
}

/** Koşu bitince nihai özet: runner özeti varsa o; yoksa satırlardan (generic). `exitCode` ≠ 0 ve kaldı yoksa çökme sayılır. */
export function finalSummary(raw: string, exitCode: number): TestSummary & { crashed: boolean } {
  const base = parseTestOutput(raw);
  const tests = liveTests(raw);
  const c = countLive(tests);
  const s: TestSummary = base ?? { runner: 'generic', passed: c.passed, failed: c.failed, skipped: c.skipped, total: tests.length, failures: tests.filter((x) => x.status === 'fail').map((x) => x.name) };
  const failures = s.failures.length ? s.failures : tests.filter((x) => x.status === 'fail').map((x) => x.name);
  return { ...s, failures, crashed: exitCode !== 0 && s.failed === 0 && failures.length === 0 };
}
