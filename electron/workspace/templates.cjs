'use strict';
// Başlangıç şablonları: kullanıcının seçtiği üst klasörün altında YENİ bir proje klasörü oluşturur ve açar.
// Güvenlik: üst klasörü yalnız işletim sistemi diyaloğu verir (renderer yol gönderemez); proje adı güvenli bir dizgeyle sınırlıdır,
// hedef klasör yoksa oluşturulur (var olan klasöre/dosyaya yazılmaz), her dosya 'wx' bayrağıyla (üzerine yazma yok) ve hedef
// klasörün içinde kalacak şekilde yazılır. Şablon içeriği bu dosyada sabittir: ağ yok, bağımlılık kurulumu yok, komut çalıştırılmaz.
// Veri: yalnız yerel dosya sistemi; hiçbir şey gönderilmez. Ayrıntı: docs/brain/actions/templates.md
const fs = require('fs');
const path = require('path');
const { isValidPath } = require('../security/paths.cjs');
const pack = require('./template-pack.cjs');

const NAME_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/;
const RESERVED = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\..*)?$/i; // Windows aygıt adları

const GITIGNORE_NODE = 'node_modules/\ndist/\n.env\n*.log\n';
const GITIGNORE_PY = '__pycache__/\n*.pyc\n.venv/\n.env\n';

