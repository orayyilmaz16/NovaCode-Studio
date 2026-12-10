// Ajan penceresi metinleri (8 dil). Pencere ile birlikte gecikmeli yüklenir.
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const AGENT_WIN_TEXT = {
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
    tr: "Ajan Penceresi", en: "Agent Window", de: "Agent-Fenster", ru: "Окно агента", ar: "نافذة الوكيل", es: "Ventana del agente", fr: "Fenêtre d'agent", az: "Agent Pəncərəsi",
  },
  agentWinCookName: {
    tr: "Hadi üretelim, {n}", en: "Let’s cook, {n}", de: "Legen wir los, {n}", ru: "Давай творить, {n}", ar: "هيا نبدع، {n}", es: "Manos a la obra, {n}", fr: "On se lance, {n}", az: "Gəl yaradaq, {n}",
  },
  agentWinProfileEmail: {
    tr: "E-posta (herkese açık)", en: "Email (public)", de: "E-Mail (öffentlich)", ru: "Эл. почта (публичная)", ar: "البريد الإلكتروني (عام)", es: "Correo (público)", fr: "E-mail (public)", az: "E-poçt (açıq)",
  },
  agentWinProfileUser: {
    tr: "Kullanıcı adı", en: "Username", de: "Benutzername", ru: "Имя пользователя", ar: "اسم المستخدم", es: "Usuario", fr: "Nom d’utilisateur", az: "İstifadəçi adı",
  },
  agentWinProfileName: {
    tr: "Ad", en: "Name", de: "Name", ru: "Имя", ar: "الاسم", es: "Nombre", fr: "Nom", az: "Ad",
  },
  agentWinProfileCompany: {
    tr: "Şirket", en: "Company", de: "Firma", ru: "Компания", ar: "الشركة", es: "Empresa", fr: "Société", az: "Şirkət",
  },
  agentWinProfileLocation: {
    tr: "Konum", en: "Location", de: "Standort", ru: "Местоположение", ar: "الموقع الجغرافي", es: "Ubicación", fr: "Lieu", az: "Məkan",
  },
  agentWinProfileBlog: {
    tr: "Web sitesi", en: "Website", de: "Webseite", ru: "Сайт", ar: "الموقع", es: "Sitio web", fr: "Site web", az: "Veb sayt",
  },
  agentWinProfileHidden: {
    tr: "Gizli", en: "Hidden", de: "Verborgen", ru: "Скрыто", ar: "مخفي", es: "Oculto", fr: "Masqué", az: "Gizli",
  },
  agentWinCook: {
    tr: "Hadi üretelim", en: "Let’s cook", de: "Legen wir los", ru: "Давай творить", ar: "هيا نبدع", es: "Manos a la obra", fr: "On se lance", az: "Gəl yaradaq",
  },
  agentWinMode: {
    tr: "Kip", en: "Mode", de: "Modus", ru: "Режим", ar: "الوضع", es: "Modo", fr: "Mode", az: "Rejim",
  },
  agentWinPlugins: {
    tr: "Eklentiler", en: "Plugins", de: "Plugins", ru: "Плагины", ar: "الإضافات", es: "Plugins", fr: "Plugins", az: "Plaginlər",
  },
  plgTitle: {
    tr: "Ajan eklentileri", en: "Agent plugins", de: "Agenten-Plugins", ru: "Плагины агента", ar: "إضافات الوكيل", es: "Plugins del agente", fr: "Plugins de l’agent", az: "Agent plaginləri",
  },
  plgSub: {
    tr: "Sohbete ve ajana uzmanlık katan küçük yerel paketler. Yalnız açık olanlar modele gider.", en: "Small local packs that give chat and the agent a specialty. Only enabled ones reach the model.", de: "Kleine lokale Pakete, die Chat und Agent eine Spezialität geben. Nur aktive gehen ans Modell.", ru: "Небольшие локальные пакеты, дающие чату и агенту специализацию. Модель получает только включённые.", ar: "حزم محلية صغيرة تمنح المحادثة والوكيل تخصصًا. تصل إلى النموذج المفعّلة فقط.", es: "Pequeños paquetes locales que dan una especialidad al chat y al agente. Solo los activos llegan al modelo.", fr: "De petits paquets locaux qui donnent une spécialité au chat et à l’agent. Seuls les actifs vont au modèle.", az: "Söhbətə və agentə ixtisas verən kiçik lokal paketlər. Modelə yalnız aktiv olanlar gedir.",
  },
  plgSearch: {
    tr: "Eklenti ara", en: "Search plugins", de: "Plugins suchen", ru: "Поиск плагинов", ar: "ابحث في الإضافات", es: "Buscar plugins", fr: "Rechercher un plugin", az: "Plagin axtar",
  },
  plgAll: {
    tr: "Tümü", en: "All", de: "Alle", ru: "Все", ar: "الكل", es: "Todos", fr: "Tous", az: "Hamısı",
  },
  plgOn: {
    tr: "Açık", en: "Enabled", de: "Aktiv", ru: "Включены", ar: "مفعّلة", es: "Activos", fr: "Activés", az: "Aktiv",
  },
  plgBuiltin: {
    tr: "Yerleşik", en: "Built-in", de: "Integriert", ru: "Встроенные", ar: "مدمجة", es: "Integrados", fr: "Intégrés", az: "Daxili",
  },
  plgCustom: {
    tr: "Özel", en: "Custom", de: "Eigene", ru: "Свои", ar: "مخصصة", es: "Propios", fr: "Personnalisés", az: "Fərdi",
  },
  plgNew: {
    tr: "Yeni eklenti", en: "New plugin", de: "Neues Plugin", ru: "Новый плагин", ar: "إضافة جديدة", es: "Nuevo plugin", fr: "Nouveau plugin", az: "Yeni plagin",
  },
  plgEdit: {
    tr: "Düzenle", en: "Edit", de: "Bearbeiten", ru: "Изменить", ar: "تعديل", es: "Editar", fr: "Modifier", az: "Redaktə et",
  },
  plgDisableAll: {
    tr: "Hepsini kapat", en: "Disable all", de: "Alle deaktivieren", ru: "Выключить все", ar: "تعطيل الكل", es: "Desactivar todos", fr: "Tout désactiver", az: "Hamısını söndür",
  },
  plgBudget: {
    tr: "Yönerge bütçesi", en: "Instruction budget", de: "Anweisungsbudget", ru: "Бюджет инструкций", ar: "ميزانية التعليمات", es: "Presupuesto de instrucciones", fr: "Budget d’instructions", az: "Təlimat büdcəsi",
  },
  plgBudgetHint: {
    tr: "Etkin eklentilerin modele giden toplam yönerge uzunluğu (karakter)", en: "Total instruction length of enabled plugins sent to the model (characters)", de: "Gesamtlänge der an das Modell gesendeten Anweisungen aktiver Plugins (Zeichen)", ru: "Общая длина инструкций включённых плагинов, отправляемых модели (символы)", ar: "الطول الإجمالي لتعليمات الإضافات المفعّلة المرسلة إلى النموذج (أحرف)", es: "Longitud total de las instrucciones de los plugins activos enviadas al modelo (caracteres)", fr: "Longueur totale des instructions des plugins actifs envoyées au modèle (caractères)", az: "Modelə göndərilən aktiv plaginlərin ümumi təlimat uzunluğu (simvol)",
  },
  plgBudgetFull: {
    tr: "Bütçe doldu: son eklentilerin yönergesi kısaltıldı ya da atlandı. Bazılarını kapat.", en: "Budget is full: instructions of the last plugins were shortened or skipped. Turn some off.", de: "Budget voll: Anweisungen der letzten Plugins wurden gekürzt oder übersprungen. Deaktiviere einige.", ru: "Бюджет исчерпан: инструкции последних плагинов сокращены или пропущены. Отключи часть.", ar: "اكتملت الميزانية: قُصّرت تعليمات الإضافات الأخيرة أو تُجوهلت. عطّل بعضها.", es: "Presupuesto lleno: se acortaron u omitieron las instrucciones de los últimos plugins. Desactiva algunos.", fr: "Budget plein : les instructions des derniers plugins ont été raccourcies ou ignorées. Désactive-en quelques-uns.", az: "Büdcə dolub: son plaginlərin təlimatı qısaldıldı və ya atlandı. Bəzilərini söndür.",
  },
  plgEmpty: {
    tr: "Eşleşen eklenti yok", en: "No matching plugins", de: "Keine passenden Plugins", ru: "Подходящих плагинов нет", ar: "لا توجد إضافات مطابقة", es: "No hay plugins que coincidan", fr: "Aucun plugin correspondant", az: "Uyğun plagin yoxdur",
  },
  plgLimit: {
    tr: "En fazla 12 özel eklenti eklenebilir", en: "You can add up to 12 custom plugins", de: "Maximal 12 eigene Plugins möglich", ru: "Можно добавить не более 12 своих плагинов", ar: "يمكن إضافة 12 إضافة مخصصة كحد أقصى", es: "Puedes añadir hasta 12 plugins propios", fr: "Jusqu’à 12 plugins personnalisés", az: "Ən çox 12 fərdi plagin əlavə etmək olar",
  },
  plgEnabled: {
    tr: "Etkin", en: "Enabled", de: "Aktiv", ru: "Включён", ar: "مفعّلة", es: "Activo", fr: "Activé", az: "Aktiv",
  },
  plgScope: {
    tr: "Nerede çalışsın", en: "Where it applies", de: "Wo es gilt", ru: "Где применять", ar: "أين تعمل", es: "Dónde se aplica", fr: "Où l’appliquer", az: "Harada işləsin",
  },
  plgScopeBoth: {
    tr: "İkisi", en: "Both", de: "Beides", ru: "Оба", ar: "كلاهما", es: "Ambos", fr: "Les deux", az: "İkisi də",
  },
  plgScopeChat: {
    tr: "Sohbet", en: "Chat", de: "Chat", ru: "Чат", ar: "محادثة", es: "Chat", fr: "Chat", az: "Söhbət",
  },
  plgScopeAgent: {
    tr: "Ajan", en: "Agent", de: "Agent", ru: "Агент", ar: "وكيل", es: "Agente", fr: "Agent", az: "Agent",
  },
  plgDepth: {
    tr: "Ayrıntı düzeyi", en: "Level of detail", de: "Detailgrad", ru: "Уровень детализации", ar: "مستوى التفصيل", es: "Nivel de detalle", fr: "Niveau de détail", az: "Ətraflılıq",
  },
  plgDepthBrief: {
    tr: "Kısa", en: "Brief", de: "Kurz", ru: "Кратко", ar: "موجز", es: "Breve", fr: "Bref", az: "Qısa",
  },
  plgDepthNormal: {
    tr: "Normal", en: "Normal", de: "Normal", ru: "Обычно", ar: "عادي", es: "Normal", fr: "Normal", az: "Normal",
  },
  plgDepthThorough: {
    tr: "Ayrıntılı", en: "Thorough", de: "Gründlich", ru: "Подробно", ar: "مفصّل", es: "Detallado", fr: "Détaillé", az: "Ətraflı",
  },
  plgLang: {
    tr: "Arayüz dilinde yanıtla", en: "Answer in the interface language", de: "In der Oberflächensprache antworten", ru: "Отвечать на языке интерфейса", ar: "الرد بلغة الواجهة", es: "Responder en el idioma de la interfaz", fr: "Répondre dans la langue de l’interface", az: "İnterfeys dilində cavab ver",
  },
  plgLangHint: {
    tr: "Kapalıysa bu eklentinin kısmı İngilizce yazılır (commit, kod yorumu için iyi).", en: "When off, this plugin’s part is written in English (good for commits and code comments).", de: "Wenn aus, schreibt dieses Plugin auf Englisch (gut für Commits und Code-Kommentare).", ru: "Если выключено, часть этого плагина пишется по-английски (удобно для коммитов и комментариев).", ar: "عند الإيقاف تُكتب حصة هذه الإضافة بالإنجليزية (مناسب للـ commit وتعليقات الكود).", es: "Si se desactiva, la parte de este plugin se escribe en inglés (útil para commits y comentarios).", fr: "Désactivé, la partie de ce plugin est rédigée en anglais (utile pour les commits et commentaires).", az: "Söndürülərsə, bu plaginin hissəsi ingiliscə yazılır (commit və kod şərhləri üçün yaxşıdır).",
  },
  plgPattern: {
    tr: "Yalnız bu dosyalarda", en: "Only for these files", de: "Nur für diese Dateien", ru: "Только для этих файлов", ar: "لهذه الملفات فقط", es: "Solo para estos archivos", fr: "Seulement pour ces fichiers", az: "Yalnız bu fayllarda",
  },
  plgPatternHint: {
    tr: "Boş = her dosyada. Virgülle ayır, * joker kullan.", en: "Empty = every file. Separate with commas, * is a wildcard.", de: "Leer = jede Datei. Mit Komma trennen, * ist ein Platzhalter.", ru: "Пусто = любые файлы. Через запятую, * — подстановка.", ar: "فارغ = كل الملفات. افصل بفواصل، * رمز بديل.", es: "Vacío = todos los archivos. Separa con comas, * es comodín.", fr: "Vide = tous les fichiers. Sépare par des virgules, * est un joker.", az: "Boş = hər fayl. Vergüllə ayır, * jokerdir.",
  },
  plgPatternPh: {
    tr: "*.ts, *.tsx", en: "*.ts, *.tsx", de: "*.ts, *.tsx", ru: "*.ts, *.tsx", ar: "*.ts, *.tsx", es: "*.ts, *.tsx", fr: "*.ts, *.tsx", az: "*.ts, *.tsx",
  },
  plgInstruction: {
    tr: "Yönerge", en: "Instruction", de: "Anweisung", ru: "Инструкция", ar: "التعليمات", es: "Instrucción", fr: "Instruction", az: "Təlimat",
  },
  plgInstructionHint: {
    tr: "Bu metin, seçtiğin yerel modele (Ollama) gider; cihazdan çıkmaz.", en: "This text goes to the local model you chose (Ollama); it never leaves the device.", de: "Dieser Text geht an das gewählte lokale Modell (Ollama); er verlässt das Gerät nicht.", ru: "Этот текст уходит в выбранную локальную модель (Ollama) и не покидает устройство.", ar: "يُرسل هذا النص إلى النموذج المحلي الذي اخترته (Ollama) ولا يغادر الجهاز.", es: "Este texto va al modelo local que elegiste (Ollama); no sale del dispositivo.", fr: "Ce texte va au modèle local choisi (Ollama) ; il ne quitte pas l’appareil.", az: "Bu mətn seçdiyin lokal modelə (Ollama) gedir; cihazdan çıxmır.",
  },
  plgName: {
    tr: "Ad", en: "Name", de: "Name", ru: "Название", ar: "الاسم", es: "Nombre", fr: "Nom", az: "Ad",
  },
  plgDesc: {
    tr: "Kısa açıklama", en: "Short description", de: "Kurzbeschreibung", ru: "Краткое описание", ar: "وصف مختصر", es: "Descripción corta", fr: "Description courte", az: "Qısa təsvir",
  },
  plgSave: {
    tr: "Kaydet", en: "Save", de: "Speichern", ru: "Сохранить", ar: "حفظ", es: "Guardar", fr: "Enregistrer", az: "Yadda saxla",
  },
  plgCreate: {
    tr: "Eklenti oluştur", en: "Create plugin", de: "Plugin erstellen", ru: "Создать плагин", ar: "إنشاء إضافة", es: "Crear plugin", fr: "Créer le plugin", az: "Plagin yarat",
  },
  plgDelete: {
    tr: "Sil", en: "Delete", de: "Löschen", ru: "Удалить", ar: "حذف", es: "Eliminar", fr: "Supprimer", az: "Sil",
  },
  plgDeleteSure: {
    tr: "Emin misin? Tekrar tıkla", en: "Sure? Click again", de: "Sicher? Nochmal klicken", ru: "Уверен? Нажми ещё раз", ar: "متأكد؟ انقر مرة أخرى", es: "¿Seguro? Haz clic otra vez", fr: "Sûr ? Clique encore", az: "Əminsən? Yenidən klikləyin",
  },
  plgReset: {
    tr: "Varsayılana dön", en: "Reset to default", de: "Zurücksetzen", ru: "Сбросить", ar: "إعادة الضبط", es: "Restablecer", fr: "Réinitialiser", az: "Susmaya qaytar",
  },
  plgIcon: {
    tr: "Simge", en: "Icon", de: "Symbol", ru: "Значок", ar: "الأيقونة", es: "Icono", fr: "Icône", az: "Ikon",
  },
  plgPreview: {
    tr: "Modele giden yönerge", en: "Instruction sent to the model", de: "An das Modell gesendete Anweisung", ru: "Инструкция, отправляемая модели", ar: "التعليمات المرسلة إلى النموذج", es: "Instrucción enviada al modelo", fr: "Instruction envoyée au modèle", az: "Modelə göndərilən təlimat",
  },
  plgReviewer: {
    tr: "Kod gözden geçirici", en: "Code reviewer", de: "Code-Reviewer", ru: "Ревьюер кода", ar: "مراجع الكود", es: "Revisor de código", fr: "Relecteur de code", az: "Kod yoxlayıcı",
  },
  plgReviewerD: {
    tr: "Değişikliklerde önce gerçek sorunları (hata, uç durum, okunabilirlik) önem sırasıyla listeler.", en: "Lists real problems in changes first (bugs, edge cases, readability), most severe first.", de: "Listet in Änderungen zuerst echte Probleme (Fehler, Randfälle, Lesbarkeit) nach Schwere.", ru: "Сначала перечисляет реальные проблемы в изменениях (ошибки, крайние случаи, читаемость) по важности.", ar: "يسرد أولًا المشكلات الحقيقية في التغييرات (أخطاء، حالات حدّية، قابلية القراءة) حسب الخطورة.", es: "Lista primero los problemas reales de los cambios (errores, casos límite, legibilidad) por gravedad.", fr: "Liste d’abord les vrais problèmes des changements (bugs, cas limites, lisibilité) par gravité.", az: "Dəyişikliklərdə əvvəlcə real problemləri (xəta, kənar hal, oxunaqlılıq) əhəmiyyət sırası ilə sadalayır.",
  },
  plgTests: {
    tr: "Test yazarı", en: "Test writer", de: "Testautor", ru: "Автор тестов", ar: "كاتب الاختبارات", es: "Autor de pruebas", fr: "Rédacteur de tests", az: "Test yazarı",
  },
  plgTestsD: {
    tr: "Mantık yazılırken ya da değişirken projenin test altyapısıyla odaklı testler önerir.", en: "Proposes focused tests with the project’s own framework whenever logic is written or changed.", de: "Schlägt gezielte Tests mit dem Test-Framework des Projekts vor, wenn Logik geschrieben oder geändert wird.", ru: "Предлагает целевые тесты на фреймворке проекта при написании или изменении логики.", ar: "يقترح اختبارات مركّزة بإطار اختبار المشروع عند كتابة المنطق أو تغييره.", es: "Propone pruebas concretas con el framework del proyecto al escribir o cambiar lógica.", fr: "Propose des tests ciblés avec le framework du projet quand la logique est écrite ou modifiée.", az: "Məntiq yazılanda və ya dəyişəndə layihənin test çərçivəsi ilə məqsədyönlü testlər təklif edir.",
  },
  plgDocs: {
    tr: "Belge yazarı", en: "Docs writer", de: "Dokumentations-Autor", ru: "Автор документации", ar: "كاتب التوثيق", es: "Redactor de documentación", fr: "Rédacteur de documentation", az: "Sənəd yazarı",
  },
  plgDocsD: {
    tr: "Davranış değişince hangi belge bölümünün güncelleneceğini söyler ve kısa metni hazırlar.", en: "After a behaviour change, says which doc section to update and drafts the short text.", de: "Nennt nach einer Verhaltensänderung den zu aktualisierenden Dokuabschnitt und entwirft den Text.", ru: "После изменения поведения указывает, какой раздел обновить, и готовит короткий текст.", ar: "بعد تغيير السلوك يحدد القسم الواجب تحديثه ويصوغ النص القصير.", es: "Tras un cambio de comportamiento indica qué sección actualizar y redacta el texto.", fr: "Après un changement de comportement, indique la section à mettre à jour et rédige le texte.", az: "Davranış dəyişəndə hansı sənəd bölməsinin yenilənəcəyini deyir və qısa mətni hazırlayır.",
  },
  plgSecurity: {
    tr: "Güvenlik denetçisi", en: "Security auditor", de: "Sicherheitsprüfer", ru: "Аудитор безопасности", ar: "مدقق الأمان", es: "Auditor de seguridad", fr: "Auditeur de sécurité", az: "Təhlükəsizlik auditoru",
  },
  plgSecurityD: {
    tr: "Enjeksiyon, yol geçişi, güvensiz HTML, koddaki sırlar ve kişisel veri (KVKK) işlemeyi denetler.", en: "Checks injection, path traversal, unsafe HTML, secrets in code and personal-data handling.", de: "Prüft Injection, Path Traversal, unsicheres HTML, Geheimnisse im Code und Umgang mit Personendaten.", ru: "Проверяет инъекции, обход пути, небезопасный HTML, секреты в коде и обработку персональных данных.", ar: "يفحص الحقن وتجاوز المسارات وHTML غير الآمن والأسرار في الكود ومعالجة البيانات الشخصية.", es: "Revisa inyección, path traversal, HTML inseguro, secretos en el código y datos personales.", fr: "Vérifie l’injection, le path traversal, le HTML dangereux, les secrets dans le code et les données personnelles.", az: "İnyeksiya, yol keçidi, təhlükəli HTML, koddakı sirlər və şəxsi məlumat işlənməsini yoxlayır.",
  },
  plgSimplify: {
    tr: "Sadeleştirici", en: "Simplifier", de: "Vereinfacher", ru: "Упроститель", ar: "المبسّط", es: "Simplificador", fr: "Simplificateur", az: "Sadələşdirici",
  },
  plgSimplifyD: {
    tr: "Çalışan en küçük değişikliği tercih eder; tekrar eden kodu ve aşırı mühendisliği gösterir.", en: "Prefers the smallest change that works; points out duplicated code and over-engineering.", de: "Bevorzugt die kleinste funktionierende Änderung; zeigt doppelten Code und Überengineering.", ru: "Предпочитает минимальное рабочее изменение; указывает на дублирование и избыточную сложность.", ar: "يفضّل أصغر تغيير يعمل؛ ويشير إلى الكود المكرر والتعقيد الزائد.", es: "Prefiere el cambio más pequeño que funcione; señala código duplicado y sobreingeniería.", fr: "Préfère le plus petit changement qui marche ; signale le code dupliqué et la sur-ingénierie.", az: "İşləyən ən kiçik dəyişikliyə üstünlük verir; təkrar kodu və həddindən artıq mühəndisliyi göstərir.",
  },
  plgCommit: {
    tr: "Commit yardımcısı", en: "Commit helper", de: "Commit-Helfer", ru: "Помощник коммитов", ar: "مساعد الـ commit", es: "Ayudante de commits", fr: "Assistant de commits", az: "Commit köməkçisi",
  },
  plgCommitD: {
    tr: "Conventional Commits biçiminde kısa, nedeni açıklayan commit mesajları yazar.", en: "Writes short Conventional Commits messages that explain why.", de: "Schreibt kurze Conventional-Commits-Nachrichten, die das Warum erklären.", ru: "Пишет короткие сообщения Conventional Commits, объясняющие причину.", ar: "يكتب رسائل commit قصيرة بصيغة Conventional Commits تشرح السبب.", es: "Escribe mensajes breves de Conventional Commits que explican el porqué.", fr: "Rédige des messages Conventional Commits courts qui expliquent le pourquoi.", az: "Səbəbi izah edən qısa Conventional Commits mesajları yazır.",
  },
  plgTeacher: {
    tr: "Öğretmen", en: "Teacher", de: "Lehrer", ru: "Наставник", ar: "المعلّم", es: "Profesor", fr: "Enseignant", az: "Müəllim",
  },
  plgTeacherD: {
    tr: "Adım adım, sade sözlerle anlatır; terimi bir kez tanımlar, küçük bir örnek verir.", en: "Explains step by step in simple words, defines jargon once and gives a small example.", de: "Erklärt Schritt für Schritt in einfachen Worten, definiert Fachbegriffe einmal und gibt ein Beispiel.", ru: "Объясняет по шагам простыми словами, один раз определяет термины и даёт пример.", ar: "يشرح خطوة بخطوة بكلمات بسيطة، ويعرّف المصطلح مرة واحدة ويعطي مثالًا صغيرًا.", es: "Explica paso a paso con palabras simples, define la jerga una vez y da un ejemplo.", fr: "Explique pas à pas simplement, définit le jargon une fois et donne un petit exemple.", az: "Addım-addım sadə sözlərlə izah edir; terminləri bir dəfə təyin edir, kiçik nümunə verir.",
  },
  plgFilterLive: {
    tr: "Canlı", en: "Live", de: "Live", ru: "Живые", ar: "مباشرة", es: "En vivo", fr: "En direct", az: "Canlı",
  },
  plgLiveStatus: {
    tr: "Canlı durum", en: "Live status", de: "Live-Status", ru: "Текущий статус", ar: "الحالة المباشرة", es: "Estado en vivo", fr: "État en direct", az: "Canlı vəziyyət",
  },
  plgLiveHint: {
    tr: "Bu veri her mesajda çalışan uygulamadan anlık okunur, kaydedilmez ve yalnız yerel modele gider.", en: "This data is read live from the running app on every message, is not stored, and only goes to the local model.", de: "Diese Daten werden bei jeder Nachricht live aus der laufenden App gelesen, nicht gespeichert und gehen nur ans lokale Modell.", ru: "Эти данные читаются из работающего приложения при каждом сообщении, не сохраняются и уходят только в локальную модель.", ar: "تُقرأ هذه البيانات مباشرة من التطبيق العامل مع كل رسالة، ولا تُحفظ، وتصل إلى النموذج المحلي فقط.", es: "Estos datos se leen en vivo de la app en ejecución en cada mensaje, no se guardan y solo van al modelo local.", fr: "Ces données sont lues en direct dans l’app à chaque message, ne sont pas stockées et vont seulement au modèle local.", az: "Bu məlumat hər mesajda işləyən tətbiqdən canlı oxunur, saxlanmır və yalnız lokal modelə gedir.",
  },
  plgRefresh: {
    tr: "Yenile", en: "Refresh", de: "Aktualisieren", ru: "Обновить", ar: "تحديث", es: "Actualizar", fr: "Actualiser", az: "Yenilə",
  },
  plgLiveGit: {
    tr: "Canlı Git", en: "Live Git", de: "Live-Git", ru: "Живой Git", ar: "Git المباشر", es: "Git en vivo", fr: "Git en direct", az: "Canlı Git",
  },
  plgLiveGitD: {
    tr: "Açık projenin gerçek dalını ve değişen dosyalarını her mesajda anlık okuyup modele verir.", en: "Reads the open project’s real branch and changed files on every message and hands them to the model.", de: "Liest bei jeder Nachricht den echten Branch und die geänderten Dateien des Projekts und gibt sie ans Modell.", ru: "При каждом сообщении читает реальную ветку и изменённые файлы проекта и передаёт модели.", ar: "يقرأ الفرع الحقيقي والملفات المتغيرة للمشروع المفتوح مع كل رسالة ويمررها إلى النموذج.", es: "Lee la rama real y los archivos cambiados del proyecto en cada mensaje y se los da al modelo.", fr: "Lit la vraie branche et les fichiers modifiés du projet à chaque message et les transmet au modèle.", az: "Hər mesajda açıq layihənin real budağını və dəyişən fayllarını oxuyub modelə verir.",
  },
  plgLiveMcp: {
    tr: "Canlı MCP araçları", en: "Live MCP tools", de: "Live-MCP-Tools", ru: "Живые MCP-инструменты", ar: "أدوات MCP المباشرة", es: "Herramientas MCP en vivo", fr: "Outils MCP en direct", az: "Canlı MCP alətləri",
  },
  plgLiveMcpD: {
    tr: "Şu an çalışan MCP sunucularını ve araçlarını anlık okur; model yalnız gerçekten hazır araçları bilir.", en: "Reads the MCP servers and tools that are running right now, so the model only knows tools that are really ready.", de: "Liest die gerade laufenden MCP-Server und -Tools, damit das Modell nur wirklich bereite Tools kennt.", ru: "Читает работающие сейчас MCP-серверы и инструменты, чтобы модель знала только реально готовые.", ar: "يقرأ خوادم MCP وأدواتها العاملة الآن، فيعرف النموذج الأدوات الجاهزة فعليًا فقط.", es: "Lee los servidores y herramientas MCP que están en marcha ahora; el modelo solo conoce las realmente listas.", fr: "Lit les serveurs et outils MCP actifs à l’instant ; le modèle ne connaît que ceux vraiment prêts.", az: "Hazırda işləyən MCP serverlərini və alətlərini oxuyur; model yalnız həqiqətən hazır alətləri bilir.",
  },
  plgLiveWs: {
    tr: "Canlı klasör haritası", en: "Live folder map", de: "Live-Ordnerkarte", ru: "Живая карта папки", ar: "خريطة المجلد المباشرة", es: "Mapa de carpeta en vivo", fr: "Carte du dossier en direct", az: "Canlı qovluq xəritəsi",
  },
  plgLiveWsD: {
    tr: "Açık klasörün gerçek üst düzey dosya ve klasörlerini okuyup modele yön gösterir.", en: "Reads the open folder’s real top-level files and folders to orient the model.", de: "Liest die echten Dateien und Ordner der obersten Ebene, um das Modell zu orientieren.", ru: "Читает реальные файлы и папки верхнего уровня, чтобы ориентировать модель.", ar: "يقرأ الملفات والمجلدات الحقيقية في المستوى الأعلى لتوجيه النموذج.", es: "Lee los archivos y carpetas reales de primer nivel para orientar al modelo.", fr: "Lit les vrais fichiers et dossiers de premier niveau pour orienter le modèle.", az: "Modeli istiqamətləndirmək üçün real üst səviyyə fayl və qovluqları oxuyur.",
  },
  plgLiveGitS: {
    tr: "{a} · {b} değişiklik", en: "{a} · {b} changes", de: "{a} · {b} Änderungen", ru: "{a} · изменений: {b}", ar: "{a} · {b} تغييرات", es: "{a} · {b} cambios", fr: "{a} · {b} changements", az: "{a} · {b} dəyişiklik",
  },
  plgLiveMcpS: {
    tr: "{a} sunucu · {b} araç hazır", en: "{a} servers · {b} tools ready", de: "{a} Server · {b} Tools bereit", ru: "серверов: {a} · инструментов: {b}", ar: "{a} خوادم · {b} أدوات جاهزة", es: "{a} servidores · {b} herramientas listas", fr: "{a} serveurs · {b} outils prêts", az: "{a} server · {b} alət hazır",
  },
  plgLiveWsS: {
    tr: "{a} üst düzey öğe", en: "{a} top-level items", de: "{a} Elemente oberster Ebene", ru: "элементов верхнего уровня: {a}", ar: "{a} عناصر في المستوى الأعلى", es: "{a} elementos de primer nivel", fr: "{a} éléments de premier niveau", az: "{a} üst səviyyə element",
  },
  plgLiveNoRoot: {
    tr: "Bağlı değil: klasör açık değil", en: "Not connected: no folder open", de: "Nicht verbunden: kein Ordner geöffnet", ru: "Не подключено: папка не открыта", ar: "غير متصل: لا يوجد مجلد مفتوح", es: "No conectado: no hay carpeta abierta", fr: "Non connecté : aucun dossier ouvert", az: "Qoşulmayıb: qovluq açıq deyil",
  },
  plgLiveNoRepo: {
    tr: "Bağlı değil: klasör bir Git deposu değil", en: "Not connected: folder is not a Git repository", de: "Nicht verbunden: Ordner ist kein Git-Repository", ru: "Не подключено: папка не является репозиторием Git", ar: "غير متصل: المجلد ليس مستودع Git", es: "No conectado: la carpeta no es un repositorio Git", fr: "Non connecté : le dossier n’est pas un dépôt Git", az: "Qoşulmayıb: qovluq Git deposu deyil",
  },
  plgLiveNoMcp: {
    tr: "Hazır MCP sunucusu yok", en: "No MCP server ready", de: "Kein MCP-Server bereit", ru: "Нет готовых MCP-серверов", ar: "لا يوجد خادم MCP جاهز", es: "Ningún servidor MCP listo", fr: "Aucun serveur MCP prêt", az: "Hazır MCP serveri yoxdur",
  },
  plgLiveErr: {
    tr: "Okunamadı", en: "Could not read", de: "Konnte nicht gelesen werden", ru: "Не удалось прочитать", ar: "تعذّرت القراءة", es: "No se pudo leer", fr: "Lecture impossible", az: "Oxuna bilmədi",
  },
  agentWinEmptyDir: {
    tr: "Boş klasör", en: "Empty folder", de: "Leerer Ordner", ru: "Пустая папка", ar: "مجلد فارغ", es: "Carpeta vacía", fr: "Dossier vide", az: "Boş qovluq",
  },
  agentWinPlan: {
    tr: "Plan", en: "Plan", de: "Plan", ru: "План", ar: "الخطة", es: "Plan", fr: "Plan", az: "Plan",
  },
  agentWinTerminal: {
    tr: "Terminal", en: "Terminal", de: "Terminal", ru: "Терминал", ar: "الطرفية", es: "Terminal", fr: "Terminal", az: "Terminal",
  },
  agentWinBrowser: {
    tr: "Tarayıcı", en: "Browser", de: "Browser", ru: "Браузер", ar: "المتصفح", es: "Navegador", fr: "Navigateur", az: "Brauzer",
  },
  agentWinDone: {
    tr: "Biten işlemler", en: "Completed", de: "Erledigt", ru: "Выполнено", ar: "المكتملة", es: "Completado", fr: "Terminé", az: "Tamamlananlar",
  },
  agentWinAutomations: {
    tr: "Otomasyonlar", en: "Automations", de: "Automatisierungen", ru: "Автоматизации", ar: "الأتمتة", es: "Automatizaciones", fr: "Automatisations", az: "Avtomatlaşdırmalar",
  },
  agentWinPlanNone: {
    tr: "Henüz görev yok. Ajana bir iş ver; adımlar burada canlı görünür.", en: "No task yet. Give the agent a job; its steps show up here live.", de: "Noch keine Aufgabe. Gib dem Agenten einen Auftrag; die Schritte erscheinen hier live.", ru: "Задач пока нет. Дайте агенту задание — шаги появятся здесь.", ar: "لا توجد مهمة بعد. كلّف الوكيل بعمل وستظهر خطواته هنا مباشرة.", es: "Aún no hay tarea. Dale un trabajo al agente; sus pasos aparecen aquí en vivo.", fr: "Aucune tâche pour l’instant. Confiez un travail à l’agent ; ses étapes s’affichent ici en direct.", az: "Hələ tapşırıq yoxdur. Agentə iş verin; addımlar burada canlı görünür.",
  },
  agentWinPlanRunning: {
    tr: "Çalışıyor", en: "Running", de: "Läuft", ru: "Выполняется", ar: "قيد التنفيذ", es: "En curso", fr: "En cours", az: "İşləyir",
  },
  agentWinPlanWaiting: {
    tr: "Onay bekliyor", en: "Waiting for approval", de: "Wartet auf Freigabe", ru: "Ждёт подтверждения", ar: "بانتظار الموافقة", es: "Esperando aprobación", fr: "En attente d’approbation", az: "Təsdiq gözləyir",
  },
  agentWinPlanSteps: {
    tr: "{n} adım", en: "{n} steps", de: "{n} Schritte", ru: "Шагов: {n}", ar: "{n} خطوات", es: "{n} pasos", fr: "{n} étapes", az: "{n} addım",
  },
  agentWinPlanRequest: {
    tr: "İstek", en: "Request", de: "Anfrage", ru: "Запрос", ar: "الطلب", es: "Solicitud", fr: "Demande", az: "Sorğu",
  },
  agentWinDoneNone: {
    tr: "Biten işlem yok. Ajan araç çalıştırdıkça ve otomasyonlar çalıştıkça burada listelenir.", en: "Nothing completed yet. Tool calls and automation runs are listed here.", de: "Noch nichts erledigt. Werkzeugaufrufe und Automatisierungsläufe erscheinen hier.", ru: "Пока ничего не выполнено. Здесь появятся вызовы инструментов и запуски автоматизаций.", ar: "لا شيء مكتمل بعد. تظهر هنا استدعاءات الأدوات وتشغيلات الأتمتة.", es: "Nada completado aún. Aquí se listan las herramientas y las ejecuciones de automatizaciones.", fr: "Rien de terminé. Les appels d’outils et les exécutions d’automatisations apparaissent ici.", az: "Hələ tamamlanan yoxdur. Alət çağırışları və avtomatlaşdırma icraları burada görünür.",
  },
  agentWinDoneRuns: {
    tr: "Otomasyon çalıştırmaları", en: "Automation runs", de: "Automatisierungsläufe", ru: "Запуски автоматизаций", ar: "تشغيلات الأتمتة", es: "Ejecuciones de automatizaciones", fr: "Exécutions d’automatisations", az: "Avtomatlaşdırma icraları",
  },
  agentWinDoneTools: {
    tr: "Tamamlanan işlemler", en: "Completed actions", de: "Abgeschlossene Aktionen", ru: "Выполненные действия", ar: "الإجراءات المكتملة", es: "Acciones completadas", fr: "Actions terminées", az: "Tamamlanan əməliyyatlar",
  },
  agentWinDoneOk: {
    tr: "{n} başarılı", en: "{n} succeeded", de: "{n} erfolgreich", ru: "Успешно: {n}", ar: "{n} ناجحة", es: "{n} correctas", fr: "{n} réussies", az: "{n} uğurlu",
  },
  agentWinDoneFail: {
    tr: "{n} hatalı", en: "{n} failed", de: "{n} fehlgeschlagen", ru: "Ошибок: {n}", ar: "{n} فاشلة", es: "{n} con error", fr: "{n} en échec", az: "{n} xətalı",
  },
  agentWinDoneClear: {
    tr: "Günlüğü temizle", en: "Clear log", de: "Protokoll leeren", ru: "Очистить журнал", ar: "مسح السجل", es: "Borrar registro", fr: "Effacer le journal", az: "Jurnalı təmizlə",
  },
  agentWinAutoNone: {
    tr: "Otomasyon yok. Bir şablon seç ya da kendi istemini yaz.", en: "No automations. Pick a template or write your own prompt.", de: "Keine Automatisierungen. Wähle eine Vorlage oder schreibe einen eigenen Prompt.", ru: "Автоматизаций нет. Выберите шаблон или напишите свой запрос.", ar: "لا توجد أتمتة. اختر قالبًا أو اكتب طلبك.", es: "Sin automatizaciones. Elige una plantilla o escribe tu propio prompt.", fr: "Aucune automatisation. Choisissez un modèle ou écrivez votre prompt.", az: "Avtomatlaşdırma yoxdur. Şablon seçin və ya öz sorğunuzu yazın.",
  },
  agentWinAutoNew: {
    tr: "Yeni otomasyon", en: "New automation", de: "Neue Automatisierung", ru: "Новая автоматизация", ar: "أتمتة جديدة", es: "Nueva automatización", fr: "Nouvelle automatisation", az: "Yeni avtomatlaşdırma",
  },
  agentWinAutoName: {
    tr: "Ad", en: "Name", de: "Name", ru: "Название", ar: "الاسم", es: "Nombre", fr: "Nom", az: "Ad",
  },
  agentWinAutoPrompt: {
    tr: "Ajana verilecek istem", en: "Prompt for the agent", de: "Prompt für den Agenten", ru: "Запрос для агента", ar: "الطلب الموجّه للوكيل", es: "Prompt para el agente", fr: "Prompt pour l’agent", az: "Agentə veriləcək sorğu",
  },
  agentWinAutoSave: {
    tr: "Kaydet", en: "Save", de: "Speichern", ru: "Сохранить", ar: "حفظ", es: "Guardar", fr: "Enregistrer", az: "Yadda saxla",
  },
  agentWinAutoCancel: {
    tr: "Vazgeç", en: "Cancel", de: "Abbrechen", ru: "Отмена", ar: "إلغاء", es: "Cancelar", fr: "Annuler", az: "Ləğv et",
  },
  agentWinAutoRun: {
    tr: "Şimdi çalıştır", en: "Run now", de: "Jetzt ausführen", ru: "Запустить сейчас", ar: "تشغيل الآن", es: "Ejecutar ahora", fr: "Exécuter maintenant", az: "İndi işlət",
  },
  agentWinAutoDelete: {
    tr: "Sil", en: "Delete", de: "Löschen", ru: "Удалить", ar: "حذف", es: "Eliminar", fr: "Supprimer", az: "Sil",
  },
  agentWinAutoToggle: {
    tr: "Etkin", en: "Enabled", de: "Aktiv", ru: "Включено", ar: "مفعّل", es: "Activa", fr: "Activée", az: "Aktiv",
  },
  agentWinAutoTemplates: {
    tr: "Şablonlar", en: "Templates", de: "Vorlagen", ru: "Шаблоны", ar: "القوالب", es: "Plantillas", fr: "Modèles", az: "Şablonlar",
  },
  agentWinAutoNever: {
    tr: "Henüz çalışmadı", en: "Never run", de: "Noch nie ausgeführt", ru: "Ещё не запускалась", ar: "لم تعمل بعد", es: "Aún sin ejecutar", fr: "Jamais exécutée", az: "Hələ işləməyib",
  },
  agentWinAutoLast: {
    tr: "Son: {t} · {n} kez", en: "Last: {t} · {n} runs", de: "Zuletzt: {t} · {n}×", ru: "Последний: {t} · {n}", ar: "آخر تشغيل: {t} · {n}", es: "Última: {t} · {n} veces", fr: "Dernière : {t} · {n} fois", az: "Son: {t} · {n} dəfə",
  },
  agentWinAutoLimit: {
    tr: "Otomasyon sınırına ulaşıldı.", en: "Automation limit reached.", de: "Automatisierungslimit erreicht.", ru: "Достигнут лимит автоматизаций.", ar: "تم بلوغ حد الأتمتة.", es: "Se alcanzó el límite de automatizaciones.", fr: "Limite d’automatisations atteinte.", az: "Avtomatlaşdırma limitinə çatıldı.",
  },
  agentWinAutoNeedFolder: {
    tr: "Otomasyonlar için önce bir klasör aç.", en: "Open a folder first to run automations.", de: "Öffne zuerst einen Ordner, um Automatisierungen auszuführen.", ru: "Сначала откройте папку, чтобы запускать автоматизации.", ar: "افتح مجلدًا أولًا لتشغيل الأتمتة.", es: "Abre primero una carpeta para ejecutar automatizaciones.", fr: "Ouvrez d’abord un dossier pour exécuter des automatisations.", az: "Avtomatlaşdırma üçün əvvəlcə qovluq açın.",
  },
  agentWinAutoLocal: {
    tr: "Yalnız bu cihazda saklanır; istem yerel modele gider. Normal ajan sohbeti açılır, onay kuralların aynen geçerlidir. Pencere açıkken ve ajan boştayken çalışır.", en: "Stored on this device only; the prompt goes to your local model. A normal agent chat opens and your approval rules apply. Runs while the window is open and the agent is idle.", de: "Nur auf diesem Gerät gespeichert; der Prompt geht an dein lokales Modell. Es öffnet sich ein normaler Agent-Chat, deine Freigaberegeln gelten. Läuft bei offenem Fenster und freiem Agenten.", ru: "Хранится только на этом устройстве; запрос идёт в локальную модель. Открывается обычный чат агента, правила подтверждения действуют. Работает при открытом окне и свободном агенте.", ar: "تُحفظ على هذا الجهاز فقط؛ ويُرسل الطلب إلى نموذجك المحلي. تُفتح محادثة وكيل عادية وتسري قواعد الموافقة. تعمل والنافذة مفتوحة والوكيل خامل.", es: "Se guarda solo en este dispositivo; el prompt va a tu modelo local. Se abre un chat normal del agente y se aplican tus reglas de aprobación. Se ejecuta con la ventana abierta y el agente libre.", fr: "Stocké uniquement sur cet appareil ; le prompt va à votre modèle local. Un chat d’agent normal s’ouvre et vos règles d’approbation s’appliquent. S’exécute fenêtre ouverte et agent disponible.", az: "Yalnız bu cihazda saxlanır; sorğu yerli modelə gedir. Adi agent söhbəti açılır, təsdiq qaydaları eynən qüvvədədir. Pəncərə açıq və agent boş olanda işləyir.",
  },
  agentWinEveryManual: {
    tr: "Yalnız elle", en: "Manual only", de: "Nur manuell", ru: "Только вручную", ar: "يدويًا فقط", es: "Solo manual", fr: "Manuel uniquement", az: "Yalnız əllə",
  },
  agentWinEveryOpen: {
    tr: "Pencere açılınca", en: "When the window opens", de: "Beim Öffnen des Fensters", ru: "При открытии окна", ar: "عند فتح النافذة", es: "Al abrir la ventana", fr: "À l’ouverture de la fenêtre", az: "Pəncərə açılanda",
  },
  agentWinEvery15: {
    tr: "Her 15 dakikada", en: "Every 15 minutes", de: "Alle 15 Minuten", ru: "Каждые 15 минут", ar: "كل 15 دقيقة", es: "Cada 15 minutos", fr: "Toutes les 15 minutes", az: "Hər 15 dəqiqədən",
  },
  agentWinEvery60: {
    tr: "Her saat", en: "Every hour", de: "Stündlich", ru: "Каждый час", ar: "كل ساعة", es: "Cada hora", fr: "Toutes les heures", az: "Hər saat",
  },
  agentWinEveryDay: {
    tr: "Günde bir", en: "Daily", de: "Täglich", ru: "Раз в день", ar: "يوميًا", es: "A diario", fr: "Quotidien", az: "Gündə bir",
  },
  agentWinBrowserUrl: {
    tr: "Yerel adres (ör. localhost:5173)", en: "Local address (e.g. localhost:5173)", de: "Lokale Adresse (z. B. localhost:5173)", ru: "Локальный адрес (напр. localhost:5173)", ar: "عنوان محلي (مثل localhost:5173)", es: "Dirección local (p. ej. localhost:5173)", fr: "Adresse locale (ex. localhost:5173)", az: "Yerli ünvan (məs. localhost:5173)",
  },
  agentWinBrowserOpen: {
    tr: "Aç", en: "Open", de: "Öffnen", ru: "Открыть", ar: "فتح", es: "Abrir", fr: "Ouvrir", az: "Aç",
  },
  agentWinBrowserRefresh: {
    tr: "Yenile", en: "Refresh", de: "Neu laden", ru: "Обновить", ar: "تحديث", es: "Recargar", fr: "Actualiser", az: "Yenilə",
  },
  agentWinBrowserOnly: {
    tr: "Güvenlik: yalnız localhost ve 127.0.0.1 adresleri açılır; sayfa korumalı çerçevede çalışır.", en: "Security: only localhost and 127.0.0.1 open; the page runs in a sandboxed frame.", de: "Sicherheit: nur localhost und 127.0.0.1 werden geöffnet; die Seite läuft in einem abgesicherten Frame.", ru: "Безопасность: открываются только localhost и 127.0.0.1; страница работает в изолированном фрейме.", ar: "الأمان: تُفتح عناوين localhost و127.0.0.1 فقط؛ وتعمل الصفحة في إطار معزول.", es: "Seguridad: solo se abren localhost y 127.0.0.1; la página corre en un marco aislado.", fr: "Sécurité : seuls localhost et 127.0.0.1 s’ouvrent ; la page tourne dans un cadre isolé.", az: "Təhlükəsizlik: yalnız localhost və 127.0.0.1 açılır; səhifə təcrid olunmuş çərçivədə işləyir.",
  },
  agentWinBrowserBad: {
    tr: "Geçersiz adres. Yalnız http://localhost veya http://127.0.0.1 açılır.", en: "Invalid address. Only http://localhost or http://127.0.0.1 can be opened.", de: "Ungültige Adresse. Nur http://localhost oder http://127.0.0.1 möglich.", ru: "Неверный адрес. Доступны только http://localhost и http://127.0.0.1.", ar: "عنوان غير صالح. يمكن فتح http://localhost أو http://127.0.0.1 فقط.", es: "Dirección no válida. Solo se abre http://localhost o http://127.0.0.1.", fr: "Adresse invalide. Seuls http://localhost ou http://127.0.0.1 s’ouvrent.", az: "Yanlış ünvan. Yalnız http://localhost və ya http://127.0.0.1 açılır.",
  },
  agentWinBrowserFound: {
    tr: "Terminalde bulundu", en: "Found in terminal", de: "Im Terminal gefunden", ru: "Найдено в терминале", ar: "وُجد في الطرفية", es: "Encontrado en el terminal", fr: "Trouvé dans le terminal", az: "Terminalda tapıldı",
  },
  agentWinBrowserEmpty: {
    tr: "Dev sunucunu terminalde başlat; adresi buraya yaz ya da önerilen adrese tıkla.", en: "Start your dev server in the terminal; type its address here or click the suggested one.", de: "Starte deinen Dev-Server im Terminal; gib die Adresse hier ein oder klicke den Vorschlag an.", ru: "Запустите dev-сервер в терминале; введите адрес здесь или нажмите на подсказку.", ar: "شغّل خادم التطوير في الطرفية؛ اكتب عنوانه هنا أو انقر على المقترح.", es: "Inicia tu servidor de desarrollo en el terminal; escribe la dirección aquí o pulsa la sugerida.", fr: "Lancez votre serveur de dev dans le terminal ; saisissez l’adresse ici ou cliquez sur la suggestion.", az: "Dev serverinizi terminalda başladın; ünvanı bura yazın və ya təklifə klikləyin.",
  },
  agentWinTermOutput: {
    tr: "Çıktı", en: "Output", de: "Ausgabe", ru: "Вывод", ar: "المخرجات", es: "Salida", fr: "Sortie", az: "Çıxış"
  },
  agentWinTermOutputNone: {
    tr: "Henüz ajan çıktısı yok. Ajan araç çalıştırınca sonuçlar burada görünür.", en: "No agent output yet. Tool results appear here when the agent runs tools.", de: "Noch keine Agent-Ausgabe. Werkzeugergebnisse erscheinen hier, sobald der Agent Werkzeuge ausführt.", ru: "Вывода агента пока нет. Результаты инструментов появятся здесь, когда агент их запустит.", ar: "لا توجد مخرجات للوكيل بعد. تظهر نتائج الأدوات هنا عندما يشغّلها الوكيل.", es: "Aún no hay salida del agente. Los resultados de las herramientas aparecen aquí cuando el agente las ejecuta.", fr: "Pas encore de sortie de l'agent. Les résultats des outils apparaissent ici quand l'agent les exécute.", az: "Hələ agent çıxışı yoxdur. Agent alət işlədəndə nəticələr burada görünür."
  },
  agentWinTermNew: {
    tr: "Yeni terminal", en: "New terminal", de: "Neues Terminal", ru: "Новый терминал", ar: "طرفية جديدة", es: "Nueva terminal", fr: "Nouveau terminal", az: "Yeni terminal"
  },
  agentWinTermProfiles: {
    tr: "Profil seç ve terminal aç", en: "Choose a profile and open a terminal", de: "Profil wählen und Terminal öffnen", ru: "Выбрать профиль и открыть терминал", ar: "اختر ملفاً شخصياً وافتح طرفية", es: "Elegir perfil y abrir terminal", fr: "Choisir un profil et ouvrir un terminal", az: "Profil seç və terminal aç"
  },
  agentWinTermSplit: {
    tr: "Terminali böl", en: "Split terminal", de: "Terminal teilen", ru: "Разделить терминал", ar: "تقسيم الطرفية", es: "Dividir terminal", fr: "Diviser le terminal", az: "Terminalı böl"
  },
  agentWinTermKill: {
    tr: "Terminali kapat", en: "Kill terminal", de: "Terminal beenden", ru: "Закрыть терминал", ar: "إنهاء الطرفية", es: "Cerrar terminal", fr: "Fermer le terminal", az: "Terminalı bağla"
  },
  agentWinTermMax: {
    tr: "Paneli büyüt", en: "Maximize panel", de: "Bereich maximieren", ru: "Развернуть панель", ar: "تكبير اللوحة", es: "Maximizar panel", fr: "Agrandir le panneau", az: "Paneli böyüt"
  },
  agentWinTermRestore: {
    tr: "Paneli küçült", en: "Restore panel size", de: "Bereichsgröße wiederherstellen", ru: "Восстановить размер панели", ar: "استعادة حجم اللوحة", es: "Restaurar tamaño del panel", fr: "Restaurer la taille du panneau", az: "Paneli kiçilt"
  },
  agentWinTermDefault: {
    tr: "Varsayılan profil", en: "Default profile", de: "Standardprofil", ru: "Профиль по умолчанию", ar: "الملف الشخصي الافتراضي", es: "Perfil predeterminado", fr: "Profil par défaut", az: "Susmaya görə profil"
  },
  agentWinViewFile: {
    tr: "Tüm kod", en: "Full code", de: "Gesamter Code", ru: "Весь код", ar: "الكود كاملاً", es: "Código completo", fr: "Code complet", az: "Bütün kod"
  },
  agentWinViewDiff: {
    tr: "Değişiklikler", en: "Changes", de: "Änderungen", ru: "Изменения", ar: "التغييرات", es: "Cambios", fr: "Modifications", az: "Dəyişikliklər"
  },
  agentWinViewEditor: {
    tr: "Editörde aç", en: "Open in editor", de: "Im Editor öffnen", ru: "Открыть в редакторе", ar: "فتح في المحرر", es: "Abrir en el editor", fr: "Ouvrir dans l'éditeur", az: "Redaktorda aç"
  },
  agentWinViewLoading: {
    tr: "Yükleniyor…", en: "Loading…", de: "Wird geladen…", ru: "Загрузка…", ar: "جارٍ التحميل…", es: "Cargando…", fr: "Chargement…", az: "Yüklənir…"
  },
  agentWinViewFail: {
    tr: "Dosya okunamadı.", en: "Could not read the file.", de: "Datei konnte nicht gelesen werden.", ru: "Не удалось прочитать файл.", ar: "تعذّرت قراءة الملف.", es: "No se pudo leer el archivo.", fr: "Impossible de lire le fichier.", az: "Fayl oxunmadı."
  },
  agentWinViewTooLarge: {
    tr: "Dosya çok büyük; editörde aç.", en: "File is too large; open it in the editor.", de: "Datei ist zu groß; im Editor öffnen.", ru: "Файл слишком большой; откройте его в редакторе.", ar: "الملف كبير جداً؛ افتحه في المحرر.", es: "El archivo es demasiado grande; ábrelo en el editor.", fr: "Fichier trop volumineux ; ouvrez-le dans l'éditeur.", az: "Fayl çox böyükdür; redaktorda aç."
  },
  agentWinViewBinary: {
    tr: "İkili dosya gösterilemez.", en: "Binary files cannot be shown.", de: "Binärdateien können nicht angezeigt werden.", ru: "Двоичные файлы не отображаются.", ar: "لا يمكن عرض الملفات الثنائية.", es: "No se pueden mostrar archivos binarios.", fr: "Les fichiers binaires ne peuvent pas être affichés.", az: "İkili fayl göstərilə bilməz."
  },
  agentWinViewCut: {
    tr: "İlk {n} satır gösteriliyor; devamı için editörde aç.", en: "Showing the first {n} lines; open in the editor for the rest.", de: "Die ersten {n} Zeilen werden angezeigt; den Rest im Editor öffnen.", ru: "Показаны первые {n} строк; остальное откройте в редакторе.", ar: "يتم عرض أول {n} سطر؛ افتح المحرر لبقية الملف.", es: "Se muestran las primeras {n} líneas; abre el editor para el resto.", fr: "Affichage des {n} premières lignes ; ouvrez l'éditeur pour la suite.", az: "İlk {n} sətir göstərilir; qalanı üçün redaktorda aç."
  },
  agentWinViewNoDiff: {
    tr: "Fark yok.", en: "No differences.", de: "Keine Unterschiede.", ru: "Различий нет.", ar: "لا توجد فروق.", es: "Sin diferencias.", fr: "Aucune différence.", az: "Fərq yoxdur."
  },
  agentWinViewSplit: {
    tr: "Görüntüleyiciyi böl", en: "Split viewer", de: "Ansicht teilen", ru: "Разделить просмотр", ar: "تقسيم العارض", es: "Dividir visor", fr: "Diviser la vue", az: "Görüntüləyicini böl"
  },
  agentWinViewCloseAll: {
    tr: "Tüm sekmeleri kapat", en: "Close all tabs", de: "Alle Tabs schließen", ru: "Закрыть все вкладки", ar: "إغلاق كل علامات التبويب", es: "Cerrar todas las pestañas", fr: "Fermer tous les onglets", az: "Bütün sekmələri bağla"
  },
  agentWinResize: {
    tr: "Görüntüleyici boyutunu ayarla (çift tıkla sıfırla)", en: "Resize viewer (double-click to reset)", de: "Ansichtsgröße ändern (Doppelklick zum Zurücksetzen)", ru: "Изменить размер просмотра (двойной щелчок — сброс)", ar: "تغيير حجم العارض (انقر مرتين للإعادة)", es: "Cambiar tamaño del visor (doble clic para restablecer)", fr: "Redimensionner la visionneuse (double-clic pour réinitialiser)", az: "Görüntüləyicinin ölçüsünü dəyiş (ikiqat klik sıfırlayır)",
  },
  agentWinGh: {
    tr: "GitHub", en: "GitHub", de: "GitHub", ru: "GitHub", ar: "GitHub", es: "GitHub", fr: "GitHub", az: "GitHub",
  },
  agentWinGhSearch: {
    tr: "Depo ara", en: "Search repos", de: "Repos suchen", ru: "Поиск репозиториев", ar: "ابحث في المستودعات", es: "Buscar repos", fr: "Rechercher un dépôt", az: "Depo axtar",
  },
  agentWinGhPublic: {
    tr: "Herkese açık depolar", en: "Public repos", de: "Öffentliche Repos", ru: "Публичные репозитории", ar: "المستودعات العامة", es: "Repos públicos", fr: "Dépôts publics", az: "Açıq depolar",
  },
  lpFolders: {
    tr: "Klasörler", en: "Folders", de: "Ordner", ru: "Папки", ar: "المجلدات", es: "Carpetas", fr: "Dossiers", az: "Qovluqlar",
  },
  lpSearch: {
    tr: "Klasör ve depo ara", en: "Search folders and repos", de: "Ordner und Repos suchen", ru: "Поиск папок и репозиториев", ar: "ابحث في المجلدات والمستودعات", es: "Buscar carpetas y repos", fr: "Rechercher dossiers et dépôts", az: "Qovluq və depo axtar",
  },
  lpNoMatch: {
    tr: "Eşleşen yok", en: "No matches", de: "Keine Treffer", ru: "Нет совпадений", ar: "لا توجد نتائج", es: "Sin coincidencias", fr: "Aucun résultat", az: "Uyğun nəticə yoxdur",
  },
  lpClear: {
    tr: "Aramayı temizle", en: "Clear search", de: "Suche löschen", ru: "Очистить поиск", ar: "مسح البحث", es: "Borrar búsqueda", fr: "Effacer la recherche", az: "Axtarışı təmizlə",
  },
  agentWinGhNone: {
    tr: "Depo bulunamadı", en: "No repositories found", de: "Keine Repositories gefunden", ru: "Репозитории не найдены", ar: "لم يُعثر على مستودعات", es: "No se encontraron repos", fr: "Aucun dépôt trouvé", az: "Depo tapılmadı",
  },
  agentWinGhConnect: {
    tr: "GitHub'a bağlan", en: "Connect GitHub", de: "GitHub verbinden", ru: "Подключить GitHub", ar: "اربط GitHub", es: "Conectar GitHub", fr: "Connecter GitHub", az: "GitHub-a qoşul",
  },
  agentWinGhPrefs: {
    tr: "GitHub tercihleri", en: "GitHub preferences", de: "GitHub-Einstellungen", ru: "Настройки GitHub", ar: "تفضيلات GitHub", es: "Preferencias de GitHub", fr: "Préférences GitHub", az: "GitHub seçimləri",
  },
  agentWinGhPrivate: {
    tr: "Özel depolar", en: "Private repos", de: "Private Repos", ru: "Приватные репозитории", ar: "المستودعات الخاصة", es: "Repos privados", fr: "Dépôts privés", az: "Şəxsi depolar",
  },
  agentWinGhForks: {
    tr: "Fork'lar", en: "Forks", de: "Forks", ru: "Форки", ar: "التفرعات", es: "Forks", fr: "Forks", az: "Fork-lar",
  },
  agentWinGhArchived: {
    tr: "Arşivlenenler", en: "Archived", de: "Archiviert", ru: "Архивные", ar: "المؤرشفة", es: "Archivados", fr: "Archivés", az: "Arxivlənənlər",
  },
  agentWinGhSortRecent: {
    tr: "Son güncellenen", en: "Recently updated", de: "Zuletzt aktualisiert", ru: "Недавно обновлённые", ar: "الأحدث تحديثًا", es: "Actualizados recientemente", fr: "Récemment mis à jour", az: "Son yenilənən",
  },
  agentWinGhSortName: {
    tr: "Ada göre", en: "By name", de: "Nach Name", ru: "По имени", ar: "حسب الاسم", es: "Por nombre", fr: "Par nom", az: "Ada görə",
  },
  agentWinGhSortStars: {
    tr: "Yıldıza göre", en: "By stars", de: "Nach Sternen", ru: "По звёздам", ar: "حسب النجوم", es: "Por estrellas", fr: "Par étoiles", az: "Ulduza görə",
  },
  agentWinGhCloning: {
    tr: "Klonlanıyor…", en: "Cloning…", de: "Klonen …", ru: "Клонирование…", ar: "جارٍ الاستنساخ…", es: "Clonando…", fr: "Clonage…", az: "Klonlanır…",
  },
  agentWinGhCurrent: {
    tr: "Bu proje", en: "This project", de: "Dieses Projekt", ru: "Этот проект", ar: "هذا المشروع", es: "Este proyecto", fr: "Ce projet", az: "Bu layihə",
  },
  agentWinGhPrs: {
    tr: "{n} açık PR", en: "{n} open PRs", de: "{n} offene PRs", ru: "Открытых PR: {n}", ar: "{n} طلب سحب مفتوح", es: "{n} PR abiertos", fr: "{n} PR ouvertes", az: "{n} açıq PR",
  },
  agentWinGhIssues: {
    tr: "{n} açık sorun", en: "{n} open issues", de: "{n} offene Issues", ru: "Открытых задач: {n}", ar: "{n} مشكلة مفتوحة", es: "{n} incidencias abiertas", fr: "{n} tickets ouverts", az: "{n} açıq problem",
  },
  agentWinGhErrExists: {
    tr: "Hedef klasör dolu, başka bir klasör seç.", en: "The target folder is not empty; pick another one.", de: "Der Zielordner ist nicht leer; wähle einen anderen.", ru: "Папка не пуста, выберите другую.", ar: "المجلد الهدف غير فارغ، اختر مجلدًا آخر.", es: "La carpeta de destino no está vacía; elige otra.", fr: "Le dossier cible n’est pas vide ; choisis-en un autre.", az: "Hədəf qovluq boş deyil, başqasını seç.",
  },
  agentWinGhErrClone: {
    tr: "Depo klonlanamadı.", en: "Could not clone the repository.", de: "Repository konnte nicht geklont werden.", ru: "Не удалось клонировать репозиторий.", ar: "تعذّر استنساخ المستودع.", es: "No se pudo clonar el repositorio.", fr: "Impossible de cloner le dépôt.", az: "Depo klonlana bilmədi.",
  },
  agentWinGhErrList: {
    tr: "Depolar alınamadı.", en: "Could not load repositories.", de: "Repositories konnten nicht geladen werden.", ru: "Не удалось загрузить репозитории.", ar: "تعذّر تحميل المستودعات.", es: "No se pudieron cargar los repos.", fr: "Impossible de charger les dépôts.", az: "Depolar yüklənmədi.",
  },
  agentWinGhRefresh: {
    tr: "Yenile", en: "Refresh", de: "Aktualisieren", ru: "Обновить", ar: "تحديث", es: "Actualizar", fr: "Actualiser", az: "Yenilə",
  },
  agentWinGhHint: {
    tr: "Tıkla: klonla ve klasör olarak aç", en: "Click to clone and open as a folder", de: "Klicken: klonen und als Ordner öffnen", ru: "Нажмите: клонировать и открыть как папку", ar: "انقر للاستنساخ والفتح كمجلد", es: "Clic: clonar y abrir como carpeta", fr: "Clique pour cloner et ouvrir comme dossier", az: "Klikləyin: klonla və qovluq kimi aç",
  },
  agentWinGhOpenGh: {
    tr: "GitHub'da aç", en: "Open on GitHub", de: "Auf GitHub öffnen", ru: "Открыть на GitHub", ar: "فتح على GitHub", es: "Abrir en GitHub", fr: "Ouvrir sur GitHub", az: "GitHub-da aç",
  },
  agentWinProfile: {
    tr: "GitHub profili", en: "GitHub profile", de: "GitHub-Profil", ru: "Профиль GitHub", ar: "ملف GitHub الشخصي", es: "Perfil de GitHub", fr: "Profil GitHub", az: "GitHub profili",
  },
  agentWinProfileRepos: {
    tr: "Genel depo", en: "Public repos", de: "Öffentliche Repos", ru: "Публичные репозитории", ar: "مستودعات عامة", es: "Repos públicos", fr: "Dépôts publics", az: "Açıq depolar",
  },
  agentWinProfileFollowers: {
    tr: "Takipçi", en: "Followers", de: "Follower", ru: "Подписчики", ar: "المتابعون", es: "Seguidores", fr: "Abonnés", az: "İzləyici",
  },
  agentWinProfileFollowing: {
    tr: "Takip edilen", en: "Following", de: "Folge ich", ru: "Подписки", ar: "يتابع", es: "Siguiendo", fr: "Abonnements", az: "İzlənən",
  },
  agentWinProfileSince: {
    tr: "GitHub'da {d} tarihinden beri", en: "On GitHub since {d}", de: "Auf GitHub seit {d}", ru: "На GitHub с {d}", ar: "على GitHub منذ {d}", es: "En GitHub desde {d}", fr: "Sur GitHub depuis {d}", az: "GitHub-da {d} tarixindən",
  },
  agentWinProfileOpen: {
    tr: "GitHub'da aç", en: "Open on GitHub", de: "Auf GitHub öffnen", ru: "Открыть на GitHub", ar: "فتح على GitHub", es: "Abrir en GitHub", fr: "Ouvrir sur GitHub", az: "GitHub-da aç",
  },
  agentWinProfileData: {
    tr: "Bu bilgiler GitHub'dan kendi hesabınla okunur, yalnızca bellekte tutulur ve kaydedilmez.", en: "This info is read from GitHub with your own account, kept in memory only and never saved.", de: "Diese Angaben werden mit deinem eigenen Konto von GitHub gelesen, nur im Arbeitsspeicher gehalten und nie gespeichert.", ru: "Эти данные читаются с GitHub от имени вашего аккаунта, хранятся только в памяти и не сохраняются.", ar: "تُقرأ هذه المعلومات من GitHub بحسابك الخاص وتبقى في الذاكرة فقط ولا تُحفظ.", es: "Estos datos se leen de GitHub con tu propia cuenta, solo se guardan en memoria y nunca se almacenan.", fr: "Ces informations sont lues sur GitHub avec ton propre compte, gardées en mémoire uniquement et jamais enregistrées.", az: "Bu məlumatlar GitHub-dan öz hesabınla oxunur, yalnız yaddaşda saxlanılır və yazılmır.",
  },
  agentWinViewer: {
    tr: "Dosya görüntüleyici", en: "File viewer", de: "Dateiansicht", ru: "Просмотр файлов", ar: "عارض الملفات", es: "Visor de archivos", fr: "Visionneuse de fichiers", az: "Fayl görüntüləyici"
  },
  agentWinViewWrap: {
    tr: "Satırları kaydır", en: "Wrap lines", de: "Zeilen umbrechen", ru: "Перенос строк", ar: "التفاف الأسطر", es: "Ajustar líneas", fr: "Retour à la ligne", az: "Sətirləri sındır"
  },
  agentWinTermNeedFolder: {
    tr: "Terminal için önce bir klasör aç.", en: "Open a folder first to use the terminal.", de: "Öffne zuerst einen Ordner, um das Terminal zu nutzen.", ru: "Сначала откройте папку, чтобы использовать терминал.", ar: "افتح مجلدًا أولًا لاستخدام الطرفية.", es: "Abre primero una carpeta para usar el terminal.", fr: "Ouvrez d’abord un dossier pour utiliser le terminal.", az: "Terminal üçün əvvəlcə qovluq açın.",
  },
  agentWinTermFailed: {
    tr: "Terminal başlatılamadı.", en: "Could not start the terminal.", de: "Terminal konnte nicht gestartet werden.", ru: "Не удалось запустить терминал.", ar: "تعذّر بدء الطرفية.", es: "No se pudo iniciar el terminal.", fr: "Impossible de démarrer le terminal.", az: "Terminal başladıla bilmədi.",
  },
  agentWinTermExited: {
    tr: "Terminal kapandı.", en: "Terminal exited.", de: "Terminal beendet.", ru: "Терминал завершён.", ar: "أُغلقت الطرفية.", es: "El terminal terminó.", fr: "Le terminal s’est arrêté.", az: "Terminal bağlandı.",
  },
  agentWinTermRestart: {
    tr: "Yeniden başlat", en: "Restart", de: "Neu starten", ru: "Перезапустить", ar: "إعادة التشغيل", es: "Reiniciar", fr: "Redémarrer", az: "Yenidən başlat",
  },
  agentWinTermStarting: {
    tr: "Terminal başlıyor…", en: "Starting terminal…", de: "Terminal startet…", ru: "Запуск терминала…", ar: "جارٍ بدء الطرفية…", es: "Iniciando terminal…", fr: "Démarrage du terminal…", az: "Terminal başlayır…",
  },
  agentWinRemote: {
    tr: "Uzak bağlantılar", en: "Remote connections", de: "Remoteverbindungen", ru: "Удалённые подключения", ar: "الاتصالات البعيدة", es: "Conexiones remotas", fr: "Connexions distantes", az: "Uzaq bağlantılar",
  },
  agentWinRemoteLocal: {
    tr: "Yerel", en: "Local", de: "Lokal", ru: "Локально", ar: "محلي", es: "Local", fr: "Local", az: "Yerli",
  },
  agentWinRemoteIdle: {
    tr: "Bağlı değil", en: "Not connected", de: "Nicht verbunden", ru: "Не подключено", ar: "غير متصل", es: "Sin conexión", fr: "Non connecté", az: "Bağlı deyil",
  },
  agentWinRemoteConnected: {
    tr: "Bağlı", en: "Connected", de: "Verbunden", ru: "Подключено", ar: "متصل", es: "Conectado", fr: "Connecté", az: "Qoşulub",
  },
  agentWinRemoteActive: {
    tr: "Uzak çalışma alanı açık", en: "Remote workspace open", de: "Remote-Arbeitsbereich geöffnet", ru: "Удалённое рабочее пространство открыто", ar: "مساحة العمل البعيدة مفتوحة", es: "Espacio de trabajo remoto abierto", fr: "Espace de travail distant ouvert", az: "Uzaq iş sahəsi açıqdır",
  },
  agentWinRemoteNone: {
    tr: "Kayıtlı sunucu yok.", en: "No saved servers.", de: "Keine gespeicherten Server.", ru: "Нет сохранённых серверов.", ar: "لا توجد خوادم محفوظة.", es: "No hay servidores guardados.", fr: "Aucun serveur enregistré.", az: "Saxlanmış server yoxdur.",
  },
  agentWinRemoteManage: {
    tr: "Bağlantıları yönet…", en: "Manage connections…", de: "Verbindungen verwalten…", ru: "Управление подключениями…", ar: "إدارة الاتصالات…", es: "Administrar conexiones…", fr: "Gérer les connexions…", az: "Bağlantıları idarə et…",
  },
  agentWinRemoteUnavail: {
    tr: "SSH bileşeni kullanılamıyor.", en: "The SSH component is unavailable.", de: "Die SSH-Komponente ist nicht verfügbar.", ru: "Компонент SSH недоступен.", ar: "مكوّن SSH غير متاح.", es: "El componente SSH no está disponible.", fr: "Le composant SSH est indisponible.", az: "SSH komponenti əlçatan deyil.",
  },
  agentWinRemoteHint: {
    tr: "Bağlanma, parola ve sunucu parmak izi onayı bu pencerede yapılır.", en: "Connecting, passwords and server fingerprint approval happen in this window.", de: "Verbinden, Passwörter und die Bestätigung des Server-Fingerabdrucks erfolgen in diesem Fenster.", ru: "Подключение, пароли и подтверждение отпечатка сервера выполняются в этом окне.", ar: "الاتصال وكلمات المرور وتأكيد بصمة الخادم تتم في هذه النافذة.", es: "La conexión, las contraseñas y la aprobación de la huella del servidor se hacen en esta ventana.", fr: "La connexion, les mots de passe et la validation de l'empreinte du serveur se font dans cette fenêtre.", az: "Qoşulma, parol və server barmaq izi təsdiqi bu pəncərədə aparılır.",
  },
  agentWinGitClean: {
    tr: "Temiz: tüm değişiklikler commit edildi.", en: "Clean: everything is committed.", de: "Sauber: alles ist committet.", ru: "Чисто: всё закоммичено.", ar: "نظيف: تم إيداع كل التغييرات.", es: "Limpio: todo está confirmado.", fr: "Propre : tout est commité.", az: "Təmiz: bütün dəyişikliklər commit edilib.",
  },
  agentWinGitDirty: {
    tr: "{n} dosya commit edilmedi", en: "{n} files not committed", de: "{n} Dateien nicht committet", ru: "Не закоммичено файлов: {n}", ar: "{n} ملفات غير مودعة", es: "{n} archivos sin confirmar", fr: "{n} fichiers non commités", az: "{n} fayl commit edilməyib",
  },
  agentWinGitStaged: {
    tr: "Commit için hazırlandı", en: "Staged for commit", de: "Für Commit vorgemerkt", ru: "Подготовлено к коммиту", ar: "جاهزة للإيداع", es: "Preparados para confirmar", fr: "Prêts à être commités", az: "Commit üçün hazırlanıb",
  },
  agentWinGitUnstaged: {
    tr: "Hazırlanmadı", en: "Not staged", de: "Nicht vorgemerkt", ru: "Не подготовлено", ar: "غير مجهّزة", es: "Sin preparar", fr: "Non préparés", az: "Hazırlanmayıb",
  },
  agentWinGitConflicts: {
    tr: "Çakışmalar", en: "Conflicts", de: "Konflikte", ru: "Конфликты", ar: "التعارضات", es: "Conflictos", fr: "Conflits", az: "Konfliktlər",
  },
  agentWinGitAhead: {
    tr: "{n} commit push edilmedi", en: "{n} commits not pushed", de: "{n} Commits nicht gepusht", ru: "Не отправлено коммитов: {n}", ar: "{n} إيداعات لم تُدفع", es: "{n} commits sin enviar", fr: "{n} commits non poussés", az: "{n} commit push edilməyib",
  },
  agentWinGitBehind: {
    tr: "{n} commit geride", en: "{n} commits behind", de: "{n} Commits zurück", ru: "Отстаёт на коммитов: {n}", ar: "متأخر بـ {n} إيداعات", es: "{n} commits por detrás", fr: "{n} commits de retard", az: "{n} commit geridə",
  },
  agentWinGitNoUpstream: {
    tr: "Uzak dal yok (henüz push edilmedi)", en: "No upstream branch (not pushed yet)", de: "Kein Upstream-Branch (noch nicht gepusht)", ru: "Нет удалённой ветки (ещё не отправлено)", ar: "لا يوجد فرع بعيد (لم يُدفع بعد)", es: "Sin rama remota (aún no enviado)", fr: "Pas de branche distante (pas encore poussé)", az: "Uzaq budaq yoxdur (hələ push edilməyib)",
  },
  agentWinGitSynced: {
    tr: "Uzak dalla eşit", en: "Up to date with remote", de: "Mit Remote synchron", ru: "Совпадает с удалённой веткой", ar: "مطابق للفرع البعيد", es: "Al día con el remoto", fr: "À jour avec le distant", az: "Uzaq budaqla eynidir",
  },
  agentWinGitRecent: {
    tr: "Son commitler", en: "Recent commits", de: "Letzte Commits", ru: "Последние коммиты", ar: "آخر الإيداعات", es: "Commits recientes", fr: "Derniers commits", az: "Son commitlər",
  },
  agentWinGitNotRepo: {
    tr: "Git deposu değil.", en: "Not a Git repository.", de: "Kein Git-Repository.", ru: "Не Git-репозиторий.", ar: "ليس مستودع Git.", es: "No es un repositorio Git.", fr: "Pas un dépôt Git.", az: "Git deposu deyil.",
  },
  agentWinStAdded: {
    tr: "Eklendi", en: "Added", de: "Hinzugefügt", ru: "Добавлен", ar: "مضاف", es: "Añadido", fr: "Ajouté", az: "Əlavə edildi",
  },
  agentWinStModified: {
    tr: "Değiştirildi", en: "Modified", de: "Geändert", ru: "Изменён", ar: "معدّل", es: "Modificado", fr: "Modifié", az: "Dəyişdirildi",
  },
  agentWinStDeleted: {
    tr: "Silindi", en: "Deleted", de: "Gelöscht", ru: "Удалён", ar: "محذوف", es: "Eliminado", fr: "Supprimé", az: "Silindi",
  },
  agentWinStRenamed: {
    tr: "Yeniden adlandırıldı", en: "Renamed", de: "Umbenannt", ru: "Переименован", ar: "أُعيدت تسميته", es: "Renombrado", fr: "Renommé", az: "Adı dəyişdirildi",
  },
  agentWinStUntracked: {
    tr: "Yeni (izlenmiyor)", en: "New (untracked)", de: "Neu (nicht verfolgt)", ru: "Новый (не отслеживается)", ar: "جديد (غير متتبَّع)", es: "Nuevo (sin seguimiento)", fr: "Nouveau (non suivi)", az: "Yeni (izlənmir)",
  },
  agentWinStConflict: {
    tr: "Çakışma", en: "Conflict", de: "Konflikt", ru: "Конфликт", ar: "تعارض", es: "Conflicto", fr: "Conflit", az: "Konflikt",
  },
  agentWinGitTotals: {
    tr: "{f} dosya · +{a} −{d} satır", en: "{f} files · +{a} −{d} lines", de: "{f} Dateien · +{a} −{d} Zeilen", ru: "Файлов: {f} · +{a} −{d} строк", ar: "{f} ملفات · +{a} −{d} سطر", es: "{f} archivos · +{a} −{d} líneas", fr: "{f} fichiers · +{a} −{d} lignes", az: "{f} fayl · +{a} −{d} sətir",
  },
  chatPrefTitle: {
    tr: "Sohbeti özelleştir", en: "Customize chat", de: "Chat anpassen", ru: "Настроить чат", ar: "تخصيص المحادثة", es: "Personalizar chat", fr: "Personnaliser le chat", az: "Söhbəti fərdiləşdir",
  },
  chatPrefReset: {
    tr: "Varsayılana dön", en: "Reset to default", de: "Zurücksetzen", ru: "Сбросить", ar: "إعادة الضبط", es: "Restablecer", fr: "Réinitialiser", az: "Susmaya qaytar",
  },
  chatPrefWidth: {
    tr: "Genişlik", en: "Width", de: "Breite", ru: "Ширина", ar: "العرض", es: "Ancho", fr: "Largeur", az: "Genişlik",
  },
  chatPrefSize: {
    tr: "Yazı boyutu", en: "Text size", de: "Schriftgröße", ru: "Размер текста", ar: "حجم النص", es: "Tamaño del texto", fr: "Taille du texte", az: "Mətn ölçüsü",
  },
  chatPrefDensity: {
    tr: "Aralık", en: "Spacing", de: "Abstand", ru: "Интервал", ar: "التباعد", es: "Espaciado", fr: "Espacement", az: "Aralıq",
  },
  chatPrefBubbles: {
    tr: "İleti biçimi", en: "Message style", de: "Nachrichtenstil", ru: "Стиль сообщений", ar: "نمط الرسائل", es: "Estilo de mensajes", fr: "Style des messages", az: "Mesaj stili",
  },
  chatPrefAccent: {
    tr: "Vurgu rengi", en: "Accent color", de: "Akzentfarbe", ru: "Цвет акцента", ar: "لون التمييز", es: "Color de acento", fr: "Couleur d'accent", az: "Vurğu rəngi",
  },
  chatPrefCozy: {
    tr: "Dar", en: "Narrow", de: "Schmal", ru: "Узкая", ar: "ضيقة", es: "Estrecho", fr: "Étroit", az: "Dar",
  },
  chatPrefWide: {
    tr: "Geniş", en: "Wide", de: "Breit", ru: "Широкая", ar: "عريض", es: "Ancho", fr: "Large", az: "Geniş",
  },
  chatPrefFull: {
    tr: "Tam", en: "Full", de: "Voll", ru: "Полная", ar: "كامل", es: "Completo", fr: "Pleine", az: "Tam",
  },
  chatPrefCompact: {
    tr: "Sıkı", en: "Tight", de: "Eng", ru: "Плотно", ar: "مضغوط", es: "Compacto", fr: "Serré", az: "Sıx",
  },
  chatPrefRoomy: {
    tr: "Ferah", en: "Airy", de: "Luftig", ru: "Свободно", ar: "واسع", es: "Amplio", fr: "Aéré", az: "Geniş",
  },
  chatPrefSoft: {
    tr: "Balon", en: "Bubble", de: "Blase", ru: "Пузырь", ar: "فقاعة", es: "Burbuja", fr: "Bulle", az: "Balon",
  },
  chatPrefFlat: {
    tr: "Düz", en: "Flat", de: "Flach", ru: "Плоский", ar: "مسطّح", es: "Plano", fr: "Plat", az: "Düz",
  },
  chatPrefNormal: {
    tr: "Normal", en: "Normal", de: "Normal", ru: "Обычно", ar: "عادي", es: "Normal", fr: "Normal", az: "Normal",
  },
  agentWinTermMore: {
    tr: "Diğer işlemler", en: "More actions", de: "Weitere Aktionen", ru: "Ещё", ar: "المزيد", es: "Más acciones", fr: "Plus d’actions", az: "Daha çox əməliyyat",
  },
  agentWinTermPrevCmd: {
    tr: "Önceki komuta kaydır", en: "Scroll to Previous Command", de: "Zum vorherigen Befehl scrollen", ru: "К предыдущей команде", ar: "التمرير إلى الأمر السابق", es: "Ir al comando anterior", fr: "Aller à la commande précédente", az: "Əvvəlki komandaya sürüşdür",
  },
  agentWinTermNextCmd: {
    tr: "Sonraki komuta kaydır", en: "Scroll to Next Command", de: "Zum nächsten Befehl scrollen", ru: "К следующей команде", ar: "التمرير إلى الأمر التالي", es: "Ir al comando siguiente", fr: "Aller à la commande suivante", az: "Növbəti komandaya sürüşdür",
  },
  agentWinTermClear: {
    tr: "Terminali temizle", en: "Clear Terminal", de: "Terminal leeren", ru: "Очистить терминал", ar: "مسح الطرفية", es: "Borrar terminal", fr: "Effacer le terminal", az: "Terminalı təmizlə",
  },
  agentWinTermRunFile: {
    tr: "Etkin dosyayı çalıştır", en: "Run Active File", de: "Aktive Datei ausführen", ru: "Запустить активный файл", ar: "تشغيل الملف النشط", es: "Ejecutar archivo activo", fr: "Exécuter le fichier actif", az: "Aktiv faylı işlət",
  },
  agentWinTermRunSel: {
    tr: "Seçili metni çalıştır", en: "Run Selected Text", de: "Ausgewählten Text ausführen", ru: "Выполнить выделенный текст", ar: "تشغيل النص المحدد", es: "Ejecutar texto seleccionado", fr: "Exécuter le texte sélectionné", az: "Seçilmiş mətni işlət",
  },
  agentWinTermDictStart: {
    tr: "Dikteyi başlat", en: "Start Dictation", de: "Diktat starten", ru: "Начать диктовку", ar: "بدء الإملاء", es: "Iniciar dictado", fr: "Démarrer la dictée", az: "Diktəyə başla",
  },
  agentWinTermDictStop: {
    tr: "Dikteyi durdur", en: "Stop Dictation", de: "Diktat beenden", ru: "Остановить диктовку", ar: "إيقاف الإملاء", es: "Detener dictado", fr: "Arrêter la dictée", az: "Diktəni dayandır",
  },
  agentWinTermRecentDir: {
    tr: "Son klasöre git…", en: "Go to Recent Directory…", de: "Zu zuletzt verwendetem Ordner…", ru: "Перейти в недавнюю папку…", ar: "الانتقال إلى مجلد حديث…", es: "Ir a directorio reciente…", fr: "Aller au dossier récent…", az: "Son qovluğa keç…",
  },
  agentWinTermRecentCmd: {
    tr: "Son komutu çalıştır…", en: "Run Recent Command…", de: "Letzten Befehl ausführen…", ru: "Выполнить недавнюю команду…", ar: "تشغيل أمر حديث…", es: "Ejecutar comando reciente…", fr: "Exécuter la commande récente…", az: "Son komandanı işlət…",
  },
  agentWinTermNoFile: {
    tr: "Çalıştırılabilir etkin dosya yok (editörde bir dosya açık olmalı)", en: "No runnable active file (open a file in the editor)", de: "Keine ausführbare aktive Datei (Datei im Editor öffnen)", ru: "Нет активного файла для запуска (откройте файл в редакторе)", ar: "لا يوجد ملف نشط قابل للتشغيل (افتح ملفًا في المحرر)", es: "No hay archivo activo ejecutable (abre un archivo en el editor)", fr: "Aucun fichier actif exécutable (ouvrez un fichier dans l’éditeur)", az: "İşlədilə bilən aktiv fayl yoxdur (redaktorda fayl açın)",
  },
  agentWinTermNoSel: {
    tr: "Terminalde metin seçili değil", en: "No text selected in the terminal", de: "Kein Text im Terminal ausgewählt", ru: "В терминале нет выделенного текста", ar: "لا يوجد نص محدد في الطرفية", es: "No hay texto seleccionado en el terminal", fr: "Aucun texte sélectionné dans le terminal", az: "Terminalda seçilmiş mətn yoxdur",
  },
  agentWinTermNoMic: {
    tr: "Dikte yalnız masaüstü uygulamasında", en: "Dictation is desktop app only", de: "Diktat nur in der Desktop-App", ru: "Диктовка только в настольном приложении", ar: "الإملاء متاح في تطبيق سطح المكتب فقط", es: "Dictado solo en la app de escritorio", fr: "Dictée uniquement dans l’application de bureau", az: "Diktə yalnız masaüstü tətbiqində",
  },
  agentWinTermNoTerm: {
    tr: "Açık terminal yok", en: "No open terminal", de: "Kein offenes Terminal", ru: "Нет открытого терминала", ar: "لا توجد طرفية مفتوحة", es: "No hay terminal abierto", fr: "Aucun terminal ouvert", az: "Açıq terminal yoxdur",
  },
  agentWinTermNoRecent: {
    tr: "Kayıt yok", en: "Nothing recent", de: "Nichts Neues", ru: "Пока пусто", ar: "لا شيء حديث", es: "Nada reciente", fr: "Rien de récent", az: "Qeyd yoxdur",
  },
  agentWinTermDockSide: {
    tr: "Yana al", en: "Move to side", de: "Seitlich andocken", ru: "Переместить вбок", ar: "نقل إلى الجانب", es: "Mover al lateral", fr: "Placer sur le côté", az: "Yana keçir",
  },
  agentWinTermDockBottom: {
    tr: "Alta al", en: "Move to bottom", de: "Nach unten andocken", ru: "Переместить вниз", ar: "نقل إلى الأسفل", es: "Mover abajo", fr: "Placer en bas", az: "Aşağı keçir",
  },
  agentWinRepoFiles: {
    tr: "Dosyalar", en: "Files", de: "Dateien", ru: "Файлы", ar: "الملفات", es: "Archivos", fr: "Fichiers", az: "Fayllar",
  },
  agentWinRepoCommits: {
    tr: "Değişiklikler", en: "Changes", de: "Änderungen", ru: "Изменения", ar: "التغييرات", es: "Cambios", fr: "Modifications", az: "Dəyişikliklər",
  },
  agentWinRepoClone: {
    tr: "Klonla ve aç", en: "Clone and open", de: "Klonen und öffnen", ru: "Клонировать и открыть", ar: "استنساخ وفتح", es: "Clonar y abrir", fr: "Cloner et ouvrir", az: "Klonla və aç",
  },
  agentWinRepoCut: {
    tr: "Depo çok büyük, liste kısaltıldı", en: "Large repo, list truncated", de: "Großes Repo, Liste gekürzt", ru: "Репозиторий большой, список сокращён", ar: "المستودع كبير، تم اختصار القائمة", es: "Repo grande, lista recortada", fr: "Dépôt volumineux, liste tronquée", az: "Depo böyükdür, siyahı qısaldıldı",
  },
  agentWinRepoErr: {
    tr: "Depo içeriği okunamadı", en: "Could not read the repository", de: "Repository konnte nicht gelesen werden", ru: "Не удалось прочитать репозиторий", ar: "تعذّرت قراءة المستودع", es: "No se pudo leer el repositorio", fr: "Impossible de lire le dépôt", az: "Depo oxunmadı",
  },
  agentWinRepoEmpty: {
    tr: "Depo boş", en: "Repository is empty", de: "Repository ist leer", ru: "Репозиторий пуст", ar: "المستودع فارغ", es: "El repositorio está vacío", fr: "Le dépôt est vide", az: "Depo boşdur",
  },
  agentWinRepoClose: {
    tr: "Depo görünümünü kapat", en: "Close repository view", de: "Repository-Ansicht schließen", ru: "Закрыть просмотр репозитория", ar: "إغلاق عرض المستودع", es: "Cerrar vista del repositorio", fr: "Fermer la vue du dépôt", az: "Depo görünüşünü bağla",
  },
  agentWinRepoOpenGh: {
    tr: "GitHub'da aç", en: "Open on GitHub", de: "Auf GitHub öffnen", ru: "Открыть на GitHub", ar: "افتح على GitHub", es: "Abrir en GitHub", fr: "Ouvrir sur GitHub", az: "GitHub-da aç",
  },
} satisfies Record<string, Dict>;

export type AgentWinTextKey = keyof typeof AGENT_WIN_TEXT;

registerTexts(AGENT_WIN_TEXT);
