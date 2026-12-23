// Görüntüleyici metinleri (8 dil): CSV/TSV ızgarası, JSON ağacı, görsel görüntüleyici, SQLite gezinme, defter dışa aktarma ve süre.
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const VIEWERS_TEXT = {
  vwOpenViewer: {
    tr: "Görüntüleyici (salt okunur)", en: "Viewer (read-only)", de: "Viewer (schreibgeschützt)", ru: "Просмотр (только чтение)", ar: "عارض (للقراءة فقط)", es: "Visor (solo lectura)", fr: "Visionneuse (lecture seule)", az: "Baxış (yalnız oxu)",
  },
  vwBackToText: {
    tr: "Metin düzenleyiciye dön", en: "Back to text editor", de: "Zurück zum Texteditor", ru: "Вернуться в текстовый редактор", ar: "العودة إلى محرر النص", es: "Volver al editor de texto", fr: "Retour à l'éditeur de texte", az: "Mətn redaktoruna qayıt",
  },
  vwReadOnly: {
    tr: "Salt okunur", en: "Read-only", de: "Schreibgeschützt", ru: "Только чтение", ar: "للقراءة فقط", es: "Solo lectura", fr: "Lecture seule", az: "Yalnız oxu",
  },
  vwEmpty: {
    tr: "Gösterilecek içerik yok.", en: "Nothing to show.", de: "Kein Inhalt zum Anzeigen.", ru: "Нечего показывать.", ar: "لا يوجد محتوى للعرض.", es: "No hay contenido que mostrar.", fr: "Aucun contenu à afficher.", az: "Göstəriləcək məzmun yoxdur.",
  },
  vwFilter: {
    tr: "Satırlarda ara", en: "Filter rows", de: "Zeilen filtern", ru: "Фильтр строк", ar: "تصفية الصفوف", es: "Filtrar filas", fr: "Filtrer les lignes", az: "Sətirləri süz",
  },
  vwFilterCol: {
    tr: "Süzülecek sütun", en: "Column to filter", de: "Spalte zum Filtern", ru: "Столбец для фильтра", ar: "العمود المراد تصفيته", es: "Columna a filtrar", fr: "Colonne à filtrer", az: "Süzüləcək sütun",
  },
  vwAllCols: {
    tr: "Tüm sütunlar", en: "All columns", de: "Alle Spalten", ru: "Все столбцы", ar: "كل الأعمدة", es: "Todas las columnas", fr: "Toutes les colonnes", az: "Bütün sütunlar",
  },
  vwDelimiter: {
    tr: "Ayırıcı", en: "Delimiter", de: "Trennzeichen", ru: "Разделитель", ar: "الفاصل", es: "Delimitador", fr: "Séparateur", az: "Ayırıcı",
  },
  vwDelComma: {
    tr: "Virgül (,)", en: "Comma (,)", de: "Komma (,)", ru: "Запятая (,)", ar: "فاصلة (,)", es: "Coma (,)", fr: "Virgule (,)", az: "Vergül (,)",
  },
  vwDelSemi: {
    tr: "Noktalı virgül (;)", en: "Semicolon (;)", de: "Semikolon (;)", ru: "Точка с запятой (;)", ar: "فاصلة منقوطة (;)", es: "Punto y coma (;)", fr: "Point-virgule (;)", az: "Nöqtəli vergül (;)",
  },
  vwDelTab: {
    tr: "Sekme (TSV)", en: "Tab (TSV)", de: "Tabulator (TSV)", ru: "Табуляция (TSV)", ar: "جدولة (TSV)", es: "Tabulación (TSV)", fr: "Tabulation (TSV)", az: "Tabulyasiya (TSV)",
  },
  vwDelPipe: {
    tr: "Dikey çizgi (|)", en: "Pipe (|)", de: "Senkrechter Strich (|)", ru: "Вертикальная черта (|)", ar: "خط عمودي (|)", es: "Barra vertical (|)", fr: "Barre verticale (|)", az: "Şaquli xətt (|)",
  },
  vwHeaderRow: {
    tr: "İlk satır başlık", en: "First row is header", de: "Erste Zeile ist Kopfzeile", ru: "Первая строка — заголовок", ar: "الصف الأول عنوان", es: "La primera fila es el encabezado", fr: "La première ligne est l'en-tête", az: "Birinci sətir başlıqdır",
  },
  vwRowsOf: {
    tr: "{n} / {m} satır", en: "{n} of {m} rows", de: "{n} von {m} Zeilen", ru: "{n} из {m} строк", ar: "{n} من {m} صف", es: "{n} de {m} filas", fr: "{n} sur {m} lignes", az: "{n} / {m} sətir",
  },
  vwCsvTruncated: {
    tr: "dosya sınırı nedeniyle kesildi", en: "cut at the file limit", de: "am Dateilimit abgeschnitten", ru: "обрезано по лимиту файла", ar: "تم القطع عند حد الملف", es: "recortado por el límite del archivo", fr: "tronqué à la limite du fichier", az: "fayl limiti səbəbilə kəsildi",
  },
  vwCsvTooBig: {
    tr: "Bu dosya 5 MB sınırını aşıyor; ızgarada gösterilmiyor. Metin düzenleyicide aç.", en: "This file exceeds the 5 MB limit and is not shown in the grid. Open it in the text editor.", de: "Diese Datei überschreitet das 5-MB-Limit und wird nicht im Raster angezeigt. Öffne sie im Texteditor.", ru: "Файл превышает лимит 5 МБ и не показывается в таблице. Открой его в текстовом редакторе.", ar: "يتجاوز هذا الملف حد 5 ميغابايت ولا يُعرض في الشبكة. افتحه في محرر النص.", es: "Este archivo supera el límite de 5 MB y no se muestra en la cuadrícula. Ábrelo en el editor de texto.", fr: "Ce fichier dépasse la limite de 5 Mo et n'est pas affiché dans la grille. Ouvre-le dans l'éditeur de texte.", az: "Bu fayl 5 MB limitini aşır və cədvəldə göstərilmir. Mətn redaktorunda aç.",
  },
  vwColumn: {
    tr: "Sütun", en: "Column", de: "Spalte", ru: "Столбец", ar: "عمود", es: "Columna", fr: "Colonne", az: "Sütun",
  },
  vwSort: {
    tr: "sıralamak için tıkla", en: "click to sort", de: "zum Sortieren klicken", ru: "нажми для сортировки", ar: "انقر للترتيب", es: "clic para ordenar", fr: "clique pour trier", az: "sıralamaq üçün klik et",
  },
  vwSearch: {
    tr: "Anahtar ya da değerde ara", en: "Search keys or values", de: "Schlüssel oder Werte suchen", ru: "Поиск по ключам и значениям", ar: "البحث في المفاتيح أو القيم", es: "Buscar claves o valores", fr: "Chercher clés ou valeurs", az: "Açar və ya dəyərdə axtar",
  },
  vwMatchOf: {
    tr: "{i} / {n} eşleşme", en: "match {i} of {n}", de: "Treffer {i} von {n}", ru: "совпадение {i} из {n}", ar: "التطابق {i} من {n}", es: "coincidencia {i} de {n}", fr: "résultat {i} sur {n}", az: "uyğunluq {i} / {n}",
  },
  vwNoMatch: {
    tr: "Eşleşme yok", en: "No matches", de: "Keine Treffer", ru: "Совпадений нет", ar: "لا توجد تطابقات", es: "Sin coincidencias", fr: "Aucun résultat", az: "Uyğunluq yoxdur",
  },
  vwExpandAll: {
    tr: "Tümünü aç", en: "Expand all", de: "Alle aufklappen", ru: "Развернуть всё", ar: "توسيع الكل", es: "Expandir todo", fr: "Tout développer", az: "Hamısını aç",
  },
  vwCollapseAll: {
    tr: "Tümünü katla", en: "Collapse all", de: "Alle zuklappen", ru: "Свернуть всё", ar: "طيّ الكل", es: "Contraer todo", fr: "Tout réduire", az: "Hamısını bük",
  },
  vwCopyPath: {
    tr: "Yolu kopyala", en: "Copy path", de: "Pfad kopieren", ru: "Копировать путь", ar: "نسخ المسار", es: "Copiar ruta", fr: "Copier le chemin", az: "Yolu kopyala",
  },
  vwPathCopied: {
    tr: "Yol kopyalandı: {p}", en: "Path copied: {p}", de: "Pfad kopiert: {p}", ru: "Путь скопирован: {p}", ar: "تم نسخ المسار: {p}", es: "Ruta copiada: {p}", fr: "Chemin copié : {p}", az: "Yol kopyalandı: {p}",
  },
  vwJsonTooBig: {
    tr: "Bu dosya 2 MB sınırını aşıyor; ağaçta gösterilmiyor. Metin düzenleyicide aç.", en: "This file exceeds the 2 MB limit and is not shown as a tree. Open it in the text editor.", de: "Diese Datei überschreitet das 2-MB-Limit und wird nicht als Baum angezeigt. Öffne sie im Texteditor.", ru: "Файл превышает лимит 2 МБ и не показывается деревом. Открой его в текстовом редакторе.", ar: "يتجاوز هذا الملف حد 2 ميغابايت ولا يُعرض كشجرة. افتحه في محرر النص.", es: "Este archivo supera el límite de 2 MB y no se muestra como árbol. Ábrelo en el editor de texto.", fr: "Ce fichier dépasse la limite de 2 Mo et n'est pas affiché en arbre. Ouvre-le dans l'éditeur de texte.", az: "Bu fayl 2 MB limitini aşır və ağacda göstərilmir. Mətn redaktorunda aç.",
  },
  vwJsonInvalid: {
    tr: "JSON geçersiz; ağaç gösterilemiyor. Hatayı metin düzenleyicide düzelt.", en: "The JSON is invalid, so the tree cannot be shown. Fix it in the text editor.", de: "Das JSON ist ungültig, der Baum kann nicht angezeigt werden. Korrigiere es im Texteditor.", ru: "JSON некорректен, дерево показать нельзя. Исправь его в текстовом редакторе.", ar: "ملف JSON غير صالح، لذا لا يمكن عرض الشجرة. أصلحه في محرر النص.", es: "El JSON no es válido, por lo que no se puede mostrar el árbol. Corrígelo en el editor de texto.", fr: "Le JSON est invalide, l'arbre ne peut pas être affiché. Corrige-le dans l'éditeur de texte.", az: "JSON yanlışdır, ağac göstərilə bilmir. Mətn redaktorunda düzəlt.",
  },
  vwJsonTruncated: {
    tr: "çok satır var, ilk 50.000 gösteriliyor", en: "many rows, showing the first 50,000", de: "viele Zeilen, die ersten 50.000 werden angezeigt", ru: "много строк, показаны первые 50 000", ar: "صفوف كثيرة، تُعرض أول 50,000", es: "muchas filas, se muestran las primeras 50.000", fr: "beaucoup de lignes, les 50 000 premières sont affichées", az: "çox sətir var, ilk 50.000 göstərilir",
  },
  vwZoomIn: {
    tr: "Yakınlaştır", en: "Zoom in", de: "Vergrößern", ru: "Приблизить", ar: "تكبير", es: "Acercar", fr: "Zoom avant", az: "Yaxınlaşdır",
  },
  vwZoomOut: {
    tr: "Uzaklaştır", en: "Zoom out", de: "Verkleinern", ru: "Отдалить", ar: "تصغير", es: "Alejar", fr: "Zoom arrière", az: "Uzaqlaşdır",
  },
  vwZoom100: {
    tr: "Gerçek boyut (%100)", en: "Actual size (100%)", de: "Originalgröße (100 %)", ru: "Реальный размер (100%)", ar: "الحجم الفعلي (100%)", es: "Tamaño real (100 %)", fr: "Taille réelle (100 %)", az: "Əsl ölçü (100%)",
  },
  vwZoomFit: {
    tr: "Pencereye sığdır", en: "Fit to window", de: "An Fenster anpassen", ru: "Вписать в окно", ar: "ملاءمة النافذة", es: "Ajustar a la ventana", fr: "Ajuster à la fenêtre", az: "Pəncərəyə sığdır",
  },
  vwBg: {
    tr: "Zemin", en: "Background", de: "Hintergrund", ru: "Фон", ar: "الخلفية", es: "Fondo", fr: "Arrière-plan", az: "Fon",
  },
  vwBgChecker: {
    tr: "Şeffaflık deseni", en: "Transparency pattern", de: "Transparenzmuster", ru: "Узор прозрачности", ar: "نمط الشفافية", es: "Patrón de transparencia", fr: "Motif de transparence", az: "Şəffaflıq naxışı",
  },
  vwBgDark: {
    tr: "Koyu", en: "Dark", de: "Dunkel", ru: "Тёмный", ar: "داكن", es: "Oscuro", fr: "Sombre", az: "Tünd",
  },
  vwBgLight: {
    tr: "Açık", en: "Light", de: "Hell", ru: "Светлый", ar: "فاتح", es: "Claro", fr: "Clair", az: "Açıq",
  },
  vwImgRemote: {
    tr: "Uzak sunucudaki görseller bu görüntüleyicide açılmaz. Dosyayı SFTP ile indirip aç.", en: "Images on a remote server cannot be opened in this viewer. Download the file via SFTP and open it.", de: "Bilder auf einem Remote-Server können in diesem Viewer nicht geöffnet werden. Lade die Datei per SFTP herunter und öffne sie.", ru: "Изображения на удалённом сервере в этом просмотрщике не открываются. Скачай файл по SFTP и открой.", ar: "لا يمكن فتح الصور الموجودة على خادم بعيد في هذا العارض. نزّل الملف عبر SFTP ثم افتحه.", es: "Las imágenes de un servidor remoto no se abren en este visor. Descarga el archivo por SFTP y ábrelo.", fr: "Les images d'un serveur distant ne s'ouvrent pas dans cette visionneuse. Télécharge le fichier via SFTP puis ouvre-le.", az: "Uzaq serverdəki şəkillər bu baxışda açılmır. Faylı SFTP ilə endirib aç.",
  },
  vwImgTooBig: {
    tr: "Görsel 16 MB sınırını aşıyor; bu görüntüleyicide açılmıyor.", en: "The image exceeds the 16 MB limit and cannot be opened in this viewer.", de: "Das Bild überschreitet das 16-MB-Limit und kann in diesem Viewer nicht geöffnet werden.", ru: "Изображение превышает лимит 16 МБ и не открывается в этом просмотрщике.", ar: "تتجاوز الصورة حد 16 ميغابايت ولا يمكن فتحها في هذا العارض.", es: "La imagen supera el límite de 16 MB y no se puede abrir en este visor.", fr: "L'image dépasse la limite de 16 Mo et ne peut pas être ouverte dans cette visionneuse.", az: "Şəkil 16 MB limitini aşır və bu baxışda açılmır.",
  },
  vwImgFail: {
    tr: "Görsel açılamadı. Dosya bozuk ya da desteklenmeyen biçimde olabilir.", en: "The image could not be opened. The file may be corrupted or in an unsupported format.", de: "Das Bild konnte nicht geöffnet werden. Die Datei ist möglicherweise beschädigt oder hat ein nicht unterstütztes Format.", ru: "Не удалось открыть изображение. Файл может быть повреждён или иметь неподдерживаемый формат.", ar: "تعذر فتح الصورة. قد يكون الملف تالفًا أو بصيغة غير مدعومة.", es: "No se pudo abrir la imagen. El archivo puede estar dañado o tener un formato no compatible.", fr: "L'image n'a pas pu être ouverte. Le fichier est peut-être corrompu ou dans un format non pris en charge.", az: "Şəkil açıla bilmədi. Fayl zədəli və ya dəstəklənməyən formatda ola bilər.",
  },
  vwDbData: {
    tr: "Veri", en: "Data", de: "Daten", ru: "Данные", ar: "البيانات", es: "Datos", fr: "Données", az: "Məlumat",
  },
  vwDbSchema: {
    tr: "Şema", en: "Schema", de: "Schema", ru: "Схема", ar: "المخطط", es: "Esquema", fr: "Schéma", az: "Sxem",
  },
  vwDbPrev: {
    tr: "Önceki sayfa", en: "Previous page", de: "Vorherige Seite", ru: "Предыдущая страница", ar: "الصفحة السابقة", es: "Página anterior", fr: "Page précédente", az: "Əvvəlki səhifə",
  },
  vwDbNext: {
    tr: "Sonraki sayfa", en: "Next page", de: "Nächste Seite", ru: "Следующая страница", ar: "الصفحة التالية", es: "Página siguiente", fr: "Page suivante", az: "Növbəti səhifə",
  },
  vwDbPage: {
    tr: "Sayfa {p} / {n}", en: "Page {p} of {n}", de: "Seite {p} von {n}", ru: "Страница {p} из {n}", ar: "الصفحة {p} من {n}", es: "Página {p} de {n}", fr: "Page {p} sur {n}", az: "Səhifə {p} / {n}",
  },
  vwDbPageSize: {
    tr: "Sayfa başına satır", en: "Rows per page", de: "Zeilen pro Seite", ru: "Строк на странице", ar: "الصفوف لكل صفحة", es: "Filas por página", fr: "Lignes par page", az: "Səhifədə sətir",
  },
  vwDbTotal: {
    tr: "toplam {n} satır", en: "{n} rows in total", de: "insgesamt {n} Zeilen", ru: "всего строк: {n}", ar: "الإجمالي {n} صف", es: "{n} filas en total", fr: "{n} lignes au total", az: "cəmi {n} sətir",
  },
  vwDbSortHint: {
    tr: "Sıralamak için başlığa tıkla", en: "Click a header to sort", de: "Zum Sortieren auf eine Kopfzeile klicken", ru: "Нажми на заголовок для сортировки", ar: "انقر على العنوان للترتيب", es: "Haz clic en un encabezado para ordenar", fr: "Clique sur un en-tête pour trier", az: "Sıralamaq üçün başlığa klik et",
  },
  vwDbSchemaSql: {
    tr: "CREATE ifadesi", en: "CREATE statement", de: "CREATE-Anweisung", ru: "Оператор CREATE", ar: "عبارة CREATE", es: "Sentencia CREATE", fr: "Instruction CREATE", az: "CREATE ifadəsi",
  },
  vwDbSchemaNone: {
    tr: "Bu nesne için şema metni yok.", en: "There is no schema text for this object.", de: "Für dieses Objekt gibt es keinen Schematext.", ru: "Для этого объекта нет текста схемы.", ar: "لا يوجد نص مخطط لهذا الكائن.", es: "No hay texto de esquema para este objeto.", fr: "Aucun texte de schéma pour cet objet.", az: "Bu obyekt üçün sxem mətni yoxdur.",
  },
  vwDbColumns: {
    tr: "Sütunlar", en: "Columns", de: "Spalten", ru: "Столбцы", ar: "الأعمدة", es: "Columnas", fr: "Colonnes", az: "Sütunlar",
  },
  vwDbDelimiter: {
    tr: "CSV ayırıcısı", en: "CSV delimiter", de: "CSV-Trennzeichen", ru: "Разделитель CSV", ar: "فاصل CSV", es: "Delimitador CSV", fr: "Séparateur CSV", az: "CSV ayırıcısı",
  },
  vwDbCopyJson: {
    tr: "JSON olarak kopyala", en: "Copy as JSON", de: "Als JSON kopieren", ru: "Копировать как JSON", ar: "نسخ بصيغة JSON", es: "Copiar como JSON", fr: "Copier en JSON", az: "JSON kimi kopyala",
  },
  vwDbJsonCopied: {
    tr: "JSON panoya kopyalandı.", en: "JSON copied to the clipboard.", de: "JSON in die Zwischenablage kopiert.", ru: "JSON скопирован в буфер обмена.", ar: "تم نسخ JSON إلى الحافظة.", es: "JSON copiado al portapapeles.", fr: "JSON copié dans le presse-papiers.", az: "JSON buferə kopyalandı.",
  },
  vwNbExportPy: {
    tr: "Python betiği (.py) olarak dışa aktar", en: "Export as Python script (.py)", de: "Als Python-Skript (.py) exportieren", ru: "Экспорт как скрипт Python (.py)", ar: "تصدير كنص Python (.py)", es: "Exportar como script de Python (.py)", fr: "Exporter en script Python (.py)", az: "Python skripti (.py) kimi ixrac et",
  },
  vwNbExported: {
    tr: "Python betiği kaydedildi.", en: "Python script saved.", de: "Python-Skript gespeichert.", ru: "Скрипт Python сохранён.", ar: "تم حفظ نص Python.", es: "Script de Python guardado.", fr: "Script Python enregistré.", az: "Python skripti yadda saxlandı.",
  },
  vwNbExportFail: {
    tr: "Betik dışa aktarılamadı.", en: "The script could not be exported.", de: "Das Skript konnte nicht exportiert werden.", ru: "Не удалось экспортировать скрипт.", ar: "تعذر تصدير النص.", es: "No se pudo exportar el script.", fr: "Le script n'a pas pu être exporté.", az: "Skript ixrac edilə bilmədi.",
  },
  vwNbTook: {
    tr: "Süre: {d}", en: "Took {d}", de: "Dauer: {d}", ru: "Время: {d}", ar: "المدة: {d}", es: "Duración: {d}", fr: "Durée : {d}", az: "Müddət: {d}",
  },
  vwUnitMs: {
    tr: "ms", en: "ms", de: "ms", ru: "мс", ar: "مللي ث", es: "ms", fr: "ms", az: "ms",
  },
  vwUnitSec: {
    tr: "sn", en: "s", de: "s", ru: "с", ar: "ث", es: "s", fr: "s", az: "san",
  },
  vwUnitMin: {
    tr: "dk", en: "min", de: "Min.", ru: "мин", ar: "د", es: "min", fr: "min", az: "dəq",
  },
} satisfies Record<string, Dict>;

export type VwTextKey = keyof typeof VIEWERS_TEXT;

registerTexts(VIEWERS_TEXT);
