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
  mcpRemove: {
    tr: "Listeden kaldır", en: "Remove from list", de: "Aus Liste entfernen", ru: "Убрать из списка", ar: "إزالة من القائمة", es: "Quitar de la lista", fr: "Retirer de la liste", az: "Siyahıdan çıxar",
  },
  mcpRemoveOff: {
    tr: "Bağlı olmayanları kaldır", en: "Remove unconnected", de: "Nicht verbundene entfernen", ru: "Убрать неподключённые", ar: "إزالة غير المتصلة", es: "Quitar los no conectados", fr: "Retirer les non connectés", az: "Qoşulmayanları çıxar",
  },
  mcpRemoved: {
    tr: "Kaldırıldı", en: "Removed", de: "Entfernt", ru: "Убрано", ar: "تمت الإزالة", es: "Quitado", fr: "Retiré", az: "Çıxarıldı",
  },
  mcpRemoveNone: {
    tr: "Kaldırılacak bağlı olmayan sunucu yok", en: "No unconnected servers to remove", de: "Keine nicht verbundenen Server zu entfernen", ru: "Нет неподключённых серверов для удаления", ar: "لا توجد خوادم غير متصلة للإزالة", es: "No hay servidores no conectados que quitar", fr: "Aucun serveur non connecté à retirer", az: "Çıxarılacaq qoşulmamış server yoxdur",
  },
  mcpRemoveFail: {
    tr: "Kaldırılamadı", en: "Could not remove", de: "Entfernen fehlgeschlagen", ru: "Не удалось убрать", ar: "تعذرت الإزالة", es: "No se pudo quitar", fr: "Retrait impossible", az: "Çıxarmaq alınmadı",
  },
  mcpStageInput: {
    tr: "Anahtar bekleniyor…", en: "Waiting for key…", de: "Warte auf Schlüssel…", ru: "Ожидание ключа…", ar: "بانتظار المفتاح…", es: "Esperando la clave…", fr: "En attente de la clé…", az: "Açar gözlənilir…",
  },
  mcpStageConnect: {
    tr: "Sunucuya bağlanılıyor…", en: "Connecting to server…", de: "Verbinde mit Server…", ru: "Подключение к серверу…", ar: "جارٍ الاتصال بالخادم…", es: "Conectando al servidor…", fr: "Connexion au serveur…", az: "Serverə qoşulur…",
  },
  mcpStageTools: {
    tr: "Araçlar alınıyor…", en: "Loading tools…", de: "Lade Werkzeuge…", ru: "Загрузка инструментов…", ar: "جارٍ تحميل الأدوات…", es: "Cargando herramientas…", fr: "Chargement des outils…", az: "Alətlər yüklənir…",
  },
  mcpCancelConnect: {
    tr: "İptal", en: "Cancel", de: "Abbrechen", ru: "Отмена", ar: "إلغاء", es: "Cancelar", fr: "Annuler", az: "Ləğv et",
  },
  mcpUndo: {
    tr: "Geri al", en: "Undo", de: "Rückgängig", ru: "Отменить", ar: "تراجع", es: "Deshacer", fr: "Annuler", az: "Geri al",
  },
  mcpUndoOne: {
    tr: "{name} kaldırıldı", en: "{name} removed", de: "{name} entfernt", ru: "{name} убран", ar: "تمت إزالة {name}", es: "{name} quitado", fr: "{name} retiré", az: "{name} çıxarıldı",
  },
  mcpUndoMany: {
    tr: "{n} sunucu kaldırıldı", en: "{n} servers removed", de: "{n} Server entfernt", ru: "Убрано серверов: {n}", ar: "تمت إزالة {n} خوادم", es: "{n} servidores quitados", fr: "{n} serveurs retirés", az: "{n} server çıxarıldı",
  },
  mcpUndoNote: {
    tr: "Geri alırsan giriş yapmış olduğun hesaplara yeniden girmen gerekebilir.", en: "If you undo, you may need to sign in again to accounts you were signed in to.", de: "Beim Rückgängigmachen musst du dich bei Konten eventuell neu anmelden.", ru: "После отмены может потребоваться снова войти в аккаунты.", ar: "عند التراجع قد تحتاج إلى تسجيل الدخول مجددًا إلى الحسابات.", es: "Si deshaces, quizá debas volver a iniciar sesión en tus cuentas.", fr: "En annulant, tu devras peut-être te reconnecter à tes comptes.", az: "Geri alsan, hesablara yenidən daxil olmalı ola bilərsən.",
  },
  mcpTokenRejected: {
    tr: "Anahtar reddedildi: süresi dolmuş, silinmiş ya da izni yetmiyor olabilir. «Tekrar dene» deyince yenisini girebilirsin.", en: "The key was rejected: it may have expired, been deleted or lack permission. Press “Retry” to enter a new one.", de: "Der Schlüssel wurde abgelehnt: abgelaufen, gelöscht oder ohne Berechtigung. Mit „Erneut versuchen“ gibst du einen neuen ein.", ru: "Ключ отклонён: возможно, истёк, удалён или не хватает прав. Нажми «Повторить», чтобы ввести новый.", ar: "رُفض المفتاح: ربما انتهت صلاحيته أو حُذف أو تنقصه صلاحيات. اضغط «إعادة المحاولة» لإدخال مفتاح جديد.", es: "Clave rechazada: puede haber caducado, borrado o faltarle permisos. Pulsa «Reintentar» para introducir otra.", fr: "Clé refusée : elle a peut-être expiré, été supprimée ou manque de permissions. Clique sur « Réessayer » pour en saisir une nouvelle.", az: "Açar rədd edildi: müddəti bitmiş, silinmiş ya da icazəsi çatmır. “Yenidən sına” ilə yenisini daxil edə bilərsən.",
  },
  mcpTest: {
    tr: "Bağlantıyı test et", en: "Test connection", de: "Verbindung testen", ru: "Проверить соединение", ar: "اختبار الاتصال", es: "Probar conexión", fr: "Tester la connexion", az: "Bağlantını yoxla",
  },
  mcpTesting: {
    tr: "Test ediliyor…", en: "Testing…", de: "Teste…", ru: "Проверка…", ar: "جارٍ الاختبار…", es: "Probando…", fr: "Test en cours…", az: "Yoxlanılır…",
  },
  mcpTestOk: {
    tr: "Yanıt {ms} ms · {n} araç", en: "Response {ms} ms · {n} tools", de: "Antwort {ms} ms · {n} Werkzeuge", ru: "Ответ {ms} мс · инструментов: {n}", ar: "الاستجابة {ms} مللي ثانية · {n} أدوات", es: "Respuesta {ms} ms · {n} herramientas", fr: "Réponse {ms} ms · {n} outils", az: "Cavab {ms} ms · {n} alət",
  },
  mcpTestSlow: {
    tr: "Yavaş yanıt: sunucu ya da ağ yoğun olabilir.", en: "Slow response: the server or network may be busy.", de: "Langsame Antwort: Server oder Netzwerk sind evtl. ausgelastet.", ru: "Медленный ответ: сервер или сеть могут быть перегружены.", ar: "استجابة بطيئة: قد يكون الخادم أو الشبكة مشغولًا.", es: "Respuesta lenta: el servidor o la red pueden estar saturados.", fr: "Réponse lente : le serveur ou le réseau est peut-être chargé.", az: "Yavaş cavab: server və ya şəbəkə məşğul ola bilər.",
  },
  mcpTestFail: {
    tr: "Test başarısız", en: "Test failed", de: "Test fehlgeschlagen", ru: "Проверка не удалась", ar: "فشل الاختبار", es: "La prueba falló", fr: "Échec du test", az: "Test uğursuz oldu",
  },
  mcpServerReports: {
    tr: "Sunucunun bildirdiği", en: "Reported by the server", de: "Vom Server gemeldet", ru: "Сообщает сервер", ar: "ما أبلغ عنه الخادم", es: "Informado por el servidor", fr: "Signalé par le serveur", az: "Serverin bildirdiyi",
  },
  mcpDataNote: {
    tr: "Bu bağlayıcıyı kullanırken ajanın araç çağrılarındaki veriler {name} servisine gider; servis yurt dışında olabilir. Hesabın ve verin o servisin kendi gizlilik koşullarına tabidir.", en: "When you use this connector, data in the agent’s tool calls goes to the {name} service, which may be outside your country. Your account and data are governed by that service’s own privacy terms.", de: "Bei Nutzung dieses Connectors gehen Daten aus den Werkzeugaufrufen des Agenten an den Dienst {name}, der im Ausland liegen kann. Dein Konto und deine Daten unterliegen den Datenschutzbedingungen dieses Dienstes.", ru: "При использовании этого коннектора данные вызовов инструментов агента уходят в сервис {name}, который может находиться за границей. Аккаунт и данные подчиняются условиям конфиденциальности этого сервиса.", ar: "عند استخدام هذا الموصل تُرسل بيانات استدعاءات أدوات الوكيل إلى خدمة {name} وقد تكون خارج بلدك. يخضع حسابك وبياناتك لشروط الخصوصية الخاصة بتلك الخدمة.", es: "Al usar este conector, los datos de las llamadas a herramientas del agente van al servicio {name}, que puede estar fuera de tu país. Tu cuenta y tus datos se rigen por las condiciones de privacidad de ese servicio.", fr: "En utilisant ce connecteur, les données des appels d’outils de l’agent vont au service {name}, qui peut se trouver à l’étranger. Ton compte et tes données relèvent des conditions de confidentialité de ce service.", az: "Bu bağlayıcıdan istifadə edəndə agentin alət çağırışlarındakı data {name} xidmətinə gedir; xidmət xaricdə ola bilər. Hesabın və datan həmin xidmətin gizlilik şərtlərinə tabedir.",
  },
  mcpSelfHostSupabase: {
    tr: "Kendi sunucunda kurduğun (self-hosted) Supabase bu bağlayıcıyla bağlanmaz; bu adres yalnız supabase.com (Cloud) projelerini görür. Kendi sunucun için «Özel bağlayıcı ekle» ile kendi MCP adresini yaz.", en: "A self-hosted Supabase does not connect through this connector; this address only sees supabase.com (Cloud) projects. For your own server use “Add custom connector” and enter your own MCP address.", de: "Ein selbst gehostetes Supabase verbindet sich nicht über diesen Connector; diese Adresse sieht nur Projekte auf supabase.com (Cloud). Für deinen eigenen Server nutze „Eigenen Connector hinzufügen“ mit deiner MCP-Adresse.", ru: "Self-hosted Supabase через этот коннектор не подключается; адрес видит только проекты supabase.com (Cloud). Для своего сервера используй «Добавить свой коннектор» и укажи свой MCP-адрес.", ar: "لا يتصل Supabase المستضاف ذاتيًا عبر هذا الموصل؛ هذا العنوان يرى مشاريع supabase.com (السحابة) فقط. لخادمك الخاص استخدم «إضافة موصل مخصص» وأدخل عنوان MCP الخاص بك.", es: "Un Supabase autoalojado no se conecta con este conector; esta dirección solo ve proyectos de supabase.com (Cloud). Para tu propio servidor usa «Añadir conector personalizado» con tu dirección MCP.", fr: "Un Supabase auto-hébergé ne se connecte pas via ce connecteur ; cette adresse ne voit que les projets supabase.com (Cloud). Pour ton propre serveur, utilise « Ajouter un connecteur personnalisé » avec ton adresse MCP.", az: "Öz serverində qurduğun (self-hosted) Supabase bu bağlayıcı ilə qoşulmur; bu ünvan yalnız supabase.com (Cloud) layihələrini görür. Öz serverin üçün “Xüsusi bağlayıcı əlavə et” ilə öz MCP ünvanını yaz.",
  },
  mcpRemoveYes: {
    tr: "Kaldır", en: "Remove", de: "Entfernen", ru: "Убрать", ar: "إزالة", es: "Quitar", fr: "Retirer", az: "Çıxar",
  },
  mcpRemoveNo: {
    tr: "Vazgeç", en: "Cancel", de: "Abbrechen", ru: "Отмена", ar: "إلغاء", es: "Cancelar", fr: "Annuler", az: "Ləğv et",
  },
  mcpRemoveAsk: {
    tr: "{name} kaldırılsın mı? Giriş bilgisi silinir.", en: "Remove {name}? Its sign-in is deleted.", de: "{name} entfernen? Die Anmeldung wird gelöscht.", ru: "Убрать {name}? Вход будет удалён.", ar: "هل تزيل {name}؟ سيُحذف تسجيل الدخول.", es: "¿Quitar {name}? Se borra su inicio de sesión.", fr: "Retirer {name} ? Sa connexion est supprimée.", az: "{name} çıxarılsın? Giriş məlumatı silinir.",
  },
  mcpRemoveAskMany: {
    tr: "{n} sunucu kaldırılsın mı? Girişleri de silinir.", en: "Remove {n} servers? Their sign-ins are deleted too.", de: "{n} Server entfernen? Auch ihre Anmeldungen werden gelöscht.", ru: "Убрать {n} серверов? Их входы тоже будут удалены.", ar: "هل تزيل {n} خوادم؟ ستُحذف جلسات دخولها أيضًا.", es: "¿Quitar {n} servidores? También se borran sus sesiones.", fr: "Retirer {n} serveurs ? Leurs connexions sont aussi supprimées.", az: "{n} server çıxarılsın? Girişləri də silinir.",
  },
  mcpGuideTitle: {
    tr: "Bu anahtar nedir, nasıl alınır?", en: "What is this key and how do I get it?", de: "Was ist dieser Schlüssel und wie bekomme ich ihn?", ru: "Что это за ключ и как его получить?", ar: "ما هذا المفتاح وكيف أحصل عليه؟", es: "¿Qué es esta clave y cómo la consigo?", fr: "Qu'est-ce que cette clé et comment l'obtenir ?", az: "Bu açar nədir və necə alınır?",
  },
  mcpGuideWhich: {
    tr: "İstenen anahtar", en: "Key requested", de: "Gefragter Schlüssel", ru: "Нужный ключ", ar: "المفتاح المطلوب", es: "Clave pedida", fr: "Clé demandée", az: "İstənilən açar",
  },
  mcpGuideWhere: {
    tr: "Yol", en: "Path", de: "Pfad", ru: "Путь", ar: "المسار", es: "Ruta", fr: "Chemin", az: "Yol",
  },
  mcpGuidePerms: {
    tr: "Önerilen izinler", en: "Recommended permissions", de: "Empfohlene Rechte", ru: "Рекомендуемые права", ar: "الصلاحيات الموصى بها", es: "Permisos recomendados", fr: "Permissions recommandées", az: "Tövsiyə olunan icazələr",
  },
  mcpGuideOpen: {
    tr: "Sayfayı aç", en: "Open page", de: "Seite öffnen", ru: "Открыть страницу", ar: "فتح الصفحة", es: "Abrir página", fr: "Ouvrir la page", az: "Səhifəni aç",
  },
  mcpGuideShow: {
    tr: "Göster", en: "Show", de: "Anzeigen", ru: "Показать", ar: "إظهار", es: "Mostrar", fr: "Afficher", az: "Göstər",
  },
  mcpGuideHide: {
    tr: "Gizle", en: "Hide", de: "Verbergen", ru: "Скрыть", ar: "إخفاء", es: "Ocultar", fr: "Masquer", az: "Gizlət",
  },
  mcpGuideFormat: {
    tr: "Bu değer beklenen biçime benzemiyor ({p} ile başlamalı). Yine de gönderebilirsin.", en: "This doesn't look like the expected format (should start with {p}). You can still send it.", de: "Das sieht nicht nach dem erwarteten Format aus (sollte mit {p} beginnen). Du kannst es trotzdem senden.", ru: "Значение не похоже на ожидаемый формат (должно начинаться с {p}). Всё равно можно отправить.", ar: "لا تبدو هذه القيمة بالصيغة المتوقعة (يجب أن تبدأ بـ {p}). يمكنك إرسالها مع ذلك.", es: "Esto no parece el formato esperado (debe empezar por {p}). Aun así puedes enviarlo.", fr: "Cela ne ressemble pas au format attendu (doit commencer par {p}). Tu peux l'envoyer quand même.", az: "Bu dəyər gözlənilən formata oxşamır ({p} ilə başlamalıdır). Yenə də göndərə bilərsən.",
  },
  mcpAskWhy: {
    tr: "Ajan, {name} hesabında senin adına işlem yapabilsin diye bu anahtarı ister. Anahtar yalnız bellekte tutulur, diske yazılmaz, günlüklerde gizlenir.", en: "The agent asks for this key so it can act on your behalf in {name}. The key is kept in memory only, never written to disk, and masked in logs.", de: "Der Agent braucht diesen Schlüssel, um in {name} in deinem Namen zu handeln. Er bleibt nur im Speicher, wird nie auf die Platte geschrieben und in Logs maskiert.", ru: "Агент запрашивает этот ключ, чтобы действовать от твоего имени в {name}. Ключ хранится только в памяти, не пишется на диск и маскируется в журналах.", ar: "يطلب الوكيل هذا المفتاح ليتصرف نيابةً عنك في {name}. يُحفظ في الذاكرة فقط ولا يُكتب على القرص ويُخفى في السجلات.", es: "El agente pide esta clave para actuar en tu nombre en {name}. Solo se guarda en memoria, nunca en disco, y se oculta en los registros.", fr: "L'agent demande cette clé pour agir en ton nom dans {name}. Elle reste en mémoire uniquement, jamais écrite sur le disque, et masquée dans les journaux.", az: "Agent {name} daxilində sənin adından işləmək üçün bu açarı istəyir. Açar yalnız yaddaşda saxlanır, diskə yazılmır, jurnallarda gizlədilir.",
  },
  mcpAskWaitMin: {
    tr: "Cevap vermezsen istek 5 dakika sonra kendiliğinden iptal olur.", en: "If you don't answer, the request cancels itself after 5 minutes.", de: "Ohne Antwort wird die Anfrage nach 5 Minuten automatisch abgebrochen.", ru: "Если не ответишь, запрос отменится сам через 5 минут.", ar: "إن لم تجب، يُلغى الطلب تلقائيًا بعد 5 دقائق.", es: "Si no respondes, la solicitud se cancela sola a los 5 minutos.", fr: "Sans réponse, la demande s'annule d'elle-même après 5 minutes.", az: "Cavab verməsən, sorğu 5 dəqiqədən sonra özü ləğv olur.",
  },
  mcpAuthHint: {
    tr: "Bu sunucu oturum ister. «Giriş yap» tarayıcını açar; token şifreli saklanır ve arayüze verilmez.", en: "This server needs sign-in. “Sign in” opens your browser; the token is stored encrypted and never shown in the UI.", de: "Dieser Server verlangt eine Anmeldung. „Anmelden“ öffnet deinen Browser; das Token wird verschlüsselt gespeichert und nie in der UI angezeigt.", ru: "Сервер требует вход. «Войти» открывает браузер; токен хранится в зашифрованном виде и не показывается в интерфейсе.", ar: "يتطلب هذا الخادم تسجيل الدخول. يفتح «تسجيل الدخول» المتصفح؛ يُخزَّن الرمز مشفرًا ولا يظهر في الواجهة.", es: "Este servidor pide iniciar sesión. «Iniciar sesión» abre tu navegador; el token se guarda cifrado y no se muestra en la interfaz.", fr: "Ce serveur demande une connexion. « Se connecter » ouvre ton navigateur ; le jeton est stocké chiffré et jamais affiché.", az: "Bu server giriş tələb edir. “Daxil ol” brauzerini açır; token şifrələnmiş saxlanır və interfeysdə göstərilmir.",
  },
  mcpHostTitle: {
    tr: "NovaCode'u MCP sunucusu olarak aç", en: "Expose NovaCode as an MCP server", de: "NovaCode als MCP-Server freigeben", ru: "Открыть NovaCode как MCP-сервер", ar: "إتاحة NovaCode كخادم MCP", es: "Exponer NovaCode como servidor MCP", fr: "Exposer NovaCode comme serveur MCP", az: "NovaCode-u MCP serveri kimi aç",
  },
  mcpHostDesc: {
    tr: "Diğer araçlar ve asistanlar (VS Code, Claude Desktop vb.) açık çalışma klasörünü salt okunur araçlarla kullanabilir. Yalnız bu bilgisayardan (127.0.0.1) ve token ile erişilir; yazma ve komut aracı yoktur.", en: "Other tools and assistants (VS Code, Claude Desktop, etc.) can use the open workspace through read-only tools. Reachable only from this computer (127.0.0.1) with a token; there are no write or command tools.", de: "Andere Tools und Assistenten (VS Code, Claude Desktop usw.) können den geöffneten Arbeitsbereich über schreibgeschützte Werkzeuge nutzen. Nur von diesem Computer (127.0.0.1) mit Token erreichbar; es gibt keine Schreib- oder Befehlswerkzeuge.", ru: "Другие инструменты и ассистенты (VS Code, Claude Desktop и др.) смогут использовать открытую папку через инструменты только для чтения. Доступ только с этого компьютера (127.0.0.1) по токену; инструментов записи и команд нет.", ar: "يمكن للأدوات والمساعدين الآخرين (VS Code وClaude Desktop وغيرها) استخدام مجلد العمل المفتوح عبر أدوات للقراءة فقط. الوصول من هذا الحاسوب فقط (127.0.0.1) وبرمز؛ لا توجد أدوات كتابة أو أوامر.", es: "Otras herramientas y asistentes (VS Code, Claude Desktop, etc.) pueden usar el espacio de trabajo abierto con herramientas de solo lectura. Solo accesible desde este equipo (127.0.0.1) con token; no hay herramientas de escritura ni comandos.", fr: "D'autres outils et assistants (VS Code, Claude Desktop, etc.) peuvent utiliser l'espace de travail ouvert via des outils en lecture seule. Accessible uniquement depuis cet ordinateur (127.0.0.1) avec un jeton ; aucun outil d'écriture ni de commande.", az: "Digər alətlər və köməkçilər (VS Code, Claude Desktop və s.) açıq iş qovluğunu yalnız oxu alətləri ilə istifadə edə bilər. Yalnız bu kompüterdən (127.0.0.1) və token ilə əlçatandır; yazma və əmr aləti yoxdur.",
  },
  mcpSectionServers: {
    tr: "Sunucular", en: "Servers", de: "Server", ru: "Серверы", ar: "الخوادم", es: "Servidores", fr: "Serveurs", az: "Serverlər",
  },
  mcpHostOn: {
    tr: "Sunucu açık", en: "Server on", de: "Server an", ru: "Сервер включён", ar: "الخادم قيد التشغيل", es: "Servidor activo", fr: "Serveur actif", az: "Server aktivdir",
  },
  mcpHostUrl: {
    tr: "Adres", en: "URL", de: "Adresse", ru: "Адрес", ar: "العنوان", es: "Dirección", fr: "Adresse", az: "Ünvan",
  },
  mcpHostToken: {
    tr: "Token (gizli tut)", en: "Token (keep secret)", de: "Token (geheim halten)", ru: "Токен (держи в секрете)", ar: "الرمز (أبقِه سريًا)", es: "Token (mantenlo secreto)", fr: "Jeton (garde-le secret)", az: "Token (gizli saxla)",
  },
  mcpHostShow: {
    tr: "Göster", en: "Show", de: "Anzeigen", ru: "Показать", ar: "إظهار", es: "Mostrar", fr: "Afficher", az: "Göstər",
  },
  mcpHostHide: {
    tr: "Gizle", en: "Hide", de: "Verbergen", ru: "Скрыть", ar: "إخفاء", es: "Ocultar", fr: "Masquer", az: "Gizlət",
  },
  mcpHostCopySnippet: {
    tr: "İstemci yapılandırmasını kopyala", en: "Copy client configuration", de: "Client-Konfiguration kopieren", ru: "Скопировать конфигурацию клиента", ar: "نسخ إعداد العميل", es: "Copiar configuración del cliente", fr: "Copier la configuration du client", az: "Müştəri konfiqurasiyasını kopyala",
  },
  mcpHostRotate: {
    tr: "Token'ı yenile", en: "Rotate token", de: "Token erneuern", ru: "Обновить токен", ar: "تجديد الرمز", es: "Renovar token", fr: "Renouveler le jeton", az: "Tokeni yenilə",
  },
  mcpHostActivity: {
    tr: "Son etkinlik", en: "Recent activity", de: "Letzte Aktivität", ru: "Недавняя активность", ar: "النشاط الأخير", es: "Actividad reciente", fr: "Activité récente", az: "Son fəaliyyət",
  },
  mcpHostNone: {
    tr: "Henüz istek yok.", en: "No requests yet.", de: "Noch keine Anfragen.", ru: "Запросов пока нет.", ar: "لا توجد طلبات بعد.", es: "Aún no hay solicitudes.", fr: "Aucune requête pour l'instant.", az: "Hələ sorğu yoxdur.",
  },
  mcpApprSampling: {
    tr: "Sunucu model yanıtı istiyor", en: "Server asks for a model reply", de: "Server fordert eine Modellantwort an", ru: "Сервер запрашивает ответ модели", ar: "يطلب الخادم ردًا من النموذج", es: "El servidor pide una respuesta del modelo", fr: "Le serveur demande une réponse du modèle", az: "Server model cavabı istəyir"
  },
  mcpApprHostWrite: {
    tr: "Harici istemci dosya yazmak istiyor", en: "An external client wants to write a file", de: "Ein externer Client möchte eine Datei schreiben", ru: "Внешний клиент хочет записать файл", ar: "يريد عميل خارجي كتابة ملف", es: "Un cliente externo quiere escribir un archivo", fr: "Un client externe veut écrire un fichier", az: "Xarici müştəri fayl yazmaq istəyir"
  },
  mcpApprSamplingNote: {
    tr: "Yanıtı yerel modelin üretir; yanıt bu MCP sunucusuna gönderilir. İstediğin an reddedebilirsin.", en: "The local model writes the reply and it is sent to this MCP server. You can deny at any time.", de: "Das lokale Modell erstellt die Antwort; sie wird an diesen MCP-Server gesendet. Du kannst jederzeit ablehnen.", ru: "Ответ создаёт локальная модель, он отправляется этому MCP-серверу. Ты можешь отклонить в любой момент.", ar: "يكتب النموذج المحلي الرد ويُرسل إلى خادم MCP هذا. يمكنك الرفض في أي وقت.", es: "El modelo local escribe la respuesta y se envía a este servidor MCP. Puedes rechazar en cualquier momento.", fr: "Le modèle local rédige la réponse et elle est envoyée à ce serveur MCP. Tu peux refuser à tout moment.", az: "Cavabı yerli model yazır və bu MCP serverinə göndərilir. İstədiyin vaxt rədd edə bilərsən."
  },
  mcpApprHostNote: {
    tr: "İzin verirsen değişiklik çalışma klasörüne yazılır. Reddedersen dosya değişmez.", en: "If you allow, the change is written to the workspace. If you deny, nothing changes.", de: "Wenn du erlaubst, wird die Änderung in den Arbeitsordner geschrieben. Bei Ablehnung bleibt alles unverändert.", ru: "Если разрешишь, изменение запишется в рабочую папку. Если откажешь, ничего не изменится.", ar: "إذا سمحت تُكتب التعديلات في مجلد العمل. وإذا رفضت فلن يتغير شيء.", es: "Si permites, el cambio se escribe en la carpeta de trabajo. Si rechazas, no cambia nada.", fr: "Si tu autorises, la modification est écrite dans le dossier de travail. Si tu refuses, rien ne change.", az: "İcazə versən dəyişiklik iş qovluğuna yazılır. Rədd etsən heç nə dəyişmir."
  },
  mcpApprAllow: {
    tr: "İzin ver", en: "Allow", de: "Erlauben", ru: "Разрешить", ar: "سماح", es: "Permitir", fr: "Autoriser", az: "İcazə ver"
  },
  mcpApprDeny: {
    tr: "Reddet", en: "Deny", de: "Ablehnen", ru: "Отклонить", ar: "رفض", es: "Rechazar", fr: "Refuser", az: "Rədd et"
  },
  mcpApprQueue: {
    tr: "bekleyen istek", en: "pending", de: "ausstehend", ru: "в очереди", ar: "قيد الانتظار", es: "pendientes", fr: "en attente", az: "gözləyən"
  },
  mcpSampling: {
    tr: "Model yanıtına izin ver", en: "Allow model replies", de: "Modellantworten erlauben", ru: "Разрешить ответы модели", ar: "السماح بردود النموذج", es: "Permitir respuestas del modelo", fr: "Autoriser les réponses du modèle", az: "Model cavablarına icazə ver"
  },
  mcpSamplingTip: {
    tr: "Sunucu yerel modelinden yanıt isteyebilir. Her istek ayrıca sana sorulur.", en: "The server may ask your local model for replies. Every request asks you first.", de: "Der Server darf dein lokales Modell um Antworten bitten. Jede Anfrage wird dir vorgelegt.", ru: "Сервер может запрашивать ответы у локальной модели. Каждый запрос подтверждается тобой.", ar: "يمكن للخادم طلب ردود من نموذجك المحلي. يُطلب إذنك لكل طلب.", es: "El servidor puede pedir respuestas a tu modelo local. Cada solicitud te pregunta antes.", fr: "Le serveur peut demander des réponses à ton modèle local. Chaque requête te demande d'abord.", az: "Server yerli modelindən cavab istəyə bilər. Hər sorğu əvvəlcə sənə verilir."
  },
  mcpPrivNet: {
    tr: "Yerel ağa izin ver", en: "Allow local network", de: "Lokales Netz erlauben", ru: "Разрешить локальную сеть", ar: "السماح بالشبكة المحلية", es: "Permitir red local", fr: "Autoriser le réseau local", az: "Yerli şəbəkəyə icazə ver"
  },
  mcpPrivNetTip: {
    tr: "Ağ koruması bu sunucunun özel/yerel ağ adreslerine bağlanmasını engeller. Yalnız güvendiğin bir sunucu için aç.", en: "Network protection blocks this server from private/local addresses. Turn on only for a server you trust.", de: "Der Netzwerkschutz sperrt private/lokale Adressen für diesen Server. Nur für vertrauenswürdige Server aktivieren.", ru: "Сетевая защита блокирует для этого сервера частные и локальные адреса. Включай только для доверенного сервера.", ar: "تمنع حماية الشبكة هذا الخادم من العناوين الخاصة والمحلية. فعّلها فقط لخادم تثق به.", es: "La protección de red bloquea las direcciones privadas o locales para este servidor. Actívala solo para uno de confianza.", fr: "La protection réseau bloque les adresses privées/locales pour ce serveur. Active-la seulement pour un serveur de confiance.", az: "Şəbəkə qoruması bu serverin özəl/yerli ünvanlara qoşulmasını əngəlləyir. Yalnız etibar etdiyin server üçün aç."
  },
  mcpHostWrites: {
    tr: "Dosya yazma araçlarına izin ver", en: "Allow file-writing tools", de: "Schreibwerkzeuge erlauben", ru: "Разрешить инструменты записи файлов", ar: "السماح بأدوات كتابة الملفات", es: "Permitir herramientas de escritura", fr: "Autoriser les outils d'écriture", az: "Fayl yazma alətlərinə icazə ver"
  },
  mcpHostWritesTip: {
    tr: "Harici istemciler write_file ve replace_in_file kullanabilir. Her yazma sana sorulur; komut çalıştırma yoktur.", en: "External clients can use write_file and replace_in_file. Every write asks you first; there is no command execution.", de: "Externe Clients können write_file und replace_in_file nutzen. Jedes Schreiben wird dir vorgelegt; Befehle werden nie ausgeführt.", ru: "Внешние клиенты могут использовать write_file и replace_in_file. Каждая запись подтверждается тобой; команд нет.", ar: "يمكن للعملاء الخارجيين استخدام write_file وreplace_in_file. تُطلب موافقتك لكل كتابة، ولا يوجد تنفيذ للأوامر.", es: "Los clientes externos pueden usar write_file y replace_in_file. Cada escritura te pregunta antes; no hay ejecución de comandos.", fr: "Les clients externes peuvent utiliser write_file et replace_in_file. Chaque écriture te demande d'abord ; aucune commande n'est exécutée.", az: "Xarici müştərilər write_file və replace_in_file istifadə edə bilər. Hər yazma sənə verilir; əmr icrası yoxdur."
  },
  mcpAskElicit: {
    tr: "Sunucu senden bilgi istiyor", en: "Server asks you for information", de: "Server bittet dich um Angaben", ru: "Сервер запрашивает у тебя данные", ar: "يطلب الخادم معلومات منك", es: "El servidor te pide información", fr: "Le serveur te demande des informations", az: "Server səndən məlumat istəyir"
  },
  mcpAskInput: {
    tr: "Sunucunun başlaması için değer gerekli", en: "A value is needed to start the server", de: "Zum Start des Servers wird ein Wert benötigt", ru: "Для запуска сервера нужно значение", ar: "مطلوب قيمة لتشغيل الخادم", es: "Se necesita un valor para iniciar el servidor", fr: "Une valeur est nécessaire pour démarrer le serveur", az: "Serverin başlaması üçün dəyər lazımdır"
  },
  mcpAskElicitNote: {
    tr: "Yanıtın yalnız bu MCP sunucusuna gider. Parola, anahtar gibi gizli bilgi yazma.", en: "Your answer goes only to this MCP server. Do not enter passwords or keys.", de: "Deine Antwort geht nur an diesen MCP-Server. Gib keine Passwörter oder Schlüssel ein.", ru: "Ответ уйдёт только этому MCP-серверу. Не вводи пароли и ключи.", ar: "يذهب ردك إلى خادم MCP هذا فقط. لا تُدخل كلمات مرور أو مفاتيح.", es: "Tu respuesta va solo a este servidor MCP. No escribas contraseñas ni claves.", fr: "Ta réponse va uniquement à ce serveur MCP. Ne saisis pas de mots de passe ni de clés.", az: "Cavabın yalnız bu MCP serverinə gedir. Parol və açar yazma."
  },
  mcpAskInputNote: {
    tr: "Değer yalnız bellekte tutulur, dosyaya yazılmaz; uygulama kapanınca silinir.", en: "The value is kept in memory only, never written to a file, and is removed when the app closes.", de: "Der Wert bleibt nur im Arbeitsspeicher, wird nie in eine Datei geschrieben und beim Beenden gelöscht.", ru: "Значение хранится только в памяти, не записывается в файл и удаляется при закрытии приложения.", ar: "تُحفظ القيمة في الذاكرة فقط ولا تُكتب في ملف وتُحذف عند إغلاق التطبيق.", es: "El valor se guarda solo en memoria, nunca en un archivo, y se borra al cerrar la aplicación.", fr: "La valeur reste en mémoire uniquement, n'est jamais écrite dans un fichier et disparaît à la fermeture de l'application.", az: "Dəyər yalnız yaddaşda saxlanır, fayla yazılmır və tətbiq bağlananda silinir."
  },
  mcpAskSend: {
    tr: "Gönder", en: "Send", de: "Senden", ru: "Отправить", ar: "إرسال", es: "Enviar", fr: "Envoyer", az: "Göndər"
  },
  mcpAskDecline: {
    tr: "Vazgeç", en: "Decline", de: "Ablehnen", ru: "Отказаться", ar: "رفض", es: "Rechazar", fr: "Refuser", az: "İmtina et"
  },
  mcpAskRequired: {
    tr: "zorunlu", en: "required", de: "Pflicht", ru: "обязательно", ar: "مطلوب", es: "obligatorio", fr: "obligatoire", az: "məcburi"
  },
  mcpElicitation: {
    tr: "Sunucu bana soru sorabilsin", en: "Let the server ask me questions", de: "Server darf mir Fragen stellen", ru: "Разрешить серверу задавать вопросы", ar: "السماح للخادم بطرح أسئلة", es: "Permitir que el servidor me haga preguntas", fr: "Autoriser le serveur à me poser des questions", az: "Server mənə sual verə bilsin"
  },
  mcpElicitationTip: {
    tr: "Sunucu form/soru penceresi açabilir. Her istek ayrıca gösterilir; parola ve anahtar istenemez.", en: "The server may open a form or question dialog. Each request is shown separately; passwords and keys cannot be requested.", de: "Der Server darf Formulare oder Fragen anzeigen. Jede Anfrage wird einzeln gezeigt; Passwörter und Schlüssel sind ausgeschlossen.", ru: "Сервер может открывать форму или вопрос. Каждый запрос показывается отдельно; пароли и ключи запрашивать нельзя.", ar: "يمكن للخادم فتح نموذج أو سؤال. يُعرض كل طلب على حدة، ولا يمكن طلب كلمات المرور والمفاتيح.", es: "El servidor puede abrir un formulario o pregunta. Cada solicitud se muestra por separado; no se pueden pedir contraseñas ni claves.", fr: "Le serveur peut ouvrir un formulaire ou une question. Chaque demande est affichée séparément ; mots de passe et clés interdits.", az: "Server forma və ya sual aça bilər. Hər sorğu ayrıca göstərilir; parol və açar istənə bilməz."
  },
  mcpOpenEditor: {
    tr: "Editörde aç", en: "Open in editor", de: "Im Editor öffnen", ru: "Открыть в редакторе", ar: "فتح في المحرر", es: "Abrir en el editor", fr: "Ouvrir dans l'éditeur", az: "Redaktorda aç"
  },
  mcpWatch: {
    tr: "Canlı izle", en: "Watch live", de: "Live verfolgen", ru: "Следить", ar: "متابعة مباشرة", es: "Seguir en vivo", fr: "Suivre en direct", az: "Canlı izlə"
  },
  mcpWatching: {
    tr: "İzleniyor", en: "Watching", de: "Wird verfolgt", ru: "Отслеживается", ar: "قيد المتابعة", es: "Siguiendo", fr: "Suivi en cours", az: "İzlənir"
  },
  mcpLoginDevice: {
    tr: "Cihaz koduyla giriş", en: "Sign in with a device code", de: "Mit Gerätecode anmelden", ru: "Войти по коду устройства", ar: "تسجيل الدخول برمز الجهاز", es: "Iniciar sesión con código de dispositivo", fr: "Se connecter avec un code d'appareil", az: "Cihaz kodu ilə giriş"
  },
  mcpDeviceHint: {
    tr: "Bu adresi herhangi bir cihazda aç ve kodu gir. Onaylayınca NovaCode kendiliğinden bağlanır.", en: "Open this address on any device and enter the code. NovaCode connects automatically once you approve.", de: "Öffne diese Adresse auf einem beliebigen Gerät und gib den Code ein. Nach der Freigabe verbindet sich NovaCode automatisch.", ru: "Открой этот адрес на любом устройстве и введи код. После подтверждения NovaCode подключится сам.", ar: "افتح هذا العنوان على أي جهاز وأدخل الرمز. يتصل NovaCode تلقائيًا بعد الموافقة.", es: "Abre esta dirección en cualquier dispositivo e introduce el código. NovaCode se conecta solo al aprobar.", fr: "Ouvre cette adresse sur n'importe quel appareil et saisis le code. NovaCode se connecte seul après validation.", az: "Bu ünvanı istənilən cihazda aç və kodu daxil et. Təsdiqləyəndə NovaCode avtomatik qoşulur."
  },
  mcpDeviceCancel: {
    tr: "Vazgeç", en: "Cancel", de: "Abbrechen", ru: "Отмена", ar: "إلغاء", es: "Cancelar", fr: "Annuler", az: "Ləğv et"
  },
  mcpDeviceCopy: {
    tr: "Kodu kopyala", en: "Copy code", de: "Code kopieren", ru: "Копировать код", ar: "نسخ الرمز", es: "Copiar código", fr: "Copier le code", az: "Kodu kopyala"
  },
  mcpTplRead: {
    tr: "Oku", en: "Read", de: "Lesen", ru: "Читать", ar: "قراءة", es: "Leer", fr: "Lire", az: "Oxu"
  },
  mcpTplTitle: {
    tr: "Kaynak şablonları", en: "Resource templates", de: "Ressourcenvorlagen", ru: "Шаблоны ресурсов", ar: "قوالب الموارد", es: "Plantillas de recursos", fr: "Modèles de ressources", az: "Resurs şablonları"
  },
  mcpPanelSummary: {
    tr: "{r}/{n} çalışıyor · {t} araç", en: "{r}/{n} running · {t} tools", de: "{r}/{n} aktiv · {t} Werkzeuge", ru: "{r}/{n} работает · инструментов: {t}", ar: "{r}/{n} يعمل · {t} أداة", es: "{r}/{n} activos · {t} herramientas", fr: "{r}/{n} actifs · {t} outils", az: "{r}/{n} işləyir · {t} alət"
  },
  mcpPanelAttention: {
    tr: "{n} sunucu ilgi bekliyor", en: "{n} servers need attention", de: "{n} Server brauchen Aufmerksamkeit", ru: "Серверов, требующих внимания: {n}", ar: "{n} خوادم تحتاج إلى انتباه", es: "{n} servidores requieren atención", fr: "{n} serveurs demandent de l'attention", az: "{n} server diqqət gözləyir"
  },
  mcpPanelAdd: {
    tr: "Sunucu ekle", en: "Add a server", de: "Server hinzufügen", ru: "Добавить сервер", ar: "إضافة خادم", es: "Añadir servidor", fr: "Ajouter un serveur", az: "Server əlavə et"
  },
  mcpPanelSettings: {
    tr: "MCP ayarlarını aç", en: "Open MCP settings", de: "MCP-Einstellungen öffnen", ru: "Открыть настройки MCP", ar: "فتح إعدادات MCP", es: "Abrir ajustes de MCP", fr: "Ouvrir les réglages MCP", az: "MCP parametrlərini aç"
  },
  mcpPanelRefresh: {
    tr: "Yenile", en: "Refresh", de: "Aktualisieren", ru: "Обновить", ar: "تحديث", es: "Actualizar", fr: "Actualiser", az: "Yenilə"
  },
  mcpPanelNoTools: {
    tr: "Araç yok", en: "No tools", de: "Keine Werkzeuge", ru: "Нет инструментов", ar: "لا توجد أدوات", es: "Sin herramientas", fr: "Aucun outil", az: "Alət yoxdur"
  },
  mcpPanelMore: {
    tr: "+{n} daha", en: "+{n} more", de: "+{n} weitere", ru: "ещё {n}", ar: "+{n} أخرى", es: "+{n} más", fr: "+{n} de plus", az: "+{n} daha"
  },
  mcpPanelFailed: {
    tr: "İşlem tamamlanamadı", en: "The action could not be completed", de: "Aktion konnte nicht abgeschlossen werden", ru: "Не удалось выполнить действие", ar: "تعذر إكمال الإجراء", es: "No se pudo completar la acción", fr: "L'action n'a pas pu aboutir", az: "Əməliyyat tamamlanmadı"
  },
} satisfies Record<string, Dict>;

export type McpTextKey = keyof typeof MCP_TEXT;

registerTexts(MCP_TEXT);
