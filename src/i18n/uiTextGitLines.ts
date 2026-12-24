// Yeni/silinen/izlenmeyen dosyada satır seçimi ve satır sonu (CRLF) uyarısı metinleri (8 dil). Kural: docs/brain/actions/git-github.md
// Modül yüklenince kendini t() kaydına ekler; kullanan bileşenler bu dosyayı içe aktarmalıdır.
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const GW_TEXT = {
  gwEolMismatch: {
    tr: "Uyarı: indeks ve çalışma ağacının satır sonları farklı (LF/CRLF). Git, bu dosyayı bir sonraki işlemde dönüştürebilir; farkı kontrol et.", en: "Warning: the index and working tree use different line endings (LF/CRLF). Git may convert this file on its next operation; check the diff.", de: "Warnung: Index und Arbeitsverzeichnis haben unterschiedliche Zeilenenden (LF/CRLF). Git kann diese Datei beim nächsten Vorgang umwandeln; prüfe den Vergleich.", ru: "Внимание: в индексе и рабочей папке разные окончания строк (LF/CRLF). Git может преобразовать файл при следующей операции; проверь различия.", ar: "تحذير: نهايات الأسطر مختلفة بين الفهرس ومجلد العمل (LF/CRLF). قد يحوّل Git هذا الملف في العملية التالية؛ راجع الفروقات.", es: "Aviso: el índice y el directorio de trabajo usan finales de línea distintos (LF/CRLF). Git puede convertir este archivo en la siguiente operación; revisa la diferencia.", fr: "Attention : l'index et le dossier de travail utilisent des fins de ligne différentes (LF/CRLF). Git peut convertir ce fichier à la prochaine opération ; vérifie la différence.", az: "Xəbərdarlıq: indeks və iş qovluğunda sətir sonları fərqlidir (LF/CRLF). Git növbəti əməliyyatda faylı çevirə bilər; fərqi yoxla.",
  },
  gwEolMixed: {
    tr: "Uyarı: dosyada karışık satır sonları (LF ve CRLF) var. Satır seçimi beklenmedik fark üretebilir; farkı kontrol et.", en: "Warning: the file mixes line endings (LF and CRLF). Line selection may produce an unexpected diff; check the result.", de: "Warnung: Die Datei mischt Zeilenenden (LF und CRLF). Die Zeilenauswahl kann einen unerwarteten Unterschied erzeugen; prüfe das Ergebnis.", ru: "Внимание: в файле смешаны окончания строк (LF и CRLF). Выбор строк может дать неожиданные различия; проверь результат.", ar: "تحذير: يخلط الملف بين نهايات الأسطر (LF وCRLF). قد ينتج تحديد الأسطر فروقات غير متوقعة؛ راجع النتيجة.", es: "Aviso: el archivo mezcla finales de línea (LF y CRLF). La selección de líneas puede producir una diferencia inesperada; revisa el resultado.", fr: "Attention : le fichier mélange les fins de ligne (LF et CRLF). La sélection de lignes peut produire une différence inattendue ; vérifie le résultat.", az: "Xəbərdarlıq: faylda sətir sonları qarışıqdır (LF və CRLF). Sətir seçimi gözlənilməz fərq yarada bilər; nəticəni yoxla.",
  },
  gwWholeNew: {
    tr: "Yeni dosya: yalnız satır seçimiyle sahnelenir ya da sahneden çıkarılır.", en: "New file: stage or unstage it by selecting lines only.", de: "Neue Datei: nur über die Zeilenauswahl stagen oder aus dem Stage nehmen.", ru: "Новый файл: добавляется в индекс или убирается только выбором строк.", ar: "ملف جديد: يُضاف إلى التجهيز أو يُزال منه بتحديد الأسطر فقط.", es: "Archivo nuevo: se añade o quita del área de preparación solo seleccionando líneas.", fr: "Nouveau fichier : à indexer ou désindexer uniquement par sélection de lignes.", az: "Yeni fayl: yalnız sətir seçimi ilə mərhələyə əlavə olunur və ya çıxarılır.",
  },
  gwWholeDeleted: {
    tr: "Silinen dosya: yalnız satır seçimiyle sahnelenir ya da sahneden çıkarılır.", en: "Deleted file: stage or unstage it by selecting lines only.", de: "Gelöschte Datei: nur über die Zeilenauswahl stagen oder aus dem Stage nehmen.", ru: "Удалённый файл: добавляется в индекс или убирается только выбором строк.", ar: "ملف محذوف: يُضاف إلى التجهيز أو يُزال منه بتحديد الأسطر فقط.", es: "Archivo eliminado: se añade o quita del área de preparación solo seleccionando líneas.", fr: "Fichier supprimé : à indexer ou désindexer uniquement par sélection de lignes.", az: "Silinmiş fayl: yalnız sətir seçimi ilə mərhələyə əlavə olunur və ya çıxarılır.",
  },
  gwSecretFile: {
    tr: "Gizli dosya (anahtar, .env vb.) sahnelenmez.", en: "Secret files (keys, .env, etc.) are never staged.", de: "Geheime Dateien (Schlüssel, .env usw.) werden nie gestaged.", ru: "Секретные файлы (ключи, .env и т. д.) не добавляются в индекс.", ar: "لا تُضاف الملفات السرية (المفاتيح و.env وغيرها) إلى التجهيز.", es: "Los archivos secretos (claves, .env, etc.) nunca se preparan.", fr: "Les fichiers secrets (clés, .env, etc.) ne sont jamais indexés.", az: "Gizli fayllar (açar, .env və s.) mərhələyə əlavə edilmir.",
  },
} satisfies Record<string, Dict>;

export type GwTextKey = keyof typeof GW_TEXT;

registerTexts(GW_TEXT);
