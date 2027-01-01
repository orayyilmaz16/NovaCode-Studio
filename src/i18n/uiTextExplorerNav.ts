// Gezgin ve arama gezintisi metinleri (8 dil): arama dosya kapsamı, palette "dosya:satır", son klasör listesini yönetme.
// Modül yüklenince kendini t() kaydına ekler; kullanan bileşenler bu dosyayı içe aktarmalıdır.
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const EXPNAV_TEXT = {
  srScopeToggle: {
    tr: "Dosya kapsamı", en: "File scope", de: "Dateibereich", ru: "Область файлов", ar: "نطاق الملفات", es: "Ámbito de archivos", fr: "Portée des fichiers", az: "Fayl əhatəsi",
  },
  srScopeInclude: {
    tr: "Dahil edilecek dosyalar", en: "Files to include", de: "Einzuschließende Dateien", ru: "Включить файлы", ar: "الملفات المراد تضمينها", es: "Archivos que incluir", fr: "Fichiers à inclure", az: "Daxil ediləcək fayllar",
  },
  srScopeExclude: {
    tr: "Hariç tutulacak dosyalar", en: "Files to exclude", de: "Auszuschließende Dateien", ru: "Исключить файлы", ar: "الملفات المراد استثناؤها", es: "Archivos que excluir", fr: "Fichiers à exclure", az: "İstisna ediləcək fayllar",
  },
  srScopeIncludeHint: {
    tr: "ör. src/**, *.ts", en: "e.g. src/**, *.ts", de: "z. B. src/**, *.ts", ru: "напр. src/**, *.ts", ar: "مثال: src/**, *.ts", es: "p. ej. src/**, *.ts", fr: "p. ex. src/**, *.ts", az: "məs. src/**, *.ts",
  },
  srScopeExcludeHint: {
    tr: "ör. **/*.test.ts, docs", en: "e.g. **/*.test.ts, docs", de: "z. B. **/*.test.ts, docs", ru: "напр. **/*.test.ts, docs", ar: "مثال: **/*.test.ts, docs", es: "p. ej. **/*.test.ts, docs", fr: "p. ex. **/*.test.ts, docs", az: "məs. **/*.test.ts, docs",
  },
  srScopeClear: {
    tr: "Kapsamı temizle", en: "Clear scope", de: "Bereich zurücksetzen", ru: "Сбросить область", ar: "مسح النطاق", es: "Borrar ámbito", fr: "Effacer la portée", az: "Əhatəni təmizlə",
  },
  srScopeOn: {
    tr: "Dosya kapsamı açık: sonuçlar süzülüyor", en: "File scope is on: results are filtered", de: "Dateibereich aktiv: Ergebnisse sind gefiltert", ru: "Область файлов включена: результаты отфильтрованы", ar: "نطاق الملفات مفعّل: النتائج مصفّاة", es: "Ámbito de archivos activo: resultados filtrados", fr: "Portée des fichiers active : résultats filtrés", az: "Fayl əhatəsi aktivdir: nəticələr süzülür",
  },
  srScopeHelp: {
    tr: "Virgülle ayır. *.ts her klasörde dosya adı eşler, src/** kökten eşler, docs klasörü ve altını eşler. ** her derinlik, * bir ad, ? tek karakter, {ts,tsx} seçenek.",
    en: "Separate with commas. *.ts matches file names in any folder, src/** matches from the root, docs matches the folder and what is inside. ** any depth, * one name, ? one character, {ts,tsx} choices.",
    de: "Mit Kommas trennen. *.ts passt auf Dateinamen in jedem Ordner, src/** ab dem Stamm, docs auf den Ordner samt Inhalt. ** beliebige Tiefe, * ein Name, ? ein Zeichen, {ts,tsx} Auswahl.",
    ru: "Разделяй запятыми. *.ts находит имена файлов в любой папке, src/** — от корня, docs — папку и всё внутри. ** любая глубина, * одно имя, ? один символ, {ts,tsx} варианты.",
    ar: "افصل بفواصل. يطابق *.ts أسماء الملفات في أي مجلد، ويطابق src/** من الجذر، ويطابق docs المجلد وما بداخله. ** أي عمق، * اسم واحد، ? حرف واحد، {ts,tsx} خيارات.",
    es: "Separa con comas. *.ts coincide con nombres de archivo en cualquier carpeta, src/** desde la raíz, docs con la carpeta y su contenido. ** cualquier profundidad, * un nombre, ? un carácter, {ts,tsx} opciones.",
    fr: "Sépare par des virgules. *.ts correspond aux noms de fichiers dans tout dossier, src/** depuis la racine, docs au dossier et son contenu. ** toute profondeur, * un nom, ? un caractère, {ts,tsx} choix.",
    az: "Vergüllə ayır. *.ts hər qovluqda fayl adlarına uyğun gəlir, src/** kökdən, docs qovluğa və içindəkilərə. ** istənilən dərinlik, * bir ad, ? bir simvol, {ts,tsx} seçimlər.",
  },
  srScopeNoMatch: {
    tr: "Bu kapsamda eşleşen sonuç yok. Dahil/hariç alanlarını kontrol et ya da kapsamı temizle.",
    en: "No results in this scope. Check the include/exclude fields or clear the scope.",
    de: "Keine Ergebnisse in diesem Bereich. Prüfe die Felder für Ein- und Ausschluss oder setze den Bereich zurück.",
    ru: "В этой области нет результатов. Проверь поля включения и исключения или сбрось область.",
    ar: "لا توجد نتائج ضمن هذا النطاق. تحقق من حقلي التضمين والاستثناء أو امسح النطاق.",
    es: "Sin resultados en este ámbito. Revisa los campos de inclusión y exclusión o borra el ámbito.",
    fr: "Aucun résultat dans cette portée. Vérifie les champs d'inclusion et d'exclusion ou efface la portée.",
    az: "Bu əhatədə nəticə yoxdur. Daxil et/istisna et sahələrini yoxla və ya əhatəni təmizlə.",
  },
  cpFileLineGo: {
    tr: "{n}. satırda aç", en: "Open at line {n}", de: "In Zeile {n} öffnen", ru: "Открыть на строке {n}", ar: "فتح عند السطر {n}", es: "Abrir en la línea {n}", fr: "Ouvrir à la ligne {n}", az: "{n}-ci sətirdə aç",
  },
  expRecentRemove: {
    tr: "Listeden kaldır", en: "Remove from list", de: "Aus Liste entfernen", ru: "Убрать из списка", ar: "إزالة من القائمة", es: "Quitar de la lista", fr: "Retirer de la liste", az: "Siyahıdan çıxar",
  },
  rpPin: {
    tr: "Listenin başına sabitle", en: "Pin to top of list", de: "Oben anheften", ru: "Закрепить вверху", ar: "تثبيت في أعلى القائمة", es: "Fijar arriba", fr: "Épingler en haut", az: "Siyahının başına sabitlə",
  },
  rpUnpin: {
    tr: "Sabitlemeyi kaldır", en: "Unpin", de: "Anheften aufheben", ru: "Открепить", ar: "إلغاء التثبيت", es: "Desfijar", fr: "Désépingler", az: "Sabitləməni ləğv et",
  },
  expRecentClear: {
    tr: "Son klasörler listesini temizle", en: "Clear recent folders list", de: "Liste zuletzt geöffneter Ordner leeren", ru: "Очистить список недавних папок", ar: "مسح قائمة المجلدات الأخيرة", es: "Borrar la lista de carpetas recientes", fr: "Vider la liste des dossiers récents", az: "Son qovluqlar siyahısını təmizlə",
  },
} satisfies Record<string, Dict>;

export type ExpNavTextKey = keyof typeof EXPNAV_TEXT;

registerTexts(EXPNAV_TEXT);
