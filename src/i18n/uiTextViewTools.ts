// Görüntüleyici araçları metinleri (8 dil): CSV sütun genişliği/sabitleme/kopyalama, JSON değer kopyalama + yol süzme, görsel renk seçici + EXIF + kaydırma, defter dışa aktarma.
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const VIEWTOOLS_TEXT = {
  vtColWider: {
    tr: "Sütunları genişlet", en: "Widen columns", de: "Spalten verbreitern", ru: "Расширить столбцы", ar: "توسيع الأعمدة", es: "Ensanchar columnas", fr: "Élargir les colonnes", az: "Sütunları genişləndir",
  },
  vtColNarrower: {
    tr: "Sütunları daralt", en: "Narrow columns", de: "Spalten verschmälern", ru: "Сузить столбцы", ar: "تضييق الأعمدة", es: "Estrechar columnas", fr: "Rétrécir les colonnes", az: "Sütunları daralt",
  },
  vtFreezeCol: {
    tr: "İlk sütunu sabitle", en: "Freeze first column", de: "Erste Spalte fixieren", ru: "Закрепить первый столбец", ar: "تثبيت العمود الأول", es: "Fijar la primera columna", fr: "Figer la première colonne", az: "İlk sütunu sabitlə",
  },
  vtCopyCell: {
    tr: "Seçili hücreyi kopyala", en: "Copy selected cell", de: "Ausgewählte Zelle kopieren", ru: "Копировать выбранную ячейку", ar: "نسخ الخلية المحددة", es: "Copiar la celda seleccionada", fr: "Copier la cellule sélectionnée", az: "Seçilmiş xananı kopyala",
  },
  vtCopyCol: {
    tr: "Seçili sütunu kopyala", en: "Copy selected column", de: "Ausgewählte Spalte kopieren", ru: "Копировать выбранный столбец", ar: "نسخ العمود المحدد", es: "Copiar la columna seleccionada", fr: "Copier la colonne sélectionnée", az: "Seçilmiş sütunu kopyala",
  },
  vtCopyRows: {
    tr: "Görünen satırları CSV olarak kopyala", en: "Copy visible rows as CSV", de: "Sichtbare Zeilen als CSV kopieren", ru: "Копировать видимые строки как CSV", ar: "نسخ الصفوف الظاهرة بصيغة CSV", es: "Copiar las filas visibles como CSV", fr: "Copier les lignes visibles en CSV", az: "Görünən sətirləri CSV kimi kopyala",
  },
  vtCopied: {
    tr: "Panoya kopyalandı.", en: "Copied to clipboard.", de: "In die Zwischenablage kopiert.", ru: "Скопировано в буфер обмена.", ar: "تم النسخ إلى الحافظة.", es: "Copiado al portapapeles.", fr: "Copié dans le presse-papiers.", az: "Panoya kopyalandı.",
  },
  vtCopiedRows: {
    tr: "{n} satır panoya kopyalandı.", en: "{n} rows copied to clipboard.", de: "{n} Zeilen in die Zwischenablage kopiert.", ru: "Строк скопировано в буфер обмена: {n}.", ar: "تم نسخ {n} صفًا إلى الحافظة.", es: "{n} filas copiadas al portapapeles.", fr: "{n} lignes copiées dans le presse-papiers.", az: "{n} sətir panoya kopyalandı.",
  },
  vtCopyFail: {
    tr: "Kopyalanamadı.", en: "Could not copy.", de: "Kopieren nicht möglich.", ru: "Не удалось скопировать.", ar: "تعذر النسخ.", es: "No se pudo copiar.", fr: "Copie impossible.", az: "Kopyalamaq mümkün olmadı.",
  },
  vtCopyValue: {
    tr: "Değeri kopyala", en: "Copy value", de: "Wert kopieren", ru: "Копировать значение", ar: "نسخ القيمة", es: "Copiar valor", fr: "Copier la valeur", az: "Dəyəri kopyala",
  },
  vtPathFilter: {
    tr: "JSONPath süz (örn. $.liste[*].ad)", en: "JSONPath filter (e.g. $.items[*].name)", de: "JSONPath-Filter (z. B. $.items[*].name)", ru: "Фильтр JSONPath (напр. $.items[*].name)", ar: "تصفية JSONPath (مثل $.items[*].name)", es: "Filtro JSONPath (p. ej. $.items[*].name)", fr: "Filtre JSONPath (p. ex. $.items[*].name)", az: "JSONPath süzgəci (məs. $.items[*].name)",
  },
  vtPathBad: {
    tr: "Yol ifadesi geçersiz.", en: "Invalid path expression.", de: "Ungültiger Pfadausdruck.", ru: "Недопустимое выражение пути.", ar: "تعبير المسار غير صالح.", es: "Expresión de ruta no válida.", fr: "Expression de chemin invalide.", az: "Yol ifadəsi yanlışdır.",
  },
  vtPathHits: {
    tr: "{n} sonuç", en: "{n} results", de: "{n} Ergebnisse", ru: "Результатов: {n}", ar: "{n} نتيجة", es: "{n} resultados", fr: "{n} résultats", az: "{n} nəticə",
  },
  vtPathNone: {
    tr: "Sonuç yok.", en: "No results.", de: "Keine Ergebnisse.", ru: "Нет результатов.", ar: "لا توجد نتائج.", es: "Sin resultados.", fr: "Aucun résultat.", az: "Nəticə yoxdur.",
  },
  vtPathResults: {
    tr: "Süzme sonuçları", en: "Filter results", de: "Filterergebnisse", ru: "Результаты фильтра", ar: "نتائج التصفية", es: "Resultados del filtro", fr: "Résultats du filtre", az: "Süzgəc nəticələri",
  },
  vtPick: {
    tr: "Renk seç (HEX panoya)", en: "Pick color (HEX to clipboard)", de: "Farbe wählen (HEX in Zwischenablage)", ru: "Пипетка (HEX в буфер)", ar: "اختيار لون (HEX إلى الحافظة)", es: "Elegir color (HEX al portapapeles)", fr: "Choisir une couleur (HEX au presse-papiers)", az: "Rəng seç (HEX panoya)",
  },
  vtColorCopied: {
    tr: "{c} panoya kopyalandı.", en: "{c} copied to clipboard.", de: "{c} in die Zwischenablage kopiert.", ru: "{c} скопирован в буфер обмена.", ar: "تم نسخ {c} إلى الحافظة.", es: "{c} copiado al portapapeles.", fr: "{c} copié dans le presse-papiers.", az: "{c} panoya kopyalandı.",
  },
  vtPickFail: {
    tr: "Bu görselden renk okunamadı.", en: "Could not read a color from this image.", de: "Aus diesem Bild konnte keine Farbe gelesen werden.", ru: "Не удалось считать цвет с этого изображения.", ar: "تعذر قراءة لون من هذه الصورة.", es: "No se pudo leer un color de esta imagen.", fr: "Impossible de lire une couleur de cette image.", az: "Bu şəkildən rəng oxunmadı.",
  },
  vtExif: {
    tr: "Fotoğraf bilgisi (EXIF)", en: "Photo info (EXIF)", de: "Foto-Infos (EXIF)", ru: "Сведения о снимке (EXIF)", ar: "معلومات الصورة (EXIF)", es: "Datos de la foto (EXIF)", fr: "Infos de la photo (EXIF)", az: "Foto məlumatı (EXIF)",
  },
  vtExifNone: {
    tr: "Bu dosyada EXIF bilgisi yok.", en: "This file has no EXIF data.", de: "Diese Datei enthält keine EXIF-Daten.", ru: "В этом файле нет данных EXIF.", ar: "لا توجد بيانات EXIF في هذا الملف.", es: "Este archivo no tiene datos EXIF.", fr: "Ce fichier ne contient pas de données EXIF.", az: "Bu faylda EXIF məlumatı yoxdur.",
  },
  vtExifLocal: {
    tr: "Yalnız bu cihazda okunur, hiçbir yere gönderilmez.", en: "Read on this device only, never sent anywhere.", de: "Wird nur auf diesem Gerät gelesen und nirgendwohin gesendet.", ru: "Читается только на этом устройстве и никуда не отправляется.", ar: "تُقرأ على هذا الجهاز فقط ولا تُرسل إلى أي مكان.", es: "Se lee solo en este dispositivo y no se envía a ninguna parte.", fr: "Lu uniquement sur cet appareil, jamais envoyé ailleurs.", az: "Yalnız bu cihazda oxunur, heç yerə göndərilmir.",
  },
  vtExifDevice: {
    tr: "Cihaz", en: "Device", de: "Gerät", ru: "Устройство", ar: "الجهاز", es: "Dispositivo", fr: "Appareil", az: "Cihaz",
  },
  vtExifDate: {
    tr: "Çekim tarihi", en: "Taken", de: "Aufnahme", ru: "Дата съёмки", ar: "تاريخ الالتقاط", es: "Fecha de captura", fr: "Date de prise", az: "Çəkiliş tarixi",
  },
  vtExifExposure: {
    tr: "Pozlama", en: "Exposure", de: "Belichtung", ru: "Выдержка", ar: "التعريض", es: "Exposición", fr: "Exposition", az: "Ekspozisiya",
  },
  vtExifFocal: {
    tr: "Odak uzaklığı", en: "Focal length", de: "Brennweite", ru: "Фокусное расстояние", ar: "البعد البؤري", es: "Distancia focal", fr: "Focale", az: "Fokus məsafəsi",
  },
  vtExifGps: {
    tr: "Konum", en: "Location", de: "Standort", ru: "Местоположение", ar: "الموقع", es: "Ubicación", fr: "Position", az: "Məkan",
  },
  vtGpsWarn: {
    tr: "Bu fotoğrafta konum (GPS) bilgisi var. Paylaşmadan önce silmeyi düşün; varsayılan olarak gizli.", en: "This photo contains location (GPS) data. Consider removing it before sharing; hidden by default.", de: "Dieses Foto enthält Standortdaten (GPS). Entferne sie vor dem Teilen; standardmäßig ausgeblendet.", ru: "В этом снимке есть данные о местоположении (GPS). Удалите их перед публикацией; по умолчанию скрыто.", ar: "تحتوي هذه الصورة على بيانات الموقع (GPS). فكّر في حذفها قبل المشاركة؛ مخفية افتراضيًا.", es: "Esta foto contiene datos de ubicación (GPS). Considera quitarlos antes de compartir; ocultos por defecto.", fr: "Cette photo contient des données de position (GPS). Pense à les retirer avant de partager ; masquées par défaut.", az: "Bu fotoda məkan (GPS) məlumatı var. Paylaşmadan əvvəl silməyi düşün; susmaya görə gizlidir.",
  },
  vtGpsShow: {
    tr: "Konumu göster", en: "Show location", de: "Standort anzeigen", ru: "Показать местоположение", ar: "إظهار الموقع", es: "Mostrar ubicación", fr: "Afficher la position", az: "Məkanı göstər",
  },
  vtGpsHide: {
    tr: "Konumu gizle", en: "Hide location", de: "Standort ausblenden", ru: "Скрыть местоположение", ar: "إخفاء الموقع", es: "Ocultar ubicación", fr: "Masquer la position", az: "Məkanı gizlət",
  },
  vtPanHint: {
    tr: "Kaydırmak için sürükle", en: "Drag to pan", de: "Zum Verschieben ziehen", ru: "Перетащите для прокрутки", ar: "اسحب للتحريك", es: "Arrastra para desplazar", fr: "Glisse pour déplacer", az: "Sürüşdürmək üçün çək",
  },
  vtNbExportMd: {
    tr: "Markdown olarak dışa aktar (.md)", en: "Export as Markdown (.md)", de: "Als Markdown exportieren (.md)", ru: "Экспорт в Markdown (.md)", ar: "تصدير بصيغة Markdown (.md)", es: "Exportar como Markdown (.md)", fr: "Exporter en Markdown (.md)", az: "Markdown kimi ixrac et (.md)",
  },
  vtNbExportHtml: {
    tr: "HTML olarak dışa aktar (.html)", en: "Export as HTML (.html)", de: "Als HTML exportieren (.html)", ru: "Экспорт в HTML (.html)", ar: "تصدير بصيغة HTML (.html)", es: "Exportar como HTML (.html)", fr: "Exporter en HTML (.html)", az: "HTML kimi ixrac et (.html)",
  },
  vtNbSaveOutput: {
    tr: "Çıktıyı ayrı kaydet (.txt)", en: "Save output separately (.txt)", de: "Ausgabe separat speichern (.txt)", ru: "Сохранить вывод отдельно (.txt)", ar: "حفظ المخرجات بشكل منفصل (.txt)", es: "Guardar la salida por separado (.txt)", fr: "Enregistrer la sortie séparément (.txt)", az: "Çıxışı ayrıca yadda saxla (.txt)",
  },
  vtNbDocSaved: {
    tr: "Dosya kaydedildi.", en: "File saved.", de: "Datei gespeichert.", ru: "Файл сохранён.", ar: "تم حفظ الملف.", es: "Archivo guardado.", fr: "Fichier enregistré.", az: "Fayl yadda saxlandı.",
  },
  vtNbDocFail: {
    tr: "Dosya kaydedilemedi.", en: "The file could not be saved.", de: "Die Datei konnte nicht gespeichert werden.", ru: "Не удалось сохранить файл.", ar: "تعذر حفظ الملف.", es: "No se pudo guardar el archivo.", fr: "Le fichier n'a pas pu être enregistré.", az: "Fayl yadda saxlanıla bilmədi.",
  },
  oaFilter: {
    tr: "İşlem ara (yol, özet, etiket)", en: "Filter operations (path, summary, tag)", de: "Operationen filtern (Pfad, Zusammenfassung, Tag)", ru: "Фильтр операций (путь, описание, тег)", ar: "تصفية العمليات (المسار، الملخص، الوسم)", es: "Filtrar operaciones (ruta, resumen, etiqueta)", fr: "Filtrer les opérations (chemin, résumé, tag)", az: "Əməliyyatları süz (yol, xülasə, etiket)",
  },
  oaOps: {
    tr: "{n} işlem · {m} şema", en: "{n} operations · {m} schemas", de: "{n} Operationen · {m} Schemas", ru: "Операций: {n} · схем: {m}", ar: "{n} عملية · {m} مخطط", es: "{n} operaciones · {m} esquemas", fr: "{n} opérations · {m} schémas", az: "{n} əməliyyat · {m} sxem",
  },
  oaTruncated: {
    tr: "İlk 500 işlem gösterilir.", en: "Only the first 500 operations are shown.", de: "Nur die ersten 500 Operationen werden angezeigt.", ru: "Показаны только первые 500 операций.", ar: "تُعرض أول 500 عملية فقط.", es: "Solo se muestran las primeras 500 operaciones.", fr: "Seules les 500 premières opérations sont affichées.", az: "Yalnız ilk 500 əməliyyat göstərilir.",
  },
  oaCopyHttp: {
    tr: ".http olarak kopyala", en: "Copy as .http", de: "Als .http kopieren", ru: "Копировать как .http", ar: "نسخ بصيغة .http", es: "Copiar como .http", fr: "Copier en .http", az: ".http kimi kopyala",
  },
  oaCopyAll: {
    tr: "Görünenlerin hepsini .http kopyala", en: "Copy all shown as .http", de: "Alle angezeigten als .http kopieren", ru: "Копировать все показанные как .http", ar: "نسخ كل المعروض بصيغة .http", es: "Copiar todo lo mostrado como .http", fr: "Copier tout l’affiché en .http", az: "Göstərilənlərin hamısını .http kopyala",
  },
  oaSaveAll: {
    tr: ".http dosyası indir", en: "Download .http file", de: ".http-Datei herunterladen", ru: "Скачать файл .http", ar: "تنزيل ملف .http", es: "Descargar archivo .http", fr: "Télécharger le fichier .http", az: ".http faylını yüklə",
  },
  oaCopied: {
    tr: "{n} istek kopyalandı (.http).", en: "{n} request(s) copied (.http).", de: "{n} Anfrage(n) kopiert (.http).", ru: "Скопировано запросов: {n} (.http).", ar: "تم نسخ {n} طلب (.http).", es: "{n} solicitud(es) copiada(s) (.http).", fr: "{n} requête(s) copiée(s) (.http).", az: "{n} sorğu kopyalandı (.http).",
  },
  oaNoOps: {
    tr: "Eşleşen işlem yok.", en: "No matching operations.", de: "Keine passenden Operationen.", ru: "Подходящих операций нет.", ar: "لا توجد عمليات مطابقة.", es: "No hay operaciones coincidentes.", fr: "Aucune opération correspondante.", az: "Uyğun əməliyyat yoxdur.",
  },
  oaUntagged: {
    tr: "Etiketsiz", en: "Untagged", de: "Ohne Tag", ru: "Без тега", ar: "بدون وسم", es: "Sin etiqueta", fr: "Sans tag", az: "Etiketsiz",
  },
  oaDeprecated: {
    tr: "eskimiş", en: "deprecated", de: "veraltet", ru: "устарело", ar: "مهمل", es: "obsoleto", fr: "obsolète", az: "köhnəlmiş",
  },
  oaErrTooLarge: {
    tr: "Belge 2 MB'tan büyük; önizleme açılmadı.", en: "The document is larger than 2 MB; preview not opened.", de: "Das Dokument ist größer als 2 MB; Vorschau nicht geöffnet.", ru: "Документ больше 2 МБ; предпросмотр не открыт.", ar: "المستند أكبر من 2 ميغابايت؛ لم تُفتح المعاينة.", es: "El documento supera los 2 MB; no se abrió la vista previa.", fr: "Le document dépasse 2 Mo ; l’aperçu n’est pas ouvert.", az: "Sənəd 2 MB-dan böyükdür; önizləmə açılmadı.",
  },
  oaErrParse: {
    tr: "Belge ayrıştırılamadı (YAML/JSON hatası).", en: "The document could not be parsed (YAML/JSON error).", de: "Das Dokument konnte nicht gelesen werden (YAML/JSON-Fehler).", ru: "Не удалось разобрать документ (ошибка YAML/JSON).", ar: "تعذّر تحليل المستند (خطأ YAML/JSON).", es: "No se pudo analizar el documento (error de YAML/JSON).", fr: "Impossible d’analyser le document (erreur YAML/JSON).", az: "Sənəd təhlil edilə bilmədi (YAML/JSON xətası).",
  },
  oaErrNot: {
    tr: "Bu dosya OpenAPI/Swagger belgesi değil.", en: "This file is not an OpenAPI/Swagger document.", de: "Diese Datei ist kein OpenAPI/Swagger-Dokument.", ru: "Этот файл не является документом OpenAPI/Swagger.", ar: "هذا الملف ليس مستند OpenAPI/Swagger.", es: "Este archivo no es un documento OpenAPI/Swagger.", fr: "Ce fichier n’est pas un document OpenAPI/Swagger.", az: "Bu fayl OpenAPI/Swagger sənədi deyil.",
  },
  oaNote: {
    tr: "Önizleme yerelde çalışır, ağ isteği yapmaz. Üretilen .http dosyasına gerçek anahtar yazma.", en: "The preview runs locally and makes no network requests. Never put real keys in the generated .http file.", de: "Die Vorschau läuft lokal und sendet keine Netzwerkanfragen. Schreiben Sie keine echten Schlüssel in die erzeugte .http-Datei.", ru: "Предпросмотр работает локально и не делает сетевых запросов. Не записывайте реальные ключи в созданный .http.", ar: "تعمل المعاينة محليًا ولا ترسل طلبات شبكة. لا تكتب مفاتيح حقيقية في ملف .http المُنشأ.", es: "La vista previa funciona en local y no hace peticiones de red. No escribas claves reales en el .http generado.", fr: "L’aperçu fonctionne en local et ne fait aucune requête réseau. N’écrivez pas de vraies clés dans le .http généré.", az: "Önizləmə lokal işləyir və şəbəkə sorğusu etmir. Yaradılan .http faylına real açar yazmayın.",
  },
} satisfies Record<string, Dict>;

export type VtTextKey = keyof typeof VIEWTOOLS_TEXT;

registerTexts(VIEWTOOLS_TEXT);
