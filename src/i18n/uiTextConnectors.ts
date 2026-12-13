// Bağlayıcılar ve eklentiler penceresi metinleri (8 dil). Pencere ile birlikte gecikmeli yüklenir.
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
    tr: "Eklentiler", en: "Plugins", de: "Plugins", ru: "Плагины", ar: "الإضافات", es: "Plugins", fr: "Plugins", az: "Plaginlər",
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
  cnSignInFail: {
    tr: "Giriş tamamlanamadı. Tarayıcıda izin verdiğinden emin ol, sonra tekrar dene.", en: "Sign-in did not finish. Make sure you allowed access in the browser, then try again.", de: "Anmeldung nicht abgeschlossen. Prüfe, ob du den Zugriff im Browser erlaubt hast, und versuche es erneut.", ru: "Вход не завершён. Убедись, что ты разрешил доступ в браузере, и попробуй снова.", ar: "لم يكتمل تسجيل الدخول. تأكد من السماح بالوصول في المتصفح ثم حاول مرة أخرى.", es: "No se completó el inicio de sesión. Comprueba que permitiste el acceso en el navegador e inténtalo de nuevo.", fr: "La connexion n'a pas abouti. Vérifie que tu as autorisé l'accès dans le navigateur, puis réessaie.", az: "Giriş tamamlanmadı. Brauzerdə icazə verdiyinə əmin ol, sonra yenidən cəhd et.",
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
  cnPlgAdd: {
    tr: "{n} sunucuyu ekle", en: "Add {n} server(s)", de: "{n} Server hinzufügen", ru: "Добавить серверов: {n}", ar: "إضافة {n} خادم", es: "Añadir {n} servidor(es)", fr: "Ajouter {n} serveur(s)", az: "{n} serveri əlavə et",
  },
  cnPlgAdded: {
    tr: "{n} sunucu eklendi; Bağlayıcılar sekmesinden bağlan", en: "{n} server(s) added; connect them in the Connectors tab", de: "{n} Server hinzugefügt; im Tab Konnektoren verbinden", ru: "Добавлено серверов: {n}; подключи их на вкладке «Коннекторы»", ar: "تمت إضافة {n} خادم؛ اتصل بها من تبويب الموصّلات", es: "{n} servidor(es) añadido(s); conéctalos en la pestaña Conectores", fr: "{n} serveur(s) ajouté(s) ; connecte-les dans l'onglet Connecteurs", az: "{n} server əlavə olundu; Konnektorlar tabından qoşul",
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
  cnWinTitle: {
    tr: "Bağlayıcılar ve eklentiler", en: "Connectors & plugins", de: "Konnektoren & Plugins", ru: "Коннекторы и плагины", ar: "الموصّلات والإضافات", es: "Conectores y plugins", fr: "Connecteurs et plugins", az: "Konnektorlar və plaginlər",
  },
  cnSubPlg: {
    tr: "Claude uyumlu pazaryerlerinden canlı gelen eklentiler; uzak MCP sunucuları bağlayıcı olarak eklenir.", en: "Plugins streamed live from Claude-compatible marketplaces; their remote MCP servers are added as connectors.", de: "Live aus Claude-kompatiblen Marktplätzen geladene Plugins; deren Remote-MCP-Server werden als Konnektoren hinzugefügt.", ru: "Плагины, загружаемые в реальном времени из совместимых с Claude маркетплейсов; их удалённые MCP-серверы добавляются как коннекторы.", ar: "إضافات تُجلب مباشرةً من أسواق متوافقة مع Claude؛ وتُضاف خوادم MCP البعيدة الخاصة بها كموصّلات.", es: "Plugins cargados en vivo desde marketplaces compatibles con Claude; sus servidores MCP remotos se añaden como conectores.", fr: "Plugins chargés en direct depuis des marketplaces compatibles Claude ; leurs serveurs MCP distants sont ajoutés comme connecteurs.", az: "Claude ilə uyğun marketplace-lərdən canlı gələn plaginlər; onların uzaq MCP serverləri konnektor kimi əlavə olunur.",
  },
  cnSearchPlg: {
    tr: "Eklenti ara", en: "Search plugins", de: "Plugins suchen", ru: "Поиск плагинов", ar: "ابحث في الإضافات", es: "Buscar plugins", fr: "Rechercher des plugins", az: "Plagin axtar",
  },
  cnMarket: {
    tr: "Pazaryeri", en: "Marketplace", de: "Marktplatz", ru: "Маркетплейс", ar: "السوق", es: "Marketplace", fr: "Marketplace", az: "Marketplace",
  },
  cnMarketAdd: {
    tr: "Pazaryeri ekle (sahip/depo)", en: "Add marketplace (owner/repo)", de: "Marktplatz hinzufügen (Inhaber/Repo)", ru: "Добавить маркетплейс (владелец/репозиторий)", ar: "إضافة سوق (المالك/المستودع)", es: "Añadir marketplace (propietario/repo)", fr: "Ajouter un marketplace (propriétaire/dépôt)", az: "Marketplace əlavə et (sahib/depo)",
  },
  cnMarketBad: {
    tr: "Geçersiz: sahip/depo biçiminde yaz", en: "Invalid: use the owner/repo format", de: "Ungültig: im Format Inhaber/Repo eingeben", ru: "Неверно: используй формат владелец/репозиторий", ar: "غير صالح: اكتب بصيغة المالك/المستودع", es: "No válido: usa el formato propietario/repo", fr: "Invalide : utilise le format propriétaire/dépôt", az: "Yanlışdır: sahib/depo formatında yaz",
  },
  cnMarketErr: {
    tr: "Pazaryeri okunamadı: depo yok, .claude-plugin/marketplace.json yok ya da GitHub istek sınırı doldu", en: "Could not read the marketplace: no such repo, no .claude-plugin/marketplace.json, or GitHub's rate limit was reached", de: "Marktplatz nicht lesbar: Repo fehlt, keine .claude-plugin/marketplace.json oder GitHub-Limit erreicht", ru: "Не удалось прочитать маркетплейс: нет репозитория, нет .claude-plugin/marketplace.json или исчерпан лимит GitHub", ar: "تعذّرت قراءة السوق: لا يوجد المستودع أو الملف .claude-plugin/marketplace.json أو بلغ حد طلبات GitHub", es: "No se pudo leer el marketplace: el repo no existe, falta .claude-plugin/marketplace.json o se alcanzó el límite de GitHub", fr: "Impossible de lire le marketplace : dépôt absent, pas de .claude-plugin/marketplace.json ou limite GitHub atteinte", az: "Marketplace oxuna bilmədi: depo yoxdur, .claude-plugin/marketplace.json yoxdur və ya GitHub limiti dolub",
  },
  cnMarketRemove: {
    tr: "Pazaryerini kaldır", en: "Remove marketplace", de: "Marktplatz entfernen", ru: "Удалить маркетплейс", ar: "إزالة السوق", es: "Quitar marketplace", fr: "Retirer le marketplace", az: "Marketplace-i sil",
  },
  cnMore: {
    tr: "Daha fazla göster", en: "Show more", de: "Mehr anzeigen", ru: "Показать ещё", ar: "عرض المزيد", es: "Mostrar más", fr: "Afficher plus", az: "Daha çox göstər",
  },
  cnAddPlg: {
    tr: "Ekle", en: "Add", de: "Hinzufügen", ru: "Добавить", ar: "إضافة", es: "Añadir", fr: "Ajouter", az: "Əlavə et",
  },
  cnAdded: {
    tr: "Eklendi", en: "Added", de: "Hinzugefügt", ru: "Добавлено", ar: "تمت الإضافة", es: "Añadido", fr: "Ajouté", az: "Əlavə olunub",
  },
  cnResolving: {
    tr: "Kontrol ediliyor…", en: "Checking…", de: "Prüfe…", ru: "Проверка…", ar: "جارٍ الفحص…", es: "Comprobando…", fr: "Vérification…", az: "Yoxlanılır…",
  },
  cnPlgNoServers: {
    tr: "Bu eklenti uzak MCP sunucusu içermiyor. Komut, beceri ve kanca eklentileri bu uygulamada kullanılamaz.", en: "This plugin has no remote MCP server. Command, skill and hook plugins can't be used in this app.", de: "Dieses Plugin enthält keinen Remote-MCP-Server. Befehls-, Skill- und Hook-Plugins sind in dieser App nicht nutzbar.", ru: "В этом плагине нет удалённого MCP-сервера. Плагины с командами, навыками и хуками в этом приложении недоступны.", ar: "لا تحتوي هذه الإضافة على خادم MCP بعيد. لا يمكن استخدام إضافات الأوامر والمهارات والخطافات في هذا التطبيق.", es: "Este plugin no incluye un servidor MCP remoto. Los plugins de comandos, skills y hooks no se pueden usar en esta app.", fr: "Ce plugin n'inclut pas de serveur MCP distant. Les plugins de commandes, skills et hooks ne sont pas utilisables dans cette application.", az: "Bu plaginin uzaq MCP serveri yoxdur. Əmr, bacarıq və hook plaginləri bu tətbiqdə istifadə oluna bilməz.",
  },
  cnPlgUnsupported: {
    tr: "Eklentinin kaynağı GitHub dışında: desteklenmiyor", en: "The plugin's source is not on GitHub: not supported", de: "Die Quelle des Plugins liegt nicht auf GitHub: nicht unterstützt", ru: "Источник плагина не на GitHub: не поддерживается", ar: "مصدر الإضافة ليس على GitHub: غير مدعوم", es: "El origen del plugin no está en GitHub: no compatible", fr: "La source du plugin n'est pas sur GitHub : non pris en charge", az: "Plaginin mənbəyi GitHub-da deyil: dəstəklənmir",
  },
  cnPlgRate: {
    tr: "GitHub istek sınırı doldu, biraz sonra dene", en: "GitHub's rate limit was reached, try again later", de: "GitHub-Anfragelimit erreicht, versuche es später erneut", ru: "Достигнут лимит запросов GitHub, попробуй позже", ar: "بلغ حد طلبات GitHub، حاول لاحقاً", es: "Se alcanzó el límite de GitHub, inténtalo más tarde", fr: "Limite de requêtes GitHub atteinte, réessaie plus tard", az: "GitHub sorğu limiti dolub, bir az sonra yenə sına",
  },
  cnAbout: {
    tr: "Hakkında", en: "About", de: "Info", ru: "О сервисе", ar: "نبذة", es: "Acerca de", fr: "À propos", az: "Haqqında",
  },
  cnSite: {
    tr: "Resmi site", en: "Official site", de: "Offizielle Website", ru: "Официальный сайт", ar: "الموقع الرسمي", es: "Sitio oficial", fr: "Site officiel", az: "Rəsmi sayt",
  },
  cnServer: {
    tr: "Sunucu", en: "Server", de: "Server", ru: "Сервер", ar: "الخادم", es: "Servidor", fr: "Serveur", az: "Server",
  },
  cnToolsTitle: {
    tr: "Araçlar", en: "Tools", de: "Tools", ru: "Инструменты", ar: "الأدوات", es: "Herramientas", fr: "Outils", az: "Alətlər",
  },
  cnToolsHint: {
    tr: "Bağlanınca ajanın kullanabileceği araçlar burada listelenir.", en: "Once connected, the tools the agent can use are listed here.", de: "Nach dem Verbinden erscheinen hier die Tools, die der Agent nutzen kann.", ru: "После подключения здесь появятся инструменты, доступные агенту.", ar: "بعد الاتصال تُعرض هنا الأدوات التي يستطيع الوكيل استخدامها.", es: "Una vez conectado, aquí aparecen las herramientas que puede usar el agente.", fr: "Une fois connecté, les outils que l'agent peut utiliser apparaissent ici.", az: "Qoşulduqdan sonra agentin istifadə edə biləcəyi alətlər burada göstərilir.",
  },
  cnAuthor: {
    tr: "Yazar", en: "Author", de: "Autor", ru: "Автор", ar: "المؤلف", es: "Autor", fr: "Auteur", az: "Müəllif",
  },
  cnPcSecurity: {
    tr: "Güvenlik", en: "Security", de: "Sicherheit", ru: "Безопасность", ar: "الأمان", es: "Seguridad", fr: "Sécurité", az: "Təhlükəsizlik",
  },
  cnPcDesign: {
    tr: "Tasarım", en: "Design", de: "Design", ru: "Дизайн", ar: "التصميم", es: "Diseño", fr: "Design", az: "Dizayn",
  },
  cnPcDevelopment: {
    tr: "Geliştirme", en: "Development", de: "Entwicklung", ru: "Разработка", ar: "التطوير", es: "Desarrollo", fr: "Développement", az: "Hazırlama",
  },
  cnPcProductivity: {
    tr: "Verimlilik", en: "Productivity", de: "Produktivität", ru: "Продуктивность", ar: "الإنتاجية", es: "Productividad", fr: "Productivité", az: "Məhsuldarlıq",
  },
  cnPcDatabase: {
    tr: "Veritabanı", en: "Database", de: "Datenbank", ru: "База данных", ar: "قاعدة البيانات", es: "Base de datos", fr: "Base de données", az: "Verilənlər bazası",
  },
  cnPcLocation: {
    tr: "Konum", en: "Location", de: "Standort", ru: "Местоположение", ar: "الموقع", es: "Ubicación", fr: "Localisation", az: "Məkan",
  },
  cnPcMonitoring: {
    tr: "İzleme", en: "Monitoring", de: "Monitoring", ru: "Мониторинг", ar: "المراقبة", es: "Monitoreo", fr: "Supervision", az: "Monitorinq",
  },
  cnPcMigration: {
    tr: "Taşıma", en: "Migration", de: "Migration", ru: "Миграция", ar: "الترحيل", es: "Migración", fr: "Migration", az: "Miqrasiya",
  },
  cnPcDeployment: {
    tr: "Dağıtım", en: "Deployment", de: "Bereitstellung", ru: "Развёртывание", ar: "النشر", es: "Despliegue", fr: "Déploiement", az: "Yerləşdirmə",
  },
  cnPcAutomation: {
    tr: "Otomasyon", en: "Automation", de: "Automatisierung", ru: "Автоматизация", ar: "الأتمتة", es: "Automatización", fr: "Automatisation", az: "Avtomatlaşdırma",
  },
  cnPcLearning: {
    tr: "Öğrenme", en: "Learning", de: "Lernen", ru: "Обучение", ar: "التعلم", es: "Aprendizaje", fr: "Apprentissage", az: "Öyrənmə",
  },
  cnPcTesting: {
    tr: "Test", en: "Testing", de: "Testen", ru: "Тестирование", ar: "الاختبار", es: "Pruebas", fr: "Tests", az: "Test",
  },
  cnPcMath: {
    tr: "Matematik", en: "Math", de: "Mathematik", ru: "Математика", ar: "الرياضيات", es: "Matemáticas", fr: "Mathématiques", az: "Riyaziyyat",
  },
  cnPcOther: {
    tr: "Diğer", en: "Other", de: "Sonstige", ru: "Другое", ar: "أخرى", es: "Otros", fr: "Autres", az: "Digər",
  },
  cnLoading: {
    tr: "Yükleniyor…", en: "Loading…", de: "Lädt…", ru: "Загрузка…", ar: "جارٍ التحميل…", es: "Cargando…", fr: "Chargement…", az: "Yüklənir…",
  },
  cnSignInTimeout: {
    tr: "Giriş süresi doldu. Tarayıcıda izni tamamlayıp tekrar dene.", en: "Sign-in timed out. Finish the approval in the browser and try again.", de: "Zeitüberschreitung bei der Anmeldung. Schließe die Freigabe im Browser ab und versuche es erneut.", ru: "Время входа истекло. Завершите подтверждение в браузере и попробуйте снова.", ar: "انتهت مهلة تسجيل الدخول. أكمل الموافقة في المتصفح ثم حاول مرة أخرى.", es: "Se agotó el tiempo de inicio de sesión. Completa la autorización en el navegador e inténtalo de nuevo.", fr: "La connexion a expiré. Termine l'autorisation dans le navigateur, puis réessaie.", az: "Giriş vaxtı bitdi. Brauzerdə icazəni tamamla və yenidən sına.",
  },
  cnSignInBrowser: {
    tr: "Tarayıcı açılamadı. Varsayılan tarayıcını kontrol edip tekrar dene.", en: "The browser could not be opened. Check your default browser and try again.", de: "Der Browser konnte nicht geöffnet werden. Prüfe deinen Standardbrowser und versuche es erneut.", ru: "Не удалось открыть браузер. Проверьте браузер по умолчанию и попробуйте снова.", ar: "تعذّر فتح المتصفح. تحقق من المتصفح الافتراضي ثم حاول مرة أخرى.", es: "No se pudo abrir el navegador. Revisa tu navegador predeterminado e inténtalo de nuevo.", fr: "Impossible d'ouvrir le navigateur. Vérifie ton navigateur par défaut, puis réessaie.", az: "Brauzer açıla bilmədi. Defolt brauzerini yoxla və yenidən sına.",
  },
  cnSignInNoClient: {
    tr: "Bu sunucu tarayıcıyla girişi otomatik kurmuyor. Bağlayıcıda belirteçle bağlanmayı dene.", en: "This server does not set up browser sign-in automatically. Try connecting with a token instead.", de: "Dieser Server richtet die Browser-Anmeldung nicht automatisch ein. Verbinde dich stattdessen mit einem Token.", ru: "Этот сервер не настраивает вход через браузер автоматически. Попробуйте подключиться с помощью токена.", ar: "لا يُعدّ هذا الخادم تسجيل الدخول عبر المتصفح تلقائيًا. جرّب الاتصال باستخدام رمز.", es: "Este servidor no configura el inicio de sesión por navegador automáticamente. Prueba a conectarte con un token.", fr: "Ce serveur ne configure pas automatiquement la connexion par navigateur. Essaie de te connecter avec un jeton.", az: "Bu server brauzerlə girişi avtomatik qurmur. Əvəzinə token ilə qoşulmağa çalış.",
  },
} satisfies Record<string, Dict>;

export type ConnectorsTextKey = keyof typeof CONNECTORS_TEXT;

registerTexts(CONNECTORS_TEXT);
