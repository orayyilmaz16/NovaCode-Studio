// Uzak çalışma: SFTP klasör aktarımı, sürükle-bırak, kesilen aktarımı sürdürme, ağ dönünce yeniden bağlanma ve terminal yeniden açma metinleri (8 dil).
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const RXF_TEXT = {
  rxfUploadFolder: {
    tr: "Klasör yükle…", en: "Upload folder…", de: "Ordner hochladen…", ru: "Загрузить папку…", ar: "رفع مجلد…", es: "Subir carpeta…", fr: "Téléverser un dossier…", az: "Qovluq yüklə…",
  },
  rxfDownloadFolder: {
    tr: "Klasörü SFTP ile indir…", en: "Download folder via SFTP…", de: "Ordner per SFTP herunterladen…", ru: "Скачать папку по SFTP…", ar: "تنزيل المجلد عبر SFTP…", es: "Descargar carpeta por SFTP…", fr: "Télécharger le dossier via SFTP…", az: "Qovluğu SFTP ilə endir…",
  },
  rxfDropHint: {
    tr: "Dosya ya da klasörü buraya sürükleyip bırak (en çok 20 öğe). Göndermeden önce onay sorulur.", en: "Drag and drop files or folders here (up to 20 items). You are asked to confirm before anything is sent.", de: "Dateien oder Ordner hierher ziehen (bis zu 20 Elemente). Vor dem Senden wird um Bestätigung gebeten.", ru: "Перетащи сюда файлы или папки (до 20 элементов). Перед отправкой будет запрос подтверждения.", ar: "اسحب الملفات أو المجلدات وأفلتها هنا (حتى 20 عنصرًا). يُطلب منك التأكيد قبل إرسال أي شيء.", es: "Arrastra y suelta aquí archivos o carpetas (hasta 20 elementos). Se te pide confirmar antes de enviar nada.", fr: "Glisse-dépose ici des fichiers ou des dossiers (20 éléments au plus). Une confirmation est demandée avant tout envoi.", az: "Faylları və ya qovluqları bura sürüklə-burax (ən çox 20 element). Göndərməzdən əvvəl təsdiq soruşulur.",
  },
  rxfDropLabel: {
    tr: "Sürükle-bırak yükleme alanı", en: "Drag-and-drop upload area", de: "Drag-and-drop-Uploadbereich", ru: "Область загрузки перетаскиванием", ar: "منطقة الرفع بالسحب والإفلات", es: "Zona de subida por arrastrar y soltar", fr: "Zone de téléversement par glisser-déposer", az: "Sürüklə-burax yükləmə sahəsi",
  },
  rxfResume: {
    tr: "Sürdür", en: "Resume", de: "Fortsetzen", ru: "Продолжить", ar: "استئناف", es: "Reanudar", fr: "Reprendre", az: "Davam et",
  },
  rxfStInterrupted: {
    tr: "Kesildi", en: "Interrupted", de: "Unterbrochen", ru: "Прервано", ar: "انقطع", es: "Interrumpida", fr: "Interrompu", az: "Kəsildi",
  },
  rxfFolderCount: {
    tr: "{a} / {b} dosya", en: "{a} / {b} files", de: "{a} / {b} Dateien", ru: "{a} / {b} файлов", ar: "{a} / {b} ملف", es: "{a} / {b} archivos", fr: "{a} / {b} fichiers", az: "{a} / {b} fayl",
  },
  rxfSkipped: {
    tr: "{n} öğe atlandı (sembolik bağ, özel dosya, gizli dosya ya da geçersiz ad).", en: "{n} items skipped (symbolic link, special file, secret file or invalid name).", de: "{n} Elemente übersprungen (symbolischer Link, Spezialdatei, geheime Datei oder ungültiger Name).", ru: "Пропущено элементов: {n} (символическая ссылка, особый файл, секретный файл или недопустимое имя).", ar: "تم تخطي {n} عنصرًا (رابط رمزي أو ملف خاص أو ملف سري أو اسم غير صالح).", es: "{n} elementos omitidos (enlace simbólico, archivo especial, archivo secreto o nombre no válido).", fr: "{n} éléments ignorés (lien symbolique, fichier spécial, fichier secret ou nom invalide).", az: "{n} element atlandı (simvolik keçid, xüsusi fayl, gizli fayl və ya yanlış ad).",
  },
  rxfErrQuota: {
    tr: "Klasör çok büyük: en çok 5000 dosya, 2000 alt klasör ve toplam 2 GB. Hiçbir şey aktarılmadı.", en: "Folder too large: at most 5000 files, 2000 subfolders and 2 GB in total. Nothing was transferred.", de: "Ordner zu groß: höchstens 5000 Dateien, 2000 Unterordner und insgesamt 2 GB. Es wurde nichts übertragen.", ru: "Папка слишком большая: не более 5000 файлов, 2000 вложенных папок и 2 ГБ в сумме. Ничего не передано.", ar: "المجلد كبير جدًا: 5000 ملف و2000 مجلد فرعي و2 غيغابايت كحد أقصى. لم يُنقل شيء.", es: "Carpeta demasiado grande: como máximo 5000 archivos, 2000 subcarpetas y 2 GB en total. No se transfirió nada.", fr: "Dossier trop volumineux : 5000 fichiers, 2000 sous-dossiers et 2 Go au plus. Rien n'a été transféré.", az: "Qovluq çox böyükdür: ən çox 5000 fayl, 2000 alt qovluq və cəmi 2 GB. Heç nə köçürülmədi.",
  },
  rxfErrDeep: {
    tr: "Klasör çok derin (en çok 16 düzey). Hiçbir şey aktarılmadı.", en: "Folder nested too deep (16 levels at most). Nothing was transferred.", de: "Ordner zu tief verschachtelt (höchstens 16 Ebenen). Es wurde nichts übertragen.", ru: "Папка слишком глубокая (не более 16 уровней). Ничего не передано.", ar: "المجلد متداخل بعمق كبير (16 مستوى كحد أقصى). لم يُنقل شيء.", es: "Carpeta demasiado anidada (16 niveles como máximo). No se transfirió nada.", fr: "Dossier trop profond (16 niveaux au plus). Rien n'a été transféré.", az: "Qovluq çox dərindir (ən çox 16 səviyyə). Heç nə köçürülmədi.",
  },
  rxfErrRead: {
    tr: "Klasör okunamadı.", en: "The folder could not be read.", de: "Der Ordner konnte nicht gelesen werden.", ru: "Не удалось прочитать папку.", ar: "تعذّرت قراءة المجلد.", es: "No se pudo leer la carpeta.", fr: "Le dossier n'a pas pu être lu.", az: "Qovluq oxunmadı.",
  },
  rxfErrPartial: {
    tr: "Bazı dosyalar aktarılamadı. Biten dosyalar yerinde, yarım kalanlar silindi.", en: "Some files could not be transferred. Finished files stay, partial ones were removed.", de: "Einige Dateien konnten nicht übertragen werden. Fertige Dateien bleiben, unvollständige wurden entfernt.", ru: "Не все файлы удалось передать. Готовые файлы сохранены, незавершённые удалены.", ar: "تعذّر نقل بعض الملفات. الملفات المكتملة باقية والناقصة حُذفت.", es: "No se pudieron transferir algunos archivos. Los terminados se conservan y los incompletos se eliminaron.", fr: "Certains fichiers n'ont pas pu être transférés. Les fichiers terminés restent, les partiels ont été supprimés.", az: "Bəzi fayllar köçürülmədi. Bitənlər qalır, yarımçıq qalanlar silindi.",
  },
  rxfErrMismatch: {
    tr: "Yarım dosya kaynakla uyuşmuyor (dosya değişmiş). Yarım dosya silindi; baştan başlat.", en: "The partial file does not match the source (the file changed). It was removed; start again from the beginning.", de: "Die Teildatei passt nicht zur Quelle (Datei geändert). Sie wurde entfernt; starte neu.", ru: "Частичный файл не совпадает с источником (файл изменился). Он удалён; начни заново.", ar: "الملف الجزئي لا يطابق المصدر (تغيّر الملف). حُذف؛ ابدأ من جديد.", es: "El archivo parcial no coincide con el origen (el archivo cambió). Se eliminó; empieza de nuevo.", fr: "Le fichier partiel ne correspond pas à la source (le fichier a changé). Il a été supprimé ; recommence depuis le début.", az: "Yarımçıq fayl mənbəyə uyğun gəlmir (fayl dəyişib). Silindi; yenidən başla.",
  },
  rxfErrFingerprint: {
    tr: "Sunucunun parmak izi değişmiş görünüyor; güvenlik için aktarım sürdürülmez.", en: "The server fingerprint appears to have changed; for safety the transfer is not resumed.", de: "Der Fingerabdruck des Servers hat sich offenbar geändert; aus Sicherheitsgründen wird nicht fortgesetzt.", ru: "Отпечаток сервера, похоже, изменился; из соображений безопасности передача не продолжается.", ar: "يبدو أن بصمة الخادم تغيّرت؛ لأسباب أمنية لن يُستأنف النقل.", es: "La huella del servidor parece haber cambiado; por seguridad no se reanuda la transferencia.", fr: "L'empreinte du serveur semble avoir changé ; par sécurité, le transfert n'est pas repris.", az: "Serverin barmaq izi dəyişmiş kimi görünür; təhlükəsizlik üçün köçürmə davam etdirilmir.",
  },
  rxfErrNotResumable: {
    tr: "Bu aktarım sürdürülemez.", en: "This transfer cannot be resumed.", de: "Diese Übertragung kann nicht fortgesetzt werden.", ru: "Эту передачу нельзя продолжить.", ar: "لا يمكن استئناف هذا النقل.", es: "Esta transferencia no se puede reanudar.", fr: "Ce transfert ne peut pas être repris.", az: "Bu köçürmə davam etdirilə bilməz.",
  },
  rxfErrLink: {
    tr: "Sembolik bağ atlandı.", en: "Symbolic link skipped.", de: "Symbolischer Link übersprungen.", ru: "Символическая ссылка пропущена.", ar: "تم تخطي الرابط الرمزي.", es: "Enlace simbólico omitido.", fr: "Lien symbolique ignoré.", az: "Simvolik keçid atlandı.",
  },
  rxfOnline: {
    tr: "Ağ geri geldi, {h} için hemen yeniden bağlanılıyor.", en: "The network is back; reconnecting to {h} right away.", de: "Das Netzwerk ist zurück; {h} wird sofort neu verbunden.", ru: "Сеть восстановлена; сразу переподключаюсь к {h}.", ar: "عادت الشبكة؛ تتم إعادة الاتصال بـ {h} فورًا.", es: "La red ha vuelto; reconectando con {h} de inmediato.", fr: "Le réseau est revenu ; reconnexion immédiate à {h}.", az: "Şəbəkə qayıtdı; {h} ilə dərhal yenidən qoşulur.",
  },
  rxfTermOffer: {
    tr: "{h} bağlantısı geri geldi. Kopmadan önce {n} uzak terminal oturumu açıktı; oturumların içeriği geri gelmez.", en: "The connection to {h} is back. {n} remote terminal sessions were open before the drop; their contents do not come back.", de: "Die Verbindung zu {h} ist wieder da. Vor dem Abbruch waren {n} Remote-Terminalsitzungen offen; deren Inhalt kommt nicht zurück.", ru: "Соединение с {h} восстановлено. До обрыва было открыто сеансов удалённого терминала: {n}; их содержимое не вернётся.", ar: "عاد الاتصال بـ {h}. كانت {n} جلسة طرفية بعيدة مفتوحة قبل الانقطاع؛ لن يعود محتواها.", es: "La conexión con {h} ha vuelto. Antes de la caída había {n} sesiones de terminal remoto abiertas; su contenido no se recupera.", fr: "La connexion à {h} est revenue. {n} sessions de terminal distant étaient ouvertes avant la coupure ; leur contenu ne revient pas.", az: "{h} ilə bağlantı qayıtdı. Qopmadan əvvəl {n} uzaq terminal sessiyası açıq idi; məzmunları geri qayıtmır.",
  },
  rxfTermReopen: {
    tr: "Terminalleri yeniden aç", en: "Reopen terminals", de: "Terminals neu öffnen", ru: "Открыть терминалы снова", ar: "إعادة فتح الطرفيات", es: "Reabrir terminales", fr: "Rouvrir les terminaux", az: "Terminalları yenidən aç",
  },
  rxfTermDismiss: {
    tr: "Gerek yok", en: "No thanks", de: "Nicht nötig", ru: "Не нужно", ar: "لا حاجة", es: "No hace falta", fr: "Non merci", az: "Lazım deyil",
  },
} satisfies Record<string, Dict>;

export type RxfTextKey = keyof typeof RXF_TEXT;

registerTexts(RXF_TEXT);
