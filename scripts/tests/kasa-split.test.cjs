// scripts/kasa-split.mjs applySplit: bölüm gövdesi aynen taşınır, ana notta başlık + işaretçi kalır, ayrıntı notu parent ön yazısı alır.
const assert = require("assert");
const path = require("path");
const { pathToFileURL } = require("url");
const ok = (c, m) => { assert.ok(c, m); console.log("ok   " + m); };
(async () => {
  const { applySplit } = await import(pathToFileURL(path.join(__dirname, "..", "kasa-split.mjs")).href);
  const body = "satır ".repeat(400);
  const text = `---\naction: demo\n---\n# Demo\n\n## Kalır\nkısa\n\n## Taşınır (01.01.2026)\n${body}\nikinci satır\n\n## Son\nbitiş\n`;
  const plan = { name: "demo", move: [{ title: "Taşınır (01.01.2026)", target: "docs/brain/details/demo-tasinir.md" }] };
  const r = applySplit(text, plan, "30.12.2026");
  ok(r.files.length === 1 && r.files[0].content.startsWith("---\ntype: ayrinti\nparent: demo\n") && r.files[0].content.includes("ikinci satır"), "ayrıntı notu parent ön yazısı alır ve gövdeyi taşır");
  ok(r.parent.includes("## Taşınır (01.01.2026)\nAyrıntı: [[details/demo-tasinir|") && !r.parent.includes("ikinci satır"), "ana notta başlık ve işaretçi kalır, gövde yoktur");
  ok(r.parent.includes("## Kalır\nkısa") && r.parent.includes("## Son\nbitiş"), "komşu bölümler dokunulmadan kalır");
  ok(applySplit(text, { name: "demo", move: [{ title: "Yok", target: "docs/brain/details/x.md" }] }).files.length === 0, "olmayan bölüm başlığı sessizce atlanır");
  const crlf = applySplit(text.replace(/\n/g, "\r\n"), plan);
  ok(crlf.parent.includes("\r\n") && !/[^\r]\n/.test(crlf.parent), "CRLF biçimi korunur");
})().catch((e) => { console.error(e); process.exit(1); });
