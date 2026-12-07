// Ajan penceresi metinleri (8 dil). Pencere ile birlikte gecikmeli yüklenir.
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const AGENT_WIN_TEXT = {
  agentWinTitle: {
    tr: "Ajan penceresi", en: "Agent window", de: "Agentenfenster", ru: "Окно агента", ar: "نافذة الوكيل", es: "Ventana del agente", fr: "Fenêtre de l’agent", az: "Agent pəncərəsi",
  },
  agentWinOpen: {
    tr: "Ajan penceresini aç", en: "Open agent window", de: "Agentenfenster öffnen", ru: "Открыть окно агента", ar: "فتح نافذة الوكيل", es: "Abrir ventana del agente", fr: "Ouvrir la fenêtre de l’agent", az: "Agent pəncərəsini aç",
  },
  agentWinOpenIn: {
    tr: "Ajanlarda aç", en: "Open in Agents", de: "In Agenten öffnen", ru: "Открыть в агентах", ar: "فتح في الوكلاء", es: "Abrir en Agentes", fr: "Ouvrir dans Agents", az: "Agentlərdə aç",
  },
  agentWinDock: {
    tr: "Yan panele al", en: "Dock to side panel", de: "In Seitenleiste andocken", ru: "Закрепить в боковой панели", ar: "تثبيت في اللوحة الجانبية", es: "Acoplar al panel lateral", fr: "Ancrer au panneau latéral", az: "Yan panelə yerləşdir",
  },
  agentWinMaximize: {
    tr: "Büyüt", en: "Maximize", de: "Maximieren", ru: "Развернуть", ar: "تكبير", es: "Maximizar", fr: "Agrandir", az: "Böyüt",
  },
  agentWinRestore: {
    tr: "Küçült", en: "Restore", de: "Wiederherstellen", ru: "Восстановить", ar: "استعادة", es: "Restaurar", fr: "Restaurer", az: "Kiçilt",
  },
  agentWinRail: {
    tr: "Ayrıntıları göster/gizle", en: "Show/hide details", de: "Details ein-/ausblenden", ru: "Показать/скрыть сведения", ar: "إظهار/إخفاء التفاصيل", es: "Mostrar/ocultar detalles", fr: "Afficher/masquer les détails", az: "Təfərrüatları göstər/gizlət",
  },
  agentWinAgent: {
    tr: "Ajan", en: "Agent", de: "Agent", ru: "Агент", ar: "الوكيل", es: "Agente", fr: "Agent", az: "Agent",
  },
  agentWinModel: {
    tr: "Model", en: "Model", de: "Modell", ru: "Модель", ar: "النموذج", es: "Modelo", fr: "Modèle", az: "Model",
  },
  agentWinAutonomy: {
    tr: "Otonomi", en: "Autonomy", de: "Autonomie", ru: "Автономность", ar: "الاستقلالية", es: "Autonomía", fr: "Autonomie", az: "Avtonomluq",
  },
  agentWinAutoAsk: {
    tr: "Her işlemde sor", en: "Ask every time", de: "Jedes Mal fragen", ru: "Спрашивать каждый раз", ar: "اسأل في كل مرة", es: "Preguntar siempre", fr: "Toujours demander", az: "Hər dəfə soruş",
  },
  agentWinAutoEdits: {
    tr: "Düzenlemeler onaysız", en: "Edits without approval", de: "Änderungen ohne Freigabe", ru: "Правки без подтверждения", ar: "التعديلات دون موافقة", es: "Ediciones sin aprobación", fr: "Modifications sans validation", az: "Düzəlişlər təsdiqsiz",
  },
  agentWinAutoAuto: {
    tr: "Güvenli komutlar da onaysız", en: "Safe commands too", de: "Auch sichere Befehle", ru: "И безопасные команды", ar: "والأوامر الآمنة أيضًا", es: "También comandos seguros", fr: "Commandes sûres aussi", az: "Təhlükəsiz əmrlər də",
  },
  agentWinLocal: {
    tr: "Yerel çalışır: kod cihazdan çıkmaz", en: "Runs locally: code never leaves the device", de: "Läuft lokal: Code verlässt das Gerät nie", ru: "Работает локально: код не покидает устройство", ar: "يعمل محليًا: لا يغادر الكود جهازك", es: "Funciona en local: el código no sale del equipo", fr: "Fonctionne en local : le code ne quitte pas l’appareil", az: "Lokal işləyir: kod cihazdan çıxmır",
  },
  agentWinMcp: {
    tr: "MCP sunucuları", en: "MCP servers", de: "MCP-Server", ru: "MCP-серверы", ar: "خوادم MCP", es: "Servidores MCP", fr: "Serveurs MCP", az: "MCP serverləri",
  },
  agentWinMcpNone: {
    tr: "Henüz MCP sunucusu yok", en: "No MCP servers yet", de: "Noch keine MCP-Server", ru: "MCP-серверов пока нет", ar: "لا توجد خوادم MCP بعد", es: "Aún no hay servidores MCP", fr: "Aucun serveur MCP pour l’instant", az: "Hələ MCP serveri yoxdur",
  },
  agentWinMcpManage: {
    tr: "MCP sunucularını yönet", en: "Manage MCP servers", de: "MCP-Server verwalten", ru: "Управление MCP-серверами", ar: "إدارة خوادم MCP", es: "Gestionar servidores MCP", fr: "Gérer les serveurs MCP", az: "MCP serverlərini idarə et",
  },
  agentWinTools: {
    tr: "{n} araç", en: "{n} tools", de: "{n} Tools", ru: "Инструментов: {n}", ar: "{n} أداة", es: "{n} herramientas", fr: "{n} outils", az: "{n} alət",
  },
  agentWinStart: {
    tr: "Başlat", en: "Start", de: "Starten", ru: "Запустить", ar: "تشغيل", es: "Iniciar", fr: "Démarrer", az: "Başlat",
  },
  agentWinRestart: {
    tr: "Yeniden başlat", en: "Restart", de: "Neu starten", ru: "Перезапустить", ar: "إعادة التشغيل", es: "Reiniciar", fr: "Redémarrer", az: "Yenidən başlat",
  },
  agentWinNeedFolder: {
    tr: "Ajan için önce bir klasör aç", en: "Open a folder first to use the agent", de: "Öffne zuerst einen Ordner für den Agenten", ru: "Сначала откройте папку для агента", ar: "افتح مجلدًا أولًا لاستخدام الوكيل", es: "Abre una carpeta primero para usar el agente", fr: "Ouvre d’abord un dossier pour utiliser l’agent", az: "Agentdən istifadə üçün əvvəlcə qovluq aç",
  },
  agentWinNew: {
    tr: "Yeni oturum", en: "New session", de: "Neue Sitzung", ru: "Новый сеанс", ar: "جلسة جديدة", es: "Nueva sesión", fr: "Nouvelle session", az: "Yeni sessiya",
  },
  agentWinChats: {
    tr: "Sohbetler", en: "Chats", de: "Chats", ru: "Чаты", ar: "المحادثات", es: "Chats", fr: "Discussions", az: "Söhbətlər",
  },
  agentWinChatsNone: {
    tr: "Henüz sohbet yok", en: "No chats yet", de: "Noch keine Chats", ru: "Чатов пока нет", ar: "لا توجد محادثات بعد", es: "Aún no hay chats", fr: "Aucune discussion", az: "Hələ söhbət yoxdur",
  },
  agentWinUntitled: {
    tr: "Adsız sohbet", en: "Untitled chat", de: "Unbenannter Chat", ru: "Чат без названия", ar: "محادثة بلا عنوان", es: "Chat sin título", fr: "Discussion sans titre", az: "Adsız söhbət",
  },
  agentWinTips: {
    tr: "Başlarken", en: "Get started", de: "Erste Schritte", ru: "Начало работы", ar: "البدء", es: "Primeros pasos", fr: "Premiers pas", az: "Başlayın",
  },
  agentWinTipsHide: {
    tr: "Bir daha gösterme", en: "Don't show again", de: "Nicht mehr anzeigen", ru: "Больше не показывать", ar: "عدم الإظهار مجددًا", es: "No volver a mostrar", fr: "Ne plus afficher", az: "Bir daha göstərmə",
  },
  agentWinStep1: {
    tr: "Oturum başlat", en: "Start a session", de: "Sitzung starten", ru: "Начать сеанс", ar: "ابدأ جلسة", es: "Inicia una sesión", fr: "Démarrer une session", az: "Sessiya başlat",
  },
  agentWinStep1Hint: {
    tr: "Sohbet gibi, ama ajan sen başka işle uğraşırken kendi başına çalışır.", en: "Like chat, but the agent works on its own while you do something else.", de: "Wie ein Chat, aber der Agent arbeitet selbstständig, während du etwas anderes tust.", ru: "Как чат, но агент работает сам, пока ты занят другим.", ar: "مثل الدردشة، لكن الوكيل يعمل بمفرده بينما تنشغل بشيء آخر.", es: "Como el chat, pero el agente trabaja solo mientras haces otra cosa.", fr: "Comme le chat, mais l’agent travaille seul pendant que tu fais autre chose.", az: "Söhbət kimi, amma sən başqa işlə məşğul olarkən agent özü işləyir.",
  },
  agentWinStep2: {
    tr: "MCP sunucusu bağla", en: "Connect an MCP server", de: "MCP-Server verbinden", ru: "Подключить MCP-сервер", ar: "اربط خادم MCP", es: "Conecta un servidor MCP", fr: "Connecter un serveur MCP", az: "MCP serveri qoş",
  },
  agentWinStep2Hint: {
    tr: "Ajana dış araçlar ver; sunucuları soldan yönetebilirsin.", en: "Give the agent external tools; manage servers from the left.", de: "Gib dem Agenten externe Tools; Server verwaltest du links.", ru: "Дай агенту внешние инструменты; серверами управляй слева.", ar: "امنح الوكيل أدوات خارجية؛ أدر الخوادم من اليسار.", es: "Da herramientas externas al agente; gestiona los servidores a la izquierda.", fr: "Donne des outils externes à l’agent ; gère les serveurs à gauche.", az: "Agentə xarici alətlər ver; serverləri soldan idarə et.",
  },
  agentWinStep3: {
    tr: "Değişiklikleri incele", en: "Review changes", de: "Änderungen prüfen", ru: "Просмотреть изменения", ar: "راجع التغييرات", es: "Revisa los cambios", fr: "Vérifier les changements", az: "Dəyişikliklərə bax",
  },
  agentWinStep3Hint: {
    tr: "Ajanın dokunduğu dosyalar sağdaki Değişiklikler sekmesinde listelenir.", en: "Files the agent touched are listed in the Changes tab on the right.", de: "Vom Agenten geänderte Dateien stehen rechts im Tab Änderungen.", ru: "Файлы, которых коснулся агент, видны на вкладке «Изменения» справа.", ar: "الملفات التي لمسها الوكيل تظهر في تبويب التغييرات على اليمين.", es: "Los archivos que toca el agente aparecen en la pestaña Cambios, a la derecha.", fr: "Les fichiers modifiés par l’agent apparaissent dans l’onglet Changements à droite.", az: "Agentin toxunduğu fayllar sağdakı Dəyişikliklər sekmasında görünür.",
  },
  agentWinStep4: {
    tr: "Dosyalara göz at", en: "Browse files", de: "Dateien durchsuchen", ru: "Просмотреть файлы", ar: "تصفح الملفات", es: "Explora los archivos", fr: "Parcourir les fichiers", az: "Fayllara bax",
  },
  agentWinStep4Hint: {
    tr: "Dosyalar sekmesinden projeni gez, dosyayı editörde aç.", en: "Browse your project in the Files tab and open a file in the editor.", de: "Durchsuche dein Projekt im Tab Dateien und öffne eine Datei im Editor.", ru: "Просматривай проект на вкладке «Файлы» и открывай файл в редакторе.", ar: "تصفح مشروعك في تبويب الملفات وافتح ملفًا في المحرر.", es: "Recorre tu proyecto en la pestaña Archivos y abre un archivo en el editor.", fr: "Parcours ton projet dans l’onglet Fichiers et ouvre un fichier dans l’éditeur.", az: "Fayllar sekmasında layihəni gəz, faylı redaktorda aç.",
  },
  agentWinStep5: {
    tr: "Model seç", en: "Pick a model", de: "Modell wählen", ru: "Выбрать модель", ar: "اختر نموذجًا", es: "Elige un modelo", fr: "Choisir un modèle", az: "Model seç",
  },
  agentWinStep5Hint: {
    tr: "Mesaj kutusundaki model menüsünden ajan modelini seç.", en: "Choose the agent model from the model menu in the message box.", de: "Wähle das Agentenmodell im Modellmenü des Eingabefelds.", ru: "Выбери модель агента в меню моделей поля ввода.", ar: "اختر نموذج الوكيل من قائمة النماذج في مربع الرسالة.", es: "Elige el modelo del agente en el menú de modelos del cuadro de mensaje.", fr: "Choisis le modèle de l’agent dans le menu des modèles de la zone de message.", az: "Mesaj qutusundakı model menyusundan agent modelini seç.",
  },
  agentWinCustom: {
    tr: "Özelleştirmeler", en: "Customizations", de: "Anpassungen", ru: "Настройки", ar: "التخصيصات", es: "Personalización", fr: "Personnalisation", az: "Fərdiləşdirmə",
  },
  agentWinOverview: {
    tr: "Genel bakış", en: "Overview", de: "Übersicht", ru: "Обзор", ar: "نظرة عامة", es: "Resumen", fr: "Aperçu", az: "Ümumi baxış",
  },
  agentWinSettings: {
    tr: "Ayarlar", en: "Settings", de: "Einstellungen", ru: "Настройки", ar: "الإعدادات", es: "Ajustes", fr: "Paramètres", az: "Ayarlar",
  },
  agentWinSide: {
    tr: "Değişiklikler ve dosyalar paneli", en: "Changes and files panel", de: "Änderungen- und Dateien-Panel", ru: "Панель изменений и файлов", ar: "لوحة التغييرات والملفات", es: "Panel de cambios y archivos", fr: "Panneau changements et fichiers", az: "Dəyişikliklər və fayllar paneli",
  },
  agentWinChanges: {
    tr: "Değişiklikler", en: "Changes", de: "Änderungen", ru: "Изменения", ar: "التغييرات", es: "Cambios", fr: "Changements", az: "Dəyişikliklər",
  },
  agentWinFiles: {
    tr: "Dosyalar", en: "Files", de: "Dateien", ru: "Файлы", ar: "الملفات", es: "Archivos", fr: "Fichiers", az: "Fayllar",
  },
  agentWinNoChanges: {
    tr: "Değişiklik yok", en: "No changes", de: "Keine Änderungen", ru: "Изменений нет", ar: "لا توجد تغييرات", es: "Sin cambios", fr: "Aucun changement", az: "Dəyişiklik yoxdur",
  },
  agentWinEditorWin: {
    tr: "Editör penceresi", en: "Editor window", de: "Editorfenster", ru: "Окно редактора", ar: "نافذة المحرر", es: "Ventana del editor", fr: "Fenêtre de l’éditeur", az: "Redaktor pəncərəsi",
  },
  agentWinAgentsWin: {
    tr: "Ajan penceresi", en: "Agents window", de: "Agentenfenster", ru: "Окно агентов", ar: "نافذة الوكلاء", es: "Ventana de agentes", fr: "Fenêtre des agents", az: "Agent pəncərəsi",
  },
  agentWinCook: {
    tr: "Hadi üretelim", en: "Let’s cook", de: "Legen wir los", ru: "Давай творить", ar: "هيا نبدع", es: "Manos a la obra", fr: "On se lance", az: "Gəl yaradaq",
  },
} satisfies Record<string, Dict>;

export type AgentWinTextKey = keyof typeof AGENT_WIN_TEXT;

registerTexts(AGENT_WIN_TEXT);
