// Akıllı karşılama (cihaz içi öneri) arayüz metinleri (8 dil). Ana pakette değil, karşılama sayfasıyla birlikte gecikmeli yüklenir.
// Modül yüklenince kendini t() kaydına ekler; kullanan bileşenler bu dosyayı içe aktarmalıdır.
// Etiketler cümle içinde tırnak (“ ”) arasında verilir: Rusça/Almanca/Arapça/Azerice çekim sorunu çıkmasın diye.
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const HABITS_TEXT = {
  smTitle: {
    tr: "Senin için", en: "For you", de: "Für dich", ru: "Для тебя", ar: "من أجلك", es: "Para ti", fr: "Pour toi", az: "Sənin üçün",
  },
  smSubLearning: {
    tr: "Seni tanımaya başlıyorum ({n}/{m} etkileşim). Şimdilik başlangıç önerileri.",
    en: "I'm starting to learn your habits ({n}/{m} interactions). Starter suggestions for now.",
    de: "Ich lerne deine Gewohnheiten kennen ({n}/{m} Interaktionen). Vorerst Starter-Vorschläge.",
    ru: "Я начинаю изучать твои привычки ({n}/{m} действий). Пока — стартовые подсказки.",
    ar: "بدأت أتعرّف على عاداتك ({n}/{m} تفاعلات). اقتراحات البداية في الوقت الحالي.",
    es: "Estoy empezando a conocer tus hábitos ({n}/{m} interacciones). Por ahora, sugerencias iniciales.",
    fr: "Je commence à connaître tes habitudes ({n}/{m} interactions). Pour l'instant, des suggestions de départ.",
    az: "Vərdişlərini öyrənməyə başlayıram ({n}/{m} qarşılıqlı əlaqə). Hələlik başlanğıc təklifləri.",
  },
  smSubReady: {
    tr: "Kullanım alışkanlıklarına göre sıralandı.", en: "Ranked by your usage habits.", de: "Nach deinen Nutzungsgewohnheiten sortiert.", ru: "Отсортировано по твоим привычкам использования.", ar: "مرتّبة حسب عاداتك في الاستخدام.", es: "Ordenado según tus hábitos de uso.", fr: "Classé selon tes habitudes d'utilisation.", az: "İstifadə vərdişlərinə görə sıralanıb.",
  },
  smWhyStart: {
    tr: "Başlangıç önerisi", en: "Starter suggestion", de: "Startvorschlag", ru: "Стартовая подсказка", ar: "اقتراح للبداية", es: "Sugerencia inicial", fr: "Suggestion de départ", az: "Başlanğıc təklifi",
  },
  smWhyRecent: {
    tr: "Sık kullandığın", en: "You use it often", de: "Nutzt du oft", ru: "Ты часто этим пользуешься", ar: "تستخدمها كثيرًا", es: "Lo usas a menudo", fr: "Tu l'utilises souvent", az: "Tez-tez istifadə edirsən",
  },
  smWhyNext: {
    tr: "Genelde sıradaki adım", en: "Usually your next step", de: "Meist dein nächster Schritt", ru: "Обычно твой следующий шаг", ar: "غالبًا خطوتك التالية", es: "Suele ser tu siguiente paso", fr: "Souvent ta prochaine étape", az: "Adətən növbəti addımın",
  },
  smWhyTime: {
    tr: "Bu saatlerde sık kullandığın", en: "You use it often at this time", de: "Nutzt du oft zu dieser Zeit", ru: "Часто используешь в это время", ar: "تستخدمها كثيرًا في هذا الوقت", es: "Lo usas a menudo a esta hora", fr: "Tu l'utilises souvent à cette heure", az: "Bu saatlarda tez-tez istifadə edirsən",
  },
  smActOpenFolder: {
    tr: "Klasör aç", en: "Open a folder", de: "Ordner öffnen", ru: "Открыть папку", ar: "فتح مجلد", es: "Abrir una carpeta", fr: "Ouvrir un dossier", az: "Qovluq aç",
  },
  smActNewFile: {
    tr: "Yeni dosya", en: "New file", de: "Neue Datei", ru: "Новый файл", ar: "ملف جديد", es: "Archivo nuevo", fr: "Nouveau fichier", az: "Yeni fayl",
  },
  smActQuickOpen: {
    tr: "Dosyaya git", en: "Go to file", de: "Zu Datei gehen", ru: "Перейти к файлу", ar: "الانتقال إلى ملف", es: "Ir al archivo", fr: "Aller au fichier", az: "Fayla keç",
  },
  smActPalette: {
    tr: "Komut paleti", en: "Command palette", de: "Befehlspalette", ru: "Палитра команд", ar: "لوحة الأوامر", es: "Paleta de comandos", fr: "Palette de commandes", az: "Komanda paleti",
  },
  smActSearch: {
    tr: "Projede ara", en: "Search in project", de: "Im Projekt suchen", ru: "Поиск по проекту", ar: "البحث في المشروع", es: "Buscar en el proyecto", fr: "Rechercher dans le projet", az: "Layihədə axtar",
  },
  smActGit: {
    tr: "Git", en: "Git", de: "Git", ru: "Git", ar: "Git", es: "Git", fr: "Git", az: "Git",
  },
  smActAi: {
    tr: "Yapay zekâ asistanı", en: "AI assistant", de: "KI-Assistent", ru: "ИИ-ассистент", ar: "مساعد الذكاء الاصطناعي", es: "Asistente de IA", fr: "Assistant IA", az: "Süni intellekt köməkçisi",
  },
  smActTerminal: {
    tr: "Terminal", en: "Terminal", de: "Terminal", ru: "Терминал", ar: "الطرفية", es: "Terminal", fr: "Terminal", az: "Terminal",
  },
  smActSettings: {
    tr: "Ayarlar", en: "Settings", de: "Einstellungen", ru: "Настройки", ar: "الإعدادات", es: "Ajustes", fr: "Paramètres", az: "Parametrlər",
  },
  smActExtensions: {
    tr: "Eklentiler", en: "Extensions", de: "Erweiterungen", ru: "Расширения", ar: "الإضافات", es: "Extensiones", fr: "Extensions", az: "Əlavələr",
  },
  smActDebug: {
    tr: "Hata ayıklama", en: "Debugging", de: "Debugging", ru: "Отладка", ar: "تصحيح الأخطاء", es: "Depuración", fr: "Débogage", az: "Sazlama",
  },
  smActMcp: {
    tr: "MCP araçları", en: "MCP tools", de: "MCP-Werkzeuge", ru: "Инструменты MCP", ar: "أدوات MCP", es: "Herramientas MCP", fr: "Outils MCP", az: "MCP alətləri",
  },
  smActRemote: {
    tr: "Uzak sunucu (SSH)", en: "Remote server (SSH)", de: "Remote-Server (SSH)", ru: "Удалённый сервер (SSH)", ar: "خادم بعيد (SSH)", es: "Servidor remoto (SSH)", fr: "Serveur distant (SSH)", az: "Uzaq server (SSH)",
  },
  smActRun: {
    tr: "Kodu çalıştır", en: "Run code", de: "Code ausführen", ru: "Запустить код", ar: "تشغيل الكود", es: "Ejecutar código", fr: "Exécuter le code", az: "Kodu işə sal",
  },
  smActSave: {
    tr: "Kaydet", en: "Save", de: "Speichern", ru: "Сохранить", ar: "حفظ", es: "Guardar", fr: "Enregistrer", az: "Yadda saxla",
  },
  smPartNight: {
    tr: "geceleri", en: "at night", de: "nachts", ru: "ночью", ar: "ليلًا", es: "de madrugada", fr: "la nuit", az: "gecələr",
  },
  smPartMorning: {
    tr: "sabahları", en: "in the morning", de: "morgens", ru: "утром", ar: "صباحًا", es: "por la mañana", fr: "le matin", az: "səhərlər",
  },
  smPartAfternoon: {
    tr: "öğleden sonraları", en: "in the afternoon", de: "nachmittags", ru: "днём", ar: "بعد الظهر", es: "por la tarde", fr: "l'après-midi", az: "günortadan sonra",
  },
  smPartEvening: {
    tr: "akşamları", en: "in the evening", de: "abends", ru: "вечером", ar: "مساءً", es: "por la noche", fr: "le soir", az: "axşamlar",
  },
  smInNext: {
    tr: "“{a}” sonrası genelde “{b}” açıyorsun (%{p}).",
    en: "After “{a}” you usually open “{b}” ({p}%).",
    de: "Nach „{a}“ öffnest du meist „{b}“ ({p} %).",
    ru: "После «{a}» ты обычно открываешь «{b}» ({p}%).",
    ar: "بعد «{a}» تفتح غالبًا «{b}» ({p}%).",
    es: "Después de «{a}» sueles abrir «{b}» ({p} %).",
    fr: "Après « {a} », tu ouvres souvent « {b} » ({p} %).",
    az: "“{a}” sonrası adətən “{b}” açırsan (%{p}).",
  },
  smInStart: {
    tr: "Oturumu genelde “{a}” ile başlatıyorsun (%{p}).",
    en: "You usually start a session with “{a}” ({p}%).",
    de: "Du startest eine Sitzung meist mit „{a}“ ({p} %).",
    ru: "Ты обычно начинаешь сеанс с «{a}» ({p}%).",
    ar: "تبدأ جلستك غالبًا بـ «{a}» ({p}%).",
    es: "Sueles empezar la sesión con «{a}» ({p} %).",
    fr: "Tu commences souvent ta session par « {a} » ({p} %).",
    az: "Sessiyanı adətən “{a}” ilə başlayırsan (%{p}).",
  },
  smInTop: {
    tr: "Son 7 günde en çok “{a}” kullandın ({n} kez).",
    en: "In the last 7 days you used “{a}” the most ({n} times).",
    de: "In den letzten 7 Tagen hast du „{a}“ am häufigsten genutzt ({n}-mal).",
    ru: "За последние 7 дней чаще всего ты использовал «{a}» ({n} раз).",
    ar: "خلال آخر 7 أيام استخدمت «{a}» أكثر من غيرها ({n} مرة).",
    es: "En los últimos 7 días usaste «{a}» más que nada ({n} veces).",
    fr: "Ces 7 derniers jours, tu as surtout utilisé « {a} » ({n} fois).",
    az: "Son 7 gündə ən çox “{a}” istifadə etdin ({n} dəfə).",
  },
  smInPeak: {
    tr: "Çoğunlukla {part} çalışıyorsun (%{p}).",
    en: "You mostly work {part} ({p}%).",
    de: "Du arbeitest meist {part} ({p} %).",
    ru: "Чаще всего ты работаешь {part} ({p}%).",
    ar: "تعمل غالبًا {part} ({p}%).",
    es: "Trabajas sobre todo {part} ({p} %).",
    fr: "Tu travailles surtout {part} ({p} %).",
    az: "Çox vaxt {part} işləyirsən (%{p}).",
  },
  smInUnused: {
    tr: "Henüz denemedin: “{a}”. Denemek için dokun.",
    en: "You haven't tried “{a}” yet. Tap to try it.",
    de: "Du hast „{a}“ noch nicht ausprobiert. Tippe zum Testen.",
    ru: "Ты ещё не пробовал «{a}». Нажми, чтобы попробовать.",
    ar: "لم تجرّب «{a}» بعد. اضغط لتجربته.",
    es: "Aún no has probado «{a}». Toca para probarlo.",
    fr: "Tu n'as pas encore essayé « {a} ». Touche pour l'essayer.",
    az: "“{a}” funksiyasını hələ sınamamısan. Sınamaq üçün toxun.",
  },
  smInsightsTitle: {
    tr: "Fark ettiklerim", en: "What I noticed", de: "Das ist mir aufgefallen", ru: "Что я заметил", ar: "ما لاحظته", es: "Lo que he notado", fr: "Ce que j'ai remarqué", az: "Fərq etdiklərim",
  },
  smHowTitle: {
    tr: "Nasıl öğreniyor?", en: "How does it learn?", de: "Wie lernt es?", ru: "Как это работает?", ar: "كيف يتعلّم؟", es: "¿Cómo aprende?", fr: "Comment ça apprend ?", az: "Necə öyrənir?",
  },
  smAlgoFrecencyTitle: {
    tr: "Sık ve yakın", en: "Frequent and recent", de: "Häufig und aktuell", ru: "Часто и недавно", ar: "كثير وحديث", es: "Frecuente y reciente", fr: "Fréquent et récent", az: "Tez-tez və yaxın",
  },
  smAlgoFrecencyDesc: {
    tr: "Sık ve yakın zamanda kullandığın özellikleri öne çıkarır; eski kullanım zamanla azalır (yarı ömür 7 gün).",
    en: "Highlights features you use often and recently; older use fades over time (7-day half-life).",
    de: "Hebt Funktionen hervor, die du oft und kürzlich nutzt; ältere Nutzung verblasst mit der Zeit (Halbwertszeit 7 Tage).",
    ru: "Выделяет функции, которыми ты пользуешься часто и недавно; старое использование со временем затухает (период полураспада 7 дней).",
    ar: "يُبرز الميزات التي تستخدمها كثيرًا ومؤخرًا؛ ويتلاشى الاستخدام القديم مع الوقت (نصف عمر 7 أيام).",
    es: "Destaca las funciones que usas con frecuencia y hace poco; el uso antiguo se desvanece con el tiempo (vida media de 7 días).",
    fr: "Met en avant les fonctions que tu utilises souvent et récemment ; l'usage ancien s'estompe avec le temps (demi-vie de 7 jours).",
    az: "Tez-tez və yaxınlarda istifadə etdiyin funksiyaları önə çıxarır; köhnə istifadə zamanla azalır (yarımömür 7 gün).",
  },
  smAlgoNextTitle: {
    tr: "Sıradaki adım tahmini", en: "Next-step prediction", de: "Vorhersage des nächsten Schritts", ru: "Прогноз следующего шага", ar: "توقّع الخطوة التالية", es: "Predicción del siguiente paso", fr: "Prédiction de la prochaine étape", az: "Növbəti addım proqnozu",
  },
  smAlgoNextDesc: {
    tr: "Bir eylemden sonra genelde neyi açtığını öğrenir (Markov zinciri).",
    en: "Learns what you usually open after an action (Markov chain).",
    de: "Lernt, was du nach einer Aktion meist öffnest (Markov-Kette).",
    ru: "Узнаёт, что ты обычно открываешь после действия (цепь Маркова).",
    ar: "يتعلّم ما تفتحه غالبًا بعد إجراء معيّن (سلسلة ماركوف).",
    es: "Aprende qué sueles abrir después de una acción (cadena de Markov).",
    fr: "Apprend ce que tu ouvres souvent après une action (chaîne de Markov).",
    az: "Bir əməldən sonra adətən nəyi açdığını öyrənir (Markov zənciri).",
  },
  smAlgoTimeTitle: {
    tr: "Günün saati", en: "Time of day", de: "Tageszeit", ru: "Время суток", ar: "وقت اليوم", es: "Hora del día", fr: "Moment de la journée", az: "Günün saatı",
  },
  smAlgoTimeDesc: {
    tr: "Sabah, öğleden sonra, akşam ve gece hangi özelliği kullandığını ayırt eder.",
    en: "Tells apart what you use in the morning, afternoon, evening and at night.",
    de: "Unterscheidet, was du morgens, nachmittags, abends und nachts nutzt.",
    ru: "Различает, чем ты пользуешься утром, днём, вечером и ночью.",
    ar: "يميّز ما تستخدمه صباحًا وبعد الظهر ومساءً وليلًا.",
    es: "Distingue qué usas por la mañana, por la tarde, por la noche y de madrugada.",
    fr: "Distingue ce que tu utilises le matin, l'après-midi, le soir et la nuit.",
    az: "Səhər, günortadan sonra, axşam və gecə nədən istifadə etdiyini ayırd edir.",
  },
  smLiveWait: {
    tr: "Öğreniyor…", en: "Learning…", de: "Lernt …", ru: "Учится…", ar: "يتعلّم…", es: "Aprendiendo…", fr: "Apprentissage…", az: "Öyrənir…",
  },
  smLiveTop: {
    tr: "En yüksek: “{a}”", en: "Top: “{a}”", de: "Spitze: „{a}“", ru: "Лидер: «{a}»", ar: "الأعلى: «{a}»", es: "Más alto: «{a}»", fr: "En tête : « {a} »", az: "Ən yüksək: “{a}”",
  },
  smLiveNext: {
    tr: "Sıradaki: “{a}” (%{p})", en: "Next: “{a}” ({p}%)", de: "Als Nächstes: „{a}“ ({p} %)", ru: "Дальше: «{a}» ({p}%)", ar: "التالي: «{a}» ({p}%)", es: "Siguiente: «{a}» ({p} %)", fr: "Ensuite : « {a} » ({p} %)", az: "Növbəti: “{a}” (%{p})",
  },
  smLiveTime: {
    tr: "Şu an için: “{a}”", en: "Right now: “{a}”", de: "Gerade jetzt: „{a}“", ru: "Сейчас: «{a}»", ar: "الآن: «{a}»", es: "Ahora: «{a}»", fr: "En ce moment : « {a} »", az: "İndi üçün: “{a}”",
  },
  smPrivacy: {
    tr: "Yalnız bu cihazda tutulur, kimseye gönderilmez. Sadece özellik adı ve zaman saklanır (dosya adı veya içerik yok); en çok 300 olay, 30 gün.",
    en: "Kept only on this device and never sent to anyone. Only the feature name and time are stored (no file names or content); at most 300 events, 30 days.",
    de: "Wird nur auf diesem Gerät gespeichert und an niemanden gesendet. Gespeichert werden nur Funktionsname und Zeit (keine Dateinamen oder Inhalte); höchstens 300 Ereignisse, 30 Tage.",
    ru: "Хранится только на этом устройстве и никому не отправляется. Сохраняются лишь название функции и время (без имён файлов и содержимого); не более 300 событий, 30 дней.",
    ar: "يُحفظ على هذا الجهاز فقط ولا يُرسل إلى أي جهة. يُخزَّن اسم الميزة والوقت فقط (دون أسماء ملفات أو محتوى)؛ بحد أقصى 300 حدث و30 يومًا.",
    es: "Se guarda solo en este dispositivo y no se envía a nadie. Solo se almacena el nombre de la función y la hora (sin nombres de archivo ni contenido); máximo 300 eventos y 30 días.",
    fr: "Conservé uniquement sur cet appareil et jamais envoyé à personne. Seuls le nom de la fonction et l'heure sont stockés (ni noms de fichiers ni contenu) ; 300 événements maximum, 30 jours.",
    az: "Yalnız bu cihazda saxlanılır və heç kimə göndərilmir. Yalnız funksiya adı və vaxt saxlanılır (fayl adı və ya məzmun yoxdur); ən çox 300 hadisə, 30 gün.",
  },
  smClear: {
    tr: "Verileri sil", en: "Delete data", de: "Daten löschen", ru: "Удалить данные", ar: "حذف البيانات", es: "Borrar datos", fr: "Supprimer les données", az: "Məlumatları sil",
  },
  smOff: {
    tr: "Kapat", en: "Turn off", de: "Ausschalten", ru: "Выключить", ar: "إيقاف", es: "Desactivar", fr: "Désactiver", az: "Söndür",
  },
  smOn: {
    tr: "Aç", en: "Turn on", de: "Einschalten", ru: "Включить", ar: "تشغيل", es: "Activar", fr: "Activer", az: "Aç",
  },
  smOffNote: {
    tr: "Akıllı karşılama kapalı. Hiçbir etkileşim kaydedilmiyor.",
    en: "Smart welcome is off. No interactions are being recorded.",
    de: "Der intelligente Willkommensbereich ist aus. Es werden keine Interaktionen aufgezeichnet.",
    ru: "Умное приветствие выключено. Действия не записываются.",
    ar: "الترحيب الذكي متوقف. لا يتم تسجيل أي تفاعل.",
    es: "La bienvenida inteligente está desactivada. No se registra ninguna interacción.",
    fr: "L'accueil intelligent est désactivé. Aucune interaction n'est enregistrée.",
    az: "Ağıllı qarşılama söndürülüb. Heç bir qarşılıqlı əlaqə qeyd edilmir.",
  },
} satisfies Record<string, Dict>;

export type HabitsTextKey = keyof typeof HABITS_TEXT;

registerTexts(HABITS_TEXT);
