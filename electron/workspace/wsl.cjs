'use strict';
// WSL yardımcıları (saf, test edilebilir): dağıtım adı doğrulama ve Windows'tan görünen UNC kökleri.
// Güvenlik: ad yalnız [A-Za-z0-9._-] (en çok 64); docker-desktop gibi iç dağıtımlar elenir; renderer ham yol vermez, yalnız ad verir.

const DISTRO_RE = /^[A-Za-z0-9][\w.-]{0,63}$/;

/** Kullanıcıya sunulabilir bir WSL dağıtım adı mı? */
function isValidDistro(name) {
  return typeof name === 'string' && DISTRO_RE.test(name) && !/^docker-desktop/i.test(name);
}

/** Dağıtımın Windows'tan görünen kökleri (Windows 11: wsl.localhost, eski sürümler: wsl$). Geçersiz ad = boş liste. */
function wslRoots(distro) {
  return isValidDistro(distro) ? [`\\\\wsl.localhost\\${distro}`, `\\\\wsl$\\${distro}`] : [];
}

/** `wsl -l -q` çıktısını (UTF-16LE ya da UTF-8) ad listesine çevirir; geçersiz satırlar (hata/yardım metni) atılır. */
function parseDistroList(buf) {
  if (!buf || !buf.length) return [];
  const utf16 = buf.subarray(0, 40).includes(0);
  const text = buf.toString(utf16 ? 'utf16le' : 'utf8').replace(/﻿/g, '');
  const names = text.split(/\r?\n/).map((l) => l.replace(/\0/g, '').trim()).filter(isValidDistro);
  return [...new Set(names)].slice(0, 12);
}

module.exports = { isValidDistro, wslRoots, parseDistroList };
