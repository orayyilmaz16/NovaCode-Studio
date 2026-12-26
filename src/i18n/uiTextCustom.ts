// Özelleştirmeler penceresi metinleri (8 dil). Pencere ile birlikte gecikmeli yüklenir.
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const CUSTOM_TEXT = {
  czOpen: {
    tr: "Özelleştirmeleri aç", en: "Open customizations", de: "Anpassungen öffnen", ru: "Открыть настройки", ar: "فتح التخصيصات", es: "Abrir personalización", fr: "Ouvrir la personnalisation", az: "Fərdiləşdirməni aç",
  },
  czOverviewHint: {
    tr: "Projene ve bu cihaza ait ajan özelleştirmelerinin canlı özeti.", en: "A live summary of the agent customizations for your project and this device.", de: "Eine Live-Übersicht der Agent-Anpassungen für dein Projekt und dieses Gerät.", ru: "Актуальная сводка настроек агента для твоего проекта и этого устройства.", ar: "ملخص مباشر لتخصيصات الوكيل لمشروعك ولهذا الجهاز.", es: "Un resumen en vivo de la personalización del agente para tu proyecto y este dispositivo.", fr: "Un aperçu en direct de la personnalisation de l’agent pour ton projet et cet appareil.", az: "Layihən və bu cihaz üçün agent fərdiləşdirmələrinin canlı xülasəsi.",
  },
  czMore: {
    tr: "Daha fazla", en: "More", de: "Mehr", ru: "Ещё", ar: "المزيد", es: "Más", fr: "Plus", az: "Daha çox",
  },
  czAgents: {
    tr: "Ajanlar", en: "Agents", de: "Agenten", ru: "Агенты", ar: "الوكلاء", es: "Agentes", fr: "Agents", az: "Agentlər",
  },
  czSkills: {
    tr: "Beceriler", en: "Skills", de: "Fähigkeiten", ru: "Навыки", ar: "المهارات", es: "Habilidades", fr: "Compétences", az: "Bacarıqlar",
  },
  czCommands: {
    tr: "Komutlar", en: "Commands", de: "Befehle", ru: "Команды", ar: "الأوامر", es: "Comandos", fr: "Commandes", az: "Əmrlər",
  },
  czInstr: {
    tr: "Yönergeler", en: "Instructions", de: "Anweisungen", ru: "Инструкции", ar: "التعليمات", es: "Instrucciones", fr: "Instructions", az: "Təlimatlar",
  },
  czHooks: {
    tr: "Kancalar", en: "Hooks", de: "Hooks", ru: "Хуки", ar: "الخطافات", es: "Hooks", fr: "Hooks", az: "Hook-lar",
  },
  czTools: {
    tr: "Araçlar", en: "Tools", de: "Werkzeuge", ru: "Инструменты", ar: "الأدوات", es: "Herramientas", fr: "Outils", az: "Alətlər",
  },
  czMcp: {
    tr: "MCP sunucuları", en: "MCP servers", de: "MCP-Server", ru: "MCP-серверы", ar: "خوادم MCP", es: "Servidores MCP", fr: "Serveurs MCP", az: "MCP serverləri",
  },
  czExt: {
    tr: "Editör eklentileri", en: "Editor extensions", de: "Editor-Erweiterungen", ru: "Расширения редактора", ar: "إضافات المحرر", es: "Extensiones del editor", fr: "Extensions de l’éditeur", az: "Redaktor əlavələri",
  },
  czCanvas: {
    tr: "Tuvaller", en: "Canvases", de: "Canvas", ru: "Холсты", ar: "اللوحات", es: "Lienzos", fr: "Canevas", az: "Kətanlar",
  },
  czSearch: {
    tr: "Ara…", en: "Search…", de: "Suchen…", ru: "Поиск…", ar: "بحث…", es: "Buscar…", fr: "Rechercher…", az: "Axtar…",
  },
  czRefresh: {
    tr: "Yenile", en: "Refresh", de: "Aktualisieren", ru: "Обновить", ar: "تحديث", es: "Actualizar", fr: "Actualiser", az: "Yenilə",
  },
  czLive: {
    tr: "Canlı", en: "Live", de: "Live", ru: "Онлайн", ar: "مباشر", es: "En vivo", fr: "En direct", az: "Canlı",
  },
  czLiveTip: {
    tr: "Dosyalar değişince ve pencereye dönünce kendiliğinden güncellenir.", en: "Updates by itself when files change and when you return to the window.", de: "Aktualisiert sich selbst, wenn sich Dateien ändern und wenn du zum Fenster zurückkehrst.", ru: "Обновляется сама при изменении файлов и при возврате в окно.", ar: "تتحدث تلقائيًا عند تغيّر الملفات وعند العودة إلى النافذة.", es: "Se actualiza sola al cambiar archivos y al volver a la ventana.", fr: "Se met à jour toute seule quand les fichiers changent et quand tu reviens à la fenêtre.", az: "Fayllar dəyişəndə və pəncərəyə qayıdanda özü yenilənir.",
  },
  czEmpty: {
    tr: "Burada henüz yok. {p} konumuna dosya ekleyince anında görünür.", en: "Nothing here yet. It appears instantly when you add files to {p}.", de: "Noch nichts vorhanden. Es erscheint sofort, wenn du Dateien in {p} anlegst.", ru: "Пока пусто. Появится сразу, как только ты добавишь файлы в {p}.", ar: "لا شيء هنا بعد. يظهر فورًا عند إضافة ملفات إلى {p}.", es: "Aún no hay nada. Aparece al instante cuando añades archivos en {p}.", fr: "Rien pour l’instant. Cela apparaît aussitôt que tu ajoutes des fichiers dans {p}.", az: "Hələ boşdur. {p} qovluğuna fayl əlavə edəndə dərhal görünür.",
  },
  czNeedFolder: {
    tr: "Çalışma klasörü açık değil. Klasör açınca proje özelleştirmeleri burada görünür.", en: "No workspace folder is open. Project customizations appear here once you open one.", de: "Es ist kein Arbeitsordner geöffnet. Projektanpassungen erscheinen hier, sobald du einen öffnest.", ru: "Рабочая папка не открыта. Настройки проекта появятся здесь после её открытия.", ar: "لا يوجد مجلد عمل مفتوح. تظهر تخصيصات المشروع هنا بعد فتح مجلد.", es: "No hay carpeta de trabajo abierta. La personalización del proyecto aparece aquí al abrir una.", fr: "Aucun dossier de travail n’est ouvert. La personnalisation du projet apparaît ici dès que tu en ouvres un.", az: "İş qovluğu açıq deyil. Qovluq açanda layihə fərdiləşdirmələri burada görünür.",
  },
  czNoSel: {
    tr: "Ayrıntı için soldan bir öğe seç.", en: "Pick an item on the left to see details.", de: "Wähle links ein Element, um Details zu sehen.", ru: "Выбери элемент слева, чтобы увидеть сведения.", ar: "اختر عنصرًا من اليسار لعرض التفاصيل.", es: "Elige un elemento a la izquierda para ver los detalles.", fr: "Choisis un élément à gauche pour voir les détails.", az: "Ətraflı görmək üçün soldan bir element seç.",
  },
  czOpenFile: {
    tr: "Editörde aç", en: "Open in editor", de: "Im Editor öffnen", ru: "Открыть в редакторе", ar: "فتح في المحرر", es: "Abrir en el editor", fr: "Ouvrir dans l’éditeur", az: "Redaktorda aç",
  },
  czBuiltin: {
    tr: "Yerleşik araçlar", en: "Built-in tools", de: "Integrierte Werkzeuge", ru: "Встроенные инструменты", ar: "الأدوات المدمجة", es: "Herramientas integradas", fr: "Outils intégrés", az: "Daxili alətlər",
  },
  czApproval: {
    tr: "Onay gerekir", en: "Needs approval", de: "Erfordert Bestätigung", ru: "Требует подтверждения", ar: "يتطلب موافقة", es: "Requiere aprobación", fr: "Nécessite une approbation", az: "Təsdiq tələb edir",
  },
  czReadOnly: {
    tr: "Salt okunur", en: "Read-only", de: "Schreibgeschützt", ru: "Только чтение", ar: "للقراءة فقط", es: "Solo lectura", fr: "Lecture seule", az: "Yalnız oxuma",
  },
  czDestructive: {
    tr: "Yıkıcı", en: "Destructive", de: "Destruktiv", ru: "Разрушающий", ar: "مدمّر", es: "Destructivo", fr: "Destructif", az: "Dağıdıcı",
  },
  czMatcher: {
    tr: "Eşleşen", en: "Matcher", de: "Filter", ru: "Фильтр", ar: "المطابِق", es: "Filtro", fr: "Filtre", az: "Filtr",
  },
  czAnyTool: {
    tr: "Tümü", en: "All", de: "Alle", ru: "Все", ar: "الكل", es: "Todos", fr: "Tous", az: "Hamısı",
  },
  czNodes: {
    tr: "{n} düğüm", en: "{n} nodes", de: "{n} Knoten", ru: "Узлов: {n}", ar: "{n} عقدة", es: "{n} nodos", fr: "{n} nœuds", az: "{n} düyün",
  },
  czEdges: {
    tr: "{n} bağlantı", en: "{n} links", de: "{n} Verbindungen", ru: "Связей: {n}", ar: "{n} روابط", es: "{n} enlaces", fr: "{n} liens", az: "{n} əlaqə",
  },
  czFailed: {
    tr: "Okunamayan konumlar: {f}", en: "Locations that could not be read: {f}", de: "Nicht lesbare Orte: {f}", ru: "Не удалось прочитать: {f}", ar: "مواقع تعذرت قراءتها: {f}", es: "Ubicaciones que no se pudieron leer: {f}", fr: "Emplacements illisibles : {f}", az: "Oxunmayan yerlər: {f}",
  },
  czExtNone: {
    tr: "Kurulu editör eklentisi yok.", en: "No editor extensions installed.", de: "Keine Editor-Erweiterungen installiert.", ru: "Расширения редактора не установлены.", ar: "لا توجد إضافات محرر مثبتة.", es: "No hay extensiones del editor instaladas.", fr: "Aucune extension d’éditeur installée.", az: "Quraşdırılmış redaktor əlavəsi yoxdur.",
  },
  czThemes: {
    tr: "{n} tema", en: "{n} themes", de: "{n} Designs", ru: "Тем: {n}", ar: "{n} سمات", es: "{n} temas", fr: "{n} thèmes", az: "{n} tema",
  },
  czEnabled: {
    tr: "Etkin", en: "Enabled", de: "Aktiv", ru: "Включено", ar: "مفعّل", es: "Activado", fr: "Activé", az: "Aktiv",
  },
  czAutoNone: {
    tr: "Henüz otomasyon yok. Otomasyonlar ekranından ekleyebilirsin.", en: "No automations yet. You can add one from the Automations screen.", de: "Noch keine Automatisierungen. Du kannst sie im Bereich Automatisierungen hinzufügen.", ru: "Автоматизаций пока нет. Добавь их на экране «Автоматизации».", ar: "لا توجد أتمتة بعد. يمكنك إضافتها من شاشة الأتمتة.", es: "Aún no hay automatizaciones. Puedes añadirlas desde la pantalla Automatizaciones.", fr: "Aucune automatisation pour l’instant. Tu peux en ajouter depuis l’écran Automatisations.", az: "Hələ avtomatlaşdırma yoxdur. Avtomatlaşdırmalar ekranından əlavə edə bilərsən.",
  },
  czManageHere: {
    tr: "Yönet", en: "Manage", de: "Verwalten", ru: "Управлять", ar: "إدارة", es: "Gestionar", fr: "Gérer", az: "İdarə et",
  },
  czTlListDir: {
    tr: "Klasör içeriğini listeler", en: "Lists folder contents", de: "Listet Ordnerinhalte auf", ru: "Показывает содержимое папки", ar: "يعرض محتويات المجلد", es: "Lista el contenido de una carpeta", fr: "Liste le contenu d’un dossier", az: "Qovluğun məzmununu siyahılayır",
  },
  czTlReadFile: {
    tr: "Dosya içeriğini okur", en: "Reads file contents", de: "Liest Dateiinhalte", ru: "Читает содержимое файла", ar: "يقرأ محتوى الملف", es: "Lee el contenido de un archivo", fr: "Lit le contenu d’un fichier", az: "Faylın məzmununu oxuyur",
  },
  czTlSearch: {
    tr: "Projede metin arar", en: "Searches text in the project", de: "Durchsucht das Projekt nach Text", ru: "Ищет текст в проекте", ar: "يبحث عن نص في المشروع", es: "Busca texto en el proyecto", fr: "Recherche du texte dans le projet", az: "Layihədə mətn axtarır",
  },
  czTlWrite: {
    tr: "Dosyayı yazar veya oluşturur", en: "Writes or creates a file", de: "Schreibt oder erstellt eine Datei", ru: "Записывает или создаёт файл", ar: "يكتب ملفًا أو ينشئه", es: "Escribe o crea un archivo", fr: "Écrit ou crée un fichier", az: "Faylı yazır və ya yaradır",
  },
  czTlEdit: {
    tr: "Satır aralıklarını değiştirir", en: "Replaces line ranges", de: "Ersetzt Zeilenbereiche", ru: "Заменяет диапазоны строк", ar: "يستبدل نطاقات الأسطر", es: "Reemplaza rangos de líneas", fr: "Remplace des plages de lignes", az: "Sətir aralıqlarını dəyişir",
  },
  czTlReplace: {
    tr: "Dosyada tek bir metni değiştirir", en: "Replaces a single text in a file", de: "Ersetzt einen einzelnen Text in einer Datei", ru: "Заменяет один фрагмент текста в файле", ar: "يستبدل نصًا واحدًا في الملف", es: "Reemplaza un único texto en un archivo", fr: "Remplace un texte unique dans un fichier", az: "Faylda tək bir mətni dəyişir",
  },
  czTlRun: {
    tr: "Kabuk komutu çalıştırır", en: "Runs a shell command", de: "Führt einen Shell-Befehl aus", ru: "Выполняет команду оболочки", ar: "ينفذ أمر طرفية", es: "Ejecuta un comando de shell", fr: "Exécute une commande shell", az: "Terminal əmri icra edir",
  },
  czTlDebug: {
    tr: "Salt okunur hata ayıklama: kesme noktasında yığın ve değişkenleri okur", en: "Read-only debugging: reads the stack and variables at a breakpoint", de: "Schreibgeschütztes Debugging: liest Stack und Variablen an einem Haltepunkt", ru: "Отладка только для чтения: читает стек и переменные на точке останова", ar: "تصحيح للقراءة فقط: يقرأ المكدس والمتغيرات عند نقطة توقف", es: "Depuración de solo lectura: lee la pila y las variables en un punto de interrupción", fr: "Débogage en lecture seule : lit la pile et les variables à un point d’arrêt", az: "Yalnız oxunan sazlama: dayanma nöqtəsində stek və dəyişənləri oxuyur",
  },
} satisfies Record<string, Dict>;

export type CustomTextKey = keyof typeof CUSTOM_TEXT;

registerTexts(CUSTOM_TEXT);
