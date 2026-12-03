// MCP (Model Context Protocol) ayar sayfası metinleri (8 dil). Ayarlar sayfasıyla birlikte gecikmeli yüklenir.
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const MCP_TEXT = {
  mcpIntro: {
    tr: "MCP sunucuları yapay zekâ ajanına ek araçlar verir (dosya, veritabanı, web, servisler). Sunucular senin tanımladığın programlardır; araç çağrılarındaki veriler o sunucuya gider.",
    en: "MCP servers give the AI agent extra tools (files, databases, web, services). Servers are programs you define; data in tool calls goes to that server.",
    de: "MCP-Server geben dem KI-Agenten zusätzliche Werkzeuge (Dateien, Datenbanken, Web, Dienste). Server sind Programme, die du festlegst; Daten in Werkzeugaufrufen gehen an diesen Server.",
    ru: "MCP-серверы дают ИИ-агенту дополнительные инструменты (файлы, базы данных, веб, сервисы). Серверы — это программы, которые ты задаёшь; данные вызовов инструментов уходят этому серверу.",
    ar: "تمنح خوادم MCP وكيل الذكاء الاصطناعي أدوات إضافية (ملفات وقواعد بيانات وويب وخدمات). الخوادم برامج تحددها أنت، وتذهب بيانات استدعاء الأدوات إلى ذلك الخادم.",
    es: "Los servidores MCP dan al agente de IA herramientas extra (archivos, bases de datos, web, servicios). Los servidores son programas que tú defines; los datos de las llamadas van a ese servidor.",
    fr: "Les serveurs MCP donnent à l'agent IA des outils supplémentaires (fichiers, bases de données, web, services). Ce sont des programmes que tu définis ; les données des appels vont à ce serveur.",
    az: "MCP serverləri süni intellekt agentinə əlavə alətlər verir (fayl, verilənlər bazası, veb, xidmətlər). Serverlər sənin təyin etdiyin proqramlardır; alət çağırışlarındakı data həmin servərə gedir.",
  },
  mcpWebOnly: {
    tr: "MCP yalnız masaüstü uygulamasında çalışır.", en: "MCP only works in the desktop app.", de: "MCP funktioniert nur in der Desktop-App.", ru: "MCP работает только в настольном приложении.", ar: "يعمل MCP في تطبيق سطح المكتب فقط.", es: "MCP solo funciona en la app de escritorio.", fr: "MCP ne fonctionne que dans l'app de bureau.", az: "MCP yalnız masaüstü tətbiqində işləyir.",
  },
  mcpServers: {
    tr: "Sunucular", en: "Servers", de: "Server", ru: "Серверы", ar: "الخوادم", es: "Servidores", fr: "Serveurs", az: "Serverlər",
  },
  mcpNone: {
    tr: "Henüz MCP sunucusu yok. Aşağıdan yapılandırmaya ekle.", en: "No MCP servers yet. Add one in the configuration below.", de: "Noch keine MCP-Server. Füge unten in der Konfiguration einen hinzu.", ru: "MCP-серверов пока нет. Добавь сервер в конфигурации ниже.", ar: "لا توجد خوادم MCP بعد. أضف واحدًا في الإعداد أدناه.", es: "Aún no hay servidores MCP. Añade uno en la configuración de abajo.", fr: "Aucun serveur MCP pour l'instant. Ajoutes-en un dans la configuration ci-dessous.", az: "Hələ MCP serveri yoxdur. Aşağıdakı konfiqurasiyaya əlavə et.",
  },
  mcpState_stopped: {
    tr: "Durdu", en: "Stopped", de: "Gestoppt", ru: "Остановлен", ar: "متوقف", es: "Detenido", fr: "Arrêté", az: "Dayandı",
  },
  mcpState_starting: {
    tr: "Bağlanıyor…", en: "Connecting…", de: "Verbinde…", ru: "Подключение…", ar: "جارٍ الاتصال…", es: "Conectando…", fr: "Connexion…", az: "Qoşulur…",
  },
  mcpState_ready: {
    tr: "Hazır", en: "Ready", de: "Bereit", ru: "Готов", ar: "جاهز", es: "Listo", fr: "Prêt", az: "Hazır",
  },
  mcpState_error: {
    tr: "Hata", en: "Error", de: "Fehler", ru: "Ошибка", ar: "خطأ", es: "Error", fr: "Erreur", az: "Xəta",
  },
  mcpStart: {
    tr: "Başlat", en: "Start", de: "Starten", ru: "Запустить", ar: "تشغيل", es: "Iniciar", fr: "Démarrer", az: "Başlat",
  },
  mcpStop: {
    tr: "Durdur", en: "Stop", de: "Stoppen", ru: "Остановить", ar: "إيقاف", es: "Detener", fr: "Arrêter", az: "Dayandır",
  },
  mcpRestart: {
    tr: "Yeniden başlat", en: "Restart", de: "Neu starten", ru: "Перезапустить", ar: "إعادة التشغيل", es: "Reiniciar", fr: "Redémarrer", az: "Yenidən başlat",
  },
  mcpTrust: {
    tr: "Güven ve başlat", en: "Trust and start", de: "Vertrauen und starten", ru: "Доверять и запустить", ar: "وثوق وتشغيل", es: "Confiar e iniciar", fr: "Faire confiance et démarrer", az: "Etibar et və başlat",
  },
  mcpRevoke: {
    tr: "Güveni kaldır", en: "Revoke trust", de: "Vertrauen entziehen", ru: "Отозвать доверие", ar: "سحب الثقة", es: "Retirar confianza", fr: "Retirer la confiance", az: "Etibarı götür",
  },
  mcpUntrusted: {
    tr: "Bu sunucu proje klasöründen geliyor. Komutu çalıştırmadan önce güvenmelisin.", en: "This server comes from the project folder. Trust it before its command runs.", de: "Dieser Server stammt aus dem Projektordner. Vertraue ihm, bevor sein Befehl läuft.", ru: "Этот сервер из папки проекта. Доверяй ему, прежде чем команда запустится.", ar: "هذا الخادم من مجلد المشروع. ثق به قبل تشغيل أمره.", es: "Este servidor viene de la carpeta del proyecto. Confía en él antes de ejecutar su comando.", fr: "Ce serveur vient du dossier du projet. Fais-lui confiance avant d'exécuter sa commande.", az: "Bu server layihə qovluğundandır. Əmri işləməzdən əvvəl ona etibar et.",
  },
  mcpSrcUser: {
    tr: "Kullanıcı", en: "User", de: "Benutzer", ru: "Пользователь", ar: "المستخدم", es: "Usuario", fr: "Utilisateur", az: "İstifadəçi",
  },
  mcpSrcWs: {
    tr: "Proje", en: "Project", de: "Projekt", ru: "Проект", ar: "المشروع", es: "Proyecto", fr: "Projet", az: "Layihə",
  },
  mcpDisabled: {
    tr: "Devre dışı", en: "Disabled", de: "Deaktiviert", ru: "Отключён", ar: "معطّل", es: "Desactivado", fr: "Désactivé", az: "Deaktiv",
  },
  mcpTools: {
    tr: "araç", en: "tools", de: "Werkzeuge", ru: "инструментов", ar: "أدوات", es: "herramientas", fr: "outils", az: "alət",
  },
  mcpReadOnly: {
    tr: "salt okunur", en: "read-only", de: "schreibgeschützt", ru: "только чтение", ar: "للقراءة فقط", es: "solo lectura", fr: "lecture seule", az: "yalnız oxu",
  },
  mcpAsk: {
    tr: "onay ister", en: "asks first", de: "fragt zuerst", ru: "спросит", ar: "يطلب الإذن", es: "pide permiso", fr: "demande d'abord", az: "icazə istəyir",
  },
  mcpLogs: {
    tr: "Günlük", en: "Log", de: "Protokoll", ru: "Журнал", ar: "السجل", es: "Registro", fr: "Journal", az: "Jurnal",
  },
  mcpNoLogs: {
    tr: "Kayıt yok.", en: "No entries.", de: "Keine Einträge.", ru: "Записей нет.", ar: "لا توجد سجلات.", es: "Sin entradas.", fr: "Aucune entrée.", az: "Qeyd yoxdur.",
  },
  mcpRetry: {
    tr: "Yeniden deneme", en: "Retry", de: "Wiederholung", ru: "Повтор", ar: "إعادة المحاولة", es: "Reintento", fr: "Nouvel essai", az: "Təkrar cəhd",
  },
  mcpGaveUp: {
    tr: "Yeniden bağlanma denemeleri bitti. Günlüğe bak, sonra yeniden başlat.", en: "Reconnect attempts are used up. Check the log, then restart.", de: "Die Wiederverbindungsversuche sind aufgebraucht. Sieh ins Protokoll und starte neu.", ru: "Попытки переподключения исчерпаны. Посмотри журнал и перезапусти.", ar: "انتهت محاولات إعادة الاتصال. راجع السجل ثم أعد التشغيل.", es: "Se agotaron los reintentos. Revisa el registro y reinicia.", fr: "Les tentatives de reconnexion sont épuisées. Regarde le journal puis redémarre.", az: "Yenidən qoşulma cəhdləri bitdi. Jurnala bax, sonra yenidən başlat.",
  },
  mcpConfig: {
    tr: "Yapılandırma (kullanıcı)", en: "Configuration (user)", de: "Konfiguration (Benutzer)", ru: "Конфигурация (пользователь)", ar: "الإعداد (المستخدم)", es: "Configuración (usuario)", fr: "Configuration (utilisateur)", az: "Konfiqurasiya (istifadəçi)",
  },
  mcpConfigHint: {
    tr: "VS Code ile aynı biçim: {\"servers\":{\"ad\":{\"command\":\"npx\",\"args\":[...]}}} ya da uzak için {\"url\":\"https://...\"}. Proje klasöründeki .vscode/mcp.json ve .mcp.json da okunur.", en: "Same format as VS Code: {\"servers\":{\"name\":{\"command\":\"npx\",\"args\":[...]}}} or {\"url\":\"https://...\"} for remote. .vscode/mcp.json and .mcp.json in the project are read too.", de: "Gleiches Format wie VS Code: {\"servers\":{\"name\":{\"command\":\"npx\",\"args\":[...]}}} oder {\"url\":\"https://...\"} für Remote. .vscode/mcp.json und .mcp.json im Projekt werden ebenfalls gelesen.", ru: "Формат как в VS Code: {\"servers\":{\"имя\":{\"command\":\"npx\",\"args\":[...]}}} или {\"url\":\"https://...\"} для удалённых. Также читаются .vscode/mcp.json и .mcp.json в проекте.", ar: "نفس تنسيق VS Code: {\"servers\":{\"الاسم\":{\"command\":\"npx\",\"args\":[...]}}} أو {\"url\":\"https://...\"} للبعيد. تُقرأ أيضًا .vscode/mcp.json و .mcp.json في المشروع.", es: "Mismo formato que VS Code: {\"servers\":{\"nombre\":{\"command\":\"npx\",\"args\":[...]}}} o {\"url\":\"https://...\"} para remotos. También se leen .vscode/mcp.json y .mcp.json del proyecto.", fr: "Même format que VS Code : {\"servers\":{\"nom\":{\"command\":\"npx\",\"args\":[...]}}} ou {\"url\":\"https://...\"} pour le distant. .vscode/mcp.json et .mcp.json du projet sont aussi lus.", az: "VS Code ilə eyni format: {\"servers\":{\"ad\":{\"command\":\"npx\",\"args\":[...]}}} və ya uzaq üçün {\"url\":\"https://...\"}. Layihədəki .vscode/mcp.json və .mcp.json da oxunur.",
  },
  mcpSave: {
    tr: "Kaydet", en: "Save", de: "Speichern", ru: "Сохранить", ar: "حفظ", es: "Guardar", fr: "Enregistrer", az: "Yadda saxla",
  },
  mcpSaved: {
    tr: "Kaydedildi", en: "Saved", de: "Gespeichert", ru: "Сохранено", ar: "تم الحفظ", es: "Guardado", fr: "Enregistré", az: "Yadda saxlandı",
  },
  mcpInvalid: {
    tr: "Geçersiz yapılandırma", en: "Invalid configuration", de: "Ungültige Konfiguration", ru: "Недопустимая конфигурация", ar: "إعداد غير صالح", es: "Configuración no válida", fr: "Configuration invalide", az: "Yanlış konfiqurasiya",
  },
  mcpSample: {
    tr: "Örnek ekle", en: "Add sample", de: "Beispiel einfügen", ru: "Добавить пример", ar: "إضافة مثال", es: "Añadir ejemplo", fr: "Ajouter un exemple", az: "Nümunə əlavə et",
  },
  mcpReload: {
    tr: "Yeniden yükle", en: "Reload", de: "Neu laden", ru: "Перезагрузить", ar: "إعادة تحميل", es: "Recargar", fr: "Recharger", az: "Yenidən yüklə",
  },
  mcpReport: {
    tr: "Tanı raporunu kopyala", en: "Copy diagnostic report", de: "Diagnosebericht kopieren", ru: "Скопировать отчёт", ar: "نسخ تقرير التشخيص", es: "Copiar informe de diagnóstico", fr: "Copier le rapport de diagnostic", az: "Diaqnostika hesabatını kopyala",
  },
  mcpReportNote: {
    tr: "Rapor gizli değerlerden temizlenir ve kendiliğinden gönderilmez; sorun bildirirken sen yapıştırırsın.", en: "The report is scrubbed of secrets and is never sent automatically; you paste it when reporting an issue.", de: "Der Bericht wird von Geheimnissen bereinigt und nie automatisch gesendet; du fügst ihn beim Melden ein.", ru: "Отчёт очищается от секретов и никогда не отправляется автоматически; ты вставляешь его при обращении.", ar: "يُنظَّف التقرير من الأسرار ولا يُرسل تلقائيًا؛ تلصقه أنت عند الإبلاغ.", es: "El informe se limpia de secretos y nunca se envía solo; lo pegas tú al reportar.", fr: "Le rapport est nettoyé des secrets et n'est jamais envoyé automatiquement ; tu le colles en signalant un problème.", az: "Hesabat sirlərdən təmizlənir və avtomatik göndərilmir; problem bildirəndə özün yapışdırırsan.",
  },
  mcpCopied: {
    tr: "Kopyalandı", en: "Copied", de: "Kopiert", ru: "Скопировано", ar: "تم النسخ", es: "Copiado", fr: "Copié", az: "Kopyalandı",
  },
  mcpResources: {
    tr: "Kaynaklar", en: "Resources", de: "Ressourcen", ru: "Ресурсы", ar: "الموارد", es: "Recursos", fr: "Ressources", az: "Resurslar",
  },
  mcpPrompts: {
    tr: "İstemler", en: "Prompts", de: "Prompts", ru: "Промпты", ar: "المطالبات", es: "Prompts", fr: "Prompts", az: "Promptlar",
  },
  mcpOpen: {
    tr: "Aç", en: "Open", de: "Öffnen", ru: "Открыть", ar: "فتح", es: "Abrir", fr: "Ouvrir", az: "Aç",
  },
  mcpArgHint: {
    tr: "Argümanlar (ad=değer, her satıra bir)", en: "Arguments (name=value, one per line)", de: "Argumente (Name=Wert, eine pro Zeile)", ru: "Аргументы (имя=значение, по одному в строке)", ar: "الوسائط (الاسم=القيمة، واحدة في كل سطر)", es: "Argumentos (nombre=valor, uno por línea)", fr: "Arguments (nom=valeur, un par ligne)", az: "Arqumentlər (ad=dəyər, hər sətirdə bir)",
  },
  mcpTemplates: {
    tr: "Kaynak şablonları", en: "Resource templates", de: "Ressourcenvorlagen", ru: "Шаблоны ресурсов", ar: "قوالب الموارد", es: "Plantillas de recursos", fr: "Modèles de ressources", az: "Resurs şablonları",
  },
  mcpState_auth: {
    tr: "Giriş gerekli", en: "Sign-in required", de: "Anmeldung erforderlich", ru: "Требуется вход", ar: "يلزم تسجيل الدخول", es: "Inicio de sesión requerido", fr: "Connexion requise", az: "Giriş tələb olunur",
  },
  mcpLogin: {
    tr: "Giriş yap", en: "Sign in", de: "Anmelden", ru: "Войти", ar: "تسجيل الدخول", es: "Iniciar sesión", fr: "Se connecter", az: "Daxil ol",
  },
  mcpLogout: {
    tr: "Çıkış yap", en: "Sign out", de: "Abmelden", ru: "Выйти", ar: "تسجيل الخروج", es: "Cerrar sesión", fr: "Se déconnecter", az: "Çıxış et",
  },
  mcpAuthHint: {
    tr: "Bu sunucu oturum ister. "Giriş yap" tarayıcını açar; token şifreli saklanır ve arayüze verilmez.", en: "This server needs sign-in. "Sign in" opens your browser; the token is stored encrypted and never shown in the UI.", de: "Dieser Server verlangt eine Anmeldung. „Anmelden“ öffnet deinen Browser; das Token wird verschlüsselt gespeichert und nie in der UI angezeigt.", ru: "Сервер требует вход. «Войти» открывает браузер; токен хранится в зашифрованном виде и не показывается в интерфейсе.", ar: "يتطلب هذا الخادم تسجيل الدخول. يفتح «تسجيل الدخول» المتصفح؛ يُخزَّن الرمز مشفرًا ولا يظهر في الواجهة.", es: "Este servidor pide iniciar sesión. «Iniciar sesión» abre tu navegador; el token se guarda cifrado y no se muestra en la interfaz.", fr: "Ce serveur demande une connexion. « Se connecter » ouvre ton navigateur ; le jeton est stocké chiffré et jamais affiché.", az: "Bu server giriş tələb edir. "Daxil ol" brauzerini açır; token şifrələnmiş saxlanır və interfeysdə göstərilmir.",
  },
} satisfies Record<string, Dict>;

export type McpTextKey = keyof typeof MCP_TEXT;

registerTexts(MCP_TEXT);
