// Hata ayıklayıcı, dil sunucusu ve gelişmiş terminal arayüz metinleri (8 dil). Ana pakette değil, bu bölümlerle birlikte gecikmeli yüklenir.
// Modül yüklenince kendini t() kaydına ekler; kullanan bileşenler bu dosyayı içe aktarmalıdır.
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const DEV_TEXT = {
  dbgTitle: {
    tr: "Hata ayıkla", en: "Debug", de: "Debuggen", ru: "Отладка", ar: "التصحيح", es: "Depurar", fr: "Déboguer", az: "Debaq",
  },
  dbgStart: {
    tr: "Hata ayıklamayı başlat", en: "Start debugging", de: "Debugging starten", ru: "Начать отладку", ar: "بدء التصحيح", es: "Iniciar depuración", fr: "Démarrer le débogage", az: "Debaqı başlat",
  },
  dbgStop: {
    tr: "Hata ayıklamayı durdur (Shift+F5)", en: "Stop debugging (Shift+F5)", de: "Debugging beenden (Shift+F5)", ru: "Остановить отладку (Shift+F5)", ar: "إيقاف التصحيح (Shift+F5)", es: "Detener depuración (Shift+F5)", fr: "Arrêter le débogage (Shift+F5)", az: "Debaqı dayandır (Shift+F5)",
  },
  dbgContinue: {
    tr: "Devam", en: "Continue", de: "Fortsetzen", ru: "Продолжить", ar: "متابعة", es: "Continuar", fr: "Continuer", az: "Davam",
  },
  dbgStepOver: {
    tr: "Adım at (F10)", en: "Step over (F10)", de: "Überspringen (F10)", ru: "Шаг с обходом (F10)", ar: "تخطّي (F10)", es: "Paso por encima (F10)", fr: "Pas à pas principal (F10)", az: "Üstündən keç (F10)",
  },
  dbgStepInto: {
    tr: "İçine gir (F11)", en: "Step into (F11)", de: "Einzelschritt (F11)", ru: "Шаг с заходом (F11)", ar: "الدخول (F11)", es: "Paso al interior (F11)", fr: "Pas à pas détaillé (F11)", az: "İçinə gir (F11)",
  },
  dbgStepOut: {
    tr: "Dışına çık (Shift+F11)", en: "Step out (Shift+F11)", de: "Ausführen bis Rücksprung (Shift+F11)", ru: "Шаг с выходом (Shift+F11)", ar: "الخروج (Shift+F11)", es: "Paso para salir (Shift+F11)", fr: "Pas à pas sortant (Shift+F11)", az: "Çıx (Shift+F11)",
  },
  dbgPause: {
    tr: "Duraklat", en: "Pause", de: "Anhalten", ru: "Пауза", ar: "إيقاف مؤقت", es: "Pausar", fr: "Pause", az: "Fasilə",
  },
  dbgVariables: {
    tr: "Değişkenler", en: "Variables", de: "Variablen", ru: "Переменные", ar: "المتغيّرات", es: "Variables", fr: "Variables", az: "Dəyişənlər",
  },
  dbgCallStack: {
    tr: "Çağrı yığını", en: "Call stack", de: "Aufrufliste", ru: "Стек вызовов", ar: "مكدس الاستدعاءات", es: "Pila de llamadas", fr: "Pile d’appels", az: "Çağırış yığını",
  },
  dbgBreakpoints: {
    tr: "Kesme noktaları", en: "Breakpoints", de: "Haltepunkte", ru: "Точки останова", ar: "نقاط التوقف", es: "Puntos de interrupción", fr: "Points d’arrêt", az: "Dayanma nöqtələri",
  },
  dbgConsole: {
    tr: "Hata ayıklama konsolu", en: "Debug console", de: "Debugkonsole", ru: "Консоль отладки", ar: "وحدة تحكم التصحيح", es: "Consola de depuración", fr: "Console de débogage", az: "Debaq konsolu",
  },
  dbgNoSession: {
    tr: "Etkin oturum yok. Bir JavaScript dosyası açıp başlat.", en: "No active session. Open a JavaScript file and start.", de: "Keine aktive Sitzung. Öffne eine JavaScript-Datei und starte.", ru: "Нет активной сессии. Откройте файл JavaScript и запустите.", ar: "لا توجد جلسة نشطة. افتح ملف JavaScript وابدأ.", es: "No hay sesión activa. Abre un archivo JavaScript e inicia.", fr: "Aucune session active. Ouvre un fichier JavaScript et démarre.", az: "Aktiv sessiya yoxdur. JavaScript faylı açıb başlat.",
  },
  dbgOnlyJs: {
    tr: "Hata ayıklama şimdilik JavaScript (.js, .mjs, .cjs) dosyalarında çalışır.", en: "Debugging currently works for JavaScript files (.js, .mjs, .cjs).", de: "Debugging funktioniert derzeit für JavaScript-Dateien (.js, .mjs, .cjs).", ru: "Отладка пока работает для файлов JavaScript (.js, .mjs, .cjs).", ar: "يعمل التصحيح حالياً مع ملفات JavaScript (.js و.mjs و.cjs).", es: "La depuración funciona por ahora con archivos JavaScript (.js, .mjs, .cjs).", fr: "Le débogage fonctionne pour l’instant avec les fichiers JavaScript (.js, .mjs, .cjs).", az: "Debaq hələlik JavaScript fayllarında (.js, .mjs, .cjs) işləyir.",
  },
  dbgNeedFolder: {
    tr: "Hata ayıklamak için önce bir klasör aç.", en: "Open a folder first to debug.", de: "Öffne zum Debuggen zuerst einen Ordner.", ru: "Сначала откройте папку для отладки.", ar: "افتح مجلداً أولاً للتصحيح.", es: "Abre primero una carpeta para depurar.", fr: "Ouvre d’abord un dossier pour déboguer.", az: "Debaq üçün əvvəlcə qovluq aç.",
  },
  dbgRunning: {
    tr: "Çalışıyor…", en: "Running…", de: "Läuft…", ru: "Выполняется…", ar: "قيد التشغيل…", es: "Ejecutando…", fr: "En cours…", az: "İşləyir…",
  },
  dbgStarting: {
    tr: "Başlatılıyor…", en: "Starting…", de: "Wird gestartet…", ru: "Запуск…", ar: "جارٍ البدء…", es: "Iniciando…", fr: "Démarrage…", az: "Başladılır…",
  },
  dbgPausedAt: {
    tr: "Durdu", en: "Paused", de: "Angehalten", ru: "Приостановлено", ar: "متوقف", es: "En pausa", fr: "En pause", az: "Dayandı",
  },
  dbgExited: {
    tr: "Süreç bitti (kod {c})", en: "Process exited (code {c})", de: "Prozess beendet (Code {c})", ru: "Процесс завершён (код {c})", ar: "انتهت العملية (الرمز {c})", es: "Proceso terminado (código {c})", fr: "Processus terminé (code {c})", az: "Proses bitdi (kod {c})",
  },
  dbgEvalPlaceholder: {
    tr: "İfade değerlendir…", en: "Evaluate expression…", de: "Ausdruck auswerten…", ru: "Вычислить выражение…", ar: "تقييم تعبير…", es: "Evaluar expresión…", fr: "Évaluer une expression…", az: "İfadəni qiymətləndir…",
  },
  dbgCondEdit: {
    tr: "Koşul veya günlük noktası", en: "Condition or logpoint", de: "Bedingung oder Logpoint", ru: "Условие или logpoint", ar: "شرط أو نقطة تسجيل", es: "Condición o logpoint", fr: "Condition ou logpoint", az: "Şərt və ya logpoint",
  },
  dbgCondPlaceholder: {
    tr: "Koşul (ör. i > 3) ya da log: mesaj {x}", en: "Condition (e.g. i > 3) or log: message {x}", de: "Bedingung (z. B. i > 3) oder log: Nachricht {x}", ru: "Условие (напр. i > 3) или log: сообщение {x}", ar: "شرط (مثل i > 3) أو log: رسالة {x}", es: "Condición (p. ej. i > 3) o log: mensaje {x}", fr: "Condition (ex. i > 3) ou log : message {x}", az: "Şərt (məs. i > 3) və ya log: mesaj {x}",
  },
  diskTitle: {
    tr: "Disk kullanımı", en: "Disk usage", de: "Speichernutzung", ru: "Использование диска", ar: "استخدام القرص", es: "Uso de disco", fr: "Utilisation du disque", az: "Disk istifadəsi",
  },
  diskTotal: {
    tr: "Uygulama verisi: {size}", en: "App data: {size}", de: "App-Daten: {size}", ru: "Данные приложения: {size}", ar: "بيانات التطبيق: {size}", es: "Datos de la aplicación: {size}", fr: "Données de l'application : {size}", az: "Tətbiq məlumatı: {size}",
  },
  diskK_history: {
    tr: "Yerel geçmiş", en: "Local history", de: "Lokaler Verlauf", ru: "Локальная история", ar: "السجل المحلي", es: "Historial local", fr: "Historique local", az: "Yerli tarixçə",
  },
  diskK_extensions: {
    tr: "Eklentiler", en: "Extensions", de: "Erweiterungen", ru: "Расширения", ar: "الإضافات", es: "Extensiones", fr: "Extensions", az: "Əlavələr",
  },
  diskK_v8cache: {
    tr: "Hızlı başlangıç önbelleği", en: "Startup code cache", de: "Start-Code-Cache", ru: "Кэш кода запуска", ar: "ذاكرة الإقلاع المؤقتة", es: "Caché de arranque", fr: "Cache de démarrage", az: "Başlanğıc keşi",
  },
  diskK_cache: {
    tr: "Tarayıcı önbelleği", en: "Browser cache", de: "Browser-Cache", ru: "Кэш браузера", ar: "ذاكرة المتصفح المؤقتة", es: "Caché del navegador", fr: "Cache du navigateur", az: "Brauzer keşi",
  },
  diskK_codeCache: {
    tr: "Kod önbelleği", en: "Code cache", de: "Code-Cache", ru: "Кэш кода", ar: "ذاكرة الشيفرة المؤقتة", es: "Caché de código", fr: "Cache de code", az: "Kod keşi",
  },
  diskK_gpuCache: {
    tr: "Grafik önbelleği", en: "Graphics cache", de: "Grafik-Cache", ru: "Графический кэш", ar: "ذاكرة الرسوميات المؤقتة", es: "Caché de gráficos", fr: "Cache graphique", az: "Qrafik keşi",
  },
  diskNote: {
    tr: "Yalnız bu cihazda ölçülür, yol gösterilmez, hiçbir şey silinmez. Yerel geçmişi temizlemek için Ayarlar'daki “Yerel verilerim” bölümünü kullan.", en: "Measured on this device only; no paths are shown and nothing is deleted. To clear local history use the local data section in Settings.", de: "Nur auf diesem Gerät gemessen; keine Pfade, nichts wird gelöscht. Den lokalen Verlauf leerst du im Bereich lokale Daten in den Einstellungen.", ru: "Измеряется только на этом устройстве; пути не показываются, ничего не удаляется. Локальную историю очищайте в разделе локальных данных в настройках.", ar: "يُقاس على هذا الجهاز فقط؛ لا تُعرض مسارات ولا يُحذف شيء. لمسح السجل المحلي استخدم قسم البيانات المحلية في الإعدادات.", es: "Se mide solo en este dispositivo; no se muestran rutas ni se borra nada. Para limpiar el historial local usa la sección de datos locales en Ajustes.", fr: "Mesuré uniquement sur cet appareil ; aucun chemin affiché, rien n'est supprimé. Pour vider l'historique local, utilise la section des données locales dans les réglages.", az: "Yalnız bu cihazda ölçülür, yol göstərilmir, heç nə silinmir. Yerli tarixçəni təmizləmək üçün Ayarlardakı yerli məlumat bölməsindən istifadə et.",
  },
  hexTitle: {
    tr: "Hex görünümü", en: "Hex view", de: "Hex-Ansicht", ru: "Шестнадцатеричный вид", ar: "عرض سداسي عشري", es: "Vista hexadecimal", fr: "Vue hexadécimale", az: "Hex görünüşü",
  },
  hexNote: {
    tr: "Etkin dosyanın ham baytları. Salt okunur; dosya yalnız bu cihazda okunur, hiçbir şey gönderilmez.", en: "Raw bytes of the active file. Read-only; the file is read on this device only and nothing is sent.", de: "Rohe Bytes der aktiven Datei. Schreibgeschützt; die Datei wird nur auf diesem Gerät gelesen, nichts wird gesendet.", ru: "Необработанные байты активного файла. Только чтение; файл читается только на этом устройстве, ничего не отправляется.", ar: "البايتات الخام للملف النشط. للقراءة فقط؛ يُقرأ الملف على هذا الجهاز فقط ولا يُرسل شيء.", es: "Bytes sin procesar del archivo activo. Solo lectura; el archivo se lee solo en este dispositivo y no se envía nada.", fr: "Octets bruts du fichier actif. Lecture seule ; le fichier est lu uniquement sur cet appareil, rien n'est envoyé.", az: "Aktiv faylın xam baytları. Yalnız oxunur; fayl yalnız bu cihazda oxunur, heç nə göndərilmir.",
  },
  hexFail: {
    tr: "Bu dosya okunamadı (açık, çalışma alanı içinde bir yerel dosya olmalı).", en: "This file could not be read (it must be an open local file inside the workspace).", de: "Diese Datei konnte nicht gelesen werden (muss eine geöffnete lokale Datei im Arbeitsbereich sein).", ru: "Не удалось прочитать файл (нужен открытый локальный файл в рабочей области).", ar: "تعذّرت قراءة هذا الملف (يجب أن يكون ملفًا محليًا مفتوحًا داخل مساحة العمل).", es: "No se pudo leer este archivo (debe ser un archivo local abierto dentro del espacio de trabajo).", fr: "Impossible de lire ce fichier (il doit être un fichier local ouvert dans l'espace de travail).", az: "Bu fayl oxuna bilmədi (iş sahəsindəki açıq yerli fayl olmalıdır).",
  },
  hexPrev: {
    tr: "Önceki", en: "Previous", de: "Zurück", ru: "Назад", ar: "السابق", es: "Anterior", fr: "Précédent", az: "Əvvəlki",
  },
  hexNext: {
    tr: "Sonraki", en: "Next", de: "Weiter", ru: "Далее", ar: "التالي", es: "Siguiente", fr: "Suivant", az: "Növbəti",
  },
  hexClose: {
    tr: "Kapat", en: "Close", de: "Schließen", ru: "Закрыть", ar: "إغلاق", es: "Cerrar", fr: "Fermer", az: "Bağla",
  },
  mdTocInsert: {
    tr: "Markdown: içindekiler ekle", en: "Markdown: insert table of contents", de: "Markdown: Inhaltsverzeichnis einfügen", ru: "Markdown: вставить оглавление", ar: "Markdown: إدراج جدول المحتويات", es: "Markdown: insertar tabla de contenidos", fr: "Markdown : insérer la table des matières", az: "Markdown: məzmun cədvəli əlavə et",
  },
  mdTableFormat: {
    tr: "Markdown: tabloyu hizala", en: "Markdown: align table", de: "Markdown: Tabelle ausrichten", ru: "Markdown: выровнять таблицу", ar: "Markdown: محاذاة الجدول", es: "Markdown: alinear tabla", fr: "Markdown : aligner le tableau", az: "Markdown: cədvəli düzlə",
  },
  envTitle: {
    tr: "Ortam kontrolü", en: "Environment check", de: "Umgebungsprüfung", ru: "Проверка окружения", ar: "فحص البيئة", es: "Comprobación del entorno", fr: "Vérification de l'environnement", az: "Mühit yoxlaması",
  },
  envCopy: {
    tr: "Tanıyı kopyala", en: "Copy diagnostics", de: "Diagnose kopieren", ru: "Копировать диагностику", ar: "نسخ التشخيص", es: "Copiar diagnóstico", fr: "Copier le diagnostic", az: "Diaqnostikanı kopyala",
  },
  envCopied: {
    tr: "Kopyalandı", en: "Copied", de: "Kopiert", ru: "Скопировано", ar: "تم النسخ", es: "Copiado", fr: "Copié", az: "Kopyalandı",
  },
  envMissing: {
    tr: "bulunamadı", en: "not found", de: "nicht gefunden", ru: "не найдено", ar: "غير موجود", es: "no encontrado", fr: "introuvable", az: "tapılmadı",
  },
  envNote: {
    tr: "Yalnız bu cihazda ölçülür: PATH'teki Node, Git ve Python sürümleri. Kopyalanan metin yol ya da kullanıcı adı içermez.", en: "Measured on this device only: Node, Git and Python versions found on PATH. The copied text contains no paths or user names.", de: "Nur auf diesem Gerät gemessen: Node-, Git- und Python-Versionen im PATH. Der kopierte Text enthält keine Pfade oder Benutzernamen.", ru: "Измеряется только на этом устройстве: версии Node, Git и Python из PATH. Скопированный текст не содержит путей и имён пользователей.", ar: "يُقاس على هذا الجهاز فقط: إصدارات Node وGit وPython في PATH. النص المنسوخ لا يحتوي مسارات أو أسماء مستخدمين.", es: "Se mide solo en este dispositivo: versiones de Node, Git y Python en el PATH. El texto copiado no contiene rutas ni nombres de usuario.", fr: "Mesuré uniquement sur cet appareil : versions de Node, Git et Python dans le PATH. Le texte copié ne contient ni chemins ni noms d'utilisateur.", az: "Yalnız bu cihazda ölçülür: PATH-dəki Node, Git və Python versiyaları. Kopyalanan mətndə yol və ya istifadəçi adı yoxdur.",
  },
  memTitle: {
    tr: "Bellek kullanımı", en: "Memory usage", de: "Speicherverbrauch", ru: "Использование памяти", ar: "استخدام الذاكرة", es: "Uso de memoria", fr: "Utilisation de la mémoire", az: "Yaddaş istifadəsi",
  },
  memTotal: {
    tr: "Toplam: {mb} MB (süreç türüne göre, 5 sn'de bir yenilenir)", en: "Total: {mb} MB (by process type, refreshed every 5 s)", de: "Gesamt: {mb} MB (nach Prozesstyp, alle 5 s aktualisiert)", ru: "Всего: {mb} МБ (по типам процессов, обновляется каждые 5 с)", ar: "الإجمالي: {mb} ميغابايت (حسب نوع العملية، يتحدث كل 5 ثوانٍ)", es: "Total: {mb} MB (por tipo de proceso, se actualiza cada 5 s)", fr: "Total : {mb} Mo (par type de processus, actualisé toutes les 5 s)", az: "Cəmi: {mb} MB (proses növünə görə, hər 5 saniyədən bir yenilənir)",
  },
  memHigh: {
    tr: "Bellek yüksek. Kullanmadığın sekmeleri ya da pencereleri kapatmak yardımcı olur.", en: "Memory use is high. Closing unused tabs or windows can help.", de: "Der Speicherverbrauch ist hoch. Das Schließen ungenutzter Tabs oder Fenster hilft.", ru: "Память используется много. Закройте неиспользуемые вкладки или окна.", ar: "استخدام الذاكرة مرتفع. قد يساعد إغلاق علامات التبويب أو النوافذ غير المستخدمة.", es: "El uso de memoria es alto. Cerrar pestañas o ventanas sin usar puede ayudar.", fr: "L'utilisation de la mémoire est élevée. Fermer les onglets ou fenêtres inutilisés peut aider.", az: "Yaddaş istifadəsi yüksəkdir. İstifadə olunmayan tabları və ya pəncərələri bağlamaq kömək edər.",
  },
  netTitle: {
    tr: "Ağ etkinliği (bu oturum)", en: "Network activity (this session)", de: "Netzwerkaktivität (diese Sitzung)", ru: "Сетевая активность (этот сеанс)", ar: "نشاط الشبكة (هذه الجلسة)", es: "Actividad de red (esta sesión)", fr: "Activité réseau (cette session)", az: "Şəbəkə fəaliyyəti (bu sessiya)",
  },
  netScope: {
    tr: "Yalnız uygulama penceresinin istekleri sayılır ve yalnız ana bilgisayar adı görünür (yol, içerik, kimlik yok). Güncelleme kontrolü, AI sağlayıcı, MCP ve git gibi arka plan istekleri bu listede görünmez. Kayıt yalnız bellekte tutulur, uygulama kapanınca silinir.", en: "Only requests from the app window are counted, and only the host name is shown (no path, content or identity). Background requests such as update checks, AI providers, MCP and git do not appear in this list. The record is kept in memory only and is erased when the app closes.", de: "Es werden nur Anfragen des App-Fensters gezählt, und nur der Hostname wird angezeigt (kein Pfad, Inhalt oder Identität). Hintergrundanfragen wie Update-Prüfung, KI-Anbieter, MCP und Git erscheinen nicht in dieser Liste. Die Aufzeichnung liegt nur im Arbeitsspeicher und wird beim Beenden gelöscht.", ru: "Учитываются только запросы окна приложения, показывается только имя хоста (без пути, содержимого и личности). Фоновые запросы (проверка обновлений, ИИ-провайдеры, MCP, git) в списке не видны. Запись хранится только в памяти и стирается при закрытии.", ar: "تُحتسب فقط طلبات نافذة التطبيق ويظهر اسم المضيف فقط (دون مسار أو محتوى أو هوية). لا تظهر في هذه القائمة الطلبات الخلفية مثل فحص التحديثات ومزوّدي الذكاء الاصطناعي وMCP وgit. يُحفظ السجل في الذاكرة فقط ويُمسح عند إغلاق التطبيق.", es: "Solo se cuentan las solicitudes de la ventana de la app y solo se muestra el nombre del host (sin ruta, contenido ni identidad). Las solicitudes en segundo plano (comprobación de actualizaciones, proveedores de IA, MCP, git) no aparecen en esta lista. El registro solo está en memoria y se borra al cerrar la app.", fr: "Seules les requêtes de la fenêtre de l'application sont comptées, et seul le nom d'hôte s'affiche (ni chemin, ni contenu, ni identité). Les requêtes en arrière-plan (mises à jour, fournisseurs d'IA, MCP, git) n'apparaissent pas dans cette liste. Le relevé reste en mémoire et s'efface à la fermeture.", az: "Yalnız tətbiq pəncərəsinin sorğuları sayılır və yalnız host adı göstərilir (yol, məzmun, kimlik yoxdur). Yeniləmə yoxlaması, AI provayderləri, MCP və git kimi arxa plan sorğuları bu siyahıda görünmür. Qeyd yalnız yaddaşda saxlanır və tətbiq bağlananda silinir.",
  },
  netTotal: {
    tr: "{time} tarihinden beri {n} istek", en: "{n} requests since {time}", de: "{n} Anfragen seit {time}", ru: "{n} запросов с {time}", ar: "{n} طلبًا منذ {time}", es: "{n} solicitudes desde {time}", fr: "{n} requêtes depuis {time}", az: "{time} vaxtından {n} sorğu",
  },
  netEmpty: {
    tr: "Henüz dış adrese istek yok.", en: "No requests to external addresses yet.", de: "Noch keine Anfragen an externe Adressen.", ru: "Запросов к внешним адресам пока нет.", ar: "لا توجد طلبات إلى عناوين خارجية بعد.", es: "Aún no hay solicitudes a direcciones externas.", fr: "Aucune requête vers des adresses externes pour l'instant.", az: "Hələ xarici ünvanlara sorğu yoxdur.",
  },
  netCapped: {
    tr: "Çok sayıda adres var; ilk 200'ü listelenir, fazlası toplama sayılır.", en: "Many hosts; the first 200 are listed, the rest count toward the total.", de: "Viele Hosts; die ersten 200 werden aufgelistet, der Rest zählt zur Summe.", ru: "Много хостов; показаны первые 200, остальные учитываются в общем числе.", ar: "عناوين كثيرة؛ تُعرض أول 200 ويُحتسب الباقي في الإجمالي.", es: "Muchos hosts; se listan los primeros 200 y el resto cuenta en el total.", fr: "Nombreux hôtes ; les 200 premiers sont listés, le reste compte dans le total.", az: "Çox host var; ilk 200 göstərilir, qalanı cəmə daxildir.",
  },
  netClear: {
    tr: "Kaydı temizle", en: "Clear record", de: "Aufzeichnung löschen", ru: "Очистить запись", ar: "مسح السجل", es: "Borrar registro", fr: "Effacer le relevé", az: "Qeydi təmizlə",
  },
  secRepTitle: {
    tr: "Güvenlik tanı raporu", en: "Security diagnostics report", de: "Sicherheitsdiagnose", ru: "Отчёт диагностики безопасности", ar: "تقرير تشخيص الأمان", es: "Informe de diagnóstico de seguridad", fr: "Rapport de diagnostic de sécurité", az: "Təhlükəsizlik diaqnostika hesabatı",
  },
  secRepDesc: {
    tr: "Sürümler, pencere güvenlik ayarları (contextIsolation, sandbox…), içerik güvenlik ilkesi (CSP) özeti ve güvenilen klasör sayısı. Yol, klasör adı ve kişisel veri içermez; yalnız bu cihazda üretilir, destek için kopyalayabilirsin.", en: "Versions, window security settings (contextIsolation, sandbox…), a content security policy (CSP) summary and the number of trusted folders. It contains no paths, folder names or personal data; it is produced on this device only and you can copy it for support.", de: "Versionen, Fenster-Sicherheitseinstellungen (contextIsolation, sandbox …), CSP-Zusammenfassung und Anzahl vertrauenswürdiger Ordner. Enthält keine Pfade, Ordnernamen oder personenbezogenen Daten; wird nur auf diesem Gerät erzeugt und kann für den Support kopiert werden.", ru: "Версии, настройки безопасности окна (contextIsolation, sandbox…), сводка политики CSP и число доверенных папок. Без путей, имён папок и личных данных; создаётся только на этом устройстве, можно скопировать для поддержки.", ar: "الإصدارات وإعدادات أمان النافذة (contextIsolation وsandbox…) وملخص سياسة أمان المحتوى (CSP) وعدد المجلدات الموثوقة. لا تحتوي على مسارات أو أسماء مجلدات أو بيانات شخصية؛ تُنشأ على هذا الجهاز فقط ويمكنك نسخها للدعم.", es: "Versiones, ajustes de seguridad de la ventana (contextIsolation, sandbox…), resumen de la política CSP y número de carpetas de confianza. No incluye rutas, nombres de carpetas ni datos personales; se genera solo en este dispositivo y puedes copiarlo para soporte.", fr: "Versions, réglages de sécurité de la fenêtre (contextIsolation, sandbox…), résumé de la politique CSP et nombre de dossiers approuvés. Aucun chemin, nom de dossier ni donnée personnelle ; généré uniquement sur cet appareil, copiable pour le support.", az: "Versiyalar, pəncərə təhlükəsizlik ayarları (contextIsolation, sandbox…), CSP xülasəsi və etibarlı qovluqların sayı. Yol, qovluq adı və şəxsi məlumat yoxdur; yalnız bu cihazda yaradılır, dəstək üçün kopyalaya bilərsən.",
  },
  secRepMake: {
    tr: "Rapor oluştur", en: "Generate report", de: "Bericht erstellen", ru: "Создать отчёт", ar: "إنشاء التقرير", es: "Generar informe", fr: "Générer le rapport", az: "Hesabat yarat",
  },
  secRepCopy: {
    tr: "Kopyala", en: "Copy", de: "Kopieren", ru: "Копировать", ar: "نسخ", es: "Copiar", fr: "Copier", az: "Kopyala",
  },
  secRepCopied: {
    tr: "Kopyalandı.", en: "Copied.", de: "Kopiert.", ru: "Скопировано.", ar: "تم النسخ.", es: "Copiado.", fr: "Copié.", az: "Kopyalandı.",
  },
  secRepFail: {
    tr: "Rapor oluşturulamadı ya da kopyalanamadı.", en: "The report could not be generated or copied.", de: "Der Bericht konnte nicht erstellt oder kopiert werden.", ru: "Не удалось создать или скопировать отчёт.", ar: "تعذّر إنشاء التقرير أو نسخه.", es: "No se pudo generar o copiar el informe.", fr: "Impossible de générer ou copier le rapport.", az: "Hesabat yaradıla və ya kopyalana bilmədi.",
  },
  savedSrTitle: {
    tr: "Kayıtlı aramalar", en: "Saved searches", de: "Gespeicherte Suchen", ru: "Сохранённые поиски", ar: "عمليات البحث المحفوظة", es: "Búsquedas guardadas", fr: "Recherches enregistrées", az: "Saxlanmış axtarışlar",
  },
  savedSrName: {
    tr: "Ad ver ve kaydet", en: "Name it and save", de: "Benennen und speichern", ru: "Назовите и сохраните", ar: "سمِّه واحفظه", es: "Ponle nombre y guarda", fr: "Nomme et enregistre", az: "Ad ver və saxla",
  },
  savedSrSave: {
    tr: "Kaydet", en: "Save", de: "Speichern", ru: "Сохранить", ar: "حفظ", es: "Guardar", fr: "Enregistrer", az: "Saxla",
  },
  savedSrEmpty: {
    tr: "Kayıtlı arama yok. Geçerli sorguyu, seçenekleri ve kapsamı adla kaydedebilirsin; yalnız bu cihazda tutulur.", en: "No saved searches. You can save the current query, options and scope under a name; it is kept on this device only.", de: "Keine gespeicherten Suchen. Du kannst die aktuelle Suche samt Optionen und Bereich benennen und speichern; sie bleibt nur auf diesem Gerät.", ru: "Нет сохранённых поисков. Можно сохранить текущий запрос с параметрами и областью под именем; хранится только на этом устройстве.", ar: "لا توجد عمليات بحث محفوظة. يمكنك حفظ الاستعلام الحالي مع الخيارات والنطاق باسم؛ يُحفظ على هذا الجهاز فقط.", es: "No hay búsquedas guardadas. Puedes guardar la consulta actual con sus opciones y alcance con un nombre; solo se conserva en este dispositivo.", fr: "Aucune recherche enregistrée. Tu peux enregistrer la requête actuelle avec ses options et sa portée sous un nom ; elle reste sur cet appareil.", az: "Saxlanmış axtarış yoxdur. Cari sorğunu, seçimləri və əhatəni adla saxlaya bilərsən; yalnız bu cihazda qalır.",
  },
  savedSrDelete: {
    tr: "Kaydı sil", en: "Delete saved search", de: "Gespeicherte Suche löschen", ru: "Удалить сохранённый поиск", ar: "حذف البحث المحفوظ", es: "Eliminar búsqueda guardada", fr: "Supprimer la recherche enregistrée", az: "Saxlanmış axtarışı sil",
  },
  dbgToggleBp: {
    tr: "Kesme noktası ekle/kaldır (F9)", en: "Toggle breakpoint (F9)", de: "Haltepunkt umschalten (F9)", ru: "Переключить точку останова (F9)", ar: "تبديل نقطة التوقف (F9)", es: "Alternar punto de interrupción (F9)", fr: "Basculer le point d’arrêt (F9)", az: "Dayanma nöqtəsini dəyiş (F9)",
  },
  dbgNoBreakpoints: {
    tr: "Kesme noktası yok. Satır numarasının soluna tıkla.", en: "No breakpoints. Click left of a line number.", de: "Keine Haltepunkte. Links neben der Zeilennummer klicken.", ru: "Нет точек останова. Щёлкните слева от номера строки.", ar: "لا توجد نقاط توقف. انقر يسار رقم السطر.", es: "Sin puntos de interrupción. Haz clic a la izquierda del número de línea.", fr: "Aucun point d’arrêt. Clique à gauche du numéro de ligne.", az: "Dayanma nöqtəsi yoxdur. Sətir nömrəsinin solunda klik et.",
  },
  dbgRemoveAll: {
    tr: "Tümünü kaldır", en: "Remove all", de: "Alle entfernen", ru: "Удалить все", ar: "إزالة الكل", es: "Quitar todos", fr: "Tout supprimer", az: "Hamısını sil",
  },
  dbgDesktopOnly: {
    tr: "Hata ayıklayıcı yalnızca masaüstü uygulamasında çalışır.", en: "The debugger works only in the desktop app.", de: "Der Debugger funktioniert nur in der Desktop-App.", ru: "Отладчик работает только в настольном приложении.", ar: "يعمل المصحّح في تطبيق سطح المكتب فقط.", es: "El depurador solo funciona en la aplicación de escritorio.", fr: "Le débogueur ne fonctionne que dans l’application de bureau.", az: "Debaqer yalnız masaüstü tətbiqində işləyir.",
  },
  dbgMore: {
    tr: "Daha fazla göster ({n} kaldı)", en: "Show more ({n} left)", de: "Mehr anzeigen ({n} übrig)", ru: "Показать ещё (осталось {n})", ar: "عرض المزيد (تبقّى {n})", es: "Mostrar más (quedan {n})", fr: "Afficher plus ({n} restants)", az: "Daha çox göstər ({n} qalıb)",
  },
  dbgEmpty: {
    tr: "Değişken yok", en: "No variables", de: "Keine Variablen", ru: "Нет переменных", ar: "لا متغيّرات", es: "Sin variables", fr: "Aucune variable", az: "Dəyişən yoxdur",
  },
  termFull: {
    tr: "tam", en: "full", de: "voll", ru: "полный", ar: "كامل", es: "completo", fr: "complet", az: "tam",
  },
  termClassic: {
    tr: "klasik", en: "classic", de: "klassisch", ru: "классический", ar: "كلاسيكي", es: "clásico", fr: "classique", az: "klassik",
  },
  termNoGitBash: {
    tr: "Git Bash bulunamadı. Git for Windows'u kur (git-scm.com) ve yeniden dene.", en: "Git Bash was not found. Install Git for Windows (git-scm.com) and try again.", de: "Git Bash wurde nicht gefunden. Installiere Git for Windows (git-scm.com) und versuche es erneut.", ru: "Git Bash не найден. Установи Git for Windows (git-scm.com) и повтори попытку.", ar: "لم يتم العثور على Git Bash. ثبّت Git for Windows (git-scm.com) وأعد المحاولة.", es: "No se encontró Git Bash. Instala Git for Windows (git-scm.com) e inténtalo de nuevo.", fr: "Git Bash est introuvable. Installe Git for Windows (git-scm.com) puis réessaie.", az: "Git Bash tapılmadı. Git for Windows-u (git-scm.com) quraşdır və yenidən cəhd et.",
  },
  termPtyUnavailable: {
    tr: "Gerçek terminal bileşeni yüklenemedi. Klasik terminali kullan.", en: "The real terminal component could not be loaded. Use the classic terminal.", de: "Die echte Terminal-Komponente konnte nicht geladen werden. Nutze das klassische Terminal.", ru: "Не удалось загрузить компонент полноценного терминала. Используйте классический терминал.", ar: "تعذّر تحميل مكوّن الطرفية الحقيقية. استخدم الطرفية الكلاسيكية.", es: "No se pudo cargar el componente del terminal real. Usa el terminal clásico.", fr: "Le composant du vrai terminal n’a pas pu être chargé. Utilise le terminal classique.", az: "Real terminal komponenti yüklənmədi. Klassik terminaldan istifadə et.",
  },
  set_terminalMode: {
    tr: "Terminal türü", en: "Terminal type", de: "Terminal-Typ", ru: "Тип терминала", ar: "نوع الطرفية", es: "Tipo de terminal", fr: "Type de terminal", az: "Terminal növü",
  },
  setDesc_terminalMode: {
    tr: "Tam terminal gerçek bir kabuktur (vim, htop, Ctrl+C çalışır; xterm.js). Klasik terminal satır içi istemli hafif görünümdür.", en: "The full terminal is a real shell (vim, htop and Ctrl+C work; xterm.js). The classic terminal is the lightweight view with an inline prompt.", de: "Das volle Terminal ist eine echte Shell (vim, htop und Strg+C funktionieren; xterm.js). Das klassische Terminal ist die leichte Ansicht mit Inline-Prompt.", ru: "Полный терминал — настоящая оболочка (работают vim, htop и Ctrl+C; xterm.js). Классический — лёгкий вид со встроенной строкой ввода.", ar: "الطرفية الكاملة هي صدفة حقيقية (تعمل vim وhtop وCtrl+C؛ xterm.js). الكلاسيكية هي العرض الخفيف بمحث مضمّن.", es: "El terminal completo es un shell real (funcionan vim, htop y Ctrl+C; xterm.js). El clásico es la vista ligera con prompt en línea.", fr: "Le terminal complet est un vrai shell (vim, htop et Ctrl+C fonctionnent ; xterm.js). Le classique est la vue légère avec invite intégrée.", az: "Tam terminal real qabıqdır (vim, htop və Ctrl+C işləyir; xterm.js). Klassik terminal sətiriçi dəvətli yüngül görünüşdür.",
  },
  optTermFull: {
    tr: "Tam terminal (PTY)", en: "Full terminal (PTY)", de: "Volles Terminal (PTY)", ru: "Полный терминал (PTY)", ar: "طرفية كاملة (PTY)", es: "Terminal completo (PTY)", fr: "Terminal complet (PTY)", az: "Tam terminal (PTY)",
  },
  optTermClassic: {
    tr: "Klasik (satır içi istem)", en: "Classic (inline prompt)", de: "Klassisch (Inline-Prompt)", ru: "Классический (строка ввода)", ar: "كلاسيكي (محث مضمّن)", es: "Clásico (prompt en línea)", fr: "Classique (invite intégrée)", az: "Klassik (sətiriçi dəvət)",
  },
  lspReady: {
    tr: "Dil sunucusu çalışıyor: {n}", en: "Language server running: {n}", de: "Sprachserver läuft: {n}", ru: "Языковой сервер работает: {n}", ar: "خادم اللغة يعمل: {n}", es: "Servidor de lenguaje activo: {n}", fr: "Serveur de langage actif : {n}", az: "Dil serveri işləyir: {n}",
  },
  lspStarting: {
    tr: "Dil sunucusu başlıyor: {n}…", en: "Language server starting: {n}…", de: "Sprachserver startet: {n}…", ru: "Языковой сервер запускается: {n}…", ar: "جارٍ تشغيل خادم اللغة: {n}…", es: "Iniciando servidor de lenguaje: {n}…", fr: "Démarrage du serveur de langage : {n}…", az: "Dil serveri başlayır: {n}…",
  },
  lspMissing: {
    tr: "{n} kurulu değil. Kurulum: {h}", en: "{n} is not installed. Install: {h}", de: "{n} ist nicht installiert. Installation: {h}", ru: "{n} не установлен. Установка: {h}", ar: "{n} غير مثبّت. التثبيت: {h}", es: "{n} no está instalado. Instalación: {h}", fr: "{n} n’est pas installé. Installation : {h}", az: "{n} quraşdırılmayıb. Quraşdırma: {h}",
  },
  lspError: {
    tr: "Dil sunucusu hata verdi: {n}", en: "Language server failed: {n}", de: "Sprachserver-Fehler: {n}", ru: "Ошибка языкового сервера: {n}", ar: "فشل خادم اللغة: {n}", es: "Falló el servidor de lenguaje: {n}", fr: "Échec du serveur de langage : {n}", az: "Dil serveri xəta verdi: {n}",
  },
  set_lspEnabled: {
    tr: "Dil sunucuları (LSP)", en: "Language servers (LSP)", de: "Sprachserver (LSP)", ru: "Языковые серверы (LSP)", ar: "خوادم اللغة (LSP)", es: "Servidores de lenguaje (LSP)", fr: "Serveurs de langage (LSP)", az: "Dil serverləri (LSP)",
  },
  setDesc_lspEnabled: {
    tr: "Python, Rust, Go, C/C++, C#, PHP, Ruby, Lua ve YAML için bilgisayarında kurulu dil sunucusuyla tamamlama, üzerine gelme, tanıma git ve hata işaretleri. Sunucu yalnız PATH'inden başlatılır; açtığın projenin içindeki programlar çalıştırılmaz. Kod bu bilgisayardan çıkmaz.", en: "Completion, hover, go to definition and error marks for Python, Rust, Go, C/C++, C#, PHP, Ruby, Lua and YAML using a language server installed on your computer. The server is started only from your PATH; programs inside the project you open are never run. Code does not leave this computer.", de: "Vervollständigung, Hover, Gehe zu Definition und Fehlermarkierungen für Python, Rust, Go, C/C++, C#, PHP, Ruby, Lua und YAML mit einem auf deinem Computer installierten Sprachserver. Der Server wird nur über deinen PATH gestartet; Programme im geöffneten Projekt werden nie ausgeführt. Code verlässt diesen Computer nicht.", ru: "Автодополнение, подсказки, переход к определению и отметки ошибок для Python, Rust, Go, C/C++, C#, PHP, Ruby, Lua и YAML через языковой сервер, установленный на вашем компьютере. Сервер запускается только из PATH; программы внутри открытого проекта никогда не запускаются. Код не покидает этот компьютер.", ar: "إكمال تلقائي وتلميحات والانتقال إلى التعريف وعلامات الأخطاء للغات Python وRust وGo وC/C++ وC# وPHP وRuby وLua وYAML عبر خادم لغة مثبّت على حاسوبك. يُشغَّل الخادم من PATH فقط؛ لا تُشغَّل أبداً البرامج الموجودة داخل المشروع المفتوح. لا تغادر الشيفرة هذا الحاسوب.", es: "Autocompletado, información al pasar el cursor, ir a la definición y marcas de error para Python, Rust, Go, C/C++, C#, PHP, Ruby, Lua y YAML con un servidor de lenguaje instalado en tu equipo. El servidor se inicia solo desde tu PATH; nunca se ejecutan programas del proyecto abierto. El código no sale de este equipo.", fr: "Complétion, survol, aller à la définition et marques d’erreur pour Python, Rust, Go, C/C++, C#, PHP, Ruby, Lua et YAML avec un serveur de langage installé sur ton ordinateur. Le serveur n’est lancé que depuis ton PATH ; les programmes du projet ouvert ne sont jamais exécutés. Le code ne quitte pas cet ordinateur.", az: "Kompüterində quraşdırılmış dil serveri ilə Python, Rust, Go, C/C++, C#, PHP, Ruby, Lua və YAML üçün tamamlama, üzərinə gəlmə, tərifə keç və xəta işarələri. Server yalnız PATH-dən başladılır; açdığın layihənin içindəki proqramlar heç vaxt işlədilmir. Kod bu kompüterdən çıxmır.",
  },
  // ---- Yerel geçmiş (F-07), snippet'ler (F-06), çöp kutusu (B-04) ----
  set_localHistory: {
    tr: "Yerel geçmiş", en: "Local history", de: "Lokaler Verlauf", ru: "Локальная история", ar: "السجل المحلي", es: "Historial local", fr: "Historique local", az: "Yerli tarixçə",
  },
  setDesc_localHistory: {
    tr: "Her kayıtta dosyanın eski sürümü bu bilgisayarda saklanır (zaman çizelgesi). Hiçbir yere gönderilmez. Kapatınca tüm yerel geçmiş silinir.", en: "On every save the previous version of the file is kept on this computer (timeline). Nothing is sent anywhere. Turning this off deletes all local history.", de: "Bei jedem Speichern wird die vorherige Version der Datei auf diesem Computer aufbewahrt (Zeitleiste). Es wird nichts versendet. Beim Ausschalten wird der gesamte lokale Verlauf gelöscht.", ru: "При каждом сохранении предыдущая версия файла остаётся на этом компьютере (временная шкала). Ничего не отправляется. При отключении вся локальная история удаляется.", ar: "عند كل حفظ تُحفظ النسخة السابقة من الملف على هذا الحاسوب (الخط الزمني). لا يُرسل أي شيء إلى أي مكان. إيقاف الميزة يحذف كل السجل المحلي.", es: "En cada guardado se conserva la versión anterior del archivo en este equipo (línea de tiempo). No se envía nada. Al desactivarlo se borra todo el historial local.", fr: "À chaque enregistrement, la version précédente du fichier est conservée sur cet ordinateur (chronologie). Rien n'est envoyé. La désactivation supprime tout l'historique local.", az: "Hər yadda saxlamada faylın əvvəlki versiyası bu kompüterdə saxlanır (zaman xətti). Heç bir yerə göndərilmir. Söndürəndə bütün yerli tarixçə silinir.",
  },
  set_localHistoryMax: {
    tr: "Dosya başına sürüm sayısı", en: "Versions per file", de: "Versionen pro Datei", ru: "Версий на файл", ar: "عدد النسخ لكل ملف", es: "Versiones por archivo", fr: "Versions par fichier", az: "Fayl başına versiya sayı",
  },
  setDesc_localHistoryMax: {
    tr: "Eski sürümler bu sınırı aşınca en eskiden başlayarak silinir. 1 MB'tan büyük ve ikili dosyalar kaydedilmez.", en: "Older versions are deleted, oldest first, once this limit is exceeded. Files over 1 MB and binary files are not kept.", de: "Ältere Versionen werden bei Überschreitung dieses Limits gelöscht, die älteste zuerst. Dateien über 1 MB und Binärdateien werden nicht gespeichert.", ru: "Старые версии удаляются, начиная с самых старых, при превышении лимита. Файлы больше 1 МБ и двоичные файлы не сохраняются.", ar: "تُحذف النسخ الأقدم أولًا عند تجاوز هذا الحد. لا تُحفظ الملفات الأكبر من 1 ميغابايت ولا الملفات الثنائية.", es: "Las versiones antiguas se eliminan, empezando por la más antigua, al superar este límite. No se guardan archivos de más de 1 MB ni binarios.", fr: "Les anciennes versions sont supprimées, les plus anciennes d'abord, au-delà de cette limite. Les fichiers de plus de 1 Mo et les fichiers binaires ne sont pas conservés.", az: "Limit aşıldıqda köhnə versiyalar ən köhnədən başlayaraq silinir. 1 MB-dan böyük və ikili fayllar saxlanmır.",
  },
  cmdTimeline: {
    tr: "Zaman çizelgesi (yerel geçmiş)", en: "Timeline (local history)", de: "Zeitleiste (lokaler Verlauf)", ru: "Временная шкала (локальная история)", ar: "الخط الزمني (السجل المحلي)", es: "Línea de tiempo (historial local)", fr: "Chronologie (historique local)", az: "Zaman xətti (yerli tarixçə)",
  },
  cmdSnippets: {
    tr: "Snippet ekle/düzenle", en: "Add/edit snippets", de: "Snippets hinzufügen/bearbeiten", ru: "Добавить/изменить сниппеты", ar: "إضافة/تعديل المقتطفات", es: "Añadir/editar fragmentos", fr: "Ajouter/modifier des snippets", az: "Snippet əlavə et/redaktə et",
  },
  tlTitle: {
    tr: "Zaman çizelgesi", en: "Timeline", de: "Zeitleiste", ru: "Временная шкала", ar: "الخط الزمني", es: "Línea de tiempo", fr: "Chronologie", az: "Zaman xətti",
  },
  tlLocalNote: {
    tr: "Sürümler yalnız bu bilgisayarda saklanır.", en: "Versions are stored only on this computer.", de: "Versionen werden nur auf diesem Computer gespeichert.", ru: "Версии хранятся только на этом компьютере.", ar: "تُحفظ النسخ على هذا الحاسوب فقط.", es: "Las versiones se guardan solo en este equipo.", fr: "Les versions sont stockées uniquement sur cet ordinateur.", az: "Versiyalar yalnız bu kompüterdə saxlanır.",
  },
  tlTabFile: {
    tr: "Bu dosya", en: "This file", de: "Diese Datei", ru: "Этот файл", ar: "هذا الملف", es: "Este archivo", fr: "Ce fichier", az: "Bu fayl",
  },
  tlTabDeleted: {
    tr: "Silinenler", en: "Deleted", de: "Gelöscht", ru: "Удалённые", ar: "المحذوفة", es: "Eliminados", fr: "Supprimés", az: "Silinənlər",
  },
  tlNoFile: {
    tr: "Etkin bir dosya yok. Bir dosya açıp tekrar dene.", en: "No active file. Open a file and try again.", de: "Keine aktive Datei. Öffne eine Datei und versuche es erneut.", ru: "Нет активного файла. Откройте файл и повторите.", ar: "لا يوجد ملف نشط. افتح ملفًا وحاول مجددًا.", es: "No hay archivo activo. Abre uno e inténtalo de nuevo.", fr: "Aucun fichier actif. Ouvre un fichier et réessaie.", az: "Aktiv fayl yoxdur. Fayl açıb yenidən yoxla.",
  },
  tlOff: {
    tr: "Yerel geçmiş kapalı. Ayarlar > Dosyalar bölümünden açabilirsin.", en: "Local history is off. You can turn it on in Settings > Files.", de: "Der lokale Verlauf ist aus. Du kannst ihn unter Einstellungen > Dateien aktivieren.", ru: "Локальная история отключена. Включите её в Настройки > Файлы.", ar: "السجل المحلي متوقف. يمكنك تشغيله من الإعدادات > الملفات.", es: "El historial local está desactivado. Puedes activarlo en Ajustes > Archivos.", fr: "L'historique local est désactivé. Tu peux l'activer dans Paramètres > Fichiers.", az: "Yerli tarixçə söndürülüb. Parametrlər > Fayllar bölməsindən aça bilərsən.",
  },
  tlEmpty: {
    tr: "Bu dosyanın kayıtlı sürümü yok. Dosyayı kaydettikçe sürümler burada görünür.", en: "No saved versions for this file yet. Versions appear here as you save.", de: "Noch keine gespeicherten Versionen. Beim Speichern erscheinen sie hier.", ru: "Сохранённых версий пока нет. Они появятся здесь при сохранении.", ar: "لا توجد نسخ محفوظة لهذا الملف بعد. ستظهر هنا عند الحفظ.", es: "Aún no hay versiones guardadas. Aparecerán aquí al guardar.", fr: "Aucune version enregistrée pour l'instant. Elles apparaîtront ici à chaque enregistrement.", az: "Hələ saxlanmış versiya yoxdur. Yadda saxladıqca burada görünəcək.",
  },
  tlDeletedNone: {
    tr: "Kurtarılabilecek silinmiş dosya yok.", en: "No deleted files to recover.", de: "Keine gelöschten Dateien zum Wiederherstellen.", ru: "Нет удалённых файлов для восстановления.", ar: "لا توجد ملفات محذوفة يمكن استرجاعها.", es: "No hay archivos eliminados para recuperar.", fr: "Aucun fichier supprimé à récupérer.", az: "Bərpa ediləcək silinmiş fayl yoxdur.",
  },
  tlCompare: {
    tr: "Güncel olanla karşılaştır", en: "Compare with current", de: "Mit aktuell vergleichen", ru: "Сравнить с текущим", ar: "مقارنة بالحالي", es: "Comparar con el actual", fr: "Comparer avec l'actuel", az: "Cari ilə müqayisə et",
  },
  tlRestore: {
    tr: "Geri yükle", en: "Restore", de: "Wiederherstellen", ru: "Восстановить", ar: "استرجاع", es: "Restaurar", fr: "Restaurer", az: "Bərpa et",
  },
  tlRestoreConfirm: {
    tr: "Bu sürüm dosyaya yazılacak. Mevcut içerik de yerel geçmişe eklenir. Devam edilsin mi?", en: "This version will be written to the file. The current content is also added to local history. Continue?", de: "Diese Version wird in die Datei geschrieben. Der aktuelle Inhalt wird ebenfalls im lokalen Verlauf gesichert. Fortfahren?", ru: "Эта версия будет записана в файл. Текущее содержимое тоже попадёт в локальную историю. Продолжить?", ar: "ستُكتب هذه النسخة في الملف، ويُضاف المحتوى الحالي إلى السجل المحلي. هل تريد المتابعة؟", es: "Esta versión se escribirá en el archivo. El contenido actual también se añade al historial local. ¿Continuar?", fr: "Cette version sera écrite dans le fichier. Le contenu actuel est aussi ajouté à l'historique local. Continuer ?", az: "Bu versiya fayla yazılacaq. Cari məzmun da yerli tarixçəyə əlavə olunur. Davam edilsin?",
  },
  tlRestored: {
    tr: "Geri yüklendi: {n}", en: "Restored: {n}", de: "Wiederhergestellt: {n}", ru: "Восстановлено: {n}", ar: "تم الاسترجاع: {n}", es: "Restaurado: {n}", fr: "Restauré : {n}", az: "Bərpa edildi: {n}",
  },
  tlRestoreFail: {
    tr: "Geri yüklenemedi: {e}", en: "Could not restore: {e}", de: "Wiederherstellung fehlgeschlagen: {e}", ru: "Не удалось восстановить: {e}", ar: "تعذّر الاسترجاع: {e}", es: "No se pudo restaurar: {e}", fr: "Restauration impossible : {e}", az: "Bərpa alınmadı: {e}",
  },
  tlDiffTitle: {
    tr: "{n} (geçmiş ↔ güncel)", en: "{n} (history ↔ current)", de: "{n} (Verlauf ↔ aktuell)", ru: "{n} (история ↔ текущий)", ar: "{n} (السجل ↔ الحالي)", es: "{n} (historial ↔ actual)", fr: "{n} (historique ↔ actuel)", az: "{n} (tarixçə ↔ cari)",
  },
  tlVersionsCount: {
    tr: "{n} sürüm", en: "{n} versions", de: "{n} Versionen", ru: "Версий: {n}", ar: "{n} نسخة", es: "{n} versiones", fr: "{n} versions", az: "{n} versiya",
  },
  tlClearFile: {
    tr: "Bu dosyanın geçmişini sil", en: "Delete this file's history", de: "Verlauf dieser Datei löschen", ru: "Удалить историю файла", ar: "حذف سجل هذا الملف", es: "Borrar el historial de este archivo", fr: "Supprimer l'historique de ce fichier", az: "Bu faylın tarixçəsini sil",
  },
  tlClearAll: {
    tr: "Tüm yerel geçmişi sil", en: "Delete all local history", de: "Gesamten lokalen Verlauf löschen", ru: "Удалить всю локальную историю", ar: "حذف كل السجل المحلي", es: "Borrar todo el historial local", fr: "Supprimer tout l'historique local", az: "Bütün yerli tarixçəni sil",
  },
  tlClearConfirm: {
    tr: "Yerel geçmiş kalıcı olarak silinecek. Bu işlem geri alınamaz. Devam edilsin mi?", en: "Local history will be permanently deleted. This cannot be undone. Continue?", de: "Der lokale Verlauf wird endgültig gelöscht. Das lässt sich nicht rückgängig machen. Fortfahren?", ru: "Локальная история будет удалена безвозвратно. Продолжить?", ar: "سيُحذف السجل المحلي نهائيًا ولا يمكن التراجع. هل تريد المتابعة؟", es: "El historial local se borrará de forma permanente. No se puede deshacer. ¿Continuar?", fr: "L'historique local sera supprimé définitivement. Action irréversible. Continuer ?", az: "Yerli tarixçə həmişəlik silinəcək. Geri qaytarmaq olmaz. Davam edilsin?",
  },
  tlRecover: {
    tr: "Kurtar", en: "Recover", de: "Wiederherstellen", ru: "Вернуть", ar: "استرجاع", es: "Recuperar", fr: "Récupérer", az: "Bərpa et",
  },
  appDeletePermanentConfirm: {
    tr: "Çöp kutusuna taşınamadı. Kalıcı olarak silinsin mi? Bu işlem geri alınamaz.", en: "Could not move to the trash. Delete permanently? This cannot be undone.", de: "Verschieben in den Papierkorb fehlgeschlagen. Endgültig löschen? Das lässt sich nicht rückgängig machen.", ru: "Не удалось переместить в корзину. Удалить безвозвратно? Это нельзя отменить.", ar: "تعذّر النقل إلى سلة المحذوفات. هل تريد الحذف نهائيًا؟ لا يمكن التراجع.", es: "No se pudo mover a la papelera. ¿Eliminar de forma permanente? No se puede deshacer.", fr: "Impossible de déplacer vers la corbeille. Supprimer définitivement ? Action irréversible.", az: "Zibil qutusuna köçürülmədi. Həmişəlik silinsin? Geri qaytarmaq olmaz.",
  },
  snTitle: {
    tr: "Snippet'ler", en: "Snippets", de: "Snippets", ru: "Сниппеты", ar: "المقتطفات", es: "Fragmentos", fr: "Snippets", az: "Snippet-lər",
  },
  snScopeUser: {
    tr: "Genel (tüm klasörler)", en: "Global (all folders)", de: "Global (alle Ordner)", ru: "Глобальные (все папки)", ar: "عام (كل المجلدات)", es: "Globales (todas las carpetas)", fr: "Globaux (tous les dossiers)", az: "Ümumi (bütün qovluqlar)",
  },
  snScopeWorkspace: {
    tr: "Bu klasör (.nova/snippets.json)", en: "This folder (.nova/snippets.json)", de: "Dieser Ordner (.nova/snippets.json)", ru: "Эта папка (.nova/snippets.json)", ar: "هذا المجلد (.nova/snippets.json)", es: "Esta carpeta (.nova/snippets.json)", fr: "Ce dossier (.nova/snippets.json)", az: "Bu qovluq (.nova/snippets.json)",
  },
  snHint: {
    tr: "JSON biçimi: ad → { prefix, body (satır dizisi), description, language }. Gövdede $1, ${2:varsayılan} ve $0 kullanılabilir. Yalnız bu bilgisayarda saklanır.", en: "JSON format: name → { prefix, body (array of lines), description, language }. You can use $1, ${2:default} and $0 in the body. Stored only on this computer.", de: "JSON-Format: Name → { prefix, body (Zeilen-Array), description, language }. Im Body sind $1, ${2:Standard} und $0 nutzbar. Nur auf diesem Computer gespeichert.", ru: "Формат JSON: имя → { prefix, body (массив строк), description, language }. В теле доступны $1, ${2:по умолчанию} и $0. Хранится только на этом компьютере.", ar: "صيغة JSON: الاسم ← { prefix, body (مصفوفة أسطر), description, language }. يمكن استخدام $1 و ${2:افتراضي} و $0 في النص. يُحفظ على هذا الحاسوب فقط.", es: "Formato JSON: nombre → { prefix, body (lista de líneas), description, language }. En el cuerpo puedes usar $1, ${2:valor} y $0. Se guarda solo en este equipo.", fr: "Format JSON : nom → { prefix, body (tableau de lignes), description, language }. Dans le corps, utilise $1, ${2:défaut} et $0. Stocké uniquement sur cet ordinateur.", az: "JSON formatı: ad → { prefix, body (sətir massivi), description, language }. Gövdədə $1, ${2:susmaya görə} və $0 işlədə bilərsən. Yalnız bu kompüterdə saxlanır.",
  },
  snSave: {
    tr: "Kaydet", en: "Save", de: "Speichern", ru: "Сохранить", ar: "حفظ", es: "Guardar", fr: "Enregistrer", az: "Yadda saxla",
  },
  snImport: {
    tr: "İçe aktar", en: "Import", de: "Importieren", ru: "Импорт", ar: "استيراد", es: "Importar", fr: "Importer", az: "İdxal et",
  },
  snExport: {
    tr: "Dışa aktar", en: "Export", de: "Exportieren", ru: "Экспорт", ar: "تصدير", es: "Exportar", fr: "Exporter", az: "İxrac et",
  },
  snImported: {
    tr: "Dosya yüklendi. Kullanmak için Kaydet'e bas.", en: "File loaded. Press Save to use it.", de: "Datei geladen. Zum Verwenden auf Speichern klicken.", ru: "Файл загружен. Нажми «Сохранить», чтобы использовать.", ar: "تم تحميل الملف. اضغط حفظ لاستخدامه.", es: "Archivo cargado. Pulsa Guardar para usarlo.", fr: "Fichier chargé. Appuie sur Enregistrer pour l'utiliser.", az: "Fayl yükləndi. İstifadə üçün Saxla düyməsinə bas.",
  },
  snImportBig: {
    tr: "Dosya çok büyük (en çok 256 KB).", en: "The file is too large (256 KB at most).", de: "Die Datei ist zu groß (höchstens 256 KB).", ru: "Файл слишком большой (не более 256 КБ).", ar: "الملف كبير جدًا (256 كيلوبايت كحد أقصى).", es: "El archivo es demasiado grande (máximo 256 KB).", fr: "Le fichier est trop volumineux (256 Ko au maximum).", az: "Fayl çox böyükdür (ən çox 256 KB).",
  },
  snImportBad: {
    tr: "Bu dosya geçerli bir snippet JSON dosyası değil.", en: "This is not a valid snippets JSON file.", de: "Das ist keine gültige Snippet-JSON-Datei.", ru: "Это не допустимый JSON-файл сниппетов.", ar: "هذا ليس ملف JSON صالحًا للمقتطفات.", es: "No es un archivo JSON de fragmentos válido.", fr: "Ce n'est pas un fichier JSON de snippets valide.", az: "Bu, etibarlı snippet JSON faylı deyil.",
  },
  snClose: {
    tr: "Kapat", en: "Close", de: "Schließen", ru: "Закрыть", ar: "إغلاق", es: "Cerrar", fr: "Fermer", az: "Bağla",
  },
  snSaved: {
    tr: "Kaydedildi: {n} snippet", en: "Saved: {n} snippets", de: "Gespeichert: {n} Snippets", ru: "Сохранено сниппетов: {n}", ar: "تم الحفظ: {n} مقتطف", es: "Guardado: {n} fragmentos", fr: "Enregistré : {n} snippets", az: "Yadda saxlandı: {n} snippet",
  },
  snInvalid: {
    tr: "Geçersiz içerik: {e}", en: "Invalid content: {e}", de: "Ungültiger Inhalt: {e}", ru: "Недопустимое содержимое: {e}", ar: "محتوى غير صالح: {e}", es: "Contenido no válido: {e}", fr: "Contenu invalide : {e}", az: "Yanlış məzmun: {e}",
  },
  snNoFolder: {
    tr: "Bu kapsam için önce bir klasör aç.", en: "Open a folder first to use this scope.", de: "Öffne zuerst einen Ordner für diesen Bereich.", ru: "Сначала откройте папку для этой области.", ar: "افتح مجلدًا أولًا لاستخدام هذا النطاق.", es: "Abre primero una carpeta para este ámbito.", fr: "Ouvre d'abord un dossier pour cette portée.", az: "Bu əhatə üçün əvvəlcə qovluq aç.",
  },
  snFailed: {
    tr: "Kaydedilemedi.", en: "Could not save.", de: "Speichern fehlgeschlagen.", ru: "Не удалось сохранить.", ar: "تعذّر الحفظ.", es: "No se pudo guardar.", fr: "Échec de l'enregistrement.", az: "Yadda saxlamaq olmadı.",
  },
  pnlOutput: {
    tr: "Çıktı", en: "Output", de: "Ausgabe", ru: "Вывод", ar: "المخرجات", es: "Salida", fr: "Sortie", az: "Çıxış",
  },
  pnlDebug: {
    tr: "Hata ayıklama konsolu", en: "Debug console", de: "Debugkonsole", ru: "Консоль отладки", ar: "وحدة تحكم التصحيح", es: "Consola de depuración", fr: "Console de débogage", az: "Debaq konsolu",
  },
  pnlTests: {
    tr: "Test", en: "Tests", de: "Tests", ru: "Тесты", ar: "الاختبارات", es: "Pruebas", fr: "Tests", az: "Testlər",
  },
  pnlFilterAll: {
    tr: "Tümü", en: "All", de: "Alle", ru: "Все", ar: "الكل", es: "Todo", fr: "Tout", az: "Hamısı",
  },
  pnlFilterErrors: {
    tr: "Hatalar", en: "Errors", de: "Fehler", ru: "Ошибки", ar: "الأخطاء", es: "Errores", fr: "Erreurs", az: "Xətalar",
  },
  pnlFilterWarn: {
    tr: "Uyarılar", en: "Warnings", de: "Warnungen", ru: "Предупреждения", ar: "التحذيرات", es: "Advertencias", fr: "Avertissements", az: "Xəbərdarlıqlar",
  },
  pnlFilterInfo: {
    tr: "Bilgi", en: "Info", de: "Info", ru: "Инфо", ar: "معلومات", es: "Info", fr: "Infos", az: "Məlumat",
  },
  pnlSearch: {
    tr: "Çıktıda ara…", en: "Search output…", de: "Ausgabe durchsuchen…", ru: "Поиск в выводе…", ar: "ابحث في المخرجات…", es: "Buscar en la salida…", fr: "Rechercher dans la sortie…", az: "Çıxışda axtar…",
  },
  pnlCopyAll: {
    tr: "Tümünü kopyala", en: "Copy all", de: "Alles kopieren", ru: "Копировать всё", ar: "نسخ الكل", es: "Copiar todo", fr: "Tout copier", az: "Hamısını kopyala",
  },
  pnlCopied: {
    tr: "Kopyalandı", en: "Copied", de: "Kopiert", ru: "Скопировано", ar: "تم النسخ", es: "Copiado", fr: "Copié", az: "Kopyalandı",
  },
  pnlAutoScroll: {
    tr: "Otomatik kaydır", en: "Auto-scroll", de: "Automatisch scrollen", ru: "Автопрокрутка", ar: "تمرير تلقائي", es: "Desplazamiento automático", fr: "Défilement auto", az: "Avtomatik sürüşdür",
  },
  pnlNoMatch: {
    tr: "Eşleşen satır yok.", en: "No matching lines.", de: "Keine passenden Zeilen.", ru: "Нет подходящих строк.", ar: "لا توجد أسطر مطابقة.", es: "No hay líneas coincidentes.", fr: "Aucune ligne correspondante.", az: "Uyğun sətir yoxdur.",
  },
  pnlOutputEmpty: {
    tr: "Henüz çıktı yok. Git, görev ve uygulama olayları burada görünür.", en: "No output yet. Git, task and app events appear here.", de: "Noch keine Ausgabe. Git-, Aufgaben- und App-Ereignisse erscheinen hier.", ru: "Вывода пока нет. Здесь появляются события Git, задач и приложения.", ar: "لا توجد مخرجات بعد. تظهر هنا أحداث Git والمهام والتطبيق.", es: "Aún no hay salida. Aquí aparecen eventos de Git, tareas y la aplicación.", fr: "Aucune sortie pour le moment. Les événements Git, tâches et application apparaissent ici.", az: "Hələ çıxış yoxdur. Git, tapşırıq və tətbiq hadisələri burada görünür.",
  },
  pnlDbgIdle: {
    tr: "Hata ayıklama oturumu yok", en: "No debug session", de: "Keine Debug-Sitzung", ru: "Нет сеанса отладки", ar: "لا توجد جلسة تصحيح", es: "Sin sesión de depuración", fr: "Aucune session de débogage", az: "Debaq sessiyası yoxdur",
  },
  pnlDbgIdleHint: {
    tr: "Kenar çubuğundaki Hata Ayıkla bölümünden bir JavaScript dosyasını başlat; çıktı ve ifade sonuçları burada görünür.", en: "Start a JavaScript file from the Debug view in the sidebar; output and expression results appear here.", de: "Starte eine JavaScript-Datei in der Debug-Ansicht der Seitenleiste; Ausgabe und Ausdrucksergebnisse erscheinen hier.", ru: "Запустите JavaScript-файл в разделе отладки боковой панели; здесь появятся вывод и результаты выражений.", ar: "ابدأ ملف JavaScript من قسم التصحيح في الشريط الجانبي؛ تظهر المخرجات ونتائج التعبيرات هنا.", es: "Inicia un archivo JavaScript desde la vista Depurar de la barra lateral; aquí aparecen la salida y los resultados.", fr: "Lancez un fichier JavaScript depuis la vue Débogage de la barre latérale ; la sortie et les résultats apparaissent ici.", az: "Yan paneldəki Debaq bölməsindən JavaScript faylını başladın; çıxış və ifadə nəticələri burada görünür.",
  },
  pnlDbgEvalHint: {
    tr: "İfade yaz, Enter ile çalıştır (ör. bir değişken adı)", en: "Type an expression, press Enter to evaluate (e.g. a variable name)", de: "Ausdruck eingeben, mit Enter auswerten (z. B. Variablenname)", ru: "Введите выражение и нажмите Enter (например, имя переменной)", ar: "اكتب تعبيرًا واضغط Enter للتقييم (مثل اسم متغير)", es: "Escribe una expresión y pulsa Enter (p. ej. un nombre de variable)", fr: "Saisissez une expression, Entrée pour évaluer (ex. un nom de variable)", az: "İfadə yazın, Enter ilə icra edin (məs. dəyişən adı)",
  },
  pnlStatusIdle: {
    tr: "Boşta", en: "Idle", de: "Inaktiv", ru: "Ожидание", ar: "خامل", es: "Inactivo", fr: "Inactif", az: "Boşda",
  },
  pnlStatusRunning: {
    tr: "Çalışıyor", en: "Running", de: "Läuft", ru: "Выполняется", ar: "قيد التشغيل", es: "En ejecución", fr: "En cours", az: "İşləyir",
  },
  pnlStatusPaused: {
    tr: "Duraklatıldı", en: "Paused", de: "Pausiert", ru: "Приостановлено", ar: "متوقف مؤقتًا", es: "En pausa", fr: "En pause", az: "Dayandırıldı",
  },
  pnlTestRun: {
    tr: "Çalıştır", en: "Run", de: "Ausführen", ru: "Запустить", ar: "تشغيل", es: "Ejecutar", fr: "Exécuter", az: "İşə sal",
  },
  pnlTestScripts: {
    tr: "Test betikleri", en: "Test scripts", de: "Test-Skripte", ru: "Тестовые скрипты", ar: "نصوص الاختبار", es: "Scripts de prueba", fr: "Scripts de test", az: "Test skriptləri",
  },
  pnlTestNoScripts: {
    tr: "Bu projede test betiği bulunamadı. package.json içine bir \"test\" betiği ekle ya da .nova/tasks.json içinde görev tanımla.", en: "No test script found in this project. Add a \"test\" script to package.json or define a task in .nova/tasks.json.", de: "Kein Test-Skript gefunden. Füge package.json ein \"test\"-Skript hinzu oder definiere eine Aufgabe in .nova/tasks.json.", ru: "Тестовый скрипт не найден. Добавьте скрипт \"test\" в package.json или задачу в .nova/tasks.json.", ar: "لم يتم العثور على نص اختبار. أضف نص \"test\" إلى package.json أو عرّف مهمة في .nova/tasks.json.", es: "No se encontró ningún script de prueba. Añade un script \"test\" a package.json o define una tarea en .nova/tasks.json.", fr: "Aucun script de test trouvé. Ajoutez un script \"test\" à package.json ou définissez une tâche dans .nova/tasks.json.", az: "Bu layihədə test skripti tapılmadı. package.json-a \"test\" skripti əlavə edin və ya .nova/tasks.json-da tapşırıq təyin edin.",
  },
  pnlTestNeedFolder: {
    tr: "Test çalıştırmak için bir klasör aç.", en: "Open a folder to run tests.", de: "Öffne einen Ordner, um Tests auszuführen.", ru: "Откройте папку, чтобы запускать тесты.", ar: "افتح مجلدًا لتشغيل الاختبارات.", es: "Abre una carpeta para ejecutar pruebas.", fr: "Ouvrez un dossier pour exécuter des tests.", az: "Testləri işə salmaq üçün qovluq açın.",
  },
  pnlTestWaiting: {
    tr: "Henüz sonuç yok. Bir test betiği çalıştır; özet burada görünür.", en: "No results yet. Run a test script; the summary appears here.", de: "Noch keine Ergebnisse. Führe ein Test-Skript aus; die Zusammenfassung erscheint hier.", ru: "Результатов пока нет. Запустите тестовый скрипт; сводка появится здесь.", ar: "لا توجد نتائج بعد. شغّل نص اختبار؛ يظهر الملخص هنا.", es: "Aún no hay resultados. Ejecuta un script de prueba; el resumen aparece aquí.", fr: "Pas encore de résultats. Lancez un script de test ; le résumé apparaît ici.", az: "Hələ nəticə yoxdur. Test skripti işə salın; xülasə burada görünür.",
  },
  pnlTestRunning: {
    tr: "Test çalışıyor…", en: "Running tests…", de: "Tests laufen…", ru: "Тесты выполняются…", ar: "الاختبارات قيد التشغيل…", es: "Ejecutando pruebas…", fr: "Tests en cours…", az: "Testlər işləyir…",
  },
  pnlTestAllPassed: {
    tr: "Tüm testler geçti", en: "All tests passed", de: "Alle Tests bestanden", ru: "Все тесты пройдены", ar: "نجحت جميع الاختبارات", es: "Todas las pruebas pasaron", fr: "Tous les tests ont réussi", az: "Bütün testlər keçdi",
  },
  pnlTestSomeFailed: {
    tr: "Bazı testler başarısız", en: "Some tests failed", de: "Einige Tests fehlgeschlagen", ru: "Некоторые тесты не пройдены", ar: "فشلت بعض الاختبارات", es: "Algunas pruebas fallaron", fr: "Certains tests ont échoué", az: "Bəzi testlər uğursuz oldu",
  },
  pnlTestPassed: {
    tr: "başarılı", en: "passed", de: "bestanden", ru: "пройдено", ar: "ناجح", es: "correctas", fr: "réussis", az: "uğurlu",
  },
  pnlTestFailed: {
    tr: "başarısız", en: "failed", de: "fehlgeschlagen", ru: "не пройдено", ar: "فاشل", es: "fallidas", fr: "échoués", az: "uğursuz",
  },
  pnlTestSkipped: {
    tr: "atlanan", en: "skipped", de: "übersprungen", ru: "пропущено", ar: "متخطى", es: "omitidas", fr: "ignorés", az: "keçilən",
  },
  pnlTestTotal: {
    tr: "toplam", en: "total", de: "gesamt", ru: "всего", ar: "الإجمالي", es: "total", fr: "total", az: "cəmi",
  },
  pnlTestDuration: {
    tr: "Süre", en: "Duration", de: "Dauer", ru: "Время", ar: "المدة", es: "Duración", fr: "Durée", az: "Müddət",
  },
  pnlTestFailures: {
    tr: "Başarısız testler", en: "Failed tests", de: "Fehlgeschlagene Tests", ru: "Непройденные тесты", ar: "الاختبارات الفاشلة", es: "Pruebas fallidas", fr: "Tests échoués", az: "Uğursuz testlər",
  },
  pnlTestRunner: {
    tr: "Tespit edilen: {r}", en: "Detected: {r}", de: "Erkannt: {r}", ru: "Обнаружено: {r}", ar: "تم الكشف: {r}", es: "Detectado: {r}", fr: "Détecté : {r}", az: "Aşkarlandı: {r}",
  },
  pnlTestClear: {
    tr: "Sonucu temizle", en: "Clear result", de: "Ergebnis löschen", ru: "Очистить результат", ar: "مسح النتيجة", es: "Borrar resultado", fr: "Effacer le résultat", az: "Nəticəni təmizlə",
  },
  pnlTestStop: {
    tr: "Durdur", en: "Stop", de: "Stoppen", ru: "Остановить", ar: "إيقاف", es: "Detener", fr: "Arrêter", az: "Dayandır",
  },
  pnlTestRerunFailed: {
    tr: "Yalnız başarısızları çalıştır", en: "Run failed only", de: "Nur fehlgeschlagene ausführen", ru: "Только упавшие", ar: "تشغيل الفاشلة فقط", es: "Solo las fallidas", fr: "Seulement les échecs", az: "Yalnız uğursuzları işə sal",
  },
  pnlTestRerunFailedTip: {
    tr: "Yalnızca başarısız olan testleri yeniden çalıştırır", en: "Re-runs only the tests that failed", de: "Führt nur die fehlgeschlagenen Tests erneut aus", ru: "Повторно запускает только упавшие тесты", ar: "يعيد تشغيل الاختبارات الفاشلة فقط", es: "Vuelve a ejecutar solo las pruebas que fallaron", fr: "Relance uniquement les tests en échec", az: "Yalnız uğursuz testləri yenidən işə salır",
  },
  pnlTestRerunFailedBad: {
    tr: "Bu test çalıştırıcısı için başarısızlar süzülemedi; tüm testleri yeniden çalıştır.", en: "Failed tests can't be filtered for this test runner; run all tests again.", de: "Für diesen Test-Runner lassen sich Fehlschläge nicht filtern; führe alle Tests erneut aus.", ru: "Для этого тест-раннера нельзя отфильтровать упавшие; запустите все тесты заново.", ar: "لا يمكن تصفية الاختبارات الفاشلة لهذا المُشغّل؛ أعد تشغيل كل الاختبارات.", es: "No se pueden filtrar las pruebas fallidas para este ejecutor; ejecuta todas de nuevo.", fr: "Impossible de filtrer les échecs pour ce lanceur ; relancez tous les tests.", az: "Bu test icraçısı üçün uğursuzları süzmək olmur; bütün testləri yenidən işə sal.",
  },
  ldTitle: {
    tr: "Yerel verilerim", en: "My local data", de: "Meine lokalen Daten", ru: "Мои локальные данные", ar: "بياناتي المحلية", es: "Mis datos locales", fr: "Mes données locales", az: "Yerli məlumatlarım",
  },
  ldDesc: {
    tr: "Uygulama tercihlerini ve geçmişini yalnız bu cihazda tutar; hiçbiri sunucuya gönderilmez. Buradan özetini görebilir, dışa aktarabilir ya da silebilirsin (KVKK m.11).", en: "The app keeps your preferences and history only on this device; none of it is sent to a server. Here you can see a summary, export it or delete it.", de: "Die App speichert Einstellungen und Verlauf nur auf diesem Gerät; nichts wird an einen Server gesendet. Hier kannst du eine Übersicht sehen, exportieren oder löschen.", ru: "Приложение хранит настройки и историю только на этом устройстве; ничего не отправляется на сервер. Здесь можно посмотреть сводку, экспортировать или удалить данные.", ar: "يحتفظ التطبيق بتفضيلاتك وسجلّك على هذا الجهاز فقط، ولا يُرسل شيء إلى خادم. يمكنك هنا عرض ملخص وتصديره أو حذفه.", es: "La app guarda tus preferencias y tu historial solo en este dispositivo; nada se envía a un servidor. Aquí puedes ver un resumen, exportarlo o borrarlo.", fr: "L’application conserve tes préférences et ton historique uniquement sur cet appareil ; rien n’est envoyé à un serveur. Ici tu peux voir un résumé, l’exporter ou le supprimer.", az: "Tətbiq tərcihlərini və tarixçəni yalnız bu cihazda saxlayır; heç biri serverə göndərilmir. Burada xülasəyə baxa, ixrac edə və ya silə bilərsən.",
  },
  ldCount: {
    tr: "{n} kayıt · {kb} KB (tercih {p}, içerik {c})", en: "{n} entries · {kb} KB (preferences {p}, content {c})", de: "{n} Einträge · {kb} KB (Einstellungen {p}, Inhalt {c})", ru: "{n} записей · {kb} КБ (настройки {p}, содержимое {c})", ar: "{n} سجل · {kb} ك.ب (تفضيلات {p}، محتوى {c})", es: "{n} registros · {kb} KB (preferencias {p}, contenido {c})", fr: "{n} entrées · {kb} Ko (préférences {p}, contenu {c})", az: "{n} qeyd · {kb} KB (tərcih {p}, məzmun {c})",
  },
  ldWithContent: {
    tr: "Dosya adı, yol ya da geçmiş içerebilen kayıtları da ekle", en: "Include entries that may contain file names, paths or history", de: "Einträge mit Dateinamen, Pfaden oder Verlauf einschließen", ru: "Включить записи с именами файлов, путями или историей", ar: "تضمين السجلات التي قد تحتوي على أسماء ملفات أو مسارات أو سجلّ", es: "Incluir registros que pueden contener nombres de archivo, rutas o historial", fr: "Inclure les entrées pouvant contenir des noms de fichiers, chemins ou historique", az: "Fayl adı, yol və ya tarixçə ola bilən qeydləri də daxil et",
  },
  ldExport: {
    tr: "Dışa aktar", en: "Export", de: "Exportieren", ru: "Экспорт", ar: "تصدير", es: "Exportar", fr: "Exporter", az: "İxrac et",
  },
  ldClearContent: {
    tr: "İçeriği sil", en: "Delete content", de: "Inhalt löschen", ru: "Удалить содержимое", ar: "حذف المحتوى", es: "Borrar contenido", fr: "Supprimer le contenu", az: "Məzmunu sil",
  },
  ldClearAll: {
    tr: "Hepsini sil", en: "Delete all", de: "Alles löschen", ru: "Удалить всё", ar: "حذف الكل", es: "Borrar todo", fr: "Tout supprimer", az: "Hamısını sil",
  },
  ldConfirmContent: {
    tr: "Geçmiş, son açılanlar ve benzeri içerik kayıtları bu cihazdan silinsin mi? Tercihlerin kalır. Geri alınamaz.", en: "Delete history, recent items and similar content entries from this device? Your preferences stay. This cannot be undone.", de: "Verlauf, zuletzt geöffnete Elemente und ähnliche Inhaltseinträge von diesem Gerät löschen? Einstellungen bleiben. Das lässt sich nicht rückgängig machen.", ru: "Удалить историю, недавние элементы и похожие записи с этого устройства? Настройки останутся. Это нельзя отменить.", ar: "حذف السجلّ والعناصر الأخيرة وسجلات المحتوى المشابهة من هذا الجهاز؟ تبقى تفضيلاتك. لا يمكن التراجع.", es: "¿Borrar de este dispositivo el historial, los elementos recientes y registros de contenido similares? Tus preferencias se conservan. No se puede deshacer.", fr: "Supprimer de cet appareil l’historique, les éléments récents et les entrées de contenu similaires ? Tes préférences restent. Irréversible.", az: "Tarixçə, son açılanlar və bu kimi məzmun qeydləri bu cihazdan silinsin? Tərcihlər qalır. Geri qaytarmaq olmaz.",
  },
  ldConfirmAll: {
    tr: "Tercihler dahil bu cihazdaki tüm yerel kayıtlar silinsin ve uygulama yeniden yüklensin mi? Geri alınamaz.", en: "Delete all local entries on this device, including preferences, and reload the app? This cannot be undone.", de: "Alle lokalen Einträge auf diesem Gerät, einschließlich Einstellungen, löschen und die App neu laden? Das lässt sich nicht rückgängig machen.", ru: "Удалить все локальные записи на этом устройстве, включая настройки, и перезагрузить приложение? Это нельзя отменить.", ar: "حذف كل السجلات المحلية على هذا الجهاز بما فيها التفضيلات وإعادة تحميل التطبيق؟ لا يمكن التراجع.", es: "¿Borrar todos los registros locales de este dispositivo, incluidas las preferencias, y recargar la app? No se puede deshacer.", fr: "Supprimer toutes les entrées locales de cet appareil, préférences comprises, et recharger l’application ? Irréversible.", az: "Tərcihlər daxil bu cihazdakı bütün yerli qeydlər silinsin və tətbiq yenidən yüklənsin? Geri qaytarmaq olmaz.",
  },
  ldExported: {
    tr: "{n} kayıt dışa aktarıldı.", en: "{n} entries exported.", de: "{n} Einträge exportiert.", ru: "Экспортировано записей: {n}.", ar: "تم تصدير {n} سجل.", es: "{n} registros exportados.", fr: "{n} entrées exportées.", az: "{n} qeyd ixrac edildi.",
  },
  ldCleared: {
    tr: "{n} kayıt silindi.", en: "{n} entries deleted.", de: "{n} Einträge gelöscht.", ru: "Удалено записей: {n}.", ar: "تم حذف {n} سجل.", es: "{n} registros borrados.", fr: "{n} entrées supprimées.", az: "{n} qeyd silindi.",
  },
  ldFail: {
    tr: "İşlem yapılamadı (yerel depolama kapalı olabilir).", en: "Couldn't complete the action (local storage may be disabled).", de: "Aktion nicht möglich (lokaler Speicher evtl. deaktiviert).", ru: "Не удалось выполнить действие (локальное хранилище может быть отключено).", ar: "تعذّر تنفيذ الإجراء (قد يكون التخزين المحلي معطّلاً).", es: "No se pudo completar la acción (el almacenamiento local puede estar desactivado).", fr: "Action impossible (le stockage local est peut-être désactivé).", az: "Əməliyyat alınmadı (yerli yaddaş söndürülmüş ola bilər).",
  },
  pnlTestRerun: {
    tr: "Yeniden çalıştır", en: "Run again", de: "Erneut ausführen", ru: "Запустить снова", ar: "إعادة التشغيل", es: "Ejecutar de nuevo", fr: "Relancer", az: "Yenidən işə sal",
  },
  pnlTestWatch: {
    tr: "Kaydedince yeniden çalıştır", en: "Re-run on save", de: "Beim Speichern erneut ausführen", ru: "Перезапускать при сохранении", ar: "إعادة التشغيل عند الحفظ", es: "Reejecutar al guardar", fr: "Relancer à l'enregistrement", az: "Yadda saxlayanda yenidən işə sal",
  },
  pnlTestViewResults: {
    tr: "Sonuçlar", en: "Results", de: "Ergebnisse", ru: "Результаты", ar: "النتائج", es: "Resultados", fr: "Résultats", az: "Nəticələr",
  },
  pnlTestViewLog: {
    tr: "Çıktı", en: "Output", de: "Ausgabe", ru: "Вывод", ar: "المخرجات", es: "Salida", fr: "Sortie", az: "Çıxış",
  },
  pnlTestCancelled: {
    tr: "Durduruldu", en: "Stopped", de: "Gestoppt", ru: "Остановлено", ar: "تم الإيقاف", es: "Detenido", fr: "Arrêté", az: "Dayandırıldı",
  },
  pnlTestCrashed: {
    tr: "Test çalıştırılamadı (çıkış kodu {c}). Çıktıya bak.", en: "Tests could not run (exit code {c}). Check the output.", de: "Tests konnten nicht laufen (Exit-Code {c}). Siehe Ausgabe.", ru: "Тесты не удалось запустить (код выхода {c}). Проверьте вывод.", ar: "تعذّر تشغيل الاختبارات (رمز الخروج {c}). راجع المخرجات.", es: "No se pudieron ejecutar las pruebas (código {c}). Revisa la salida.", fr: "Les tests n'ont pas pu s'exécuter (code {c}). Consultez la sortie.", az: "Testlər işləmədi (çıxış kodu {c}). Çıxışa bax.",
  },
  pnlTestTruncated: {
    tr: "Çıktı çok uzun; başı kırpıldı.", en: "Output is very long; the start was trimmed.", de: "Ausgabe sehr lang; der Anfang wurde gekürzt.", ru: "Вывод очень длинный; начало обрезано.", ar: "المخرجات طويلة جدًا؛ تم اقتطاع البداية.", es: "La salida es muy larga; se recortó el inicio.", fr: "La sortie est très longue ; le début a été tronqué.", az: "Çıxış çox uzundur; əvvəli kəsildi.",
  },
  pnlTestNoLines: {
    tr: "Henüz test satırı yok; çıktı geldikçe burada görünür.", en: "No test lines yet; they appear here as output arrives.", de: "Noch keine Testzeilen; sie erscheinen hier, sobald Ausgabe kommt.", ru: "Строк тестов пока нет; они появятся по мере вывода.", ar: "لا توجد أسطر اختبار بعد؛ ستظهر هنا عند وصول المخرجات.", es: "Aún no hay líneas de prueba; aparecerán aquí al llegar la salida.", fr: "Pas encore de lignes de test ; elles apparaîtront ici au fil de la sortie.", az: "Hələ test sətri yoxdur; çıxış gəldikcə burada görünəcək.",
  },
  pnlTestBusy: {
    tr: "Başka bir test zaten çalışıyor.", en: "Another test run is already in progress.", de: "Es läuft bereits ein Testlauf.", ru: "Другой запуск тестов уже выполняется.", ar: "هناك تشغيل اختبار آخر قيد التنفيذ.", es: "Ya hay otra ejecución de pruebas en curso.", fr: "Un autre test est déjà en cours.", az: "Başqa test artıq işləyir.",
  },
  pnlTestUntrusted: {
    tr: "Bu klasöre güvenmeden test çalıştırılamaz.", en: "Tests can't run until you trust this folder.", de: "Tests laufen erst, wenn du diesem Ordner vertraust.", ru: "Тесты не запустятся, пока вы не доверяете этой папке.", ar: "لا يمكن تشغيل الاختبارات قبل الوثوق بهذا المجلد.", es: "Las pruebas no se ejecutan hasta que confíes en esta carpeta.", fr: "Les tests ne se lancent pas tant que vous ne faites pas confiance à ce dossier.", az: "Bu qovluğa etibar etmədən testlər işləmir.",
  },
  pnlTestStartFail: {
    tr: "Test başlatılamadı.", en: "Could not start the tests.", de: "Tests konnten nicht gestartet werden.", ru: "Не удалось запустить тесты.", ar: "تعذّر بدء الاختبارات.", es: "No se pudieron iniciar las pruebas.", fr: "Impossible de lancer les tests.", az: "Testləri başlatmaq olmadı.",
  },
  cmdRunTests: {
    tr: "Testleri çalıştır", en: "Run tests", de: "Tests ausführen", ru: "Запустить тесты", ar: "تشغيل الاختبارات", es: "Ejecutar pruebas", fr: "Lancer les tests", az: "Testləri işə sal",
  },
  pnlTestFixAi: {
    tr: "Yapay zekâ ile düzelt", en: "Fix with AI", de: "Mit KI beheben", ru: "Исправить с ИИ", ar: "إصلاح بالذكاء الاصطناعي", es: "Corregir con IA", fr: "Corriger avec l'IA", az: "Süni zəka ilə düzəlt"
  },
  pnlTestFixPrompt: {
    tr: "Aşağıdaki test hatalarının nedenini bul ve düzelt; sonra testi yeniden çalıştır.", en: "Find the cause of the test failures below and fix them; then run the tests again.", de: "Finde die Ursache der folgenden Testfehler und behebe sie; führe die Tests danach erneut aus.", ru: "Найди причину приведённых ниже ошибок тестов и исправь их; затем запусти тесты снова.", ar: "جد سبب إخفاقات الاختبار أدناه وأصلحها، ثم أعد تشغيل الاختبارات.", es: "Encuentra la causa de los fallos de prueba de abajo y corrígelos; luego ejecuta las pruebas otra vez.", fr: "Trouve la cause des échecs de test ci-dessous et corrige-les ; puis relance les tests.", az: "Aşağıdakı test xətalarının səbəbini tap və düzəlt; sonra testləri yenidən işə sal."
  },
  rwTitle: {
    tr: "Uzak pencere aç", en: "Open a remote window", de: "Remote-Fenster öffnen", ru: "Открыть удалённое окно", ar: "فتح نافذة بعيدة", es: "Abrir una ventana remota", fr: "Ouvrir une fenêtre distante", az: "Uzaq pəncərə aç",
  },
  rwPlaceholder: {
    tr: "Bir uzak pencere seçeneği seç", en: "Select an option to open a remote window", de: "Option zum Öffnen eines Remote-Fensters wählen", ru: "Выберите вариант удалённого окна", ar: "اختر خيارًا لفتح نافذة بعيدة", es: "Selecciona una opción para abrir una ventana remota", fr: "Sélectionnez une option de fenêtre distante", az: "Uzaq pəncərə seçimi edin",
  },
  rwGithubDev: {
    tr: "github.dev'de çalışmaya devam et", en: "Continue working on github.dev", de: "Auf github.dev weiterarbeiten", ru: "Продолжить работу на github.dev", ar: "متابعة العمل على github.dev", es: "Continuar en github.dev", fr: "Continuer sur github.dev", az: "github.dev-də işi davam etdir",
  },
  rwTunnel: {
    tr: "Tünel", en: "Tunnel", de: "Tunnel", ru: "Туннель", ar: "نفق", es: "Túnel", fr: "Tunnel", az: "Tunel",
  },
  rwDevContainer: {
    tr: "Geliştirme Kapsayıcısı", en: "Dev Container", de: "Dev-Container", ru: "Dev-контейнер", ar: "حاوية التطوير", es: "Contenedor de desarrollo", fr: "Conteneur de développement", az: "Dev konteyner",
  },
  rwCodespace: {
    tr: "GitHub Codespace", en: "GitHub Codespace", de: "GitHub Codespace", ru: "GitHub Codespace", ar: "GitHub Codespace", es: "GitHub Codespace", fr: "GitHub Codespace", az: "GitHub Codespace",
  },
  rwRemoteRepo: {
    tr: "Uzak Depo", en: "Remote Repository", de: "Remote-Repository", ru: "Удалённый репозиторий", ar: "المستودع البعيد", es: "Repositorio remoto", fr: "Dépôt distant", az: "Uzaq depo",
  },
  tnTitle: {
    tr: "SSH port tüneli", en: "SSH port tunnel", de: "SSH-Port-Tunnel", ru: "SSH-туннель портов", ar: "نفق منافذ SSH", es: "Túnel de puertos SSH", fr: "Tunnel de ports SSH", az: "SSH port tuneli",
  },
  tnHint: {
    tr: "Bağlı SSH sunucusundaki bir portu bu bilgisayarda yalnız 127.0.0.1 üzerinden açar. Trafik SSH oturumundan geçer, kaydedilmez.", en: "Opens a port from a connected SSH server on this computer, on 127.0.0.1 only. Traffic goes through the SSH session and is not stored.", de: "Öffnet einen Port eines verbundenen SSH-Servers auf diesem Computer, nur über 127.0.0.1. Der Datenverkehr läuft über die SSH-Sitzung und wird nicht gespeichert.", ru: "Открывает порт подключённого SSH-сервера на этом компьютере, только на 127.0.0.1. Трафик идёт через сеанс SSH и не сохраняется.", ar: "يفتح منفذاً من خادم SSH متصل على هذا الحاسوب عبر 127.0.0.1 فقط. تمر البيانات عبر جلسة SSH ولا تُخزَّن.", es: "Abre un puerto de un servidor SSH conectado en este equipo, solo en 127.0.0.1. El tráfico pasa por la sesión SSH y no se guarda.", fr: "Ouvre un port d'un serveur SSH connecté sur cet ordinateur, uniquement sur 127.0.0.1. Le trafic passe par la session SSH et n'est pas conservé.", az: "Qoşulu SSH serverinin portunu bu kompüterdə yalnız 127.0.0.1 üzərindən açır. Trafik SSH sessiyasından keçir və saxlanmır.",
  },
  tnServer: {
    tr: "Sunucu", en: "Server", de: "Server", ru: "Сервер", ar: "الخادم", es: "Servidor", fr: "Serveur", az: "Server",
  },
  tnRemoteHost: {
    tr: "Uzak adres", en: "Remote address", de: "Remote-Adresse", ru: "Удалённый адрес", ar: "العنوان البعيد", es: "Dirección remota", fr: "Adresse distante", az: "Uzaq ünvan",
  },
  tnRemotePort: {
    tr: "Uzak port", en: "Remote port", de: "Remote-Port", ru: "Удалённый порт", ar: "المنفذ البعيد", es: "Puerto remoto", fr: "Port distant", az: "Uzaq port",
  },
  tnLocalPort: {
    tr: "Yerel port (boş = otomatik)", en: "Local port (empty = auto)", de: "Lokaler Port (leer = automatisch)", ru: "Локальный порт (пусто = авто)", ar: "المنفذ المحلي (فارغ = تلقائي)", es: "Puerto local (vacío = automático)", fr: "Port local (vide = auto)", az: "Yerli port (boş = avtomatik)",
  },
  tnOpen: {
    tr: "Tüneli aç", en: "Open tunnel", de: "Tunnel öffnen", ru: "Открыть туннель", ar: "فتح النفق", es: "Abrir túnel", fr: "Ouvrir le tunnel", az: "Tuneli aç",
  },
  tnActive: {
    tr: "Açık tüneller", en: "Open tunnels", de: "Offene Tunnel", ru: "Открытые туннели", ar: "الأنفاق المفتوحة", es: "Túneles abiertos", fr: "Tunnels ouverts", az: "Açıq tunellər",
  },
  tnNone: {
    tr: "Açık tünel yok", en: "No open tunnels", de: "Keine offenen Tunnel", ru: "Нет открытых туннелей", ar: "لا توجد أنفاق مفتوحة", es: "No hay túneles abiertos", fr: "Aucun tunnel ouvert", az: "Açıq tunel yoxdur",
  },
  tnNeedConn: {
    tr: "Önce bir SSH sunucusuna bağlan", en: "Connect to an SSH server first", de: "Zuerst mit einem SSH-Server verbinden", ru: "Сначала подключитесь к SSH-серверу", ar: "اتصل بخادم SSH أولاً", es: "Primero conéctate a un servidor SSH", fr: "Connectez-vous d'abord à un serveur SSH", az: "Əvvəlcə SSH serverinə qoşul",
  },
  tnCopy: {
    tr: "Adresi kopyala", en: "Copy address", de: "Adresse kopieren", ru: "Копировать адрес", ar: "نسخ العنوان", es: "Copiar dirección", fr: "Copier l'adresse", az: "Ünvanı kopyala",
  },
  tnCopied: {
    tr: "Kopyalandı", en: "Copied", de: "Kopiert", ru: "Скопировано", ar: "تم النسخ", es: "Copiado", fr: "Copié", az: "Kopyalandı",
  },
  tnClose: {
    tr: "Tüneli kapat", en: "Close tunnel", de: "Tunnel schließen", ru: "Закрыть туннель", ar: "إغلاق النفق", es: "Cerrar túnel", fr: "Fermer le tunnel", az: "Tuneli bağla",
  },
  tnErrBad: {
    tr: "Geçersiz değer: uzak port 1-65535, yerel port 1024-65535 olmalı", en: "Invalid value: remote port 1-65535, local port 1024-65535", de: "Ungültiger Wert: Remote-Port 1–65535, lokaler Port 1024–65535", ru: "Неверное значение: удалённый порт 1–65535, локальный 1024–65535", ar: "قيمة غير صالحة: المنفذ البعيد 1-65535 والمحلي 1024-65535", es: "Valor no válido: puerto remoto 1-65535, local 1024-65535", fr: "Valeur invalide : port distant 1-65535, port local 1024-65535", az: "Yanlış dəyər: uzaq port 1-65535, yerli port 1024-65535",
  },
  tnErrBusy: {
    tr: "Bu yerel port kullanımda", en: "This local port is in use", de: "Dieser lokale Port ist belegt", ru: "Этот локальный порт занят", ar: "هذا المنفذ المحلي مستخدم", es: "Este puerto local está en uso", fr: "Ce port local est utilisé", az: "Bu yerli port istifadədədir",
  },
  tnErrMany: {
    tr: "En çok 8 tünel açılabilir", en: "At most 8 tunnels can be open", de: "Maximal 8 Tunnel gleichzeitig", ru: "Можно открыть не более 8 туннелей", ar: "يمكن فتح 8 أنفاق كحد أقصى", es: "Se pueden abrir como máximo 8 túneles", fr: "8 tunnels ouverts au maximum", az: "Ən çox 8 tunel açıla bilər",
  },
  tnErrFail: {
    tr: "Tünel açılamadı", en: "Could not open the tunnel", de: "Tunnel konnte nicht geöffnet werden", ru: "Не удалось открыть туннель", ar: "تعذّر فتح النفق", es: "No se pudo abrir el túnel", fr: "Impossible d'ouvrir le tunnel", az: "Tunel açıla bilmədi",
  },
  rwSoon: {
    tr: "Yakında", en: "Soon", de: "Bald", ru: "Скоро", ar: "قريبًا", es: "Próximamente", fr: "Bientôt", az: "Tezliklə",
  },
  rwTerminalBadge: {
    tr: "Terminal", en: "Terminal", de: "Terminal", ru: "Терминал", ar: "الطرفية", es: "Terminal", fr: "Terminal", az: "Terminal",
  },
  rwNeedFolder: {
    tr: "Önce bir klasör aç", en: "Open a folder first", de: "Öffne zuerst einen Ordner", ru: "Сначала откройте папку", ar: "افتح مجلدًا أولًا", es: "Abre primero una carpeta", fr: "Ouvrez d'abord un dossier", az: "Əvvəlcə qovluq açın",
  },
  rwNeedRepo: {
    tr: "Bu klasörde bağlı bir GitHub deposu yok", en: "No connected GitHub repository in this folder", de: "Kein verbundenes GitHub-Repository in diesem Ordner", ru: "В этой папке нет подключённого репозитория GitHub", ar: "لا يوجد مستودع GitHub متصل في هذا المجلد", es: "No hay un repositorio de GitHub conectado en esta carpeta", fr: "Aucun dépôt GitHub connecté dans ce dossier", az: "Bu qovluqda qoşulmuş GitHub deposu yoxdur",
  },
  rwDesktopOnly: {
    tr: "Yalnız masaüstü uygulamasında", en: "Desktop app only", de: "Nur in der Desktop-App", ru: "Только в настольном приложении", ar: "في تطبيق سطح المكتب فقط", es: "Solo en la aplicación de escritorio", fr: "Application de bureau uniquement", az: "Yalnız masaüstü tətbiqində",
  },
  dbgWatch: {
    tr: "İzleme", en: "Watch", de: "Überwachen", ru: "Наблюдение", ar: "المراقبة", es: "Inspección", fr: "Espions", az: "İzləmə",
  },
  dbgWatchAdd: {
    tr: "İfade ekle ve Enter'a bas", en: "Add expression and press Enter", de: "Ausdruck hinzufügen und Enter drücken", ru: "Добавь выражение и нажми Enter", ar: "أضف تعبيراً واضغط Enter", es: "Añade una expresión y pulsa Enter", fr: "Ajoute une expression et appuie sur Entrée", az: "İfadə əlavə et və Enter bas",
  },
  dbgWatchEmpty: {
    tr: "İzlenen ifade yok. Duraklayınca değerleri burada güncellenir.", en: "No watch expressions. Values update here when paused.", de: "Keine überwachten Ausdrücke. Werte werden bei Pause hier aktualisiert.", ru: "Нет выражений. Значения обновляются здесь при паузе.", ar: "لا تعابير مراقبة. تُحدَّث القيم هنا عند الإيقاف.", es: "Sin expresiones. Los valores se actualizan aquí al pausar.", fr: "Aucune expression. Les valeurs se mettent à jour ici en pause.", az: "İzlənən ifadə yoxdur. Dayananda dəyərlər burada yenilənir.",
  },
  dbgWatchRemove: {
    tr: "İzlemeden kaldır", en: "Remove from watch", de: "Aus Überwachung entfernen", ru: "Убрать из наблюдения", ar: "إزالة من المراقبة", es: "Quitar de la inspección", fr: "Retirer des espions", az: "İzləmədən çıxar",
  },
  dbgWatchNotPaused: {
    tr: "duraklayınca", en: "when paused", de: "bei Pause", ru: "при паузе", ar: "عند الإيقاف", es: "al pausar", fr: "en pause", az: "dayananda",
  },
  dbgExpandAll: {
    tr: "Tümünü aç", en: "Expand all", de: "Alle öffnen", ru: "Развернуть все", ar: "توسيع الكل", es: "Expandir todo", fr: "Tout déplier", az: "Hamısını aç",
  },
  dbgCollapseAll: {
    tr: "Tümünü kapat", en: "Collapse all", de: "Alle schließen", ru: "Свернуть все", ar: "طي الكل", es: "Contraer todo", fr: "Tout replier", az: "Hamısını bağla",
  },
  aiExplainBtn: {
    tr: "Yapay zekâ ile açıkla", en: "Explain with AI", de: "Mit KI erklären", ru: "Объяснить с ИИ", ar: "اشرح بالذكاء الاصطناعي", es: "Explicar con IA", fr: "Expliquer avec l'IA", az: "Süni intellektlə izah et",
  },
  aiExplainBusy: {
    tr: "Model inceliyor…", en: "Model is analyzing…", de: "Modell analysiert…", ru: "Модель анализирует…", ar: "النموذج يحلّل…", es: "El modelo analiza…", fr: "Le modèle analyse…", az: "Model təhlil edir…",
  },
  aiExplainTitle: {
    tr: "Yapay zekâ analizi", en: "AI analysis", de: "KI-Analyse", ru: "Анализ ИИ", ar: "تحليل الذكاء الاصطناعي", es: "Análisis de IA", fr: "Analyse de l'IA", az: "Süni intellekt təhlili",
  },
  aiExplainLocal: {
    tr: "Yerel model: bağlam bu bilgisayardan çıkmaz. Sonuç yanlış olabilir, kontrol et.", en: "Local model: the context never leaves this computer. The result may be wrong, double-check it.", de: "Lokales Modell: Der Kontext verlässt diesen Computer nicht. Das Ergebnis kann falsch sein, prüfe es.", ru: "Локальная модель: контекст не покидает компьютер. Результат может быть неверным, проверь его.", ar: "نموذج محلي: السياق لا يغادر هذا الحاسوب. قد تكون النتيجة خاطئة، تحقق منها.", es: "Modelo local: el contexto no sale de este equipo. El resultado puede ser erróneo, compruébalo.", fr: "Modèle local : le contexte ne quitte pas cet ordinateur. Le résultat peut être faux, vérifie-le.", az: "Yerli model: kontekst bu kompüterdən çıxmır. Nəticə yanlış ola bilər, yoxla.",
  },
  aiExplainClose: {
    tr: "Kapat", en: "Close", de: "Schließen", ru: "Закрыть", ar: "إغلاق", es: "Cerrar", fr: "Fermer", az: "Bağla",
  },
  aiExplainRetry: {
    tr: "Tekrar dene", en: "Retry", de: "Erneut versuchen", ru: "Повторить", ar: "أعد المحاولة", es: "Reintentar", fr: "Réessayer", az: "Yenidən sına",
  },
  aiExplainNoModel: {
    tr: "Kurulu yerel model bulunamadı. Ollama'yı başlatıp bir model indir.", en: "No local model found. Start Ollama and pull a model.", de: "Kein lokales Modell gefunden. Starte Ollama und lade ein Modell.", ru: "Локальная модель не найдена. Запусти Ollama и скачай модель.", ar: "لم يُعثر على نموذج محلي. شغّل Ollama ونزّل نموذجاً.", es: "No se encontró un modelo local. Inicia Ollama y descarga un modelo.", fr: "Aucun modèle local trouvé. Lance Ollama et télécharge un modèle.", az: "Yerli model tapılmadı. Ollama-nı işə sal və model yüklə.",
  },
  aiExplainFailed: {
    tr: "Model yanıt vermedi. Biraz sonra tekrar dene.", en: "The model did not respond. Try again shortly.", de: "Das Modell hat nicht geantwortet. Versuche es gleich erneut.", ru: "Модель не ответила. Повтори чуть позже.", ar: "لم يستجب النموذج. أعد المحاولة بعد قليل.", es: "El modelo no respondió. Inténtalo de nuevo en un momento.", fr: "Le modèle n'a pas répondu. Réessaie dans un instant.", az: "Model cavab vermədi. Bir az sonra yenidən sına.",
  },
  aiExplainEmpty: {
    tr: "Açıklanacak bir şey yok: önce bir hata ya da başarısız test olsun.", en: "Nothing to explain: there must be an error or a failing test first.", de: "Nichts zu erklären: Es muss zuerst ein Fehler oder ein fehlgeschlagener Test vorliegen.", ru: "Нечего объяснять: сначала нужна ошибка или упавший тест.", ar: "لا شيء لشرحه: يجب أن يوجد خطأ أو اختبار فاشل أولاً.", es: "Nada que explicar: primero debe haber un error o una prueba fallida.", fr: "Rien à expliquer : il faut d'abord une erreur ou un test en échec.", az: "İzah ediləcək bir şey yoxdur: əvvəlcə xəta və ya uğursuz test olmalıdır.",
  },
  pnlPorts: {
    tr: "Bağlantı noktaları", en: "Ports", de: "Ports", ru: "Порты", ar: "المنافذ", es: "Puertos", fr: "Ports", az: "Portlar",
  },
  portsFilter: {
    tr: "Port, süreç veya adres ara", en: "Filter by port, process or address", de: "Nach Port, Prozess oder Adresse filtern", ru: "Фильтр по порту, процессу или адресу", ar: "تصفية حسب المنفذ أو العملية أو العنوان", es: "Filtrar por puerto, proceso o dirección", fr: "Filtrer par port, processus ou adresse", az: "Port, proses və ya ünvana görə süz",
  },
  portsRefresh: {
    tr: "Yenile", en: "Refresh", de: "Aktualisieren", ru: "Обновить", ar: "تحديث", es: "Actualizar", fr: "Actualiser", az: "Yenilə",
  },
  portsOpen: {
    tr: "Tarayıcıda aç", en: "Open in browser", de: "Im Browser öffnen", ru: "Открыть в браузере", ar: "فتح في المتصفح", es: "Abrir en el navegador", fr: "Ouvrir dans le navigateur", az: "Brauzerdə aç",
  },
  portsCopy: {
    tr: "Adresi kopyala", en: "Copy address", de: "Adresse kopieren", ru: "Копировать адрес", ar: "نسخ العنوان", es: "Copiar dirección", fr: "Copier l'adresse", az: "Ünvanı kopyala",
  },
  portsCopied: {
    tr: "Kopyalandı", en: "Copied", de: "Kopiert", ru: "Скопировано", ar: "تم النسخ", es: "Copiado", fr: "Copié", az: "Kopyalandı",
  },
  portsKill: {
    tr: "Süreci sonlandır", en: "Stop process", de: "Prozess beenden", ru: "Завершить процесс", ar: "إنهاء العملية", es: "Detener proceso", fr: "Arrêter le processus", az: "Prosesi dayandır",
  },
  portsKillAsk: {
    tr: "Sonlandırılsın mı?", en: "Stop it?", de: "Beenden?", ru: "Завершить?", ar: "إنهاء؟", es: "¿Detener?", fr: "Arrêter ?", az: "Dayandırılsın?",
  },
  portsKillCancel: {
    tr: "Vazgeç", en: "Cancel", de: "Abbrechen", ru: "Отмена", ar: "إلغاء", es: "Cancelar", fr: "Annuler", az: "Vaz keç",
  },
  portsKillFailed: {
    tr: "Süreç sonlandırılamadı (yetki gerekebilir ya da süreç zaten kapandı).", en: "Could not stop the process (it may need permission or already exited).", de: "Prozess konnte nicht beendet werden (evtl. fehlende Berechtigung oder bereits beendet).", ru: "Не удалось завершить процесс (нужны права или он уже завершён).", ar: "تعذّر إنهاء العملية (قد تحتاج إلى صلاحية أو انتهت بالفعل).", es: "No se pudo detener el proceso (puede requerir permisos o ya terminó).", fr: "Impossible d'arrêter le processus (droits requis ou déjà terminé).", az: "Proses dayandırıla bilmədi (icazə lazım ola bilər və ya artıq bağlanıb).",
  },
  portsSelf: {
    tr: "Bu uygulama", en: "This app", de: "Diese App", ru: "Это приложение", ar: "هذا التطبيق", es: "Esta aplicación", fr: "Cette application", az: "Bu tətbiq",
  },
  portsLocal: {
    tr: "Yalnız bu bilgisayar", en: "This computer only", de: "Nur dieser Computer", ru: "Только этот компьютер", ar: "هذا الحاسوب فقط", es: "Solo este equipo", fr: "Cet ordinateur uniquement", az: "Yalnız bu kompüter",
  },
  portsExposed: {
    tr: "Ağa açık", en: "Exposed to the network", de: "Im Netzwerk erreichbar", ru: "Доступен из сети", ar: "مفتوح على الشبكة", es: "Expuesto a la red", fr: "Exposé au réseau", az: "Şəbəkəyə açıq",
  },
  portsEmpty: {
    tr: "Dinleyen port yok.", en: "No listening ports.", de: "Keine lauschenden Ports.", ru: "Нет прослушиваемых портов.", ar: "لا توجد منافذ قيد الاستماع.", es: "No hay puertos en escucha.", fr: "Aucun port en écoute.", az: "Dinləyən port yoxdur.",
  },
  portsNoMatch: {
    tr: "Eşleşen port yok.", en: "No matching ports.", de: "Keine passenden Ports.", ru: "Нет подходящих портов.", ar: "لا توجد منافذ مطابقة.", es: "No hay puertos coincidentes.", fr: "Aucun port correspondant.", az: "Uyğun port yoxdur.",
  },
  portsUnavailable: {
    tr: "Bağlantı noktaları yalnız masaüstü uygulamasında görünür.", en: "Ports are only available in the desktop app.", de: "Ports sind nur in der Desktop-App verfügbar.", ru: "Порты доступны только в настольном приложении.", ar: "المنافذ متاحة في تطبيق سطح المكتب فقط.", es: "Los puertos solo están disponibles en la aplicación de escritorio.", fr: "Les ports ne sont disponibles que dans l'application de bureau.", az: "Portlar yalnız masaüstü tətbiqində mövcuddur.",
  },
  portsColPort: {
    tr: "Port", en: "Port", de: "Port", ru: "Порт", ar: "المنفذ", es: "Puerto", fr: "Port", az: "Port",
  },
  portsColProcess: {
    tr: "Süreç", en: "Process", de: "Prozess", ru: "Процесс", ar: "العملية", es: "Proceso", fr: "Processus", az: "Proses",
  },
  portsColAddr: {
    tr: "Adres", en: "Address", de: "Adresse", ru: "Адрес", ar: "العنوان", es: "Dirección", fr: "Adresse", az: "Ünvan",
  },
  tt_urlEncode: {
    tr: "Seçimi URL olarak kodla", en: "Encode selection as URL", de: "Auswahl URL-kodieren", ru: "Кодировать выделение (URL)", ar: "ترميز التحديد كعنوان URL", es: "Codificar selección como URL", fr: "Encoder la sélection (URL)", az: "Seçimi URL kimi kodla",
  },
  tt_urlDecode: {
    tr: "Seçimin URL kodunu çöz", en: "Decode URL-encoded selection", de: "URL-Kodierung der Auswahl auflösen", ru: "Декодировать выделение (URL)", ar: "فك ترميز URL للتحديد", es: "Decodificar selección URL", fr: "Décoder la sélection (URL)", az: "Seçimin URL kodunu aç",
  },
  tt_jsonEscape: {
    tr: "Seçimi JSON dizesi için kaçışla", en: "Escape selection for JSON string", de: "Auswahl für JSON-String maskieren", ru: "Экранировать выделение для JSON", ar: "تهريب التحديد لسلسلة JSON", es: "Escapar selección para cadena JSON", fr: "Échapper la sélection pour JSON", az: "Seçimi JSON sətri üçün qaçır",
  },
  tt_jsonUnescape: {
    tr: "Seçimin JSON kaçışını kaldır", en: "Unescape JSON selection", de: "JSON-Maskierung der Auswahl aufheben", ru: "Снять экранирование JSON", ar: "إلغاء تهريب JSON للتحديد", es: "Quitar escape JSON de la selección", fr: "Retirer l'échappement JSON", az: "Seçimin JSON qaçışını ləğv et",
  },
  tt_base64Encode: {
    tr: "Seçimi Base64 olarak kodla", en: "Encode selection as Base64", de: "Auswahl Base64-kodieren", ru: "Кодировать выделение (Base64)", ar: "ترميز التحديد إلى Base64", es: "Codificar selección en Base64", fr: "Encoder la sélection en Base64", az: "Seçimi Base64 kimi kodla",
  },
  tt_base64Decode: {
    tr: "Seçimin Base64 kodunu çöz", en: "Decode Base64 selection", de: "Base64-Auswahl dekodieren", ru: "Декодировать выделение (Base64)", ar: "فك ترميز Base64 للتحديد", es: "Decodificar selección Base64", fr: "Décoder la sélection Base64", az: "Seçimin Base64 kodunu aç",
  },
  snFromSelection: {
    tr: "Seçimi snippet'e dönüştür", en: "Turn selection into snippet", de: "Auswahl in Snippet umwandeln", ru: "Преобразовать выделение в сниппет", ar: "تحويل التحديد إلى مقتطف", es: "Convertir selección en snippet", fr: "Transformer la sélection en snippet", az: "Seçimi snippet-ə çevir",
  },
  pnlTestFixRerun: {
    tr: "Düzelttikten sonra aynı testi bu komutla yeniden çalıştır:", en: "After fixing, run the same tests again with this command:", de: "Führe nach der Korrektur dieselben Tests erneut mit diesem Befehl aus:", ru: "После исправления снова запустите те же тесты этой командой:", ar: "بعد الإصلاح أعد تشغيل الاختبارات نفسها بهذا الأمر:", es: "Tras corregir, vuelve a ejecutar las mismas pruebas con este comando:", fr: "Après correction, relance les mêmes tests avec cette commande :", az: "Düzəltdikdən sonra eyni testləri bu əmrlə yenidən işə sal:",
  },
  pnlTestFixFiles: {
    tr: "İlgili test dosyaları (önce bunları oku):", en: "Related test files (read these first):", de: "Zugehörige Testdateien (zuerst lesen):", ru: "Связанные тестовые файлы (сначала прочитайте):", ar: "ملفات الاختبار ذات الصلة (اقرأها أولًا):", es: "Archivos de prueba relacionados (léelos primero):", fr: "Fichiers de test liés (lis-les d’abord) :", az: "Əlaqəli test faylları (əvvəlcə bunları oxu):",
  },
  pnlTestFixAttempt: {
    tr: "Deneme:", en: "Attempt:", de: "Versuch:", ru: "Попытка:", ar: "المحاولة:", es: "Intento:", fr: "Essai :", az: "Cəhd:",
  },
  pnlTestFixLimit: {
    tr: "Aynı testler {n} denemede düzelmedi. Elle bak ya da farklı bir yaklaşım dene; yine de denemek için düğmeye tekrar bas.", en: "The same tests are still failing after {n} attempts. Take a look yourself or try another approach; press the button again to retry anyway.", de: "Dieselben Tests schlagen nach {n} Versuchen weiter fehl. Schau selbst nach oder versuche einen anderen Ansatz; zum erneuten Versuch den Button nochmals drücken.", ru: "Те же тесты не проходят после {n} попыток. Посмотрите сами или попробуйте другой подход; нажмите кнопку ещё раз, чтобы всё равно повторить.", ar: "ما زالت الاختبارات نفسها فاشلة بعد {n} محاولات. راجعها بنفسك أو جرّب نهجًا آخر؛ اضغط الزر مرة أخرى للمحاولة رغم ذلك.", es: "Las mismas pruebas siguen fallando tras {n} intentos. Míralo tú o prueba otro enfoque; pulsa el botón de nuevo para reintentar igualmente.", fr: "Les mêmes tests échouent encore après {n} essais. Regarde toi-même ou essaie une autre approche ; appuie de nouveau sur le bouton pour réessayer quand même.", az: "Eyni testlər {n} cəhddən sonra da keçmir. Özün bax və ya başqa yanaşma sına; yenə də cəhd üçün düyməni təkrar bas.",
  },
  cvLoad: {
    tr: "Kapsam boşluklarını bul", en: "Find coverage gaps", de: "Abdeckungslücken finden", ru: "Найти пробелы покрытия", ar: "البحث عن فجوات التغطية", es: "Buscar huecos de cobertura", fr: "Trouver les lacunes de couverture", az: "Əhatə boşluqlarını tap",
  },
  cvNone: {
    tr: "Kapsam raporu bulunamadı (coverage/lcov.info). Önce testleri kapsamla çalıştır, örn. `npm test -- --coverage`.", en: "No coverage report found (coverage/lcov.info). Run the tests with coverage first, e.g. `npm test -- --coverage`.", de: "Kein Abdeckungsbericht gefunden (coverage/lcov.info). Tests zuerst mit Abdeckung ausführen, z. B. `npm test -- --coverage`.", ru: "Отчёт о покрытии не найден (coverage/lcov.info). Сначала запустите тесты с покрытием, например `npm test -- --coverage`.", ar: "لم يُعثر على تقرير التغطية (coverage/lcov.info). شغّل الاختبارات مع التغطية أولاً، مثل `npm test -- --coverage`.", es: "No se encontró informe de cobertura (coverage/lcov.info). Ejecuta antes las pruebas con cobertura, p. ej. `npm test -- --coverage`.", fr: "Aucun rapport de couverture (coverage/lcov.info). Lancez d’abord les tests avec couverture, p. ex. `npm test -- --coverage`.", az: "Əhatə hesabatı tapılmadı (coverage/lcov.info). Əvvəlcə testləri əhatə ilə işə sal, məs. `npm test -- --coverage`.",
  },
  cvClean: {
    tr: "Kapsanmayan kod görünmüyor.", en: "No uncovered code found.", de: "Kein nicht abgedeckter Code gefunden.", ru: "Непокрытого кода не найдено.", ar: "لا توجد شيفرة غير مغطاة.", es: "No hay código sin cubrir.", fr: "Aucun code non couvert.", az: "Əhatə olunmayan kod görünmür.",
  },
  cvSuggest: {
    tr: "Test öner", en: "Suggest tests", de: "Tests vorschlagen", ru: "Предложить тесты", ar: "اقتراح اختبارات", es: "Sugerir pruebas", fr: "Suggérer des tests", az: "Test təklif et",
  },
  cvLines: {
    tr: "Kapsanmayan satırlar", en: "Uncovered lines", de: "Nicht abgedeckte Zeilen", ru: "Непокрытые строки", ar: "الأسطر غير المغطاة", es: "Líneas sin cubrir", fr: "Lignes non couvertes", az: "Əhatə olunmayan sətirlər",
  },
  cvBranches: {
    tr: "alınmayan dal", en: "branches not taken", de: "nicht genommene Zweige", ru: "непройденные ветви", ar: "فروع لم تُنفَّذ", es: "ramas no tomadas", fr: "branches non prises", az: "keçilməyən budaqlar",
  },
  tlSrcAll: {
    tr: "Tümü", en: "All", de: "Alle", ru: "Все", ar: "الكل", es: "Todos", fr: "Tous", az: "Hamısı",
  },
  tlSrcUser: {
    tr: "Kullanıcı", en: "You", de: "Du", ru: "Вы", ar: "أنت", es: "Tú", fr: "Vous", az: "Siz",
  },
  tlSrcAgent: {
    tr: "Ajan", en: "Agent", de: "Agent", ru: "Агент", ar: "الوكيل", es: "Agente", fr: "Agent", az: "Agent",
  },
  tlSrcDelete: {
    tr: "Silme", en: "Deletion", de: "Löschen", ru: "Удаление", ar: "حذف", es: "Eliminación", fr: "Suppression", az: "Silmə",
  },
  tlSrcNote: {
    tr: "Etiket, bu sürümün yerine geçen değişikliği kimin yaptığını gösterir. Eski sürümler 'Kullanıcı' görünür.", en: "The label shows who made the change that replaced this version. Older versions show as 'You'.", de: "Das Label zeigt, wer die Änderung gemacht hat, die diese Version ersetzt hat. Ältere Versionen erscheinen als 'Du'.", ru: "Метка показывает, кто внёс изменение, заменившее эту версию. Старые версии помечены как «Вы».", ar: "تُظهر التسمية من أجرى التغيير الذي حلّ محل هذه النسخة. تظهر النسخ القديمة باسم «أنت».", es: "La etiqueta muestra quién hizo el cambio que sustituyó esta versión. Las versiones antiguas aparecen como 'Tú'.", fr: "L’étiquette indique qui a fait la modification qui a remplacé cette version. Les anciennes versions apparaissent comme « Vous ».", az: "Etiket bu versiyanı əvəz edən dəyişikliyi kimin etdiyini göstərir. Köhnə versiyalar 'Siz' kimi görünür.",
  },
  crRun: {
    tr: "Değişiklikleri yapay zekâ ile incele", en: "Review changes with AI", de: "Änderungen mit KI prüfen", ru: "Проверить изменения с ИИ", ar: "مراجعة التغييرات بالذكاء الاصطناعي", es: "Revisar cambios con IA", fr: "Relire les changements avec l’IA", az: "Dəyişiklikləri süni intellektlə yoxla",
  },
  crBusy: {
    tr: "İnceleniyor…", en: "Reviewing…", de: "Wird geprüft…", ru: "Проверка…", ar: "جارٍ المراجعة…", es: "Revisando…", fr: "Relecture…", az: "Yoxlanılır…",
  },
  crNoDiff: {
    tr: "İncelenecek değişiklik yok.", en: "No changes to review.", de: "Keine Änderungen zu prüfen.", ru: "Нет изменений для проверки.", ar: "لا توجد تغييرات للمراجعة.", es: "No hay cambios que revisar.", fr: "Aucun changement à relire.", az: "Yoxlanacaq dəyişiklik yoxdur.",
  },
  crClean: {
    tr: "Belirgin bir sorun görmedim. (Yerel model yanılabilir.)", en: "I saw no clear problem. (A local model can be wrong.)", de: "Kein klares Problem gefunden. (Ein lokales Modell kann irren.)", ru: "Явных проблем не вижу. (Локальная модель может ошибаться.)", ar: "لم أجد مشكلة واضحة. (قد يخطئ النموذج المحلي.)", es: "No vi ningún problema claro. (Un modelo local puede equivocarse.)", fr: "Aucun problème net repéré. (Un modèle local peut se tromper.)", az: "Aydın problem görmədim. (Yerli model yanıla bilər.)",
  },
  crNoModel: {
    tr: "Kurulu yerel model yok. Ollama'ya bir model yükle.", en: "No local model installed. Install a model in Ollama.", de: "Kein lokales Modell installiert. Installiere ein Modell in Ollama.", ru: "Нет локальной модели. Установите модель в Ollama.", ar: "لا يوجد نموذج محلي مثبّت. ثبّت نموذجًا في Ollama.", es: "No hay modelo local instalado. Instala un modelo en Ollama.", fr: "Aucun modèle local installé. Installez un modèle dans Ollama.", az: "Quraşdırılmış yerli model yoxdur. Ollama-ya model yüklə.",
  },
  crFailed: {
    tr: "İnceleme yapılamadı.", en: "Review failed.", de: "Prüfung fehlgeschlagen.", ru: "Не удалось выполнить проверку.", ar: "تعذّرت المراجعة.", es: "No se pudo revisar.", fr: "La relecture a échoué.", az: "Yoxlama alınmadı.",
  },
  crDropped: {
    tr: "{n} yorum, farkla eşleşmediği için atıldı.", en: "{n} comment(s) dropped because they did not match the diff.", de: "{n} Kommentar(e) verworfen, da sie nicht zum Diff passen.", ru: "Отброшено комментариев: {n} (не совпали с диффом).", ar: "تم تجاهل {n} تعليق لعدم تطابقه مع الفروقات.", es: "Se descartaron {n} comentario(s) por no coincidir con el diff.", fr: "{n} commentaire(s) ignoré(s) car ne correspondant pas au diff.", az: "{n} şərh fərqə uyğun gəlmədiyi üçün atıldı.",
  },
  crCut: {
    tr: "Fark uzun; yalnız ilk bölümü incelendi.", en: "The diff is long; only the first part was reviewed.", de: "Der Diff ist lang; nur der erste Teil wurde geprüft.", ru: "Дифф большой; проверена только первая часть.", ar: "الفروقات طويلة؛ روجع الجزء الأول فقط.", es: "El diff es largo; solo se revisó la primera parte.", fr: "Le diff est long ; seule la première partie a été relue.", az: "Fərq uzundur; yalnız ilk hissə yoxlanıldı.",
  },
  crFix: {
    tr: "Düzeltmeye çevir", en: "Turn into a fix", de: "In Korrektur umwandeln", ru: "Превратить в исправление", ar: "تحويل إلى إصلاح", es: "Convertir en corrección", fr: "Transformer en correction", az: "Düzəlişə çevir",
  },
  crGo: {
    tr: "Satıra git", en: "Go to line", de: "Zur Zeile", ru: "К строке", ar: "اذهب إلى السطر", es: "Ir a la línea", fr: "Aller à la ligne", az: "Sətrə get",
  },
  crTagBug: {
    tr: "Hata", en: "Bug", de: "Fehler", ru: "Ошибка", ar: "خطأ", es: "Error", fr: "Bogue", az: "Xəta",
  },
  crTagStyle: {
    tr: "Stil", en: "Style", de: "Stil", ru: "Стиль", ar: "أسلوب", es: "Estilo", fr: "Style", az: "Üslub",
  },
  crTagSecurity: {
    tr: "Güvenlik", en: "Security", de: "Sicherheit", ru: "Безопасность", ar: "الأمان", es: "Seguridad", fr: "Sécurité", az: "Təhlükəsizlik",
  },
  crNote: {
    tr: "Fark yalnız yerel modele gider (sırlar maskelenir), saklanmaz. 'Düzeltmeye çevir' ajanı başlatır; düzenleme onayına tabidir.", en: "The diff goes only to the local model (secrets masked) and is not stored. 'Turn into a fix' starts the agent; edits still need your approval.", de: "Der Diff geht nur an das lokale Modell (Geheimnisse maskiert) und wird nicht gespeichert. 'In Korrektur umwandeln' startet den Agenten; Änderungen brauchen weiterhin deine Freigabe.", ru: "Дифф уходит только в локальную модель (секреты скрыты) и не сохраняется. «Превратить в исправление» запускает агента; правки по-прежнему требуют подтверждения.", ar: "تُرسل الفروقات إلى النموذج المحلي فقط (الأسرار مخفية) ولا تُخزَّن. «تحويل إلى إصلاح» يبدأ الوكيل؛ وتبقى التعديلات بحاجة إلى موافقتك.", es: "El diff solo va al modelo local (secretos enmascarados) y no se guarda. 'Convertir en corrección' inicia el agente; las ediciones siguen requiriendo tu aprobación.", fr: "Le diff va uniquement au modèle local (secrets masqués) et n’est pas conservé. « Transformer en correction » lance l’agent ; les modifications nécessitent toujours votre accord.", az: "Fərq yalnız yerli modelə gedir (sirlər maskalanır), saxlanmır. 'Düzəlişə çevir' agenti işə salır; redaktələr yenə də təsdiqinizi tələb edir.",
  },
  csRun: {
    tr: "Commit bölme önerisi", en: "Suggest commit split", de: "Commit-Aufteilung vorschlagen", ru: "Предложить разбиение на коммиты", ar: "اقتراح تقسيم الإيداع", es: "Sugerir división de commits", fr: "Suggérer un découpage en commits", az: "Commit bölgüsü təklif et",
  },
  csBusy: {
    tr: "Gruplanıyor…", en: "Grouping…", de: "Gruppiere…", ru: "Группировка…", ar: "جارٍ التجميع…", es: "Agrupando…", fr: "Regroupement…", az: "Qruplaşdırılır…",
  },
  csFew: {
    tr: "Bölmek için en az 3 değişen dosya gerekir.", en: "At least 3 changed files are needed to split.", de: "Zum Aufteilen sind mindestens 3 geänderte Dateien nötig.", ru: "Для разбиения нужно минимум 3 изменённых файла.", ar: "يلزم 3 ملفات معدّلة على الأقل للتقسيم.", es: "Se necesitan al menos 3 archivos modificados para dividir.", fr: "Il faut au moins 3 fichiers modifiés pour découper.", az: "Bölmək üçün ən azı 3 dəyişmiş fayl lazımdır.",
  },
  csFailed: {
    tr: "Öneri alınamadı (model kurulu mu?).", en: "Could not get a suggestion (is a model installed?).", de: "Kein Vorschlag erhalten (ist ein Modell installiert?).", ru: "Не удалось получить предложение (установлена ли модель?).", ar: "تعذّر الحصول على اقتراح (هل النموذج مثبّت؟).", es: "No se pudo obtener una sugerencia (¿hay un modelo instalado?).", fr: "Impossible d’obtenir une suggestion (un modèle est-il installé ?).", az: "Təklif alınmadı (model quraşdırılıb?).",
  },
  csStage: {
    tr: "Bu grubu sahnele", en: "Stage this group", de: "Diese Gruppe stagen", ru: "Добавить группу в индекс", ar: "تجهيز هذه المجموعة", es: "Preparar este grupo", fr: "Indexer ce groupe", az: "Bu qrupu hazırla",
  },
  csConfirm: {
    tr: "Sahnedeki diğer {n} dosya sahneden çıkarılacak (dosyalar değişmez, yalnız sahneleme). Devam edilsin mi?", en: "The other {n} staged file(s) will be unstaged (files are not changed, only staging). Continue?", de: "Die anderen {n} gestageten Dateien werden aus dem Index genommen (Dateien bleiben unverändert). Fortfahren?", ru: "Остальные {n} файл(ов) в индексе будут убраны из индекса (файлы не меняются). Продолжить?", ar: "سيتم إلغاء تجهيز {n} ملف(ات) أخرى (لا تتغير الملفات، فقط التجهيز). المتابعة؟", es: "Los otros {n} archivo(s) preparados se quitarán del área de preparación (los archivos no cambian). ¿Continuar?", fr: "Les {n} autres fichier(s) indexé(s) seront retirés de l’index (les fichiers ne changent pas). Continuer ?", az: "Hazırlanmış digər {n} fayl hazırlıqdan çıxarılacaq (fayllar dəyişmir). Davam edilsin?",
  },
  csStaged: {
    tr: "Grup sahnelendi; commit mesajı taslağa yazıldı.", en: "Group staged; the commit message draft was filled in.", de: "Gruppe gestaget; Commit-Nachricht als Entwurf eingetragen.", ru: "Группа добавлена в индекс; черновик сообщения заполнен.", ar: "تم تجهيز المجموعة وكتابة مسودة رسالة الإيداع.", es: "Grupo preparado; se rellenó el borrador del mensaje.", fr: "Groupe indexé ; le brouillon du message a été rempli.", az: "Qrup hazırlandı; commit mesajı qaralaması dolduruldu.",
  },
  csDropped: {
    tr: "{n} uydurma/yinelenen yol atıldı.", en: "{n} invented or duplicate path(s) dropped.", de: "{n} erfundene oder doppelte Pfade verworfen.", ru: "Отброшено {n} вымышленных или повторяющихся путей.", ar: "تم تجاهل {n} مسار مختلق أو مكرر.", es: "Se descartaron {n} ruta(s) inventadas o duplicadas.", fr: "{n} chemin(s) inventé(s) ou en double ignoré(s).", az: "{n} uydurma və ya təkrar yol atıldı.",
  },
  csSkipped: {
    tr: "{n} dosya (gizli ya da sınır dışı) listeye alınmadı.", en: "{n} file(s) (secret or over the limit) were left out.", de: "{n} Datei(en) (geheim oder über dem Limit) wurden ausgelassen.", ru: "Пропущено файлов: {n} (секретные или сверх лимита).", ar: "تم استبعاد {n} ملف (سري أو فوق الحد).", es: "Se omitieron {n} archivo(s) (secretos o sobre el límite).", fr: "{n} fichier(s) (secrets ou au-delà de la limite) exclu(s).", az: "{n} fayl (gizli və ya limitdən artıq) siyahıya alınmadı.",
  },
  csRest: {
    tr: "Diğer değişiklikler", en: "Other changes", de: "Weitere Änderungen", ru: "Прочие изменения", ar: "تغييرات أخرى", es: "Otros cambios", fr: "Autres changements", az: "Digər dəyişikliklər",
  },
  csNote: {
    tr: "Yalnız dosya yolları yerel modele gider (içerik gitmez), saklanmaz. Öneri kesin değildir; sahneleme senin onayınla yapılır.", en: "Only file paths go to the local model (no contents) and nothing is stored. The suggestion is not final; staging happens only with your approval.", de: "Nur Dateipfade gehen an das lokale Modell (keine Inhalte), nichts wird gespeichert. Der Vorschlag ist nicht verbindlich; Staging erfolgt nur mit deiner Zustimmung.", ru: "В локальную модель уходят только пути файлов (без содержимого), ничего не сохраняется. Предложение не окончательное; индексирование — только с вашего подтверждения.", ar: "تُرسل مسارات الملفات فقط إلى النموذج المحلي (دون المحتوى) ولا يُخزَّن شيء. الاقتراح غير نهائي؛ ولا يتم التجهيز إلا بموافقتك.", es: "Solo las rutas de archivo van al modelo local (sin contenido) y no se guarda nada. La sugerencia no es definitiva; la preparación solo ocurre con tu aprobación.", fr: "Seuls les chemins de fichiers vont au modèle local (pas le contenu) et rien n’est conservé. La suggestion n’est pas définitive ; l’indexation n’a lieu qu’avec votre accord.", az: "Yerli modelə yalnız fayl yolları gedir (məzmun yox), heç nə saxlanmır. Təklif qəti deyil; hazırlıq yalnız sənin təsdiqinlə edilir.",
  },
  crAgentRun: {
    tr: "Ajanın değişikliklerini incele ({n} dosya)", en: "Review the agent's changes ({n} files)", de: "Änderungen des Agenten prüfen ({n} Dateien)", ru: "Проверить изменения агента ({n} файлов)", ar: "مراجعة تغييرات الوكيل ({n} ملف)", es: "Revisar los cambios del agente ({n} archivos)", fr: "Examiner les modifications de l’agent ({n} fichiers)", az: "Agentin dəyişikliklərini yoxla ({n} fayl)",
  },
  crAgentNone: {
    tr: "Ajanın değiştirdiği dosyalar şu an değişiklik listesinde yok.", en: "The files the agent changed are not in the current change list.", de: "Die vom Agenten geänderten Dateien sind nicht in der aktuellen Änderungsliste.", ru: "Файлы, изменённые агентом, сейчас не в списке изменений.", ar: "الملفات التي غيّرها الوكيل ليست في قائمة التغييرات الحالية.", es: "Los archivos que cambió el agente no están en la lista de cambios actual.", fr: "Les fichiers modifiés par l’agent ne figurent pas dans la liste des changements.", az: "Agentin dəyişdirdiyi fayllar hazırda dəyişiklik siyahısında yoxdur.",
  },
} satisfies Record<string, Dict>;

export type DevTextKey = keyof typeof DEV_TEXT;

registerTexts(DEV_TEXT);
