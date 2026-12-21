// Çoklu ajan panosu metinleri (8 dil). Kural: docs/brain/actions/agent-board.md
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const AB_TEXT = {
  'abTitle': {
    tr: "Ajan panosu", en: "Agent board", de: "Agenten-Übersicht", ru: "Панель агентов", ar: "لوحة الوكلاء", es: "Panel de agentes", fr: "Tableau des agents", az: "Agent paneli",
  },
  'abEmpty': {
    tr: "Çalışan ajan yok. Birden fazla sohbette ajan başlatınca burada durumlarını ve dokundukları dosyaları görürsün.", en: "No agents running. Start agents in several chats and you will see their status and the files they touch here.", de: "Keine Agenten aktiv. Starte Agenten in mehreren Chats, dann siehst du hier Status und bearbeitete Dateien.", ru: "Нет работающих агентов. Запустите агентов в нескольких чатах, и здесь появятся их статус и затронутые файлы.", ar: "لا يوجد وكلاء قيد التشغيل. ابدأ وكلاء في عدة محادثات لترى حالتهم والملفات التي يلمسونها هنا.", es: "No hay agentes en ejecución. Inicia agentes en varios chats y verás aquí su estado y los archivos que tocan.", fr: "Aucun agent en cours. Lance des agents dans plusieurs discussions pour voir ici leur état et les fichiers touchés.", az: "İşləyən agent yoxdur. Bir neçə söhbətdə agent başlat, vəziyyəti və toxunduğu faylları burada görəcəksən.",
  },
  'abUntitled': {
    tr: "Adsız ajan", en: "Untitled agent", de: "Unbenannter Agent", ru: "Агент без названия", ar: "وكيل بلا اسم", es: "Agente sin nombre", fr: "Agent sans nom", az: "Adsız agent",
  },
  'abRunning': {
    tr: "Çalışıyor", en: "Running", de: "Läuft", ru: "Работает", ar: "قيد التشغيل", es: "En curso", fr: "En cours", az: "İşləyir",
  },
  'abApproval': {
    tr: "Onay bekliyor", en: "Waiting for approval", de: "Wartet auf Freigabe", ru: "Ожидает подтверждения", ar: "بانتظار الموافقة", es: "Esperando aprobación", fr: "En attente d'approbation", az: "Təsdiq gözləyir",
  },
  'abDone': {
    tr: "Bitti", en: "Done", de: "Fertig", ru: "Готово", ar: "انتهى", es: "Terminado", fr: "Terminé", az: "Bitdi",
  },
  'abError': {
    tr: "Hata", en: "Error", de: "Fehler", ru: "Ошибка", ar: "خطأ", es: "Error", fr: "Erreur", az: "Xəta",
  },
  'abCancelled': {
    tr: "Durduruldu", en: "Stopped", de: "Gestoppt", ru: "Остановлен", ar: "أُوقف", es: "Detenido", fr: "Arrêté", az: "Dayandırıldı",
  },
  'abStep': {
    tr: "Adım {n}", en: "Step {n}", de: "Schritt {n}", ru: "Шаг {n}", ar: "الخطوة {n}", es: "Paso {n}", fr: "Étape {n}", az: "Addım {n}",
  },
  'abFiles': {
    tr: "{n} dosya değişti", en: "{n} files changed", de: "{n} Dateien geändert", ru: "Изменено файлов: {n}", ar: "تم تغيير {n} ملفات", es: "{n} archivos modificados", fr: "{n} fichiers modifiés", az: "{n} fayl dəyişdi",
  },
  'abConflict': {
    tr: "Çakışma: başka bir ajan da bu dosyalara dokundu. Biri diğerinin değişikliğini ezebilir; birini durdurmayı düşün.", en: "Conflict: another agent also touched these files. One may overwrite the other's changes; consider stopping one.", de: "Konflikt: Ein anderer Agent hat dieselben Dateien bearbeitet. Einer kann die Änderungen des anderen überschreiben; erwäge, einen zu stoppen.", ru: "Конфликт: другой агент тоже менял эти файлы. Один может перезаписать изменения другого; подумайте об остановке одного из них.", ar: "تعارض: لمس وكيل آخر هذه الملفات أيضًا. قد يستبدل أحدهما تغييرات الآخر؛ فكّر في إيقاف أحدهما.", es: "Conflicto: otro agente también tocó estos archivos. Uno puede sobrescribir los cambios del otro; considera detener uno.", fr: "Conflit : un autre agent a aussi modifié ces fichiers. L'un peut écraser les changements de l'autre ; envisage d'en arrêter un.", az: "Toqquşma: başqa agent də bu fayllara toxundu. Biri digərinin dəyişikliyini əzə bilər; birini dayandırmağı düşün.",
  },
  'abStop': {
    tr: "Durdur", en: "Stop", de: "Stoppen", ru: "Остановить", ar: "إيقاف", es: "Detener", fr: "Arrêter", az: "Dayandır",
  },
  'abClear': {
    tr: "Bitenleri temizle", en: "Clear finished", de: "Beendete entfernen", ru: "Очистить завершённые", ar: "مسح المنتهية", es: "Limpiar terminados", fr: "Effacer les terminés", az: "Bitənləri təmizlə",
  },
  'abActive': {
    tr: "{n} ajan çalışıyor", en: "{n} agents running", de: "{n} Agenten aktiv", ru: "Работает агентов: {n}", ar: "{n} وكلاء قيد التشغيل", es: "{n} agentes en ejecución", fr: "{n} agents en cours", az: "{n} agent işləyir",
  },
  'abHistory': {
    tr: "Geçmiş", en: "History", de: "Verlauf", ru: "История", ar: "السجل", es: "Historial", fr: "Historique", az: "Tarixçə",
  },
  'abHistoryOn': {
    tr: "Geçmişi bu bilgisayarda sakla", en: "Keep history on this computer", de: "Verlauf auf diesem Computer speichern", ru: "Хранить историю на этом компьютере", ar: "حفظ السجل على هذا الكمبيوتر", es: "Guardar el historial en este equipo", fr: "Conserver l'historique sur cet ordinateur", az: "Tarixçəni bu kompüterdə saxla",
  },
  'abHistoryInfo': {
    tr: "Kapalıyken hiçbir şey kaydedilmez. Açılınca biten ajanların başlığı, durumu, süresi ve değiştirdiği dosya yolları yalnız bu bilgisayarda {n} gün saklanır; istem ve yanıt metni saklanmaz. Kapatınca kayıtlar silinir.", en: "Nothing is saved while this is off. When on, the title, status, duration and changed file paths of finished agents are kept only on this computer for {n} days; prompts and replies are not stored. Turning it off deletes the records.", de: "Solange dies aus ist, wird nichts gespeichert. Wenn aktiv, werden Titel, Status, Dauer und geänderte Dateipfade beendeter Agenten {n} Tage nur auf diesem Computer gespeichert; Prompts und Antworten nicht. Beim Ausschalten werden die Einträge gelöscht.", ru: "Пока выключено, ничего не сохраняется. При включении название, статус, длительность и пути изменённых файлов завершённых агентов хранятся только на этом компьютере {n} дн.; запросы и ответы не сохраняются. При выключении записи удаляются.", ar: "لا يُحفَظ شيء أثناء الإيقاف. عند التفعيل يُحفَظ عنوان الوكلاء المنتهين وحالتهم ومدتهم ومسارات الملفات المعدَّلة على هذا الكمبيوتر فقط لمدة {n} يومًا؛ ولا تُحفَظ الأوامر ولا الردود. إيقاف الخيار يحذف السجلات.", es: "Mientras esté desactivado no se guarda nada. Al activarlo, el título, estado, duración y rutas de archivos modificados de los agentes terminados se guardan solo en este equipo durante {n} días; no se guardan instrucciones ni respuestas. Al desactivarlo se borran los registros.", fr: "Tant que c'est désactivé, rien n'est enregistré. Une fois activé, le titre, l'état, la durée et les chemins des fichiers modifiés des agents terminés sont conservés uniquement sur cet ordinateur pendant {n} jours ; les requêtes et réponses ne sont pas stockées. La désactivation supprime les enregistrements.", az: "Söndürülü olduqda heç nə saxlanmır. Açılanda bitmiş agentlərin başlığı, statusu, müddəti və dəyişdirdiyi fayl yolları yalnız bu kompüterdə {n} gün saxlanır; sorğu və cavab mətni saxlanmır. Söndürəndə qeydlər silinir.",
  },
  'abHistoryClear': {
    tr: "Geçmişi sil", en: "Delete history", de: "Verlauf löschen", ru: "Удалить историю", ar: "حذف السجل", es: "Borrar historial", fr: "Supprimer l'historique", az: "Tarixçəni sil",
  },
  'abHistoryEmpty': {
    tr: "Kayıtlı çalıştırma yok.", en: "No saved runs.", de: "Keine gespeicherten Läufe.", ru: "Нет сохранённых запусков.", ar: "لا توجد عمليات محفوظة.", es: "No hay ejecuciones guardadas.", fr: "Aucune exécution enregistrée.", az: "Saxlanmış icra yoxdur.",
  },
  'abHistorySearch': {
    tr: "Geçmişte ara", en: "Search history", de: "Im Verlauf suchen", ru: "Поиск в истории", ar: "البحث في السجل", es: "Buscar en el historial", fr: "Rechercher dans l'historique", az: "Tarixçədə axtar",
  },
  'abHistoryNoMatch': {
    tr: "Eşleşen kayıt yok.", en: "No matching runs.", de: "Keine passenden Läufe.", ru: "Совпадений нет.", ar: "لا توجد سجلات مطابقة.", es: "Sin coincidencias.", fr: "Aucun résultat.", az: "Uyğun qeyd yoxdur.",
  },
  'abTimeline': {
    tr: "Zaman çizelgesi (son çalıştırmalar)", en: "Timeline (recent runs)", de: "Zeitleiste (letzte Läufe)", ru: "Временная шкала (последние запуски)", ar: "الجدول الزمني (آخر التشغيلات)", es: "Cronología (ejecuciones recientes)", fr: "Chronologie (exécutions récentes)", az: "Zaman xətti (son işə salmalar)"
  },
} satisfies Record<string, Dict>;

export type AbTextKey = keyof typeof AB_TEXT;

registerTexts(AB_TEXT);
