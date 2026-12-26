// AI paneli ve Ayarlar'a ait arayüz metinleri (8 dil). Ana pakette değil, bu bölümlerle birlikte gecikmeli yüklenir (paket bütçesi).
// Modül yüklenince kendini t() kaydına ekler; kullanan bileşenler bu dosyayı içe aktarmalıdır.
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const AI_TEXT = {
  optAuto: {
    tr: "Otomatik", en: "Automatic", de: "Automatisch", ru: "Автоматически", ar: "تلقائي", es: "Automático", fr: "Automatique", az: "Avtomatik",
  },
  optAiAsk: {
    tr: "Sohbet", en: "Chat", de: "Chat", ru: "Чат", ar: "محادثة", es: "Chat", fr: "Chat", az: "Söhbət",
  },
  optAiAgent: {
    tr: "Ajan", en: "Agent", de: "Agent", ru: "Агент", ar: "وكيل", es: "Agente", fr: "Agent", az: "Agent",
  },
  set_aiDefaultMode: {
    tr: "Varsayılan mod", en: "Default mode", de: "Standardmodus", ru: "Режим по умолчанию", ar: "الوضع الافتراضي", es: "Modo predeterminado", fr: "Mode par défaut", az: "Standart rejim",
  },
  set_aiIncludeContext: {
    tr: "Açık dosyayı bağlam olarak gönder", en: "Send the open file as context", de: "Geöffnete Datei als Kontext senden", ru: "Отправлять открытый файл как контекст", ar: "إرسال الملف المفتوح كسياق", es: "Enviar el archivo abierto como contexto", fr: "Envoyer le fichier ouvert comme contexte", az: "Açıq faylı kontekst kimi göndər",
  },
  setDesc_aiIncludeContext: {
    tr: "Seçili kod (yoksa dosyanın başı) her mesajla sağlayıcıya gider. Kapatırsan yalnız yazdığın metin gider.", en: "The selected code (or the start of the file) goes to the provider with each message. If off, only what you type is sent.", de: "Der markierte Code (sonst der Dateianfang) wird mit jeder Nachricht gesendet. Aus: nur dein Text.", ru: "Выделенный код (или начало файла) уходит с каждым сообщением. Если выключено — только твой текст.", ar: "يُرسل الكود المحدد (أو بداية الملف) مع كل رسالة. عند الإيقاف يُرسل نصك فقط.", es: "El código seleccionado (o el inicio del archivo) se envía con cada mensaje. Si lo desactivas, solo lo que escribes.", fr: "Le code sélectionné (ou le début du fichier) part avec chaque message. Désactivé : seulement ton texte.", az: "Seçilmiş kod (yoxsa faylın başı) hər mesajla göndərilir. Söndürsən yalnız yazdığın mətn gedər.",
  },
  set_aiAllowCommands: {
    tr: "Ajan komut çalıştırabilsin", en: "Let the agent run commands", de: "Agent darf Befehle ausführen", ru: "Разрешить агенту запускать команды", ar: "السماح للوكيل بتشغيل الأوامر", es: "Permitir que el agente ejecute comandos", fr: "Autoriser l’agent à exécuter des commandes", az: "Agent komanda işlədə bilsin",
  },
  setDesc_aiAllowCommands: {
    tr: "Her komut çalışmadan önce onayına sunulur.", en: "Every command is shown for your approval before it runs.", de: "Jeder Befehl wird vor der Ausführung zur Genehmigung angezeigt.", ru: "Каждая команда показывается на подтверждение перед запуском.", ar: "يُعرض كل أمر للموافقة قبل تشغيله.", es: "Cada comando se muestra para tu aprobación antes de ejecutarse.", fr: "Chaque commande t’est soumise avant son exécution.", az: "Hər komanda işləməzdən əvvəl təsdiqinə təqdim olunur.",
  },
  set_aiCompletion: {
    tr: "AI kod tamamlama (hayalet metin)", en: "AI code completion (ghost text)", de: "KI-Codevervollständigung (Geistertext)", ru: "ИИ-автодополнение кода (призрачный текст)", ar: "إكمال الشيفرة بالذكاء الاصطناعي (نص شبحي)", es: "Autocompletado de código con IA (texto fantasma)", fr: "Complétion de code par IA (texte fantôme)", az: "AI kod tamamlama (kölgə mətn)",
  },
  setDesc_aiCompletion: {
    tr: "Yazarken imlecin sonrasını gri öneri olarak tamamlar; Tab ile kabul, Esc ile reddedersin. İmleç çevresindeki kod yalnız bu bilgisayardaki Ollama'ya (qwen2.5-coder:7b, 127.0.0.1) gider, üçüncü tarafa veya yurt dışına çıkmaz; kaydedilmez. .env ve anahtar dosyaları gönderilmez. Model kurulu değilse çalışmaz.", en: "Completes what you are typing as grey ghost text; Tab accepts, Esc dismisses. The code around the cursor goes only to Ollama on this computer (qwen2.5-coder:7b, 127.0.0.1), never to a third party or abroad, and is not stored. .env and key files are never sent. Does nothing if the model is not installed.", de: "Vervollständigt beim Tippen als graue Vorschau; Tab übernimmt, Esc verwirft. Der Code um den Cursor geht nur an Ollama auf diesem Computer (qwen2.5-coder:7b, 127.0.0.1), nie an Dritte oder ins Ausland, und wird nicht gespeichert. .env- und Schlüsseldateien werden nie gesendet. Ohne installiertes Modell passiert nichts.", ru: "Дополняет вводимый код серым текстом; Tab принимает, Esc отклоняет. Код вокруг курсора отправляется только в Ollama на этом компьютере (qwen2.5-coder:7b, 127.0.0.1), не третьим лицам и не за границу, и не сохраняется. Файлы .env и ключи не отправляются. Без установленной модели ничего не происходит.", ar: "يُكمل ما تكتبه كنص رمادي؛ Tab للقبول وEsc للرفض. تذهب الشيفرة حول المؤشر فقط إلى Ollama على هذا الحاسوب (qwen2.5-coder:7b، 127.0.0.1) ولا تصل إلى طرف ثالث أو خارج البلد ولا تُخزَّن. لا تُرسل ملفات .env والمفاتيح. لا يعمل إن لم يكن النموذج مثبّتاً.", es: "Completa lo que escribes como texto gris; Tab acepta, Esc descarta. El código alrededor del cursor va solo a Ollama en este equipo (qwen2.5-coder:7b, 127.0.0.1), nunca a terceros ni al extranjero, y no se guarda. Los archivos .env y de claves no se envían. No hace nada si el modelo no está instalado.", fr: "Complète ce que tu tapes en texte grisé ; Tab accepte, Échap refuse. Le code autour du curseur va uniquement à Ollama sur cet ordinateur (qwen2.5-coder:7b, 127.0.0.1), jamais à un tiers ni à l’étranger, et n’est pas conservé. Les fichiers .env et de clés ne sont jamais envoyés. Sans le modèle installé, rien ne se passe.", az: "Yazdıqca gələcəyi boz mətn kimi tamamlayır; Tab qəbul, Esc rədd. Kursor ətrafındakı kod yalnız bu kompüterdəki Ollama-ya (qwen2.5-coder:7b, 127.0.0.1) gedir, üçüncü tərəfə və ya xaricə çıxmır, saxlanmır. .env və açar faylları göndərilmir. Model quraşdırılmayıbsa işləmir.",
  },
  set_aiCompletionDelay: {
    tr: "Tamamlama süresi", en: "Completion time", de: "Vervollständigungszeit", ru: "Время автодополнения", ar: "زمن الإكمال", es: "Tiempo de autocompletado", fr: "Temps de complétion", az: "Tamamlama müddəti",
  },
  setDesc_aiCompletionDelay: {
    tr: "Yazmayı bıraktıktan sonra önerinin (önizleme) görünmesi için geçen süre. Seçtiğin modelden bağımsızdır: model daha hızlıysa öneri bu süre dolana kadar bekletilir, daha yavaşsa hazır olunca görünür. Alt+\ ile elle tetiklemede beklenmez.", en: "How long after you stop typing the suggestion (preview) appears. It does not depend on the model you picked: if the model is faster the suggestion is held until this time passes, if slower it appears when ready. Not applied when triggered manually with Alt+\.", de: "Wie lange nach dem letzten Tastendruck die Vorschau erscheint. Unabhängig vom gewählten Modell: Ist das Modell schneller, wird der Vorschlag bis zum Ablauf der Zeit zurückgehalten, ist es langsamer, erscheint er, sobald er fertig ist. Bei manuellem Auslösen mit Alt+\ entfällt die Wartezeit.", ru: "Через сколько после остановки ввода появляется подсказка (предпросмотр). Не зависит от выбранной модели: если модель быстрее, подсказка ждёт окончания этого времени, если медленнее — появляется по готовности. При ручном вызове Alt+\ не ждёт.", ar: "المدة بعد التوقف عن الكتابة حتى يظهر الاقتراح (المعاينة). لا تعتمد على النموذج المختار: إن كان النموذج أسرع يُحتجز الاقتراح حتى انتهاء المدة، وإن كان أبطأ يظهر عند جاهزيته. لا تُطبَّق عند التشغيل اليدوي بـ Alt+\.", es: "Cuánto tarda en aparecer la sugerencia (vista previa) tras dejar de escribir. No depende del modelo elegido: si el modelo es más rápido se retiene hasta cumplir el tiempo, si es más lento aparece al estar lista. No se aplica al activarla a mano con Alt+\.", fr: "Délai après l’arrêt de la saisie avant l’apparition de la suggestion (aperçu). Indépendant du modèle choisi : si le modèle est plus rapide, la suggestion est retenue jusqu’à ce délai, sinon elle apparaît dès qu’elle est prête. Sans attente avec le déclenchement manuel Alt+\.", az: "Yazmağı dayandırdıqdan sonra təklifin (önizləmənin) görünməsi üçün keçən müddət. Seçdiyin modeldən asılı deyil: model daha sürətlidirsə təklif bu müddət bitənə qədər saxlanır, yavaşdırsa hazır olanda görünür. Alt+\ ilə əl ilə işə salanda gözlənilmir.",
  },
  set_aiMaxTokens: {
    tr: "En çok yanıt uzunluğu (token)", en: "Max response length (tokens)", de: "Max. Antwortlänge (Token)", ru: "Макс. длина ответа (токены)", ar: "أقصى طول للرد (رموز)", es: "Longitud máxima de respuesta (tokens)", fr: "Longueur max. de réponse (tokens)", az: "Maks. cavab uzunluğu (token)",
  },
  aiSessions: {
    tr: "Sohbetler", en: "Chats", de: "Chats", ru: "Чаты", ar: "المحادثات", es: "Chats", fr: "Chats", az: "Söhbətlər",
  },
  aiNewSession: {
    tr: "Yeni sohbet", en: "New chat", de: "Neuer Chat", ru: "Новый чат", ar: "محادثة جديدة", es: "Nuevo chat", fr: "Nouveau chat", az: "Yeni söhbət",
  },
  aiDeleteSession: {
    tr: "Sohbeti sil", en: "Delete chat", de: "Chat löschen", ru: "Удалить чат", ar: "حذف المحادثة", es: "Eliminar chat", fr: "Supprimer le chat", az: "Söhbəti sil",
  },
  aiOpenSettings: {
    tr: "Yapay zekâ ayarları", en: "AI settings", de: "KI-Einstellungen", ru: "Настройки ИИ", ar: "إعدادات الذكاء الاصطناعي", es: "Ajustes de IA", fr: "Paramètres IA", az: "Süni intellekt ayarları",
  },
  aiModeAsk: {
    tr: "Sohbet", en: "Chat", de: "Chat", ru: "Чат", ar: "محادثة", es: "Chat", fr: "Chat", az: "Söhbət",
  },
  aiModeAgent: {
    tr: "Ajan", en: "Agent", de: "Agent", ru: "Агент", ar: "وكيل", es: "Agente", fr: "Agent", az: "Agent",
  },
  aiWelcome: {
    tr: "Merhaba! Kodunu açıklayabilir, hata bulabilir, refactor edebilir; Ajan modunda projeni okuyup dosyaları düzenleyebilirim. Görsel ekleyebilir, mikrofonla konuşabilirsin. Ctrl+Shift+L ile beni aç.", en: "Hi! I can explain code, find bugs and refactor; in Agent mode I can read your project and edit files. You can attach images and talk with the mic. Open me with Ctrl+Shift+L.", de: "Hallo! Ich kann Code erklären, Fehler finden und refaktorieren; im Agent-Modus lese ich dein Projekt und bearbeite Dateien. Du kannst Bilder anhängen und per Mikrofon sprechen. Öffne mich mit Strg+Umschalt+L.", ru: "Привет! Я объясню код, найду ошибки и сделаю рефакторинг; в режиме агента читаю проект и правлю файлы. Можно прикреплять изображения и говорить в микрофон. Открой меня через Ctrl+Shift+L.", ar: "مرحباً! يمكنني شرح الكود وإيجاد الأخطاء وإعادة الهيكلة؛ وفي وضع الوكيل أقرأ مشروعك وأعدّل الملفات. يمكنك إرفاق صور والتحدث بالميكروفون. افتحني بـ Ctrl+Shift+L.", es: "¡Hola! Puedo explicar código, encontrar errores y refactorizar; en modo Agente leo tu proyecto y edito archivos. Puedes adjuntar imágenes y hablar con el micrófono. Ábreme con Ctrl+Shift+L.", fr: "Salut ! Je peux expliquer du code, trouver des bugs et refactoriser ; en mode Agent, je lis ton projet et modifie des fichiers. Tu peux joindre des images et parler au micro. Ouvre-moi avec Ctrl+Shift+L.", az: "Salam! Kodu izah edə, xəta tapa, refaktor edə bilərəm; Agent rejimində layihəni oxuyub faylları redaktə edirəm. Şəkil əlavə edə, mikrofonla danışa bilərsən. Ctrl+Shift+L ilə aç.",
  },
  aiQuickExplain: {
    tr: "Açıkla", en: "Explain", de: "Erklären", ru: "Объяснить", ar: "اشرح", es: "Explicar", fr: "Expliquer", az: "İzah et",
  },
  aiQuickBugs: {
    tr: "Hata bul", en: "Find bugs", de: "Fehler finden", ru: "Найти ошибки", ar: "ابحث عن أخطاء", es: "Buscar errores", fr: "Trouver des bugs", az: "Xəta tap",
  },
  aiQuickRefactor: {
    tr: "Refactor", en: "Refactor", de: "Refaktorieren", ru: "Рефакторинг", ar: "إعادة هيكلة", es: "Refactorizar", fr: "Refactoriser", az: "Refaktor",
  },
  aiQuickTests: {
    tr: "Test yaz", en: "Write tests", de: "Tests schreiben", ru: "Написать тесты", ar: "اكتب اختبارات", es: "Escribir pruebas", fr: "Écrire des tests", az: "Test yaz",
  },
  aiEmptyTitle: {
    tr: "Sıradaki hamle ne?", en: "What’s the move?", de: "Was ist der nächste Schritt?", ru: "Что дальше?", ar: "ما الخطوة التالية؟", es: "¿Cuál es el siguiente paso?", fr: "Quelle est la suite ?", az: "Növbəti addım nədir?",
  },
  aiPlaceholderIdea: {
    tr: "Fikrini yaz", en: "Pitch your idea", de: "Beschreibe deine Idee", ru: "Расскажи свою идею", ar: "اكتب فكرتك", es: "Cuéntanos tu idea", fr: "Décris ton idée", az: "Fikrini yaz",
  },
  aiEditorWindow: {
    tr: "Editör penceresi", en: "Editor window", de: "Editor-Fenster", ru: "Окно редактора", ar: "نافذة المحرر", es: "Ventana del editor", fr: "Fenêtre de l’éditeur", az: "Redaktor pəncərəsi",
  },
  aiThisComputer: {
    tr: "Bu bilgisayar", en: "This Computer", de: "Dieser Computer", ru: "Этот компьютер", ar: "هذا الكمبيوتر", es: "Este equipo", fr: "Cet ordinateur", az: "Bu kompüter",
  },
  aiLocPick: {
    tr: "Klasör seç…", en: "Choose folder…", de: "Ordner wählen…", ru: "Выбрать папку…", ar: "اختيار مجلد…", es: "Elegir carpeta…", fr: "Choisir un dossier…", az: "Qovluq seç…",
  },
  aiLocRecent: {
    tr: "Son klasörler", en: "Recent folders", de: "Zuletzt geöffnet", ru: "Недавние папки", ar: "المجلدات الأخيرة", es: "Carpetas recientes", fr: "Dossiers récents", az: "Son qovluqlar",
  },
  aiLocRemote: {
    tr: "SSH ile uzak sunucuya bağlan…", en: "Connect to remote over SSH…", de: "Per SSH mit Server verbinden…", ru: "Подключиться по SSH…", ar: "الاتصال بخادم بعيد عبر SSH…", es: "Conectar por SSH…", fr: "Se connecter en SSH…", az: "SSH ilə uzaq serverə qoşul…",
  },
  aiLocNone: {
    tr: "Klasör seçilmedi", en: "No folder", de: "Kein Ordner", ru: "Папка не выбрана", ar: "لم يتم اختيار مجلد", es: "Sin carpeta", fr: "Aucun dossier", az: "Qovluq seçilməyib",
  },
  aiEnvCloud: {
    tr: "Bulut (GitHub Codespaces)", en: "Cloud (GitHub Codespaces)", de: "Cloud (GitHub Codespaces)", ru: "Облако (GitHub Codespaces)", ar: "السحابة (GitHub Codespaces)", es: "Nube (GitHub Codespaces)", fr: "Cloud (GitHub Codespaces)", az: "Bulud (GitHub Codespaces)",
  },
  aiEnvGithub: {
    tr: "GitHub ortamı (github.dev)", en: "GitHub environment (github.dev)", de: "GitHub-Umgebung (github.dev)", ru: "Среда GitHub (github.dev)", ar: "بيئة GitHub (github.dev)", es: "Entorno de GitHub (github.dev)", fr: "Environnement GitHub (github.dev)", az: "GitHub mühiti (github.dev)",
  },
  aiEnvManage: {
    tr: "Uzak ortamları yönet…", en: "Manage remote environments…", de: "Remote-Umgebungen verwalten…", ru: "Управление удалёнными средами…", ar: "إدارة البيئات البعيدة…", es: "Administrar entornos remotos…", fr: "Gérer les environnements distants…", az: "Uzaq mühitləri idarə et…",
  },
  aiPlaceholderAsk: {
    tr: "Bir şey sor… (/ komutlar, Enter gönderir)", en: "Ask something… (/ commands, Enter sends)", de: "Frag etwas… (/ Befehle, Enter sendet)", ru: "Спроси что-нибудь… (/ команды, Enter — отправить)", ar: "اسأل شيئاً… (/ أوامر، Enter للإرسال)", es: "Pregunta algo… (/ comandos, Enter envía)", fr: "Pose une question… (/ commandes, Entrée envoie)", az: "Nəsə soruş… (/ komandalar, Enter göndərir)",
  },
  aiPlaceholderAgent: {
    tr: "Ajana bir görev ver… (projeyi okur, onayınla düzenler)", en: "Give the agent a task… (reads your project, edits with your approval)", de: "Gib dem Agent eine Aufgabe… (liest dein Projekt, ändert mit deiner Genehmigung)", ru: "Дай агенту задачу… (читает проект, правит с твоего одобрения)", ar: "أعطِ الوكيل مهمة… (يقرأ مشروعك ويعدّل بموافقتك)", es: "Dale una tarea al agente… (lee tu proyecto y edita con tu aprobación)", fr: "Donne une tâche à l’agent… (lit ton projet, modifie avec ton accord)", az: "Agentə tapşırıq ver… (layihəni oxuyur, təsdiqinlə redaktə edir)",
  },
  aiSend: {
    tr: "Gönder", en: "Send", de: "Senden", ru: "Отправить", ar: "إرسال", es: "Enviar", fr: "Envoyer", az: "Göndər",
  },
  aiStop: {
    tr: "Durdur", en: "Stop", de: "Stopp", ru: "Остановить", ar: "إيقاف", es: "Detener", fr: "Arrêter", az: "Dayandır",
  },
  aiAttach: {
    tr: "Görsel ekle (veya yapıştır)", en: "Attach image (or paste)", de: "Bild anhängen (oder einfügen)", ru: "Прикрепить изображение (или вставить)", ar: "إرفاق صورة (أو لصقها)", es: "Adjuntar imagen (o pegar)", fr: "Joindre une image (ou coller)", az: "Şəkil əlavə et (və ya yapışdır)",
  },
  aiMicStart: {
    tr: "Sesli dikte", en: "Voice dictation", de: "Sprachdiktat", ru: "Голосовой ввод", ar: "إملاء صوتي", es: "Dictado por voz", fr: "Dictée vocale", az: "Səsli dikta",
  },
  aiMicStop: {
    tr: "Kaydı bitir", en: "Stop recording", de: "Aufnahme beenden", ru: "Остановить запись", ar: "إنهاء التسجيل", es: "Detener grabación", fr: "Arrêter l’enregistrement", az: "Yazını bitir",
  },
  aiMicDenied: {
    tr: "Mikrofona erişilemedi. Sistem izinlerini kontrol et.", en: "Could not access the microphone. Check system permissions.", de: "Kein Zugriff auf das Mikrofon. Prüfe die Systemberechtigungen.", ru: "Нет доступа к микрофону. Проверь разрешения системы.", ar: "تعذّر الوصول إلى الميكروفون. تحقق من أذونات النظام.", es: "No se pudo acceder al micrófono. Revisa los permisos del sistema.", fr: "Impossible d’accéder au micro. Vérifie les autorisations système.", az: "Mikrofona çatmaq mümkün olmadı. Sistem icazələrini yoxla.",
  },
  aiDesktopOnly: {
    tr: "Yapay zekâ asistanı yalnız masaüstü uygulamasında çalışır (API anahtarı güvenli saklanabilsin diye).", en: "The AI assistant works only in the desktop app (so API keys can be stored safely).", de: "Der KI-Assistent läuft nur in der Desktop-App (damit API-Schlüssel sicher gespeichert werden).", ru: "ИИ-ассистент работает только в настольном приложении (для безопасного хранения ключей).", ar: "يعمل المساعد الذكي في تطبيق سطح المكتب فقط (لحفظ مفاتيح API بأمان).", es: "El asistente de IA solo funciona en la app de escritorio (para guardar las claves de forma segura).", fr: "L’assistant IA ne fonctionne que dans l’app de bureau (pour stocker les clés en sécurité).", az: "Süni intellekt köməkçisi yalnız masaüstü tətbiqdə işləyir (API açarı təhlükəsiz saxlanılsın deyə).",
  },
  aiAgentNeedsFolder: {
    tr: "Ajan modu için önce bir klasör aç.", en: "Open a folder first to use Agent mode.", de: "Öffne zuerst einen Ordner für den Agent-Modus.", ru: "Для режима агента сначала открой папку.", ar: "افتح مجلداً أولاً لاستخدام وضع الوكيل.", es: "Abre primero una carpeta para usar el modo Agente.", fr: "Ouvre d’abord un dossier pour le mode Agent.", az: "Agent rejimi üçün əvvəlcə qovluq aç.",
  },
  aiThinking: {
    tr: "Düşünüyor…", en: "Thinking…", de: "Denkt nach…", ru: "Думаю…", ar: "يفكّر…", es: "Pensando…", fr: "Réflexion…", az: "Düşünür…",
  },
  aiCopy: {
    tr: "Kopyala", en: "Copy", de: "Kopieren", ru: "Копировать", ar: "نسخ", es: "Copiar", fr: "Copier", az: "Kopyala",
  },
  aiCopied: {
    tr: "Kopyalandı", en: "Copied", de: "Kopiert", ru: "Скопировано", ar: "تم النسخ", es: "Copiado", fr: "Copié", az: "Kopyalandı",
  },
  aiInsert: {
    tr: "Editöre ekle", en: "Insert in editor", de: "In Editor einfügen", ru: "Вставить в редактор", ar: "إدراج في المحرر", es: "Insertar en el editor", fr: "Insérer dans l’éditeur", az: "Redaktora əlavə et",
  },
  aiApprovalTitle: {
    tr: "Onay gerekli", en: "Approval needed", de: "Genehmigung erforderlich", ru: "Нужно подтверждение", ar: "مطلوب موافقة", es: "Se requiere aprobación", fr: "Approbation requise", az: "Təsdiq lazımdır",
  },
  aiApprove: {
    tr: "İzin ver", en: "Allow", de: "Erlauben", ru: "Разрешить", ar: "سماح", es: "Permitir", fr: "Autoriser", az: "İcazə ver",
  },
  aiDeny: {
    tr: "Reddet", en: "Deny", de: "Ablehnen", ru: "Отклонить", ar: "رفض", es: "Denegar", fr: "Refuser", az: "Rədd et",
  },
  aiApproveSession: {
    tr: "Bu oturumda bu araca izin ver", en: "Allow this tool for this session", de: "Dieses Werkzeug in dieser Sitzung erlauben", ru: "Разрешить этот инструмент в этой сессии", ar: "السماح بهذه الأداة في هذه الجلسة", es: "Permitir esta herramienta en esta sesión", fr: "Autoriser cet outil pour cette session", az: "Bu sessiyada bu alətə icazə ver",
  },
  aiApproveSessionTip: {
    tr: "Yalnız bu sohbet oturumu ve yalnız bu araç için; bellekte tutulur, uygulama yenilenince ya da kapanınca sıfırlanır. Sunucunun diğer araçlarına geçmez.", en: "Only for this chat session and only this tool; kept in memory and reset when the app reloads or closes. It does not extend to the server’s other tools.", de: "Nur für diese Chat-Sitzung und nur dieses Werkzeug; im Speicher gehalten und beim Neuladen oder Schließen zurückgesetzt. Gilt nicht für andere Werkzeuge des Servers.", ru: "Только для этой сессии чата и только для этого инструмента; хранится в памяти и сбрасывается при перезагрузке или закрытии. На другие инструменты сервера не распространяется.", ar: "لهذه الجلسة وهذه الأداة فقط؛ تُحفظ في الذاكرة وتُمسح عند إعادة التحميل أو الإغلاق. لا تشمل أدوات الخادم الأخرى.", es: "Solo para esta sesión de chat y solo esta herramienta; se guarda en memoria y se borra al recargar o cerrar. No se extiende a otras herramientas del servidor.", fr: "Uniquement pour cette session de chat et cet outil ; gardé en mémoire et réinitialisé au rechargement ou à la fermeture. Ne s’étend pas aux autres outils du serveur.", az: "Yalnız bu söhbət sessiyası və yalnız bu alət üçün; yaddaşda saxlanır, tətbiq yenilənəndə və ya bağlananda sıfırlanır. Serverin digər alətlərinə keçmir.",
  },
  aiApprovedAuto: {
    tr: "Oturum izniyle otomatik onaylandı", en: "Approved automatically by the session permission", de: "Durch die Sitzungsberechtigung automatisch genehmigt", ru: "Одобрено автоматически по разрешению сессии", ar: "تمت الموافقة تلقائيًا بإذن الجلسة", es: "Aprobado automáticamente por el permiso de sesión", fr: "Approuvé automatiquement par l’autorisation de session", az: "Sessiya icazəsi ilə avtomatik təsdiqləndi",
  },
  aiRevokeSession: {
    tr: "İzni kaldır", en: "Revoke permission", de: "Berechtigung widerrufen", ru: "Отозвать разрешение", ar: "إلغاء الإذن", es: "Revocar permiso", fr: "Révoquer l’autorisation", az: "İcazəni ləğv et",
  },
  aiApproved: {
    tr: "İzin verildi", en: "Allowed", de: "Erlaubt", ru: "Разрешено", ar: "تم السماح", es: "Permitido", fr: "Autorisé", az: "İcazə verildi",
  },
  aiDenied: {
    tr: "Reddedildi", en: "Denied", de: "Abgelehnt", ru: "Отклонено", ar: "تم الرفض", es: "Denegado", fr: "Refusé", az: "Rədd edildi",
  },
  aiErrGeneric: {
    tr: "İstek tamamlanamadı", en: "The request could not be completed", de: "Anfrage fehlgeschlagen", ru: "Не удалось выполнить запрос", ar: "تعذّر إكمال الطلب", es: "No se pudo completar la solicitud", fr: "La requête a échoué", az: "Sorğu tamamlana bilmədi",
  },
  aiUsage: {
    tr: "{in} giriş / {out} çıkış token", en: "{in} in / {out} out tokens", de: "{in} Eingabe- / {out} Ausgabe-Token", ru: "{in} вх. / {out} исх. токенов", ar: "{in} رمز إدخال / {out} رمز إخراج", es: "{in} tokens de entrada / {out} de salida", fr: "{in} jetons en entrée / {out} en sortie", az: "{in} giriş / {out} çıxış token",
  },
  aiSlashNew: {
    tr: "Yeni oturum aç", en: "Start a new session", de: "Neue Sitzung starten", ru: "Начать новую сессию", ar: "بدء جلسة جديدة", es: "Iniciar una nueva sesión", fr: "Démarrer une nouvelle session", az: "Yeni sessiya başlat",
  },
  aiSlashAsk: {
    tr: "Sor moduna geç", en: "Switch to Ask mode", de: "Zum Fragen-Modus wechseln", ru: "Перейти в режим «Вопрос»", ar: "التبديل إلى وضع السؤال", es: "Cambiar al modo Preguntar", fr: "Passer en mode Demander", az: "Soruş rejiminə keç",
  },
  aiSlashTest: {
    tr: "Testleri Test sekmesinde çalıştır", en: "Run tests in the Test tab", de: "Tests im Test-Tab ausführen", ru: "Запустить тесты на вкладке «Тесты»", ar: "تشغيل الاختبارات في تبويب الاختبار", es: "Ejecutar pruebas en la pestaña Pruebas", fr: "Lancer les tests dans l’onglet Tests", az: "Testləri Test sekmesində işə sal"
  },
  aiSlashAgent: {
    tr: "Ajan moduna geç", en: "Switch to Agent mode", de: "Zum Agent-Modus wechseln", ru: "Перейти в режим агента", ar: "التبديل إلى وضع الوكيل", es: "Cambiar al modo Agente", fr: "Passer en mode Agent", az: "Agent rejiminə keç",
  },
  aiPickGroupCmd: {
    tr: "Komutlar", en: "Commands", de: "Befehle", ru: "Команды", ar: "الأوامر", es: "Comandos", fr: "Commandes", az: "Əmrlər",
  },
  aiPickGroupPrompt: {
    tr: "MCP istemleri", en: "MCP prompts", de: "MCP-Prompts", ru: "Промпты MCP", ar: "مطالبات MCP", es: "Prompts MCP", fr: "Prompts MCP", az: "MCP promptları",
  },
  aiPickGroupFile: {
    tr: "Dosyalar", en: "Files", de: "Dateien", ru: "Файлы", ar: "الملفات", es: "Archivos", fr: "Fichiers", az: "Fayllar",
  },
  aiPickGroupTool: {
    tr: "MCP araçları", en: "MCP tools", de: "MCP-Tools", ru: "Инструменты MCP", ar: "أدوات MCP", es: "Herramientas MCP", fr: "Outils MCP", az: "MCP alətləri",
  },
  aiPickGroupServer: {
    tr: "Eklentiler (MCP)", en: "Plugins (MCP)", de: "Plugins (MCP)", ru: "Плагины (MCP)", ar: "الإضافات (MCP)", es: "Plugins (MCP)", fr: "Plugins (MCP)", az: "Plaginlər (MCP)",
  },
  aiPickTools: {
    tr: "{n} araç", en: "{n} tools", de: "{n} Tools", ru: "Инструментов: {n}", ar: "{n} أداة", es: "{n} herramientas", fr: "{n} outils", az: "{n} alət",
  },
  aiPickDanger: {
    tr: "Değiştirebilir ya da silebilir: onay ister", en: "Can change or delete: asks for approval", de: "Kann ändern oder löschen: fragt nach Zustimmung", ru: "Может изменять или удалять: требует подтверждения", ar: "قد يغيّر أو يحذف: يطلب الموافقة", es: "Puede modificar o borrar: pide aprobación", fr: "Peut modifier ou supprimer : demande ton accord", az: "Dəyişə və ya silə bilər: təsdiq istəyir",
  },
  aiPickReadOnly: {
    tr: "Yalnız okur", en: "Read-only", de: "Nur lesend", ru: "Только чтение", ar: "للقراءة فقط", es: "Solo lectura", fr: "Lecture seule", az: "Yalnız oxuyur",
  },
  aiPickNone: {
    tr: "Eşleşme yok", en: "No matches", de: "Keine Treffer", ru: "Нет совпадений", ar: "لا توجد نتائج", es: "Sin coincidencias", fr: "Aucun résultat", az: "Uyğunluq yoxdur",
  },
  aiPickKeys: {
    tr: "↑↓ seç · Enter/Tab ekle · Esc kapat", en: "↑↓ choose · Enter/Tab insert · Esc close", de: "↑↓ wählen · Enter/Tab einfügen · Esc schließen", ru: "↑↓ выбор · Enter/Tab вставить · Esc закрыть", ar: "↑↓ اختيار · Enter/Tab إدراج · Esc إغلاق", es: "↑↓ elegir · Enter/Tab insertar · Esc cerrar", fr: "↑↓ choisir · Entrée/Tab insérer · Échap fermer", az: "↑↓ seç · Enter/Tab əlavə et · Esc bağla",
  },
  aiPickAria: {
    tr: "Öneriler", en: "Suggestions", de: "Vorschläge", ru: "Подсказки", ar: "الاقتراحات", es: "Sugerencias", fr: "Suggestions", az: "Təkliflər",
  },
  aiOllamaDown: {
    tr: "Ollama çalışmıyor. ollama.com adresinden kur ve başlat; her şey bu bilgisayarda, ücretsiz çalışır.", en: "Ollama is not running. Install and start it from ollama.com; everything runs on this computer, free of charge.", de: "Ollama läuft nicht. Installiere und starte es von ollama.com; alles läuft lokal und kostenlos auf diesem Computer.", ru: "Ollama не запущена. Установи и запусти её с ollama.com; всё работает на этом компьютере бесплатно.", ar: "Ollama لا يعمل. ثبّته وشغّله من ollama.com؛ كل شيء يعمل على هذا الحاسوب مجاناً.", es: "Ollama no está en ejecución. Instálalo e inícialo desde ollama.com; todo funciona en este equipo, gratis.", fr: "Ollama n’est pas lancé. Installe-le et démarre-le depuis ollama.com ; tout tourne sur cet ordinateur, gratuitement.", az: "Ollama işləmir. ollama.com saytından quraşdır və başlat; hər şey bu kompüterdə pulsuz işləyir.",
  },
  aiOllamaModelMissing: {
    tr: "Model yüklü değil: {m}. Terminalde şunu çalıştır: ollama pull {m}", en: "Model not installed: {m}. Run this in a terminal: ollama pull {m}", de: "Modell nicht installiert: {m}. Führe im Terminal aus: ollama pull {m}", ru: "Модель не установлена: {m}. Выполни в терминале: ollama pull {m}", ar: "النموذج غير مثبّت: {m}. شغّل في الطرفية: ollama pull {m}", es: "Modelo no instalado: {m}. Ejecuta en una terminal: ollama pull {m}", fr: "Modèle non installé : {m}. Exécute dans un terminal : ollama pull {m}", az: "Model quraşdırılmayıb: {m}. Terminalda işlət: ollama pull {m}",
  },
  aiOllamaNoModels: {
    tr: "Yüklü model yok. Terminalde şunu çalıştır: ollama pull qwen2.5-coder:7b", en: "No models installed. Run this in a terminal: ollama pull qwen2.5-coder:7b", de: "Keine Modelle installiert. Führe im Terminal aus: ollama pull qwen2.5-coder:7b", ru: "Нет установленных моделей. Выполни в терминале: ollama pull qwen2.5-coder:7b", ar: "لا توجد نماذج مثبّتة. شغّل في الطرفية: ollama pull qwen2.5-coder:7b", es: "No hay modelos instalados. Ejecuta en una terminal: ollama pull qwen2.5-coder:7b", fr: "Aucun modèle installé. Exécute dans un terminal : ollama pull qwen2.5-coder:7b", az: "Quraşdırılmış model yoxdur. Terminalda işlət: ollama pull qwen2.5-coder:7b",
  },
  aiRecheck: {
    tr: "Yeniden dene", en: "Check again", de: "Erneut prüfen", ru: "Проверить снова", ar: "أعد المحاولة", es: "Volver a comprobar", fr: "Revérifier", az: "Yenidən yoxla",
  },
  aiPrivacyLocal: {
    tr: "Yerel model: mesajların ve kodun bu bilgisayardan çıkmaz.", en: "Local model: your messages and code never leave this computer.", de: "Lokales Modell: Nachrichten und Code verlassen diesen Computer nicht.", ru: "Локальная модель: сообщения и код не покидают этот компьютер.", ar: "نموذج محلي: لا تغادر رسائلك وكودك هذا الحاسوب.", es: "Modelo local: tus mensajes y código no salen de este equipo.", fr: "Modèle local : tes messages et ton code ne quittent pas cet ordinateur.", az: "Lokal model: mesajların və kodun bu kompüterdən çıxmır.",
  },
  aiTierFast: {
    tr: "Hızlı", en: "Fast", de: "Schnell", ru: "Быстрая", ar: "سريع", es: "Rápido", fr: "Rapide", az: "Sürətli",
  },
  aiTierStrong: {
    tr: "Güçlü", en: "Strong", de: "Stark", ru: "Мощная", ar: "قوي", es: "Potente", fr: "Puissant", az: "Güclü",
  },
  aiErrNoModel: {
    tr: "Yerleşik model henüz indirilmedi. Yukarıdaki karttan indirebilirsin.", en: "The built-in model has not been downloaded yet. You can download it from the card above.", de: "Das integrierte Modell wurde noch nicht geladen. Du kannst es über die Karte oben laden.", ru: "Встроенная модель ещё не скачана. Скачай её в карточке выше.", ar: "لم يُنزَّل النموذج المدمج بعد. يمكنك تنزيله من البطاقة أعلاه.", es: "El modelo integrado aún no se ha descargado. Puedes descargarlo desde la tarjeta de arriba.", fr: "Le modèle intégré n’est pas encore téléchargé. Tu peux le télécharger depuis la carte ci-dessus.", az: "Daxili model hələ yüklənməyib. Yuxarıdakı kartdan yükləyə bilərsən.",
  },
  aiVoiceNeedsKey: {
    tr: "Dikte bileşeni (Whisper) bulunamadı. %LOCALAPPDATA%\\NovaWhisper klasöründe kurulu olmalı.", en: "Dictation component (Whisper) not found. It must be installed in %LOCALAPPDATA%\\NovaWhisper.", de: "Diktatkomponente (Whisper) nicht gefunden. Sie muss in %LOCALAPPDATA%\\NovaWhisper installiert sein.", ru: "Компонент диктовки (Whisper) не найден. Он должен быть установлен в %LOCALAPPDATA%\\NovaWhisper.", ar: "لم يُعثر على مكوّن الإملاء (Whisper). يجب تثبيته في %LOCALAPPDATA%\\NovaWhisper.", es: "No se encontró el componente de dictado (Whisper). Debe estar instalado en %LOCALAPPDATA%\\NovaWhisper.", fr: "Composant de dictée (Whisper) introuvable. Il doit être installé dans %LOCALAPPDATA%\\NovaWhisper.", az: "Diktə komponenti (Whisper) tapılmadı. O, %LOCALAPPDATA%\\NovaWhisper qovluğunda quraşdırılmalıdır.",
  },
  aiErrStall: {
    tr: "Model uzun süre yanıt vermedi, istek durduruldu. Daha küçük/hızlı bir model seç ya da Ollama'nın çalıştığını ve modelin yüklendiğini kontrol edip tekrar dene.", en: "The model did not respond for a long time, so the request was stopped. Pick a smaller or faster model, or check that Ollama is running and the model is loaded, then try again.", de: "Das Modell hat lange nicht geantwortet, die Anfrage wurde gestoppt. Wähle ein kleineres oder schnelleres Modell oder prüfe, ob Ollama läuft und das Modell geladen ist, und versuche es erneut.", ru: "Модель долго не отвечала, запрос остановлен. Выбери модель поменьше или быстрее либо проверь, что Ollama запущена и модель загружена, и повтори.", ar: "لم يستجب النموذج لوقت طويل فتم إيقاف الطلب. اختر نموذجاً أصغر أو أسرع أو تحقق من تشغيل Ollama وتحميل النموذج ثم أعد المحاولة.", es: "El modelo tardó demasiado en responder y se detuvo la solicitud. Elige un modelo más pequeño o rápido, o comprueba que Ollama esté en marcha y el modelo cargado, y vuelve a intentarlo.", fr: "Le modèle n’a pas répondu pendant longtemps, la requête a été arrêtée. Choisis un modèle plus petit ou plus rapide, ou vérifie qu’Ollama tourne et que le modèle est chargé, puis réessaie.", az: "Model uzun müddət cavab vermədi, sorğu dayandırıldı. Daha kiçik/sürətli model seç və ya Ollama-nın işlədiyini və modelin yükləndiyini yoxlayıb yenidən sına.",
  },
  aiErrStuck: {
    tr: "Model bu görevi tamamlayamadı. Daha net yaz, Güçlü modeli ya da Ollama'yı dene.", en: "The model could not complete this task. Be more specific, or try the Strong model or Ollama.", de: "Das Modell konnte die Aufgabe nicht abschließen. Formuliere genauer oder nutze das starke Modell bzw. Ollama.", ru: "Модель не смогла выполнить задачу. Уточни запрос или попробуй мощную модель либо Ollama.", ar: "تعذّر على النموذج إكمال المهمة. كن أكثر تحديداً أو جرّب النموذج القوي أو Ollama.", es: "El modelo no pudo completar la tarea. Sé más específico o prueba el modelo potente u Ollama.", fr: "Le modèle n’a pas pu terminer la tâche. Sois plus précis ou essaie le modèle puissant ou Ollama.", az: "Model bu tapşırığı tamamlaya bilmədi. Daha dəqiq yaz, güclü modeli və ya Ollama-nı sına.",
  },
  grpAiGeneral: {
    tr: "Genel", en: "General", de: "Allgemein", ru: "Общие", ar: "عام", es: "General", fr: "Général", az: "Ümumi",
  },
  grpAiVoice: {
    tr: "Ses", en: "Voice", de: "Sprache", ru: "Голос", ar: "الصوت", es: "Voz", fr: "Voix", az: "Səs",
  },
  set_aiAskInstructions: {
    tr: "Sohbet: özel yönerge", en: "Chat: custom instructions", de: "Chat: eigene Anweisungen", ru: "Чат: свои инструкции", ar: "المحادثة: تعليمات مخصصة", es: "Chat: instrucciones propias", fr: "Chat : instructions personnalisées", az: "Söhbət: xüsusi təlimat",
  },
  setDesc_aiAskInstructions: {
    tr: "Sohbet modunda her istekte sistem istemine eklenir (ör. \"Kısa yanıtla\"). Seçili sağlayıcıya gider.", en: "Added to the system prompt of every Chat request (e.g. \"Answer briefly\"). Sent to the selected provider.", de: "Wird jeder Chat-Anfrage im Systemprompt hinzugefügt (z. B. „Antworte kurz“). Geht an den gewählten Anbieter.", ru: "Добавляется к системному промпту каждого запроса в чате (напр. «Отвечай кратко»). Уходит выбранному провайдеру.", ar: "تُضاف إلى موجّه النظام في كل طلب محادثة (مثل «أجب باختصار»). تُرسل إلى المزوّد المحدد.", es: "Se añade al prompt del sistema de cada petición de Chat (p. ej. «Responde breve»). Se envía al proveedor elegido.", fr: "Ajouté au prompt système de chaque requête Chat (ex. « Réponds brièvement »). Envoyé au fournisseur choisi.", az: "Söhbət rejimində hər sorğunun sistem təlimatına əlavə olunur (məs. «Qısa cavab ver»). Seçilmiş provayderə göndərilir.",
  },
  set_aiAgentIncludeContext: {
    tr: "Ajan: açık dosyayı bağlam olarak gönder", en: "Agent: send the open file as context", de: "Agent: geöffnete Datei als Kontext senden", ru: "Агент: отправлять открытый файл как контекст", ar: "الوكيل: إرسال الملف المفتوح كسياق", es: "Agente: enviar el archivo abierto como contexto", fr: "Agent : envoyer le fichier ouvert comme contexte", az: "Agent: açıq faylı kontekst kimi göndər",
  },
  setDesc_aiAgentIncludeContext: {
    tr: "Ajan zaten dosyaları araçlarla okur; kapatırsan yalnız yazdığın görev gider, daha az veri paylaşılır.", en: "The agent already reads files with tools; turn off to send only your task and share less data.", de: "Der Agent liest Dateien ohnehin mit Tools; ausschalten, um nur die Aufgabe zu senden und weniger Daten zu teilen.", ru: "Агент и так читает файлы инструментами; выключите, чтобы отправлялась только задача и меньше данных.", ar: "الوكيل يقرأ الملفات بالأدوات أصلاً؛ أوقفه لإرسال المهمة فقط ومشاركة بيانات أقل.", es: "El agente ya lee archivos con herramientas; desactívalo para enviar solo tu tarea y compartir menos datos.", fr: "L’agent lit déjà les fichiers avec des outils ; désactive pour n’envoyer que ta tâche et partager moins de données.", az: "Agent faylları alətlərlə onsuz da oxuyur; söndürsən yalnız tapşırığın gedir, daha az məlumat paylaşılır.",
  },
  set_aiAgentMaxTokens: {
    tr: "Ajan: en çok yanıt uzunluğu (token)", en: "Agent: max response length (tokens)", de: "Agent: max. Antwortlänge (Token)", ru: "Агент: макс. длина ответа (токены)", ar: "الوكيل: أقصى طول للرد (رموز)", es: "Agente: longitud máxima de respuesta (tokens)", fr: "Agent : longueur max. de réponse (tokens)", az: "Agent: maksimum cavab uzunluğu (token)",
  },
  set_aiAgentInstructions: {
    tr: "Ajan: özel yönerge", en: "Agent: custom instructions", de: "Agent: eigene Anweisungen", ru: "Агент: свои инструкции", ar: "الوكيل: تعليمات مخصصة", es: "Agente: instrucciones propias", fr: "Agent : instructions personnalisées", az: "Agent: xüsusi təlimat",
  },
  setDesc_aiAgentInstructions: {
    tr: "Ajan modunda her istekte sistem istemine eklenir (ör. \"Değişiklikten önce test çalıştır\"). Proje yönergesine ek olarak çalışır. Seçili sağlayıcıya gider.", en: "Added to the system prompt of every Agent request (e.g. \"Run tests before finishing\"). Works in addition to project instructions. Sent to the selected provider.", de: "Wird jeder Agent-Anfrage im Systemprompt hinzugefügt (z. B. „Tests vor Abschluss ausführen“). Zusätzlich zu den Projektanweisungen. Geht an den gewählten Anbieter.", ru: "Добавляется к системному промпту каждого запроса агента (напр. «Запускай тесты перед завершением»). Работает вместе с инструкциями проекта. Уходит выбранному провайдеру.", ar: "تُضاف إلى موجّه النظام في كل طلب وكيل (مثل «شغّل الاختبارات قبل الإنهاء»). تعمل إضافةً إلى تعليمات المشروع. تُرسل إلى المزوّد المحدد.", es: "Se añade al prompt del sistema de cada petición del Agente (p. ej. «Ejecuta las pruebas antes de terminar»). Funciona junto con las instrucciones del proyecto. Se envía al proveedor elegido.", fr: "Ajouté au prompt système de chaque requête Agent (ex. « Lance les tests avant de finir »). S’ajoute aux instructions du projet. Envoyé au fournisseur choisi.", az: "Agent rejimində hər sorğunun sistem təlimatına əlavə olunur (məs. «Bitirməzdən əvvəl testləri işə sal»). Layihə təlimatına əlavə işləyir. Seçilmiş provayderə göndərilir.",
  },
  set_aiAskThinking: {
    tr: "Sohbet: düşünme seviyesi", en: "Chat: thinking level", de: "Chat: Denktiefe", ru: "Чат: уровень размышления", ar: "المحادثة: مستوى التفكير", es: "Chat: nivel de razonamiento", fr: "Chat : niveau de réflexion", az: "Söhbət: düşünmə səviyyəsi",
  },
  setDesc_aiAskThinking: {
    tr: "Hızlı: kısa ve doğrudan yanıt. Dengeli: gerekirse kısa plan. Derin: adım adım düşünür, daha yavaş ama daha doğru. Yerel modelde gerçek düşünme modu yoktur; seviye yanıt biçimini ve kararlılığı ayarlar.", en: "Fast: short, direct answers. Balanced: a short plan when needed. Deep: thinks step by step, slower but more accurate. The local model has no real thinking mode; this level tunes the answer style and consistency.", de: "Schnell: kurze, direkte Antworten. Ausgewogen: bei Bedarf ein kurzer Plan. Tief: denkt Schritt für Schritt, langsamer, aber genauer. Das lokale Modell hat keinen echten Denkmodus; die Stufe steuert Antwortstil und Konsistenz.", ru: "Быстро: короткие прямые ответы. Баланс: при необходимости краткий план. Глубоко: рассуждает пошагово, медленнее, но точнее. У локальной модели нет настоящего режима размышления; уровень настраивает стиль и стабильность ответа.", ar: "سريع: ردود قصيرة ومباشرة. متوازن: خطة قصيرة عند الحاجة. عميق: يفكر خطوة بخطوة، أبطأ لكنه أدق. النموذج المحلي لا يملك وضع تفكير حقيقياً؛ هذا المستوى يضبط أسلوب الرد وثباته.", es: "Rápido: respuestas cortas y directas. Equilibrado: un plan breve si hace falta. Profundo: piensa paso a paso, más lento pero más preciso. El modelo local no tiene un modo de razonamiento real; este nivel ajusta el estilo y la consistencia.", fr: "Rapide : réponses courtes et directes. Équilibré : un court plan si besoin. Approfondi : réfléchit pas à pas, plus lent mais plus précis. Le modèle local n’a pas de vrai mode de réflexion ; ce niveau règle le style et la constance.", az: "Sürətli: qısa və birbaşa cavab. Balanslı: lazım olduqda qısa plan. Dərin: addım-addım düşünür, daha yavaş, amma daha dəqiq. Lokal modeldə real düşünmə rejimi yoxdur; bu səviyyə cavab üslubunu və sabitliyi tənzimləyir.",
  },
  set_aiAgentThinking: {
    tr: "Ajan: düşünme seviyesi", en: "Agent: thinking level", de: "Agent: Denktiefe", ru: "Агент: уровень размышления", ar: "الوكيل: مستوى التفكير", es: "Agente: nivel de razonamiento", fr: "Agent : niveau de réflexion", az: "Agent: düşünmə səviyyəsi",
  },
  setDesc_aiAgentThinking: {
    tr: "Derin seviyede ajan değişiklikten önce ilgili dosyaları okur, etkilenen yerleri arar ve sonucu doğrulamaya çalışır; daha yavaştır ama daha güvenlidir.", en: "At the Deep level the agent reads the relevant files, searches affected places and tries to verify the result before finishing; slower but safer.", de: "Auf der Stufe „Tief“ liest der Agent die betroffenen Dateien, sucht betroffene Stellen und versucht, das Ergebnis zu prüfen; langsamer, aber sicherer.", ru: "На уровне «Глубоко» агент читает нужные файлы, ищет затронутые места и пытается проверить результат; медленнее, но надёжнее.", ar: "في المستوى «عميق» يقرأ الوكيل الملفات ذات الصلة ويبحث عن الأماكن المتأثرة ويحاول التحقق من النتيجة؛ أبطأ لكنه أكثر أماناً.", es: "En el nivel Profundo el agente lee los archivos relevantes, busca los lugares afectados e intenta verificar el resultado; más lento pero más seguro.", fr: "Au niveau Approfondi, l’agent lit les fichiers concernés, cherche les endroits touchés et tente de vérifier le résultat ; plus lent mais plus sûr.", az: "Dərin səviyyədə agent aidiyyatı olan faylları oxuyur, təsirlənən yerləri axtarır və nəticəni yoxlamağa çalışır; daha yavaş, amma daha etibarlıdır.",
  },
  optThinkFast: {
    tr: "Hızlı", en: "Fast", de: "Schnell", ru: "Быстро", ar: "سريع", es: "Rápido", fr: "Rapide", az: "Sürətli",
  },
  optThinkBalanced: {
    tr: "Dengeli", en: "Balanced", de: "Ausgewogen", ru: "Баланс", ar: "متوازن", es: "Equilibrado", fr: "Équilibré", az: "Balanslı",
  },
  optThinkDeep: {
    tr: "Derin", en: "Deep", de: "Tief", ru: "Глубоко", ar: "عميق", es: "Profundo", fr: "Approfondi", az: "Dərin",
  },
  catBug: {
    tr: "Hata", en: "Bug", de: "Fehler", ru: "Ошибка", ar: "خطأ", es: "Error", fr: "Bogue", az: "Xəta",
  },
  catFeature: {
    tr: "Özellik", en: "Feature", de: "Funktion", ru: "Функция", ar: "ميزة", es: "Función", fr: "Fonction", az: "Xüsusiyyət",
  },
  catExplain: {
    tr: "Açıklama", en: "Explanation", de: "Erklärung", ru: "Объяснение", ar: "شرح", es: "Explicación", fr: "Explication", az: "İzah",
  },
  catRefactor: {
    tr: "Refaktör", en: "Refactor", de: "Refactoring", ru: "Рефакторинг", ar: "إعادة هيكلة", es: "Refactorización", fr: "Refactorisation", az: "Refaktorinq",
  },
  catTest: {
    tr: "Test", en: "Test", de: "Test", ru: "Тест", ar: "اختبار", es: "Prueba", fr: "Test", az: "Test",
  },
  catDocs: {
    tr: "Belge", en: "Docs", de: "Doku", ru: "Документация", ar: "توثيق", es: "Docs", fr: "Docs", az: "Sənəd",
  },
  catGeneral: {
    tr: "Genel", en: "General", de: "Allgemein", ru: "Общее", ar: "عام", es: "General", fr: "Général", az: "Ümumi",
  },
  aiGroupBy: {
    tr: "Grupla", en: "Group by", de: "Gruppieren", ru: "Группировка", ar: "تجميع", es: "Agrupar", fr: "Grouper", az: "Qruplaşdır",
  },
  aiGroupByDate: {
    tr: "Tarih", en: "Date", de: "Datum", ru: "Дата", ar: "التاريخ", es: "Fecha", fr: "Date", az: "Tarix",
  },
  aiGroupByCategory: {
    tr: "Kategori", en: "Category", de: "Kategorie", ru: "Категория", ar: "الفئة", es: "Categoría", fr: "Catégorie", az: "Kateqoriya",
  },
  aiSortBy: {
    tr: "Sırala", en: "Sort", de: "Sortieren", ru: "Сортировка", ar: "ترتيب", es: "Ordenar", fr: "Trier", az: "Sırala",
  },
  aiSortRecent: {
    tr: "Son kullanılan", en: "Recent", de: "Zuletzt", ru: "Недавние", ar: "الأحدث", es: "Recientes", fr: "Récents", az: "Son istifadə",
  },
  aiSortName: {
    tr: "Ada göre", en: "By name", de: "Nach Name", ru: "По имени", ar: "حسب الاسم", es: "Por nombre", fr: "Par nom", az: "Ada görə",
  },
  aiSortMessages: {
    tr: "İleti sayısı", en: "Messages", de: "Nachrichten", ru: "Сообщения", ar: "الرسائل", es: "Mensajes", fr: "Messages", az: "Mesaj sayı",
  },
  aiAllCats: {
    tr: "Tümü", en: "All", de: "Alle", ru: "Все", ar: "الكل", es: "Todos", fr: "Tous", az: "Hamısı",
  },
  aiSetCategory: {
    tr: "Kategori ata", en: "Set category", de: "Kategorie festlegen", ru: "Задать категорию", ar: "تعيين فئة", es: "Asignar categoría", fr: "Définir la catégorie", az: "Kateqoriya təyin et",
  },
  aiThinkingLevel: {
    tr: "Düşünme seviyesi", en: "Thinking level", de: "Denktiefe", ru: "Уровень размышления", ar: "مستوى التفكير", es: "Nivel de razonamiento", fr: "Niveau de réflexion", az: "Düşünmə səviyyəsi",
  },
  aiThinkFastDesc: {
    tr: "Kısa ve doğrudan yanıt", en: "Short, direct answers", de: "Kurze, direkte Antworten", ru: "Короткие прямые ответы", ar: "ردود قصيرة ومباشرة", es: "Respuestas cortas y directas", fr: "Réponses courtes et directes", az: "Qısa və birbaşa cavab",
  },
  aiThinkBalancedDesc: {
    tr: "Gerekirse kısa plan, sonra yanıt", en: "A short plan when needed, then the answer", de: "Bei Bedarf kurzer Plan, dann Antwort", ru: "При необходимости краткий план, затем ответ", ar: "خطة قصيرة عند الحاجة ثم الرد", es: "Un plan breve si hace falta, luego la respuesta", fr: "Un court plan si besoin, puis la réponse", az: "Lazım olsa qısa plan, sonra cavab",
  },
  aiThinkDeepDesc: {
    tr: "Adım adım düşünür; yavaş ama daha doğru", en: "Thinks step by step; slower but more accurate", de: "Denkt Schritt für Schritt; langsamer, aber genauer", ru: "Рассуждает пошагово; медленнее, но точнее", ar: "يفكر خطوة بخطوة؛ أبطأ لكن أدق", es: "Piensa paso a paso; más lento pero más preciso", fr: "Réfléchit pas à pas ; plus lent mais plus précis", az: "Addım-addım düşünür; yavaş, amma daha dəqiq",
  },
  aiQuickAgent1: {
    tr: "Projeyi özetle", en: "Summarize this project", de: "Fasse dieses Projekt zusammen", ru: "Кратко опиши проект", ar: "لخّص هذا المشروع", es: "Resume este proyecto", fr: "Résume ce projet", az: "Layihəni xülasə et",
  },
  aiQuickAgent2: {
    tr: "TODO notlarını bul", en: "Find the TODO comments", de: "Finde die TODO-Kommentare", ru: "Найди комментарии TODO", ar: "ابحث عن ملاحظات TODO", es: "Encuentra los comentarios TODO", fr: "Trouve les commentaires TODO", az: "TODO qeydlərini tap",
  },
  aiQuickAgent3: {
    tr: "Testleri çalıştır, hataları düzelt", en: "Run the tests and fix failures", de: "Führe die Tests aus und behebe Fehler", ru: "Запусти тесты и исправь ошибки", ar: "شغّل الاختبارات وأصلح الأخطاء", es: "Ejecuta las pruebas y corrige los fallos", fr: "Lance les tests et corrige les échecs", az: "Testləri işə sal, xətaları düzəlt",
  },
  aiQuickAgent4: {
    tr: "README'yi güncelle", en: "Update the README", de: "Aktualisiere die README", ru: "Обнови README", ar: "حدّث ملف README", es: "Actualiza el README", fr: "Mets à jour le README", az: "README-ni yenilə",
  },
  aiCopyMsg: {
    tr: "Mesajı kopyala", en: "Copy message", de: "Nachricht kopieren", ru: "Копировать сообщение", ar: "نسخ الرسالة", es: "Copiar mensaje", fr: "Copier le message", az: "Mesajı kopyala",
  },
  aiScrollDown: {
    tr: "En alta in", en: "Jump to latest", de: "Zum Ende springen", ru: "К последнему", ar: "إلى الأحدث", es: "Ir al final", fr: "Aller au dernier", az: "Ən aşağı keç",
  },
  aiClickAgainDelete: {
    tr: "Silmek için tekrar tıkla", en: "Click again to delete", de: "Zum Löschen erneut klicken", ru: "Нажми ещё раз для удаления", ar: "انقر مرة أخرى للحذف", es: "Haz clic de nuevo para eliminar", fr: "Clique encore pour supprimer", az: "Silmək üçün yenidən klik et",
  },
  set_aiAgentAutonomy: {
    tr: "Ajan: otonomi", en: "Agent: autonomy", de: "Agent: Autonomie", ru: "Агент: автономность", ar: "الوكيل: الاستقلالية", es: "Agente: autonomía", fr: "Agent : autonomie", az: "Agent: avtonomluq",
  },
  setDesc_aiAgentAutonomy: {
    tr: "Onaylı: her dosya düzenlemesi ve komut için sorar. Düzenlemeler otomatik: dosya yazma/düzenleme sorulmaz, komutlar yine sorar. Otonom: ek olarak güvenli derleme/test/lint komutları (npm run build, npx tsc --noEmit, cargo/go/dotnet build|test, pytest) onaysız çalışır; ajan derle → hatayı oku → düzelt döngüsünü kendi yürütür. package.json veya yapı betikleri değişirse komutlar yine onay ister. Yalnızca güvendiğin klasörlerde kullan.", en: "Ask first: asks for every file edit and command. Auto edits: file writes/edits are not asked, commands still are. Autonomous: additionally safe build/test/lint commands (npm run build, npx tsc --noEmit, cargo/go/dotnet build|test, pytest) run without asking; the agent runs the build → read error → fix loop by itself. If package.json or build scripts change, commands ask again. Use only in folders you trust.", de: "Mit Rückfrage: fragt bei jeder Dateiänderung und jedem Befehl. Änderungen automatisch: Datei-Änderungen ohne Rückfrage, Befehle weiterhin mit. Autonom: zusätzlich laufen sichere Build-/Test-/Lint-Befehle (npm run build, npx tsc --noEmit, cargo/go/dotnet build|test, pytest) ohne Rückfrage; der Agent führt die Schleife Build → Fehler lesen → beheben selbst aus. Ändern sich package.json oder Build-Skripte, fragen Befehle wieder. Nur in vertrauenswürdigen Ordnern verwenden.", ru: "С подтверждением: спрашивает про каждую правку файла и команду. Правки автоматически: правки файлов без вопросов, команды по-прежнему с подтверждением. Автономно: дополнительно безопасные команды сборки/тестов/lint (npm run build, npx tsc --noEmit, cargo/go/dotnet build|test, pytest) выполняются без вопросов; агент сам ведёт цикл сборка → чтение ошибки → исправление. Если меняются package.json или скрипты сборки, команды снова спрашивают. Используйте только в доверенных папках.", ar: "بموافقة: يسأل عن كل تعديل ملف وكل أمر. التعديلات تلقائياً: لا يسأل عن كتابة/تعديل الملفات لكن يسأل عن الأوامر. مستقل: إضافةً إلى ذلك تعمل أوامر البناء/الاختبار/lint الآمنة (npm run build وnpx tsc --noEmit وcargo/go/dotnet build|test وpytest) بلا سؤال؛ ويدير الوكيل بنفسه حلقة البناء ← قراءة الخطأ ← الإصلاح. إذا تغيّر package.json أو سكربتات البناء تعود الأوامر لطلب الموافقة. استخدمه في المجلدات الموثوقة فقط.", es: "Con confirmación: pregunta por cada edición de archivo y cada comando. Ediciones automáticas: no pregunta al escribir/editar archivos, los comandos sí. Autónomo: además, los comandos seguros de build/pruebas/lint (npm run build, npx tsc --noEmit, cargo/go/dotnet build|test, pytest) se ejecutan sin preguntar; el agente ejecuta solo el ciclo compilar → leer error → corregir. Si cambian package.json o los scripts de build, los comandos vuelven a preguntar. Úsalo solo en carpetas de confianza.", fr: "Avec confirmation : demande pour chaque modification de fichier et chaque commande. Modifications automatiques : pas de question pour écrire/modifier des fichiers, les commandes demandent toujours. Autonome : en plus, les commandes sûres de build/test/lint (npm run build, npx tsc --noEmit, cargo/go/dotnet build|test, pytest) s’exécutent sans demander ; l’agent mène seul la boucle build → lecture de l’erreur → correction. Si package.json ou les scripts de build changent, les commandes redemandent. À utiliser uniquement dans des dossiers de confiance.", az: "Təsdiqlə: hər fayl redaktəsi və əmr üçün soruşur. Redaktələr avtomatik: fayl yazma/redaktəsi soruşulmur, əmrlər yenə soruşur. Avtonom: əlavə olaraq təhlükəsiz build/test/lint əmrləri (npm run build, npx tsc --noEmit, cargo/go/dotnet build|test, pytest) soruşmadan işləyir; agent build → xətanı oxu → düzəlt dövrünü özü aparır. package.json və ya build skriptləri dəyişsə əmrlər yenə təsdiq istəyir. Yalnız etibar etdiyin qovluqlarda istifadə et.",
  },
  optAutoAsk: {
    tr: "Onaylı (her adımda sor)", en: "Ask first (every step)", de: "Mit Rückfrage (jeder Schritt)", ru: "С подтверждением (каждый шаг)", ar: "بموافقة (كل خطوة)", es: "Con confirmación (cada paso)", fr: "Avec confirmation (chaque étape)", az: "Təsdiqlə (hər addım)",
  },
  optAutoEdits: {
    tr: "Düzenlemeler otomatik", en: "Auto-approve edits", de: "Änderungen automatisch", ru: "Правки автоматически", ar: "التعديلات تلقائياً", es: "Ediciones automáticas", fr: "Modifications automatiques", az: "Redaktələr avtomatik",
  },
  optAutoFull: {
    tr: "Otonom (derle/test dahil)", en: "Autonomous (incl. build/test)", de: "Autonom (inkl. Build/Test)", ru: "Автономно (со сборкой/тестами)", ar: "مستقل (مع البناء/الاختبار)", es: "Autónomo (con build/pruebas)", fr: "Autonome (build/test inclus)", az: "Avtonom (build/test daxil)",
  },
  aiAutoAskDesc: {
    tr: "Her düzenleme ve komut için onay ister", en: "Asks before every edit and command", de: "Fragt vor jeder Änderung und jedem Befehl", ru: "Спрашивает перед каждой правкой и командой", ar: "يسأل قبل كل تعديل وأمر", es: "Pregunta antes de cada edición y comando", fr: "Demande avant chaque modification et commande", az: "Hər redaktə və əmrdən əvvəl soruşur",
  },
  aiAutoEditsDesc: {
    tr: "Dosya düzenleme onaysız; komutlar onaylı", en: "File edits without asking; commands still ask", de: "Dateiänderungen ohne Rückfrage; Befehle mit Rückfrage", ru: "Правки без вопросов; команды с подтверждением", ar: "تعديل الملفات بلا سؤال؛ الأوامر بموافقة", es: "Ediciones sin preguntar; los comandos sí preguntan", fr: "Modifications sans demander ; commandes avec confirmation", az: "Fayl redaktəsi soruşmadan; əmrlər təsdiqlə",
  },
  aiAutoFullDesc: {
    tr: "Güvenli derleme/test komutları da onaysız: derle → düzelt döngüsü", en: "Safe build/test commands run unasked too: build → fix loop", de: "Sichere Build-/Testbefehle laufen ohne Rückfrage: Build → Fix-Schleife", ru: "Безопасные команды сборки/тестов без вопросов: цикл сборка → исправление", ar: "أوامر البناء/الاختبار الآمنة بلا سؤال: حلقة بناء ← إصلاح", es: "Comandos seguros de build/pruebas sin preguntar: ciclo compilar → corregir", fr: "Commandes sûres de build/test sans demander : boucle build → correction", az: "Təhlükəsiz build/test əmrləri soruşmadan: build → düzəlt dövrü",
  },
  aiAutonomyLabel: {
    tr: "Otonomi", en: "Autonomy", de: "Autonomie", ru: "Автономность", ar: "الاستقلالية", es: "Autonomía", fr: "Autonomie", az: "Avtonomluq",
  },
  aiMaxStepsLabel: {
    tr: "En çok adım", en: "Max steps", de: "Max. Schritte", ru: "Макс. шагов", ar: "أقصى خطوات", es: "Pasos máx.", fr: "Étapes max.", az: "Maks. addım",
  },
  set_aiAgentMaxSteps: {
    tr: "Ajan: en çok adım", en: "Agent: max steps", de: "Agent: max. Schritte", ru: "Агент: макс. шагов", ar: "الوكيل: أقصى عدد خطوات", es: "Agente: pasos máximos", fr: "Agent : étapes max.", az: "Agent: maksimum addım",
  },
  setDesc_aiAgentMaxSteps: {
    tr: "Bir görevde ajanın yapabileceği en çok araç turu. Yüksek değer daha uzun otonom çalışma demektir (daha yavaş).", en: "The most tool rounds the agent may take in one task. Higher means longer autonomous work (slower).", de: "Maximale Anzahl an Werkzeugrunden pro Aufgabe. Höher = längere autonome Arbeit (langsamer).", ru: "Макс. число раундов инструментов за задачу. Больше значение — дольше автономная работа (медленнее).", ar: "أقصى عدد جولات أدوات في المهمة الواحدة. القيمة الأعلى تعني عملاً مستقلاً أطول (أبطأ).", es: "Máximo de rondas de herramientas por tarea. Más alto = trabajo autónomo más largo (más lento).", fr: "Nombre max. de tours d’outils par tâche. Plus élevé = travail autonome plus long (plus lent).", az: "Bir tapşırıqda maksimum alət dövrü sayı. Yüksək dəyər daha uzun avtonom iş deməkdir (daha yavaş).",
  },
  aiAgentWorking: {
    tr: "Ajan çalışıyor", en: "Agent working", de: "Agent arbeitet", ru: "Агент работает", ar: "الوكيل يعمل", es: "Agente trabajando", fr: "Agent au travail", az: "Agent işləyir",
  },
  aiAgentStepN: {
    tr: "Adım {n}", en: "Step {n}", de: "Schritt {n}", ru: "Шаг {n}", ar: "الخطوة {n}", es: "Paso {n}", fr: "Étape {n}", az: "Addım {n}",
  },
  aiAgentChangedFiles: {
    tr: "Değişen dosyalar ({n})", en: "Changed files ({n})", de: "Geänderte Dateien ({n})", ru: "Изменённые файлы ({n})", ar: "الملفات المتغيرة ({n})", es: "Archivos cambiados ({n})", fr: "Fichiers modifiés ({n})", az: "Dəyişən fayllar ({n})",
  },
  aiAgentWaitingApproval: {
    tr: "Onay bekliyor", en: "Waiting for approval", de: "Wartet auf Freigabe", ru: "Ожидает подтверждения", ar: "بانتظار الموافقة", es: "Esperando aprobación", fr: "En attente d’approbation", az: "Təsdiq gözləyir",
  },
  aiAgentOpenFile: {
    tr: "Dosyayı aç", en: "Open file", de: "Datei öffnen", ru: "Открыть файл", ar: "فتح الملف", es: "Abrir archivo", fr: "Ouvrir le fichier", az: "Faylı aç",
  },
  aiTaskBuild: {
    tr: "Derle ve düzelt", en: "Build and fix", de: "Bauen und beheben", ru: "Собрать и исправить", ar: "ابنِ وأصلح", es: "Compilar y corregir", fr: "Compiler et corriger", az: "Build et və düzəlt",
  },
  aiTaskBuildP: {
    tr: "Projeyi derle: önce package.json scripts bölümünden (veya proje türüne göre) build komutunu bul ve çalıştır. Hata varsa dosyaları düzelt ve derleme geçene kadar tekrar dene. Sonunda ne yaptığını kısaca özetle.", en: "Build the project: first find the build command in package.json scripts (or by project type) and run it. If there are errors, fix the files and retry until the build passes. Finish with a short summary.", de: "Baue das Projekt: Finde zuerst den Build-Befehl in den package.json-Scripts (oder je nach Projekttyp) und führe ihn aus. Bei Fehlern korrigiere die Dateien und wiederhole, bis der Build durchläuft. Fasse am Ende kurz zusammen.", ru: "Собери проект: сначала найди команду сборки в scripts файла package.json (или по типу проекта) и запусти её. При ошибках исправь файлы и повторяй, пока сборка не пройдёт. В конце кратко подведи итог.", ar: "ابنِ المشروع: ابحث أولاً عن أمر البناء في scripts داخل package.json (أو حسب نوع المشروع) ونفّذه. إن وُجدت أخطاء فأصلح الملفات وأعد المحاولة حتى ينجح البناء. اختم بملخص قصير.", es: "Compila el proyecto: primero busca el comando de build en los scripts de package.json (o según el tipo de proyecto) y ejecútalo. Si hay errores, corrige los archivos y repite hasta que compile. Termina con un breve resumen.", fr: "Compile le projet : trouve d’abord la commande de build dans les scripts de package.json (ou selon le type de projet) et exécute-la. En cas d’erreur, corrige les fichiers et recommence jusqu’à ce que le build passe. Termine par un court résumé.", az: "Layihəni build et: əvvəlcə package.json-un scripts hissəsindən (və ya layihə növünə görə) build əmrini tap və işə sal. Xəta varsa faylları düzəlt və build keçənə qədər təkrarla. Sonda qısa xülasə ver.",
  },
  aiTaskTest: {
    tr: "Testleri çalıştır", en: "Run tests", de: "Tests ausführen", ru: "Запустить тесты", ar: "شغّل الاختبارات", es: "Ejecutar pruebas", fr: "Lancer les tests", az: "Testləri işə sal",
  },
  aiTaskTestP: {
    tr: "Testleri çalıştır. Başarısız test varsa nedenini bul, kodu düzelt ve testler geçene kadar tekrarla. Testlerin kendisini yalnız gerçekten yanlışsa değiştir.", en: "Run the tests. If any fail, find the cause, fix the code and repeat until they pass. Change the tests themselves only if they are truly wrong.", de: "Führe die Tests aus. Bei Fehlschlägen finde die Ursache, korrigiere den Code und wiederhole, bis alle bestehen. Ändere die Tests selbst nur, wenn sie wirklich falsch sind.", ru: "Запусти тесты. Если какие-то падают, найди причину, исправь код и повторяй, пока все не пройдут. Сами тесты меняй, только если они действительно неверны.", ar: "شغّل الاختبارات. إن فشل أي منها فابحث عن السبب وأصلح الشيفرة وكرّر حتى تنجح. لا تغيّر الاختبارات نفسها إلا إذا كانت خاطئة فعلاً.", es: "Ejecuta las pruebas. Si alguna falla, encuentra la causa, corrige el código y repite hasta que pasen. Cambia las pruebas solo si realmente están mal.", fr: "Lance les tests. Si certains échouent, trouve la cause, corrige le code et recommence jusqu’à ce qu’ils passent. Ne modifie les tests que s’ils sont vraiment faux.", az: "Testləri işə sal. Hər hansı uğursuz olarsa səbəbini tap, kodu düzəlt və keçənə qədər təkrarla. Testlərin özünü yalnız həqiqətən səhvdirsə dəyiş.",
  },
  aiTaskCheck: {
    tr: "Tip/lint denetimi", en: "Type/lint check", de: "Typ-/Lint-Prüfung", ru: "Проверка типов/lint", ar: "فحص الأنواع/lint", es: "Revisión de tipos/lint", fr: "Vérif. types/lint", az: "Tip/lint yoxlaması",
  },
  aiTaskCheckP: {
    tr: "Tip denetimi ve lint komutlarını bul ve çalıştır; çıkan hataları düzelt, temiz çıkana kadar tekrarla.", en: "Find and run the type-check and lint commands; fix the reported errors and repeat until clean.", de: "Finde und führe die Typprüfung und Lint-Befehle aus; behebe gemeldete Fehler und wiederhole, bis alles sauber ist.", ru: "Найди и запусти проверку типов и lint; исправь найденные ошибки и повторяй, пока всё не станет чисто.", ar: "ابحث عن أوامر فحص الأنواع وlint ونفّذها؛ أصلح الأخطاء المبلغ عنها وكرّر حتى يصبح كل شيء نظيفاً.", es: "Busca y ejecuta los comandos de comprobación de tipos y lint; corrige los errores y repite hasta que todo quede limpio.", fr: "Trouve et lance les commandes de vérification des types et de lint ; corrige les erreurs et recommence jusqu’à ce que tout soit propre.", az: "Tip yoxlaması və lint əmrlərini tap və işə sal; çıxan xətaları düzəlt və təmiz olana qədər təkrarla.",
  },
  aiTaskReview: {
    tr: "Değişiklikleri gözden geçir", en: "Review changes", de: "Änderungen prüfen", ru: "Проверить изменения", ar: "راجع التغييرات", es: "Revisar cambios", fr: "Relire les changements", az: "Dəyişiklikləri nəzərdən keçir",
  },
  aiTaskReviewP: {
    tr: "Bu oturumda değiştirilen dosyaları gözden geçir: olası hataları, eksik uç durumları ve gereksiz kodu bul; değişiklikleri kısaca özetle. Dosya değiştirme.", en: "Review the files changed in this session: find possible bugs, missed edge cases and unnecessary code, and summarize the changes briefly. Do not modify files.", de: "Prüfe die in dieser Sitzung geänderten Dateien: finde mögliche Fehler, fehlende Randfälle und überflüssigen Code und fasse die Änderungen kurz zusammen. Ändere keine Dateien.", ru: "Просмотри файлы, изменённые в этой сессии: найди возможные ошибки, пропущенные крайние случаи и лишний код, кратко опиши изменения. Файлы не изменяй.", ar: "راجع الملفات التي تغيّرت في هذه الجلسة: ابحث عن أخطاء محتملة وحالات حدّية مفقودة وشيفرة زائدة، ولخّص التغييرات باختصار. لا تعدّل أي ملف.", es: "Revisa los archivos modificados en esta sesión: encuentra posibles errores, casos límite olvidados y código innecesario, y resume los cambios brevemente. No modifiques archivos.", fr: "Relis les fichiers modifiés pendant cette session : trouve les bogues possibles, les cas limites oubliés et le code inutile, et résume brièvement les changements. Ne modifie aucun fichier.", az: "Bu sessiyada dəyişdirilən faylları nəzərdən keçir: mümkün xətaları, unudulmuş sərhəd hallarını və lazımsız kodu tap, dəyişiklikləri qısa xülasə et. Faylları dəyişmə.",
  },
  aiAutonomyConfirm: {
    tr: "Otonom modda ajan dosyaları onaysız düzenler ve güvenli derleme/test komutlarını (npm run build, npx tsc --noEmit vb.) sormadan çalıştırır. Yalnızca güvendiğin klasörlerde kullan. Etkinleştirilsin mi?", en: "In autonomous mode the agent edits files without asking and runs safe build/test commands (npm run build, npx tsc --noEmit, etc.) unasked. Use it only in folders you trust. Enable it?", de: "Im autonomen Modus ändert der Agent Dateien ohne Rückfrage und führt sichere Build-/Testbefehle (npm run build, npx tsc --noEmit usw.) ohne Rückfrage aus. Nur in vertrauenswürdigen Ordnern verwenden. Aktivieren?", ru: "В автономном режиме агент правит файлы без вопросов и запускает безопасные команды сборки/тестов (npm run build, npx tsc --noEmit и т. д.) без подтверждения. Используйте только в доверенных папках. Включить?", ar: "في الوضع المستقل يعدّل الوكيل الملفات دون سؤال ويشغّل أوامر البناء/الاختبار الآمنة (npm run build وnpx tsc --noEmit وغيرها) دون سؤال. استخدمه في المجلدات الموثوقة فقط. هل تريد تفعيله؟", es: "En modo autónomo el agente edita archivos sin preguntar y ejecuta comandos seguros de build/pruebas (npm run build, npx tsc --noEmit, etc.) sin confirmación. Úsalo solo en carpetas de confianza. ¿Activarlo?", fr: "En mode autonome, l’agent modifie les fichiers sans demander et lance les commandes sûres de build/test (npm run build, npx tsc --noEmit, etc.) sans confirmation. À utiliser uniquement dans des dossiers de confiance. L’activer ?", az: "Avtonom rejimdə agent faylları soruşmadan dəyişir və təhlükəsiz build/test əmrlərini (npm run build, npx tsc --noEmit və s.) soruşmadan işlədir. Yalnız etibar etdiyin qovluqlarda istifadə et. Aktivləşdirilsin?",
  },
  aiScrollLeft: {
    tr: "Sola kaydır", en: "Scroll left", de: "Nach links", ru: "Влево", ar: "تمرير لليسار", es: "Desplazar a la izquierda", fr: "Défiler à gauche", az: "Sola sürüşdür",
  },
  aiScrollRight: {
    tr: "Sağa kaydır", en: "Scroll right", de: "Nach rechts", ru: "Вправо", ar: "تمرير لليمين", es: "Desplazar a la derecha", fr: "Défiler à droite", az: "Sağa sürüşdür",
  },
  aiTaskDebug: {
    tr: "Hata kaynağını bul", en: "Find the root cause", de: "Ursache finden", ru: "Найти причину", ar: "ابحث عن السبب", es: "Encontrar la causa", fr: "Trouver la cause", az: "Səbəbi tap",
  },
  aiTaskDebugP: {
    tr: "Sorunun kök nedenini bul: ilgili dosyaları oku, kodu izle, nedenini açıkla ve en küçük güvenli düzeltmeyi uygula. Düzelttikten sonra derle/test et.", en: "Find the root cause of the problem: read the relevant files, trace the code, explain the cause and apply the smallest safe fix. Then build/test.", de: "Finde die Ursache des Problems: Lies die relevanten Dateien, verfolge den Code, erkläre die Ursache und wende die kleinste sichere Korrektur an. Danach bauen/testen.", ru: "Найди первопричину проблемы: прочитай нужные файлы, проследи код, объясни причину и примени минимальное безопасное исправление. Затем собери/протестируй.", ar: "ابحث عن السبب الجذري للمشكلة: اقرأ الملفات ذات الصلة وتتبّع الشيفرة واشرح السبب وطبّق أصغر إصلاح آمن. ثم ابنِ/اختبر.", es: "Encuentra la causa raíz del problema: lee los archivos relevantes, sigue el código, explica la causa y aplica la corrección segura más pequeña. Luego compila/prueba.", fr: "Trouve la cause racine du problème : lis les fichiers concernés, suis le code, explique la cause et applique la plus petite correction sûre. Puis compile/teste.", az: "Problemin kök səbəbini tap: aidiyyatı olan faylları oxu, kodu izlə, səbəbi izah et və ən kiçik təhlükəsiz düzəlişi tətbiq et. Sonra build/test et.",
  },
  aiTaskDocs: {
    tr: "Belgele", en: "Document", de: "Dokumentieren", ru: "Задокументировать", ar: "وثّق", es: "Documentar", fr: "Documenter", az: "Sənədləşdir",
  },
  aiTaskDocsP: {
    tr: "Projeyi incele ve README.md dosyasını güncelle: ne yaptığı, kurulum, çalıştırma ve ana klasör yapısı. Mevcut doğru bilgileri koru, uydurma bilgi ekleme.", en: "Review the project and update README.md: what it does, setup, how to run it and the main folder structure. Keep correct existing information and do not invent facts.", de: "Prüfe das Projekt und aktualisiere README.md: Zweck, Einrichtung, Start und die wichtigste Ordnerstruktur. Behalte korrekte Angaben bei und erfinde nichts.", ru: "Изучи проект и обнови README.md: что делает, установка, запуск и основная структура папок. Сохрани верные сведения и ничего не выдумывай.", ar: "افحص المشروع وحدّث README.md: ماذا يفعل والإعداد والتشغيل وبنية المجلدات الرئيسية. أبقِ المعلومات الصحيحة ولا تخترع معلومات.", es: "Revisa el proyecto y actualiza README.md: qué hace, instalación, cómo ejecutarlo y la estructura principal de carpetas. Conserva lo correcto y no inventes datos.", fr: "Examine le projet et mets à jour README.md : ce qu’il fait, l’installation, le lancement et la structure principale des dossiers. Conserve les infos justes et n’invente rien.", az: "Layihəni nəzərdən keçir və README.md-ni yenilə: nə edir, quraşdırma, işə salma və əsas qovluq strukturu. Düzgün məlumatı saxla, uydurma.",
  },
  aiTaskSecurity: {
    tr: "Güvenlik denetimi", en: "Security check", de: "Sicherheitsprüfung", ru: "Проверка безопасности", ar: "فحص الأمان", es: "Revisión de seguridad", fr: "Audit de sécurité", az: "Təhlükəsizlik yoxlaması",
  },
  aiTaskSecurityP: {
    tr: "Projede güvenlik sorunlarını tara: sabit yazılmış anahtar/şifre, güvensiz girdi işleme, tehlikeli komut çalıştırma, eksik doğrulama. Bulgularını dosya:satır ile listele; dosya değiştirme.", en: "Scan the project for security issues: hard-coded keys/passwords, unsafe input handling, dangerous command execution, missing validation. List findings as file:line; do not modify files.", de: "Prüfe das Projekt auf Sicherheitsprobleme: fest eingebaute Schlüssel/Passwörter, unsichere Eingabeverarbeitung, gefährliche Befehlsausführung, fehlende Validierung. Liste Funde als Datei:Zeile; ändere keine Dateien.", ru: "Проверь проект на проблемы безопасности: ключи/пароли в коде, небезопасная обработка ввода, опасный запуск команд, отсутствие валидации. Перечисли находки как файл:строка; файлы не изменяй.", ar: "افحص المشروع بحثاً عن مشكلات أمنية: مفاتيح/كلمات مرور مكتوبة في الشيفرة، معالجة مدخلات غير آمنة، تنفيذ أوامر خطرة، غياب التحقق. اذكر النتائج بصيغة ملف:سطر؛ لا تعدّل الملفات.", es: "Analiza el proyecto en busca de problemas de seguridad: claves/contraseñas en el código, manejo inseguro de entradas, ejecución peligrosa de comandos, validación ausente. Lista los hallazgos como archivo:línea; no modifiques archivos.", fr: "Analyse le projet pour des problèmes de sécurité : clés/mots de passe en dur, traitement non sûr des entrées, exécution dangereuse de commandes, validation manquante. Liste les résultats en fichier:ligne ; ne modifie aucun fichier.", az: "Layihədə təhlükəsizlik problemlərini yoxla: koda yazılmış açar/parollar, təhlükəli giriş emalı, təhlükəli əmr icrası, çatışmayan yoxlama. Tapıntıları fayl:sətir kimi sadala; faylları dəyişmə.",
  },
  aiTaskSimplify: {
    tr: "Sadeleştir", en: "Simplify", de: "Vereinfachen", ru: "Упростить", ar: "بسّط", es: "Simplificar", fr: "Simplifier", az: "Sadələşdir",
  },
  aiTaskSimplifyP: {
    tr: "Projede tekrarlanan veya gereksiz karmaşık kodu bul; davranışı değiştirmeden en fazla üç küçük sadeleştirme yap, sonra derle/test et ve özetle.", en: "Find repeated or needlessly complex code; make at most three small simplifications without changing behavior, then build/test and summarize.", de: "Finde wiederholten oder unnötig komplizierten Code; mache höchstens drei kleine Vereinfachungen ohne Verhaltensänderung, dann bauen/testen und zusammenfassen.", ru: "Найди повторяющийся или лишне сложный код; сделай не более трёх небольших упрощений без изменения поведения, затем собери/протестируй и подведи итог.", ar: "ابحث عن شيفرة مكررة أو معقدة بلا داع؛ أجرِ ثلاثة تبسيطات صغيرة كحد أقصى دون تغيير السلوك، ثم ابنِ/اختبر ولخّص.", es: "Encuentra código repetido o innecesariamente complejo; haz como máximo tres simplificaciones pequeñas sin cambiar el comportamiento, luego compila/prueba y resume.", fr: "Trouve le code répété ou inutilement complexe ; fais au plus trois petites simplifications sans changer le comportement, puis compile/teste et résume.", az: "Təkrarlanan və ya lazımsız mürəkkəb kodu tap; davranışı dəyişmədən ən çoxu üç kiçik sadələşdirmə et, sonra build/test et və xülasə ver.",
  },
  aiSessionSearch: {
    tr: "Sohbetlerde ara…", en: "Search chats…", de: "Chats durchsuchen…", ru: "Поиск по чатам…", ar: "ابحث في المحادثات…", es: "Buscar chats…", fr: "Rechercher dans les chats…", az: "Söhbətlərdə axtar…",
  },
  aiSessionNone: {
    tr: "Eşleşen sohbet yok", en: "No matching chats", de: "Keine passenden Chats", ru: "Чаты не найдены", ar: "لا توجد محادثات مطابقة", es: "No hay chats que coincidan", fr: "Aucun chat correspondant", az: "Uyğun söhbət yoxdur",
  },
  aiGroupPinned: {
    tr: "Sabitlenenler", en: "Pinned", de: "Angeheftet", ru: "Закреплённые", ar: "المثبّتة", es: "Fijados", fr: "Épinglés", az: "Sancılanlar",
  },
  aiGroupToday: {
    tr: "Bugün", en: "Today", de: "Heute", ru: "Сегодня", ar: "اليوم", es: "Hoy", fr: "Aujourd’hui", az: "Bu gün",
  },
  aiGroupYesterday: {
    tr: "Dün", en: "Yesterday", de: "Gestern", ru: "Вчера", ar: "أمس", es: "Ayer", fr: "Hier", az: "Dünən",
  },
  aiGroupWeek: {
    tr: "Bu hafta", en: "This week", de: "Diese Woche", ru: "На этой неделе", ar: "هذا الأسبوع", es: "Esta semana", fr: "Cette semaine", az: "Bu həftə",
  },
  aiGroupOlder: {
    tr: "Daha eski", en: "Older", de: "Älter", ru: "Ранее", ar: "أقدم", es: "Anteriores", fr: "Plus ancien", az: "Daha köhnə",
  },
  aiRename: {
    tr: "Yeniden adlandır", en: "Rename", de: "Umbenennen", ru: "Переименовать", ar: "إعادة تسمية", es: "Renombrar", fr: "Renommer", az: "Adını dəyiş",
  },
  aiRenamePlaceholder: {
    tr: "Sohbet adı (boşsa otomatik)", en: "Chat name (empty = auto)", de: "Chat-Name (leer = automatisch)", ru: "Название чата (пусто = авто)", ar: "اسم المحادثة (فارغ = تلقائي)", es: "Nombre del chat (vacío = automático)", fr: "Nom du chat (vide = auto)", az: "Söhbət adı (boş = avtomatik)",
  },
  aiPin: {
    tr: "Sabitle", en: "Pin", de: "Anheften", ru: "Закрепить", ar: "تثبيت", es: "Fijar", fr: "Épingler", az: "Sancı",
  },
  aiUnpin: {
    tr: "Sabitlemeyi kaldır", en: "Unpin", de: "Lösen", ru: "Открепить", ar: "إلغاء التثبيت", es: "Desfijar", fr: "Désépingler", az: "Sancını qaldır",
  },
  aiExport: {
    tr: "Markdown olarak dışa aktar", en: "Export as Markdown", de: "Als Markdown exportieren", ru: "Экспорт в Markdown", ar: "تصدير بصيغة Markdown", es: "Exportar como Markdown", fr: "Exporter en Markdown", az: "Markdown kimi ixrac et",
  },
  aiDeleteCancel: {
    tr: "Vazgeç", en: "Cancel", de: "Abbrechen", ru: "Отмена", ar: "إلغاء", es: "Cancelar", fr: "Annuler", az: "Vazkeç",
  },
  aiConfirmDelete: {
    tr: "Silinsin mi?", en: "Delete?", de: "Löschen?", ru: "Удалить?", ar: "حذف؟", es: "¿Eliminar?", fr: "Supprimer ?", az: "Silinsin?",
  },
  aiMsgCount: {
    tr: "{n} ileti", en: "{n} messages", de: "{n} Nachrichten", ru: "сообщений: {n}", ar: "{n} رسائل", es: "{n} mensajes", fr: "{n} messages", az: "{n} mesaj",
  },
  aiClearUnpinned: {
    tr: "Sabitlenmemişleri sil", en: "Delete unpinned chats", de: "Nicht angeheftete löschen", ru: "Удалить незакреплённые", ar: "حذف غير المثبّتة", es: "Eliminar los no fijados", fr: "Supprimer les non épinglés", az: "Sancılmayanları sil",
  },
  aiSessionCount: {
    tr: "{n} sohbet", en: "{n} chats", de: "{n} Chats", ru: "чатов: {n}", ar: "{n} محادثات", es: "{n} chats", fr: "{n} chats", az: "{n} söhbət",
  },
  aiYou: {
    tr: "Sen", en: "You", de: "Du", ru: "Вы", ar: "أنت", es: "Tú", fr: "Toi", az: "Sən",
  },
  srReplaceToggle: {
    tr: "Değiştirmeyi aç/kapat", en: "Toggle replace", de: "Ersetzen ein/aus", ru: "Показать/скрыть замену", ar: "إظهار/إخفاء الاستبدال", es: "Mostrar/ocultar reemplazo", fr: "Afficher/masquer le remplacement", az: "Əvəzləməni aç/bağla",
  },
  srReplacePlaceholder: {
    tr: "Değiştir", en: "Replace", de: "Ersetzen", ru: "Заменить на", ar: "استبدال", es: "Reemplazar", fr: "Remplacer", az: "Əvəz et",
  },
  srWord: {
    tr: "Tam kelime", en: "Whole word", de: "Ganzes Wort", ru: "Слово целиком", ar: "كلمة كاملة", es: "Palabra completa", fr: "Mot entier", az: "Tam söz",
  },
  srPreview: {
    tr: "Önizle", en: "Preview", de: "Vorschau", ru: "Предпросмотр", ar: "معاينة", es: "Vista previa", fr: "Aperçu", az: "Önbaxış",
  },
  srReplaceAll: {
    tr: "Tümünü değiştir", en: "Replace all", de: "Alle ersetzen", ru: "Заменить все", ar: "استبدال الكل", es: "Reemplazar todo", fr: "Tout remplacer", az: "Hamısını əvəz et",
  },
  srApply: {
    tr: "Seçilenleri uygula ({n})", en: "Apply selected ({n})", de: "Auswahl anwenden ({n})", ru: "Применить выбранные ({n})", ar: "تطبيق المحدد ({n})", es: "Aplicar seleccionados ({n})", fr: "Appliquer la sélection ({n})", az: "Seçilənləri tətbiq et ({n})",
  },
  srBack: {
    tr: "Geri", en: "Back", de: "Zurück", ru: "Назад", ar: "رجوع", es: "Atrás", fr: "Retour", az: "Geri",
  },
  srPreviewCount: {
    tr: "{n} satır, {f} dosyada değişecek", en: "{n} lines in {f} files will change", de: "{n} Zeilen in {f} Dateien ändern sich", ru: "Изменится строк: {n}, файлов: {f}", ar: "سيتغير {n} سطرًا في {f} ملفًا", es: "Cambiarán {n} líneas en {f} archivos", fr: "{n} lignes dans {f} fichiers seront modifiées", az: "{f} faylda {n} sətir dəyişəcək",
  },
  srNoChange: {
    tr: "Değişecek bir şey yok", en: "Nothing to replace", de: "Nichts zu ersetzen", ru: "Нечего заменять", ar: "لا يوجد ما يُستبدل", es: "Nada que reemplazar", fr: "Rien à remplacer", az: "Dəyişəcək heç nə yoxdur",
  },
  srExclude: {
    tr: "Dahil et / hariç tut", en: "Include / exclude", de: "Einschließen / ausschließen", ru: "Включить / исключить", ar: "تضمين / استبعاد", es: "Incluir / excluir", fr: "Inclure / exclure", az: "Daxil et / çıxar",
  },
  srDirtyWarn: {
    tr: "{n} açık dosyada kaydedilmemiş değişiklik var. Değiştirme diskteki içeriği günceller; açık sekme yenilenir.", en: "{n} open files have unsaved changes. Replace edits the content on disk; open tabs get refreshed.", de: "{n} geöffnete Dateien haben ungespeicherte Änderungen. Ersetzen ändert den Inhalt auf der Festplatte; offene Tabs werden aktualisiert.", ru: "В {n} открытых файлах есть несохранённые изменения. Замена меняет содержимое на диске; открытые вкладки обновятся.", ar: "في {n} ملفات مفتوحة تغييرات غير محفوظة. الاستبدال يغيّر المحتوى على القرص وسيتم تحديث علامات التبويب المفتوحة.", es: "{n} archivos abiertos tienen cambios sin guardar. Reemplazar modifica el contenido en disco; las pestañas abiertas se actualizan.", fr: "{n} fichiers ouverts ont des modifications non enregistrées. Le remplacement modifie le contenu sur le disque ; les onglets ouverts sont actualisés.", az: "{n} açıq faylda yadda saxlanmamış dəyişiklik var. Əvəzləmə diskdəki məzmunu dəyişir; açıq sekmə yenilənir.",
  },
  srConfirm: {
    tr: "{n} satırdaki değişiklik diske yazılacak. Devam edilsin mi?", en: "Changes on {n} lines will be written to disk. Continue?", de: "Änderungen in {n} Zeilen werden auf die Festplatte geschrieben. Fortfahren?", ru: "Изменения в {n} строках будут записаны на диск. Продолжить?", ar: "سيتم كتابة التغييرات في {n} سطرًا على القرص. هل تريد المتابعة؟", es: "Los cambios en {n} líneas se escribirán en disco. ¿Continuar?", fr: "Les modifications de {n} lignes seront écrites sur le disque. Continuer ?", az: "{n} sətirdəki dəyişiklik diskə yazılacaq. Davam edilsin?",
  },
  srDone: {
    tr: "{n} satır, {f} dosyada değiştirildi", en: "Replaced {n} lines in {f} files", de: "{n} Zeilen in {f} Dateien ersetzt", ru: "Заменено строк: {n}, файлов: {f}", ar: "تم استبدال {n} سطرًا في {f} ملفًا", es: "Reemplazadas {n} líneas en {f} archivos", fr: "{n} lignes remplacées dans {f} fichiers", az: "{f} faylda {n} sətir əvəz edildi",
  },
  srSkipped: {
    tr: "{n} satır artık eşleşmediği için atlandı", en: "{n} lines skipped because they no longer match", de: "{n} Zeilen übersprungen, da sie nicht mehr passen", ru: "Пропущено строк, которые больше не совпадают: {n}", ar: "تم تخطي {n} سطرًا لأنها لم تعد مطابقة", es: "{n} líneas omitidas porque ya no coinciden", fr: "{n} lignes ignorées car elles ne correspondent plus", az: "{n} sətir artıq uyğun gəlmədiyi üçün keçildi",
  },
  srFailed: {
    tr: "{n} dosya yazılamadı", en: "{n} files could not be written", de: "{n} Dateien konnten nicht geschrieben werden", ru: "Не удалось записать файлов: {n}", ar: "تعذّرت كتابة {n} ملفات", es: "No se pudieron escribir {n} archivos", fr: "{n} fichiers n’ont pas pu être écrits", az: "{n} fayl yazıla bilmədi",
  },
  srEmptyMatch: {
    tr: "Boş eşleşen desen değiştirmede kullanılamaz", en: "A pattern that matches empty text cannot be used to replace", de: "Ein Muster, das leeren Text trifft, kann nicht zum Ersetzen verwendet werden", ru: "Шаблон, совпадающий с пустой строкой, нельзя использовать для замены", ar: "لا يمكن استخدام نمط يطابق نصًا فارغًا للاستبدال", es: "No se puede reemplazar con un patrón que coincide con texto vacío", fr: "Un motif qui correspond à un texte vide ne peut pas servir au remplacement", az: "Boş mətnə uyğun gələn nümunə əvəzləmədə istifadə edilə bilməz",
  },
  mnSelectMatches: {
    tr: "Tüm eşleşmeleri seç", en: "Select all occurrences", de: "Alle Vorkommen auswählen", ru: "Выбрать все вхождения", ar: "تحديد كل التطابقات", es: "Seleccionar todas las coincidencias", fr: "Sélectionner toutes les occurrences", az: "Bütün uyğunluqları seç",
  },
  taskRun: {
    tr: "Görevi çalıştır", en: "Run task", de: "Aufgabe ausführen", ru: "Запустить задачу", ar: "تشغيل مهمة", es: "Ejecutar tarea", fr: "Exécuter une tâche", az: "Tapşırığı işlət",
  },
  taskPlaceholder: {
    tr: "Görev ara…", en: "Search tasks…", de: "Aufgaben suchen …", ru: "Поиск задач…", ar: "ابحث عن مهمة…", es: "Buscar tareas…", fr: "Rechercher une tâche…", az: "Tapşırıq axtar…",
  },
  taskNone: {
    tr: "Görev yok. .nova/tasks.json oluştur ya da package.json'a script ekle.", en: "No tasks. Create .nova/tasks.json or add scripts to package.json.", de: "Keine Aufgaben. Lege .nova/tasks.json an oder füge Skripte zu package.json hinzu.", ru: "Задач нет. Создай .nova/tasks.json или добавь скрипты в package.json.", ar: "لا توجد مهام. أنشئ ‎.nova/tasks.json أو أضف سكربتات إلى package.json.", es: "No hay tareas. Crea .nova/tasks.json o añade scripts a package.json.", fr: "Aucune tâche. Crée .nova/tasks.json ou ajoute des scripts à package.json.", az: "Tapşırıq yoxdur. .nova/tasks.json yarat və ya package.json-a skript əlavə et.",
  },
  taskInvalid: {
    tr: "{n} görev geçersiz olduğu için atlandı (etiket, komut veya cwd hatalı)", en: "{n} tasks skipped as invalid (label, command or cwd)", de: "{n} Aufgaben als ungültig übersprungen (Label, Befehl oder cwd)", ru: "Пропущено недопустимых задач: {n} (метка, команда или cwd)", ar: "تم تخطي {n} مهام غير صالحة (التسمية أو الأمر أو cwd)", es: "{n} tareas omitidas por no ser válidas (etiqueta, comando o cwd)", fr: "{n} tâches ignorées car invalides (libellé, commande ou cwd)", az: "{n} tapşırıq yararsız olduğu üçün keçildi (etiket, əmr və ya cwd)",
  },
  taskNoFolder: {
    tr: "Görev çalıştırmak için önce bir klasör aç", en: "Open a folder first to run tasks", de: "Öffne zuerst einen Ordner, um Aufgaben auszuführen", ru: "Сначала открой папку, чтобы запускать задачи", ar: "افتح مجلدًا أولًا لتشغيل المهام", es: "Abre primero una carpeta para ejecutar tareas", fr: "Ouvre d’abord un dossier pour exécuter des tâches", az: "Tapşırıq işlətmək üçün əvvəlcə qovluq aç",
  },
  taskTrust: {
    tr: "Bu klasördeki görev komutu terminalde çalışacak:\n\n{cmd}\n\nBu klasöre güveniyor musun?", en: "This folder's task command will run in the terminal:\n\n{cmd}\n\nDo you trust this folder?", de: "Der Aufgabenbefehl dieses Ordners wird im Terminal ausgeführt:\n\n{cmd}\n\nVertraust du diesem Ordner?", ru: "Команда задачи из этой папки будет выполнена в терминале:\n\n{cmd}\n\nТы доверяешь этой папке?", ar: "سيتم تشغيل أمر المهمة من هذا المجلد في الطرفية:\n\n{cmd}\n\nهل تثق بهذا المجلد؟", es: "El comando de tarea de esta carpeta se ejecutará en el terminal:\n\n{cmd}\n\n¿Confías en esta carpeta?", fr: "La commande de tâche de ce dossier sera exécutée dans le terminal :\n\n{cmd}\n\nFais-tu confiance à ce dossier ?", az: "Bu qovluqdakı tapşırıq əmri terminalda işləyəcək:\n\n{cmd}\n\nBu qovluğa güvənirsən?",
  },
  aiModelSecAsk: {
    tr: "Sohbet modeli", en: "Chat model", de: "Chat-Modell", ru: "Модель чата", ar: "نموذج المحادثة", es: "Modelo de chat", fr: "Modèle de chat", az: "Söhbət modeli",
  },
  aiModelSecAgent: {
    tr: "Ajan modeli", en: "Agent model", de: "Agent-Modell", ru: "Модель агента", ar: "نموذج الوكيل", es: "Modelo del agente", fr: "Modèle de l’agent", az: "Agent modeli",
  },
  aiModelSecVoice: {
    tr: "Dikte modeli", en: "Dictation model", de: "Diktatmodell", ru: "Модель диктовки", ar: "نموذج الإملاء", es: "Modelo de dictado", fr: "Modèle de dictée", az: "Diktə modeli",
  },
  aiModelNone: {
    tr: "Kurulu model bulunamadı.", en: "No installed model found.", de: "Kein installiertes Modell gefunden.", ru: "Установленных моделей не найдено.", ar: "لم يُعثر على نموذج مثبّت.", es: "No se encontró ningún modelo instalado.", fr: "Aucun modèle installé trouvé.", az: "Quraşdırılmış model tapılmadı.",
  },
  aiModelPull: {
    tr: "Yüklemek için: ollama pull {m}", en: "To install: ollama pull {m}", de: "Zum Installieren: ollama pull {m}", ru: "Для установки: ollama pull {m}", ar: "للتثبيت: ollama pull {m}", es: "Para instalar: ollama pull {m}", fr: "Pour installer : ollama pull {m}", az: "Quraşdırmaq üçün: ollama pull {m}",
  },
  aiModelPick: {
    tr: "Model seç", en: "Choose model", de: "Modell wählen", ru: "Выбрать модель", ar: "اختر النموذج", es: "Elegir modelo", fr: "Choisir le modèle", az: "Model seç",
  },
  set_aiDictationLang: {
    tr: "Dikte dili", en: "Dictation language", de: "Diktatsprache", ru: "Язык диктовки", ar: "لغة الإملاء", es: "Idioma de dictado", fr: "Langue de dictée", az: "Diktə dili",
  },
  setDesc_aiDictationLang: {
    tr: "Arayüz dili: konuşman seçili arayüz dilinde yazıya çevrilir (kısa konuşmada daha doğru). Otomatik: Whisper dili kendisi tahmin eder.", en: "Interface language: your speech is transcribed in the selected interface language (more reliable for short phrases). Automatic: Whisper guesses the language itself.", de: "Oberflächensprache: Dein Gesprochenes wird in der gewählten Oberflächensprache transkribiert (bei kurzen Sätzen zuverlässiger). Automatisch: Whisper erkennt die Sprache selbst.", ru: "Язык интерфейса: речь распознаётся на выбранном языке интерфейса (надёжнее для коротких фраз). Автоматически: Whisper сам определяет язык.", ar: "لغة الواجهة: يُحوَّل كلامك إلى نص بلغة الواجهة المحددة (أدق في العبارات القصيرة). تلقائي: يخمّن Whisper اللغة بنفسه.", es: "Idioma de la interfaz: tu voz se transcribe en el idioma de interfaz elegido (más fiable en frases cortas). Automático: Whisper adivina el idioma.", fr: "Langue de l’interface : ta voix est transcrite dans la langue d’interface choisie (plus fiable pour les phrases courtes). Automatique : Whisper devine la langue.", az: "İnterfeys dili: səsin seçilmiş interfeys dilində yazıya çevrilir (qısa cümlələrdə daha dəqiq). Avtomatik: Whisper dili özü təxmin edir.",
  },
  optDictUi: {
    tr: "Arayüz dili", en: "Interface language", de: "Oberflächensprache", ru: "Язык интерфейса", ar: "لغة الواجهة", es: "Idioma de la interfaz", fr: "Langue de l’interface", az: "İnterfeys dili",
  },
  optDictAuto: {
    tr: "Otomatik algıla", en: "Detect automatically", de: "Automatisch erkennen", ru: "Определять автоматически", ar: "كشف تلقائي", es: "Detectar automáticamente", fr: "Détecter automatiquement", az: "Avtomatik aşkarla",
  },
  set_aiDictationAutoSend: {
    tr: "Dikteden sonra otomatik gönder", en: "Send automatically after dictation", de: "Nach dem Diktat automatisch senden", ru: "Отправлять автоматически после диктовки", ar: "إرسال تلقائي بعد الإملاء", es: "Enviar automáticamente tras el dictado", fr: "Envoyer automatiquement après la dictée", az: "Diktədən sonra avtomatik göndər",
  },
  setDesc_aiDictationAutoSend: {
    tr: "Açıksa mikrofonu kapattığında yazıya çevrilen metin hemen gönderilir. Kapalıyken metin kutuya yazılır; kontrol edip kendin gönderirsin.", en: "If on, the transcribed text is sent as soon as you stop the microphone. If off, the text goes into the input box so you can check it and send it yourself.", de: "Wenn aktiv, wird der transkribierte Text sofort gesendet, sobald du das Mikrofon stoppst. Sonst landet der Text im Eingabefeld und du sendest ihn selbst.", ru: "Если включено, распознанный текст отправляется сразу после остановки микрофона. Если выключено, текст попадает в поле ввода, и вы отправляете его сами.", ar: "عند التفعيل يُرسل النص المحوَّل فور إيقاف الميكروفون. عند الإيقاف يُكتب النص في خانة الإدخال لتراجعه وترسله بنفسك.", es: "Si está activado, el texto transcrito se envía en cuanto detienes el micrófono. Si no, el texto va al cuadro de entrada para que lo revises y lo envíes tú.", fr: "Si activé, le texte transcrit est envoyé dès que tu arrêtes le micro. Sinon, le texte va dans la zone de saisie pour que tu le vérifies et l’envoies toi-même.", az: "Aktivdirsə, mikrofonu dayandıranda yazıya çevrilən mətn dərhal göndərilir. Deaktivdirsə, mətn daxiletmə xanasına yazılır; yoxlayıb özün göndərirsən.",
  },
  set_aiAskModel: {
    tr: "Sohbet modeli (panelden seçilir)", en: "Chat model (chosen in the panel)", de: "Chat-Modell (im Panel gewählt)", ru: "Модель чата (выбирается в панели)", ar: "نموذج المحادثة (يُختار من اللوحة)", es: "Modelo de chat (se elige en el panel)", fr: "Modèle de chat (choisi dans le panneau)", az: "Söhbət modeli (paneldən seçilir)",
  },
  set_aiAgentModel: {
    tr: "Ajan modeli (panelden seçilir)", en: "Agent model (chosen in the panel)", de: "Agent-Modell (im Panel gewählt)", ru: "Модель агента (выбирается в панели)", ar: "نموذج الوكيل (يُختار من اللوحة)", es: "Modelo del agente (se elige en el panel)", fr: "Modèle de l’agent (choisi dans le panneau)", az: "Agent modeli (paneldən seçilir)",
  },
  set_aiDictationModel: {
    tr: "Dikte modeli (panelden seçilir)", en: "Dictation model (chosen in the panel)", de: "Diktatmodell (im Panel gewählt)", ru: "Модель диктовки (выбирается в панели)", ar: "نموذج الإملاء (يُختار من اللوحة)", es: "Modelo de dictado (se elige en el panel)", fr: "Modèle de dictée (choisi dans le panneau)", az: "Diktə modeli (paneldən seçilir)",
  },
  grpAiPersona: {
    tr: "Kişiselleştirme", en: "Personalization", de: "Personalisierung", ru: "Персонализация", ar: "التخصيص", es: "Personalización", fr: "Personnalisation", az: "Fərdiləşdirmə",
  },
  set_aiPersonaStyle: {
    tr: "Yanıt tarzı", en: "Response style", de: "Antwortstil", ru: "Стиль ответов", ar: "أسلوب الردود", es: "Estilo de respuesta", fr: "Style de réponse", az: "Cavab üslubu",
  },
  setDesc_aiPersonaStyle: {
    tr: "Asistanın yanıt uzunluğunu ve ayrıntı düzeyini belirler. Her iki modda geçerlidir.", en: "Sets how long and detailed the assistant's answers are. Applies to both modes.", de: "Legt Länge und Detailgrad der Antworten fest. Gilt für beide Modi.", ru: "Задаёт длину и подробность ответов. Действует в обоих режимах.", ar: "يحدد طول الردود ومستوى تفصيلها. يسري في الوضعين.", es: "Define la longitud y el detalle de las respuestas. Vale para ambos modos.", fr: "Définit la longueur et le niveau de détail des réponses. Valable pour les deux modes.", az: "Cavabların uzunluğunu və detal səviyyəsini təyin edir. Hər iki rejimdə keçərlidir.",
  },
  optStyleConcise: {
    tr: "Kısa", en: "Concise", de: "Knapp", ru: "Кратко", ar: "موجز", es: "Breve", fr: "Concis", az: "Qısa",
  },
  optStyleBalanced: {
    tr: "Dengeli", en: "Balanced", de: "Ausgewogen", ru: "Сбалансированно", ar: "متوازن", es: "Equilibrado", fr: "Équilibré", az: "Balanslı",
  },
  optStyleDetailed: {
    tr: "Ayrıntılı", en: "Detailed", de: "Ausführlich", ru: "Подробно", ar: "مفصّل", es: "Detallado", fr: "Détaillé", az: "Ətraflı",
  },
  set_aiPersonaTone: {
    tr: "Ton", en: "Tone", de: "Ton", ru: "Тон", ar: "النبرة", es: "Tono", fr: "Ton", az: "Ton",
  },
  setDesc_aiPersonaTone: {
    tr: "Asistanın konuşma üslubu: samimi, nötr veya resmi.", en: "The assistant's voice: friendly, neutral or formal.", de: "Sprechstil des Assistenten: freundlich, neutral oder formell.", ru: "Манера общения ассистента: дружелюбная, нейтральная или официальная.", ar: "أسلوب حديث المساعد: ودّي أو محايد أو رسمي.", es: "El estilo del asistente: cercano, neutro o formal.", fr: "Le ton de l'assistant : amical, neutre ou formel.", az: "Köməkçinin danışıq tərzi: səmimi, neytral və ya rəsmi.",
  },
  optToneFriendly: {
    tr: "Samimi", en: "Friendly", de: "Freundlich", ru: "Дружелюбный", ar: "ودّي", es: "Cercano", fr: "Amical", az: "Səmimi",
  },
  optToneNeutral: {
    tr: "Nötr", en: "Neutral", de: "Neutral", ru: "Нейтральный", ar: "محايد", es: "Neutro", fr: "Neutre", az: "Neytral",
  },
  optToneFormal: {
    tr: "Resmi", en: "Formal", de: "Formell", ru: "Официальный", ar: "رسمي", es: "Formal", fr: "Formel", az: "Rəsmi",
  },
  set_aiPersonaLevel: {
    tr: "Deneyim seviyen", en: "Your experience level", de: "Dein Erfahrungsstand", ru: "Твой уровень опыта", ar: "مستوى خبرتك", es: "Tu nivel de experiencia", fr: "Ton niveau d'expérience", az: "Təcrübə səviyyən",
  },
  setDesc_aiPersonaLevel: {
    tr: "Yeni başlayana terimleri açıklar, deneyliye doğrudan teknik ayrıntıya girer.", en: "Explains terms to beginners and goes straight to technical detail for experts.", de: "Erklärt Einsteigern Begriffe, geht bei Profis direkt ins Detail.", ru: "Новичкам объясняет термины, опытным сразу даёт технические детали.", ar: "يشرح المصطلحات للمبتدئ ويدخل في التفاصيل التقنية مباشرة للخبير.", es: "Explica los términos a quien empieza y va al detalle técnico con quien ya sabe.", fr: "Explique les termes aux débutants et va droit au détail technique pour les experts.", az: "Yeni başlayana terminləri izah edir, təcrübəliyə birbaşa texniki detala keçir.",
  },
  optLevelBeginner: {
    tr: "Yeni başlıyorum", en: "Beginner", de: "Einsteiger", ru: "Новичок", ar: "مبتدئ", es: "Principiante", fr: "Débutant", az: "Yeni başlayıram",
  },
  optLevelIntermediate: {
    tr: "Orta", en: "Intermediate", de: "Fortgeschritten", ru: "Средний", ar: "متوسط", es: "Intermedio", fr: "Intermédiaire", az: "Orta",
  },
  optLevelExpert: {
    tr: "Deneyimli", en: "Expert", de: "Experte", ru: "Эксперт", ar: "خبير", es: "Experto", fr: "Expert", az: "Təcrübəli",
  },
  set_aiPersonaProfile: {
    tr: "Hakkında / tercihlerin", en: "About you / preferences", de: "Über dich / Vorlieben", ru: "О тебе / предпочтения", ar: "نبذة عنك / تفضيلاتك", es: "Sobre ti / preferencias", fr: "À propos de toi / préférences", az: "Haqqında / seçimlərin",
  },
  setDesc_aiPersonaProfile: {
    tr: "Kısa bir not (ör. \"React ve TypeScript kullanıyorum, 2 boşluk girinti\"). Her istekle yalnız yerel modele gider, cihazdan çıkmaz. Kişisel veri yazma.", en: "A short note (e.g. \"I use React and TypeScript, 2-space indent\"). Sent with each request to the local model only; it never leaves your device. Don't write personal data.", de: "Eine kurze Notiz (z. B. \"Ich nutze React und TypeScript, 2 Leerzeichen\"). Geht bei jeder Anfrage nur ans lokale Modell, nie vom Gerät. Keine persönlichen Daten eintragen.", ru: "Короткая заметка (напр. «Использую React и TypeScript, отступ 2 пробела»). Уходит только в локальную модель, с устройства не выходит. Не пиши личные данные.", ar: "ملاحظة قصيرة (مثل «أستخدم React وTypeScript بمسافتين»). تُرسل مع كل طلب إلى النموذج المحلي فقط ولا تغادر جهازك. لا تكتب بيانات شخصية.", es: "Una nota breve (p. ej. «Uso React y TypeScript, sangría de 2 espacios»). Va solo al modelo local con cada petición y no sale del dispositivo. No escribas datos personales.", fr: "Une courte note (ex. « J'utilise React et TypeScript, indentation de 2 espaces »). Envoyée uniquement au modèle local, elle ne quitte pas l'appareil. N'écris pas de données personnelles.", az: "Qısa qeyd (məs. «React və TypeScript işlədirəm, 2 boşluq girinti»). Hər sorğu ilə yalnız yerli modelə gedir, cihazdan çıxmır. Şəxsi məlumat yazma.",
  },
  set_aiContextPreview: {
    tr: "Gönderilecek bağlamı göster", en: "Show the context to be sent", de: "Zu sendenden Kontext anzeigen", ru: "Показывать отправляемый контекст", ar: "إظهار السياق الذي سيُرسل", es: "Mostrar el contexto que se enviará", fr: "Afficher le contexte envoyé", az: "Göndəriləcək konteksti göstər",
  },
  setDesc_aiContextPreview: {
    tr: "Giriş kutusunun üstünde, mesajla birlikte gidecek dosya veya seçimi gösterir; tıklayarak bağlamı kapatabilirsin.", en: "Shows above the input which file or selection goes with your message; click it to turn context off.", de: "Zeigt über dem Eingabefeld, welche Datei oder Auswahl mitgeht; per Klick schaltest du den Kontext aus.", ru: "Над полем ввода показывает, какой файл или выделение уйдёт с сообщением; по клику контекст отключается.", ar: "يعرض فوق حقل الإدخال الملف أو التحديد المرافق لرسالتك؛ انقر لإيقاف السياق.", es: "Muestra sobre el cuadro qué archivo o selección acompaña al mensaje; haz clic para desactivar el contexto.", fr: "Affiche au-dessus de la saisie le fichier ou la sélection joint au message ; clique pour désactiver le contexte.", az: "Giriş qutusunun üstündə mesajla gedəcək fayl və ya seçimi göstərir; klikləyib konteksti söndürə bilərsən.",
  },
  aiCtxSel: {
    tr: "{n} satır seçili", en: "{n} lines selected", de: "{n} Zeilen markiert", ru: "Выделено строк: {n}", ar: "{n} أسطر محددة", es: "{n} líneas seleccionadas", fr: "{n} lignes sélectionnées", az: "{n} sətir seçilib",
  },
  aiCtxSecret: {
    tr: "gizli dosya, gönderilmez", en: "secret file, not sent", de: "geheime Datei, wird nicht gesendet", ru: "секретный файл, не отправляется", ar: "ملف سري، لا يُرسل", es: "archivo secreto, no se envía", fr: "fichier secret, non envoyé", az: "gizli fayl, göndərilmir",
  },
  aiCtxSecretTip: {
    tr: "Bu dosya anahtar/parola içerebilir (.env, .pem, kimlik bilgisi); içeriği yapay zekâya hiç gönderilmez.", en: "This file may contain keys or passwords (.env, .pem, credentials); its content is never sent to the AI.", de: "Diese Datei kann Schlüssel oder Passwörter enthalten (.env, .pem, Zugangsdaten); ihr Inhalt wird nie an die KI gesendet.", ru: "Файл может содержать ключи или пароли (.env, .pem, учётные данные); его содержимое никогда не отправляется ИИ.", ar: "قد يحتوي هذا الملف على مفاتيح أو كلمات مرور (.env, .pem, بيانات اعتماد)؛ لا يُرسل محتواه إلى الذكاء الاصطناعي أبدًا.", es: "Este archivo puede contener claves o contraseñas (.env, .pem, credenciales); su contenido nunca se envía a la IA.", fr: "Ce fichier peut contenir des clés ou mots de passe (.env, .pem, identifiants) ; son contenu n’est jamais envoyé à l’IA.", az: "Bu fayl açar və ya parol ehtiva edə bilər (.env, .pem, kimlik məlumatı); məzmunu süni intellektə heç vaxt göndərilmir.",
  },
  aiCtxSize: {
    tr: "{n} karakter", en: "{n} characters", de: "{n} Zeichen", ru: "{n} символов", ar: "{n} حرف", es: "{n} caracteres", fr: "{n} caractères", az: "{n} simvol",
  },
  aiCtxTrunc: {
    tr: "ilk {n} karakter", en: "first {n} characters", de: "erste {n} Zeichen", ru: "первые {n} символов", ar: "أول {n} حرف", es: "primeros {n} caracteres", fr: "{n} premiers caractères", az: "ilk {n} simvol",
  },
  aiCtxFile: {
    tr: "dosya başı", en: "start of file", de: "Dateianfang", ru: "начало файла", ar: "بداية الملف", es: "inicio del archivo", fr: "début du fichier", az: "faylın əvvəli",
  },
  aiCtxOn: {
    tr: "Bu mesajla yerel modele gider. Kapatmak için tıkla.", en: "Goes to the local model with this message. Click to turn off.", de: "Geht mit dieser Nachricht ans lokale Modell. Klicken zum Ausschalten.", ru: "Уйдёт в локальную модель вместе с сообщением. Нажми, чтобы отключить.", ar: "يُرسل إلى النموذج المحلي مع هذه الرسالة. انقر للإيقاف.", es: "Va al modelo local con este mensaje. Haz clic para desactivar.", fr: "Part vers le modèle local avec ce message. Clique pour désactiver.", az: "Bu mesajla yerli modelə gedir. Söndürmək üçün klikləyin.",
  },
  aiCtxOff: {
    tr: "Bağlam kapalı: yalnız yazdığın metin gider. Açmak için tıkla.", en: "Context off: only what you type is sent. Click to turn on.", de: "Kontext aus: nur dein Text wird gesendet. Klicken zum Einschalten.", ru: "Контекст отключён: уходит только твой текст. Нажми, чтобы включить.", ar: "السياق متوقف: يُرسل نصك فقط. انقر للتشغيل.", es: "Contexto desactivado: solo se envía lo que escribes. Haz clic para activarlo.", fr: "Contexte désactivé : seul ton texte est envoyé. Clique pour l'activer.", az: "Kontekst söndürülüb: yalnız yazdığın mətn gedir. Yandırmaq üçün klikləyin.",
  },
  aiSelExplain: {
    tr: "Seçili kodu açıkla", en: "Explain the selected code", de: "Erkläre den markierten Code", ru: "Объясни выделенный код", ar: "اشرح الكود المحدد", es: "Explica el código seleccionado", fr: "Explique le code sélectionné", az: "Seçilmiş kodu izah et",
  },
  aiSelBugs: {
    tr: "Seçimdeki hataları bul", en: "Find bugs in the selection", de: "Finde Fehler in der Auswahl", ru: "Найди ошибки в выделении", ar: "ابحث عن الأخطاء في التحديد", es: "Busca errores en la selección", fr: "Trouve les bugs dans la sélection", az: "Seçimdəki xətaları tap",
  },
  aiSelSimplify: {
    tr: "Seçimi sadeleştir", en: "Simplify the selection", de: "Vereinfache die Auswahl", ru: "Упрости выделенное", ar: "بسّط التحديد", es: "Simplifica la selección", fr: "Simplifie la sélection", az: "Seçimi sadələşdir",
  },
  aiSelDoc: {
    tr: "Seçime yorum ekle", en: "Document the selection", de: "Dokumentiere die Auswahl", ru: "Задокументируй выделенное", ar: "وثّق التحديد", es: "Documenta la selección", fr: "Documente la sélection", az: "Seçimə şərh əlavə et",
  },
  set_aiSmartInsight: {
    tr: "Akıllı başlık ve devam önerileri", en: "Smart title and follow-up suggestions", de: "Intelligenter Titel und Folgevorschläge", ru: "Умный заголовок и подсказки продолжения", ar: "عنوان ذكي واقتراحات المتابعة", es: "Título inteligente y sugerencias de seguimiento", fr: "Titre intelligent et suggestions de suite", az: "Ağıllı başlıq və davam təklifləri",
  },
  setDesc_aiSmartInsight: {
    tr: "Her yanıttan sonra yerel modele kısa bir ek istek atar: sohbet başlığı ve 3 devam sorusu üretir. Yalnız ilk mesajın ve yanıtın başı yerel Ollama'ya gider, cihazdan çıkmaz. Kapatırsan başlık kural tabanlı, yerelde ve ek istek olmadan kurulur.", en: "After each reply a short extra request goes to the local model to make a chat title and 3 follow-up questions. Only the first message and the start of the reply go to local Ollama and never leave your device. If off, the title is built by local rules with no extra request.", de: "Nach jeder Antwort geht eine kurze Zusatzanfrage ans lokale Modell: Chat-Titel und 3 Folgefragen. Nur die erste Nachricht und der Anfang der Antwort gehen an das lokale Ollama und verlassen nie das Gerät. Aus: Titel per lokaler Regel, ohne Zusatzanfrage.", ru: "После каждого ответа в локальную модель уходит короткий доп. запрос: заголовок чата и 3 уточняющих вопроса. В локальный Ollama попадают только первое сообщение и начало ответа, с устройства они не уходят. Если выключено, заголовок строится локальными правилами без доп. запроса.", ar: "بعد كل رد يُرسل طلب إضافي قصير إلى النموذج المحلي لإنشاء عنوان للمحادثة و3 أسئلة متابعة. يصل إلى Ollama المحلي فقط أول رسالة وبداية الرد ولا يغادران جهازك. عند الإيقاف يُبنى العنوان بقواعد محلية دون طلب إضافي.", es: "Tras cada respuesta se envía una petición breve al modelo local para crear un título y 3 preguntas de seguimiento. Solo el primer mensaje y el inicio de la respuesta van a Ollama local y no salen del dispositivo. Si lo apagas, el título se crea con reglas locales sin petición extra.", fr: "Après chaque réponse, une courte requête supplémentaire va au modèle local pour créer un titre et 3 questions de suite. Seuls le premier message et le début de la réponse vont à Ollama local et ne quittent pas l'appareil. Désactivé : titre par règles locales, sans requête en plus.", az: "Hər cavabdan sonra yerli modelə qısa əlavə sorğu gedir: söhbət başlığı və 3 davam sualı yaradır. Yalnız ilk mesaj və cavabın əvvəli yerli Ollama-ya gedir, cihazdan çıxmır. Söndürsən başlıq yerli qaydalarla, əlavə sorğusuz qurulur.",
  },
  set_aiPersonaLangNotes: {
    tr: "Dile özel notlar", en: "Per-language notes", de: "Sprachspezifische Notizen", ru: "Заметки по языкам", ar: "ملاحظات لكل لغة", es: "Notas por lenguaje", fr: "Notes par langage", az: "Dilə görə qeydlər",
  },
  setDesc_aiPersonaLangNotes: {
    tr: "\"dil: not; dil2: not\" biçiminde (ör. \"python: tip ipuçları kullan; ts: strict, 2 boşluk\"). Yalnız açık dosyanın diline uyan not modele gider. Kişisel veri yazma.", en: "Format \"language: note; language2: note\" (e.g. \"python: use type hints; ts: strict, 2 spaces\"). Only the note matching the open file's language goes to the model. Don't write personal data.", de: "Format \"Sprache: Notiz; Sprache2: Notiz\" (z. B. \"python: Typhinweise nutzen; ts: strict, 2 Leerzeichen\"). Nur die zur geöffneten Datei passende Notiz geht ans Modell. Keine persönlichen Daten eintragen.", ru: "Формат «язык: заметка; язык2: заметка» (напр. «python: используй аннотации типов; ts: strict, 2 пробела»). В модель уходит только заметка для языка открытого файла. Не пиши личные данные.", ar: "بالصيغة «اللغة: ملاحظة؛ لغة2: ملاحظة» (مثل «python: استخدم تلميحات الأنواع؛ ts: strict، مسافتان»). تُرسل إلى النموذج فقط الملاحظة المطابقة للغة الملف المفتوح. لا تكتب بيانات شخصية.", es: "Formato «lenguaje: nota; lenguaje2: nota» (p. ej. «python: usa type hints; ts: strict, 2 espacios»). Solo la nota del lenguaje del archivo abierto va al modelo. No escribas datos personales.", fr: "Format « langage : note ; langage2 : note » (ex. « python : utilise les type hints ; ts : strict, 2 espaces »). Seule la note du langage du fichier ouvert va au modèle. N'écris pas de données personnelles.", az: "«dil: qeyd; dil2: qeyd» formatında (məs. «python: tip işarələrindən istifadə et; ts: strict, 2 boşluq»). Modelə yalnız açıq faylın dilinə uyğun qeyd gedir. Şəxsi məlumat yazma.",
  },
  aiFollowups: {
    tr: "Devam önerileri", en: "Follow-up suggestions", de: "Folgevorschläge", ru: "Подсказки продолжения", ar: "اقتراحات المتابعة", es: "Sugerencias de seguimiento", fr: "Suggestions de suite", az: "Davam təklifləri",
  },
  grpAgentWin: {
    tr: "Ajan Penceresi", en: "Agent Window", de: "Agent-Fenster", ru: "Окно агента", ar: "نافذة الوكيل", es: "Ventana del agente", fr: "Fenêtre d'agent", az: "Agent Pəncərəsi",
  },
  set_agentWinPrewarm: {
    tr: "Ajan Penceresi'ni arka planda hazır tut", en: "Keep Agent Window ready in the background", de: "Agent-Fenster im Hintergrund bereithalten", ru: "Держать окно агента готовым в фоне", ar: "إبقاء نافذة الوكيل جاهزة في الخلفية", es: "Mantener la ventana del agente lista en segundo plano", fr: "Garder la fenêtre d'agent prête en arrière-plan", az: "Agent Pəncərəsini arxa planda hazır saxla",
  },
  setDesc_agentWinPrewarm: {
    tr: "Uygulama açıldıktan sonra pencere gizli olarak yüklenir; düğmeye basınca anında açılır, kapatınca gizlenir. Kapalıyken her açılışta yeniden yüklenir ve bellek boşalır. Hiçbir veri gönderilmez.", en: "After startup the window loads hidden, so it opens instantly and is hidden (not destroyed) when closed. When off, it loads on every open and frees its memory. No data is sent anywhere.", de: "Das Fenster wird nach dem Start versteckt geladen und öffnet sich sofort; beim Schließen wird es nur ausgeblendet. Ausgeschaltet wird es bei jedem Öffnen neu geladen und gibt Speicher frei. Es werden keine Daten gesendet.", ru: "После запуска окно загружается скрытым и открывается мгновенно; при закрытии оно лишь скрывается. Если выключено, окно загружается при каждом открытии и освобождает память. Данные никуда не отправляются.", ar: "بعد بدء التطبيق تُحمَّل النافذة مخفية فتفتح فوراً، وعند الإغلاق تُخفى فقط. عند الإيقاف تُحمَّل في كل مرة وتُحرَّر الذاكرة. لا تُرسل أي بيانات.", es: "Tras el inicio la ventana se carga oculta y se abre al instante; al cerrarla solo se oculta. Si lo desactivas, se carga en cada apertura y libera memoria. No se envían datos.", fr: "Après le démarrage, la fenêtre se charge masquée et s’ouvre instantanément ; à la fermeture elle est seulement masquée. Désactivé, elle se recharge à chaque ouverture et libère la mémoire. Aucune donnée n’est envoyée.", az: "Açılışdan sonra pəncərə gizli yüklənir və dərhal açılır; bağlananda yalnız gizlədilir. Söndürülübsə hər açılışda yenidən yüklənir və yaddaş boşalır. Heç bir məlumat göndərilmir.",
  },
  set_agentWinAlwaysOnTop: {
    tr: "Ajan Penceresi her zaman üstte", en: "Keep Agent Window on top", de: "Agent-Fenster immer im Vordergrund", ru: "Окно агента всегда поверх окон", ar: "إبقاء نافذة الوكيل في المقدمة دائماً", es: "La ventana del agente siempre encima", fr: "Fenêtre d'agent toujours au premier plan", az: "Agent Pəncərəsi həmişə üstdə",
  },
  setDesc_agentWinAlwaysOnTop: {
    tr: "Kod yazarken ajanı yan tarafta açık tutmak için pencere diğer pencerelerin üstünde kalır.", en: "Keeps the window above other windows so you can leave the agent beside your code.", de: "Das Fenster bleibt über anderen Fenstern, damit der Agent neben dem Code sichtbar bleibt.", ru: "Окно остаётся поверх других, чтобы агент был рядом с кодом.", ar: "تبقى النافذة فوق النوافذ الأخرى لتبقي الوكيل بجانب الشيفرة.", es: "La ventana queda sobre las demás para dejar el agente junto a tu código.", fr: "La fenêtre reste au-dessus des autres pour garder l’agent à côté du code.", az: "Agent kodun yanında qala bilsin deyə pəncərə digərlərinin üstündə qalır.",
  },
  set_agentWinButton: {
    tr: "Ajan Penceresi düğmesini başlıkta göster", en: "Show Agent Window button in the title bar", de: "Agent-Fenster-Schaltfläche in der Titelleiste anzeigen", ru: "Показывать кнопку окна агента в заголовке", ar: "إظهار زر نافذة الوكيل في شريط العنوان", es: "Mostrar el botón de la ventana del agente en la barra de título", fr: "Afficher le bouton de la fenêtre d'agent dans la barre de titre", az: "Başlıqda Agent Pəncərəsi düyməsini göstər",
  },
  setDesc_agentWinButton: {
    tr: "Klasör açık değilken düğme zaten görünmez. Gizliyken pencere komut paletinden açılır.", en: "The button is already hidden while no folder is open. When hidden, open the window from the command palette.", de: "Ohne geöffneten Ordner ist die Schaltfläche ohnehin ausgeblendet. Ausgeblendet öffnest du das Fenster über die Befehlspalette.", ru: "Без открытой папки кнопка и так скрыта. Когда она скрыта, открывайте окно через палитру команд.", ar: "يكون الزر مخفياً أصلاً عند عدم فتح مجلد. عند الإخفاء افتح النافذة من لوحة الأوامر.", es: "Sin carpeta abierta el botón ya se oculta. Oculto, abre la ventana desde la paleta de comandos.", fr: "Sans dossier ouvert, le bouton est déjà masqué. Masqué, ouvrez la fenêtre depuis la palette de commandes.", az: "Qovluq açıq olmayanda düymə onsuz da görünmür. Gizlidirsə pəncərəni komanda panelindən aç.",
  },
  aiUsageTotal: {
    tr: "Oturum toplamı: {in} giriş / {out} çıkış token", en: "Session total: {in} in / {out} out tokens", de: "Sitzung gesamt: {in} Eingabe- / {out} Ausgabe-Token", ru: "Всего за сессию: {in} вх. / {out} исх. токенов", ar: "إجمالي الجلسة: {in} رمز إدخال / {out} رمز إخراج", es: "Total de la sesión: {in} de entrada / {out} de salida (tokens)", fr: "Total de la session : {in} en entrée / {out} en sortie (jetons)", az: "Sessiya cəmi: {in} giriş / {out} çıxış token",
  },
  aiProjInstr: {
    tr: "Yönergeler: {file}", en: "Instructions: {file}", de: "Anweisungen: {file}", ru: "Инструкции: {file}", ar: "التعليمات: {file}", es: "Instrucciones: {file}", fr: "Consignes : {file}", az: "Təlimatlar: {file}",
  },
  aiProjInstrTip: {
    tr: "Bu dosyanın ilk {n} karakteri her istekte sistem istemine eklenir ve yapay zekâ sağlayıcına gider. Gizli bilgi yazma.", en: "The first {n} characters of this file are added to the system prompt of every request and sent to your AI provider. Do not put secrets in it.", de: "Die ersten {n} Zeichen dieser Datei werden bei jeder Anfrage dem Systemprompt hinzugefügt und an Ihren KI-Anbieter gesendet. Keine Geheimnisse hineinschreiben.", ru: "Первые {n} символов этого файла добавляются в системный промпт каждого запроса и отправляются вашему ИИ-провайдеру. Не храните в нём секреты.", ar: "تُضاف أول {n} حرفًا من هذا الملف إلى موجّه النظام في كل طلب وتُرسل إلى مزوّد الذكاء الاصطناعي لديك. لا تكتب فيه أسرارًا.", es: "Los primeros {n} caracteres de este archivo se añaden al prompt del sistema de cada solicitud y se envían a tu proveedor de IA. No guardes secretos en él.", fr: "Les {n} premiers caractères de ce fichier sont ajoutés au prompt système de chaque requête et envoyés à votre fournisseur d’IA. N’y mettez aucun secret.", az: "Bu faylın ilk {n} simvolu hər sorğunun sistem təlimatına əlavə olunur və süni intellekt təminatçınıza göndərilir. İçinə gizli məlumat yazmayın.",
  },
  aiPlanTitle: {
    tr: "Plan — uygulanacak adımları seç", en: "Plan — choose the steps to apply", de: "Plan — Schritte zum Ausführen wählen", ru: "План — выберите шаги для выполнения", ar: "الخطة — اختر الخطوات المراد تنفيذها", es: "Plan: elige los pasos a aplicar", fr: "Plan — choisis les étapes à appliquer", az: "Plan — tətbiq ediləcək addımları seç",
  },
  aiPlanApply: {
    tr: "Seçilenleri uygula ({n})", en: "Apply selected ({n})", de: "Auswahl ausführen ({n})", ru: "Выполнить выбранное ({n})", ar: "تنفيذ المحدد ({n})", es: "Aplicar seleccionados ({n})", fr: "Appliquer la sélection ({n})", az: "Seçilənləri tətbiq et ({n})",
  },
  aiPlanSent: {
    tr: "Onaylanan adımlar gönderildi", en: "Approved steps sent", de: "Freigegebene Schritte gesendet", ru: "Одобренные шаги отправлены", ar: "أُرسلت الخطوات المعتمدة", es: "Pasos aprobados enviados", fr: "Étapes approuvées envoyées", az: "Təsdiqlənmiş addımlar göndərildi",
  },
  aiCtxMeter: {
    tr: "Bağlam: {used} / {max} (%{pct})", en: "Context: {used} / {max} ({pct}%)", de: "Kontext: {used} / {max} ({pct} %)", ru: "Контекст: {used} / {max} ({pct}%)", ar: "السياق: {used} / {max} ({pct}%)", es: "Contexto: {used} / {max} ({pct}%)", fr: "Contexte : {used} / {max} ({pct} %)", az: "Kontekst: {used} / {max} ({pct}%)",
  },
  aiCtxMeterTip: {
    tr: "Son istemin token sayısı / modelin bildirdiği en büyük bağlam. Etkin pencere daha küçük olabilir.", en: "Tokens of the last prompt / the model's reported maximum context. The effective window may be smaller.", de: "Tokens der letzten Anfrage / vom Modell gemeldeter maximaler Kontext. Das effektive Fenster kann kleiner sein.", ru: "Токены последнего запроса / максимальный контекст модели. Фактическое окно может быть меньше.", ar: "رموز آخر طلب / أقصى سياق يعلنه النموذج. قد تكون النافذة الفعلية أصغر.", es: "Tokens de la última petición / contexto máximo del modelo. La ventana efectiva puede ser menor.", fr: "Tokens de la dernière requête / contexte maximal du modèle. La fenêtre effective peut être plus petite.", az: "Son sorğunun token sayı / modelin bildirdiyi maksimum kontekst. Effektiv pəncərə daha kiçik ola bilər.",
  },
  aiCtxMeterWarn: {
    tr: "Bağlam dolmak üzere: yeni sohbet aç ya da eski iletileri sil.", en: "Context is nearly full: start a new chat or delete old messages.", de: "Kontext fast voll: neuen Chat starten oder alte Nachrichten löschen.", ru: "Контекст почти заполнен: начните новый чат или удалите старые сообщения.", ar: "السياق يكاد يمتلئ: ابدأ محادثة جديدة أو احذف الرسائل القديمة.", es: "El contexto casi está lleno: abre un chat nuevo o borra mensajes antiguos.", fr: "Le contexte est presque plein : ouvre un nouveau chat ou supprime d’anciens messages.", az: "Kontekst dolmaq üzrədir: yeni söhbət aç və ya köhnə mesajları sil.",
  },
  set_aiCtxBudget: {
    tr: "Uzun sohbeti otomatik kısalt (bağlam bütçesi)", en: "Trim long chats automatically (context budget)", de: "Lange Chats automatisch kürzen (Kontextbudget)", ru: "Автоматически сокращать длинные чаты (бюджет контекста)", ar: "تقصير المحادثات الطويلة تلقائيًا (ميزانية السياق)", es: "Recortar chats largos automáticamente (presupuesto de contexto)", fr: "Raccourcir automatiquement les longues discussions (budget de contexte)", az: "Uzun söhbəti avtomatik qısalt (kontekst büdcəsi)",
  },
  setDesc_aiCtxBudget: {
    tr: "Seçtiğin token bütçesi aşılırsa modele en eski iletiler gönderilmez (sohbetin kendisi silinmez). Modelin gerçek penceresine göre seç; kapalıysa hiçbir şey kısaltılmaz.", en: "If the chosen token budget is exceeded, the oldest messages are not sent to the model (the chat itself is not deleted). Pick it to match your model's real window; when off, nothing is trimmed.", de: "Wird das gewählte Token-Budget überschritten, werden die ältesten Nachrichten nicht ans Modell gesendet (der Chat bleibt erhalten). Passend zum echten Fenster des Modells wählen; aus = nichts wird gekürzt.", ru: "Если выбранный бюджет токенов превышен, самые старые сообщения не отправляются модели (сам чат не удаляется). Выберите по реальному окну модели; выключено — ничего не сокращается.", ar: "إذا تجاوزت ميزانية الرموز المختارة فلن تُرسل أقدم الرسائل إلى النموذج (لا تُحذف المحادثة نفسها). اخترها بحسب نافذة نموذجك الفعلية؛ وعند الإيقاف لا يُقصَّر شيء.", es: "Si se supera el presupuesto de tokens elegido, los mensajes más antiguos no se envían al modelo (el chat no se borra). Elígelo según la ventana real de tu modelo; desactivado, no se recorta nada.", fr: "Si le budget de tokens choisi est dépassé, les messages les plus anciens ne sont pas envoyés au modèle (la discussion n’est pas supprimée). Choisis-le selon la fenêtre réelle du modèle ; désactivé, rien n’est raccourci.", az: "Seçilən token büdcəsi aşılarsa ən köhnə mesajlar modelə göndərilmir (söhbətin özü silinmir). Modelin real pəncərəsinə görə seç; söndürülübsə heç nə qısaldılmır.",
  },
  optCtxOff: {
    tr: "Kapalı", en: "Off", de: "Aus", ru: "Выкл.", ar: "متوقف", es: "Desactivado", fr: "Désactivé", az: "Söndürülüb",
  },
  aiCtxTrimmed: {
    tr: "Bağlam bütçesi için {n} eski ileti bu istekte modele gönderilmedi.", en: "{n} older message(s) were not sent to the model in this request (context budget).", de: "{n} ältere Nachricht(en) wurden bei dieser Anfrage nicht ans Modell gesendet (Kontextbudget).", ru: "Старых сообщений не отправлено модели в этом запросе (бюджет контекста): {n}.", ar: "لم تُرسل {n} رسالة قديمة إلى النموذج في هذا الطلب (ميزانية السياق).", es: "{n} mensaje(s) antiguo(s) no se enviaron al modelo en esta solicitud (presupuesto de contexto).", fr: "{n} ancien(s) message(s) non envoyé(s) au modèle pour cette requête (budget de contexte).", az: "Kontekst büdcəsi üçün {n} köhnə mesaj bu sorğuda modelə göndərilmədi.",
  },
  aiRisk_write: {
    tr: "Risk: dosya değiştirebilir", en: "Risk: may modify files", de: "Risiko: kann Dateien ändern", ru: "Риск: может изменять файлы", ar: "الخطورة: قد يعدّل الملفات", es: "Riesgo: puede modificar archivos", fr: "Risque : peut modifier des fichiers", az: "Risk: faylları dəyişə bilər",
  },
  aiRisk_network: {
    tr: "Risk: ağa bağlanır / paket indirir", en: "Risk: uses the network / downloads packages", de: "Risiko: nutzt das Netzwerk / lädt Pakete", ru: "Риск: использует сеть / скачивает пакеты", ar: "الخطورة: يستخدم الشبكة / ينزّل حزمًا", es: "Riesgo: usa la red / descarga paquetes", fr: "Risque : utilise le réseau / télécharge des paquets", az: "Risk: şəbəkədən istifadə edir / paket yükləyir",
  },
  aiRisk_destructive: {
    tr: "Risk: YIKICI, geri alınamayabilir", en: "Risk: DESTRUCTIVE, may be irreversible", de: "Risiko: ZERSTÖREND, evtl. unumkehrbar", ru: "Риск: РАЗРУШИТЕЛЬНО, возможно необратимо", ar: "الخطورة: مدمّر وقد لا يمكن التراجع عنه", es: "Riesgo: DESTRUCTIVO, puede ser irreversible", fr: "Risque : DESTRUCTIF, peut être irréversible", az: "Risk: ZƏRƏRLİ, geri qaytarıla bilməyə bilər",
  },
  aiRisk_privileged: {
    tr: "Risk: yönetici/yetki gerektirir", en: "Risk: needs elevated privileges", de: "Risiko: erfordert erhöhte Rechte", ru: "Риск: требует повышенных прав", ar: "الخطورة: يتطلب صلاحيات مرتفعة", es: "Riesgo: requiere privilegios elevados", fr: "Risque : nécessite des privilèges élevés", az: "Risk: yüksək səlahiyyət tələb edir",
  },
  aiRisk_secret: {
    tr: "Uyarı: gizli bilgi izi var (anahtar/belirteç/parola)", en: "Warning: contains a secret trace (key/token/password)", de: "Warnung: enthält Geheimnis-Spur (Schlüssel/Token/Passwort)", ru: "Предупреждение: есть следы секрета (ключ/токен/пароль)", ar: "تحذير: يحتوي أثر سر (مفتاح/رمز/كلمة مرور)", es: "Aviso: contiene rastro de secreto (clave/token/contraseña)", fr: "Avertissement : contient une trace de secret (clé/jeton/mot de passe)", az: "Xəbərdarlıq: gizli məlumat izi var (açar/token/parol)",
  },
  optProfFull: {
    tr: "Tam (varsayılan)", en: "Full (default)", de: "Voll (Standard)", ru: "Полный (по умолчанию)", ar: "كامل (افتراضي)", es: "Completo (predeterminado)", fr: "Complet (par défaut)", az: "Tam (standart)",
  },
  optProfReadonly: {
    tr: "Danış: salt okunur", en: "Consult: read-only", de: "Beraten: schreibgeschützt", ru: "Консультация: только чтение", ar: "استشارة: للقراءة فقط", es: "Consulta: solo lectura", fr: "Consulter : lecture seule", az: "Məsləhət: yalnız oxu",
  },
  optProfFolder: {
    tr: "Yalnız bir klasöre yaz", en: "Write to one folder only", de: "Nur in einen Ordner schreiben", ru: "Писать только в одну папку", ar: "الكتابة في مجلد واحد فقط", es: "Escribir solo en una carpeta", fr: "Écrire dans un seul dossier", az: "Yalnız bir qovluğa yaz",
  },
  optProfTests: {
    tr: "Yalnız testler", en: "Tests only", de: "Nur Tests", ru: "Только тесты", ar: "الاختبارات فقط", es: "Solo pruebas", fr: "Tests uniquement", az: "Yalnız testlər",
  },
  set_aiAgentProfile: {
    tr: "Ajan kısıtlama profili", en: "Agent restriction profile", de: "Agent-Einschränkungsprofil", ru: "Профиль ограничений агента", ar: "ملف تقييد الوكيل", es: "Perfil de restricción del agente", fr: "Profil de restriction de l’agent", az: "Agent məhdudiyyət profili",
  },
  setDesc_aiAgentProfile: {
    tr: "Otonomi ayarının üstünde ek bir kafes: salt okunur (yalnız okur ve önerir), tek klasöre yazma ya da yalnız test dosyaları ve test komutları.", en: "An extra cage on top of the autonomy setting: read-only (reads and suggests only), write to one folder, or test files and test commands only.", de: "Ein zusätzlicher Käfig über der Autonomie-Einstellung: schreibgeschützt, nur ein Ordner oder nur Testdateien und Testbefehle.", ru: "Дополнительное ограничение поверх автономности: только чтение, запись в одну папку или только тесты и тестовые команды.", ar: "قيد إضافي فوق إعداد الاستقلالية: للقراءة فقط، أو الكتابة في مجلد واحد، أو ملفات الاختبار وأوامره فقط.", es: "Una jaula extra sobre la autonomía: solo lectura, escribir en una carpeta o solo archivos y comandos de prueba.", fr: "Une cage supplémentaire au-dessus de l’autonomie : lecture seule, un seul dossier ou fichiers/commandes de test uniquement.", az: "Avtonomiya ayarının üstündə əlavə məhdudiyyət: yalnız oxu, tək qovluğa yazma və ya yalnız test faylları və əmrləri.",
  },
  set_aiAgentProfileDir: {
    tr: "Profil klasörü (klasör profili için)", en: "Profile folder (for the folder profile)", de: "Profilordner (für das Ordnerprofil)", ru: "Папка профиля (для профиля папки)", ar: "مجلد الملف (لملف المجلد)", es: "Carpeta del perfil (para el perfil de carpeta)", fr: "Dossier du profil (pour le profil dossier)", az: "Profil qovluğu (qovluq profili üçün)",
  },
  setDesc_aiAgentProfileDir: {
    tr: "Proje köküne göre yol, örn. src/ozellik. Boşsa klasör profilinde hiçbir yere yazılamaz.", en: "Path relative to the project root, e.g. src/feature. If empty, the folder profile cannot write anywhere.", de: "Pfad relativ zum Projektstamm, z. B. src/feature. Leer: das Ordnerprofil kann nirgends schreiben.", ru: "Путь относительно корня проекта, например src/feature. Если пусто, профиль папки нигде не может писать.", ar: "مسار نسبي لجذر المشروع مثل src/feature. إن كان فارغًا فلا يمكن الكتابة في أي مكان.", es: "Ruta relativa a la raíz del proyecto, p. ej. src/feature. Vacío: el perfil de carpeta no puede escribir en ningún sitio.", fr: "Chemin relatif à la racine du projet, p. ex. src/feature. Vide : le profil dossier ne peut écrire nulle part.", az: "Layihə kökünə nisbətən yol, məs. src/feature. Boşdursa qovluq profili heç yerə yaza bilməz.",
  },
  set_aiAgentMaxRepeat: {
    tr: "Aynı hata tekrar sınırı", en: "Repeated-failure limit", de: "Limit für wiederholte Fehler", ru: "Предел повторных ошибок", ar: "حد تكرار الفشل", es: "Límite de fallos repetidos", fr: "Limite d’échecs répétés", az: "Təkrarlanan xəta həddi",
  },
  setDesc_aiAgentMaxRepeat: {
    tr: "Ajan aynı işlemi aynı girdiyle bu kadar kez başarısızlıkla denerse durur ve sana sorar.", en: "If the agent fails the same action with the same input this many times, it stops and asks you.", de: "Scheitert der Agent so oft mit derselben Aktion und Eingabe, hält er an und fragt dich.", ru: "Если агент столько раз подряд терпит неудачу с тем же действием и входом, он останавливается и спрашивает вас.", ar: "إذا فشل الوكيل في الإجراء نفسه بالمدخلات نفسها هذا العدد من المرات فسيتوقف ويسألك.", es: "Si el agente falla la misma acción con la misma entrada tantas veces, se detiene y te pregunta.", fr: "Si l’agent échoue autant de fois à la même action avec la même entrée, il s’arrête et te demande.", az: "Agent eyni əməliyyatı eyni girişlə bu qədər uğursuz sınasa dayanıb səndən soruşur.",
  },
  alTitle: {
    tr: "Ajan ne yaptı?", en: "What did the agent do?", de: "Was hat der Agent getan?", ru: "Что сделал агент?", ar: "ماذا فعل الوكيل؟", es: "¿Qué hizo el agente?", fr: "Qu’a fait l’agent ?", az: "Agent nə etdi?",
  },
  alEmpty: {
    tr: "Bu çalıştırma için kayıt yok (günlük yalnız uygulama açıkken bellekte tutulur).", en: "No record for this run (the log is only kept in memory while the app is open).", de: "Kein Eintrag für diesen Lauf (das Protokoll liegt nur im Speicher, solange die App offen ist).", ru: "Для этого запуска нет записей (журнал хранится только в памяти, пока приложение открыто).", ar: "لا سجل لهذا التشغيل (يُحفظ السجل في الذاكرة فقط أثناء فتح التطبيق).", es: "Sin registro de esta ejecución (el registro solo se guarda en memoria mientras la app está abierta).", fr: "Aucun enregistrement pour cette exécution (le journal reste en mémoire tant que l’app est ouverte).", az: "Bu icra üçün qeyd yoxdur (jurnal yalnız tətbiq açıqkən yaddaşda saxlanır).",
  },
  alExport: {
    tr: "Markdown olarak dışa aktar", en: "Export as Markdown", de: "Als Markdown exportieren", ru: "Экспорт в Markdown", ar: "تصدير بصيغة Markdown", es: "Exportar como Markdown", fr: "Exporter en Markdown", az: "Markdown kimi ixrac et",
  },
  alCols: {
    tr: "Araç · Hedef · Risk · Süre", en: "Tool · Target · Risk · Time", de: "Tool · Ziel · Risiko · Zeit", ru: "Инструмент · Цель · Риск · Время", ar: "الأداة · الهدف · الخطورة · الزمن", es: "Herramienta · Destino · Riesgo · Tiempo", fr: "Outil · Cible · Risque · Durée", az: "Alət · Hədəf · Risk · Müddət",
  },
  aiApproveSessionEdit: {
    tr: "Bu oturumda bu aracı hep onayla", en: "Always approve this tool in this session", de: "Dieses Tool in dieser Sitzung immer genehmigen", ru: "Всегда разрешать этот инструмент в этой сессии", ar: "الموافقة دائمًا على هذه الأداة في هذه الجلسة", es: "Aprobar siempre esta herramienta en esta sesión", fr: "Toujours approuver cet outil pour cette session", az: "Bu sessiyada bu alətə həmişə icazə ver",
  },
  aiGrantsTitle: {
    tr: "Oturum izinleri", en: "Session permissions", de: "Sitzungsberechtigungen", ru: "Разрешения сессии", ar: "أذونات الجلسة", es: "Permisos de la sesión", fr: "Autorisations de session", az: "Sessiya icazələri",
  },
  aiGrantRevoke: {
    tr: "İzni geri al", en: "Revoke permission", de: "Berechtigung widerrufen", ru: "Отозвать разрешение", ar: "إلغاء الإذن", es: "Revocar permiso", fr: "Révoquer l’autorisation", az: "İcazəni geri al",
  },
  set_aiAgentStepMode: {
    tr: "Tek adım kipi", en: "Step-by-step mode", de: "Einzelschritt-Modus", ru: "Пошаговый режим", ar: "وضع الخطوة الواحدة", es: "Modo paso a paso", fr: "Mode pas à pas", az: "Addım-addım rejim",
  },
  setDesc_aiAgentStepMode: {
    tr: "Ajan her araç turundan sonra durur ve ne yaptığını gösterip devam etmen için onay ister.", en: "After every tool round the agent pauses, shows what it did and asks you to continue.", de: "Nach jeder Tool-Runde hält der Agent an, zeigt, was er getan hat, und fragt, ob es weitergehen soll.", ru: "После каждого раунда инструментов агент останавливается, показывает сделанное и спрашивает, продолжать ли.", ar: "يتوقف الوكيل بعد كل جولة أدوات ويعرض ما فعله ويطلب موافقتك للمتابعة.", es: "Tras cada ronda de herramientas el agente se detiene, muestra lo hecho y pide confirmación para continuar.", fr: "Après chaque série d’outils, l’agent s’arrête, montre ce qu’il a fait et demande de continuer.", az: "Agent hər alət turundan sonra dayanır, nə etdiyini göstərir və davam etmək üçün təsdiq istəyir.",
  },
  set_aiAgentVerify: {
    tr: "Bitirmeden önce otomatik doğrula", en: "Verify automatically before finishing", de: "Vor dem Abschluss automatisch prüfen", ru: "Автоматически проверять перед завершением", ar: "التحقق تلقائيًا قبل الإنهاء", es: "Verificar automáticamente antes de terminar", fr: "Vérifier automatiquement avant de terminer", az: "Bitirməzdən əvvəl avtomatik yoxla",
  },
  setDesc_aiAgentVerify: {
    tr: "Ajan dosya değiştirdiyse projenin kendi typecheck/lint/test komutlarını çalıştırır (komut onay kuralları aynıdır); başarısızsa düzeltmeyi dener, olmazsa \"doğrulanamadı\" der.", en: "If the agent changed files it runs the project's own typecheck/lint/test commands (same command-approval rules); on failure it tries to fix, otherwise it says \"could not verify\".", de: "Hat der Agent Dateien geändert, führt er die projekteigenen Typecheck-/Lint-/Testbefehle aus (gleiche Genehmigungsregeln); bei Fehlern versucht er zu beheben, sonst meldet er „nicht verifiziert“.", ru: "Если агент менял файлы, он запускает собственные команды проекта (typecheck/lint/test; те же правила подтверждения); при ошибке пытается исправить, иначе сообщает «не удалось проверить».", ar: "إذا غيّر الوكيل ملفات فسيشغّل أوامر المشروع (typecheck/lint/test) بقواعد الموافقة نفسها؛ وعند الفشل يحاول الإصلاح وإلا يقول «تعذّر التحقق».", es: "Si el agente cambió archivos, ejecuta los comandos propios del proyecto (typecheck/lint/test; mismas reglas de aprobación); si falla intenta corregir, si no dice «no se pudo verificar».", fr: "Si l’agent a modifié des fichiers, il lance les commandes du projet (typecheck/lint/test ; mêmes règles d’approbation) ; en cas d’échec il tente de corriger, sinon il indique « non vérifié ».", az: "Agent fayl dəyişibsə layihənin typecheck/lint/test əmrlərini işlədir (eyni təsdiq qaydaları); uğursuzdursa düzəltməyə çalışır, olmasa «təsdiqlənmədi» deyir.",
  },
  aiPickGroupCtx: {
    tr: "Bağlam", en: "Context", de: "Kontext", ru: "Контекст", ar: "السياق", es: "Contexto", fr: "Contexte", az: "Kontekst",
  },
  aiCtxDiffHint: {
    tr: "Çalışma ağacı farkı (gizli dosyalar hariç)", en: "Working tree diff (secret files excluded)", de: "Arbeitsbaum-Diff (ohne geheime Dateien)", ru: "Diff рабочего дерева (без секретных файлов)", ar: "فروقات شجرة العمل (دون الملفات السرية)", es: "Diff del árbol de trabajo (sin archivos secretos)", fr: "Diff de l’arbre de travail (sans fichiers secrets)", az: "İş ağacı fərqi (gizli fayllar xaric)",
  },
  aiCtxErrorsHint: {
    tr: "Sorunlar panelindeki hata ve uyarılar", en: "Errors and warnings from the Problems panel", de: "Fehler und Warnungen aus dem Problems-Panel", ru: "Ошибки и предупреждения из панели проблем", ar: "الأخطاء والتحذيرات من لوحة المشكلات", es: "Errores y avisos del panel de problemas", fr: "Erreurs et avertissements du panneau Problèmes", az: "Problemlər panelindəki xətalar və xəbərdarlıqlar",
  },
  aiCtxSelectionHint: {
    tr: "Editörde seçili kod", en: "Code selected in the editor", de: "Im Editor markierter Code", ru: "Выделенный в редакторе код", ar: "الشيفرة المحددة في المحرر", es: "Código seleccionado en el editor", fr: "Code sélectionné dans l’éditeur", az: "Redaktorda seçilmiş kod",
  },
  aiPickFolderHint: {
    tr: "Klasör (dosya adları bağlama girer)", en: "Folder (file names go into the context)", de: "Ordner (Dateinamen gehen in den Kontext)", ru: "Папка (имена файлов попадают в контекст)", ar: "مجلد (تدخل أسماء الملفات في السياق)", es: "Carpeta (los nombres de archivo entran en el contexto)", fr: "Dossier (les noms de fichiers entrent dans le contexte)", az: "Qovluq (fayl adları kontekstə düşür)",
  },
  aiDenyWhy: {
    tr: "Reddet + neden", en: "Deny + reason", de: "Ablehnen + Grund", ru: "Отклонить + причина", ar: "رفض + سبب", es: "Rechazar + motivo", fr: "Refuser + motif", az: "Rədd et + səbəb",
  },
  aiDenyWhyPh: {
    tr: "Neden reddettin? (ajana iletilir)", en: "Why deny? (sent to the agent)", de: "Warum ablehnen? (geht an den Agenten)", ru: "Почему отклонено? (передаётся агенту)", ar: "لماذا رفضت؟ (يُرسل إلى الوكيل)", es: "¿Por qué lo rechazas? (se envía al agente)", fr: "Pourquoi refuser ? (transmis à l’agent)", az: "Niyə rədd etdin? (agentə göndərilir)",
  },
  aiDenySend: {
    tr: "Reddet ve gönder", en: "Deny and send", de: "Ablehnen und senden", ru: "Отклонить и отправить", ar: "ارفض وأرسل", es: "Rechazar y enviar", fr: "Refuser et envoyer", az: "Rədd et və göndər",
  },
  srTodoSolve: {
    tr: "Ajanla çöz", en: "Solve with agent", de: "Mit Agent lösen", ru: "Решить с агентом", ar: "حلّ بالوكيل", es: "Resolver con el agente", fr: "Résoudre avec l’agent", az: "Agentlə həll et",
  },
  srTodoPrompt: {
    tr: "Bu TODO/FIXME notunu çöz: ilgili kodu oku, gerekli en küçük değişikliği yap, işareti kaldır ve doğrula.", en: "Resolve this TODO/FIXME note: read the code, make the smallest necessary change, remove the marker and verify.", de: "Löse diese TODO/FIXME-Notiz: Code lesen, kleinste nötige Änderung machen, Markierung entfernen und prüfen.", ru: "Решите эту заметку TODO/FIXME: прочитайте код, внесите минимальное нужное изменение, удалите маркер и проверьте.", ar: "حلّ ملاحظة TODO/FIXME هذه: اقرأ الشيفرة وأجرِ أصغر تغيير لازم وأزل العلامة وتحقق.", es: "Resuelve esta nota TODO/FIXME: lee el código, haz el cambio mínimo necesario, quita la marca y verifica.", fr: "Résous cette note TODO/FIXME : lis le code, fais le plus petit changement nécessaire, retire le marqueur et vérifie.", az: "Bu TODO/FIXME qeydini həll et: kodu oxu, lazımi ən kiçik dəyişikliyi et, işarəni sil və yoxla.",
  },
  srTodoOwner: {
    tr: "Sahip (TODO(ad))", en: "Owner (TODO(name))", de: "Besitzer (TODO(name))", ru: "Владелец (TODO(имя))", ar: "المالك (TODO(الاسم))", es: "Responsable (TODO(nombre))", fr: "Responsable (TODO(nom))", az: "Sahib (TODO(ad))",
  },
  aiTouchedTip: {
    tr: "Son ajan turunda değişti", en: "Changed in the last agent run", de: "Im letzten Agentenlauf geändert", ru: "Изменено в последнем запуске агента", ar: "تغيّر في آخر تشغيل للوكيل", es: "Cambiado en la última ejecución del agente", fr: "Modifié lors de la dernière exécution de l’agent", az: "Son agent işində dəyişdi",
  },
  aiTouchedReview: {
    tr: "{n} dosya değişti · sıradakini incele", en: "{n} files changed · review next", de: "{n} Dateien geändert · nächste prüfen", ru: "Изменено файлов: {n} · следующий", ar: "تغيّر {n} ملفات · راجع التالي", es: "{n} archivos cambiados · revisar el siguiente", fr: "{n} fichiers modifiés · examiner le suivant", az: "{n} fayl dəyişdi · növbətini yoxla",
  },
  aiTouchedDismiss: {
    tr: "Rozetleri temizle", en: "Clear badges", de: "Markierungen löschen", ru: "Убрать метки", ar: "مسح العلامات", es: "Quitar marcas", fr: "Effacer les repères", az: "Nişanları təmizlə",
  },
  cakExplain: {
    tr: "Yapay zekâ: bunu açıkla", en: "AI: explain this", de: "KI: Das erklären", ru: "ИИ: объяснить это", ar: "الذكاء الاصطناعي: اشرح هذا", es: "IA: explicar esto", fr: "IA : expliquer ceci", az: "Süni intellekt: bunu izah et",
  },
  cakSimplify: {
    tr: "Yapay zekâ: basitleştir", en: "AI: simplify", de: "KI: Vereinfachen", ru: "ИИ: упростить", ar: "الذكاء الاصطناعي: بسّط", es: "IA: simplificar", fr: "IA : simplifier", az: "Süni intellekt: sadələşdir",
  },
  cakPerf: {
    tr: "Yapay zekâ: performansı yorumla", en: "AI: review performance", de: "KI: Performance bewerten", ru: "ИИ: оценить производительность", ar: "الذكاء الاصطناعي: قيّم الأداء", es: "IA: revisar rendimiento", fr: "IA : évaluer les performances", az: "Süni intellekt: performansı qiymətləndir",
  },
  cakSecurity: {
    tr: "Yapay zekâ: güvenlik açığı var mı?", en: "AI: any security issue?", de: "KI: Sicherheitslücke?", ru: "ИИ: есть ли уязвимость?", ar: "الذكاء الاصطناعي: هل من ثغرة أمنية؟", es: "IA: ¿hay fallos de seguridad?", fr: "IA : faille de sécurité ?", az: "Süni intellekt: təhlükəsizlik boşluğu varmı?",
  },
  cakBusy: {
    tr: "Düşünüyor…", en: "Thinking…", de: "Denkt nach …", ru: "Думает…", ar: "يفكّر…", es: "Pensando…", fr: "Réflexion…", az: "Düşünür…",
  },
  cakSecret: {
    tr: "Gizli dosyalardan kod modele gönderilmez.", en: "Code from secret files is never sent to the model.", de: "Code aus geheimen Dateien wird nie an das Modell gesendet.", ru: "Код из секретных файлов никогда не отправляется модели.", ar: "لا تُرسل شيفرة الملفات السرية إلى النموذج أبدًا.", es: "El código de archivos secretos nunca se envía al modelo.", fr: "Le code des fichiers secrets n’est jamais envoyé au modèle.", az: "Gizli fayllardakı kod modelə heç vaxt göndərilmir.",
  },
  cakToChat: {
    tr: "Sohbete taşı", en: "Move to chat", de: "In den Chat verschieben", ru: "Перенести в чат", ar: "انقل إلى المحادثة", es: "Pasar al chat", fr: "Passer au chat", az: "Söhbətə köçür",
  },
  cakCopy: {
    tr: "Kopyala", en: "Copy", de: "Kopieren", ru: "Копировать", ar: "نسخ", es: "Copiar", fr: "Copier", az: "Kopyala",
  },
  cakClose: {
    tr: "Kapat", en: "Close", de: "Schließen", ru: "Закрыть", ar: "إغلاق", es: "Cerrar", fr: "Fermer", az: "Bağla",
  },
  cakCut: {
    tr: "Seçim uzundu; ilk 5000 karakter gönderildi.", en: "The selection was long; the first 5000 characters were sent.", de: "Die Auswahl war lang; die ersten 5000 Zeichen wurden gesendet.", ru: "Выделение было длинным; отправлены первые 5000 символов.", ar: "كان التحديد طويلًا؛ أُرسلت أول 5000 حرف.", es: "La selección era larga; se enviaron los primeros 5000 caracteres.", fr: "La sélection était longue ; les 5000 premiers caractères ont été envoyés.", az: "Seçim uzun idi; ilk 5000 simvol göndərildi.",
  },
  aiTplFix: {
    tr: "Hata düzelt: kök nedeni bul, düzelt, doğrula (ajan)", en: "Fix a bug: find the cause, fix, verify (agent)", de: "Fehler beheben: Ursache finden, beheben, prüfen (Agent)", ru: "Исправить ошибку: найти причину, исправить, проверить (агент)", ar: "إصلاح خطأ: ابحث عن السبب وأصلحه وتحقق (وكيل)", es: "Corregir un error: hallar la causa, corregir, verificar (agente)", fr: "Corriger un bug : trouver la cause, corriger, vérifier (agent)", az: "Xətanı düzəlt: səbəbi tap, düzəlt, yoxla (agent)",
  },
  aiTplTest: {
    tr: "Test ekle: mevcut çerçeveye uygun testler yaz (ajan)", en: "Add tests in the project's framework (agent)", de: "Tests im Framework des Projekts ergänzen (Agent)", ru: "Добавить тесты в фреймворке проекта (агент)", ar: "أضف اختبارات وفق إطار المشروع (وكيل)", es: "Añadir pruebas con el framework del proyecto (agente)", fr: "Ajouter des tests dans le framework du projet (agent)", az: "Layihənin çərçivəsində test əlavə et (agent)",
  },
  aiTplRefactor: {
    tr: "Yeniden düzenle: davranışı değiştirmeden sadeleştir (ajan)", en: "Refactor without changing behavior (agent)", de: "Refactoring ohne Verhaltensänderung (Agent)", ru: "Рефакторинг без изменения поведения (агент)", ar: "إعادة هيكلة دون تغيير السلوك (وكيل)", es: "Refactorizar sin cambiar el comportamiento (agente)", fr: "Refactoriser sans changer le comportement (agent)", az: "Davranışı dəyişmədən yenidən qur (agent)",
  },
  aiTplDocs: {
    tr: "Belge yaz: kullanım ve örnekle belgele (ajan)", en: "Write docs with usage and an example (agent)", de: "Doku mit Nutzung und Beispiel schreiben (Agent)", ru: "Написать документацию с примером (агент)", ar: "اكتب توثيقًا مع مثال (وكيل)", es: "Escribir documentación con uso y ejemplo (agente)", fr: "Écrire la doc avec usage et exemple (agent)", az: "İstifadə və nümunə ilə sənədləşdir (agent)",
  },
  aiTplDeps: {
    tr: "Bağımlılık incele: güncelleme önerisi, hiçbir şey kurmaz (ajan)", en: "Review dependencies: suggestions only, installs nothing (agent)", de: "Abhängigkeiten prüfen: nur Vorschläge, installiert nichts (Agent)", ru: "Проверить зависимости: только советы, ничего не ставит (агент)", ar: "مراجعة الاعتماديات: اقتراحات فقط، لا يثبّت شيئًا (وكيل)", es: "Revisar dependencias: solo sugerencias, no instala nada (agente)", fr: "Examiner les dépendances : suggestions seulement, n’installe rien (agent)", az: "Asılılıqları yoxla: yalnız təkliflər, heç nə qurmur (agent)",
  },
  aiPlanAdd: {
    tr: "Adım ekle…", en: "Add a step…", de: "Schritt hinzufügen…", ru: "Добавить шаг…", ar: "أضف خطوة…", es: "Añadir paso…", fr: "Ajouter une étape…", az: "Addım əlavə et…",
  },
  aiPlanRemove: {
    tr: "Adımı sil", en: "Remove step", de: "Schritt entfernen", ru: "Удалить шаг", ar: "احذف الخطوة", es: "Quitar paso", fr: "Supprimer l’étape", az: "Addımı sil",
  },
  aiPlanUp: {
    tr: "Yukarı taşı", en: "Move up", de: "Nach oben", ru: "Выше", ar: "انقل لأعلى", es: "Subir", fr: "Monter", az: "Yuxarı",
  },
  aiPlanDown: {
    tr: "Aşağı taşı", en: "Move down", de: "Nach unten", ru: "Ниже", ar: "انقل لأسفل", es: "Bajar", fr: "Descendre", az: "Aşağı",
  },
  aiPlanTodo: {
    tr: "yapılacak", en: "to do", de: "offen", ru: "к выполнению", ar: "للتنفيذ", es: "pendiente", fr: "à faire", az: "gözləyir",
  },
  aiPlanDoing: {
    tr: "sürüyor", en: "in progress", de: "läuft", ru: "выполняется", ar: "قيد التنفيذ", es: "en curso", fr: "en cours", az: "davam edir",
  },
  aiPlanDone: {
    tr: "bitti", en: "done", de: "fertig", ru: "готово", ar: "تم", es: "hecho", fr: "terminé", az: "bitdi",
  },
  aiPlanBlocked: {
    tr: "engelli", en: "blocked", de: "blockiert", ru: "заблокировано", ar: "متعذّر", es: "bloqueado", fr: "bloqué", az: "bloklanıb",
  },
  aiPlanSkipped: {
    tr: "atlandı", en: "skipped", de: "übersprungen", ru: "пропущено", ar: "تم التخطي", es: "omitido", fr: "ignoré", az: "keçildi",
  },
  iedTitle: {
    tr: "Satır içi düzenleme", en: "Inline edit", de: "Inline-Bearbeitung", ru: "Правка на месте", ar: "تعديل مضمّن", es: "Edición en línea", fr: "Édition en ligne", az: "Sətirdaxili redaktə",
  },
  iedPlaceholder: {
    tr: "Seçili kod nasıl değişsin? (örn. hataları yakala)", en: "How should the selected code change? (e.g. handle errors)", de: "Wie soll der Code geändert werden? (z. B. Fehler abfangen)", ru: "Как изменить код? (напр. обработать ошибки)", ar: "كيف يجب أن يتغير الكود المحدد؟ (مثلًا: معالجة الأخطاء)", es: "¿Cómo debe cambiar el código? (p. ej. manejar errores)", fr: "Comment modifier le code ? (ex. gérer les erreurs)", az: "Seçilmiş kod necə dəyişsin? (məs. xətaları tut)",
  },
  iedRun: {
    tr: "Öner", en: "Suggest", de: "Vorschlagen", ru: "Предложить", ar: "اقترح", es: "Proponer", fr: "Proposer", az: "Təklif et",
  },
  iedAccept: {
    tr: "Kabul et", en: "Accept", de: "Übernehmen", ru: "Принять", ar: "قبول", es: "Aceptar", fr: "Accepter", az: "Qəbul et",
  },
  iedReject: {
    tr: "Reddet", en: "Reject", de: "Ablehnen", ru: "Отклонить", ar: "رفض", es: "Rechazar", fr: "Refuser", az: "Rədd et",
  },
  iedRetry: {
    tr: "Yeniden dene", en: "Try again", de: "Erneut versuchen", ru: "Повторить", ar: "أعد المحاولة", es: "Reintentar", fr: "Réessayer", az: "Yenidən yoxla",
  },
  iedUndoHint: {
    tr: "Kabul edersen yalnız açık belge değişir; Ctrl+Z ile geri alınır.", en: "Accepting changes only the open document; Ctrl+Z undoes it.", de: "Beim Übernehmen ändert sich nur das offene Dokument; Strg+Z macht es rückgängig.", ru: "Принятие меняет только открытый документ; Ctrl+Z отменяет.", ar: "القبول يغيّر المستند المفتوح فقط؛ Ctrl+Z يتراجع عنه.", es: "Aceptar solo cambia el documento abierto; Ctrl+Z lo deshace.", fr: "Accepter ne modifie que le document ouvert ; Ctrl+Z l’annule.", az: "Qəbul yalnız açıq sənədi dəyişir; Ctrl+Z geri alır.",
  },
  iedTooLong: {
    tr: "Seçim çok uzun (en çok {n} karakter). Daha küçük bir bölüm seç.", en: "Selection is too long (max {n} characters). Select a smaller part.", de: "Auswahl zu lang (max. {n} Zeichen). Wähle einen kleineren Teil.", ru: "Выделение слишком длинное (макс. {n} символов). Выберите меньше.", ar: "التحديد طويل جدًا (الحد {n} حرفًا). حدّد جزءًا أصغر.", es: "La selección es demasiado larga (máx. {n} caracteres). Elige una parte menor.", fr: "Sélection trop longue (max. {n} caractères). Choisis une partie plus petite.", az: "Seçim çox uzundur (maks. {n} simvol). Daha kiçik hissə seç.",
  },
  iedTruncated: {
    tr: "Model yanıtı kesildi; uygulanmadı. Daha küçük bir seçimle dene.", en: "The model reply was cut off; not applied. Try a smaller selection.", de: "Die Modellantwort wurde abgeschnitten und nicht angewendet. Versuche eine kleinere Auswahl.", ru: "Ответ модели обрезан; не применено. Попробуйте меньшее выделение.", ar: "قُطع رد النموذج ولم يُطبَّق. جرّب تحديدًا أصغر.", es: "La respuesta del modelo se cortó; no se aplicó. Prueba con una selección menor.", fr: "La réponse du modèle a été coupée ; non appliquée. Essaie une sélection plus petite.", az: "Modelin cavabı kəsildi; tətbiq olunmadı. Daha kiçik seçim yoxla.",
  },
  iedNoChange: {
    tr: "Model bir değişiklik önermedi. Talimatı daha açık yaz.", en: "The model suggested no change. Make the instruction clearer.", de: "Das Modell schlug keine Änderung vor. Formuliere die Anweisung klarer.", ru: "Модель не предложила изменений. Уточните инструкцию.", ar: "لم يقترح النموذج أي تغيير. اجعل التعليمات أوضح.", es: "El modelo no propuso cambios. Aclara la instrucción.", fr: "Le modèle n’a proposé aucun changement. Précise la consigne.", az: "Model dəyişiklik təklif etmədi. Tapşırığı daha aydın yaz.",
  },
  iedStale: {
    tr: "Seçili kod bu arada değişti; uygulanmadı. Yeniden seçip dene.", en: "The selected code changed meanwhile; not applied. Select it again and retry.", de: "Der Code hat sich inzwischen geändert; nicht angewendet. Neu auswählen und erneut versuchen.", ru: "Код тем временем изменился; не применено. Выделите заново.", ar: "تغيّر الكود المحدد في الأثناء ولم يُطبَّق. حدّده مجددًا وأعد المحاولة.", es: "El código cambió entretanto; no se aplicó. Vuelve a seleccionarlo.", fr: "Le code a changé entre-temps ; non appliqué. Sélectionne-le à nouveau.", az: "Seçilmiş kod bu arada dəyişdi; tətbiq olunmadı. Yenidən seç.",
  },
  iedMenu: {
    tr: "Yapay zekâ ile düzenle (Ctrl+K Ctrl+I)", en: "Edit with AI (Ctrl+K Ctrl+I)", de: "Mit KI bearbeiten (Strg+K Strg+I)", ru: "Править с ИИ (Ctrl+K Ctrl+I)", ar: "تعديل بالذكاء الاصطناعي (Ctrl+K Ctrl+I)", es: "Editar con IA (Ctrl+K Ctrl+I)", fr: "Modifier avec l’IA (Ctrl+K Ctrl+I)", az: "Süni intellektlə redaktə (Ctrl+K Ctrl+I)",
  },
  aiExportJson: {
    tr: "JSON olarak dışa aktar", en: "Export as JSON", de: "Als JSON exportieren", ru: "Экспорт в JSON", ar: "تصدير بصيغة JSON", es: "Exportar como JSON", fr: "Exporter en JSON", az: "JSON kimi ixrac et",
  },
  aiImportChat: {
    tr: "Sohbet içe aktar (JSON)", en: "Import chat (JSON)", de: "Chat importieren (JSON)", ru: "Импорт чата (JSON)", ar: "استيراد محادثة (JSON)", es: "Importar chat (JSON)", fr: "Importer un chat (JSON)", az: "Söhbəti idxal et (JSON)",
  },
  aiImportOk: {
    tr: "Sohbet içe aktarıldı ({n} ileti).", en: "Chat imported ({n} messages).", de: "Chat importiert ({n} Nachrichten).", ru: "Чат импортирован (сообщений: {n}).", ar: "تم استيراد المحادثة ({n} رسالة).", es: "Chat importado ({n} mensajes).", fr: "Chat importé ({n} messages).", az: "Söhbət idxal edildi ({n} mesaj).",
  },
  aiImportBad: {
    tr: "Dosya geçerli bir NovaCode sohbeti değil ya da çok büyük (en çok 2 MB).", en: "The file is not a valid NovaCode chat or is too large (max 2 MB).", de: "Die Datei ist kein gültiger NovaCode-Chat oder zu groß (max. 2 MB).", ru: "Файл не является чатом NovaCode или слишком велик (макс. 2 МБ).", ar: "الملف ليس محادثة NovaCode صالحة أو أنه كبير جدًا (الحد 2 ميغابايت).", es: "El archivo no es un chat válido de NovaCode o es demasiado grande (máx. 2 MB).", fr: "Le fichier n’est pas un chat NovaCode valide ou est trop volumineux (max. 2 Mo).", az: "Fayl etibarlı NovaCode söhbəti deyil və ya çox böyükdür (maks. 2 MB).",
  },
  aiThinkDone: {
    tr: "Düşünme izi", en: "Reasoning", de: "Denkspur", ru: "Ход рассуждений", ar: "مسار التفكير", es: "Razonamiento", fr: "Raisonnement", az: "Düşüncə izi",
  },
  aiThinkBusy: {
    tr: "Düşünüyor…", en: "Thinking…", de: "Denkt nach…", ru: "Думает…", ar: "يفكّر…", es: "Pensando…", fr: "Réflexion…", az: "Düşünür…",
  },
  aiSlashCtxSave: {
    tr: "Son iletini (dosya anmaları + talimat) bağlam seti olarak kaydet", en: "Save your last message (file mentions + instruction) as a context set", de: "Letzte Nachricht (Dateiverweise + Anweisung) als Kontextset speichern", ru: "Сохранить последнее сообщение (упоминания файлов + инструкция) как набор контекста", ar: "احفظ آخر رسالة (إشارات الملفات + التعليمات) كمجموعة سياق", es: "Guardar tu último mensaje (menciones de archivos + instrucción) como conjunto de contexto", fr: "Enregistrer ton dernier message (mentions de fichiers + consigne) comme jeu de contexte", az: "Son mesajını (fayl qeydləri + tapşırıq) kontekst dəsti kimi saxla",
  },
  aiSlashCtx: {
    tr: "Kayıtlı bağlam setini yükle (adsız: listele)", en: "Load a saved context set (no name: list)", de: "Gespeichertes Kontextset laden (ohne Namen: Liste)", ru: "Загрузить сохранённый набор контекста (без имени: список)", ar: "حمّل مجموعة سياق محفوظة (بدون اسم: عرض القائمة)", es: "Cargar un conjunto de contexto guardado (sin nombre: lista)", fr: "Charger un jeu de contexte enregistré (sans nom : liste)", az: "Saxlanmış kontekst dəstini yüklə (adsız: siyahı)",
  },
  aiSlashCtxDel: {
    tr: "Kayıtlı bağlam setini sil", en: "Delete a saved context set", de: "Gespeichertes Kontextset löschen", ru: "Удалить сохранённый набор контекста", ar: "احذف مجموعة سياق محفوظة", es: "Eliminar un conjunto de contexto guardado", fr: "Supprimer un jeu de contexte enregistré", az: "Saxlanmış kontekst dəstini sil",
  },
  aiCtxSetSaved: {
    tr: "Bağlam seti kaydedildi: {name}", en: "Context set saved: {name}", de: "Kontextset gespeichert: {name}", ru: "Набор контекста сохранён: {name}", ar: "تم حفظ مجموعة السياق: {name}", es: "Conjunto de contexto guardado: {name}", fr: "Jeu de contexte enregistré : {name}", az: "Kontekst dəsti saxlandı: {name}",
  },
  aiCtxSetLoaded: {
    tr: "Bağlam seti yüklendi: {name}. Göndermeden önce düzenleyebilirsin.", en: "Context set loaded: {name}. You can edit it before sending.", de: "Kontextset geladen: {name}. Du kannst es vor dem Senden bearbeiten.", ru: "Набор контекста загружен: {name}. Можно изменить перед отправкой.", ar: "تم تحميل مجموعة السياق: {name}. يمكنك تعديلها قبل الإرسال.", es: "Conjunto de contexto cargado: {name}. Puedes editarlo antes de enviar.", fr: "Jeu de contexte chargé : {name}. Tu peux le modifier avant l’envoi.", az: "Kontekst dəsti yükləndi: {name}. Göndərməzdən əvvəl redaktə edə bilərsən.",
  },
  aiCtxSetDeleted: {
    tr: "Bağlam seti silindi: {name}", en: "Context set deleted: {name}", de: "Kontextset gelöscht: {name}", ru: "Набор контекста удалён: {name}", ar: "تم حذف مجموعة السياق: {name}", es: "Conjunto de contexto eliminado: {name}", fr: "Jeu de contexte supprimé : {name}", az: "Kontekst dəsti silindi: {name}",
  },
  aiCtxSetList: {
    tr: "Bağlam setleri: {names}", en: "Context sets: {names}", de: "Kontextsets: {names}", ru: "Наборы контекста: {names}", ar: "مجموعات السياق: {names}", es: "Conjuntos de contexto: {names}", fr: "Jeux de contexte : {names}", az: "Kontekst dəstləri: {names}",
  },
  aiCtxSetNone: {
    tr: "Kayıtlı bağlam seti yok. Bir ileti gönder, sonra /ctx-save ad yaz.", en: "No saved context sets. Send a message, then type /ctx-save name.", de: "Keine gespeicherten Kontextsets. Sende eine Nachricht und tippe dann /ctx-save Name.", ru: "Нет сохранённых наборов. Отправьте сообщение, затем введите /ctx-save имя.", ar: "لا توجد مجموعات محفوظة. أرسل رسالة ثم اكتب /ctx-save الاسم.", es: "No hay conjuntos guardados. Envía un mensaje y escribe /ctx-save nombre.", fr: "Aucun jeu enregistré. Envoie un message puis tape /ctx-save nom.", az: "Saxlanmış dəst yoxdur. Mesaj göndər, sonra /ctx-save ad yaz.",
  },
  aiCtxSetMissing: {
    tr: "Böyle bir bağlam seti yok: {name}", en: "No such context set: {name}", de: "Kein solches Kontextset: {name}", ru: "Нет такого набора: {name}", ar: "لا توجد مجموعة بهذا الاسم: {name}", es: "No existe ese conjunto: {name}", fr: "Jeu introuvable : {name}", az: "Belə kontekst dəsti yoxdur: {name}",
  },
  aiCtxSetBad: {
    tr: "Bağlam seti kaydedilemedi: ad yaz (/ctx-save ad), önce bir ileti gönder, içinde gizli değer olmasın; en çok 20 set.", en: "Could not save the context set: give a name (/ctx-save name), send a message first, keep secrets out of it; max 20 sets.", de: "Kontextset nicht gespeichert: Namen angeben (/ctx-save Name), zuerst eine Nachricht senden, keine Geheimnisse darin; max. 20 Sets.", ru: "Не удалось сохранить набор: укажите имя (/ctx-save имя), сначала отправьте сообщение, без секретов; максимум 20.", ar: "تعذّر حفظ المجموعة: اكتب اسمًا (/ctx-save الاسم) وأرسل رسالة أولًا دون أسرار؛ الحد 20 مجموعة.", es: "No se pudo guardar el conjunto: indica un nombre (/ctx-save nombre), envía antes un mensaje, sin secretos; máx. 20.", fr: "Impossible d’enregistrer le jeu : donne un nom (/ctx-save nom), envoie d’abord un message, sans secrets ; max. 20.", az: "Dəst saxlanmadı: ad yaz (/ctx-save ad), əvvəl mesaj göndər, içində sirr olmasın; maks. 20 dəst.",
  },
  aiSpeak: {
    tr: "Yanıtı sesli oku", en: "Read the reply aloud", de: "Antwort vorlesen", ru: "Прочитать ответ вслух", ar: "قراءة الرد بصوت عالٍ", es: "Leer la respuesta en voz alta", fr: "Lire la réponse à voix haute", az: "Cavabı səslə oxu",
  },
  aiSpeakStop: {
    tr: "Okumayı durdur", en: "Stop reading", de: "Vorlesen stoppen", ru: "Остановить чтение", ar: "إيقاف القراءة", es: "Detener la lectura", fr: "Arrêter la lecture", az: "Oxumağı dayandır",
  },
  aiSpeakNoVoice: {
    tr: "Bu dil için cihazda yerel ses yok; bulut sesi kullanılmaz, okunmadı.", en: "No on-device voice for this language; cloud voices are not used, so nothing was read.", de: "Keine lokale Stimme für diese Sprache; Cloud-Stimmen werden nicht genutzt, es wurde nichts vorgelesen.", ru: "Для этого языка нет локального голоса; облачные голоса не используются, чтение не выполнено.", ar: "لا يوجد صوت محلي لهذه اللغة؛ لا تُستخدم الأصوات السحابية، لذا لم يُقرأ شيء.", es: "No hay voz local para este idioma; no se usan voces en la nube, no se leyó nada.", fr: "Aucune voix locale pour cette langue ; les voix cloud ne sont pas utilisées, rien n’a été lu.", az: "Bu dil üçün cihazda yerli səs yoxdur; bulud səsləri istifadə edilmir, oxunmadı.",
  },
  aiEditMsg: {
    tr: "Bu iletiyi düzenle ve buradan yeniden üret", en: "Edit this message and regenerate from here", de: "Diese Nachricht bearbeiten und ab hier neu erzeugen", ru: "Изменить это сообщение и сгенерировать заново отсюда", ar: "عدّل هذه الرسالة وأعد التوليد من هنا", es: "Editar este mensaje y regenerar desde aquí", fr: "Modifier ce message et régénérer à partir d’ici", az: "Bu mesajı redaktə et və buradan yenidən yarat",
  },
  aiBranchOld: {
    tr: "önceki sürüm", en: "previous version", de: "frühere Version", ru: "предыдущая версия", ar: "النسخة السابقة", es: "versión anterior", fr: "version précédente", az: "əvvəlki versiya",
  },
  aiEditedFrom: {
    tr: "Mesajı düzenle, sonra gönder. Eski sohbet “{title}” olarak kaydedildi.", en: "Edit the message, then send. The old chat was kept as “{title}”.", de: "Nachricht bearbeiten, dann senden. Der alte Chat wurde als „{title}“ gespeichert.", ru: "Измените сообщение и отправьте. Прежний чат сохранён как «{title}».", ar: "عدّل الرسالة ثم أرسلها. حُفظت المحادثة القديمة باسم «{title}».", es: "Edita el mensaje y envíalo. El chat anterior se guardó como «{title}».", fr: "Modifie le message puis envoie-le. L’ancien chat a été conservé sous « {title} ».", az: "Mesajı redaktə et, sonra göndər. Köhnə söhbət “{title}” kimi saxlandı.",
  },
  aiBookmarks: {
    tr: "Yer imleri", en: "Bookmarks", de: "Lesezeichen", ru: "Закладки", ar: "العلامات", es: "Marcadores", fr: "Signets", az: "Əlfəcinlər",
  },
  aiBookmarkAdd: {
    tr: "Yer imi ekle", en: "Add bookmark", de: "Lesezeichen setzen", ru: "Добавить закладку", ar: "إضافة علامة", es: "Añadir marcador", fr: "Ajouter un signet", az: "Əlfəcin əlavə et",
  },
  aiBookmarkRemove: {
    tr: "Yer imini kaldır", en: "Remove bookmark", de: "Lesezeichen entfernen", ru: "Убрать закладку", ar: "إزالة العلامة", es: "Quitar marcador", fr: "Retirer le signet", az: "Əlfəcini sil",
  },
  usTitle: {
    tr: "Yerel kullanım istatistikleri", en: "Local usage statistics", de: "Lokale Nutzungsstatistik", ru: "Локальная статистика использования", ar: "إحصاءات الاستخدام المحلية", es: "Estadísticas de uso locales", fr: "Statistiques d’usage locales", az: "Yerli istifadə statistikası",
  },
  usNote: {
    tr: "Yalnız sayaçlar (içerik yok); bu cihazda tutulur, hiçbir yere gönderilmez. Başlangıç: {date}.", en: "Counters only (no content); kept on this device, never sent anywhere. Since {date}.", de: "Nur Zähler (kein Inhalt); auf diesem Gerät gespeichert, nie gesendet. Seit {date}.", ru: "Только счётчики (без содержимого); хранятся на этом устройстве, никуда не отправляются. С {date}.", ar: "عدّادات فقط (بدون محتوى)؛ تُحفظ على هذا الجهاز ولا تُرسل إلى أي مكان. منذ {date}.", es: "Solo contadores (sin contenido); se guardan en este dispositivo y no se envían a ningún sitio. Desde {date}.", fr: "Compteurs uniquement (aucun contenu) ; conservés sur cet appareil, jamais envoyés. Depuis le {date}.", az: "Yalnız sayğaclar (məzmun yoxdur); bu cihazda saxlanır, heç yerə göndərilmir. Başlanğıc: {date}.",
  },
  usRuns: {
    tr: "Ajan çalıştırma", en: "Agent runs", de: "Agent-Läufe", ru: "Запусков агента", ar: "تشغيلات الوكيل", es: "Ejecuciones del agente", fr: "Exécutions de l’agent", az: "Agent işə salınmaları",
  },
  usAvgRun: {
    tr: "Ortalama tur süresi", en: "Average run time", de: "Durchschnittliche Laufzeit", ru: "Среднее время запуска", ar: "متوسط مدة التشغيل", es: "Duración media", fr: "Durée moyenne", az: "Orta icra müddəti",
  },
  usTokens: {
    tr: "Token (giriş / çıkış, modelin bildirdiği)", en: "Tokens (in / out, as reported by the model)", de: "Token (ein / aus, vom Modell gemeldet)", ru: "Токены (вход / выход, по данным модели)", ar: "الرموز (دخل / خرج، كما أبلغ النموذج)", es: "Tokens (entrada / salida, según el modelo)", fr: "Jetons (entrée / sortie, selon le modèle)", az: "Token (giriş / çıxış, modelin bildirdiyi)",
  },
  usApprRate: {
    tr: "Kabul edilen ajan onayları", en: "Agent approvals accepted", de: "Akzeptierte Agent-Freigaben", ru: "Принятые подтверждения агента", ar: "موافقات الوكيل المقبولة", es: "Aprobaciones del agente aceptadas", fr: "Approbations de l’agent acceptées", az: "Qəbul edilən agent təsdiqləri",
  },
  usInlRate: {
    tr: "Kabul edilen satır içi düzenlemeler", en: "Inline edits accepted", de: "Akzeptierte Inline-Bearbeitungen", ru: "Принятые правки на месте", ar: "التعديلات المضمّنة المقبولة", es: "Ediciones en línea aceptadas", fr: "Éditions en ligne acceptées", az: "Qəbul edilən sətirdaxili redaktələr",
  },
  usReset: {
    tr: "Sayaçları sıfırla", en: "Reset counters", de: "Zähler zurücksetzen", ru: "Сбросить счётчики", ar: "إعادة تعيين العدّادات", es: "Restablecer contadores", fr: "Réinitialiser les compteurs", az: "Sayğacları sıfırla",
  },
  aboutCrashAnalyze: {
    tr: "Yapay zekâ ile analiz et (yerel)", en: "Analyze with AI (local)", de: "Mit KI analysieren (lokal)", ru: "Анализ с ИИ (локально)", ar: "تحليل بالذكاء الاصطناعي (محلي)", es: "Analizar con IA (local)", fr: "Analyser avec l’IA (local)", az: "Süni intellektlə təhlil et (yerli)",
  },
  aboutCrashBusy: {
    tr: "Analiz ediliyor…", en: "Analyzing…", de: "Analysiere…", ru: "Анализ…", ar: "جارٍ التحليل…", es: "Analizando…", fr: "Analyse en cours…", az: "Təhlil edilir…",
  },
  aboutCrashPrivacy: {
    tr: "Günlükteki gizli değerler maskelenir, kullanıcı adı yolları gizlenir; yalnız yerel modele gider, saklanmaz. Son kayıtlar analiz edilir.", en: "Secret-like values are masked and user-name paths hidden; it goes only to the local model and is not stored. The most recent entries are analyzed.", de: "Geheimnisähnliche Werte werden maskiert, Benutzernamen in Pfaden verborgen; es geht nur an das lokale Modell und wird nicht gespeichert. Die neuesten Einträge werden analysiert.", ru: "Секретоподобные значения маскируются, имена пользователей в путях скрываются; данные идут только в локальную модель и не сохраняются. Анализируются последние записи.", ar: "تُخفى القيم الشبيهة بالأسرار وأسماء المستخدمين في المسارات؛ تذهب إلى النموذج المحلي فقط ولا تُحفظ. تُحلَّل أحدث السجلات.", es: "Los valores tipo secreto se enmascaran y los nombres de usuario en rutas se ocultan; va solo al modelo local y no se guarda. Se analizan las entradas más recientes.", fr: "Les valeurs de type secret sont masquées et les noms d’utilisateur dans les chemins cachés ; envoi au modèle local uniquement, sans stockage. Les entrées les plus récentes sont analysées.", az: "Sirr kimi dəyərlər maskalanır, yollardakı istifadəçi adları gizlədilir; yalnız yerli modelə gedir, saxlanmır. Ən son qeydlər təhlil edilir.",
  },
  docGenMenu: {
    tr: "Belge yorumu ekle (yapay zekâ, eksikse)", en: "Add doc comment (AI, if missing)", de: "Dokukommentar ergänzen (KI, falls fehlend)", ru: "Добавить doc-комментарий (ИИ, если нет)", ar: "إضافة تعليق توثيقي (ذكاء اصطناعي، إن لم يوجد)", es: "Añadir comentario de documentación (IA, si falta)", fr: "Ajouter un commentaire de doc (IA, si absent)", az: "Sənəd şərhi əlavə et (süni intellekt, yoxdursa)",
  },
  fromCommentMenu: {
    tr: "Yorumdan kod üret (yapay zekâ)", en: "Generate code from comment (AI)", de: "Code aus Kommentar erzeugen (KI)", ru: "Сгенерировать код из комментария (ИИ)", ar: "إنشاء كود من التعليق (ذكاء اصطناعي)", es: "Generar código desde el comentario (IA)", fr: "Générer du code depuis le commentaire (IA)", az: "Şərhdən kod yarat (süni intellekt)",
  },
  set_aiCtxSummary: {
    tr: "Atılan eski iletileri özetle (yerel model)", en: "Summarize trimmed older messages (local model)", de: "Entfernte ältere Nachrichten zusammenfassen (lokales Modell)", ru: "Обобщать отброшенные старые сообщения (локальная модель)", ar: "تلخيص الرسائل القديمة المحذوفة (نموذج محلي)", es: "Resumir mensajes antiguos recortados (modelo local)", fr: "Résumer les anciens messages écartés (modèle local)", az: "Atılan köhnə mesajları xülasə et (yerli model)",
  },
  setDesc_aiCtxSummary: {
    tr: "Bağlam bütçesi aşılınca en eski iletiler atılmak yerine kısa bir özete çevrilir; özet sohbette görünür ve düzenlenebilir. Yalnız yerel model; gizli değerler maskelenir. Kapalıyken eskiler yalnızca atılır.", en: "When the context budget is exceeded, the oldest messages are turned into a short summary instead of being dropped; the summary is visible and editable in the chat. Local model only; secret-like values are masked. When off, older messages are simply dropped.", de: "Wird das Kontextbudget überschritten, werden die ältesten Nachrichten zu einer kurzen Zusammenfassung statt verworfen; sie ist im Chat sichtbar und bearbeitbar. Nur lokales Modell; geheimnisähnliche Werte werden maskiert. Aus: ältere Nachrichten werden nur verworfen.", ru: "При превышении бюджета контекста самые старые сообщения превращаются в краткую сводку вместо отбрасывания; сводка видна и редактируется в чате. Только локальная модель; секретоподобные значения маскируются. Если выключено, старые просто отбрасываются.", ar: "عند تجاوز ميزانية السياق تتحول أقدم الرسائل إلى ملخص قصير بدل حذفها؛ يظهر الملخص في المحادثة ويمكن تعديله. نموذج محلي فقط؛ تُخفى القيم الشبيهة بالأسرار. عند الإيقاف تُحذف الرسائل القديمة فقط.", es: "Al superar el presupuesto de contexto, los mensajes más antiguos se convierten en un resumen breve en lugar de descartarse; el resumen es visible y editable en el chat. Solo modelo local; los valores tipo secreto se enmascaran. Desactivado, los antiguos solo se descartan.", fr: "Quand le budget de contexte est dépassé, les plus anciens messages deviennent un court résumé au lieu d’être écartés ; le résumé est visible et modifiable dans le chat. Modèle local uniquement ; valeurs de type secret masquées. Désactivé, les anciens sont simplement écartés.", az: "Kontekst büdcəsi aşılanda ən köhnə mesajlar atılmaq əvəzinə qısa xülasəyə çevrilir; xülasə söhbətdə görünür və redaktə olunur. Yalnız yerli model; sirr kimi dəyərlər maskalanır. Söndürülübsə köhnələr sadəcə atılır.",
  },
  lwMenu: {
    tr: "Bu satırı kim, neden değiştirdi? (yapay zekâ)", en: "Who changed this line, and why? (AI)", de: "Wer hat diese Zeile warum geändert? (KI)", ru: "Кто и зачем изменил эту строку? (ИИ)", ar: "من غيّر هذا السطر ولماذا؟ (ذكاء اصطناعي)", es: "¿Quién cambió esta línea y por qué? (IA)", fr: "Qui a modifié cette ligne, et pourquoi ? (IA)", az: "Bu sətri kim və niyə dəyişdi? (süni intellekt)",
  },
  lwTitle: {
    tr: "Bu satırın geçmişi", en: "History of this line", de: "Verlauf dieser Zeile", ru: "История этой строки", ar: "تاريخ هذا السطر", es: "Historial de esta línea", fr: "Historique de cette ligne", az: "Bu sətrin tarixçəsi",
  },
  lwNone: {
    tr: "Bu satırın commit geçmişi yok (dosya izlenmiyor ya da satır henüz commit edilmedi).", en: "This line has no commit history (the file is untracked or the line is not committed yet).", de: "Diese Zeile hat keinen Commit-Verlauf (Datei nicht verfolgt oder Zeile noch nicht committet).", ru: "У этой строки нет истории коммитов (файл не отслеживается или строка ещё не закоммичена).", ar: "لا يوجد سجل إيداعات لهذا السطر (الملف غير متتبَّع أو لم يُودَع السطر بعد).", es: "Esta línea no tiene historial de commits (archivo sin seguimiento o línea aún sin confirmar).", fr: "Cette ligne n’a pas d’historique de commits (fichier non suivi ou ligne pas encore commitée).", az: "Bu sətrin commit tarixçəsi yoxdur (fayl izlənmir və ya sətir hələ commit edilməyib).",
  },
  lwNoGit: {
    tr: "Bunun için bir Git deposunda açık, kaydedilmiş bir dosya gerekir.", en: "This needs a saved file open inside a Git repository.", de: "Dafür ist eine gespeicherte Datei in einem Git-Repository nötig.", ru: "Нужен сохранённый файл внутри Git-репозитория.", ar: "يتطلب ملفاً محفوظاً مفتوحاً داخل مستودع Git.", es: "Requiere un archivo guardado abierto dentro de un repositorio Git.", fr: "Nécessite un fichier enregistré ouvert dans un dépôt Git.", az: "Bunun üçün Git anbarında açıq, yadda saxlanmış fayl lazımdır.",
  },
  aiMemLayers: {
    tr: "Hafıza — genel: {user} kar. · klasör dosyası: {n}", en: "Memory — global: {user} chars · folder files: {n}", de: "Gedächtnis — global: {user} Zeichen · Ordnerdateien: {n}", ru: "Память — общая: {user} симв. · файлов папок: {n}", ar: "الذاكرة — عامة: {user} حرفاً · ملفات المجلدات: {n}", es: "Memoria — global: {user} car. · archivos de carpeta: {n}", fr: "Mémoire — globale : {user} car. · fichiers de dossier : {n}", az: "Yaddaş — ümumi: {user} simvol · qovluq faylları: {n}",
  },
  cmdAiGroup: {
    tr: "Yapay zekâ", en: "AI", de: "KI", ru: "ИИ", ar: "الذكاء الاصطناعي", es: "IA", fr: "IA", az: "Süni intellekt",
  },
  aiLiveApproval: {
    tr: "Onay bekliyor: {summary}. Onay için Alt+Y, ret için Alt+N.", en: "Approval needed: {summary}. Alt+Y to approve, Alt+N to deny.", de: "Freigabe nötig: {summary}. Alt+Y zum Freigeben, Alt+N zum Ablehnen.", ru: "Требуется подтверждение: {summary}. Alt+Y — разрешить, Alt+N — отклонить.", ar: "مطلوب موافقة: {summary}. Alt+Y للموافقة وAlt+N للرفض.", es: "Se necesita aprobación: {summary}. Alt+Y para aprobar, Alt+N para rechazar.", fr: "Approbation requise : {summary}. Alt+Y pour approuver, Alt+N pour refuser.", az: "Təsdiq lazımdır: {summary}. Təsdiq üçün Alt+Y, rədd üçün Alt+N.",
  },
  aiLiveDone: {
    tr: "Yanıt tamamlandı.", en: "Response finished.", de: "Antwort abgeschlossen.", ru: "Ответ завершён.", ar: "اكتمل الرد.", es: "Respuesta terminada.", fr: "Réponse terminée.", az: "Cavab tamamlandı.",
  },
  aiLiveNeedClick: {
    tr: "Bu eylem riskli ya da komut içeriyor; düğmeyle onayla. Ret için Alt+N.", en: "This action is risky or runs a command; use the button to approve. Alt+N to deny.", de: "Diese Aktion ist riskant oder führt einen Befehl aus; mit der Schaltfläche freigeben. Alt+N zum Ablehnen.", ru: "Действие рискованное или запускает команду; подтвердите кнопкой. Alt+N — отклонить.", ar: "هذا الإجراء محفوف بالمخاطر أو ينفذ أمرًا؛ استخدم الزر للموافقة. Alt+N للرفض.", es: "Esta acción es arriesgada o ejecuta un comando; aprueba con el botón. Alt+N para rechazar.", fr: "Cette action est risquée ou lance une commande ; approuvez avec le bouton. Alt+N pour refuser.", az: "Bu əməliyyat risklidir və ya əmr icra edir; düymə ilə təsdiqlə. Rədd üçün Alt+N.",
  },
  set_aiExplainModel: {
    tr: "Açıklama ve özet modeli", en: "Explain and summary model", de: "Modell für Erklärungen und Zusammenfassungen", ru: "Модель для объяснений и сводок", ar: "نموذج الشرح والتلخيص", es: "Modelo para explicaciones y resúmenes", fr: "Modèle pour explications et résumés", az: "İzah və xülasə modeli",
  },
  setDesc_aiExplainModel: {
    tr: "Kod açıklama, hata analizi, sohbet özeti ve satır nedeni için küçük, hızlı bir yerel model (ör. qwen2.5-coder:1.5b). Boşsa ya da model kurulu değilse otomatik seçilir. Sohbet ve ajan modelleri sohbet panelinden ayrı seçilir.", en: "A small, fast local model for code explanations, error analysis, chat summaries and line reasons (e.g. qwen2.5-coder:1.5b). If empty or not installed, one is picked automatically. Chat and agent models are chosen separately in the chat panel.", de: "Ein kleines, schnelles lokales Modell für Code-Erklärungen, Fehleranalyse, Chat-Zusammenfassungen und Zeilenbegründungen (z. B. qwen2.5-coder:1.5b). Leer oder nicht installiert: automatische Wahl. Chat- und Agent-Modelle werden separat im Chat-Panel gewählt.", ru: "Небольшая быстрая локальная модель для объяснения кода, анализа ошибок, сводок чата и причин строк (например, qwen2.5-coder:1.5b). Если пусто или не установлена, выбирается автоматически. Модели чата и агента выбираются отдельно в панели чата.", ar: "نموذج محلي صغير وسريع لشرح الشيفرة وتحليل الأخطاء وملخصات المحادثة وأسباب الأسطر (مثل qwen2.5-coder:1.5b). إذا كان فارغًا أو غير مثبّت يُختار تلقائيًا. تُختار نماذج المحادثة والوكيل بشكل منفصل في لوحة المحادثة.", es: "Un modelo local pequeño y rápido para explicar código, analizar errores, resumir chats y razonar líneas (p. ej. qwen2.5-coder:1.5b). Si está vacío o no instalado, se elige automáticamente. Los modelos de chat y agente se eligen aparte en el panel de chat.", fr: "Un petit modèle local rapide pour expliquer le code, analyser les erreurs, résumer les discussions et justifier les lignes (ex. qwen2.5-coder:1.5b). Vide ou non installé : choix automatique. Les modèles de chat et d’agent se choisissent séparément dans le panneau de chat.", az: "Kod izahı, xəta təhlili, söhbət xülasəsi və sətir səbəbi üçün kiçik, sürətli yerli model (məs. qwen2.5-coder:1.5b). Boşdursa və ya quraşdırılmayıbsa avtomatik seçilir. Söhbət və agent modelləri söhbət panelində ayrıca seçilir.",
  },
  lsAsk: {
    tr: "Bu oturumdan ders çıkar", en: "Learn from this session", de: "Aus dieser Sitzung lernen", ru: "Извлечь уроки из сессии", ar: "استخلاص دروس من هذه الجلسة", es: "Sacar lecciones de esta sesión", fr: "Tirer des leçons de cette session", az: "Bu sessiyadan dərs çıxar",
  },
  lsBusy: {
    tr: "Özetleniyor…", en: "Summarising…", de: "Wird zusammengefasst…", ru: "Подведение итогов…", ar: "جارٍ التلخيص…", es: "Resumiendo…", fr: "Résumé en cours…", az: "Xülasə edilir…",
  },
  lsFailed: {
    tr: "Ders çıkarılamadı (model kurulu mu?).", en: "Could not extract lessons (is a model installed?).", de: "Keine Lehren erkannt (ist ein Modell installiert?).", ru: "Не удалось извлечь уроки (установлена ли модель?).", ar: "تعذّر استخلاص الدروس (هل النموذج مثبّت؟).", es: "No se pudieron sacar lecciones (¿hay un modelo instalado?).", fr: "Impossible de tirer des leçons (un modèle est-il installé ?).", az: "Dərs çıxarıla bilmədi (model quraşdırılıb?).",
  },
  lsTitle: {
    tr: "Önerilen ders (düzenleyebilirsin)", en: "Suggested lesson (you can edit it)", de: "Vorgeschlagene Lehre (bearbeitbar)", ru: "Предложенный урок (можно править)", ar: "الدرس المقترح (يمكنك تعديله)", es: "Lección sugerida (puedes editarla)", fr: "Leçon suggérée (modifiable)", az: "Təklif olunan dərs (redaktə edə bilərsən)",
  },
  lsAdd: {
    tr: "Proje hafızasına ekle", en: "Add to project memory", de: "Zum Projektgedächtnis hinzufügen", ru: "Добавить в память проекта", ar: "أضف إلى ذاكرة المشروع", es: "Añadir a la memoria del proyecto", fr: "Ajouter à la mémoire du projet", az: "Layihə yaddaşına əlavə et",
  },
  lsConfirm: {
    tr: "Bu metin proje klasöründeki hafıza dosyasının sonuna eklenecek ve sonraki ajan çalıştırmalarında modele gönderilecek. Devam edilsin mi?", en: "This text will be appended to the project memory file in your folder and sent to the model in later agent runs. Continue?", de: "Dieser Text wird an die Projektgedächtnis-Datei in deinem Ordner angehängt und in späteren Agentenläufen an das Modell gesendet. Fortfahren?", ru: "Текст будет добавлен в файл памяти проекта в вашей папке и будет отправляться модели при следующих запусках агента. Продолжить?", ar: "سيُضاف هذا النص إلى ملف ذاكرة المشروع في مجلدك ويُرسل إلى النموذج في عمليات الوكيل اللاحقة. المتابعة؟", es: "Este texto se añadirá al archivo de memoria del proyecto en tu carpeta y se enviará al modelo en futuras ejecuciones del agente. ¿Continuar?", fr: "Ce texte sera ajouté au fichier de mémoire du projet dans votre dossier et envoyé au modèle lors des prochaines exécutions de l’agent. Continuer ?", az: "Bu mətn qovluğundakı layihə yaddaşı faylının sonuna əlavə olunacaq və sonrakı agent işlərində modelə göndəriləcək. Davam edilsin?",
  },
  lsAdded: {
    tr: "Eklendi: {file}", en: "Added: {file}", de: "Hinzugefügt: {file}", ru: "Добавлено: {file}", ar: "تمت الإضافة: {file}", es: "Añadido: {file}", fr: "Ajouté : {file}", az: "Əlavə edildi: {file}",
  },
  lsTooBig: {
    tr: "Hafıza dosyası zaten çok büyük (8000 karakter); önce eski notları sadeleştir.", en: "The memory file is already too big (8000 characters); trim old notes first.", de: "Die Gedächtnisdatei ist schon zu groß (8000 Zeichen); kürze zuerst alte Notizen.", ru: "Файл памяти уже слишком большой (8000 символов); сначала сократите старые заметки.", ar: "ملف الذاكرة كبير بالفعل (8000 حرف)؛ اختصر الملاحظات القديمة أولًا.", es: "El archivo de memoria ya es demasiado grande (8000 caracteres); recorta primero las notas antiguas.", fr: "Le fichier de mémoire est déjà trop gros (8000 caractères) ; réduisez d’abord les anciennes notes.", az: "Yaddaş faylı artıq çox böyükdür (8000 simvol); əvvəlcə köhnə qeydləri qısalt.",
  },
  lsAddFailed: {
    tr: "Eklenemedi.", en: "Could not add.", de: "Konnte nicht hinzugefügt werden.", ru: "Не удалось добавить.", ar: "تعذّرت الإضافة.", es: "No se pudo añadir.", fr: "Ajout impossible.", az: "Əlavə edilə bilmədi.",
  },
  lsClose: {
    tr: "Vazgeç", en: "Dismiss", de: "Verwerfen", ru: "Отмена", ar: "إلغاء", es: "Descartar", fr: "Ignorer", az: "Ləğv et",
  },
  lsNote: {
    tr: "Oturumun son iletileri (sırlar maskelenir) yalnız yerel Ollama'ya gider, saklanmaz. Hiçbir şey sen onaylamadan yazılmaz.", en: "The last messages of the session (secrets masked) go only to your local Ollama and are not stored. Nothing is written until you confirm.", de: "Die letzten Nachrichten der Sitzung (Geheimnisse maskiert) gehen nur an dein lokales Ollama und werden nicht gespeichert. Ohne deine Bestätigung wird nichts geschrieben.", ru: "Последние сообщения сессии (секреты маскируются) уходят только в ваш локальный Ollama и не сохраняются. Без вашего подтверждения ничего не записывается.", ar: "تُرسل آخر رسائل الجلسة (مع إخفاء الأسرار) إلى Ollama المحلي فقط ولا تُخزَّن. لا يُكتب شيء قبل تأكيدك.", es: "Los últimos mensajes de la sesión (secretos enmascarados) van solo a tu Ollama local y no se guardan. No se escribe nada hasta que confirmes.", fr: "Les derniers messages de la session (secrets masqués) vont uniquement à votre Ollama local et ne sont pas conservés. Rien n’est écrit sans votre confirmation.", az: "Sessiyanın son mesajları (sirlər maskalanır) yalnız yerli Ollama-ya gedir və saxlanmır. Sən təsdiqləməmiş heç nə yazılmır.",
  },
  aiCtxLibraryHint: {
    tr: "Referans kitaplıkta ara (iletin sorgu olur)", en: "Search the reference library (your message is the query)", de: "Referenzbibliothek durchsuchen (deine Nachricht ist die Suche)", ru: "Поиск в справочной библиотеке (сообщение — запрос)", ar: "البحث في المكتبة المرجعية (رسالتك هي الاستعلام)", es: "Buscar en la biblioteca de referencia (tu mensaje es la consulta)", fr: "Chercher dans la bibliothèque de référence (votre message sert de requête)", az: "İstinad kitabxanasında axtar (mesajın sorğu olur)",
  },
  aiCtxRefsHint: {
    tr: "İmlecin altındaki adın tanımı, içe aktaranlar ve kullanımları", en: "Definition, importers and usages of the name under the cursor", de: "Definition, Importe und Verwendungen des Namens unter dem Cursor", ru: "Определение, импорты и использования имени под курсором", ar: "تعريف الاسم تحت المؤشر ومن يستورده واستخداماته", es: "Definición, importaciones y usos del nombre bajo el cursor", fr: "Définition, importations et usages du nom sous le curseur", az: "Kursorun altındakı adın tərifi, import edənlər və istifadələri",
  },
  aiCtxCodeHint: {
    tr: "Projede anlamsal ara (iletin sorgu olur; önce Ayarlar'dan dizin kur)", en: "Semantic search in the project (your message is the query; build the index in Settings first)", de: "Semantische Suche im Projekt (deine Nachricht ist die Anfrage; zuerst den Index in den Einstellungen erstellen)", ru: "Семантический поиск по проекту (ваше сообщение — запрос; сначала создайте индекс в настройках)", ar: "بحث دلالي في المشروع (رسالتك هي الاستعلام؛ أنشئ الفهرس من الإعدادات أولًا)", es: "Búsqueda semántica en el proyecto (tu mensaje es la consulta; crea antes el índice en Ajustes)", fr: "Recherche sémantique dans le projet (votre message est la requête ; créez d’abord l’index dans les paramètres)", az: "Layihədə semantik axtarış (mesajın sorğu olur; əvvəlcə Ayarlardan indeks qur)",
  },
} satisfies Record<string, Dict>;

export type AiTextKey = keyof typeof AI_TEXT;

registerTexts(AI_TEXT);