/** Şablon tanımları: { id, files: { 'göreli/yol': içerik } }. {{name}} proje adıyla değişir. */
const TEMPLATES = [
  {
    id: 'web',
    files: {
      'index.html': '<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="utf-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1" />\n  <title>{{name}}</title>\n  <link rel="stylesheet" href="style.css" />\n</head>\n<body>\n  <main>\n    <h1>{{name}}</h1>\n    <button id="btn">0</button>\n  </main>\n  <script src="main.js"></script>\n</body>\n</html>\n',
      'style.css': 'body { font-family: system-ui, sans-serif; margin: 0; display: grid; place-items: center; min-height: 100vh; }\nbutton { font-size: 1.25rem; padding: .5rem 1rem; }\n',
      'main.js': "const btn = document.getElementById('btn');\nlet n = 0;\nbtn.addEventListener('click', () => { btn.textContent = String(++n); });\n",
      'README.md': '# {{name}}\n\nStatic web page. Open `index.html` in the preview panel.\n',
    },
  },
  {
    id: 'node',
    files: {
      'package.json': '{\n  "name": "{{name}}",\n  "version": "0.1.0",\n  "private": true,\n  "type": "module",\n  "scripts": { "start": "node index.js" }\n}\n',
      'index.js': "const name = process.argv[2] || 'world';\nconsole.log(`Hello, ${name}!`);\n",
      '.gitignore': GITIGNORE_NODE,
      'README.md': '# {{name}}\n\nNode.js command-line starter.\n\n```\nnpm start -- Ada\n```\n',
    },
  },
  {
    id: 'python',
    files: {
      'main.py': 'def main() -> None:\n    print("Hello from {{name}}")\n\n\nif __name__ == "__main__":\n    main()\n',
      '.gitignore': GITIGNORE_PY,
      'README.md': '# {{name}}\n\nPython starter.\n\n```\npython main.py\n```\n',
    },
  },
  {
    id: 'http',
    files: {
      'requests.http': '@host = http://localhost:3000\n\n### Simple GET\nGET {{host}}/ HTTP/1.1\nAccept: application/json\n\n### JSON POST\nPOST {{host}}/items HTTP/1.1\nContent-Type: application/json\n\n{\n  "hello": "{{name}}"\n}\n',
      'README.md': '# {{name}}\n\nREST requests. Change `@host` in `requests.http` to your API, then click "Send request" above a request.\n',
    },
  },
  {
    id: 'notebook',
    files: {
      'notebook.ipynb': JSON.stringify({
        cells: [
          { cell_type: 'markdown', metadata: {}, source: ['# {{name}}\n', '\n', 'Run the cell below with Run all.'] },
          { cell_type: 'code', execution_count: null, metadata: {}, outputs: [], source: ['squares = [n * n for n in range(1, 6)]\n', 'print(squares)'] },
        ],
        metadata: { kernelspec: { display_name: 'Python 3', language: 'python', name: 'python3' }, language_info: { name: 'python' } },
        nbformat: 4,
        nbformat_minor: 5,
      }, null, 1) + '\n',
      '.gitignore': GITIGNORE_PY,
    },
  },
  {
    id: 'api',
    files: {
      'server.js': "import { createServer } from 'node:http';\n\nconst port = Number(process.env.PORT) || 3000;\nconst server = createServer((req, res) => {\n  if (req.method === 'GET' && req.url === '/') {\n    res.writeHead(200, { 'Content-Type': 'application/json' });\n    res.end(JSON.stringify({ name: '{{name}}', ok: true }));\n    return;\n  }\n  res.writeHead(404, { 'Content-Type': 'application/json' });\n  res.end(JSON.stringify({ error: 'not found' }));\n});\n// Listen on localhost only; change the host on purpose if you need to expose it.\nserver.listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}`));\n",
      'package.json': '{\n  "name": "{{name}}",\n  "version": "0.1.0",\n  "private": true,\n  "type": "module",\n  "scripts": { "start": "node server.js" }\n}\n',
      'requests.http': '@host = http://127.0.0.1:3000\n\n### Health\nGET {{host}}/ HTTP/1.1\nAccept: application/json\n',
      '.gitignore': GITIGNORE_NODE,
      'README.md': '# {{name}}\n\nDependency-free Node.js HTTP API. `npm start`, then send the request in `requests.http`.\n',
    },
  },
  {
    id: 'notes',
    files: {
      'README.md': '# {{name}}\n\nMarkdown notes. Open the preview to see the diagram below.\n\n```mermaid\nflowchart LR\n  Idea --> Draft --> Done\n```\n',
      'notes/first.md': '# First note\n\n- [ ] Write something\n',
    },
  },
  {
    id: 'react',
    files: {
      'package.json': '{\n  "name": "{{name}}",\n  "private": true,\n  "type": "module",\n  "scripts": { "dev": "vite", "build": "vite build" },\n  "dependencies": { "react": "^19.3.1", "react-dom": "^19.3.1" },\n  "devDependencies": { "@vitejs/plugin-react": "^6.3.1", "vite": "^8.4.4" }\n}\n',
      'vite.config.js': "import { defineConfig } from 'vite';\nimport react from '@vitejs/plugin-react';\n\nexport default defineConfig({ plugins: [react()], server: { host: '127.0.0.1' } });\n",
      'index.html': '<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="utf-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1" />\n  <title>{{name}}</title>\n</head>\n<body>\n  <div id="root"></div>\n  <script type="module" src="/src/main.jsx"></script>\n</body>\n</html>\n',
      'src/main.jsx': "import { createRoot } from 'react-dom/client';\nimport App from './App.jsx';\n\ncreateRoot(document.getElementById('root')).render(<App />);\n",
      'src/App.jsx': "import { useState } from 'react';\n\nexport default function App() {\n  const [n, setN] = useState(0);\n  return <button onClick={() => setN(n + 1)}>Clicked {n} times</button>;\n}\n",
      '.gitignore': 'node_modules\ndist\n',
      'README.md': '# {{name}}\n\nReact + Vite starter. Run `npm install`, then `npm run dev` (serves on 127.0.0.1 only).\n',
    },
  },
  {
    id: 'flask',
    files: {
      'requirements.txt': 'Flask>=3.1,<4\n',
      'app.py': "from flask import Flask, jsonify\n\napp = Flask(__name__)\n\n\n@app.get('/')\ndef index():\n    return jsonify(message='Hello from {{name}}')\n\n\nif __name__ == '__main__':\n    # Only listens on this machine.\n    app.run(host='127.0.0.1', port=5000)\n",
      '.gitignore': '.venv\n__pycache__\n',
      'README.md': '# {{name}}\n\nFlask starter. Create a venv, `pip install -r requirements.txt`, then `python app.py` (127.0.0.1:5000 only).\n',
    },
  },
];

const byId = new Map(TEMPLATES.map((t) => [t.id, t]));

/** Proje adı güvenli mi (tek yol bileşeni, Windows aygıt adı değil, nokta/boşlukla bitmez). */
function validName(name) {
  return typeof name === 'string' && NAME_RE.test(name) && !RESERVED.test(name) && !/[. ]$/.test(name) && !name.includes('..');
}

