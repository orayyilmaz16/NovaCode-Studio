// Bağlayıcılar sayfası metinleri (8 dil). Sayfa ile birlikte gecikmeli yüklenir.
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const CONNECTORS_TEXT = {
  cnTitle: {
    tr: "Bağlayıcılar", en: "Connectors", de: "Konnektoren", ru: "Коннекторы", ar: "الموصّلات", es: "Conectores", fr: "Connecteurs", az: "Konnektorlar",
  },
  cnSub: {
    tr: "Ajanı gerçek uygulamalara canlı bağla: bağlanınca ajan o uygulamanın araçlarını kullanabilir.", en: "Connect the agent live to real apps: once connected, the agent can use their tools.", de: "Verbinde den Agenten live mit echten Apps: nach der Verbindung kann er deren Tools nutzen.", ru: "Подключи агента к реальным приложениям: после подключения он сможет использовать их инструменты.", ar: "اربط الوكيل مباشرةً بتطبيقات حقيقية: بعد الاتصال يستطيع استخدام أدواتها.", es: "Conecta el agente en vivo a apps reales: una vez conectado, podrá usar sus herramientas.", fr: "Connecte l'agent en direct à de vraies applications : une fois connecté, il pourra utiliser leurs outils.", az: "Agenti real tətbiqlərə canlı qoş: qoşulduqdan sonra onların alətlərindən istifadə edə bilər.",
  },
  cnTabConn: {
    tr: "Bağlayıcılar", en: "Connectors", de: "Konnektoren", ru: "Коннекторы", ar: "الموصّلات", es: "Conectores", fr: "Connecteurs", az: "Konnektorlar",
  },
  cnTabPlg: {
    tr: "Plugin'ler", en: "Plugins", de: "Plugins", ru: "Плагины", ar: "الإضافات", es: "Plugins", fr: "Plugins", az: "Plaginlər",
  },
  cnSearch: {
    tr: "Bağlayıcı ara", en: "Search connectors", de: "Konnektoren suchen", ru: "Поиск коннекторов", ar: "ابحث في الموصّلات", es: "Buscar conectores", fr: "Rechercher des connecteurs", az: "Konnektor axtar",
  },
  cnCats: {
    tr: "Kategoriler", en: "Categories", de: "Kategorien", ru: "Категории", ar: "الفئات", es: "Categorías", fr: "Catégories", az: "Kateqoriyalar",
  },
  cnCatAll: {
    tr: "Tümü", en: "All", de: "Alle", ru: "Все", ar: "الكل", es: "Todos", fr: "Tous", az: "Hamısı",
  },
  cnCatOn: {
    tr: "Bağlı", en: "Connected", de: "Verbunden", ru: "Подключено", ar: "متصل", es: "Conectados", fr: "Connectés", az: "Qoşulu",
  },
  cnCatDev: {
    tr: "Geliştirme", en: "Development", de: "Entwicklung", ru: "Разработка", ar: "التطوير", es: "Desarrollo", fr: "Développement", az: "Hazırlama",
  },
  cnCatWork: {
    tr: "İş ve görevler", en: "Work & tasks", de: "Arbeit & Aufgaben", ru: "Работа и задачи", ar: "العمل والمهام", es: "Trabajo y tareas", fr: "Travail et tâches", az: "İş və tapşırıqlar",
  },
  cnCatData: {
    tr: "Veri ve izleme", en: "Data & monitoring", de: "Daten & Monitoring", ru: "Данные и мониторинг", ar: "البيانات والمراقبة", es: "Datos y monitoreo", fr: "Données et supervision", az: "Data və monitorinq",
  },
  cnCatDesign: {
    tr: "Tasarım", en: "Design", de: "Design", ru: "Дизайн", ar: "التصميم", es: "Diseño", fr: "Design", az: "Dizayn",
  },
  cnCatFinance: {
    tr: "Ödeme", en: "Payments", de: "Zahlungen", ru: "Платежи", ar: "المدفوعات", es: "Pagos", fr: "Paiements", az: "Ödəniş",
  },
  cnCatAi: {
    tr: "Yapay zekâ", en: "AI", de: "KI", ru: "ИИ", ar: "الذكاء الاصطناعي", es: "IA", fr: "IA", az: "Süni intellekt",
  },
  cnCatCustom: {
    tr: "Özel", en: "Custom", de: "Benutzerdefiniert", ru: "Свои", ar: "مخصص", es: "Personalizado", fr: "Personnalisé", az: "Fərdi",
  },
  cnConnect: {
    tr: "Bağlan", en: "Connect", de: "Verbinden", ru: "Подключить", ar: "اتصال", es: "Conectar", fr: "Connecter", az: "Qoşul",
  },
  cnConnecting: {
    tr: "Bağlanıyor…", en: "Connecting…", de: "Verbinde…", ru: "Подключение…", ar: "جارٍ الاتصال…", es: "Conectando…", fr: "Connexion…", az: "Qoşulur…",
  },
  cnSignIn: {
    tr: "Giriş yap", en: "Sign in", de: "Anmelden", ru: "Войти", ar: "تسجيل الدخول", es: "Iniciar sesión", fr: "Se connecter", az: "Daxil ol",
  },
  cnConnected: {
    tr: "Bağlı", en: "Connected", de: "Verbunden", ru: "Подключено", ar: "متصل", es: "Conectado", fr: "Connecté", az: "Qoşulub",
  },
  cnRetry: {
    tr: "Yeniden dene", en: "Retry", de: "Erneut versuchen", ru: "Повторить", ar: "أعد المحاولة", es: "Reintentar", fr: "Réessayer", az: "Yenidən sına",
  },
  cnDisconnect: {
    tr: "Bağlantıyı kes", en: "Disconnect", de: "Trennen", ru: "Отключить", ar: "قطع الاتصال", es: "Desconectar", fr: "Déconnecter", az: "Bağlantını kəs",
  },
  cnAddCustom: {
    tr: "Özel bağlayıcı ekle", en: "Add custom connector", de: "Eigenen Konnektor hinzufügen", ru: "Добавить свой коннектор", ar: "إضافة موصّل مخصص", es: "Añadir conector personalizado", fr: "Ajouter un connecteur personnalisé", az: "Fərdi konnektor əlavə et",
  },
  cnName: {
    tr: "Ad", en: "Name", de: "Name", ru: "Имя", ar: "الاسم", es: "Nombre", fr: "Nom", az: "Ad",
  },
  cnUrl: {
    tr: "Adres (https)", en: "Address (https)", de: "Adresse (https)", ru: "Адрес (https)", ar: "العنوان (https)", es: "Dirección (https)", fr: "Adresse (https)", az: "Ünvan (https)",
  },
  cnAdd: {
    tr: "Ekle", en: "Add", de: "Hinzufügen", ru: "Добавить", ar: "إضافة", es: "Añadir", fr: "Ajouter", az: "Əlavə et",
  },
  cnNone: {
    tr: "Eşleşen bağlayıcı yok", en: "No matching connectors", de: "Keine passenden Konnektoren", ru: "Нет подходящих коннекторов", ar: "لا توجد موصّلات مطابقة", es: "Sin conectores coincidentes", fr: "Aucun connecteur correspondant", az: "Uyğun konnektor yoxdur",
  },
  cnPrivacy: {
    tr: "Bağlayınca araç çağrıları ve yanıtları o hizmete gider (yurt dışında olabilir). Değiştiren araçlar her seferinde onayını ister. Çıkış yapınca erişim silinir.", en: "When connected, tool calls and responses go to that service (possibly abroad). Tools that change data ask for your approval each time. Disconnecting removes access.", de: "Nach dem Verbinden gehen Tool-Aufrufe und Antworten an diesen Dienst (ggf. ins Ausland). Ändernde Tools fragen jedes Mal nach deiner Zustimmung. Trennen entfernt den Zugriff.", ru: "После подключения вызовы инструментов и ответы уходят в этот сервис (возможно, за границу). Инструменты, меняющие данные, каждый раз просят подтверждения. Отключение удаляет доступ.", ar: "عند الاتصال تذهب استدعاءات الأدوات وردودها إلى تلك الخدمة (وربما خارج البلاد). تطلب الأدوات المعدِّلة موافقتك في كل مرة. قطع الاتصال يزيل الوصول.", es: "Al conectar, las llamadas a herramientas y sus respuestas van a ese servicio (posiblemente al extranjero). Las herramientas que modifican datos piden tu aprobación cada vez. Desconectar elimina el acceso.", fr: "Une fois connecté, les appels d'outils et les réponses vont à ce service (éventuellement à l'étranger). Les outils qui modifient des données demandent ton accord à chaque fois. Se déconnecter supprime l'accès.", az: "Qoşulduqda alət çağırışları və cavablar həmin xidmətə gedir (xaricdə ola bilər). Məlumatı dəyişən alətlər hər dəfə təsdiqini istəyir. Bağlantını kəsmək girişi silir.",
  },
  cnDesktopOnly: {
    tr: "Bağlayıcılar yalnız masaüstü uygulamasında çalışır.", en: "Connectors only work in the desktop app.", de: "Konnektoren funktionieren nur in der Desktop-App.", ru: "Коннекторы работают только в десктопном приложении.", ar: "تعمل الموصّلات في تطبيق سطح المكتب فقط.", es: "Los conectores solo funcionan en la app de escritorio.", fr: "Les connecteurs ne fonctionnent que dans l'application de bureau.", az: "Konnektorlar yalnız masaüstü tətbiqində işləyir.",
  },
  cnErrJson: {
    tr: "Yapılandırma dosyası bozuk: Ayarlar → MCP'den düzelt", en: "Config file is invalid: fix it in Settings → MCP", de: "Konfigurationsdatei ist ungültig: unter Einstellungen → MCP korrigieren", ru: "Файл конфигурации повреждён: исправь в Настройки → MCP", ar: "ملف الإعداد غير صالح: أصلحه من الإعدادات ← MCP", es: "El archivo de configuración no es válido: corrígelo en Ajustes → MCP", fr: "Le fichier de configuration est invalide : corrige-le dans Réglages → MCP", az: "Konfiqurasiya faylı yararsızdır: Ayarlar → MCP-də düzəlt",
  },
  cnErrExists: {
    tr: "Bu ad zaten kullanılıyor", en: "This name is already in use", de: "Dieser Name wird bereits verwendet", ru: "Это имя уже используется", ar: "هذا الاسم مستخدم بالفعل", es: "Este nombre ya está en uso", fr: "Ce nom est déjà utilisé", az: "Bu ad artıq istifadədədir",
  },
  cnErrUrl: {
    tr: "Adres geçersiz: https ile başlamalı", en: "Invalid address: must start with https", de: "Ungültige Adresse: muss mit https beginnen", ru: "Неверный адрес: должен начинаться с https", ar: "عنوان غير صالح: يجب أن يبدأ بـ https", es: "Dirección no válida: debe empezar por https", fr: "Adresse invalide : doit commencer par https", az: "Ünvan yanlışdır: https ilə başlamalıdır",
  },
  cnErrName: {
    tr: "Ad geçersiz (harf, rakam, . _ -; en çok 40)", en: "Invalid name (letters, digits, . _ -; max 40)", de: "Ungültiger Name (Buchstaben, Ziffern, . _ -; max. 40)", ru: "Неверное имя (буквы, цифры, . _ -; до 40)", ar: "اسم غير صالح (أحرف وأرقام . _ - ؛ حتى 40)", es: "Nombre no válido (letras, dígitos, . _ -; máx. 40)", fr: "Nom invalide (lettres, chiffres, . _ - ; 40 max)", az: "Ad yararsızdır (hərf, rəqəm, . _ -; ən çox 40)",
  },
  cnErrFail: {
    tr: "Bağlanılamadı", en: "Could not connect", de: "Verbindung fehlgeschlagen", ru: "Не удалось подключиться", ar: "تعذّر الاتصال", es: "No se pudo conectar", fr: "Connexion impossible", az: "Qoşulmaq alınmadı",
  },
  cnPlgTitle: {
    tr: "Claude uyumlu plugin klasörü", en: "Claude-compatible plugin folder", de: "Claude-kompatibler Plugin-Ordner", ru: "Папка плагина, совместимого с Claude", ar: "مجلد إضافة متوافق مع Claude", es: "Carpeta de plugin compatible con Claude", fr: "Dossier de plugin compatible Claude", az: "Claude ilə uyğun plagin qovluğu",
  },
  cnPlgHint: {
    tr: "Klasördeki .claude-plugin/plugin.json okunur; içindeki uzak (https) MCP sunucuları bağlayıcı olarak eklenir. Yerel komutlar ve gizli değer taşıyanlar eklenmez.", en: "The folder's .claude-plugin/plugin.json is read; its remote (https) MCP servers are added as connectors. Local commands and servers holding secrets are not added.", de: "Die .claude-plugin/plugin.json des Ordners wird gelesen; die Remote-MCP-Server (https) werden als Konnektoren hinzugefügt. Lokale Befehle und Server mit Geheimnissen werden nicht hinzugefügt.", ru: "Читается .claude-plugin/plugin.json из папки; удалённые MCP-серверы (https) добавляются как коннекторы. Локальные команды и серверы с секретами не добавляются.", ar: "تُقرأ .claude-plugin/plugin.json في المجلد؛ وتُضاف خوادم MCP البعيدة (https) كموصّلات. لا تُضاف الأوامر المحلية ولا الخوادم التي تحتوي أسراراً.", es: "Se lee .claude-plugin/plugin.json de la carpeta; sus servidores MCP remotos (https) se añaden como conectores. No se añaden comandos locales ni servidores con secretos.", fr: "Le fichier .claude-plugin/plugin.json du dossier est lu ; ses serveurs MCP distants (https) sont ajoutés comme connecteurs. Les commandes locales et serveurs avec secrets ne sont pas ajoutés.", az: "Qovluqdakı .claude-plugin/plugin.json oxunur; uzaq (https) MCP serverləri konnektor kimi əlavə olunur. Yerli əmrlər və sirr daşıyan serverlər əlavə olunmur.",
  },
  cnPlgPick: {
    tr: "Klasör seç ve tara", en: "Choose folder and scan", de: "Ordner wählen und scannen", ru: "Выбрать папку и сканировать", ar: "اختر مجلداً وافحصه", es: "Elegir carpeta y escanear", fr: "Choisir un dossier et analyser", az: "Qovluq seç və tara",
  },
  cnPlgAdd: {
    tr: "{n} sunucuyu ekle", en: "Add {n} server(s)", de: "{n} Server hinzufügen", ru: "Добавить серверов: {n}", ar: "إضافة {n} خادم", es: "Añadir {n} servidor(es)", fr: "Ajouter {n} serveur(s)", az: "{n} serveri əlavə et",
  },
  cnPlgAdded: {
    tr: "{n} sunucu eklendi; Bağlayıcılar sekmesinden bağlan", en: "{n} server(s) added; connect them in the Connectors tab", de: "{n} Server hinzugefügt; im Tab Konnektoren verbinden", ru: "Добавлено серверов: {n}; подключи их на вкладке «Коннекторы»", ar: "تمت إضافة {n} خادم؛ اتصل بها من تبويب الموصّلات", es: "{n} servidor(es) añadido(s); conéctalos en la pestaña Conectores", fr: "{n} serveur(s) ajouté(s) ; connecte-les dans l'onglet Connecteurs", az: "{n} server əlavə olundu; Konnektorlar tabından qoşul",
  },
  cnPlgEmpty: {
    tr: "Eklenebilir uzak sunucu yok", en: "No remote servers to add", de: "Keine Remote-Server zum Hinzufügen", ru: "Нет удалённых серверов для добавления", ar: "لا توجد خوادم بعيدة للإضافة", es: "No hay servidores remotos que añadir", fr: "Aucun serveur distant à ajouter", az: "Əlavə ediləcək uzaq server yoxdur",
  },
  cnPlgNo: {
    tr: "Bu klasörde .claude-plugin/plugin.json yok", en: "No .claude-plugin/plugin.json in this folder", de: "Keine .claude-plugin/plugin.json in diesem Ordner", ru: "В этой папке нет .claude-plugin/plugin.json", ar: "لا يوجد .claude-plugin/plugin.json في هذا المجلد", es: "No hay .claude-plugin/plugin.json en esta carpeta", fr: "Pas de .claude-plugin/plugin.json dans ce dossier", az: "Bu qovluqda .claude-plugin/plugin.json yoxdur",
  },
  cnPlgErr: {
    tr: "Plugin okunamadı", en: "Could not read the plugin", de: "Plugin konnte nicht gelesen werden", ru: "Не удалось прочитать плагин", ar: "تعذّرت قراءة الإضافة", es: "No se pudo leer el plugin", fr: "Impossible de lire le plugin", az: "Plagin oxuna bilmədi",
  },
  cnSkipCommand: {
    tr: "yerel komut, eklenmez", en: "local command, not added", de: "lokaler Befehl, nicht hinzugefügt", ru: "локальная команда, не добавлена", ar: "أمر محلي، لم يُضف", es: "comando local, no se añade", fr: "commande locale, non ajoutée", az: "yerli əmr, əlavə olunmur",
  },
  cnSkipSecrets: {
    tr: "gizli değer içeriyor, eklenmez", en: "contains secrets, not added", de: "enthält Geheimnisse, nicht hinzugefügt", ru: "содержит секреты, не добавлен", ar: "يحتوي على أسرار، لم يُضف", es: "contiene secretos, no se añade", fr: "contient des secrets, non ajouté", az: "sirr daşıyır, əlavə olunmur",
  },
  cnSkipUrl: {
    tr: "adres https değil ya da geçersiz", en: "address is not https or invalid", de: "Adresse ist nicht https oder ungültig", ru: "адрес не https или неверный", ar: "العنوان ليس https أو غير صالح", es: "la dirección no es https o no es válida", fr: "l'adresse n'est pas https ou invalide", az: "ünvan https deyil və ya yanlışdır",
  },
  cnSkipShape: {
    tr: "geçersiz tanım", en: "invalid definition", de: "ungültige Definition", ru: "неверное описание", ar: "تعريف غير صالح", es: "definición no válida", fr: "définition invalide", az: "yanlış təsvir",
  },
} satisfies Record<string, Dict>;

export type ConnectorsTextKey = keyof typeof CONNECTORS_TEXT;

registerTexts(CONNECTORS_TEXT);
