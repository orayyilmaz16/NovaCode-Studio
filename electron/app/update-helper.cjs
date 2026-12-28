// Kurulum aralığı penceresi: güncelleme kurulurken editör kapanır ve yeniden açılana kadar birkaç saniye (bazen 10-20 sn) hiçbir pencere
// görünmez. Bu modül, editör kapanırken AYRI bir süreç olarak küçük bir "Güncelleniyor" penceresi açar; yeni editör penceresi görününce kendiliğinden kapanır.
// - Windows: PowerShell + WPF (koyu tema). Betik dosya değil, sabit bir metindir ve `-Command -` ile stdin'den verilir (ExecutionPolicy'ye takılmaz,
//   diske betik yazılmaz). Ağır başlatma (WPF yükleme, pencere kurma) eski editör hâlâ AÇIKKEN yapılır; eski süreç çıkınca pencere hemen belirir.
// - Linux: `zenity` kuruluysa --pulsate ilerleme penceresi (sh betiği, değerler argüman olarak, kabuk enjeksiyonu yok); yoksa hiçbir şey yapmaz.
// - macOS: yardımcı pencere YOK. Squirrel.Mac yerinde değiştirip 1-2 sn içinde yeniden açar (imzasız macOS'ta zaten otomatik güncelleme yok).
// Güvenlik: dışarıdan gelen her değer katı biçimle doğrulanır; PowerShell'e metinler base64 (UTF-8) olarak geçer, sayılar tamsayıya zorlanır;
// kabuk metni (shell:true) yok. Her yol zaman aşımıyla biter (yetim pencere kalmaz). Hata/ya da engel olursa kurulum etkilenmez (yalnız pencere açılmaz).
// Yüzde TAHMİNDİR (Windows kurulumu yüzde bildirmez): son kurulum süresine göre eğri; yeni editör görününce %100.
// Gizlilik/KVKK: ağ yok, kişisel veri yok; yalnız sürüm numaraları ve boyut yerel pencereye yazılır.
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const LANGS = ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'];
const RTL = new Set(['ar']);
const PCT_PREFIX = new Set(['tr', 'az']); // %62 (tr, az) — diğerleri 62%
const VER_RE = /^\d+\.\d+\.\d+(?:-beta\.\d+)?$/;
const EXE_RE = /^[\p{L}\p{N} ._()-]{1,64}$/u;
const MAX_WAIT_OLD_S = 90; // eski süreç bu sürede çıkmazsa (kurulum başlamadı) pencere hiç açılmadan biter
const HARD_CAP_S = 600; // pencere en geç 10 dk sonra kendini kapatır

const TEXT = {
  title: { tr: 'Güncelleniyor', en: 'Updating', de: 'Wird aktualisiert', ru: 'Обновление', ar: 'جارٍ التحديث', es: 'Actualizando', fr: 'Mise à jour en cours', az: 'Yenilənir' },
  installing: {
    tr: 'Kuruluyor. Editör birazdan yeniden açılacak.', en: 'Installing. The editor will reopen shortly.', de: 'Installation läuft. Der Editor öffnet sich gleich neu.',
    ru: 'Установка. Редактор скоро откроется снова.', ar: 'جارٍ التثبيت. سيُعاد فتح المحرر بعد قليل.', es: 'Instalando. El editor se reabrirá en un momento.',
    fr: 'Installation en cours. L’éditeur va se rouvrir.', az: 'Quraşdırılır. Redaktor tezliklə yenidən açılacaq.'
  },
  opening: { tr: 'Editör açılıyor…', en: 'Opening the editor…', de: 'Editor wird geöffnet …', ru: 'Открываю редактор…', ar: 'جارٍ فتح المحرر…', es: 'Abriendo el editor…', fr: 'Ouverture de l’éditeur…', az: 'Redaktor açılır…' },
  slow: {
    tr: 'Beklenenden uzun sürüyor, lütfen bekle.', en: 'This is taking longer than expected, please wait.', de: 'Das dauert länger als erwartet, bitte warten.',
    ru: 'Это занимает больше времени, чем ожидалось. Подожди.', ar: 'يستغرق الأمر وقتًا أطول من المتوقع، يرجى الانتظار.', es: 'Está tardando más de lo esperado, espera un momento.',
    fr: 'Cela prend plus de temps que prévu, patiente.', az: 'Gözləniləndən uzun çəkir, xahiş edirəm gözlə.'
  },
  size: { tr: 'Boyut', en: 'Size', de: 'Größe', ru: 'Размер', ar: 'الحجم', es: 'Tamaño', fr: 'Taille', az: 'Ölçü' },
  estimated: { tr: 'tahmini', en: 'estimated', de: 'geschätzt', ru: 'примерно', ar: 'تقريبي', es: 'estimado', fr: 'estimé', az: 'təxmini' }
};

