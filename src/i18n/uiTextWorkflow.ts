// Editör/gezgin/terminal ikinci tur metinleri (8 dil): diskle karşılaştır, yalnız değişen dosyalar, terminal çıktısını kaydet.
// Modül yüklenince kendini t() kaydına ekler; kullanan bileşenler bu dosyayı içe aktarmalıdır.
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const WF_TEXT = {
  wfCompareDisk: {
    tr: "Diskle karşılaştır", en: "Compare with saved file", de: "Mit gespeicherter Datei vergleichen", ru: "Сравнить с файлом на диске", ar: "قارن مع الملف المحفوظ", es: "Comparar con el archivo guardado", fr: "Comparer avec le fichier enregistré", az: "Diskdəki faylla müqayisə et",
  },
  wfCompareDiskTitle: {
    tr: "{n} (disk ↔ kaydedilmemiş)", en: "{n} (disk ↔ unsaved)", de: "{n} (Datenträger ↔ ungespeichert)", ru: "{n} (диск ↔ несохранённое)", ar: "{n} (القرص ↔ غير محفوظ)", es: "{n} (disco ↔ sin guardar)", fr: "{n} (disque ↔ non enregistré)", az: "{n} (disk ↔ yadda saxlanmamış)",
  },
  wfCompareDiskSame: {
    tr: "{n}: kaydedilmemiş değişiklik yok, içerik diskle aynı.", en: "{n}: no unsaved changes, content matches the file on disk.", de: "{n}: keine ungespeicherten Änderungen, Inhalt entspricht der Datei.", ru: "{n}: несохранённых изменений нет, содержимое совпадает с файлом на диске.", ar: "{n}: لا توجد تغييرات غير محفوظة، المحتوى مطابق للملف على القرص.", es: "{n}: no hay cambios sin guardar, el contenido coincide con el disco.", fr: "{n} : aucune modification non enregistrée, le contenu correspond au disque.", az: "{n}: yadda saxlanmamış dəyişiklik yoxdur, məzmun diskdəki ilə eynidir.",
  },
  wfCompareDiskFail: {
    tr: "{n}: dosya diskte okunamadı (silinmiş, taşınmış ya da çok büyük olabilir).", en: "{n}: the file could not be read from disk (it may be deleted, moved or too large).", de: "{n}: Die Datei konnte nicht gelesen werden (gelöscht, verschoben oder zu groß).", ru: "{n}: не удалось прочитать файл с диска (удалён, перемещён или слишком большой).", ar: "{n}: تعذّرت قراءة الملف من القرص (قد يكون محذوفًا أو منقولًا أو كبيرًا جدًا).", es: "{n}: no se pudo leer el archivo del disco (puede estar borrado, movido o ser demasiado grande).", fr: "{n} : impossible de lire le fichier sur le disque (supprimé, déplacé ou trop volumineux).", az: "{n}: fayl diskdən oxuna bilmədi (silinmiş, köçürülmüş və ya çox böyük ola bilər).",
  },
  wfChangedOnly: {
    tr: "Yalnız değişen dosyalar", en: "Changed files only", de: "Nur geänderte Dateien", ru: "Только изменённые файлы", ar: "الملفات المعدّلة فقط", es: "Solo archivos modificados", fr: "Fichiers modifiés uniquement", az: "Yalnız dəyişən fayllar",
  },
  wfChangedOnlyHint: {
    tr: "Git deposu ve Git işaretleri (Görünüm seçenekleri) açık olmalı.", en: "Needs a Git repository and Git decorations turned on in the view options.", de: "Erfordert ein Git-Repository und aktivierte Git-Markierungen in den Ansichtsoptionen.", ru: "Нужен Git-репозиторий и включённые пометки Git в параметрах вида.", ar: "يتطلب مستودع Git وتفعيل علامات Git في خيارات العرض.", es: "Requiere un repositorio Git y las marcas de Git activadas en las opciones de vista.", fr: "Nécessite un dépôt Git et les marqueurs Git activés dans les options d'affichage.", az: "Git deposu və görünüş seçimlərində Git işarələri açıq olmalıdır.",
  },
  wfChangedOnlyEmpty: {
    tr: "Değişen dosya yok. Süzgeci Görünüm seçeneklerinden kapatabilirsin.", en: "No changed files. You can turn the filter off in the view options.", de: "Keine geänderten Dateien. Den Filter kannst du in den Ansichtsoptionen ausschalten.", ru: "Изменённых файлов нет. Фильтр можно отключить в параметрах вида.", ar: "لا توجد ملفات معدّلة. يمكنك إيقاف التصفية من خيارات العرض.", es: "No hay archivos modificados. Puedes desactivar el filtro en las opciones de vista.", fr: "Aucun fichier modifié. Tu peux désactiver le filtre dans les options d'affichage.", az: "Dəyişən fayl yoxdur. Süzgəci görünüş seçimlərindən söndürə bilərsən.",
  },
  wfTermSave: {
    tr: "Çıktıyı dosyaya kaydet", en: "Save output to file", de: "Ausgabe in Datei speichern", ru: "Сохранить вывод в файл", ar: "حفظ المخرجات في ملف", es: "Guardar la salida en un archivo", fr: "Enregistrer la sortie dans un fichier", az: "Çıxışı fayla saxla",
  },
  wfTermSaved: {
    tr: "Terminal çıktısı dışa aktarıldı ({n} satır).", en: "Terminal output exported ({n} lines).", de: "Terminal-Ausgabe exportiert ({n} Zeilen).", ru: "Вывод терминала экспортирован (строк: {n}).", ar: "تم تصدير مخرجات الطرفية ({n} سطر).", es: "Salida del terminal exportada ({n} líneas).", fr: "Sortie du terminal exportée ({n} lignes).", az: "Terminal çıxışı ixrac edildi ({n} sətir).",
  },
  wfTermSaveEmpty: {
    tr: "Kaydedilecek terminal çıktısı yok.", en: "There is no terminal output to save.", de: "Keine Terminal-Ausgabe zum Speichern vorhanden.", ru: "Нет вывода терминала для сохранения.", ar: "لا توجد مخرجات طرفية للحفظ.", es: "No hay salida del terminal que guardar.", fr: "Aucune sortie de terminal à enregistrer.", az: "Saxlanacaq terminal çıxışı yoxdur.",
  },
} satisfies Record<string, Dict>;

export type WfTextKey = keyof typeof WF_TEXT;

registerTexts(WF_TEXT);
