// Editör + gezgin üçüncü tur metinleri (8 dil): gezgin tür süzgeci, sekme grupları, değişen dosyalar gezintisi, arama kapsam önayarları.
// Modül yüklenince kendini t() kaydına ekler; kullanan bileşenler bu dosyayı içe aktarmalıdır.
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const EE_TEXT = {
  eeFilterPh: {
    tr: "Süz: ad, ext:ts, .md…", en: "Filter: name, ext:ts, .md…", de: "Filtern: Name, ext:ts, .md…", ru: "Фильтр: имя, ext:ts, .md…", ar: "تصفية: اسم، ext:ts، .md…", es: "Filtrar: nombre, ext:ts, .md…", fr: "Filtrer : nom, ext:ts, .md…", az: "Süz: ad, ext:ts, .md…",
  },
  eeFilterHelp: {
    tr: "Ad parçası yaz. Dosya türüne göre süzmek için ext:ts,tsx ya da .md yaz; ikisini birleştirebilirsin (ör. ext:ts auth).",
    en: "Type part of a name. To filter by file type, type ext:ts,tsx or .md; you can combine both (e.g. ext:ts auth).",
    de: "Namensteil eingeben. Zum Filtern nach Dateityp ext:ts,tsx oder .md eingeben; beides lässt sich kombinieren (z. B. ext:ts auth).",
    ru: "Введи часть имени. Чтобы отфильтровать по типу файла, введи ext:ts,tsx или .md; можно сочетать (напр. ext:ts auth).",
    ar: "اكتب جزءًا من الاسم. للتصفية حسب نوع الملف اكتب ext:ts,tsx أو .md؛ ويمكن الجمع بين الاثنين (مثل ext:ts auth).",
    es: "Escribe parte del nombre. Para filtrar por tipo de archivo escribe ext:ts,tsx o .md; puedes combinar ambos (p. ej. ext:ts auth).",
    fr: "Saisis une partie du nom. Pour filtrer par type de fichier, saisis ext:ts,tsx ou .md ; tu peux combiner les deux (p. ex. ext:ts auth).",
    az: "Adın bir hissəsini yaz. Fayl növünə görə süzmək üçün ext:ts,tsx və ya .md yaz; ikisini birləşdirə bilərsən (məs. ext:ts auth).",
  },
  eeTabSets: {
    tr: "Sekme grupları", en: "Tab groups", de: "Tab-Gruppen", ru: "Группы вкладок", ar: "مجموعات علامات التبويب", es: "Grupos de pestañas", fr: "Groupes d'onglets", az: "Vərəq qrupları",
  },
  eeTsNameLabel: {
    tr: "Grup adı", en: "Group name", de: "Gruppenname", ru: "Название группы", ar: "اسم المجموعة", es: "Nombre del grupo", fr: "Nom du groupe", az: "Qrup adı",
  },
  eeTsNamePh: {
    tr: "ör. Hata ayıklama", en: "e.g. Debugging", de: "z. B. Fehlersuche", ru: "напр. Отладка", ar: "مثال: تصحيح الأخطاء", es: "p. ej. Depuración", fr: "p. ex. Débogage", az: "məs. Xəta axtarışı",
  },
  eeTsSave: {
    tr: "Açık sekmeleri kaydet", en: "Save open tabs", de: "Offene Tabs speichern", ru: "Сохранить открытые вкладки", ar: "حفظ علامات التبويب المفتوحة", es: "Guardar pestañas abiertas", fr: "Enregistrer les onglets ouverts", az: "Açıq vərəqləri saxla",
  },
  eeTsEmpty: {
    tr: "Kayıtlı grup yok. Açık sekmelerini bir ad vererek kaydedebilirsin.", en: "No saved groups yet. Give your open tabs a name to save them.", de: "Noch keine gespeicherten Gruppen. Gib deinen offenen Tabs einen Namen, um sie zu speichern.", ru: "Сохранённых групп пока нет. Дай имя открытым вкладкам, чтобы сохранить их.", ar: "لا توجد مجموعات محفوظة بعد. أعطِ علامات التبويب المفتوحة اسمًا لحفظها.", es: "Aún no hay grupos guardados. Ponles nombre a tus pestañas abiertas para guardarlas.", fr: "Aucun groupe enregistré. Donne un nom à tes onglets ouverts pour les enregistrer.", az: "Hələ saxlanmış qrup yoxdur. Açıq vərəqlərə ad verib saxla.",
  },
  eeTsRestore: {
    tr: "{n} grubunu geri yükle ({c} dosya)", en: "Restore group {n} ({c} files)", de: "Gruppe {n} wiederherstellen ({c} Dateien)", ru: "Восстановить группу {n} ({c} файлов)", ar: "استعادة المجموعة {n} ({c} ملفات)", es: "Restaurar el grupo {n} ({c} archivos)", fr: "Restaurer le groupe {n} ({c} fichiers)", az: "{n} qrupunu bərpa et ({c} fayl)",
  },
  eeTsDelete: {
    tr: "{n} grubunu sil", en: "Delete group {n}", de: "Gruppe {n} löschen", ru: "Удалить группу {n}", ar: "حذف المجموعة {n}", es: "Eliminar el grupo {n}", fr: "Supprimer le groupe {n}", az: "{n} qrupunu sil",
  },
  eeTsForgetAll: {
    tr: "Tümünü unut", en: "Forget all", de: "Alle vergessen", ru: "Забыть все", ar: "نسيان الكل", es: "Olvidar todo", fr: "Tout oublier", az: "Hamısını unut",
  },
  eeTsForgetSure: {
    tr: "Emin misin? Tüm gruplar silinir", en: "Sure? All groups will be deleted", de: "Sicher? Alle Gruppen werden gelöscht", ru: "Точно? Все группы будут удалены", ar: "هل أنت متأكد؟ ستُحذف كل المجموعات", es: "¿Seguro? Se eliminarán todos los grupos", fr: "Sûr ? Tous les groupes seront supprimés", az: "Əminsən? Bütün qruplar silinəcək",
  },
  eeTsClose: {
    tr: "Kapat", en: "Close", de: "Schließen", ru: "Закрыть", ar: "إغلاق", es: "Cerrar", fr: "Fermer", az: "Bağla",
  },
  eeTsPrivacy: {
    tr: "Yalnız çalışma klasöründeki dosyaların yolları ve grup adı bu cihazda saklanır; içerik saklanmaz, hiçbir yere gönderilmez.",
    en: "Only the paths of files inside the workspace folder and the group name are stored on this device; no content is stored and nothing is sent anywhere.",
    de: "Nur die Pfade von Dateien im Arbeitsordner und der Gruppenname werden auf diesem Gerät gespeichert; kein Inhalt, nichts wird irgendwohin gesendet.",
    ru: "На этом устройстве хранятся только пути к файлам в рабочей папке и название группы; содержимое не сохраняется и никуда не отправляется.",
    ar: "يُخزَّن على هذا الجهاز فقط مسارات الملفات داخل مجلد العمل واسم المجموعة؛ لا يُخزَّن أي محتوى ولا يُرسَل شيء إلى أي مكان.",
    es: "Solo se guardan en este dispositivo las rutas de los archivos de la carpeta de trabajo y el nombre del grupo; no se guarda contenido ni se envía nada.",
    fr: "Seuls les chemins des fichiers du dossier de travail et le nom du groupe sont stockés sur cet appareil ; aucun contenu n'est stocké et rien n'est envoyé.",
    az: "Bu cihazda yalnız iş qovluğundakı faylların yolları və qrup adı saxlanır; məzmun saxlanmır və heç yerə göndərilmir.",
  },
  eeTsSaved: {
    tr: "\"{n}\" grubu kaydedildi ({c} dosya).", en: "Group \"{n}\" saved ({c} files).", de: "Gruppe \"{n}\" gespeichert ({c} Dateien).", ru: "Группа \"{n}\" сохранена ({c} файлов).", ar: "تم حفظ المجموعة \"{n}\" ({c} ملفات).", es: "Grupo \"{n}\" guardado ({c} archivos).", fr: "Groupe \"{n}\" enregistré ({c} fichiers).", az: "\"{n}\" qrupu saxlandı ({c} fayl).",
  },
  eeTsUpdated: {
    tr: "\"{n}\" grubu güncellendi ({c} dosya).", en: "Group \"{n}\" updated ({c} files).", de: "Gruppe \"{n}\" aktualisiert ({c} Dateien).", ru: "Группа \"{n}\" обновлена ({c} файлов).", ar: "تم تحديث المجموعة \"{n}\" ({c} ملفات).", es: "Grupo \"{n}\" actualizado ({c} archivos).", fr: "Groupe \"{n}\" mis à jour ({c} fichiers).", az: "\"{n}\" qrupu yeniləndi ({c} fayl).",
  },
  eeTsNoFiles: {
    tr: "Kaydedilecek dosya yok. Yalnız çalışma klasöründeki açık dosyalar kaydedilir (adsız ve fark sekmeleri hariç).", en: "No files to save. Only open files inside the workspace folder are saved (untitled and diff tabs are left out).", de: "Keine Dateien zum Speichern. Nur offene Dateien im Arbeitsordner werden gespeichert (ohne unbenannte und Diff-Tabs).", ru: "Нет файлов для сохранения. Сохраняются только открытые файлы в рабочей папке (без безымянных и diff-вкладок).", ar: "لا توجد ملفات للحفظ. تُحفظ فقط الملفات المفتوحة داخل مجلد العمل (باستثناء الملفات بلا اسم وعلامات المقارنة).", es: "No hay archivos que guardar. Solo se guardan los archivos abiertos de la carpeta de trabajo (sin pestañas sin título ni de diferencias).", fr: "Aucun fichier à enregistrer. Seuls les fichiers ouverts du dossier de travail sont enregistrés (sans onglets sans titre ni de différences).", az: "Saxlanacaq fayl yoxdur. Yalnız iş qovluğundakı açıq fayllar saxlanır (adsız və fərq vərəqləri xaric).",
  },
  eeTsNoName: {
    tr: "Önce grup için bir ad yaz.", en: "Type a name for the group first.", de: "Gib zuerst einen Namen für die Gruppe ein.", ru: "Сначала введи название группы.", ar: "اكتب اسمًا للمجموعة أولًا.", es: "Primero escribe un nombre para el grupo.", fr: "Saisis d'abord un nom pour le groupe.", az: "Əvvəlcə qrup üçün ad yaz.",
  },
  eeTsFull: {
    tr: "En fazla {c} grup saklanır. Yeni grup için önce birini sil ya da mevcut bir adı yeniden kullan.", en: "At most {c} groups are kept. Delete one first or reuse an existing name.", de: "Es werden höchstens {c} Gruppen gespeichert. Lösche zuerst eine oder verwende einen vorhandenen Namen erneut.", ru: "Хранится не более {c} групп. Сначала удали одну или используй существующее название.", ar: "يُحتفظ بحد أقصى {c} مجموعة. احذف واحدة أولًا أو أعد استخدام اسم موجود.", es: "Se guardan como máximo {c} grupos. Elimina uno primero o reutiliza un nombre existente.", fr: "{c} groupes au maximum sont conservés. Supprime-en un d'abord ou réutilise un nom existant.", az: "Ən çox {c} qrup saxlanır. Əvvəlcə birini sil və ya mövcud adı yenidən istifadə et.",
  },
  eeTsStorage: {
    tr: "Grup kaydedilemedi: tarayıcı depolaması kullanılamıyor.", en: "The group could not be saved: browser storage is unavailable.", de: "Die Gruppe konnte nicht gespeichert werden: Browser-Speicher nicht verfügbar.", ru: "Не удалось сохранить группу: хранилище недоступно.", ar: "تعذّر حفظ المجموعة: التخزين غير متاح.", es: "No se pudo guardar el grupo: el almacenamiento no está disponible.", fr: "Impossible d'enregistrer le groupe : stockage indisponible.", az: "Qrup saxlanmadı: yaddaş əlçatan deyil.",
  },
  eeTsRestored: {
    tr: "\"{n}\" grubu geri yüklendi: {c} dosya açıldı.", en: "Group \"{n}\" restored: {c} files opened.", de: "Gruppe \"{n}\" wiederhergestellt: {c} Dateien geöffnet.", ru: "Группа \"{n}\" восстановлена: открыто файлов — {c}.", ar: "تمت استعادة المجموعة \"{n}\": فُتح {c} ملفات.", es: "Grupo \"{n}\" restaurado: {c} archivos abiertos.", fr: "Groupe \"{n}\" restauré : {c} fichiers ouverts.", az: "\"{n}\" qrupu bərpa olundu: {c} fayl açıldı.",
  },
  eeTsRestoredMissing: {
    tr: "\"{n}\" grubu geri yüklendi: {c} dosya açıldı, {m} dosya bulunamadı.", en: "Group \"{n}\" restored: {c} files opened, {m} not found.", de: "Gruppe \"{n}\" wiederhergestellt: {c} Dateien geöffnet, {m} nicht gefunden.", ru: "Группа \"{n}\" восстановлена: открыто {c}, не найдено {m}.", ar: "تمت استعادة المجموعة \"{n}\": فُتح {c} ملفات، وتعذّر العثور على {m}.", es: "Grupo \"{n}\" restaurado: {c} archivos abiertos, {m} no encontrados.", fr: "Groupe \"{n}\" restauré : {c} fichiers ouverts, {m} introuvables.", az: "\"{n}\" qrupu bərpa olundu: {c} fayl açıldı, {m} fayl tapılmadı.",
  },
  eeTsDeleted: {
    tr: "\"{n}\" grubu silindi.", en: "Group \"{n}\" deleted.", de: "Gruppe \"{n}\" gelöscht.", ru: "Группа \"{n}\" удалена.", ar: "تم حذف المجموعة \"{n}\".", es: "Grupo \"{n}\" eliminado.", fr: "Groupe \"{n}\" supprimé.", az: "\"{n}\" qrupu silindi.",
  },
  eeTsForgotten: {
    tr: "Tüm sekme grupları silindi.", en: "All tab groups were deleted.", de: "Alle Tab-Gruppen wurden gelöscht.", ru: "Все группы вкладок удалены.", ar: "تم حذف كل مجموعات علامات التبويب.", es: "Se eliminaron todos los grupos de pestañas.", fr: "Tous les groupes d'onglets ont été supprimés.", az: "Bütün vərəq qrupları silindi.",
  },
  eeNextChanged: {
    tr: "Sonraki değişen dosya", en: "Next changed file", de: "Nächste geänderte Datei", ru: "Следующий изменённый файл", ar: "الملف المعدّل التالي", es: "Siguiente archivo modificado", fr: "Fichier modifié suivant", az: "Növbəti dəyişən fayl",
  },
  eePrevChanged: {
    tr: "Önceki değişen dosya", en: "Previous changed file", de: "Vorherige geänderte Datei", ru: "Предыдущий изменённый файл", ar: "الملف المعدّل السابق", es: "Archivo modificado anterior", fr: "Fichier modifié précédent", az: "Əvvəlki dəyişən fayl",
  },
  eeChangedNone: {
    tr: "Değişen dosya yok.", en: "No changed files.", de: "Keine geänderten Dateien.", ru: "Нет изменённых файлов.", ar: "لا توجد ملفات معدّلة.", es: "No hay archivos modificados.", fr: "Aucun fichier modifié.", az: "Dəyişən fayl yoxdur.",
  },
  eeChangedLocked: {
    tr: "Git durumu kullanılamıyor: Git işlemleri için GitHub hesabı bağlı olmalı.", en: "Git status is unavailable: Git features need a connected GitHub account.", de: "Git-Status nicht verfügbar: Git-Funktionen erfordern ein verbundenes GitHub-Konto.", ru: "Статус Git недоступен: для функций Git нужен подключённый аккаунт GitHub.", ar: "حالة Git غير متاحة: تتطلب ميزات Git حساب GitHub متصلًا.", es: "El estado de Git no está disponible: las funciones de Git requieren una cuenta de GitHub conectada.", fr: "État Git indisponible : les fonctions Git nécessitent un compte GitHub connecté.", az: "Git statusu əlçatan deyil: Git funksiyaları üçün qoşulmuş GitHub hesabı lazımdır.",
  },
  eeChangedNoRepo: {
    tr: "Bu klasör bir Git deposu değil.", en: "This folder is not a Git repository.", de: "Dieser Ordner ist kein Git-Repository.", ru: "Эта папка не является репозиторием Git.", ar: "هذا المجلد ليس مستودع Git.", es: "Esta carpeta no es un repositorio de Git.", fr: "Ce dossier n'est pas un dépôt Git.", az: "Bu qovluq Git deposu deyil.",
  },
  eeChangedPos: {
    tr: "Değişen dosya {i}/{n}: {name}", en: "Changed file {i} of {n}: {name}", de: "Geänderte Datei {i} von {n}: {name}", ru: "Изменённый файл {i} из {n}: {name}", ar: "الملف المعدّل {i} من {n}: {name}", es: "Archivo modificado {i} de {n}: {name}", fr: "Fichier modifié {i} sur {n} : {name}", az: "Dəyişən fayl {i}/{n}: {name}",
  },
  set_treeChangedOnly: {
    tr: "Gezginde yalnız değişen dosyalar", en: "Show only changed files in Explorer", de: "Im Explorer nur geänderte Dateien zeigen", ru: "Показывать в проводнике только изменённые файлы", ar: "عرض الملفات المعدّلة فقط في المستكشف", es: "Mostrar solo archivos modificados en el Explorador", fr: "Afficher seulement les fichiers modifiés dans l'Explorateur", az: "Bələdçidə yalnız dəyişən faylları göstər",
  },
  setDesc_treeChangedOnly: {
    tr: "Git'te değişen dosyalar ve onlara giden klasörler dışındakileri gizler. Git deposu ve Git işaretleri açık olmalı; depo değilse ağaç olduğu gibi görünür.",
    en: "Hides everything except files changed in Git and the folders leading to them. Needs a Git repository and Git decorations turned on; outside a repository the tree is shown as usual.",
    de: "Blendet alles außer den in Git geänderten Dateien und den Ordnern dorthin aus. Erfordert ein Git-Repository und aktive Git-Markierungen; außerhalb eines Repositorys bleibt der Baum unverändert.",
    ru: "Скрывает всё, кроме изменённых в Git файлов и ведущих к ним папок. Нужны репозиторий Git и включённые метки Git; вне репозитория дерево показывается как обычно.",
    ar: "يخفي كل شيء عدا الملفات المعدّلة في Git والمجلدات المؤدية إليها. يتطلب مستودع Git وتفعيل علامات Git؛ خارج المستودع تُعرض الشجرة كالمعتاد.",
    es: "Oculta todo salvo los archivos modificados en Git y las carpetas que llevan a ellos. Requiere un repositorio de Git y las marcas de Git activadas; fuera de un repositorio el árbol se muestra igual.",
    fr: "Masque tout sauf les fichiers modifiés dans Git et les dossiers qui y mènent. Nécessite un dépôt Git et les indicateurs Git activés ; hors dépôt, l'arborescence reste inchangée.",
    az: "Git-də dəyişən fayllar və onlara aparan qovluqlardan başqa hər şeyi gizlədir. Git deposu və Git işarələri açıq olmalıdır; depo deyilsə ağac olduğu kimi görünür.",
  },
  eeSrPresets: {
    tr: "Hızlı kapsam", en: "Quick scope", de: "Schnellbereich", ru: "Быстрая область", ar: "نطاق سريع", es: "Ámbito rápido", fr: "Portée rapide", az: "Sürətli əhatə",
  },
  eeSrOpenTabs: {
    tr: "Yalnız açık sekmeler", en: "Open tabs only", de: "Nur offene Tabs", ru: "Только открытые вкладки", ar: "علامات التبويب المفتوحة فقط", es: "Solo pestañas abiertas", fr: "Onglets ouverts uniquement", az: "Yalnız açıq vərəqlər",
  },
  eeSrChanged: {
    tr: "Git ile değişenler", en: "Changed in Git", de: "In Git geändert", ru: "Изменено в Git", ar: "المعدّل في Git", es: "Modificados en Git", fr: "Modifiés dans Git", az: "Git-də dəyişənlər",
  },
  eeSrNoTabs: {
    tr: "Açık dosya sekmesi yok.", en: "No open file tabs.", de: "Keine offenen Datei-Tabs.", ru: "Нет открытых вкладок с файлами.", ar: "لا توجد علامات تبويب ملفات مفتوحة.", es: "No hay pestañas de archivos abiertas.", fr: "Aucun onglet de fichier ouvert.", az: "Açıq fayl vərəqi yoxdur.",
  },
  eeSrActive: {
    tr: "Kapsam: {p} ({c} dosya)", en: "Scope: {p} ({c} files)", de: "Bereich: {p} ({c} Dateien)", ru: "Область: {p} ({c} файлов)", ar: "النطاق: {p} ({c} ملفات)", es: "Ámbito: {p} ({c} archivos)", fr: "Portée : {p} ({c} fichiers)", az: "Əhatə: {p} ({c} fayl)",
  },
  eeSrCapped: {
    tr: "En fazla {c} dosya kullanılır; fazlası kapsam dışı kaldı.", en: "At most {c} files are used; the rest are out of scope.", de: "Es werden höchstens {c} Dateien verwendet; der Rest liegt außerhalb.", ru: "Используется не более {c} файлов; остальные вне области.", ar: "يُستخدم {c} ملف كحد أقصى؛ والباقي خارج النطاق.", es: "Se usan como máximo {c} archivos; el resto queda fuera.", fr: "{c} fichiers au maximum sont utilisés ; le reste est hors portée.", az: "Ən çox {c} fayl istifadə olunur; qalanı əhatədən kənardadır.",
  },
  eeSrSkipped: {
    tr: "{c} dosya adı özel karakter ({ } , * ?) içerdiği için kapsama alınamadı.", en: "{c} file names could not be included because they contain special characters ({ } , * ?).", de: "{c} Dateinamen konnten nicht einbezogen werden, da sie Sonderzeichen ({ } , * ?) enthalten.", ru: "{c} имён файлов не удалось включить: в них есть спецсимволы ({ } , * ?).", ar: "تعذّر تضمين {c} من أسماء الملفات لاحتوائها على أحرف خاصة ({ } , * ?).", es: "No se pudieron incluir {c} nombres de archivo por contener caracteres especiales ({ } , * ?).", fr: "{c} noms de fichiers n'ont pas pu être inclus : ils contiennent des caractères spéciaux ({ } , * ?).", az: "{c} fayl adı xüsusi simvollar ({ } , * ?) daşıdığı üçün əhatəyə salına bilmədi.",
  },
  eeSrFieldOn: {
    tr: "Hızlı kapsam açık", en: "Quick scope is on", de: "Schnellbereich aktiv", ru: "Быстрая область включена", ar: "النطاق السريع مفعّل", es: "Ámbito rápido activo", fr: "Portée rapide active", az: "Sürətli əhatə açıqdır",
  },
} satisfies Record<string, Dict>;

export type EeTextKey = keyof typeof EE_TEXT;

registerTexts(EE_TEXT);
