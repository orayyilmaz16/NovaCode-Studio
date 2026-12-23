// Veri araçları metinleri (8 dil): SQLite CSV dışa aktarma + sorgu geçmişi, defter hücre eylemleri, SSH son kullanım/kopyalama.
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const DATA_TOOLS_TEXT = {
  dtCsvSave: {
    tr: "Sonucu CSV olarak kaydet", en: "Save result as CSV", de: "Ergebnis als CSV speichern", ru: "Сохранить результат как CSV", ar: "حفظ النتيجة بصيغة CSV", es: "Guardar resultado como CSV", fr: "Enregistrer le résultat en CSV", az: "Nəticəni CSV kimi saxla",
  },
  dtCsvCopy: {
    tr: "Sonucu CSV olarak kopyala", en: "Copy result as CSV", de: "Ergebnis als CSV kopieren", ru: "Копировать результат как CSV", ar: "نسخ النتيجة بصيغة CSV", es: "Copiar resultado como CSV", fr: "Copier le résultat en CSV", az: "Nəticəni CSV kimi kopyala",
  },
  dtCsvSaved: {
    tr: "CSV kaydedildi.", en: "CSV saved.", de: "CSV gespeichert.", ru: "CSV сохранён.", ar: "تم حفظ ملف CSV.", es: "CSV guardado.", fr: "CSV enregistré.", az: "CSV saxlanıldı.",
  },
  dtCsvCopied: {
    tr: "CSV panoya kopyalandı.", en: "CSV copied to the clipboard.", de: "CSV in die Zwischenablage kopiert.", ru: "CSV скопирован в буфер обмена.", ar: "تم نسخ CSV إلى الحافظة.", es: "CSV copiado al portapapeles.", fr: "CSV copié dans le presse-papiers.", az: "CSV mübadilə buferinə kopyalandı.",
  },
  dtCsvTruncated: {
    tr: "Sonuç 50.000 satırda kesildi; CSV yalnız bu satırları içerir.", en: "The result was cut at 50,000 rows; the CSV contains only those rows.", de: "Das Ergebnis wurde bei 50.000 Zeilen abgeschnitten; die CSV enthält nur diese Zeilen.", ru: "Результат обрезан на 50 000 строках; в CSV только эти строки.", ar: "تم اقتطاع النتيجة عند 50,000 صف؛ يحتوي CSV على هذه الصفوف فقط.", es: "El resultado se cortó en 50.000 filas; el CSV solo contiene esas filas.", fr: "Le résultat est coupé à 50 000 lignes ; le CSV ne contient que celles-ci.", az: "Nəticə 50.000 sətirdə kəsildi; CSV yalnız bu sətirləri ehtiva edir.",
  },
  dtCsvNote: {
    tr: "Dışa aktarma sorguyu yeniden çalıştırır; dosya yalnız seçtiğin yere yazılır, hiçbir yere gönderilmez.", en: "Export re-runs the query; the file is written only where you choose and is never sent anywhere.", de: "Der Export führt die Abfrage erneut aus; die Datei wird nur am gewählten Ort gespeichert und nirgendwohin gesendet.", ru: "Экспорт заново выполняет запрос; файл пишется только туда, куда ты укажешь, и никуда не отправляется.", ar: "يعيد التصدير تشغيل الاستعلام؛ يُكتب الملف في المكان الذي تختاره فقط ولا يُرسل إلى أي جهة.", es: "La exportación vuelve a ejecutar la consulta; el archivo se escribe solo donde elijas y no se envía a ningún sitio.", fr: "L’export relance la requête ; le fichier n’est écrit qu’à l’endroit choisi et n’est envoyé nulle part.", az: "İxrac sorğunu yenidən işlədir; fayl yalnız seçdiyin yerə yazılır, heç yerə göndərilmir.",
  },
  dtErr_export: {
    tr: "CSV dışa aktarılamadı.", en: "Could not export CSV.", de: "CSV konnte nicht exportiert werden.", ru: "Не удалось экспортировать CSV.", ar: "تعذّر تصدير CSV.", es: "No se pudo exportar el CSV.", fr: "Impossible d’exporter le CSV.", az: "CSV ixrac edilə bilmədi.",
  },
  dtHistory: {
    tr: "Sorgu geçmişi", en: "Query history", de: "Abfrageverlauf", ru: "История запросов", ar: "سجل الاستعلامات", es: "Historial de consultas", fr: "Historique des requêtes", az: "Sorğu tarixçəsi",
  },
  dtHistoryEmpty: {
    tr: "Bu oturumda henüz sorgu yok.", en: "No queries in this session yet.", de: "In dieser Sitzung noch keine Abfragen.", ru: "В этой сессии запросов пока нет.", ar: "لا توجد استعلامات في هذه الجلسة بعد.", es: "Aún no hay consultas en esta sesión.", fr: "Aucune requête dans cette session.", az: "Bu sessiyada hələ sorğu yoxdur.",
  },
  dtHistoryClear: {
    tr: "Geçmişi temizle", en: "Clear history", de: "Verlauf löschen", ru: "Очистить историю", ar: "مسح السجل", es: "Borrar historial", fr: "Effacer l’historique", az: "Tarixçəni təmizlə",
  },
  dtHistoryNote: {
    tr: "Geçmiş yalnız bellekte tutulur; uygulamayı kapatınca silinir.", en: "History is kept in memory only and is deleted when you close the app.", de: "Der Verlauf wird nur im Speicher gehalten und beim Beenden der App gelöscht.", ru: "История хранится только в памяти и удаляется при закрытии приложения.", ar: "يُحفظ السجل في الذاكرة فقط ويُحذف عند إغلاق التطبيق.", es: "El historial solo se guarda en memoria y se borra al cerrar la aplicación.", fr: "L’historique reste en mémoire et disparaît à la fermeture de l’application.", az: "Tarixçə yalnız yaddaşda saxlanılır və proqram bağlananda silinir.",
  },
  dtNbClearCell: {
    tr: "Bu hücrenin çıktısını temizle", en: "Clear this cell's output", de: "Ausgabe dieser Zelle löschen", ru: "Очистить вывод этой ячейки", ar: "مسح مخرجات هذه الخلية", es: "Borrar la salida de esta celda", fr: "Effacer la sortie de cette cellule", az: "Bu xanənin çıxışını təmizlə",
  },
  dtNbDuplicate: {
    tr: "Hücreyi çoğalt", en: "Duplicate cell", de: "Zelle duplizieren", ru: "Дублировать ячейку", ar: "تكرار الخلية", es: "Duplicar celda", fr: "Dupliquer la cellule", az: "Xanəni çoxalt",
  },
  dtNbRunBelow: {
    tr: "Buradan sona kadar çalıştır", en: "Run this cell and all below", de: "Diese und alle folgenden Zellen ausführen", ru: "Выполнить эту и все следующие ячейки", ar: "تشغيل هذه الخلية وما بعدها", es: "Ejecutar esta celda y las siguientes", fr: "Exécuter cette cellule et les suivantes", az: "Buradan sona qədər işlət",
  },
  dtSshDuplicate: {
    tr: "Kopyasını oluştur", en: "Duplicate", de: "Duplizieren", ru: "Создать копию", ar: "إنشاء نسخة", es: "Duplicar", fr: "Dupliquer", az: "Surətini yarat",
  },
  dtSshCopyName: {
    tr: "{n} (kopya)", en: "{n} (copy)", de: "{n} (Kopie)", ru: "{n} (копия)", ar: "{n} (نسخة)", es: "{n} (copia)", fr: "{n} (copie)", az: "{n} (surət)",
  },
  dtSshLast: {
    tr: "Son açılan: {p}", en: "Last opened: {p}", de: "Zuletzt geöffnet: {p}", ru: "Последняя папка: {p}", ar: "آخر مجلد مفتوح: {p}", es: "Última carpeta: {p}", fr: "Dernier dossier : {p}", az: "Son açılan: {p}",
  },
  dtSshLastNote: {
    tr: "Sunucular son kullanıma göre sıralanır; son açılan klasör yolu yalnız bu bilgisayarda tutulur.", en: "Servers are sorted by last use; the last opened folder path is stored on this computer only.", de: "Server sind nach letzter Nutzung sortiert; der zuletzt geöffnete Ordnerpfad bleibt nur auf diesem Computer.", ru: "Серверы отсортированы по последнему использованию; путь к последней папке хранится только на этом компьютере.", ar: "تُرتّب الخوادم حسب آخر استخدام؛ ويُحفظ مسار آخر مجلد على هذا الجهاز فقط.", es: "Los servidores se ordenan por último uso; la ruta de la última carpeta se guarda solo en este equipo.", fr: "Les serveurs sont triés par dernière utilisation ; le chemin du dernier dossier reste sur cet ordinateur.", az: "Serverlər son istifadəyə görə sıralanır; son açılan qovluq yolu yalnız bu kompüterdə saxlanılır.",
  },
} satisfies Record<string, Dict>;

export type DataToolsTextKey = keyof typeof DATA_TOOLS_TEXT;

registerTexts(DATA_TOOLS_TEXT);