const pick = (key, lang) => String((TEXT[key] && (TEXT[key][lang] || TEXT[key].en)) || '');
const b64 = (s) => Buffer.from(String(s), 'utf8').toString('base64');
const int = (v, lo, hi, dflt) => { const n = Math.round(Number(v)); return Number.isFinite(n) && n >= lo && n <= hi ? n : dflt; };

// Sabit PowerShell betiği (ASCII). __X__ yer tutucuları yalnız doğrulanmış sayı/base64 ile dolar.
// ÖNEMLİ: stdin'den (`-Command -`) gelen çok satırlı bloklar PowerShell'de sessizce atlanır (gerçek makinede görüldü); bu yüzden gövde TEK satır (`try { a; b; c } catch { }`).
const PS_BODY = [
  "Add-Type -AssemblyName PresentationFramework,PresentationCore,WindowsBase",
  "$oldPid = __PID__; $exe = D '__EXE__'; $expect = __EXPECT__; $cx = __CX__; $cy = __CY__; $rtl = __RTL__; $pctFirst = __PCTFIRST__; $shot = D '__SHOT__'",
  "$txtOpen = D '__OPENING__'; $txtSlow = D '__SLOW__'; $logo = '__LOGO__'",
  "$xaml = '<Window xmlns=\"http://schemas.microsoft.com/winfx/2006/xaml/presentation\" xmlns:x=\"http://schemas.microsoft.com/winfx/2006/xaml\" WindowStyle=\"None\" ResizeMode=\"NoResize\" Topmost=\"True\" ShowInTaskbar=\"False\" ShowActivated=\"False\" Width=\"440\" Height=\"280\" Background=\"#181818\" BorderBrush=\"#3F3F46\" BorderThickness=\"1\" Opacity=\"0\" UseLayoutRounding=\"True\" SnapsToDevicePixels=\"True\"><StackPanel Margin=\"30,26,30,20\"><Image x:Name=\"Logo\" Width=\"56\" Height=\"56\" Margin=\"0,0,0,14\"/><TextBlock x:Name=\"Title\" FontFamily=\"Segoe UI\" FontSize=\"16\" FontWeight=\"Light\" Foreground=\"#E4E4E7\" HorizontalAlignment=\"Center\"/><TextBlock x:Name=\"Ver\" FontFamily=\"Consolas\" FontSize=\"12\" Foreground=\"#A1A1AA\" HorizontalAlignment=\"Center\" Margin=\"0,4,0,18\"/><TextBlock x:Name=\"Status\" FontFamily=\"Segoe UI\" FontSize=\"13\" Foreground=\"#D4D4D8\" HorizontalAlignment=\"Center\" TextAlignment=\"Center\" TextWrapping=\"Wrap\" Margin=\"0,0,0,14\" MinHeight=\"34\"/><Border x:Name=\"Track\" Height=\"6\" Background=\"#27272A\" CornerRadius=\"3\" ClipToBounds=\"True\"><Grid><Border x:Name=\"Fill\" Width=\"0\" HorizontalAlignment=\"Left\" Background=\"#818CF8\" CornerRadius=\"3\"/><Border x:Name=\"Shim\" Width=\"70\" HorizontalAlignment=\"Left\" Background=\"#40FFFFFF\" CornerRadius=\"3\"/></Grid></Border><Grid Margin=\"0,9,0,0\"><TextBlock x:Name=\"Pct\" FontFamily=\"Consolas\" FontSize=\"13\" Foreground=\"#E4E4E7\" HorizontalAlignment=\"Left\"/><TextBlock x:Name=\"Size\" FontFamily=\"Segoe UI\" FontSize=\"12\" Foreground=\"#A1A1AA\" HorizontalAlignment=\"Right\"/></Grid></StackPanel></Window>'",
  "$win = [Windows.Markup.XamlReader]::Parse($xaml)",
  "$Title = $win.FindName('Title'); $Ver = $win.FindName('Ver'); $Status = $win.FindName('Status'); $Track = $win.FindName('Track'); $Fill = $win.FindName('Fill'); $Shim = $win.FindName('Shim'); $Pct = $win.FindName('Pct'); $Size = $win.FindName('Size')",
  "if ($rtl -eq 1) { $Title.FlowDirection = 'RightToLeft'; $Status.FlowDirection = 'RightToLeft'; $Size.FlowDirection = 'RightToLeft'; $Pct.HorizontalAlignment = 'Right'; $Size.HorizontalAlignment = 'Left' }",
  "$Title.Text = (D '__TITLE__'); $Ver.Text = (D '__VER__'); $Status.Text = (D '__INSTALLING__'); $Size.Text = (D '__SIZE__')",
  "if ($logo.Length -gt 0) { try { $bi = New-Object Windows.Media.Imaging.BitmapImage; $bi.BeginInit(); $bi.StreamSource = (New-Object IO.MemoryStream (,[Convert]::FromBase64String($logo))); $bi.CacheOption = 'OnLoad'; $bi.EndInit(); $bi.Freeze(); $win.FindName('Logo').Source = $bi } catch { } }",
  "$wa = [Windows.SystemParameters]::WorkArea",
  "if ($cx -ge 0) { $win.WindowStartupLocation = 'Manual'; $win.Left = [Math]::Max($wa.Left, [Math]::Min($wa.Right - $win.Width, $cx - $win.Width / 2)); $win.Top = [Math]::Max($wa.Top, [Math]::Min($wa.Bottom - $win.Height, $cy - $win.Height / 2)) } else { $win.WindowStartupLocation = 'CenterScreen' }",
  "$sw = [Diagnostics.Stopwatch]::StartNew()",
  "while ($sw.Elapsed.TotalSeconds -lt __WAITOLD__) { if (-not (Get-Process -Id $oldPid -ErrorAction SilentlyContinue)) { break }; Start-Sleep -Milliseconds 100 }",
  "if (Get-Process -Id $oldPid -ErrorAction SilentlyContinue) { exit 0 }",
  "$tau = [Math]::Max(5, [Math]::Min(45, $expect / 2500.0)); $slowAt = [Math]::Max(120, $expect * 4 / 1000.0)",
  "$script:p = 0.0; $script:opening = $false; $script:openAt = 0.0; $script:tick = 0; $script:shotDone = $false",
  "$sw.Restart()",
  "$timer = New-Object Windows.Threading.DispatcherTimer; $timer.Interval = [TimeSpan]::FromMilliseconds(33)",
  "$timer.Add_Tick({ try { $script:tick++; $t = $sw.Elapsed.TotalSeconds; if ($win.Opacity -lt 1) { $win.Opacity = [Math]::Min(1, $win.Opacity + 0.09) }; if (-not $script:opening) { $target = 92 * (1 - [Math]::Exp(-$t / $tau)); $script:p = [Math]::Max($script:p, $target); if ($t -gt $slowAt) { $Status.Text = $txtSlow }; if (($script:tick % 12) -eq 0) { foreach ($pr in (Get-Process -Name $exe -ErrorAction SilentlyContinue)) { if ($pr.Id -ne $oldPid -and $pr.MainWindowHandle -ne [IntPtr]::Zero) { $script:opening = $true; $script:openAt = $t; $Status.Text = $txtOpen; break } } } } else { $script:p = $script:p + (100 - $script:p) * 0.2; if (($t - $script:openAt) -gt 1.0) { $win.Close() } }; $w = $Track.ActualWidth; $Fill.Width = [Math]::Max(0, $w * $script:p / 100.0); $x = (($t * 0.7) % 1.0) * ($w + 70) - 70; $Shim.Margin = New-Object Windows.Thickness ($x, 0, 0, 0); $n = [int][Math]::Round($script:p); if ($pctFirst -eq 1) { $Pct.Text = '~%' + $n } else { $Pct.Text = '~' + $n + '%' }; if ($t -gt __HARDCAP__) { $win.Close() }; __SHOTCODE__ } catch { $win.Close() } })",
  "$timer.Start()",
  "$win.ShowDialog() | Out-Null"
].join('; ');
const PS_TEMPLATE = "$ErrorActionPreference = 'Stop'\nfunction D($s) { [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($s)) }\ntry { " + PS_BODY + " } catch { }\nexit 0";

