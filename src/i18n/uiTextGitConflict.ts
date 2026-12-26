// Çakışma çözücü metinleri (8 dil): dosya listesi, blok seçimi, üç yönlü görünüm, geri al/sürdür/iptal. Kural: docs/brain/actions/git-github.md
// Modül yüklenince kendini t() kaydına ekler; kullanan bileşenler bu dosyayı içe aktarmalıdır.
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const GCF_TEXT = {
  gcfOpen: {
    tr: "Çakışmaları çöz", en: "Resolve conflicts", de: "Konflikte lösen", ru: "Разрешить конфликты", ar: "حلّ التعارضات", es: "Resolver conflictos", fr: "Résoudre les conflits", az: "Konfliktləri həll et",
  },
  gcfOpenTip: {
    tr: "Çakışma çözücüyü aç: dosya ve blok başına seç, üç yönlü görünüm", en: "Open the conflict resolver: choose per file and per block, three-way view", de: "Konfliktlöser öffnen: pro Datei und Block wählen, Dreiwege-Ansicht", ru: "Открыть средство разрешения конфликтов: выбор по файлам и блокам, трёхсторонний вид", ar: "فتح أداة حلّ التعارضات: اختيار لكل ملف ولكل كتلة، عرض ثلاثي", es: "Abrir el resolutor de conflictos: elige por archivo y por bloque, vista a tres bandas", fr: "Ouvrir le résolveur de conflits : choix par fichier et par bloc, vue à trois volets", az: "Konflikt həlledicisini aç: fayl və blok üzrə seçim, üçtərəfli görünüş",
  },
  gcfTitle: {
    tr: "Çakışma çözücü", en: "Conflict resolver", de: "Konfliktlöser", ru: "Разрешение конфликтов", ar: "حلّ التعارضات", es: "Resolutor de conflictos", fr: "Résolveur de conflits", az: "Konflikt həlledicisi",
  },
  gcfClose: {
    tr: "Kapat", en: "Close", de: "Schließen", ru: "Закрыть", ar: "إغلاق", es: "Cerrar", fr: "Fermer", az: "Bağla",
  },
  gcfFiles: {
    tr: "Çakışmalı dosyalar", en: "Conflicting files", de: "Dateien mit Konflikten", ru: "Файлы с конфликтами", ar: "الملفات المتعارضة", es: "Archivos en conflicto", fr: "Fichiers en conflit", az: "Konfliktli fayllar",
  },
  gcfEmpty: {
    tr: "Çözülecek çakışma kalmadı.", en: "No conflicts left to resolve.", de: "Keine Konflikte mehr zu lösen.", ru: "Конфликтов для разрешения не осталось.", ar: "لا توجد تعارضات متبقية للحل.", es: "No quedan conflictos por resolver.", fr: "Plus aucun conflit à résoudre.", az: "Həll ediləcək konflikt qalmayıb.",
  },
  gcfOpMerge: {
    tr: "Birleştirme (merge) sürüyor", en: "Merge in progress", de: "Merge läuft", ru: "Идёт слияние (merge)", ar: "عملية دمج (merge) جارية", es: "Merge en curso", fr: "Fusion (merge) en cours", az: "Birləşdirmə (merge) gedir",
  },
  gcfOpCherry: {
    tr: "Cherry-pick sürüyor", en: "Cherry-pick in progress", de: "Cherry-pick läuft", ru: "Идёт cherry-pick", ar: "عملية cherry-pick جارية", es: "Cherry-pick en curso", fr: "Cherry-pick en cours", az: "Cherry-pick gedir",
  },
  gcfOpRevert: {
    tr: "Revert sürüyor", en: "Revert in progress", de: "Revert läuft", ru: "Идёт revert", ar: "عملية revert جارية", es: "Revert en curso", fr: "Revert en cours", az: "Revert gedir",
  },
  gcfOpRebase: {
    tr: "Rebase sürüyor", en: "Rebase in progress", de: "Rebase läuft", ru: "Идёт rebase", ar: "عملية rebase جارية", es: "Rebase en curso", fr: "Rebase en cours", az: "Rebase gedir",
  },
  gcfOpOther: {
    tr: "Çakışma var (örneğin stash uygulaması)", en: "Conflicts present (for example from applying a stash)", de: "Konflikte vorhanden (z. B. durch Anwenden eines Stash)", ru: "Есть конфликты (например, после применения stash)", ar: "توجد تعارضات (مثلًا بعد تطبيق stash)", es: "Hay conflictos (por ejemplo al aplicar un stash)", fr: "Conflits présents (par exemple après l'application d'un stash)", az: "Konflikt var (məsələn, stash tətbiqindən sonra)",
  },
  gcfKindText: {
    tr: "metin", en: "text", de: "Text", ru: "текст", ar: "نص", es: "texto", fr: "texte", az: "mətn",
  },
  gcfKindBinary: {
    tr: "ikili", en: "binary", de: "binär", ru: "двоичный", ar: "ثنائي", es: "binario", fr: "binaire", az: "ikili",
  },
  gcfKindUs: {
    tr: "bizde silinmiş", en: "deleted by us", de: "bei uns gelöscht", ru: "удалён у нас", ar: "محذوف عندنا", es: "eliminado por nosotros", fr: "supprimé chez nous", az: "bizdə silinib",
  },
  gcfKindThem: {
    tr: "onlarda silinmiş", en: "deleted by them", de: "bei ihnen gelöscht", ru: "удалён у них", ar: "محذوف عندهم", es: "eliminado por ellos", fr: "supprimé chez eux", az: "onlarda silinib",
  },
  gcfKindSpecial: {
    tr: "özel (bağ/alt modül)", en: "special (link/submodule)", de: "speziell (Link/Submodul)", ru: "особый (ссылка/подмодуль)", ar: "خاص (رابط/وحدة فرعية)", es: "especial (enlace/submódulo)", fr: "spécial (lien/sous-module)", az: "xüsusi (keçid/alt modul)",
  },
  gcfKindSecret: {
    tr: "gizli dosya", en: "secret file", de: "geheime Datei", ru: "секретный файл", ar: "ملف سري", es: "archivo secreto", fr: "fichier secret", az: "gizli fayl",
  },
  gcfBlocks: {
    tr: "{n} blok", en: "{n} blocks", de: "{n} Blöcke", ru: "блоков: {n}", ar: "{n} كتل", es: "{n} bloques", fr: "{n} blocs", az: "{n} blok",
  },
  gcfResolvedHdr: {
    tr: "Bu oturumda çözülenler", en: "Resolved in this session", de: "In dieser Sitzung gelöst", ru: "Разрешено в этом сеансе", ar: "تم حلّها في هذه الجلسة", es: "Resueltos en esta sesión", fr: "Résolus dans cette session", az: "Bu sessiyada həll edilənlər",
  },
  gcfOurs: {
    tr: "Bizimki", en: "Ours", de: "Unsere", ru: "Наша версия", ar: "نسختنا", es: "Nuestra", fr: "Nôtre", az: "Bizimki",
  },
  gcfTheirs: {
    tr: "Onlarınki", en: "Theirs", de: "Ihre", ru: "Их версия", ar: "نسختهم", es: "Suya", fr: "Leur version", az: "Onlarınki",
  },
  gcfBoth: {
    tr: "İkisi", en: "Both", de: "Beide", ru: "Обе", ar: "كلاهما", es: "Ambas", fr: "Les deux", az: "İkisi də",
  },
  gcfBase: {
    tr: "Ortak ata", en: "Base", de: "Basis", ru: "База", ar: "الأساس", es: "Base", fr: "Base", az: "Ortaq əcdad",
  },
  gcfOursHint: {
    tr: "Bizimki (şu anki dal)", en: "Ours (current branch)", de: "Unsere (aktueller Branch)", ru: "Наша (текущая ветка)", ar: "نسختنا (الفرع الحالي)", es: "Nuestra (rama actual)", fr: "Nôtre (branche actuelle)", az: "Bizimki (cari budaq)",
  },
  gcfTheirsHint: {
    tr: "Onlarınki (gelen değişiklik)", en: "Theirs (incoming change)", de: "Ihre (eingehende Änderung)", ru: "Их (входящее изменение)", ar: "نسختهم (التغيير الوارد)", es: "Suya (cambio entrante)", fr: "Leur version (changement entrant)", az: "Onlarınki (gələn dəyişiklik)",
  },
  gcfViewBlocks: {
    tr: "Bloklar", en: "Blocks", de: "Blöcke", ru: "Блоки", ar: "الكتل", es: "Bloques", fr: "Blocs", az: "Bloklar",
  },
  gcfViewThree: {
    tr: "Üç yönlü", en: "Three-way", de: "Dreiwege", ru: "Трёхстороннее", ar: "ثلاثي الاتجاه", es: "A tres bandas", fr: "À trois volets", az: "Üçtərəfli",
  },
  gcfBlockN: {
    tr: "Blok {n} / {total} · satır {line}", en: "Block {n} of {total} · line {line}", de: "Block {n} von {total} · Zeile {line}", ru: "Блок {n} из {total} · строка {line}", ar: "الكتلة {n} من {total} · السطر {line}", es: "Bloque {n} de {total} · línea {line}", fr: "Bloc {n} sur {total} · ligne {line}", az: "Blok {n} / {total} · sətir {line}",
  },
  gcfAllOurs: {
    tr: "Tümü bizimki", en: "All ours", de: "Alle unsere", ru: "Все наши", ar: "الكل نسختنا", es: "Todo nuestro", fr: "Tout le nôtre", az: "Hamısı bizimki",
  },
  gcfAllTheirs: {
    tr: "Tümü onlarınki", en: "All theirs", de: "Alle ihre", ru: "Все их", ar: "الكل نسختهم", es: "Todo suyo", fr: "Tout le leur", az: "Hamısı onlarınki",
  },
  gcfAllBoth: {
    tr: "Tümü ikisi", en: "All both", de: "Alle beide", ru: "Все обе", ar: "الكل كلاهما", es: "Todo ambas", fr: "Tout les deux", az: "Hamısı ikisi də",
  },
  gcfWholeOurs: {
    tr: "Dosya: bizimki", en: "File: ours", de: "Datei: unsere", ru: "Файл: наша версия", ar: "الملف: نسختنا", es: "Archivo: nuestra", fr: "Fichier : notre version", az: "Fayl: bizimki",
  },
  gcfWholeTheirs: {
    tr: "Dosya: onlarınki", en: "File: theirs", de: "Datei: ihre", ru: "Файл: их версия", ar: "الملف: نسختهم", es: "Archivo: suya", fr: "Fichier : leur version", az: "Fayl: onlarınki",
  },
  gcfSave: {
    tr: "Kaydet", en: "Save", de: "Speichern", ru: "Сохранить", ar: "حفظ", es: "Guardar", fr: "Enregistrer", az: "Yadda saxla",
  },
  gcfSaveStage: {
    tr: "Kaydet ve sahnele", en: "Save and stage", de: "Speichern und stagen", ru: "Сохранить и добавить в индекс", ar: "حفظ وتجهيز", es: "Guardar y preparar", fr: "Enregistrer et indexer", az: "Yadda saxla və səhnələ",
  },
  gcfSavedOpen: {
    tr: "Kaydedildi; {n} blok hâlâ çözülmedi, dosya sahnelenmedi.", en: "Saved; {n} blocks still unresolved, the file was not staged.", de: "Gespeichert; {n} Blöcke noch ungelöst, die Datei wurde nicht gestaged.", ru: "Сохранено; неразрешённых блоков: {n}, файл не добавлен в индекс.", ar: "تم الحفظ؛ لا تزال {n} كتل غير محلولة ولم يُجهَّز الملف.", es: "Guardado; quedan {n} bloques sin resolver, el archivo no se preparó.", fr: "Enregistré ; {n} blocs restent non résolus, le fichier n'a pas été indexé.", az: "Yadda saxlandı; {n} blok hələ həll olunmayıb, fayl səhnələnmədi.",
  },
  gcfSaved: {
    tr: "Kaydedildi (sahnelenmedi).", en: "Saved (not staged).", de: "Gespeichert (nicht gestaged).", ru: "Сохранено (не добавлено в индекс).", ar: "تم الحفظ (دون تجهيز).", es: "Guardado (sin preparar).", fr: "Enregistré (non indexé).", az: "Yadda saxlandı (səhnələnmədi).",
  },
  gcfStaged: {
    tr: "Çözüldü ve sahnelendi.", en: "Resolved and staged.", de: "Gelöst und gestaged.", ru: "Разрешено и добавлено в индекс.", ar: "تم الحل والتجهيز.", es: "Resuelto y preparado.", fr: "Résolu et indexé.", az: "Həll edildi və səhnələndi.",
  },
  gcfMarkersLeft: {
    tr: "Çakışma işaretleri kalmış; dosya sahnelenmedi. İşaretleri temizle ya da bloklara seçim yap.", en: "Conflict markers remain; the file was not staged. Remove the markers or choose for each block.", de: "Konfliktmarkierungen sind noch vorhanden; die Datei wurde nicht gestaged. Markierungen entfernen oder Blöcke wählen.", ru: "Остались маркеры конфликта; файл не добавлен в индекс. Удалите маркеры или выберите вариант для каждого блока.", ar: "لا تزال علامات التعارض موجودة؛ لم يُجهَّز الملف. أزل العلامات أو اختر لكل كتلة.", es: "Quedan marcadores de conflicto; el archivo no se preparó. Quita los marcadores o elige por bloque.", fr: "Des marqueurs de conflit subsistent ; le fichier n'a pas été indexé. Retire-les ou choisis pour chaque bloc.", az: "Konflikt işarələri qalıb; fayl səhnələnmədi. İşarələri silin və ya hər blok üçün seçim edin.",
  },
  gcfWholeOnly: {
    tr: "Bu dosya türünde (ikili, silinmiş, özel ya da gizli) yalnız bizimki ya da onlarınki seçilebilir.", en: "For this kind of file (binary, deleted, special or secret) you can only choose ours or theirs.", de: "Bei dieser Dateiart (binär, gelöscht, speziell oder geheim) kann nur unsere oder ihre Version gewählt werden.", ru: "Для такого файла (двоичного, удалённого, особого или секретного) можно выбрать только нашу или их версию.", ar: "لهذا النوع من الملفات (ثنائي أو محذوف أو خاص أو سري) يمكنك اختيار نسختنا أو نسختهم فقط.", es: "Para este tipo de archivo (binario, eliminado, especial o secreto) solo puedes elegir la nuestra o la suya.", fr: "Pour ce type de fichier (binaire, supprimé, spécial ou secret), seul « notre version » ou « leur version » est possible.", az: "Bu fayl növündə (ikili, silinmiş, xüsusi və ya gizli) yalnız bizimki və ya onlarınki seçilə bilər.",
  },
  gcfNoteUs: {
    tr: "Bu dosya bizim tarafta silinmiş; \"onlarınki\" dosyayı geri getirir, \"bizimki\" silmeyi korur.", en: "This file was deleted on our side; \"theirs\" brings it back, \"ours\" keeps it deleted.", de: "Diese Datei wurde bei uns gelöscht; \"Ihre\" bringt sie zurück, \"Unsere\" behält die Löschung.", ru: "Файл удалён у нас; «их версия» вернёт его, «наша» сохранит удаление.", ar: "حُذف هذا الملف من جهتنا؛ «نسختهم» تعيده و«نسختنا» تُبقيه محذوفًا.", es: "Este archivo se eliminó de nuestro lado; \"suya\" lo recupera, \"nuestra\" mantiene la eliminación.", fr: "Ce fichier a été supprimé de notre côté ; « leur version » le restaure, « notre version » garde la suppression.", az: "Bu fayl bizim tərəfdə silinib; \"onlarınki\" geri qaytarır, \"bizimki\" silinməni saxlayır.",
  },
  gcfNoteThem: {
    tr: "Bu dosya onların tarafında silinmiş; \"bizimki\" dosyayı korur, \"onlarınki\" siler.", en: "This file was deleted on their side; \"ours\" keeps it, \"theirs\" deletes it.", de: "Diese Datei wurde bei ihnen gelöscht; \"Unsere\" behält sie, \"Ihre\" löscht sie.", ru: "Файл удалён у них; «наша версия» сохранит его, «их» удалит.", ar: "حُذف هذا الملف من جهتهم؛ «نسختنا» تُبقيه و«نسختهم» تحذفه.", es: "Este archivo se eliminó de su lado; \"nuestra\" lo conserva, \"suya\" lo elimina.", fr: "Ce fichier a été supprimé de leur côté ; « notre version » le garde, « leur version » le supprime.", az: "Bu fayl onların tərəfində silinib; \"bizimki\" saxlayır, \"onlarınki\" silir.",
  },
  gcfUndoAll: {
    tr: "Tümünü geri al", en: "Undo all", de: "Alle zurücksetzen", ru: "Отменить всё", ar: "التراجع عن الكل", es: "Deshacer todo", fr: "Tout annuler", az: "Hamısını geri al",
  },
  gcfUndoConfirm: {
    tr: "Bu oturumda çözdüğün dosyalar özgün çakışma durumuna döner; sonradan yaptığın düzenlemeler kaybolur. Devam edilsin mi?", en: "Files you resolved in this session return to their original conflict state; edits made afterwards are lost. Continue?", de: "In dieser Sitzung gelöste Dateien kehren in den ursprünglichen Konfliktzustand zurück; spätere Änderungen gehen verloren. Fortfahren?", ru: "Файлы, разрешённые в этом сеансе, вернутся в исходное конфликтное состояние; последующие правки будут потеряны. Продолжить?", ar: "ستعود الملفات التي حللتها في هذه الجلسة إلى حالة التعارض الأصلية؛ وستضيع التعديلات اللاحقة. هل تتابع؟", es: "Los archivos resueltos en esta sesión vuelven a su estado de conflicto original; se pierden las ediciones posteriores. ¿Continuar?", fr: "Les fichiers résolus dans cette session reviennent à leur état de conflit d'origine ; les modifications ultérieures sont perdues. Continuer ?", az: "Bu sessiyada həll etdiyiniz fayllar ilkin konflikt vəziyyətinə qayıdır; sonradan etdiyiniz düzəlişlər itir. Davam edilsin?",
  },
  gcfUndone: {
    tr: "{n} dosya özgün çakışmaya döndürüldü.", en: "{n} files restored to their original conflict.", de: "{n} Dateien in den ursprünglichen Konflikt zurückversetzt.", ru: "Файлов возвращено в исходный конфликт: {n}.", ar: "أُعيد {n} ملفات إلى التعارض الأصلي.", es: "{n} archivos devueltos a su conflicto original.", fr: "{n} fichiers remis dans leur conflit d'origine.", az: "{n} fayl ilkin konfliktə qaytarıldı.",
  },
  gcfUndoNone: {
    tr: "Geri alınacak bir şey yok ya da geri alınamadı.", en: "Nothing to undo, or it could not be undone.", de: "Nichts rückgängig zu machen, oder es war nicht möglich.", ru: "Нечего отменять, либо отмена не удалась.", ar: "لا شيء للتراجع عنه أو تعذّر التراجع.", es: "Nada que deshacer, o no se pudo deshacer.", fr: "Rien à annuler, ou l'annulation a échoué.", az: "Geri alınacaq bir şey yoxdur və ya geri alına bilmədi.",
  },
  gcfContinue: {
    tr: "İşlemi sürdür", en: "Continue operation", de: "Vorgang fortsetzen", ru: "Продолжить операцию", ar: "متابعة العملية", es: "Continuar la operación", fr: "Poursuivre l'opération", az: "Əməliyyatı davam etdir",
  },
  gcfAbort: {
    tr: "İşlemi iptal et", en: "Abort operation", de: "Vorgang abbrechen", ru: "Прервать операцию", ar: "إلغاء العملية", es: "Cancelar la operación", fr: "Abandonner l'opération", az: "Əməliyyatı ləğv et",
  },
  gcfAbortConfirm: {
    tr: "İşlem iptal edilir ve dosyalar işlemden önceki hâline döner; çözümlerin kaybolur. Devam edilsin mi?", en: "The operation is aborted and files return to their state before it; your resolutions are lost. Continue?", de: "Der Vorgang wird abgebrochen und die Dateien kehren in den Zustand davor zurück; Ihre Lösungen gehen verloren. Fortfahren?", ru: "Операция будет прервана, файлы вернутся в прежнее состояние; ваши решения будут потеряны. Продолжить?", ar: "ستُلغى العملية وتعود الملفات إلى حالتها قبلها؛ وستضيع حلولك. هل تتابع؟", es: "La operación se cancela y los archivos vuelven a su estado anterior; se pierden tus resoluciones. ¿Continuar?", fr: "L'opération est abandonnée et les fichiers reviennent à leur état antérieur ; tes résolutions sont perdues. Continuer ?", az: "Əməliyyat ləğv edilir və fayllar əvvəlki vəziyyətinə qayıdır; həllləriniz itir. Davam edilsin?",
  },
  gcfContinued: {
    tr: "İşlem sürdürüldü.", en: "Operation continued.", de: "Vorgang fortgesetzt.", ru: "Операция продолжена.", ar: "تمت متابعة العملية.", es: "Operación continuada.", fr: "Opération poursuivie.", az: "Əməliyyat davam etdirildi.",
  },
  gcfAborted: {
    tr: "İşlem iptal edildi.", en: "Operation aborted.", de: "Vorgang abgebrochen.", ru: "Операция прервана.", ar: "تم إلغاء العملية.", es: "Operación cancelada.", fr: "Opération abandonnée.", az: "Əməliyyat ləğv edildi.",
  },
  gcfNoOp: {
    tr: "Sürdürülecek ya da iptal edilecek bir işlem yok (örneğin stash uygulaması). Dosyaları çözüp sahnelemen yeterli.", en: "There is no operation to continue or abort (for example after applying a stash). Resolving and staging the files is enough.", de: "Es gibt keinen Vorgang zum Fortsetzen oder Abbrechen (z. B. nach dem Anwenden eines Stash). Dateien lösen und stagen genügt.", ru: "Нет операции для продолжения или отмены (например, после применения stash). Достаточно разрешить файлы и добавить их в индекс.", ar: "لا توجد عملية للمتابعة أو الإلغاء (مثلًا بعد تطبيق stash). يكفي حلّ الملفات وتجهيزها.", es: "No hay una operación que continuar o cancelar (por ejemplo tras aplicar un stash). Basta con resolver y preparar los archivos.", fr: "Aucune opération à poursuivre ou abandonner (par exemple après l'application d'un stash). Il suffit de résoudre et d'indexer les fichiers.", az: "Davam etdiriləcək və ya ləğv ediləcək əməliyyat yoxdur (məsələn, stash tətbiqindən sonra). Faylları həll edib səhnələmək kifayətdir.",
  },
  gcfNeedAll: {
    tr: "Önce tüm dosyaları çöz.", en: "Resolve all files first.", de: "Zuerst alle Dateien lösen.", ru: "Сначала разрешите все файлы.", ar: "حلّ جميع الملفات أولًا.", es: "Primero resuelve todos los archivos.", fr: "Résous d'abord tous les fichiers.", az: "Əvvəlcə bütün faylları həll edin.",
  },
  gcfStale: {
    tr: "Dosya arada değişti; içerik yenilendi, seçimlerini kontrol et.", en: "The file changed meanwhile; its content was refreshed, check your choices.", de: "Die Datei hat sich inzwischen geändert; der Inhalt wurde aktualisiert, Auswahl prüfen.", ru: "Файл тем временем изменился; содержимое обновлено, проверьте свой выбор.", ar: "تغيّر الملف في هذه الأثناء؛ جرى تحديث المحتوى، راجع اختياراتك.", es: "El archivo cambió mientras tanto; se actualizó su contenido, revisa tus elecciones.", fr: "Le fichier a changé entre-temps ; son contenu a été actualisé, vérifie tes choix.", az: "Fayl arada dəyişib; məzmun yeniləndi, seçimlərinizi yoxlayın.",
  },
  gcfFail: {
    tr: "İşlem tamamlanamadı; dosya değişmedi.", en: "The operation could not be completed; the file was not changed.", de: "Der Vorgang konnte nicht abgeschlossen werden; die Datei wurde nicht geändert.", ru: "Операцию не удалось завершить; файл не изменён.", ar: "تعذّر إكمال العملية؛ لم يتغيّر الملف.", es: "No se pudo completar la operación; el archivo no cambió.", fr: "L'opération n'a pas pu aboutir ; le fichier n'a pas été modifié.", az: "Əməliyyat tamamlanmadı; fayl dəyişmədi.",
  },
  gcfBackup: {
    tr: "Dosyaya yazmadan önce özgün hâli .git klasörüne yedeklenir; işlem bitince yedek silinir.", en: "Before writing, the original file is backed up inside the .git folder; the backup is removed when the operation ends.", de: "Vor dem Schreiben wird die Originaldatei im .git-Ordner gesichert; die Sicherung wird nach dem Vorgang gelöscht.", ru: "Перед записью исходный файл копируется в папку .git; после завершения операции копия удаляется.", ar: "قبل الكتابة تُنسخ النسخة الأصلية احتياطيًا داخل مجلد .git وتُحذف النسخة عند انتهاء العملية.", es: "Antes de escribir, el archivo original se respalda dentro de la carpeta .git; la copia se elimina al terminar la operación.", fr: "Avant l'écriture, le fichier d'origine est sauvegardé dans le dossier .git ; la copie est supprimée à la fin de l'opération.", az: "Yazmazdan əvvəl ilkin fayl .git qovluğunda ehtiyat nüsxə kimi saxlanılır; əməliyyat bitəndə nüsxə silinir.",
  },
  gcfColBase: {
    tr: "Ortak ata (base)", en: "Base (common ancestor)", de: "Basis (gemeinsamer Vorfahre)", ru: "База (общий предок)", ar: "الأساس (السلف المشترك)", es: "Base (ancestro común)", fr: "Base (ancêtre commun)", az: "Baza (ortaq əcdad)",
  },
  gcfColOurs: {
    tr: "Bizimki (ours)", en: "Ours", de: "Unsere (ours)", ru: "Наша (ours)", ar: "نسختنا (ours)", es: "Nuestra (ours)", fr: "Notre version (ours)", az: "Bizimki (ours)",
  },
  gcfColTheirs: {
    tr: "Onlarınki (theirs)", en: "Theirs", de: "Ihre (theirs)", ru: "Их (theirs)", ar: "نسختهم (theirs)", es: "Suya (theirs)", fr: "Leur version (theirs)", az: "Onlarınki (theirs)",
  },
  gcfThreeNA: {
    tr: "Üç yönlü içerik gösterilemiyor (ikili, çok büyük ya da bu tarafta dosya yok).", en: "The three-way content cannot be shown (binary, too large, or the file is absent on this side).", de: "Der Dreiwege-Inhalt kann nicht angezeigt werden (binär, zu groß oder Datei auf dieser Seite nicht vorhanden).", ru: "Трёхстороннее содержимое недоступно (двоичный файл, слишком большой или файла нет с этой стороны).", ar: "تعذّر عرض المحتوى الثلاثي (ثنائي أو كبير جدًا أو الملف غير موجود في هذا الجانب).", es: "No se puede mostrar el contenido a tres bandas (binario, demasiado grande o el archivo no existe en este lado).", fr: "Le contenu à trois volets ne peut pas être affiché (binaire, trop volumineux ou fichier absent de ce côté).", az: "Üçtərəfli məzmun göstərilə bilmir (ikili, çox böyük və ya bu tərəfdə fayl yoxdur).",
  },
  gcfMalformed: {
    tr: "Çakışma işaretleri bozuk ya da iç içe; blok çözümü yapılamıyor. Dosyayı düzenleyicide elle düzelt ya da bizimki/onlarınki seç.", en: "Conflict markers are malformed or nested; block resolution is unavailable. Fix the file by hand in the editor, or choose ours/theirs.", de: "Konfliktmarkierungen sind fehlerhaft oder verschachtelt; Blocklösung nicht möglich. Datei im Editor von Hand korrigieren oder unsere/ihre wählen.", ru: "Маркеры конфликта повреждены или вложены; разрешение по блокам недоступно. Исправьте файл вручную в редакторе или выберите нашу/их версию.", ar: "علامات التعارض تالفة أو متداخلة؛ حلّ الكتل غير متاح. أصلح الملف يدويًا في المحرر أو اختر نسختنا/نسختهم.", es: "Los marcadores de conflicto están mal formados o anidados; no se puede resolver por bloques. Corrige el archivo a mano en el editor o elige la nuestra/suya.", fr: "Les marqueurs de conflit sont mal formés ou imbriqués ; la résolution par bloc est impossible. Corrige le fichier à la main dans l'éditeur ou choisis notre/leur version.", az: "Konflikt işarələri pozulub və ya içiçədir; blok həlli mümkün deyil. Faylı redaktorda əllə düzəldin və ya bizimki/onlarınkı seçin.",
  },
  gcfNoMarkers: {
    tr: "Dosyada çakışma işareti yok (elle düzenlenmiş olabilir). Sonucu beğendiysen olduğu gibi sahnele.", en: "The file has no conflict markers (it may have been edited by hand). If the result is fine, stage it as it is.", de: "Die Datei hat keine Konfliktmarkierungen (evtl. von Hand bearbeitet). Ist das Ergebnis in Ordnung, unverändert stagen.", ru: "В файле нет маркеров конфликта (возможно, его правили вручную). Если результат устраивает, добавьте его в индекс как есть.", ar: "لا توجد علامات تعارض في الملف (ربما عُدّل يدويًا). إن كانت النتيجة جيدة فجهّزه كما هو.", es: "El archivo no tiene marcadores de conflicto (quizá se editó a mano). Si el resultado es correcto, prepáralo tal cual.", fr: "Le fichier n'a pas de marqueurs de conflit (peut-être modifié à la main). Si le résultat convient, indexe-le tel quel.", az: "Faylda konflikt işarəsi yoxdur (əllə redaktə edilmiş ola bilər). Nəticə uyğundursa olduğu kimi səhnələyin.",
  },
  gcfStageAsIs: {
    tr: "Olduğu gibi sahnele", en: "Stage as is", de: "Unverändert stagen", ru: "Добавить в индекс как есть", ar: "تجهيز كما هو", es: "Preparar tal cual", fr: "Indexer tel quel", az: "Olduğu kimi səhnələ",
  },
  gcfOpenEditor: {
    tr: "Düzenleyicide aç", en: "Open in editor", de: "Im Editor öffnen", ru: "Открыть в редакторе", ar: "فتح في المحرر", es: "Abrir en el editor", fr: "Ouvrir dans l'éditeur", az: "Redaktorda aç",
  },
  gcfConflictOpen: {
    tr: "Çakışma çıktı; işlem açık bırakıldı. Çakışma çözücüyle çöz ya da işlemi iptal et.", en: "A conflict occurred; the operation was left open. Resolve it with the conflict resolver or abort the operation.", de: "Es gab einen Konflikt; der Vorgang blieb offen. Mit dem Konfliktlöser lösen oder den Vorgang abbrechen.", ru: "Возник конфликт; операция оставлена открытой. Разрешите его в средстве разрешения конфликтов или прервите операцию.", ar: "حدث تعارض؛ تُركت العملية مفتوحة. حلّه بأداة حلّ التعارضات أو ألغِ العملية.", es: "Hubo un conflicto; la operación quedó abierta. Resuélvelo con el resolutor de conflictos o cancela la operación.", fr: "Un conflit est survenu ; l'opération est restée ouverte. Résous-le avec le résolveur de conflits ou abandonne l'opération.", az: "Konflikt yarandı; əməliyyat açıq saxlanıldı. Konflikt həlledicisi ilə həll edin və ya əməliyyatı ləğv edin.",
  },
  gcfMarkersStage: {
    tr: "Çakışma işareti kalan dosya sahnelenmez. Önce çakışmayı çöz.", en: "A file that still has conflict markers is not staged. Resolve the conflict first.", de: "Eine Datei mit Konfliktmarkierungen wird nicht gestaged. Zuerst den Konflikt lösen.", ru: "Файл с остаточными маркерами конфликта не добавляется в индекс. Сначала разрешите конфликт.", ar: "لا يُجهَّز ملف ما زالت فيه علامات التعارض. حلّ التعارض أولًا.", es: "Un archivo con marcadores de conflicto no se prepara. Resuelve primero el conflicto.", fr: "Un fichier qui contient encore des marqueurs de conflit n'est pas indexé. Résous d'abord le conflit.", az: "Konflikt işarəsi qalan fayl səhnələnmir. Əvvəlcə konflikti həll edin.",
  },
  gcfPickFor: {
    tr: "Blok {n} için seçim", en: "Choice for block {n}", de: "Auswahl für Block {n}", ru: "Выбор для блока {n}", ar: "الاختيار للكتلة {n}", es: "Elección para el bloque {n}", fr: "Choix pour le bloc {n}", az: "Blok {n} üçün seçim",
  },
  gcfUnresolved: {
    tr: "{n} blok için seçim yapılmadı", en: "{n} blocks have no choice yet", de: "Für {n} Blöcke wurde noch nichts gewählt", ru: "Для блоков без выбора: {n}", ar: "لم يُختر شيء لـ {n} كتل بعد", es: "{n} bloques sin elección todavía", fr: "{n} blocs sans choix pour l'instant", az: "{n} blok üçün hələ seçim edilməyib",
  },
  gcfLoading: {
    tr: "Yükleniyor…", en: "Loading…", de: "Wird geladen…", ru: "Загрузка…", ar: "جارٍ التحميل…", es: "Cargando…", fr: "Chargement…", az: "Yüklənir…",
  },
  gcfTooMany: {
    tr: "Bu dosyada çok fazla çakışma bloğu var; bloklar gösterilmiyor. Bizimki/onlarınki seç ya da düzenleyicide elle çöz.", en: "This file has too many conflict blocks to show. Choose ours/theirs or resolve it by hand in the editor.", de: "Diese Datei hat zu viele Konfliktblöcke zum Anzeigen. Unsere/ihre wählen oder im Editor von Hand lösen.", ru: "В файле слишком много блоков конфликта для показа. Выберите нашу/их версию или разрешите вручную в редакторе.", ar: "يحتوي هذا الملف على كتل تعارض أكثر من أن تُعرض. اختر نسختنا/نسختهم أو حلّه يدويًا في المحرر.", es: "Este archivo tiene demasiados bloques de conflicto para mostrarlos. Elige la nuestra/suya o resuélvelo a mano en el editor.", fr: "Ce fichier contient trop de blocs de conflit pour être affiché. Choisis notre/leur version ou résous-le à la main dans l'éditeur.", az: "Bu faylda göstərilə bilməyəcək qədər çox konflikt bloku var. Bizimki/onlarınkı seçin və ya redaktorda əllə həll edin.",
  },
  gcfStatus: {
    tr: "{done} / {total} dosya çözüldü", en: "{done} of {total} files resolved", de: "{done} von {total} Dateien gelöst", ru: "Разрешено файлов: {done} из {total}", ar: "تم حلّ {done} من {total} ملفات", es: "{done} de {total} archivos resueltos", fr: "{done} fichiers résolus sur {total}", az: "{done} / {total} fayl həll edildi",
  },
  gcfLineEnds: {
    tr: "Satır sonları (CRLF/LF) olduğu gibi korunur.", en: "Line endings (CRLF/LF) are preserved as they are.", de: "Zeilenenden (CRLF/LF) bleiben unverändert erhalten.", ru: "Окончания строк (CRLF/LF) сохраняются как есть.", ar: "تُحفظ نهايات الأسطر (CRLF/LF) كما هي.", es: "Los finales de línea (CRLF/LF) se conservan tal cual.", fr: "Les fins de ligne (CRLF/LF) sont conservées telles quelles.", az: "Sətir sonları (CRLF/LF) olduğu kimi saxlanılır.",
  },
  gcfAiAsk: {
    tr: "Yapay zekâ önerisi", en: "AI suggestion", de: "KI-Vorschlag", ru: "Подсказка ИИ", ar: "اقتراح الذكاء الاصطناعي", es: "Sugerencia de IA", fr: "Suggestion de l’IA", az: "Süni intellekt təklifi",
  },
  gcfAiBusy: {
    tr: "Düşünüyor…", en: "Thinking…", de: "Denkt nach…", ru: "Думаю…", ar: "جارٍ التفكير…", es: "Pensando…", fr: "Réflexion…", az: "Düşünür…",
  },
  gcfAiOurs: {
    tr: "Bizimki", en: "Ours", de: "Unsere", ru: "Наша", ar: "لدينا", es: "Nuestra", fr: "Nôtre", az: "Bizimki",
  },
  gcfAiTheirs: {
    tr: "Onlarınki", en: "Theirs", de: "Ihre", ru: "Их", ar: "لديهم", es: "Suya", fr: "Leur", az: "Onlarınki",
  },
  gcfAiPick: {
    tr: "Öneri: {pick}", en: "Suggestion: {pick}", de: "Vorschlag: {pick}", ru: "Предложение: {pick}", ar: "الاقتراح: {pick}", es: "Sugerencia: {pick}", fr: "Suggestion : {pick}", az: "Təklif: {pick}",
  },
  gcfAiApply: {
    tr: "Öneriyi seç", en: "Select suggestion", de: "Vorschlag wählen", ru: "Выбрать предложение", ar: "اختيار الاقتراح", es: "Seleccionar sugerencia", fr: "Choisir la suggestion", az: "Təklifi seç",
  },
  gcfAiNoPick: {
    tr: "Model net bir seçim önermedi; kendin seç.", en: "The model gave no clear choice; pick yourself.", de: "Das Modell hat keine klare Wahl genannt; wähle selbst.", ru: "Модель не дала чёткого выбора; выберите сами.", ar: "لم يقدّم النموذج خيارًا واضحًا؛ اختر بنفسك.", es: "El modelo no dio una opción clara; elige tú.", fr: "Le modèle n’a pas donné de choix net ; choisissez vous-même.", az: "Model aydın seçim təklif etmədi; özün seç.",
  },
  gcfAiSecret: {
    tr: "Gizli dosyalarda yapay zekâ kullanılmaz.", en: "AI is never used on secret files.", de: "Bei geheimen Dateien wird keine KI verwendet.", ru: "Для секретных файлов ИИ не используется.", ar: "لا يُستخدم الذكاء الاصطناعي مع الملفات السرية.", es: "No se usa IA en archivos secretos.", fr: "L’IA n’est jamais utilisée sur les fichiers secrets.", az: "Gizli fayllarda süni intellekt istifadə olunmur.",
  },
  gcfAiNote: {
    tr: "Yerel model yanılabilir; kod yazmaz, yalnız seçim önerir. Seçimi sen onaylarsın.", en: "A local model can be wrong; it writes no code, it only suggests a choice. You confirm the choice.", de: "Ein lokales Modell kann irren; es schreibt keinen Code, es schlägt nur eine Wahl vor. Du bestätigst die Wahl.", ru: "Локальная модель может ошибаться; она не пишет код, а лишь предлагает выбор. Выбор подтверждаете вы.", ar: "قد يخطئ النموذج المحلي؛ لا يكتب شيفرة بل يقترح خيارًا فقط. أنت من يؤكد الاختيار.", es: "Un modelo local puede equivocarse; no escribe código, solo sugiere una opción. Tú confirmas la elección.", fr: "Un modèle local peut se tromper ; il n’écrit pas de code, il suggère seulement un choix. Vous confirmez le choix.", az: "Yerli model yanıla bilər; kod yazmır, yalnız seçim təklif edir. Seçimi sən təsdiqləyirsən.",
  },
  gcfAiFailed: {
    tr: "Öneri alınamadı (model kurulu mu?).", en: "Could not get a suggestion (is a model installed?).", de: "Kein Vorschlag erhalten (ist ein Modell installiert?).", ru: "Не удалось получить предложение (установлена ли модель?).", ar: "تعذّر الحصول على اقتراح (هل النموذج مثبّت؟).", es: "No se pudo obtener una sugerencia (¿hay un modelo instalado?).", fr: "Impossible d’obtenir une suggestion (un modèle est-il installé ?).", az: "Təklif alınmadı (model quraşdırılıb?).",
  },
} satisfies Record<string, Dict>;

export type GcfTextKey = keyof typeof GCF_TEXT;

registerTexts(GCF_TEXT);
