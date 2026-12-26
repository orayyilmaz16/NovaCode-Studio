// İstem ve metin yardımcıları (ai.cjs'den ayrıldı): sistem istemi, proje yönergeleri, düşünme düzeyi, kişiselleştirme,
// açıklama istemi, model çıktısı temizleme (başlık/öneri ayrıştırma). Ağ ve IPC yok; yalnız proje yönergesi dosyası okunur.
// Güvenlik: kullanıcı/model metni beyaz liste ve kontrol karakteri süzgecinden geçer (istem enjeksiyonu ve HTML yok).
// Testler: scripts/tests/ai-persona.test.cjs, ai-insight.test.cjs, debug-ai.test.cjs (ai.cjs `_test` üzerinden).
const path = require('path');
const fs = require('fs');

// ---------- Sistem istemi ----------
// Aranan dosyalar (ilk bulunan kullanılır). NOVA.md: proje hafızası; içeriğin ilk INSTR_MAX karakteri her istekte sağlayıcıya gider (arayüzde dosya adı görünür).
const INSTR_FILES = ['NOVA.md', '.nova/instructions.md', 'AGENTS.md'];
const INSTR_MAX = 8000;
function findProjectInstructions(root) {
  if (!root) return null;
  for (const rel of INSTR_FILES) {
    try {
      const f = path.join(root, rel);
      const st = fs.lstatSync(f);
      if (st.isFile() && !st.isSymbolicLink()) return { rel, file: f, size: st.size };
    } catch { /* yok */ }
  }
  return null;
}
function loadProjectInstructions(root) {
  const hit = findProjectInstructions(root);
  if (!hit) return '';
  try { return `\n\n# Proje yönergeleri (${hit.rel})\n` + fs.readFileSync(hit.file, 'utf8').slice(0, INSTR_MAX); } catch { return ''; }
}
/** Arayüz için: hangi dosya sağlayıcıya gidiyor ve kaç karakteri (içerik DÖNMEZ). */
function describeProjectInstructions(root) {
  const hit = findProjectInstructions(root);
  if (!hit) return null;
  return { file: hit.rel, chars: Math.min(hit.size, INSTR_MAX), truncated: hit.size > INSTR_MAX, max: INSTR_MAX };
}

// ---------- Düşünme seviyesi (mod başına ayar) ----------
// Yerel model (qwen2.5-coder) yerleşik "düşünme modu" sunmaz; seviye sıcaklığı ve sistem istemindeki çalışma biçimini değiştirir.
const THINKING = {
  fast: { temp: { ask: 0.5, agent: 0.3 }, text: 'Düşünme düzeyi: HIZLI. Doğrudan ve kısa yanıtla; gerekmedikçe uzun açıklama yazma.' },
  balanced: { temp: { ask: 0.35, agent: 0.2 }, text: 'Düşünme düzeyi: DENGELİ. Gerekirse kısa bir plan yap, sonra net yanıtla.' },
  deep: {
    temp: { ask: 0.2, agent: 0.1 },
    text: 'Düşünme düzeyi: DERİN. Yanıtlamadan önce sorunu adım adım düşün; uç durumları, olası hataları ve alternatifleri kontrol et; sonra sonucu ve kısa gerekçeyi ver. Düşünce sürecini uzun uzun yazma.',
    agent: 'Derin çalışma: değişiklikten önce ilgili tüm dosyaları oku, etkilenen yerleri ara, sonra değiştir ve mümkünse sonucu doğrula (derleme/test).'
  }
};
const thinkingOf = (x) => THINKING[x] || THINKING.balanced;