// Yalnız testte (shotPath verildiğinde) görüntü kaydı: üretimde ana süreç bu seçeneği HİÇ vermez.
const SHOT_CODE = "if ((-not $script:shotDone) -and $t -gt 3 -and $shot.Length -gt 0) { $script:shotDone = $true; $wd = [int]$win.ActualWidth; $ht = [int]$win.ActualHeight; $rect = New-Object Windows.Rect 0, 0, $wd, $ht; $dv = New-Object Windows.Media.DrawingVisual; $dc = $dv.RenderOpen(); $dc.DrawRectangle((New-Object Windows.Media.SolidColorBrush ([Windows.Media.Color]::FromRgb(24, 24, 24))), $null, $rect); $dc.DrawRectangle((New-Object Windows.Media.VisualBrush ($win.Content)), $null, $rect); $dc.Close(); $rtb = New-Object Windows.Media.Imaging.RenderTargetBitmap $wd, $ht, 96, 96, ([Windows.Media.PixelFormats]::Pbgra32); $rtb.Render($dv); $enc = New-Object Windows.Media.Imaging.PngBitmapEncoder; $enc.Frames.Add([Windows.Media.Imaging.BitmapFrame]::Create($rtb)); $fs = [IO.File]::Create($shot); $enc.Save($fs); $fs.Close() }";

