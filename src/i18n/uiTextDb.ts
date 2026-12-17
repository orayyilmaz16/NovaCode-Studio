// SQLite görüntüleyici metinleri (8 dil).
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const DB_TEXT = {
  'dbTables': {
    tr: "Tablolar", en: "Tables", de: "Tabellen", ru: "Таблицы", ar: "الجداول", es: "Tablas", fr: "Tables", az: "Cədvəllər",
  },
  'dbRun': {
    tr: "Çalıştır", en: "Run", de: "Ausführen", ru: "Выполнить", ar: "تشغيل", es: "Ejecutar", fr: "Exécuter", az: "İşə sal",
  },
  'dbQueryHint': {
    tr: "Yalnız okuma sorgusu (SELECT, WITH, EXPLAIN). Ctrl+Enter ile çalıştır.", en: "Read-only queries only (SELECT, WITH, EXPLAIN). Run with Ctrl+Enter.", de: "Nur Lesezugriff (SELECT, WITH, EXPLAIN). Mit Strg+Enter ausführen.", ru: "Только чтение (SELECT, WITH, EXPLAIN). Запуск: Ctrl+Enter.", ar: "للقراءة فقط (SELECT وWITH وEXPLAIN). شغّل بـ Ctrl+Enter.", es: "Solo lectura (SELECT, WITH, EXPLAIN). Ejecuta con Ctrl+Intro.", fr: "Lecture seule (SELECT, WITH, EXPLAIN). Exécute avec Ctrl+Entrée.", az: "Yalnız oxuma (SELECT, WITH, EXPLAIN). Ctrl+Enter ilə işə sal.",
  },
  'dbRows': {
    tr: "satır", en: "rows", de: "Zeilen", ru: "строк", ar: "صفوف", es: "filas", fr: "lignes", az: "sətir",
  },
  'dbTruncated': {
    tr: "İlk 500 satır gösteriliyor.", en: "Showing the first 500 rows.", de: "Die ersten 500 Zeilen werden angezeigt.", ru: "Показаны первые 500 строк.", ar: "يتم عرض أول 500 صف.", es: "Se muestran las primeras 500 filas.", fr: "Affichage des 500 premières lignes.", az: "İlk 500 sətir göstərilir.",
  },
  'dbNoRows': {
    tr: "Sonuç yok.", en: "No results.", de: "Keine Ergebnisse.", ru: "Нет результатов.", ar: "لا نتائج.", es: "Sin resultados.", fr: "Aucun résultat.", az: "Nəticə yoxdur.",
  },
  'dbReadOnly': {
    tr: "Salt okunur görünüm: veritabanı değiştirilemez ve hiçbir yere gönderilmez.", en: "Read-only view: the database cannot be changed and nothing is sent anywhere.", de: "Schreibgeschützte Ansicht: Die Datenbank kann nicht geändert werden und nichts wird gesendet.", ru: "Только чтение: базу нельзя изменить, данные никуда не отправляются.", ar: "عرض للقراءة فقط: لا يمكن تعديل قاعدة البيانات ولا يُرسل شيء.", es: "Vista de solo lectura: la base de datos no se puede modificar y no se envía nada.", fr: "Vue en lecture seule : la base ne peut pas être modifiée et rien n’est envoyé.", az: "Yalnız oxuma görünüşü: verilənlər bazası dəyişdirilə bilməz və heç nə göndərilmir.",
  },
  'dbErr_outside': {
    tr: "Bu dosya çalışma klasörünün dışında; açılmaz.", en: "This file is outside the workspace and cannot be opened.", de: "Diese Datei liegt außerhalb des Arbeitsordners und wird nicht geöffnet.", ru: "Файл вне рабочей папки и не открывается.", ar: "هذا الملف خارج مجلد العمل ولا يمكن فتحه.", es: "Este archivo está fuera de la carpeta de trabajo y no se abre.", fr: "Ce fichier est hors du dossier de travail et ne s’ouvre pas.", az: "Fayl iş qovluğundan kənardadır, açılmır.",
  },
  'dbErr_not-db': {
    tr: "Geçerli bir SQLite dosyası değil.", en: "Not a valid SQLite file.", de: "Keine gültige SQLite-Datei.", ru: "Не является файлом SQLite.", ar: "ليس ملف SQLite صالحًا.", es: "No es un archivo SQLite válido.", fr: "Ce n’est pas un fichier SQLite valide.", az: "Etibarlı SQLite faylı deyil.",
  },
  'dbErr_bad-sql': {
    tr: "Sorgu boş ya da çok uzun.", en: "The query is empty or too long.", de: "Die Abfrage ist leer oder zu lang.", ru: "Запрос пуст или слишком длинный.", ar: "الاستعلام فارغ أو طويل جدًا.", es: "La consulta está vacía o es demasiado larga.", fr: "La requête est vide ou trop longue.", az: "Sorğu boşdur və ya çox uzundur.",
  },
  'dbErr_not-select': {
    tr: "Yalnız SELECT, WITH ve EXPLAIN çalışır.", en: "Only SELECT, WITH and EXPLAIN are allowed.", de: "Nur SELECT, WITH und EXPLAIN sind erlaubt.", ru: "Разрешены только SELECT, WITH и EXPLAIN.", ar: "يُسمح فقط بـ SELECT وWITH وEXPLAIN.", es: "Solo se permiten SELECT, WITH y EXPLAIN.", fr: "Seuls SELECT, WITH et EXPLAIN sont autorisés.", az: "Yalnız SELECT, WITH və EXPLAIN işləyir.",
  },
  'dbErr_multi': {
    tr: "Tek seferde yalnız bir sorgu çalışır.", en: "Only one statement can run at a time.", de: "Es kann nur eine Anweisung gleichzeitig ausgeführt werden.", ru: "За раз выполняется только один запрос.", ar: "يمكن تشغيل استعلام واحد فقط في كل مرة.", es: "Solo se puede ejecutar una sentencia a la vez.", fr: "Une seule instruction peut s’exécuter à la fois.", az: "Eyni anda yalnız bir sorğu işləyir.",
  },
  'dbErr_timeout': {
    tr: "Sorgu 5 saniyede bitmedi ve durduruldu.", en: "The query did not finish in 5 seconds and was stopped.", de: "Die Abfrage wurde nach 5 Sekunden abgebrochen.", ru: "Запрос не завершился за 5 секунд и был остановлен.", ar: "لم ينتهِ الاستعلام خلال 5 ثوانٍ وتم إيقافه.", es: "La consulta no terminó en 5 segundos y se detuvo.", fr: "La requête n’a pas fini en 5 secondes et a été arrêtée.", az: "Sorğu 5 saniyədə bitmədi və dayandırıldı.",
  },
  'dbErr_sql': {
    tr: "Sorgu hatası", en: "Query error", de: "Abfragefehler", ru: "Ошибка запроса", ar: "خطأ في الاستعلام", es: "Error de consulta", fr: "Erreur de requête", az: "Sorğu xətası",
  },
  'dbQueryLabel': {
    tr: "SQL sorgusu", en: "SQL query", de: "SQL-Abfrage", ru: "SQL-запрос", ar: "استعلام SQL", es: "Consulta SQL", fr: "Requête SQL", az: "SQL sorğusu",
  },
  'dbResults': {
    tr: "Sorgu sonuçları", en: "Query results", de: "Abfrageergebnisse", ru: "Результаты запроса", ar: "نتائج الاستعلام", es: "Resultados de la consulta", fr: "Résultats de la requête", az: "Sorğu nəticələri",
  },
} satisfies Record<string, Dict>;

export type DbTextKey = keyof typeof DB_TEXT;

registerTexts(DB_TEXT);