/** Şablon dosyalarını hedefe yazar. Yoksa klasör oluşturur; mevcut dosyanın üzerine asla yazmaz. -> { files: number } */
async function writeTemplate(id, target, name) {
  const tpl = byId.get(id);
  if (!tpl) throw new Error('bad-template');
  if (!validName(name)) throw new Error('bad-name');
  const root = path.resolve(target);
  await fs.promises.mkdir(root); // var olan klasörde EEXIST verir: üzerine yazılmaz
  let written = 0;
  for (const [rel, body] of Object.entries(tpl.files)) {
    const full = path.resolve(root, rel);
    if (full !== root && !full.startsWith(root + path.sep)) throw new Error('path-escape'); // savunma: sabit içerikte olmamalı
    await fs.promises.mkdir(path.dirname(full), { recursive: true });
    await fs.promises.writeFile(full, body.replace(/\{\{name\}\}/g, name), { flag: 'wx' });
    written++;
  }
  return { files: written };
}

/**
 * @param {object} deps
 * @param {import('electron').IpcMain} deps.ipcMain
 * @param {import('electron').Dialog} deps.dialog
 * @param {() => any} deps.getWindow
 * @param {(folder: string) => Promise<any>} deps.openWorkspace  fs-ipc'nin klasör açma akışı (son klasörlere yazar, izleyiciyi kurar)
 */
function register({ ipcMain, dialog, getWindow, openWorkspace }) {
  ipcMain.handle('tpl:list', () => TEMPLATES.map((t) => ({ id: t.id, files: Object.keys(t.files).length })));

  // Yerel şablon paketi: önce dosya seçilir ve doğrulanır (önizleme), sonra ad verilip üst klasör seçilir. Bekleyen paket yalnız ana süreçte tutulur.
  let pending = null;
  ipcMain.handle('tpl:packPick', async () => {
    pending = null;
    const pick = await dialog.showOpenDialog(getWindow() || undefined, { properties: ['openFile'], filters: [{ name: 'NovaCode template', extensions: ['json'] }] });
    if (pick.canceled || !pick.filePaths.length) return { ok: false, error: 'canceled' };
    const file = pick.filePaths[0];
    if (!isValidPath(file)) return { ok: false, error: 'bad-path' };
    let raw;
    try {
      const st = await fs.promises.stat(file);
      if (!st.isFile() || st.size > pack.MAX_PACK) return { ok: false, error: 'too-large' };
      raw = await fs.promises.readFile(file, 'utf8');
    } catch { return { ok: false, error: 'read-failed' }; }
    const r = pack.parsePack(raw);
    if (!r.ok) return r;
    pending = r;
    return { ok: true, title: r.title, files: r.files.map((f) => ({ path: f.path, size: f.size })) };
  });
  ipcMain.handle('tpl:packCreate', async (_event, name) => {
    if (!pending) return { ok: false, error: 'no-pack' };
    if (!validName(name)) return { ok: false, error: 'bad-name' };
    const pick = await dialog.showOpenDialog(getWindow() || undefined, { properties: ['openDirectory', 'createDirectory'] });
    if (pick.canceled || !pick.filePaths.length) return { ok: false, error: 'canceled' };
    const parent = pick.filePaths[0];
    if (!isValidPath(parent)) return { ok: false, error: 'bad-parent' };
    const target = path.join(parent, name);
    try {
      await pack.writePack(pending, target, name);
    } catch (e) {
      if (e && e.code === 'EEXIST') return { ok: false, error: 'exists' };
      return { ok: false, error: (e && e.message) || 'write-failed' };
    }
    pending = null;
    try { return { ok: true, workspace: await openWorkspace(target) }; } catch (e) { return { ok: false, error: (e && e.message) || 'open-failed' }; }
  });

  ipcMain.handle('tpl:create', async (_event, id, name) => {
    if (typeof id !== 'string' || !byId.has(id)) return { ok: false, error: 'bad-template' };
    if (!validName(name)) return { ok: false, error: 'bad-name' };
    const pick = await dialog.showOpenDialog(getWindow() || undefined, { properties: ['openDirectory', 'createDirectory'] });
    if (pick.canceled || !pick.filePaths.length) return { ok: false, error: 'canceled' };
    const parent = pick.filePaths[0];
    if (!isValidPath(parent)) return { ok: false, error: 'bad-parent' };
    const target = path.join(parent, name);
    try {
      await writeTemplate(id, target, name);
    } catch (e) {
      if (e && e.code === 'EEXIST') return { ok: false, error: 'exists' };
      return { ok: false, error: (e && e.message) || 'write-failed' };
    }
    try {
      const ws = await openWorkspace(target);
      return { ok: true, workspace: ws };
    } catch (e) {
      return { ok: false, error: (e && e.message) || 'open-failed' };
    }
  });
}

module.exports = { register, validName, writeTemplate, TEMPLATES };
