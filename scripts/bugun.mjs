#!/usr/bin/env node
// `npm run bugun`: tek komutta proje durumu (yalnız okur): dal, açık PR/issue, son CI koşusu, son etiket, açık iş sayısı.
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
const run = (cmd, args) => { try { return execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return ''; } };
const gh = (args) => run('gh', args);
const dal = run('git', ['rev-parse', '--abbrev-ref', 'HEAD']);
const kirli = run('git', ['status', '--porcelain']).split('\n').filter(Boolean).length;
const etiket = run('git', ['describe', '--tags', '--abbrev=0']);
let acik = 0;
try {
  for (const f of readdirSync('durum.d')) {
    const t = readFileSync(`durum.d/${f}`, 'utf8');
    if (/A[çÇ]ık(?:\s+i[şŞ](?:ler)?)?\s*:\s*(?!yok\b|—)\S/u.test(t)) acik++;
  }
} catch { /* durum.d yok */ }
const pr = gh(['pr', 'list', '--state', 'open', '--json', 'number', '--jq', 'length']);
const issue = gh(['issue', 'list', '--state', 'open', '--json', 'number', '--jq', 'length']);
const ci = gh(['run', 'list', '--branch', 'main', '--limit', '1', '--json', 'conclusion,workflowName', '--jq', '.[0] | "\\(.workflowName): \\(.conclusion)"']);
const kv = (k, v) => console.log(`${k.padEnd(18)} ${v || 'bilinmiyor (gh yok ya da oturum açık değil)'}`);
kv('Dal', `${dal}${kirli ? ` (${kirli} değişiklik)` : ''}`);
kv('Son etiket', etiket);
kv('Açık PR', pr);
kv('Açık issue', issue);
kv('Son main CI', ci);
kv('Açık iş (devir)', String(acik));
