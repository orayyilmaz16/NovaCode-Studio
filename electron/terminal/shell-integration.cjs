'use strict';
// Kabuk entegrasyonu (OSC 133): komut sınırı ve çıkış kodu kabuktan gelsin diye YENİ gerçek terminal oturumuna geçici bir başlangıç betiği enjekte eder.
// KULLANICININ PROFİL DOSYALARINA (~/.bashrc, ~/.zshrc, $PROFILE ...) HİÇBİR ZAMAN YAZILMAZ; değişen tek şey bu oturumun başlatma argümanı/ortamıdır:
//  - PowerShell (pwsh / powershell.exe): `-NoExit -EncodedCommand <betik>`: profil yine yüklenir, sonra `prompt` işlevi sarılır. Dosya yok, yürütme ilkesine takılmaz.
//  - bash (Git Bash, Linux/macOS): `--rcfile <uygulama verisi>/shell-integration/bash-init.bash`: betik önce kullanıcının kendi profilini/rc dosyasını okur, sonra kancaları ekler.
//  - zsh: `ZDOTDIR` geçici klasöre alınır; oradaki dosyalar kullanıcının dosyalarını okuyup kancaları ekler, sonra ZDOTDIR kullanıcıya geri döner.
//  - CMD, WSL, Nushell, Cygwin, SSH: desteklenmez (null döner; oturum olduğu gibi açılır).
// Betikler sabit metindir (kullanıcı verisi içermez, komut enjeksiyonu yüzeyi yok); ayar `terminalShellIntegration` varsayılan KAPALI.
// Kabuk yalnız kaçış dizileri basar: OSC 133;A (istem başı), B (komut başı), C (çıktı başı), D;<çıkış kodu>. Hiçbir veri dışarı gönderilmez.
const fs = require('fs');
const path = require('path');

const PWSH_SCRIPT = [
  'if (-not $global:__NovaInt) {',
  '  $global:__NovaInt = $true',
  '  $global:__NovaPrompt = $function:prompt',
  '  $global:__NovaLastId = -1',
  '  function global:prompt {',
  '    $ok = $?; $lec = $global:LASTEXITCODE',
  '    $e = [char]27; $b = [char]7',
  "    $h = Get-History -Count 1 -ErrorAction SilentlyContinue",
  "    $pre = ''",
  '    if ($h -and $h.Id -ne $global:__NovaLastId) {',
  '      $global:__NovaLastId = $h.Id',
  '      $code = 0',
  '      if (-not $ok) {',
  '        $code = 1',
  '        # $LASTEXITCODE yalnız yerel (exe) komutun sonucuysa kullanılır: önceki yerel komuttan kalan eski kod, sonradan başarısız olan cmdlet\'e yazılmaz',
  '        if (($lec -is [int]) -and $lec -ne 0) {',
  '          $native = ($lec -ne $global:__NovaLec)',
  '          if (-not $native) { $n = ($h.CommandLine.Trim() -split \'[\\s|;&(]+\')[0]; if ($n) { $ci = Get-Command $n -ErrorAction Ignore | Select-Object -First 1; $native = [bool]($ci -and $ci.CommandType -eq \'Application\') } }',
  '          if ($native) { $code = $lec }',
  '        }',
  '      }',
  '      $pre = "$e]133;D;$code$b"',
  '    }',
  '    $global:__NovaLec = $lec',
  "    if (-not $ok) { Write-Error 'nova' -ErrorAction Ignore }",
  '    $p = & $global:__NovaPrompt',
  '    "$pre$e]133;A$b$p$e]133;B$b"',
  '  }',
  '}',
].join('\n');

const BASH_SCRIPT = `# NovaCode Studio kabuk entegrasyonu (otomatik; kullanici profil dosyalarina DOKUNMAZ). Kapatmak icin Ayarlar > Terminal.
if [ -z "\${__nova_int-}" ]; then
__nova_int=1
if [ -n "\${NOVA_LOGIN-}" ]; then
  [ -r /etc/profile ] && . /etc/profile
  for __nova_f in "$HOME/.bash_profile" "$HOME/.bash_login" "$HOME/.profile"; do
    if [ -r "$__nova_f" ]; then . "$__nova_f"; break; fi
  done
  unset __nova_f
else
  [ -r /etc/bash.bashrc ] && . /etc/bash.bashrc
  [ -r "$HOME/.bashrc" ] && . "$HOME/.bashrc"
fi
__nova_pre1() { local ec=$?; if [ -n "\${__nova_ran+x}" ]; then printf '\\033]133;D;%s\\007' "$ec"; unset __nova_ran; fi; return $ec; }
__nova_pre2() { local ec=$?; case "$PS1" in *'133;A'*) ;; *) PS1="\\[\\e]133;A\\a\\]\${PS1}\\[\\e]133;B\\a\\]";; esac; return $ec; }
PS0="\${PS0-}"'\${__nova_ran=}'"$(printf '\\033]133;C\\007')"
case "$(declare -p PROMPT_COMMAND 2>/dev/null)" in
  "declare -a"*) PROMPT_COMMAND=(__nova_pre1 "\${PROMPT_COMMAND[@]}" __nova_pre2);;
  *) PROMPT_COMMAND="__nova_pre1\${PROMPT_COMMAND:+;\$PROMPT_COMMAND};__nova_pre2";;
esac
fi
`;

