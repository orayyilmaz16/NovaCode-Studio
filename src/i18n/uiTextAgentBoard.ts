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
    tr: "Kapalıyken hiçbir şey kaydedilmez. Açılınca biten ajanların başlığı, durumu, süresi, değiştirdiği dosya yolları ve adım çizelgesi (yalnız araç adı, süre, sonuç) yalnız bu bilgisayarda {n} gün saklanır; istem, yanıt, araç girdisi ve çıktısı saklanmaz. Kapatınca kayıtlar silinir.", en: "Nothing is saved while this is off. When on, the title, status, duration, changed file paths and step timeline (tool name, duration and result only) of finished agents are kept only on this computer for {n} days; prompts, replies and tool input or output are never saved. Turning it off deletes the records.", de: "Solange es aus ist, wird nichts gespeichert. Eingeschaltet werden Titel, Status, Dauer, geänderte Dateipfade und die Schrittzeitleiste (nur Toolname, Dauer, Ergebnis) beendeter Agenten {n} Tage nur auf diesem Computer aufbewahrt; Prompts, Antworten sowie Tool-Ein- und -Ausgaben werden nie gespeichert. Beim Ausschalten werden die Einträge gelöscht.", ru: "Пока выключено, ничего не сохраняется. После включения название, статус, длительность, изменённые пути файлов и шкала шагов (только имя инструмента, длительность и результат) завершённых агентов хранятся только на этом компьютере {n} дн.; запросы, ответы, ввод и вывод инструментов не сохраняются. При выключении записи удаляются.", ar: "عند الإيقاف لا يُحفظ شيء. عند التشغيل يُحفظ عنوان الوكلاء المنتهين وحالتهم ومدتهم ومسارات الملفات المعدَّلة والجدول الزمني للخطوات (اسم الأداة والمدة والنتيجة فقط) على هذا الحاسوب فقط لمدة {n} يومًا؛ لا تُحفظ الطلبات ولا الردود ولا مدخلات الأدوات أو مخرجاتها. عند الإيقاف تُحذف السجلات.", es: "Mientras está desactivado no se guarda nada. Al activarlo, el título, estado, duración, rutas de archivos modificados y la cronología de pasos (solo nombre de herramienta, duración y resultado) de los agentes terminados se conservan solo en este equipo durante {n} días; nunca se guardan solicitudes, respuestas ni entradas o salidas de herramientas. Al desactivarlo se borran los registros.", fr: "Rien n'est enregistré tant que c'est désactivé. Activé, le titre, l'état, la durée, les chemins de fichiers modifiés et la chronologie des étapes (nom de l'outil, durée et résultat uniquement) des agents terminés sont conservés uniquement sur cet ordinateur pendant {n} jours ; ni requêtes, ni réponses, ni entrées ou sorties d'outils ne sont enregistrées. La désactivation supprime les enregistrements.", az: "Söndürülü olduqda heç nə saxlanılmır. Aktiv edildikdə bitmiş agentlərin başlığı, statusu, müddəti, dəyişdirilən fayl yolları və addım zaman xətti (yalnız alət adı, müddət və nəticə) yalnız bu kompüterdə {n} gün saxlanılır; sorğular, cavablar, alət girişləri və çıxışları heç vaxt saxlanılmır. Söndürdükdə qeydlər silinir.",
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
  'abSteps': {
    tr: "{n} adım (araç çağrısı)", en: "{n} steps (tool calls)", de: "{n} Schritte (Tool-Aufrufe)", ru: "{n} шагов (вызовы инструментов)", ar: "{n} خطوات (استدعاءات الأدوات)", es: "{n} pasos (llamadas a herramientas)", fr: "{n} étapes (appels d'outils)", az: "{n} addım (alət çağırışları)"
  },
  'abStepsNote': {
    tr: "Yalnız araç adı, süre ve sonuç saklanır; girdi, çıktı ve dosya içeriği saklanmaz.", en: "Only tool name, duration and result are stored; no input, output or file content.", de: "Gespeichert werden nur Toolname, Dauer und Ergebnis; keine Eingaben, Ausgaben oder Dateiinhalte.", ru: "Хранятся только имя инструмента, длительность и результат; ввод, вывод и содержимое файлов не хранятся.", ar: "يُخزَّن اسم الأداة والمدة والنتيجة فقط؛ لا مدخلات ولا مخرجات ولا محتوى ملفات.", es: "Solo se guardan el nombre de la herramienta, la duración y el resultado; no entradas, salidas ni contenido de archivos.", fr: "Seuls le nom de l'outil, la durée et le résultat sont conservés ; ni entrée, ni sortie, ni contenu de fichier.", az: "Yalnız alət adı, müddət və nəticə saxlanılır; giriş, çıxış və fayl məzmunu saxlanılmır."
  },
  abViewList: {
    tr: "Liste", en: "List", de: "Liste", ru: "Список", ar: "قائمة", es: "Lista", fr: "Liste", az: "Siyahı",
  },
  abViewBoard: {
    tr: "Pano", en: "Board", de: "Board", ru: "Доска", ar: "لوحة", es: "Tablero", fr: "Tableau", az: "Lövhə",
  },
  abColRunning: {
    tr: "Sürüyor", en: "In progress", de: "In Arbeit", ru: "В работе", ar: "قيد التنفيذ", es: "En curso", fr: "En cours", az: "Davam edir",
  },
  abColReview: {
    tr: "İnceleme (onay bekliyor)", en: "Review (awaiting approval)", de: "Prüfung (wartet auf Freigabe)", ru: "Проверка (ждёт подтверждения)", ar: "مراجعة (بانتظار الموافقة)", es: "Revisión (espera aprobación)", fr: "Revue (attend l’approbation)", az: "Yoxlama (təsdiq gözləyir)",
  },
  abColDone: {
    tr: "Bitti", en: "Done", de: "Fertig", ru: "Готово", ar: "منتهٍ", es: "Hecho", fr: "Terminé", az: "Bitdi",
  },
  abColEmpty: {
    tr: "Boş", en: "Empty", de: "Leer", ru: "Пусто", ar: "فارغ", es: "Vacío", fr: "Vide", az: "Boş",
  },
  abConflictBadge: {
    tr: "çakışma", en: "conflict", de: "Konflikt", ru: "конфликт", ar: "تعارض", es: "conflicto", fr: "conflit", az: "toqquşma",
  },
  abQueued: {
    tr: "Sırada (klasör meşgul)", en: "Queued (folder busy)", de: "In Warteschlange (Ordner belegt)", ru: "В очереди (папка занята)", ar: "في الانتظار (المجلد مشغول)", es: "En cola (carpeta ocupada)", fr: "En file d’attente (dossier occupé)", az: "Növbədə (qovluq məşğuldur)",
  },
} satisfies Record<string, Dict>;

export type AbTextKey = keyof typeof AB_TEXT;

registerTexts(AB_TEXT);