// Linux: zenity yoksa çık; eski süreç çıkana kadar bekle (en çok 90 sn); yeni editörün ANA süreci (--type= olmayan) görünene kadar nabız çubuğu; 10 dk sınırı.
const SH_SCRIPT = [
  'command -v zenity >/dev/null 2>&1 || exit 0',
  'i=0; while kill -0 "$1" 2>/dev/null; do sleep 0.2; i=$((i+1)); [ "$i" -ge 450 ] && exit 0; done',
  'newapp() { for p in $(pgrep -x "$2" 2>/dev/null); do [ "$p" = "$1" ] && continue; tr "\\0" " " < "/proc/$p/cmdline" 2>/dev/null | grep -q -e "--type=" && continue; return 0; done; return 1; }',
  '( j=0; while [ "$j" -lt 1200 ]; do newapp "$1" "$2" && break; sleep 0.5; j=$((j+1)); done; sleep 1; echo 100 ) | zenity --progress --pulsate --no-cancel --auto-close --width=380 --title="$3" --text="$4" >/dev/null 2>&1',
  'exit 0'
].join('\n');

/**
 * Yardımcı pencere planı (saf fonksiyon; süreç başlatmaz). Desteklenmeyen platform ya da geçersiz girdi → null.
 * o: { platform, pid, exeName, lang, from, to, sizeBytes, expectedMs, center:{x,y}, logoPng(Buffer), systemRoot, shotPath? }
 */