const ZSH_ENV = `# NovaCode Studio kabuk entegrasyonu: kullanicinin .zshenv dosyasini okur.
NOVA_USER_ZDOTDIR="\${NOVA_USER_ZDOTDIR:-$HOME}"
NOVA_ZDIR="$ZDOTDIR"
ZDOTDIR="$NOVA_USER_ZDOTDIR"
[[ -r "$ZDOTDIR/.zshenv" ]] && source "$ZDOTDIR/.zshenv"
NOVA_USER_ZDOTDIR="$ZDOTDIR"
ZDOTDIR="$NOVA_ZDIR"
`;
const ZSH_PROFILE = `[[ -r "$NOVA_USER_ZDOTDIR/.zprofile" ]] && source "$NOVA_USER_ZDOTDIR/.zprofile"
`;
const ZSH_RC = `# NovaCode Studio kabuk entegrasyonu: once kullanicinin .zshrc dosyasini okur, sonra kancalari ekler.
[[ "$HISTFILE" == "$NOVA_ZDIR"/* ]] && HISTFILE="$NOVA_USER_ZDOTDIR/.zsh_history"
ZDOTDIR="$NOVA_USER_ZDOTDIR"
[[ -r "$ZDOTDIR/.zshrc" ]] && source "$ZDOTDIR/.zshrc"
if [[ -z \${__nova_int-} ]]; then
  __nova_int=1
  autoload -Uz add-zsh-hook
  __nova_precmd() {
    local ec=$?
    if [[ -n \${__nova_ran+x} ]]; then print -n -- $'\\e]133;D;'$ec$'\\a'; unset __nova_ran; fi
    if [[ $PS1 != *$'\\e]133;A\\a'* ]]; then PS1=$'%{\\e]133;A\\a%}'"$PS1"$'%{\\e]133;B\\a%}'; fi
  }
  __nova_preexec() { __nova_ran=1; print -n -- $'\\e]133;C\\a'; }
  add-zsh-hook precmd __nova_precmd
  add-zsh-hook preexec __nova_preexec
fi
`;

const FILES = {
  'bash-init.bash': BASH_SCRIPT,
  'zsh/.zshenv': ZSH_ENV,
  'zsh/.zprofile': ZSH_PROFILE,
  'zsh/.zshrc': ZSH_RC,
};

/** Betik dosyalarını `dir` altına (yoksa/farklıysa) yazar. Simge bağı olan klasör reddedilir. Başarıda true. */
function ensureScripts(dir) {
  if (typeof dir !== 'string' || !path.isAbsolute(dir)) return false;
  try {
    fs.mkdirSync(path.join(dir, 'zsh'), { recursive: true, mode: 0o700 });
    if (fs.lstatSync(dir).isSymbolicLink()) return false;
    for (const [rel, body] of Object.entries(FILES)) {
      const f = path.join(dir, rel);
      let cur = null;
      try { cur = fs.readFileSync(f, 'utf8'); } catch { /* yok */ }
      if (cur !== body) fs.writeFileSync(f, body, { encoding: 'utf8', mode: 0o644 });
    }
    return true;
  } catch { return false; }
}

const posix = (p) => String(p).replace(/\\/g, '/');

/** Kabuk türü: 'pwsh' | 'bash' | 'zsh' | null (desteklenmiyor). Profil kimliği ve dosya adından; renderer yalnız kimlik verir. */
function kindOf(prof, platform = process.platform) {
  const id = String(prof.id || '');
  const base = (platform === 'win32' ? path.win32 : path.posix).basename(String(prof.file || '')).toLowerCase().replace(/\.exe$/, '');
  if (id === 'cmd' || id.startsWith('wsl:') || id === 'nu' || id === 'cygwin' || id.startsWith('ssh:')) return null;
  if (platform === 'win32' && id === 'msys2') return base === 'bash' ? 'bash' : null;
  if (base === 'pwsh' || base === 'powershell') return 'pwsh';
  if (base === 'bash') return 'bash';
  if (base === 'zsh') return 'zsh';
  return null;
}

/**
 * Oturum için ek argüman/ortam. `null`: bu kabukta entegrasyon yok (oturum değişmeden açılır).
 * `prof`: { id, file, args, env } (ana süreçte bilinen profilden); `dir`: betiklerin yazılacağı uygulama verisi klasörü.
 */
function integrationFor(prof, dir, platform = process.platform) {
  const kind = kindOf(prof, platform);
  if (!kind) return null;
  if (kind === 'pwsh') {
    const b64 = Buffer.from(PWSH_SCRIPT, 'utf16le').toString('base64');
    return { kind, args: [...(prof.args || []), '-NoExit', '-EncodedCommand', b64], env: {} };
  }
  if (!ensureScripts(dir)) return null;
  if (kind === 'bash') {
    const login = (prof.args || []).includes('--login');
    return { kind, args: ['--rcfile', posix(path.join(dir, 'bash-init.bash')), '-i'], env: login ? { NOVA_LOGIN: '1' } : {} };
  }
  // zsh: kullanıcının ZDOTDIR'i varsa korunur (geçici klasör onu okuyup geri verir)
  const userZ = process.env.ZDOTDIR || process.env.HOME || '';
  return { kind, args: [...(prof.args || [])], env: { ZDOTDIR: path.join(dir, 'zsh'), NOVA_USER_ZDOTDIR: userZ } };
}

module.exports = { integrationFor, ensureScripts, kindOf, PWSH_SCRIPT, BASH_SCRIPT, ZSH_ENV, ZSH_PROFILE, ZSH_RC };
