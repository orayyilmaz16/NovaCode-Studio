// Renk teması, ek vurgu renkleri ve yazı tipi açıklamaları (8 dil). Ayarlar sayfasıyla birlikte gecikmeli yüklenir.
import { registerTexts, type UiLang } from './uiText';
import './uiTextThemeMore'; // devamı: betiklerce anılmayan anahtarlar (dosya boyutu bütçesi)
import type { ThemeMoreKey as MoreKey } from './uiTextThemeMore';
import './uiTextThemeOpts'; // devamı: seçenek etiketleri (dosya boyutu bütçesi)
import type { ThemeOptsKey as OptsKey } from './uiTextThemeOpts';

type Dict = Record<UiLang, string>;

export const THEME_TEXT = {
  set_colorTheme: {
    tr: "Renk teması", en: "Color theme", de: "Farbthema", ru: "Цветовая тема", ar: "سمة الألوان", es: "Tema de color", fr: "Thème de couleur", az: "Rəng teması",
  },
  setDesc_colorTheme: {
    tr: "Arayüzün ve editörün renk takımını seçer. \"Nova\" seçiliyken koyu/açık modu Tema modu belirler; bir tema seçersen mod temanın kendisinden gelir. Vurgu rengi her temanın üstüne uygulanır.", en: "Picks the color set of the interface and the editor. With \"Nova\" the Color mode decides dark/light; if you pick a theme, the mode comes from the theme itself. The accent color is applied on top of every theme.", de: "Wählt den Farbsatz von Oberfläche und Editor. Bei \"Nova\" bestimmt der Farbmodus Dunkel/Hell; bei einem Thema kommt der Modus vom Thema selbst. Die Akzentfarbe wird auf jedes Thema angewendet.", ru: "Выбирает цветовой набор интерфейса и редактора. При «Nova» тёмный/светлый режим задаёт «Режим темы»; если выбрать тему, режим определяется самой темой. Акцентный цвет применяется поверх любой темы.", ar: "يختار مجموعة ألوان الواجهة والمحرر. مع \"Nova\" يحدد وضع السمة الداكن/الفاتح؛ وإن اخترت سمة فالوضع يأتي منها. يُطبَّق لون التمييز فوق كل سمة.", es: "Elige el conjunto de colores de la interfaz y el editor. Con \"Nova\" el Modo de color decide oscuro/claro; si eliges un tema, el modo viene del propio tema. El color de acento se aplica sobre cualquier tema.", fr: "Choisit le jeu de couleurs de l’interface et de l’éditeur. Avec \"Nova\", le Mode de couleur décide sombre/clair ; si tu choisis un thème, le mode vient du thème. La couleur d’accent s’applique sur tous les thèmes.", az: "İnterfeys və redaktorun rəng dəstini seçir. \"Nova\" seçiləndə tünd/açıq rejimi Tema rejimi müəyyən edir; tema seçsən rejim temadan gəlir. Vurğu rəngi hər temanın üstünə tətbiq olunur.",
  },
  pal_auto: {
    tr: "Nova (modu izler)", en: "Nova (follows mode)", de: "Nova (folgt dem Modus)", ru: "Nova (по режиму)", ar: "Nova (حسب الوضع)", es: "Nova (según el modo)", fr: "Nova (suit le mode)", az: "Nova (rejimi izləyir)",
  },
  pal_custom: {
    tr: "Özel tema", en: "Custom theme", de: "Eigenes Thema", ru: "Своя тема", ar: "سمة مخصصة", es: "Tema personalizado", fr: "Thème personnalisé", az: "Fərdi tema",
  },
  pal_midnight: {
    tr: "Gece Yarısı (koyu)", en: "Midnight (dark)", de: "Mitternacht (dunkel)", ru: "Полночь (тёмная)", ar: "منتصف الليل (داكن)", es: "Medianoche (oscuro)", fr: "Minuit (sombre)", az: "Gecəyarısı (tünd)",
  },
  pal_forest: {
    tr: "Orman (koyu)", en: "Forest (dark)", de: "Wald (dunkel)", ru: "Лес (тёмная)", ar: "الغابة (داكن)", es: "Bosque (oscuro)", fr: "Forêt (sombre)", az: "Meşə (tünd)",
  },
  pal_orchid: {
    tr: "Orkide (koyu)", en: "Orchid (dark)", de: "Orchidee (dunkel)", ru: "Орхидея (тёмная)", ar: "الأوركيد (داكن)", es: "Orquídea (oscuro)", fr: "Orchidée (sombre)", az: "Orxideya (tünd)",
  },
  pal_ember: {
    tr: "Kor (koyu)", en: "Ember (dark)", de: "Glut (dunkel)", ru: "Угли (тёмная)", ar: "الجمر (داكن)", es: "Brasa (oscuro)", fr: "Braise (sombre)", az: "Közərti (tünd)",
  },
  pal_atlas: {
    tr: "Arduvaz (koyu)", en: "Slate (dark)", de: "Schiefer (dunkel)", ru: "Сланец (тёмная)", ar: "الأردواز (داكن)", es: "Pizarra (oscuro)", fr: "Ardoise (sombre)", az: "Şifer (tünd)",
  },
  pal_ink: {
    tr: "Mürekkep (saf siyah)", en: "Ink (pure black)", de: "Tinte (reines Schwarz)", ru: "Чернила (чёрная)", ar: "الحبر (أسود نقي)", es: "Tinta (negro puro)", fr: "Encre (noir pur)", az: "Mürəkkəb (saf qara)",
  },
  pal_paper: {
    tr: "Kâğıt (açık)", en: "Paper (light)", de: "Papier (hell)", ru: "Бумага (светлая)", ar: "الورق (فاتح)", es: "Papel (claro)", fr: "Papier (clair)", az: "Kağız (açıq)",
  },
  pal_mist: {
    tr: "Sis (açık)", en: "Mist (light)", de: "Nebel (hell)", ru: "Туман (светлая)", ar: "الضباب (فاتح)", es: "Niebla (claro)", fr: "Brume (clair)", az: "Duman (açıq)",
  },
  pal_mint: {
    tr: "Nane (açık)", en: "Mint (light)", de: "Minze (hell)", ru: "Мята (светлая)", ar: "النعناع (فاتح)", es: "Menta (claro)", fr: "Menthe (clair)", az: "Nanə (açıq)",
  },
  pal_rose: {
    tr: "Gül (açık)", en: "Rose (light)", de: "Rose (hell)", ru: "Роза (светлая)", ar: "الوردي (فاتح)", es: "Rosa (claro)", fr: "Rose (clair)", az: "Gül (açıq)",
  },
  accViolet: {
    tr: "Mor", en: "Violet", de: "Violett", ru: "Фиолетовый", ar: "بنفسجي", es: "Violeta", fr: "Violet", az: "Bənövşəyi",
  },
  accCyan: {
    tr: "Camgöbeği", en: "Cyan", de: "Cyan", ru: "Голубой", ar: "سماوي", es: "Cian", fr: "Cyan", az: "Firuzəyi",
  },
  accRed: {
    tr: "Kırmızı", en: "Red", de: "Rot", ru: "Красный", ar: "أحمر", es: "Rojo", fr: "Rouge", az: "Qırmızı",
  },
  accAmber: {
    tr: "Kehribar", en: "Amber", de: "Bernstein", ru: "Янтарный", ar: "كهرماني", es: "Ámbar", fr: "Ambre", az: "Kəhrəba",
  },
  accLime: {
    tr: "Limon yeşili", en: "Lime", de: "Limette", ru: "Лайм", ar: "ليموني", es: "Lima", fr: "Citron vert", az: "Layma",
  },
  setDesc_uiFont: {
    tr: "Cihazında kurulu yazı tipleri kullanılır; kurulu değilse sıradaki yedek (sistem yazı tipi) görünür.", en: "Fonts installed on your device are used; if one is not installed, the next fallback (system font) is shown.", de: "Es werden auf dem Gerät installierte Schriften verwendet; fehlt eine, erscheint die nächste Ersatzschrift (Systemschrift).", ru: "Используются шрифты, установленные на устройстве; если шрифта нет, показывается следующий запасной (системный).", ar: "تُستخدم الخطوط المثبّتة على جهازك؛ وإن لم يكن الخط مثبّتاً يظهر البديل التالي (خط النظام).", es: "Se usan las fuentes instaladas en tu equipo; si falta una, se muestra la siguiente alternativa (fuente del sistema).", fr: "Les polices installées sur ton appareil sont utilisées ; si l’une manque, la suivante (police système) s’affiche.", az: "Cihazında quraşdırılmış şriftlər istifadə olunur; yoxdursa növbəti ehtiyat (sistem şrifti) görünür.",
  },
  setDesc_fontFamily: {
    tr: "Kod yazı tipi cihazda kurulu olmalı; kurulu değilse yedek olarak Cascadia/Consolas kullanılır.", en: "The code font must be installed on the device; if it is not, Cascadia/Consolas is used as a fallback.", de: "Die Code-Schrift muss auf dem Gerät installiert sein; sonst wird Cascadia/Consolas als Ersatz verwendet.", ru: "Шрифт кода должен быть установлен на устройстве; иначе используется запасной Cascadia/Consolas.", ar: "يجب تثبيت خط الشيفرة على الجهاز؛ وإلا يُستخدم Cascadia/Consolas بديلاً.", es: "La fuente de código debe estar instalada en el equipo; si no, se usa Cascadia/Consolas como alternativa.", fr: "La police de code doit être installée sur l’appareil ; sinon Cascadia/Consolas sert de repli.", az: "Kod şrifti cihazda quraşdırılmış olmalıdır; yoxdursa ehtiyat olaraq Cascadia/Consolas istifadə olunur.",
  },
  pvBridgeError: {
    tr: "Hata", en: "Error", de: "Fehler", ru: "Ошибка", ar: "خطأ", es: "Error", fr: "Erreur", az: "Xəta",
  },
  pvBridgeLine: {
    tr: "satır", en: "line", de: "Zeile", ru: "строка", ar: "السطر", es: "línea", fr: "ligne", az: "sətir",
  },
  pvBridgeRejection: {
    tr: "Yakalanmamış söz reddi", en: "Unhandled promise rejection", de: "Nicht behandelte Promise-Ablehnung", ru: "Необработанное отклонение промиса", ar: "رفض وعد غير معالج", es: "Rechazo de promesa no controlado", fr: "Rejet de promesse non géré", az: "İdarə olunmamış vəd rədd edilməsi",
  },
  setCatMcp: {
    tr: "MCP", en: "MCP", de: "MCP", ru: "MCP", ar: "MCP", es: "MCP", fr: "MCP", az: "MCP",
  },
  setCatTrust: {
    tr: "Güven ve rıza", en: "Trust and consent", de: "Vertrauen und Einwilligung", ru: "Доверие и согласие", ar: "الثقة والموافقة", es: "Confianza y consentimiento", fr: "Confiance et consentement", az: "Etibar və razılıq",
  },
  trTitle: {
    tr: "Bu klasöre güveniyor musun?", en: "Do you trust this folder?", de: "Vertraust du diesem Ordner?", ru: "Вы доверяете этой папке?", ar: "هل تثق بهذا المجلد؟", es: "¿Confías en esta carpeta?", fr: "Fais-tu confiance à ce dossier ?", az: "Bu qovluğa etibar edirsən?",
  },
  trBody: {
    tr: "Güvenmezsen klasör kısıtlı modda açılır: dil sunucuları ve hata ayıklayıcı başlamaz, git yalnız okuma komutlarını (durum, geçmiş, fark, dallar) çalıştırır. Projedeki betikler, git kancaları ve araç yapılandırmaları bilgisayarında kod çalıştırabilir; yalnız kaynağına güvendiğin klasörlere güven ver. Karar bu bilgisayarda saklanır, Ayarlar > Güven ve rıza bölümünden geri alınır.", en: "If you do not trust it, the folder opens in restricted mode: language servers and the debugger do not start, and git runs only read commands (status, log, diff, branches). Scripts, git hooks and tool settings in the project can run code on your computer; trust only folders whose source you know. The choice is stored on this computer and can be revoked in Settings > Trust and consent.", de: "Wenn du nicht vertraust, öffnet sich der Ordner im eingeschränkten Modus: Sprachserver und Debugger starten nicht, Git führt nur Lesebefehle aus (Status, Verlauf, Diff, Branches). Skripte, Git-Hooks und Werkzeugeinstellungen im Projekt können Code auf deinem Computer ausführen; vertraue nur Ordnern, deren Quelle du kennst. Die Entscheidung wird auf diesem Computer gespeichert und lässt sich unter Einstellungen > Vertrauen und Einwilligung widerrufen.", ru: "Если не доверять, папка откроется в ограниченном режиме: языковые серверы и отладчик не запускаются, git выполняет только команды чтения (статус, история, diff, ветки). Скрипты, хуки git и настройки инструментов проекта могут выполнять код на вашем компьютере; доверяйте только папкам, источник которых известен. Выбор хранится на этом компьютере и отзывается в Настройки > Доверие и согласие.", ar: "إذا لم تثق بالمجلد يُفتح في الوضع المقيّد: لا تبدأ خوادم اللغة ولا المصحّح، ويشغّل git أوامر القراءة فقط (الحالة، السجل، الفروق، الفروع). قد تشغّل سكربتات المشروع وخطافات git وإعدادات الأدوات شيفرة على جهازك؛ ثق فقط بالمجلدات المعروفة المصدر. يُحفظ القرار على هذا الجهاز ويمكن إلغاؤه من الإعدادات > الثقة والموافقة.", es: "Si no confías, la carpeta se abre en modo restringido: los servidores de lenguaje y el depurador no se inician, y git solo ejecuta comandos de lectura (estado, historial, diff, ramas). Los scripts, los hooks de git y la configuración de herramientas del proyecto pueden ejecutar código en tu equipo; confía solo en carpetas cuyo origen conozcas. La decisión se guarda en este equipo y se revoca en Ajustes > Confianza y consentimiento.", fr: "Si tu ne fais pas confiance, le dossier s’ouvre en mode restreint : les serveurs de langage et le débogueur ne démarrent pas, et git n’exécute que des commandes de lecture (statut, historique, diff, branches). Les scripts, hooks git et réglages d’outils du projet peuvent exécuter du code sur ton ordinateur ; ne fais confiance qu’aux dossiers dont tu connais la source. Le choix est conservé sur cet ordinateur et se révoque dans Paramètres > Confiance et consentement.", az: "Etibar etməsən qovluq məhdud rejimdə açılır: dil serverləri və sazlayıcı başlamır, git yalnız oxuma əmrlərini (status, tarixçə, fərq, budaqlar) icra edir. Layihədəki skriptlər, git qarmaqları və alət ayarları kompüterində kod işlədə bilər; yalnız mənbəyini tanıdığın qovluqlara etibar et. Seçim bu kompüterdə saxlanır, Ayarlar > Etibar və razılıq bölməsindən geri alınır.",
  },
  trTrust: {
    tr: "Güven", en: "Trust", de: "Vertrauen", ru: "Доверять", ar: "ثقة", es: "Confiar", fr: "Faire confiance", az: "Etibar et",
  },
  trRestrictedBtn: {
    tr: "Kısıtlı modda aç", en: "Open in restricted mode", de: "Im eingeschränkten Modus öffnen", ru: "Открыть в ограниченном режиме", ar: "فتح في الوضع المقيّد", es: "Abrir en modo restringido", fr: "Ouvrir en mode restreint", az: "Məhdud rejimdə aç",
  },
  trSafeTag: {
    tr: "Güvenli", en: "Safe", de: "Sicher", ru: "Безопасно", ar: "آمن", es: "Seguro", fr: "Sûr", az: "Təhlükəsiz",
  },
  trAccessOn: {
    tr: "Kısıtlı modda açık", en: "Available in restricted mode", de: "Im eingeschränkten Modus verfügbar", ru: "Доступно в ограниченном режиме", ar: "متاح في الوضع المقيّد", es: "Disponible en modo restringido", fr: "Disponible en mode restreint", az: "Məhdud rejimdə açıqdır",
  },
  trAccessOff: {
    tr: "Güvenene kadar kapalı", en: "Off until you trust", de: "Aus, bis du vertraust", ru: "Отключено до подтверждения доверия", ar: "متوقف حتى تثق", es: "Desactivado hasta que confíes", fr: "Désactivé jusqu'à ce que tu fasses confiance", az: "Etibar edənə qədər bağlıdır",
  },
  trCapEdit: {
    tr: "Düzenleme, arama ve önizleme", en: "Editing, search and preview", de: "Bearbeiten, Suche und Vorschau", ru: "Редактирование, поиск и предпросмотр", ar: "التحرير والبحث والمعاينة", es: "Edición, búsqueda y vista previa", fr: "Édition, recherche et aperçu", az: "Redaktə, axtarış və önizləmə",
  },
  trCapGitRead: {
    tr: "Git durumu, geçmiş ve farklar", en: "Git status, history and diffs", de: "Git-Status, Verlauf und Diffs", ru: "Статус Git, история и различия", ar: "حالة Git والسجل والفروقات", es: "Estado de Git, historial y diferencias", fr: "Statut Git, historique et différences", az: "Git vəziyyəti, tarixçə və fərqlər",
  },
  trCapChat: {
    tr: "Yapay zekâ sohbeti (komutlar onayla)", en: "AI chat (commands need approval)", de: "KI-Chat (Befehle nur mit Bestätigung)", ru: "Чат с ИИ (команды с подтверждением)", ar: "دردشة الذكاء الاصطناعي (الأوامر بموافقة)", es: "Chat de IA (comandos con aprobación)", fr: "Chat IA (commandes avec approbation)", az: "Süni intellekt söhbəti (əmrlər təsdiqlə)",
  },
  trCapLsp: {
    tr: "Dil sunucuları (tanıma git, tanılar)", en: "Language servers (go to definition, diagnostics)", de: "Sprachserver (Gehe zu Definition, Diagnosen)", ru: "Языковые серверы (переход к определению, диагностика)", ar: "خوادم اللغة (الانتقال إلى التعريف، التشخيصات)", es: "Servidores de lenguaje (ir a la definición, diagnósticos)", fr: "Serveurs de langage (aller à la définition, diagnostics)", az: "Dil serverləri (tərifə keçid, diaqnostika)",
  },
  trCapDebug: {
    tr: "Hata ayıklayıcı ve test çalıştırma", en: "Debugger and test runs", de: "Debugger und Testläufe", ru: "Отладчик и запуск тестов", ar: "مصحح الأخطاء وتشغيل الاختبارات", es: "Depurador y ejecución de pruebas", fr: "Débogueur et exécution des tests", az: "Sazlayıcı və test icrası",
  },
  trCapTasks: {
    tr: "Görevler ve proje betikleri", en: "Tasks and project scripts", de: "Aufgaben und Projektskripte", ru: "Задачи и скрипты проекта", ar: "المهام وسكربتات المشروع", es: "Tareas y scripts del proyecto", fr: "Tâches et scripts du projet", az: "Tapşırıqlar və layihə skriptləri",
  },
  trCapGitWrite: {
    tr: "Git yazma (commit, push, kancalar)", en: "Git writes (commit, push, hooks)", de: "Git-Schreibvorgänge (Commit, Push, Hooks)", ru: "Запись в Git (commit, push, хуки)", ar: "عمليات الكتابة في Git (commit وpush والخطافات)", es: "Escritura en Git (commit, push, hooks)", fr: "Écritures Git (commit, push, hooks)", az: "Git yazma (commit, push, hook-lar)",
  },
  trCapAgentAuto: {
    tr: "Ajanın onaysız derleme/test komutları", en: "Agent's unattended build/test commands", de: "Unbestätigte Build-/Testbefehle des Agenten", ru: "Команды сборки/тестов агента без подтверждения", ar: "أوامر البناء/الاختبار للوكيل دون موافقة", es: "Comandos de compilación/prueba del agente sin aprobación", fr: "Commandes de build/test de l'agent sans approbation", az: "Agentin təsdiqsiz build/test əmrləri",
  },
  trCurFolder: {
    tr: "Açık klasör", en: "Open folder", de: "Geöffneter Ordner", ru: "Открытая папка", ar: "المجلد المفتوح", es: "Carpeta abierta", fr: "Dossier ouvert", az: "Açıq qovluq",
  },
  trStateTrusted: {
    tr: "Güvenilir", en: "Trusted", de: "Vertrauenswürdig", ru: "Доверенная", ar: "موثوق", es: "De confianza", fr: "Approuvé", az: "Etibarlı",
  },
  trMakeRestricted: {
    tr: "Kısıtlı moda al", en: "Switch to restricted mode", de: "In eingeschränkten Modus wechseln", ru: "Перевести в ограниченный режим", ar: "التحويل إلى الوضع المقيّد", es: "Pasar a modo restringido", fr: "Passer en mode restreint", az: "Məhdud rejimə keç",
  },
  trRestrictConfirm: {
    tr: "Bu klasörün güveni kaldırılsın mı? Dil sunucuları, hata ayıklayıcı ve git yazma komutları kapanır.", en: "Remove trust from this folder? Language servers, the debugger and git write commands will be turned off.", de: "Vertrauen für diesen Ordner entfernen? Sprachserver, Debugger und Git-Schreibbefehle werden deaktiviert.", ru: "Отменить доверие к этой папке? Языковые серверы, отладчик и команды записи Git будут отключены.", ar: "إزالة الثقة من هذا المجلد؟ سيتم إيقاف خوادم اللغة ومصحح الأخطاء وأوامر الكتابة في Git.", es: "¿Quitar la confianza de esta carpeta? Se desactivarán los servidores de lenguaje, el depurador y los comandos de escritura de Git.", fr: "Retirer la confiance de ce dossier ? Les serveurs de langage, le débogueur et les commandes d'écriture Git seront désactivés.", az: "Bu qovluğa etibar ləğv edilsin? Dil serverləri, sazlayıcı və Git yazma əmrləri bağlanacaq.",
  },
  trNoFolder: {
    tr: "Açık klasör yok.", en: "No folder is open.", de: "Kein Ordner geöffnet.", ru: "Папка не открыта.", ar: "لا يوجد مجلد مفتوح.", es: "No hay ninguna carpeta abierta.", fr: "Aucun dossier ouvert.", az: "Açıq qovluq yoxdur.",
  },
  trBadge: {
    tr: "Kısıtlı mod", en: "Restricted mode", de: "Eingeschränkter Modus", ru: "Ограниченный режим", ar: "الوضع المقيّد", es: "Modo restringido", fr: "Mode restreint", az: "Məhdud rejim",
  },
  trBadgeTip: {
    tr: "Bu klasöre güvenilmiyor: dil sunucuları, hata ayıklayıcı ve git yazma komutları kapalı. Güven vermek için tıkla.", en: "This folder is not trusted: language servers, the debugger and git write commands are off. Click to trust it.", de: "Diesem Ordner wird nicht vertraut: Sprachserver, Debugger und Git-Schreibbefehle sind aus. Klicke, um zu vertrauen.", ru: "Эта папка не доверенная: языковые серверы, отладчик и команды записи git отключены. Нажмите, чтобы доверять.", ar: "هذا المجلد غير موثوق: خوادم اللغة والمصحّح وأوامر الكتابة في git متوقفة. انقر لمنح الثقة.", es: "Esta carpeta no es de confianza: servidores de lenguaje, depurador y comandos de escritura de git desactivados. Haz clic para confiar.", fr: "Ce dossier n’est pas approuvé : serveurs de langage, débogueur et commandes d’écriture git désactivés. Clique pour lui faire confiance.", az: "Bu qovluğa etibar edilmir: dil serverləri, sazlayıcı və git yazma əmrləri söndürülüb. Etibar üçün klik et.",
  },
  trRestrictedShort: {
    tr: "Kısıtlı mod: bu klasöre güvenmeden çalıştırılamaz. Durum çubuğundaki \"Kısıtlı mod\" rozetinden Güven seç.", en: "Restricted mode: cannot run until you trust this folder. Choose Trust from the \"Restricted mode\" badge in the status bar.", de: "Eingeschränkter Modus: läuft erst, wenn du diesem Ordner vertraust. Wähle Vertrauen über das Abzeichen „Eingeschränkter Modus“ in der Statusleiste.", ru: "Ограниченный режим: не запустится, пока вы не доверите папку. Выберите «Доверять» на значке «Ограниченный режим» в строке состояния.", ar: "الوضع المقيّد: لا يعمل قبل منح الثقة للمجلد. اختر «ثقة» من شارة «الوضع المقيّد» في شريط الحالة.", es: "Modo restringido: no se ejecuta hasta que confíes en esta carpeta. Elige Confiar en la insignia «Modo restringido» de la barra de estado.", fr: "Mode restreint : ne s’exécute pas tant que tu ne fais pas confiance au dossier. Choisis Faire confiance sur le badge « Mode restreint » de la barre d’état.", az: "Məhdud rejim: bu qovluğa etibar etməyincə işləmir. Status çubuğundakı “Məhdud rejim” nişanından Etibar et seç.",
  },
  trSetFolders: {
    tr: "Güvenilen klasörler", en: "Trusted folders", de: "Vertrauenswürdige Ordner", ru: "Доверенные папки", ar: "المجلدات الموثوقة", es: "Carpetas de confianza", fr: "Dossiers approuvés", az: "Etibarlı qovluqlar",
  },
  trSetFoldersDesc: {
    tr: "Bu klasörlerde dil sunucuları, hata ayıklayıcı, git yazma komutları ve ajanın güvenli komutları kısıtsız çalışır. Kaldırdığın klasör bir sonraki açılışta yine sorulur.", en: "In these folders language servers, the debugger, git write commands and the agent’s safe commands run unrestricted. A removed folder is asked about again the next time it opens.", de: "In diesen Ordnern laufen Sprachserver, Debugger, Git-Schreibbefehle und sichere Agent-Befehle uneingeschränkt. Ein entfernter Ordner wird beim nächsten Öffnen erneut abgefragt.", ru: "В этих папках языковые серверы, отладчик, команды записи git и безопасные команды агента работают без ограничений. Удалённая папка снова запросит доверие при следующем открытии.", ar: "في هذه المجلدات تعمل خوادم اللغة والمصحّح وأوامر الكتابة في git وأوامر الوكيل الآمنة دون قيود. سيُسأل عن المجلد المحذوف مجددًا عند فتحه.", es: "En estas carpetas los servidores de lenguaje, el depurador, los comandos de escritura de git y los comandos seguros del agente funcionan sin restricciones. Una carpeta quitada se vuelve a preguntar al abrirla.", fr: "Dans ces dossiers, serveurs de langage, débogueur, commandes d’écriture git et commandes sûres de l’agent fonctionnent sans restriction. Un dossier retiré sera redemandé à la prochaine ouverture.", az: "Bu qovluqlarda dil serverləri, sazlayıcı, git yazma əmrləri və agentin təhlükəsiz əmrləri məhdudiyyətsiz işləyir. Silinən qovluq növbəti açılışda yenidən soruşulur.",
  },
  trSetNone: {
    tr: "Kayıt yok.", en: "Nothing saved.", de: "Nichts gespeichert.", ru: "Записей нет.", ar: "لا يوجد شيء محفوظ.", es: "No hay nada guardado.", fr: "Rien d’enregistré.", az: "Qeyd yoxdur.",
  },
  trRevoke: {
    tr: "Geri al", en: "Revoke", de: "Widerrufen", ru: "Отозвать", ar: "إلغاء", es: "Revocar", fr: "Révoquer", az: "Geri al",
  },
  trRevokeConfirm: {
    tr: "Bu kaydı kaldırmak istiyor musun?", en: "Remove this entry?", de: "Diesen Eintrag entfernen?", ru: "Удалить эту запись?", ar: "هل تريد إزالة هذا السجل؟", es: "¿Quitar esta entrada?", fr: "Retirer cette entrée ?", az: "Bu qeydi silmək istəyirsən?",
  },
  trOpenTag: {
    tr: "Açık klasör", en: "Open folder", de: "Geöffneter Ordner", ru: "Открытая папка", ar: "المجلد المفتوح", es: "Carpeta abierta", fr: "Dossier ouvert", az: "Açıq qovluq",
  },
  trSetConsent: {
    tr: "Harici yapay zekâ sağlayıcı rızaları", en: "External AI provider consents", de: "Einwilligungen für externe KI-Anbieter", ru: "Согласия на внешних ИИ-провайдеров", ar: "موافقات مزوّدي الذكاء الاصطناعي الخارجيين", es: "Consentimientos de proveedores de IA externos", fr: "Consentements des fournisseurs d’IA externes", az: "Xarici süni intellekt provayder razılıqları",
  },
  trSetConsentDesc: {
    tr: "Mesajların ve eklediğin kod bağlamı bu adreslere (yurt dışında olabilir) gönderilmek üzere onay verdin. Rızayı geri alırsan sonraki gönderimde yeniden sorulur; hiçbir şey sorulmadan gönderilmez. Rıza yalnız sen verebilirsin, burada yeni rıza eklenemez.", en: "You approved sending your messages and attached code context to these addresses (possibly abroad). If you revoke consent, you are asked again before the next send; nothing is sent without asking. Only you can give consent; none can be added here.", de: "Du hast zugestimmt, deine Nachrichten und den angehängten Code-Kontext an diese Adressen (ggf. im Ausland) zu senden. Nach dem Widerruf wird vor dem nächsten Senden erneut gefragt; ohne Rückfrage wird nichts gesendet. Nur du kannst zustimmen; hier lässt sich keine Einwilligung hinzufügen.", ru: "Вы разрешили отправку сообщений и контекста кода на эти адреса (возможно, за рубеж). После отзыва согласие запрашивается снова перед следующей отправкой; без запроса ничего не отправляется. Согласие даёте только вы, добавить его здесь нельзя.", ar: "وافقت على إرسال رسائلك وسياق الشيفرة المرفق إلى هذه العناوين (وقد تكون خارج البلد). عند إلغاء الموافقة تُسأل مجددًا قبل الإرسال التالي؛ لا يُرسل شيء دون سؤال. وحدك من يمنح الموافقة ولا يمكن إضافتها هنا.", es: "Aceptaste enviar tus mensajes y el contexto de código adjunto a estas direcciones (posiblemente en el extranjero). Si revocas el consentimiento, se te preguntará antes del siguiente envío; nada se envía sin preguntar. Solo tú puedes consentir; aquí no se puede añadir.", fr: "Tu as accepté l’envoi de tes messages et du contexte de code joint à ces adresses (possiblement à l’étranger). Si tu révoques, on te redemandera avant le prochain envoi ; rien n’est envoyé sans demander. Seul toi peux consentir ; on ne peut pas en ajouter ici.", az: "Mesajlarının və əlavə etdiyin kod kontekstinin bu ünvanlara (xaricdə ola bilər) göndərilməsinə razılıq verdin. Razılığı geri alsan növbəti göndərişdən əvvəl yenidən soruşulur; soruşmadan heç nə göndərilmir. Razılığı yalnız sən verə bilərsən, burada əlavə olunmur.",
  },
  trSetBases: {
    tr: "İzinli özel taban adresleri", en: "Allowed custom base addresses", de: "Erlaubte eigene Basisadressen", ru: "Разрешённые свои базовые адреса", ar: "عناوين القاعدة المخصصة المسموح بها", es: "Direcciones base personalizadas permitidas", fr: "Adresses de base personnalisées autorisées", az: "İcazə verilmiş xüsusi baza ünvanları",
  },
  trSetBasesDesc: {
    tr: "API anahtarının gönderilmesine izin verdiğin özel adresler. Geri alınan adrese anahtar, yeniden onay verilene dek gitmez.", en: "Custom addresses you allowed your API key to be sent to. A revoked address receives no key until you approve it again.", de: "Eigene Adressen, an die dein API-Schlüssel gesendet werden darf. Eine widerrufene Adresse erhält keinen Schlüssel, bis du erneut zustimmst.", ru: "Свои адреса, на которые разрешена отправка вашего API-ключа. На отозванный адрес ключ не отправляется до повторного подтверждения.", ar: "عناوين مخصصة سمحت بإرسال مفتاح API إليها. لا يُرسل المفتاح إلى عنوان ملغى حتى توافق مجددًا.", es: "Direcciones personalizadas a las que permitiste enviar tu clave de API. Una dirección revocada no recibe la clave hasta que la apruebes de nuevo.", fr: "Adresses personnalisées auxquelles tu as autorisé l’envoi de ta clé d’API. Une adresse révoquée ne reçoit pas la clé tant que tu n’approuves pas à nouveau.", az: "API açarının göndərilməsinə icazə verdiyin xüsusi ünvanlar. Geri alınan ünvana açar yenidən təsdiq verilənə qədər göndərilmir.",
  },
  trRoomTitle: {
    tr: "Ortak düzenleme oda kimliği", en: "Collaborative editing room ID", de: "Raum-ID für gemeinsames Bearbeiten", ru: "Идентификатор комнаты совместного редактирования", ar: "معرّف غرفة التحرير المشترك", es: "ID de sala de edición colaborativa", fr: "Identifiant de salle d’édition collaborative", az: "Birgə redaktə otaq identifikatoru",
  },
  trRoomDesc: {
    tr: "Açık klasör için oda kimliği (yerel yol sunucuya gitmez). Aynı projede çalışacak kişilerle aynı kimliği paylaş; yeniden oluşturursan eski odadan ayrılırsın.", en: "Room ID for the open folder (the local path never goes to the server). Share the same ID with people working on the same project; regenerating it leaves the old room.", de: "Raum-ID für den geöffneten Ordner (der lokale Pfad geht nie an den Server). Teile dieselbe ID mit Personen im selben Projekt; beim Neuerzeugen verlässt du den alten Raum.", ru: "Идентификатор комнаты для открытой папки (локальный путь на сервер не отправляется). Поделитесь им с участниками проекта; при пересоздании вы покинете старую комнату.", ar: "معرّف الغرفة للمجلد المفتوح (لا يُرسل المسار المحلي إلى الخادم). شارك المعرّف نفسه مع من يعمل على المشروع؛ إعادة إنشائه تُخرجك من الغرفة القديمة.", es: "ID de sala de la carpeta abierta (la ruta local nunca va al servidor). Comparte el mismo ID con quienes trabajen en el proyecto; al regenerarlo sales de la sala anterior.", fr: "Identifiant de salle du dossier ouvert (le chemin local ne part jamais vers le serveur). Partage le même identifiant avec les personnes du projet ; le régénérer te fait quitter l’ancienne salle.", az: "Açıq qovluq üçün otaq identifikatoru (yerli yol serverə getmir). Eyni layihədə işləyənlərlə eyni identifikatoru paylaş; yenidən yaratsan köhnə otaqdan çıxarsan.",
  },
  trRoomSave: {
    tr: "Kaydet", en: "Save", de: "Speichern", ru: "Сохранить", ar: "حفظ", es: "Guardar", fr: "Enregistrer", az: "Yadda saxla",
  },
  trRoomRegen: {
    tr: "Yeniden oluştur", en: "Regenerate", de: "Neu erzeugen", ru: "Создать заново", ar: "إعادة إنشاء", es: "Regenerar", fr: "Régénérer", az: "Yenidən yarat",
  },
  trRoomNone: {
    tr: "Önce bir klasör aç.", en: "Open a folder first.", de: "Öffne zuerst einen Ordner.", ru: "Сначала откройте папку.", ar: "افتح مجلدًا أولًا.", es: "Abre una carpeta primero.", fr: "Ouvre d’abord un dossier.", az: "Əvvəlcə qovluq aç.",
  },
  trRoomSaved: {
    tr: "Oda kimliği kaydedildi.", en: "Room ID saved.", de: "Raum-ID gespeichert.", ru: "Идентификатор сохранён.", ar: "تم حفظ معرّف الغرفة.", es: "ID de sala guardado.", fr: "Identifiant de salle enregistré.", az: "Otaq identifikatoru saxlanıldı.",
  },
  trWebOnly: {
    tr: "Bu bölüm yalnız masaüstü sürümünde çalışır.", en: "This section works only in the desktop app.", de: "Dieser Bereich funktioniert nur in der Desktop-App.", ru: "Этот раздел работает только в настольной версии.", ar: "يعمل هذا القسم في تطبيق سطح المكتب فقط.", es: "Esta sección solo funciona en la aplicación de escritorio.", fr: "Cette section ne fonctionne que dans l’application de bureau.", az: "Bu bölmə yalnız masaüstü tətbiqində işləyir.",
  },
  trLocalNote: {
    tr: "Bu kayıtlar yalnız bu bilgisayarda saklanır (KVKK: amaç güvenlik kararlarını hatırlamak, hukuki sebep açık rızan, sunucuya gönderilmez).", en: "These entries are stored only on this computer (purpose: remembering security decisions; legal basis: your explicit consent; never sent to a server).", de: "Diese Einträge werden nur auf diesem Computer gespeichert (Zweck: Sicherheitsentscheidungen merken; Rechtsgrundlage: deine ausdrückliche Einwilligung; nie an einen Server gesendet).", ru: "Эти записи хранятся только на этом компьютере (цель: запоминание решений безопасности; основание: ваше явное согласие; на сервер не отправляются).", ar: "تُحفظ هذه السجلات على هذا الجهاز فقط (الغرض: تذكّر قرارات الأمان؛ الأساس القانوني: موافقتك الصريحة؛ لا تُرسل إلى أي خادم).", es: "Estas entradas se guardan solo en este equipo (finalidad: recordar decisiones de seguridad; base legal: tu consentimiento expreso; nunca se envían a un servidor).", fr: "Ces entrées ne sont conservées que sur cet ordinateur (finalité : mémoriser les décisions de sécurité ; base légale : ton consentement explicite ; jamais envoyées à un serveur).", az: "Bu qeydlər yalnız bu kompüterdə saxlanır (məqsəd: təhlükəsizlik qərarlarını xatırlamaq; hüquqi əsas: açıq razılığın; serverə göndərilmir).",
  },
  termLog: {
    tr: "Günlük", en: "Log", de: "Protokoll", ru: "Журнал", ar: "السجل", es: "Registro", fr: "Journal", az: "Jurnal",
  },
  termNeedFolder: {
    tr: "Shell için önce bir klasör açın.", en: "Open a folder first to use the shell.", de: "Öffnen Sie zuerst einen Ordner, um die Shell zu nutzen.", ru: "Сначала откройте папку, чтобы использовать оболочку.", ar: "افتح مجلدًا أولًا لاستخدام الـ shell.", es: "Abre primero una carpeta para usar el shell.", fr: "Ouvrez d’abord un dossier pour utiliser le shell.", az: "Shell üçün əvvəlcə qovluq açın.",
  },
  termStarting: {
    tr: "Shell başlatılıyor...", en: "Starting shell...", de: "Shell wird gestartet...", ru: "Запуск оболочки...", ar: "جارٍ تشغيل الـ shell...", es: "Iniciando shell...", fr: "Démarrage du shell...", az: "Shell başladılır...",
  },
  termStartFailed: {
    tr: "Shell başlatılamadı.", en: "Could not start the shell.", de: "Shell konnte nicht gestartet werden.", ru: "Не удалось запустить оболочку.", ar: "تعذّر تشغيل الـ shell.", es: "No se pudo iniciar el shell.", fr: "Impossible de démarrer le shell.", az: "Shell başladıla bilmədi.",
  },
  termSendFailed: {
    tr: "Komut gönderilemedi.", en: "Could not send the command.", de: "Befehl konnte nicht gesendet werden.", ru: "Не удалось отправить команду.", ar: "تعذّر إرسال الأمر.", es: "No se pudo enviar el comando.", fr: "Impossible d’envoyer la commande.", az: "Komanda göndərilə bilmədi.",
  },
  termLogEmpty: {
    tr: "Henüz kayıt yok.", en: "No entries yet.", de: "Noch keine Einträge.", ru: "Записей пока нет.", ar: "لا توجد سجلات بعد.", es: "Aún no hay registros.", fr: "Aucune entrée pour le moment.", az: "Hələ qeyd yoxdur.",
  },
  termPlaceholder: {
    tr: "Komut yazın...", en: "Type a command...", de: "Befehl eingeben...", ru: "Введите команду...", ar: "اكتب أمرًا...", es: "Escribe un comando...", fr: "Saisissez une commande...", az: "Komanda yazın...",
  },
  ghTitle: {
    tr: "GitHub Hesabı", en: "GitHub account", de: "GitHub-Konto", ru: "Аккаунт GitHub", ar: "حساب GitHub", es: "Cuenta de GitHub", fr: "Compte GitHub", az: "GitHub hesabı",
  },
  ghConnect: {
    tr: "GitHub ile giriş yap", en: "Sign in with GitHub", de: "Mit GitHub anmelden", ru: "Войти через GitHub", ar: "تسجيل الدخول عبر GitHub", es: "Iniciar sesión con GitHub", fr: "Se connecter avec GitHub", az: "GitHub ilə daxil ol",
  },
  ghCreateAccount: {
    tr: "Hesap oluştur", en: "Create an account", de: "Konto erstellen", ru: "Создать аккаунт", ar: "إنشاء حساب", es: "Crear una cuenta", fr: "Créer un compte", az: "Hesab yarat",
  },
  ghDisconnect: {
    tr: "Çıkış yap", en: "Sign out", de: "Abmelden", ru: "Выйти", ar: "تسجيل الخروج", es: "Cerrar sesión", fr: "Se déconnecter", az: "Çıxış",
  },
  ghCodeHint: {
    tr: "Tarayıcıda açılan GitHub sayfasına bu kodu girin:", en: "Enter this code on the GitHub page that opened in your browser:", de: "Geben Sie diesen Code auf der im Browser geöffneten GitHub-Seite ein:", ru: "Введите этот код на странице GitHub, открывшейся в браузере:", ar: "أدخل هذا الرمز في صفحة GitHub التي فُتحت في المتصفح:", es: "Introduce este código en la página de GitHub que se abrió en tu navegador:", fr: "Saisissez ce code sur la page GitHub ouverte dans votre navigateur :", az: "Brauzerdə açılan GitHub səhifəsində bu kodu daxil edin:",
  },
  ghWaiting: {
    tr: "Onayınız bekleniyor...", en: "Waiting for your approval...", de: "Warten auf Ihre Bestätigung...", ru: "Ожидание подтверждения...", ar: "في انتظار موافقتك...", es: "Esperando tu aprobación...", fr: "En attente de votre validation...", az: "Təsdiqiniz gözlənilir...",
  },
  ghCancel: {
    tr: "Vazgeç", en: "Cancel", de: "Abbrechen", ru: "Отмена", ar: "إلغاء", es: "Cancelar", fr: "Annuler", az: "Ləğv et",
  },
  ghCopyCode: {
    tr: "Kodu kopyala", en: "Copy code", de: "Code kopieren", ru: "Копировать код", ar: "نسخ الرمز", es: "Copiar código", fr: "Copier le code", az: "Kodu kopyala",
  },
  ghSave: {
    tr: "Kaydet", en: "Save", de: "Speichern", ru: "Сохранить", ar: "حفظ", es: "Guardar", fr: "Enregistrer", az: "Yadda saxla",
  },
  ghDenied: {
    tr: "GitHub erişimi reddedildi.", en: "GitHub access was denied.", de: "GitHub-Zugriff wurde abgelehnt.", ru: "Доступ GitHub отклонён.", ar: "تم رفض الوصول إلى GitHub.", es: "Se denegó el acceso a GitHub.", fr: "L’accès GitHub a été refusé.", az: "GitHub girişi rədd edildi.",
  },
  ghExpired: {
    tr: "Kodun süresi doldu. Tekrar deneyin.", en: "The code expired. Try again.", de: "Der Code ist abgelaufen. Versuchen Sie es erneut.", ru: "Срок действия кода истёк. Повторите попытку.", ar: "انتهت صلاحية الرمز. حاول مجددًا.", es: "El código caducó. Inténtalo de nuevo.", fr: "Le code a expiré. Réessayez.", az: "Kodun müddəti bitdi. Yenidən cəhd edin.",
  },
  ghLoginFailed: {
    tr: "GitHub girişi başlatılamadı.", en: "Could not start GitHub sign-in.", de: "GitHub-Anmeldung konnte nicht gestartet werden.", ru: "Не удалось начать вход через GitHub.", ar: "تعذّر بدء تسجيل الدخول إلى GitHub.", es: "No se pudo iniciar el acceso con GitHub.", fr: "Impossible de démarrer la connexion GitHub.", az: "GitHub girişi başladıla bilmədi.",
  },
  ghNoSecureStore: {
    tr: "Bu cihazda güvenli depolama yok; oturum yalnız bu çalıştırma boyunca açık kalır.", en: "Secure storage is unavailable on this device; the session lasts only until you close the app.", de: "Auf diesem Gerät ist kein sicherer Speicher verfügbar; die Sitzung gilt nur bis zum Schließen der App.", ru: "На этом устройстве нет защищённого хранилища; сеанс действует только до закрытия приложения.", ar: "التخزين الآمن غير متاح على هذا الجهاز؛ تبقى الجلسة حتى إغلاق التطبيق فقط.", es: "El almacenamiento seguro no está disponible; la sesión dura solo hasta cerrar la app.", fr: "Le stockage sécurisé est indisponible ; la session ne dure que jusqu’à la fermeture de l’app.", az: "Bu cihazda təhlükəsiz saxlama yoxdur; sessiya yalnız tətbiq bağlanana qədər davam edir.",
  },
  ghPrivacy: {
    tr: "Erişim anahtarınız bu cihazda şifreli saklanır ve yalnız GitHub’a gönderilir.", en: "Your access token is stored encrypted on this device and sent only to GitHub.", de: "Ihr Zugriffstoken wird verschlüsselt auf diesem Gerät gespeichert und nur an GitHub gesendet.", ru: "Ваш токен хранится на устройстве в зашифрованном виде и отправляется только в GitHub.", ar: "يُخزَّن رمز الوصول مشفّرًا على هذا الجهاز ويُرسَل إلى GitHub فقط.", es: "Tu token se guarda cifrado en este dispositivo y solo se envía a GitHub.", fr: "Votre jeton est stocké chiffré sur cet appareil et envoyé uniquement à GitHub.", az: "Giriş tokeniniz bu cihazda şifrələnmiş saxlanılır və yalnız GitHub-a göndərilir.",
  },
  ghLive: {
    tr: "GitHub’da canlı", en: "Live on GitHub", de: "Live auf GitHub", ru: "Онлайн на GitHub", ar: "مباشر على GitHub", es: "En vivo en GitHub", fr: "En direct sur GitHub", az: "GitHub-da canlı",
  },
  ghOpenPulls: {
    tr: "Açık PR", en: "Open PRs", de: "Offene PRs", ru: "Открытые PR", ar: "طلبات الدمج المفتوحة", es: "PR abiertos", fr: "PR ouvertes", az: "Açıq PR-lər",
  },
  ghActions: {
    tr: "Son Actions koşuları", en: "Recent Actions runs", de: "Letzte Actions-Läufe", ru: "Последние запуски Actions", ar: "آخر تشغيلات Actions", es: "Ejecuciones recientes de Actions", fr: "Exécutions Actions récentes", az: "Son Actions işləri",
  },
  ghNoRuns: {
    tr: "Henüz koşu yok.", en: "No runs yet.", de: "Noch keine Läufe.", ru: "Запусков пока нет.", ar: "لا توجد تشغيلات بعد.", es: "Aún no hay ejecuciones.", fr: "Aucune exécution pour l’instant.", az: "Hələ iş yoxdur.",
  },
  ghSignInForLive: {
    tr: "Canlı PR ve Actions durumu ve kimlik doğrulamalı push/pull için GitHub hesabınızı bağlayın.", en: "Connect your GitHub account for live PR and Actions status and authenticated push/pull.", de: "Verbinden Sie Ihr GitHub-Konto für Live-PR-/Actions-Status und authentifiziertes Push/Pull.", ru: "Подключите аккаунт GitHub для статуса PR и Actions в реальном времени и push/pull с аутентификацией.", ar: "اربط حساب GitHub لعرض حالة PR وActions مباشرةً ولدفع/سحب موثّق.", es: "Conecta tu cuenta de GitHub para ver PR y Actions en vivo y hacer push/pull autenticado.", fr: "Connectez votre compte GitHub pour le suivi en direct des PR et Actions et un push/pull authentifié.", az: "Canlı PR və Actions statusu və autentifikasiyalı push/pull üçün GitHub hesabınızı bağlayın.",
  },
  gitNoRemote: {
    tr: "Uzak depo (origin) tanımlı değil. Push için önce GitHub’da bir depo bağlayın.", en: "No remote (origin) is set. Add a GitHub repository before pushing.", de: "Kein Remote (origin) festgelegt. Verbinden Sie vor dem Push ein GitHub-Repository.", ru: "Удалённый репозиторий (origin) не задан. Подключите репозиторий GitHub перед push.", ar: "لا يوجد مستودع بعيد (origin). اربط مستودع GitHub قبل الدفع.", es: "No hay remoto (origin). Conecta un repositorio de GitHub antes de hacer push.", fr: "Aucun dépôt distant (origin). Ajoutez un dépôt GitHub avant le push.", az: "Uzaq depo (origin) təyin edilməyib. Push etməzdən əvvəl GitHub deposu bağlayın.",
  },
  gitAheadBehind: {
    tr: "gönderilecek / çekilecek commit", en: "commits to push / pull", de: "Commits zu pushen / pullen", ru: "коммитов для push / pull", ar: "التزامات للدفع / للسحب", es: "commits por enviar / recibir", fr: "commits à pousser / tirer", az: "göndəriləcək / çəkiləcək commit",
  },
  gitLive: {
    tr: "Canlı", en: "Live", de: "Live", ru: "Онлайн", ar: "مباشر", es: "En vivo", fr: "En direct", az: "Canlı",
  },
  ghScopes: {
    tr: "Bağlanınca NovaCode şunlara erişir: depolarınız ve profil bilgileriniz (ad, kullanıcı adı, avatar). İstediğiniz an GitHub ayarlarından erişimi kaldırabilirsiniz.", en: "Once connected, NovaCode can access your repositories and profile info (name, username, avatar). You can revoke access anytime in GitHub settings.", de: "Nach der Verbindung kann NovaCode auf Ihre Repositories und Profildaten (Name, Benutzername, Avatar) zugreifen. Den Zugriff können Sie jederzeit in den GitHub-Einstellungen widerrufen.", ru: "После подключения NovaCode получит доступ к вашим репозиториям и данным профиля (имя, логин, аватар). Доступ можно отозвать в настройках GitHub в любой момент.", ar: "بعد الربط، سيتمكن NovaCode من الوصول إلى مستودعاتك وبيانات ملفك (الاسم، اسم المستخدم، الصورة). يمكنك إلغاء الوصول في أي وقت من إعدادات GitHub.", es: "Al conectar, NovaCode podrá acceder a tus repositorios y datos de perfil (nombre, usuario, avatar). Puedes revocar el acceso en cualquier momento en los ajustes de GitHub.", fr: "Une fois connecté, NovaCode accède à vos dépôts et aux infos de profil (nom, identifiant, avatar). Vous pouvez révoquer l’accès à tout moment dans les paramètres GitHub.", az: "Bağlandıqdan sonra NovaCode depolarınıza və profil məlumatlarınıza (ad, istifadəçi adı, avatar) çata biləcək. Girişi istənilən vaxt GitHub parametrlərindən ləğv edə bilərsiniz.",
  },
  ghNotConfigured: {
    tr: "GitHub bağlantısı bu sürümde henüz yapılandırılmamış. Lütfen daha sonra tekrar deneyin.", en: "GitHub sign-in is not configured in this version yet. Please try again later.", de: "Die GitHub-Anmeldung ist in dieser Version noch nicht konfiguriert. Bitte versuchen Sie es später erneut.", ru: "Вход через GitHub в этой версии ещё не настроен. Повторите попытку позже.", ar: "لم يتم إعداد تسجيل الدخول إلى GitHub في هذا الإصدار بعد. يرجى المحاولة لاحقًا.", es: "El acceso con GitHub aún no está configurado en esta versión. Inténtalo más tarde.", fr: "La connexion GitHub n’est pas encore configurée dans cette version. Réessayez plus tard.", az: "GitHub girişi bu versiyada hələ konfiqurasiya edilməyib. Zəhmət olmasa sonra yenidən cəhd edin.",
  },
  gitNewBranch: {
    tr: "Yeni dal", en: "New branch", de: "Neuer Branch", ru: "Новая ветка", ar: "فرع جديد", es: "Nueva rama", fr: "Nouvelle branche", az: "Yeni budaq",
  },
  gitCreate: {
    tr: "Oluştur", en: "Create", de: "Erstellen", ru: "Создать", ar: "إنشاء", es: "Crear", fr: "Créer", az: "Yarat",
  },
  gitSync: {
    tr: "Eşzamanla (fetch + pull + push)", en: "Sync (fetch + pull + push)", de: "Synchronisieren (fetch + pull + push)", ru: "Синхронизировать (fetch + pull + push)", ar: "مزامنة (fetch + pull + push)", es: "Sincronizar (fetch + pull + push)", fr: "Synchroniser (fetch + pull + push)", az: "Sinxronlaşdır (fetch + pull + push)",
  },
  gitStaged: {
    tr: "Sahnelenen değişiklikler", en: "Staged changes", de: "Gestagte Änderungen", ru: "Подготовленные изменения", ar: "التغييرات المجهّزة", es: "Cambios preparados", fr: "Modifications indexées", az: "Hazırlanmış dəyişikliklər",
  },
  gitChanges: {
    tr: "Değişiklikler", en: "Changes", de: "Änderungen", ru: "Изменения", ar: "التغييرات", es: "Cambios", fr: "Modifications", az: "Dəyişikliklər",
  },
  gitStageAll: {
    tr: "Tümünü sahnele", en: "Stage all", de: "Alle stagen", ru: "Подготовить все", ar: "تجهيز الكل", es: "Preparar todo", fr: "Tout indexer", az: "Hamısını hazırla",
  },
  gitUnstageAll: {
    tr: "Tümünü geri al", en: "Unstage all", de: "Alle entstagen", ru: "Убрать все", ar: "إلغاء تجهيز الكل", es: "Quitar todo", fr: "Tout désindexer", az: "Hamısını geri al",
  },
  gitStage: {
    tr: "Sahnele", en: "Stage", de: "Stagen", ru: "Подготовить", ar: "تجهيز", es: "Preparar", fr: "Indexer", az: "Hazırla",
  },
  gitUnstage: {
    tr: "Sahneden çıkar", en: "Unstage", de: "Entstagen", ru: "Убрать из индекса", ar: "إلغاء التجهيز", es: "Quitar", fr: "Désindexer", az: "Hazırlıqdan çıxar",
  },
  gitDiscard: {
    tr: "Değişikliği at", en: "Discard changes", de: "Änderungen verwerfen", ru: "Отменить изменения", ar: "تجاهل التغييرات", es: "Descartar cambios", fr: "Annuler les modifications", az: "Dəyişikliyi at",
  },
  gitDiscardConfirm: {
    tr: "Bu değişiklik kalıcı olarak silinecek ve geri alınamaz. Devam edilsin mi?", en: "This change will be permanently discarded and cannot be undone. Continue?", de: "Diese Änderung wird endgültig verworfen und kann nicht rückgängig gemacht werden. Fortfahren?", ru: "Это изменение будет безвозвратно отменено. Продолжить?", ar: "سيتم تجاهل هذا التغيير نهائيًا ولا يمكن التراجع عنه. هل تريد المتابعة؟", es: "Este cambio se descartará de forma permanente y no se puede deshacer. ¿Continuar?", fr: "Cette modification sera définitivement annulée et ne pourra pas être restaurée. Continuer ?", az: "Bu dəyişiklik həmişəlik silinəcək və geri qaytarıla bilməz. Davam edilsin?",
  },
  gitCommitPlaceholder: {
    tr: "Commit mesajı (örn: feat: arama ekle)", en: "Commit message (e.g. feat: add search)", de: "Commit-Nachricht (z. B. feat: Suche hinzufügen)", ru: "Сообщение коммита (напр. feat: add search)", ar: "رسالة commit (مثل feat: add search)", es: "Mensaje de commit (p. ej. feat: añadir búsqueda)", fr: "Message de commit (ex. feat: ajouter la recherche)", az: "Commit mesajı (məs. feat: axtarış əlavə et)",
  },
  gitCommit: {
    tr: "Commit", en: "Commit", de: "Commit", ru: "Коммит", ar: "Commit", es: "Commit", fr: "Commit", az: "Commit",
  },
  gitCommitDone: {
    tr: "Commit oluşturuldu.", en: "Commit created.", de: "Commit erstellt.", ru: "Коммит создан.", ar: "تم إنشاء commit.", es: "Commit creado.", fr: "Commit créé.", az: "Commit yaradıldı.",
  },
  gitClean: {
    tr: "Çalışma ağacı temiz.", en: "Working tree is clean.", de: "Arbeitsverzeichnis ist sauber.", ru: "Рабочее дерево чистое.", ar: "شجرة العمل نظيفة.", es: "El árbol de trabajo está limpio.", fr: "L’arbre de travail est propre.", az: "İş ağacı təmizdir.",
  },
  gitHistory: {
    tr: "Geçmiş", en: "History", de: "Verlauf", ru: "История", ar: "السجل", es: "Historial", fr: "Historique", az: "Tarixçə",
  },
  gitNoCommits: {
    tr: "Henüz commit yok.", en: "No commits yet.", de: "Noch keine Commits.", ru: "Коммитов пока нет.", ar: "لا توجد commits بعد.", es: "Aún no hay commits.", fr: "Aucun commit pour l’instant.", az: "Hələ commit yoxdur.",
  },
  gitInit: {
    tr: "Git deposu oluştur", en: "Initialize Git repository", de: "Git-Repository initialisieren", ru: "Создать Git-репозиторий", ar: "تهيئة مستودع Git", es: "Inicializar repositorio Git", fr: "Initialiser un dépôt Git", az: "Git deposu yarat",
  },
  gitNotRepo: {
    tr: "Bu klasör bir Git deposu değil.", en: "This folder is not a Git repository.", de: "Dieser Ordner ist kein Git-Repository.", ru: "Эта папка не является Git-репозиторием.", ar: "هذا المجلد ليس مستودع Git.", es: "Esta carpeta no es un repositorio Git.", fr: "Ce dossier n’est pas un dépôt Git.", az: "Bu qovluq Git deposu deyil.",
  },
  gitOpenFolder: {
    tr: "Git kontrollerini görmek için bir klasör açın.", en: "Open a folder to see Git controls.", de: "Öffnen Sie einen Ordner, um die Git-Steuerung zu sehen.", ru: "Откройте папку, чтобы увидеть управление Git.", ar: "افتح مجلدًا لعرض عناصر تحكم Git.", es: "Abre una carpeta para ver los controles de Git.", fr: "Ouvrez un dossier pour voir les commandes Git.", az: "Git idarəetməsini görmək üçün qovluq açın.",
  },
  gitPull: {
    tr: "Çek (pull)", en: "Pull", de: "Pull", ru: "Получить (pull)", ar: "سحب (pull)", es: "Traer (pull)", fr: "Tirer (pull)", az: "Çək (pull)",
  },
  gitPush: {
    tr: "Gönder (push)", en: "Push", de: "Push", ru: "Отправить (push)", ar: "دفع (push)", es: "Enviar (push)", fr: "Pousser (push)", az: "Göndər (push)",
  },
  gitDone: {
    tr: "İşlem tamamlandı.", en: "Done.", de: "Fertig.", ru: "Готово.", ar: "تم.", es: "Hecho.", fr: "Terminé.", az: "Tamamlandı.",
  },
  prOpen: {
    tr: "Pull Request aç", en: "Open a pull request", de: "Pull Request erstellen", ru: "Создать pull request", ar: "فتح طلب دمج", es: "Abrir pull request", fr: "Ouvrir une pull request", az: "Pull request aç",
  },
  prTitle: {
    tr: "PR başlığı", en: "PR title", de: "PR-Titel", ru: "Заголовок PR", ar: "عنوان PR", es: "Título del PR", fr: "Titre de la PR", az: "PR başlığı",
  },
  prBody: {
    tr: "Açıklama (isteğe bağlı)", en: "Description (optional)", de: "Beschreibung (optional)", ru: "Описание (необязательно)", ar: "الوصف (اختياري)", es: "Descripción (opcional)", fr: "Description (facultatif)", az: "Təsvir (könüllü)",
  },
  prDraft: {
    tr: "Taslak olarak aç", en: "Open as draft", de: "Als Entwurf öffnen", ru: "Открыть как черновик", ar: "فتح كمسودة", es: "Abrir como borrador", fr: "Ouvrir en brouillon", az: "Qaralama kimi aç",
  },
  prSubmit: {
    tr: "PR oluştur", en: "Create PR", de: "PR erstellen", ru: "Создать PR", ar: "إنشاء PR", es: "Crear PR", fr: "Créer la PR", az: "PR yarat",
  },
  prCreated: {
    tr: "Pull request oluşturuldu.", en: "Pull request created.", de: "Pull Request erstellt.", ru: "Pull request создан.", ar: "تم إنشاء طلب الدمج.", es: "Pull request creado.", fr: "Pull request créée.", az: "Pull request yaradıldı.",
  },
  prOnDefault: {
    tr: "Varsayılan daldasınız. PR için önce yeni bir dal oluşturup commit yapın.", en: "You are on the default branch. Create a new branch and commit before opening a PR.", de: "Sie befinden sich im Standard-Branch. Erstellen Sie vor dem PR einen neuen Branch und committen Sie.", ru: "Вы в основной ветке. Для PR создайте новую ветку и сделайте коммит.", ar: "أنت على الفرع الافتراضي. أنشئ فرعًا جديدًا وأجرِ commit قبل فتح PR.", es: "Estás en la rama predeterminada. Crea una rama nueva y haz commit antes del PR.", fr: "Vous êtes sur la branche par défaut. Créez une branche et commitez avant la PR.", az: "Siz əsas budaqdasınız. PR üçün əvvəlcə yeni budaq yaradıb commit edin.",
  },
  prExists: {
    tr: "Bu dal için zaten açık bir PR var.", en: "An open PR already exists for this branch.", de: "Für diesen Branch existiert bereits ein offener PR.", ru: "Для этой ветки уже есть открытый PR.", ar: "يوجد طلب دمج مفتوح لهذا الفرع بالفعل.", es: "Ya existe un PR abierto para esta rama.", fr: "Une PR est déjà ouverte pour cette branche.", az: "Bu budaq üçün artıq açıq PR var.",
  },
  pubTitle: {
    tr: "GitHub’da yayınla", en: "Publish to GitHub", de: "Auf GitHub veröffentlichen", ru: "Опубликовать на GitHub", ar: "نشر على GitHub", es: "Publicar en GitHub", fr: "Publier sur GitHub", az: "GitHub-da yayımla",
  },
  pubName: {
    tr: "Depo adı", en: "Repository name", de: "Repository-Name", ru: "Имя репозитория", ar: "اسم المستودع", es: "Nombre del repositorio", fr: "Nom du dépôt", az: "Depo adı",
  },
  pubPrivate: {
    tr: "Özel depo", en: "Private repository", de: "Privates Repository", ru: "Приватный репозиторий", ar: "مستودع خاص", es: "Repositorio privado", fr: "Dépôt privé", az: "Gizli depo",
  },
  pubSubmit: {
    tr: "Yayınla", en: "Publish", de: "Veröffentlichen", ru: "Опубликовать", ar: "نشر", es: "Publicar", fr: "Publier", az: "Yayımla",
  },
  pubDone: {
    tr: "Depo GitHub’da yayınlandı.", en: "Repository published on GitHub.", de: "Repository auf GitHub veröffentlicht.", ru: "Репозиторий опубликован на GitHub.", ar: "تم نشر المستودع على GitHub.", es: "Repositorio publicado en GitHub.", fr: "Dépôt publié sur GitHub.", az: "Depo GitHub-da yayımlandı.",
  },
  pubNoCommits: {
    tr: "Yayınlamadan önce en az bir commit oluşturun.", en: "Create at least one commit before publishing.", de: "Erstellen Sie vor dem Veröffentlichen mindestens einen Commit.", ru: "Перед публикацией создайте хотя бы один коммит.", ar: "أنشئ commit واحدًا على الأقل قبل النشر.", es: "Crea al menos un commit antes de publicar.", fr: "Créez au moins un commit avant de publier.", az: "Yayımlamazdan əvvəl ən azı bir commit yaradın.",
  },
  pubExists: {
    tr: "Bu adla bir depo zaten var.", en: "A repository with this name already exists.", de: "Ein Repository mit diesem Namen existiert bereits.", ru: "Репозиторий с таким именем уже существует.", ar: "يوجد مستودع بهذا الاسم بالفعل.", es: "Ya existe un repositorio con este nombre.", fr: "Un dépôt portant ce nom existe déjà.", az: "Bu adda depo artıq mövcuddur.",
  },
  welStart: {
    tr: "Başlangıç", en: "Start", de: "Start", ru: "Начало", ar: "البدء", es: "Inicio", fr: "Démarrer", az: "Başlanğıc",
  },
  welConnected: {
    tr: "GitHub bağlı: @{login}", en: "GitHub connected: @{login}", de: "GitHub verbunden: @{login}", ru: "GitHub подключён: @{login}", ar: "GitHub متصل: @{login}", es: "GitHub conectado: @{login}", fr: "GitHub connecté : @{login}", az: "GitHub bağlıdır: @{login}",
  },
  welRecent: {
    tr: "Son açılanlar", en: "Recent", de: "Zuletzt geöffnet", ru: "Недавние", ar: "الأخيرة", es: "Recientes", fr: "Récents", az: "Son açılanlar",
  },
  welNoRecent: {
    tr: "Henüz son açılan klasör yok.", en: "No recent folders yet.", de: "Noch keine zuletzt geöffneten Ordner.", ru: "Недавних папок пока нет.", ar: "لا توجد مجلدات حديثة بعد.", es: "Aún no hay carpetas recientes.", fr: "Aucun dossier récent pour l’instant.", az: "Hələ son açılan qovluq yoxdur.",
  },
  welWalkthroughs: {
    tr: "Keşfet", en: "Explore", de: "Entdecken", ru: "Обзор", ar: "استكشاف", es: "Explorar", fr: "Découvrir", az: "Kəşf et",
  },
  welGitTitle: {
    tr: "Git ve GitHub ile çalış", en: "Work with Git and GitHub", de: "Mit Git und GitHub arbeiten", ru: "Работа с Git и GitHub", ar: "العمل مع Git وGitHub", es: "Trabaja con Git y GitHub", fr: "Travaillez avec Git et GitHub", az: "Git və GitHub ilə işlə",
  },
  welGitDesc: {
    tr: "Hesabını bağla; değişiklikleri sahnele, commit et, eşzamanla, PR aç.", en: "Connect your account; stage, commit, sync and open pull requests.", de: "Konto verbinden; stagen, committen, synchronisieren und Pull Requests öffnen.", ru: "Подключите аккаунт; индексируйте, коммитьте, синхронизируйте и открывайте PR.", ar: "اربط حسابك؛ جهّز وأنشئ commit وزامن وافتح طلبات الدمج.", es: "Conecta tu cuenta; prepara, haz commit, sincroniza y abre pull requests.", fr: "Connectez votre compte ; indexez, commitez, synchronisez et ouvrez des PR.", az: "Hesabınızı bağlayın; hazırlayın, commit edin, sinxronlaşdırın, PR açın.",
  },
  welAiTitle: {
    tr: "Yapay zekâ asistanı", en: "AI assistant", de: "KI-Assistent", ru: "ИИ-ассистент", ar: "مساعد الذكاء الاصطناعي", es: "Asistente de IA", fr: "Assistant IA", az: "Süni intellekt köməkçisi",
  },
  welAiDesc: {
    tr: "Kodunu açıkla, hata bul, optimize et.", en: "Explain code, find bugs, optimize.", de: "Code erklären, Fehler finden, optimieren.", ru: "Объясняйте код, ищите ошибки, оптимизируйте.", ar: "اشرح الكود واعثر على الأخطاء وحسّنه.", es: "Explica código, encuentra errores y optimiza.", fr: "Expliquez le code, trouvez les bugs, optimisez.", az: "Kodu izah et, xəta tap, optimallaşdır.",
  },
  welTermTitle: {
    tr: "Entegre terminal", en: "Integrated terminal", de: "Integriertes Terminal", ru: "Встроенный терминал", ar: "الطرفية المدمجة", es: "Terminal integrada", fr: "Terminal intégré", az: "Daxili terminal",
  },
  welTermDesc: {
    tr: "PowerShell ve CMD, renkli çıktı ve canlı klasör istemi.", en: "PowerShell and CMD with color output and a live directory prompt.", de: "PowerShell und CMD mit Farbausgabe und aktuellem Verzeichnis-Prompt.", ru: "PowerShell и CMD с цветным выводом и актуальным приглашением каталога.", ar: "PowerShell وCMD بمخرجات ملونة ومؤشر مجلد مباشر.", es: "PowerShell y CMD con salida en color y prompt de directorio en vivo.", fr: "PowerShell et CMD avec sortie colorée et invite de dossier en direct.", az: "PowerShell və CMD, rəngli çıxış və canlı qovluq sətri.",
  },
  welShowOnStartup: {
    tr: "Açılışta karşılama sayfasını göster", en: "Show welcome page on startup", de: "Willkommensseite beim Start anzeigen", ru: "Показывать приветствие при запуске", ar: "إظهار صفحة الترحيب عند البدء", es: "Mostrar la página de bienvenida al iniciar", fr: "Afficher la page d’accueil au démarrage", az: "Açılışda xoş gəlmisiniz səhifəsini göstər",
  },
  welTips: {
    tr: "İpuçları", en: "Tips", de: "Tipps", ru: "Советы", ar: "نصائح", es: "Consejos", fr: "Astuces", az: "Məsləhətlər",
  },
  welTipQuickOpen: {
    tr: "Dosyaya git", en: "Go to file", de: "Zu Datei gehen", ru: "Перейти к файлу", ar: "الانتقال إلى ملف", es: "Ir al archivo", fr: "Aller au fichier", az: "Fayla keç",
  },
  welTipPalette: {
    tr: "Komut paleti", en: "Command palette", de: "Befehlspalette", ru: "Палитра команд", ar: "لوحة الأوامر", es: "Paleta de comandos", fr: "Palette de commandes", az: "Əmr paleti",
  },
  welTipSearch: {
    tr: "Projede ara", en: "Search in project", de: "Im Projekt suchen", ru: "Поиск по проекту", ar: "البحث في المشروع", es: "Buscar en el proyecto", fr: "Rechercher dans le projet", az: "Layihədə axtar",
  },
  welTipAi: {
    tr: "Yapay zekâ asistanı", en: "AI assistant", de: "KI-Assistent", ru: "ИИ-ассистент", ar: "مساعد الذكاء الاصطناعي", es: "Asistente de IA", fr: "Assistant IA", az: "Süni intellekt köməkçisi",
  },
  welTipTerminal: {
    tr: "Terminali aç/kapat", en: "Toggle terminal", de: "Terminal umschalten", ru: "Показать/скрыть терминал", ar: "تبديل الطرفية", es: "Mostrar/ocultar terminal", fr: "Afficher/masquer le terminal", az: "Terminalı aç/bağla",
  },
  welTipSettings: {
    tr: "Ayarlar", en: "Settings", de: "Einstellungen", ru: "Настройки", ar: "الإعدادات", es: "Ajustes", fr: "Paramètres", az: "Ayarlar",
  },
  setCatAppearance: {
    tr: "Görünüm", en: "Appearance", de: "Darstellung", ru: "Внешний вид", ar: "المظهر", es: "Apariencia", fr: "Apparence", az: "Görünüş",
  },
  setCatEditor: {
    tr: "Editör", en: "Editor", de: "Editor", ru: "Редактор", ar: "المحرر", es: "Editor", fr: "Éditeur", az: "Redaktor",
  },
  setCatFiles: {
    tr: "Dosyalar ve kayıt", en: "Files & saving", de: "Dateien & Speichern", ru: "Файлы и сохранение", ar: "الملفات والحفظ", es: "Archivos y guardado", fr: "Fichiers et enregistrement", az: "Fayllar və yadda saxlama",
  },
  setCatTerminal: {
    tr: "Terminal", en: "Terminal", de: "Terminal", ru: "Терминал", ar: "الطرفية", es: "Terminal", fr: "Terminal", az: "Terminal",
  },
  setCatGit: {
    tr: "Git ve GitHub", en: "Git & GitHub", de: "Git & GitHub", ru: "Git и GitHub", ar: "Git وGitHub", es: "Git y GitHub", fr: "Git et GitHub", az: "Git və GitHub",
  },
  setCatCollab: {
    tr: "Ortak düzenleme", en: "Collaboration", de: "Zusammenarbeit", ru: "Совместная работа", ar: "التحرير المشترك", es: "Colaboración", fr: "Collaboration", az: "Birgə redaktə",
  },
  setCatShortcuts: {
    tr: "Klavye kısayolları", en: "Keyboard shortcuts", de: "Tastenkürzel", ru: "Горячие клавиши", ar: "اختصارات لوحة المفاتيح", es: "Atajos de teclado", fr: "Raccourcis clavier", az: "Klaviatura qısayolları",
  },
  setCatAbout: {
    tr: "Hakkında ve yedek", en: "About & backup", de: "Info & Sicherung", ru: "О программе и резервная копия", ar: "حول والنسخ الاحتياطي", es: "Acerca de y copia", fr: "À propos et sauvegarde", az: "Haqqında və ehtiyat",
  },
  setSearch: {
    tr: "Ayarlarda ara...", en: "Search settings...", de: "Einstellungen durchsuchen...", ru: "Поиск в настройках...", ar: "ابحث في الإعدادات...", es: "Buscar en ajustes...", fr: "Rechercher dans les paramètres...", az: "Parametrlərdə axtar...",
  },
  setClearSearch: {
    tr: "Aramayı temizle", en: "Clear search", de: "Suche löschen", ru: "Очистить поиск", ar: "مسح البحث", es: "Borrar búsqueda", fr: "Effacer la recherche", az: "Axtarışı təmizlə",
  },
  setAll: {
    tr: "Tümü", en: "All", de: "Alle", ru: "Все", ar: "الكل", es: "Todo", fr: "Tout", az: "Hamısı",
  },
  setNoResultsHint: {
    tr: "Daha kısa ya da farklı bir kelime dene.", en: "Try a shorter or different word.", de: "Versuche ein kürzeres oder anderes Wort.", ru: "Попробуй более короткое или другое слово.", ar: "جرّب كلمة أقصر أو مختلفة.", es: "Prueba con una palabra más corta o distinta.", fr: "Essaie un mot plus court ou différent.", az: "Daha qısa və ya fərqli bir söz sına.",
  },
  setNoResults: {
    tr: "Eşleşen ayar yok.", en: "No matching settings.", de: "Keine passenden Einstellungen.", ru: "Подходящих настроек нет.", ar: "لا توجد إعدادات مطابقة.", es: "No hay ajustes que coincidan.", fr: "Aucun paramètre correspondant.", az: "Uyğun parametr yoxdur.",
  },
  setModified: {
    tr: "Varsayılandan farklı", en: "Modified from default", de: "Vom Standard abweichend", ru: "Отличается от значения по умолчанию", ar: "تم تغييره عن الافتراضي", es: "Modificado respecto al valor por defecto", fr: "Modifié par rapport au défaut", az: "Standartdan fərqlidir",
  },
  setResetOne: {
    tr: "Varsayılana döndür", en: "Reset to default", de: "Auf Standard zurücksetzen", ru: "Сбросить по умолчанию", ar: "إعادة إلى الافتراضي", es: "Restablecer valor", fr: "Rétablir la valeur par défaut", az: "Standarta qaytar",
  },
  setResetAll: {
    tr: "Tüm ayarları sıfırla", en: "Reset all settings", de: "Alle Einstellungen zurücksetzen", ru: "Сбросить все настройки", ar: "إعادة تعيين كل الإعدادات", es: "Restablecer todos los ajustes", fr: "Réinitialiser tous les paramètres", az: "Bütün parametrləri sıfırla",
  },
  setExport: {
    tr: "Ayarları dışa aktar", en: "Export settings", de: "Einstellungen exportieren", ru: "Экспорт настроек", ar: "تصدير الإعدادات", es: "Exportar ajustes", fr: "Exporter les paramètres", az: "Parametrləri ixrac et",
  },
  setImport: {
    tr: "Ayarları içe aktar", en: "Import settings", de: "Einstellungen importieren", ru: "Импорт настроек", ar: "استيراد الإعدادات", es: "Importar ajustes", fr: "Importer les paramètres", az: "Parametrləri idxal et",
  },
  setImportDone: {
    tr: "Ayarlar içe aktarıldı.", en: "Settings imported.", de: "Einstellungen importiert.", ru: "Настройки импортированы.", ar: "تم استيراد الإعدادات.", es: "Ajustes importados.", fr: "Paramètres importés.", az: "Parametrlər idxal edildi.",
  },
  setImportFailed: {
    tr: "Dosya geçerli bir ayar dosyası değil.", en: "The file is not a valid settings file.", de: "Die Datei ist keine gültige Einstellungsdatei.", ru: "Файл не является допустимым файлом настроек.", ar: "الملف ليس ملف إعدادات صالحًا.", es: "El archivo no es un archivo de ajustes válido.", fr: "Le fichier n’est pas un fichier de paramètres valide.", az: "Fayl etibarlı parametr faylı deyil.",
  },
  setAutoSaved: {
    tr: "Değişiklikler anında uygulanır ve bu cihazda otomatik kaydedilir.", en: "Changes apply instantly and are saved automatically on this device.", de: "Änderungen werden sofort angewendet und automatisch auf diesem Gerät gespeichert.", ru: "Изменения применяются сразу и автоматически сохраняются на этом устройстве.", ar: "تُطبَّق التغييرات فورًا وتُحفظ تلقائيًا على هذا الجهاز.", es: "Los cambios se aplican al instante y se guardan automáticamente en este dispositivo.", fr: "Les changements s’appliquent instantanément et sont enregistrés automatiquement sur cet appareil.", az: "Dəyişikliklər dərhal tətbiq olunur və bu cihazda avtomatik saxlanılır.",
  },
  setClose: {
    tr: "Ayarları kapat", en: "Close settings", de: "Einstellungen schließen", ru: "Закрыть настройки", ar: "إغلاق الإعدادات", es: "Cerrar ajustes", fr: "Fermer les paramètres", az: "Parametrləri bağla",
  },
  setPreview: {
    tr: "Önizleme", en: "Preview", de: "Vorschau", ru: "Предпросмотр", ar: "معاينة", es: "Vista previa", fr: "Aperçu", az: "Önizləmə",
  },
  setCollabUrlInvalid: {
    tr: "Adres wss:// ile başlamalı (yerel test için ws://localhost).", en: "The address must start with wss:// (ws://localhost for local testing).", de: "Die Adresse muss mit wss:// beginnen (ws://localhost für lokale Tests).", ru: "Адрес должен начинаться с wss:// (ws://localhost для локальных тестов).", ar: "يجب أن يبدأ العنوان بـ wss:// (ws://localhost للاختبار المحلي).", es: "La dirección debe empezar por wss:// (ws://localhost para pruebas locales).", fr: "L’adresse doit commencer par wss:// (ws://localhost pour les tests locaux).", az: "Ünvan wss:// ilə başlamalıdır (yerli test üçün ws://localhost).",
  },
  optDark: {
    tr: "Koyu", en: "Dark", de: "Dunkel", ru: "Тёмная", ar: "داكن", es: "Oscuro", fr: "Sombre", az: "Tünd",
  },
  optLight: {
    tr: "Açık", en: "Light", de: "Hell", ru: "Светлая", ar: "فاتح", es: "Claro", fr: "Clair", az: "Açıq",
  },
  optSystem: {
    tr: "Sistem", en: "System", de: "System", ru: "Системная", ar: "النظام", es: "Sistema", fr: "Système", az: "Sistem",
  },
  optOff: {
    tr: "Kapalı", en: "Off", de: "Aus", ru: "Выкл.", ar: "متوقف", es: "Desactivado", fr: "Désactivé", az: "Söndürülü",
  },
  optOn: {
    tr: "Açık", en: "On", de: "An", ru: "Вкл.", ar: "مفعّل", es: "Activado", fr: "Activé", az: "Aktiv",
  },
} satisfies Record<string, Dict>;

export type ThemeTextKey = keyof typeof THEME_TEXT | MoreKey | OptsKey;

registerTexts(THEME_TEXT);