function buildPlan(o) {
  const platform = o && o.platform;
  const pid = o && Number.isInteger(o.pid) ? int(o.pid, 2, 4194304, 0) : 0; // kesirli/metin pid yuvarlanıp kabul edilmez
  const exeName = String((o && o.exeName) || '');
  if (!pid || !EXE_RE.test(exeName)) return null;
  const from = String((o && o.from) || ''), to = String((o && o.to) || '');
  if (!VER_RE.test(from) || !VER_RE.test(to)) return null;
  const lang = LANGS.includes(o.lang) ? o.lang : 'en';
  const verLine = `v${from} -> v${to}`;
  const mb = Number(o.sizeBytes) > 0 ? Math.max(0.1, Number(o.sizeBytes) / 1048576) : 0;
  const sizeLine = mb ? `${pick('size', lang)}: ${mb.toFixed(1)} MB (${pick('estimated', lang)})` : '';
  if (platform === 'win32') {
    const root = String(o.systemRoot || '');
    if (!/^[A-Za-z]:\\[\w .()\\-]{1,60}$/.test(root)) return null;
    const file = `${root.replace(/\\+$/, '')}\\System32\\WindowsPowerShell\\v1.0\\powershell.exe`;
    const c = o.center && Number.isFinite(o.center.x) && Number.isFinite(o.center.y) ? { x: int(o.center.x, -20000, 20000, -1), y: int(o.center.y, -20000, 20000, -1) } : { x: -1, y: -1 };
    const logo = Buffer.isBuffer(o.logoPng) && o.logoPng.length > 0 && o.logoPng.length < 200000 ? o.logoPng.toString('base64') : '';
    const shot = o.shotPath && /^[A-Za-z]:[\\/][\w .()\\/-]{1,200}\.png$/.test(String(o.shotPath)) ? String(o.shotPath) : '';
    const fill = {
      PID: String(pid), EXE: b64(exeName), EXPECT: String(int(o.expectedMs, 3000, 300000, 20000)), CX: String(c.x), CY: String(c.y),
      RTL: RTL.has(lang) ? '1' : '0', PCTFIRST: PCT_PREFIX.has(lang) ? '1' : '0', SHOT: b64(shot),
      OPENING: b64(pick('opening', lang)), SLOW: b64(pick('slow', lang)), EST: b64(pick('estimated', lang)), LOGO: logo,
      TITLE: b64(pick('title', lang)), VER: b64(verLine), INSTALLING: b64(pick('installing', lang)), SIZE: b64(sizeLine),
      WAITOLD: String(MAX_WAIT_OLD_S), HARDCAP: String(HARD_CAP_S), SHOTCODE: shot ? SHOT_CODE : ''
    };
    const stdin = PS_TEMPLATE.replace(/__([A-Z]+)__/g, (m, k) => (Object.prototype.hasOwnProperty.call(fill, k) ? fill[k] : m));
    if (/__[A-Z]+__/.test(stdin)) return null; // doldurulmamış yer tutucu: güvenli tarafta kal
    return { kind: 'powershell', file, args: ['-NoProfile', '-NonInteractive', '-STA', '-WindowStyle', 'Hidden', '-Command', '-'], stdin };
  }
  if (platform === 'linux') {
    // comm adı en çok 15 karakterdir (pgrep -x bunu kullanır)
    const comm = Array.from(exeName).slice(0, 15).join('');
    return { kind: 'sh', file: '/bin/sh', args: ['-c', SH_SCRIPT, 'nova-update', String(pid), comm, pick('title', lang), `${verLine}\n${pick('installing', lang)}`], stdin: null };
  }
  return null; // macOS ve diğerleri: yardımcı pencere yok
}

/** Planı ayrı süreç olarak başlatır (Windows'ta ebeveyn çıkınca yaşamaya devam eder; `detached` açılırsa PowerShell konsolsuz kalıp stdin'i okuyamaz ve hemen çıkar: gerçek makinede görüldü; POSIX'te setsid için detached). Hata fırlatmaz. Dönen çocuk süreç, kurulum başlamazsa durdurmak içindir. */
function launch(plan, spawnImpl) {
  if (!plan) return null;
  try {
    const cp = (spawnImpl || spawn)(plan.file, plan.args, { detached: plan.kind !== 'powershell', stdio: [plan.stdin ? 'pipe' : 'ignore', 'ignore', 'ignore'], windowsHide: true, shell: false });
    cp.on('error', () => undefined);
    if (plan.stdin && cp.stdin) { cp.stdin.on('error', () => undefined); cp.stdin.end(plan.stdin, 'utf8'); }
    if (typeof cp.unref === 'function') cp.unref();
    return cp;
  } catch { return null; }
}

/** Windows'ta PowerShell yoksa (kaldırılmış/kısıtlı) planı iptal et. */
function usable(plan) {
  if (!plan) return false;
  if (plan.kind !== 'powershell') return true;
  try { return fs.existsSync(plan.file); } catch { return false; }
}

module.exports = { buildPlan, launch, usable, TEXT, LANGS, PS_TEMPLATE, SH_SCRIPT, VER_RE, EXE_RE, path };