// Kullanıcının mod başına özel yönergesi (Ayarlar → Yapay Zekâ): kısa düz metin; sistem istemine eklenir.
function cleanInstructions(x) {
  const t = String(x || '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, 1500);
  return t ? `\n\n# Kullanıcı yönergeleri\n${t}` : '';
}

// Kişiselleştirme: yalnız beyaz listedeki değerler kabul edilir (enjeksiyon yok); profil düz metin, ≤300 karakter.
const PERSONA = {
  style: { concise: 'Çok kısa yanıtla: önce sonuç, gereksiz giriş ve tekrar yok.', balanced: '', detailed: 'Ayrıntılı yanıtla: gerekçeyi, alternatifleri ve olası tuzakları kısaca açıkla.' },
  tone: { friendly: 'Samimi ve destekleyici bir dil kullan.', neutral: '', formal: 'Resmi ve ölçülü bir dil kullan.' },
  level: { beginner: 'Kullanıcı yeni başlıyor: terimleri kısaca açıkla, adım adım ilerle.', intermediate: '', expert: 'Kullanıcı deneyimli: temel bilgileri anlatma, doğrudan teknik ayrıntıya gir.' }
};
function cleanPersona(p) {
  if (!p || typeof p !== 'object') return '';
  const pick = (k) => (Object.prototype.hasOwnProperty.call(PERSONA[k], String(p[k])) ? PERSONA[k][String(p[k])] : '');
  const profile = String(p.profile || '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/\s+/g, ' ').trim().slice(0, 300);
  const rules = [pick('style'), pick('tone'), pick('level')].filter(Boolean);
  if (!rules.length && !profile && !String(p.langNote || '').trim()) return '';
  const langNote = String(p.langNote || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 200);
  return '\n\n# Kişiselleştirme\n' + rules.join(' ') + (profile ? `\nKullanıcı hakkında (tercihlerine uy): ${profile}` : '') + (langNote ? `\nAçık dosyanın diline özel tercih: ${langNote}` : '');
}

// Akıllı başlık + takip önerileri (yerel Ollama, ek istek). Girdi: ilk kullanıcı iletisi (≤600) ve yanıt (≤1200), scrubSecrets'ten geçer.
// Çıktı model tarafından üretilen metindir: JSON ayrıştırılır, kontrol karakteri/satır sonu atılır, uzunluk ve adet sınırlanır.
const INSIGHT_MODEL_RE = /^[A-Za-z0-9][A-Za-z0-9._:\/-]{0,99}$/;
// HTML etiketlerini regex yerine karakter taramasıyla atar (çok karakterli kalıplar yeniden oluşamaz; CodeQL js/incomplete-multi-character-sanitization).
function stripTags(s) {
  let out = '';
  let inTag = false;
  for (const ch of String(s)) {
    if (ch === '<') inTag = true;
    else if (ch === '>' && inTag) inTag = false;
    else if (!inTag) out += ch;
  }
  return out;
}
function cleanLine(x, max) {
  return stripTags(x == null ? '' : x).replace(/[\u0000-\u001f\u007f<>`]/g, ' ').replace(/\s+/g, ' ').replace(/^(?:\d{1,2}[.)]\s+|["'“”‘’\-•*\s])+|["'“”‘’.,;:!\s]+$/g, '').trim().slice(0, max);
}
function parseInsight(text) {
  let obj = null;
  const raw = String(text || '');
  try { obj = JSON.parse(raw); } catch {
    const m = /\{[\s\S]*\}/.exec(raw);
    if (m) { try { obj = JSON.parse(m[0]); } catch { /* geçersiz */ } }
  }
  if (!obj || typeof obj !== 'object') return null;
  const t0 = cleanLine(obj.title, 60);
  const title = ECHO_RE.test(t0) ? '' : t0;
  const followups = (Array.isArray(obj.followups) ? obj.followups : []).map((f) => cleanLine(f, 80)).filter((f) => f.length >= 3 && !ECHO_RE.test(f));
  const uniq = [...new Set(followups)].slice(0, 3);
  if (!title && !uniq.length) return null;
  return { title, followups: uniq };
}

const EXPLAIN_MAX_CONTEXT = 6000;
const EXPLAIN_LANGS = { tr: 'Türkçe', en: 'English', de: 'Deutsch', ru: 'русский', ar: 'العربية', es: 'español', fr: 'français', az: 'azərbaycanca' };
// Küçük yerel modeller için kısa, yapılandırılmış yönerge: neden, nerede, nasıl düzeltilir. Uydurma yasak.
const CODE_ASK = {
  'code-explain': 'Verilen kod parçasını açıkla: ne yapar, nasıl çalışır, dikkat edilecek noktalar. Kısa ve sade anlat.',
  'code-simplify': 'Verilen kod parçasını davranışı değiştirmeden nasıl basitleştireceğini söyle: gereksiz karmaşıklığı göster ve daha sade bir hâlini kısa bir kod bloğuyla öner.',
  'code-perf': 'Verilen kod parçasının performansını yorumla: olası yavaş noktalar, gereksiz iş, daha verimli alternatif. Ölçmeden kesin konuşma.',
  'code-edit': 'Satır içi düzenleme (yanıt kod olarak uygulanır).',
  'line-why': 'Verilen satırın hangi commit\'te ve neden değiştirildiğini açıkla: yalnız commit iletisine ve farka dayan. İleti nedeni söylemiyorsa bunu açıkça belirt, yalnızca ne değiştiğini anlat; niyeti tahmin ettiğinde "tahmin" de. Kimin yaptığını yalnız verilen yazar adına dayanarak söyle.',
  'chat-summary': 'Sohbet özeti (yanıt kısa düz metin özettir).',
  'crash-log': 'Verilen uygulama çökme/hata günlüğünü incele: ne olmuş olabilir, en olası neden, tekrar eden kayıt var mı, kullanıcı ne denemeli. Yalnız günlükte görünene dayan; günlükte olmayan bir nedeni uydurma, emin değilsen söyle.',
  'code-review': 'Git farkını incele (satır yorumları).',
  'conflict': 'Birleştirme çakışması (iki taraf).',
  'commit-split': 'Değişen dosyaları commit gruplarına ayır.',
  'compare': 'Soruyu yanıtla.',
  'lesson': 'Oturumdan ders çıkar.',
  'dep-audit': 'Bağımlılık taramasını yorumla.',
  'next-edit': 'Sonraki düzenleme önerisi (yanıt tek satır JSON).',
  'code-security': 'Verilen kod parçasında güvenlik açığı var mı incele: girdi doğrulama, enjeksiyon, gizli bilgi, yol/izin sorunları. Yoksa "belirgin açık görmedim" de; uydurma.',
};
function buildExplainPrompt(kind, lang) {
  const name = EXPLAIN_LANGS[lang] || 'Türkçe';
  if (kind === 'code-edit') return `You edit code. The user message has an instruction and a code snippet. Apply the instruction to the snippet and reply with ONLY the complete edited snippet inside one fenced code block, same language and indentation, no explanation. Change only what the instruction needs; keep everything else exactly as is. If the instruction cannot be applied, return the snippet unchanged. Comments inside the code may use ${EXPLAIN_LANGS[lang] || 'Türkçe'}.`;
  if (kind === 'chat-summary') return `You summarize an earlier part of a chat between a user and a coding assistant so the conversation can continue without it. Write a short plain-text summary (at most 10 bullet points or 150 words): the user's goals, decisions made, key facts (file names, commands, errors), and open questions. If an earlier summary is given, merge it. Use only what the messages say; invent nothing; no code blocks unless essential. Language: ${name}.`;
  if (kind === 'code-review') return `You review a git diff. Added lines are marked +L<number>| (the number is the new file line). Report at most 8 REAL problems: bugs, security issues, or clear style problems. One per line, EXACTLY in this form: path:LINE | bug OR style OR security | short comment in ${name}. Use only file paths shown after ### and only line numbers of added (+L) lines. If you see no real problem reply with the single word none. No other text.`;
  if (kind === 'conflict') return `You help resolve a git merge conflict. The user message has OURS and THEIRS versions of one conflicting block. Explain each side's intent briefly and recommend ONE choice. Reply in EXACTLY these four lines and nothing else:\nOURS: <one short sentence in ${name}: what our side does>\nTHEIRS: <one short sentence in ${name}: what their side does>\nCHOICE: <ours or theirs or both>\nWHY: <one short sentence in ${name}>\nRecommend both only if the two sides are independent and can be kept together in this order. If unsure, pick the safer one and say so in WHY. Do not invent code.`;
  if (kind === 'lesson') return `You read a log of a coding-agent chat session that failed, was cancelled or went badly. Write 2 to 5 short lessons for next time, one line each, each line starting with a dash: what was tried, what did NOT work, and what to do instead (commands, file names, pitfalls). Only use facts visible in the log; never invent. No secrets, tokens or personal data. Language: ${lang || 'the log language'}. Reply with only the bullet lines.`;
  if (kind === 'next-edit') return 'You predict the next edit in a code file. The user message says the user just replaced a fragment OLD with NEW on one line, then shows numbered lines of the file. Find the single most likely OTHER line (not the edited one) where the same kind of change is needed, even if the identifier differs (e.g. a related variable, a plural/singular, a camelCase/snake_case sibling). Reply with ONLY one line of JSON: {"line": <line number>, "old": "<exact existing fragment on that line>", "new": "<its replacement>"} or {"line": 0} if nothing is clearly needed. old must occur verbatim on that line; both at most 60 characters. No explanation.';
  if (kind === 'dep-audit') return `You read a summary of npm audit findings (one package per line). Write a short plan in at most 10 lines: first one sentence on the overall risk; then numbered upgrade steps ordered by severity, preferring non-breaking (minor/patch) fixes first; mark steps that are semver-major as BREAKING and say what to check. Transitive packages are fixed by upgrading their direct parent. Only use packages from the list; never invent versions. Never suggest "npm audit fix --force". Language: ${lang || 'the question language'}.`;
  if (kind === 'compare') return `You are a concise coding assistant. Answer the user's question directly in at most 12 short lines. Plain text, code only when needed. Reply in the user's language (${lang || 'the question language'}).`;
  if (kind === 'commit-split') return `You split a large set of changed files into 2 to 5 logical git commits. The user message lists changed files, one per line: a status letter then the path. Group files that belong to one purpose (a feature, a fix, tests for it, docs, config). Reply with ONLY this format, nothing else:\nGROUP: <conventional commit subject, lowercase type, in English, max 70 chars>\n- <path exactly as listed>\n- <path>\nGROUP: ...\nUse each path at most once and only paths from the list. Do not invent paths. Subject language: English. Never put everything in one group unless the files truly belong together.`;
  if (CODE_ASK[kind]) return `Sen deneyimli bir kod inceleme yardımcısısın. ${CODE_ASK[kind]} Yalnız verilen koda dayan; bilmediğini uydurma. Dil: ${name}. En çok 6 kısa madde ya da kısa paragraf; gereksiz giriş yazma.`;
  const what = kind === 'test'
    ? 'Başarısız testlerin çıktısını incelersin: her başarısızlığın olası nedenini ve düzeltme yolunu söyle.'
    : 'Hata ayıklayıcının durduğu anı (kesme noktası/hata, çağrı yığını, yerel değişkenler, konsol) incelersin: neden bu noktada olduğunu, şüpheli değişken veya satırı ve ne denemesi gerektiğini söyle.';
  return `Sen deneyimli bir hata ayıklama yardımcısısın. ${what} Yalnız verilen bilgiye dayan; bilmediğini uydurma, emin değilsen "emin değilim" de. Dil: ${name}. En çok 6 kısa madde: Neden, Nerede, Çözüm başlıkları altında. Gereksiz giriş yazma.`;
}
// Model çıktısı: kontrol karakterleri atılır, uzunluk sınırlanır (renderer düz metin gösterir)
const cleanExplain = (s) => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').replace(/\r\n/g, '\n').trim().slice(0, 3000);
const isTinyModel = (name) => {
  const mm = /(?:^|[:\-_ ])(\d+(?:\.\d+)?)b(?:$|[\-_:.])/i.exec(String(name));
  return !!mm && parseFloat(mm[1]) <= 1.5;
};
// Yer tutucu/yönerge yankısı: model istem metnini geri yazdıysa sonuç sayılmaz
const ECHO_RE = /sözcüklük|sohbet başlığı|devam sorusu|sorabileceği|^\.{3}$|^…$/i;

function buildSystem({ root, lang, agent, project, extra = '', thinking, autonomy }) {
  const th = thinkingOf(thinking);
  // Otonomi: edits = düzenlemeler onaysız; auto = ek olarak güvenli derleme/test komutları onaysız (bkz. isSafeCommand)
  // Küçük yerel modeller için somut, adım adım yönerge (komut listesi vermek modeli dosyalarda komut aramaya itiyordu)
  const auto = autonomy === 'auto' || autonomy === 'edits'
    ? ' OTONOM ÇALIŞ: görevi bitirene kadar kendin ilerle, kullanıcıya hangi komutu veya dosyayı istediğini SORMA (yalnız gerçekten belirsizse tek kısa soru).'
      + (autonomy === 'auto'
        ? ' Derleme/test adımları: 1) read_file ile package.json oku ve "scripts" bölümünden build/test komutunu bul (package.json yoksa: Cargo.toml → "cargo build", go.mod → "go build ./...", .csproj → "dotnet build", pyproject.toml/pytest → "pytest"). 2) Komutu ARAMA, doğrudan run_command ile ÇALIŞTIR (örn. "npm run build"). Bu tür derleme/test komutları onaysız çalışır. 3) Çıktıda hata varsa hata mesajındaki dosyayı read_file ile oku ve replace_in_file ile düzelt. 4) Aynı komutu yeniden çalıştır; başarılı olana kadar 3-4. adımları tekrarla. 5) Sonunda ne yaptığını iki cümleyle özetle. Her komutu ayrı çağır (&&, |, ; kullanma). package.json veya yapı betiklerini değiştirirsen sonraki komut onay ister.'
        : ' Dosya düzenlemeleri onaysızdır; komut çalıştırmak için onay gerekir.')
    : '';
  const langName = { tr: 'Türkçe', en: 'English', de: 'Deutsch', ru: 'русский', ar: 'العربية', es: 'español', fr: 'français', az: 'azərbaycanca' }[lang] || 'Türkçe';
  // Türkçe duyarlılığı: doğal dil, dikteyle gelen hatalı yazımı anlama, teknik terim dengesi
  const trNote = lang === 'tr' ? [
    'TÜRKÇE KURALLARI: Doğal, akıcı ve doğru Türkçe yaz (ünlü uyumu, ekler, noktalama; ç ğ ı İ ö ş ü harflerini eksiksiz kullan). Çeviri kokan kalıplardan kaçın, kısa ve net cümleler kur. Kullanıcı "sen" diyorsa sen, "siz" diyorsa siz de. Kod, komut ve dosya adlarını olduğu gibi bırak; yaygın teknik terimleri (commit, branch, API, bileşen, fonksiyon) gerektiğinde İngilizce kullan.',
    'Kullanıcının mesajı sesli dikteyle yazılmış olabilir: noktalama, büyük/küçük harf ve ses benzerliğinden doğan yanlış sözcükleri (örn. "komit" = commit, "riakt" = React, "tayp skript" = TypeScript) bağlama göre anla. Emin değilsen tek kısa soruyla netleştir, tahmin yürütüp kod değiştirme.'
  ] : [];
  return [
    'Sen NovaCode Studio kod editörünün yapay zekâ asistanısın. Kısa, net ve doğru yanıt ver; emin olmadığını kesinmiş gibi sunma.',
    `Kullanıcının arayüz dili: ${langName}. Aksi istenmedikçe bu dilde yanıtla. Kodu uygun dil etiketli kod bloğuna koy.`,
    ...trNote,
    th.text + (agent && th.agent ? ' ' + th.agent : '') + (agent ? auto : ''),
    root ? `Çalışma klasörü: ${path.basename(root)}` : 'Açık çalışma klasörü yok.',
    agent
      ? 'AGENT modundasın: görevi bitirmek için araçları kullan (önce oku/ara, sonra değiştir). Değişikliklerden önce ilgili dosyayı oku. Çok satırlı değişiklikte edit_lines aracını (read_file çıktısındaki satır numaralarıyla), tek benzersiz metin değişikliğinde replace_in_file aracını kullan; düzenlemeden sonra dönen satırlarla sonucu kontrol et. Yazma ve komut araçları kullanıcı onayı ister; reddedilirse alternatif öner. Bitirince ne yaptığını kısaca özetle.'
      : 'ASK modundasın: araç yok; verilen bağlamdan yanıtla ve gerekirse kod öner.',
    'Gizli bilgileri (anahtar, token, şifre) yanıtlarında tekrar etme; .env gibi dosyalara dokunma.'
  ].join('\n') + project + extra;
}

module.exports = {
  findProjectInstructions, loadProjectInstructions, describeProjectInstructions, THINKING, thinkingOf, cleanInstructions, PERSONA, cleanPersona,
  INSIGHT_MODEL_RE, stripTags, cleanLine, parseInsight, ECHO_RE, isTinyModel,
  EXPLAIN_MAX_CONTEXT, EXPLAIN_LANGS, CODE_ASK, buildExplainPrompt, cleanExplain, buildSystem,
};
