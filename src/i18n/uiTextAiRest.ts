// uiTextAi.ts devamı: yapay zekâ metinlerinin ikinci yarısı (8 dil); dosya boyutu bütçesi için ayrıldı. uiTextAi.ts içe aktarır; ayrı yükleme gerekmez.
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const AI_REST_TEXT = {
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
  set_aiPersonaTone: {
    tr: "Ton", en: "Tone", de: "Ton", ru: "Тон", ar: "النبرة", es: "Tono", fr: "Ton", az: "Ton",
  },
  setDesc_aiPersonaTone: {
    tr: "Asistanın konuşma üslubu: samimi, nötr veya resmi.", en: "The assistant's voice: friendly, neutral or formal.", de: "Sprechstil des Assistenten: freundlich, neutral oder formell.", ru: "Манера общения ассистента: дружелюбная, нейтральная или официальная.", ar: "أسلوب حديث المساعد: ودّي أو محايد أو رسمي.", es: "El estilo del asistente: cercano, neutro o formal.", fr: "Le ton de l'assistant : amical, neutre ou formel.", az: "Köməkçinin danışıq tərzi: səmimi, neytral və ya rəsmi.",
  },
  set_aiPersonaLevel: {
    tr: "Deneyim seviyen", en: "Your experience level", de: "Dein Erfahrungsstand", ru: "Твой уровень опыта", ar: "مستوى خبرتك", es: "Tu nivel de experiencia", fr: "Ton niveau d'expérience", az: "Təcrübə səviyyən",
  },
  setDesc_aiPersonaLevel: {
    tr: "Yeni başlayana terimleri açıklar, deneyliye doğrudan teknik ayrıntıya girer.", en: "Explains terms to beginners and goes straight to technical detail for experts.", de: "Erklärt Einsteigern Begriffe, geht bei Profis direkt ins Detail.", ru: "Новичкам объясняет термины, опытным сразу даёт технические детали.", ar: "يشرح المصطلحات للمبتدئ ويدخل في التفاصيل التقنية مباشرة للخبير.", es: "Explica los términos a quien empieza y va al detalle técnico con quien ya sabe.", fr: "Explique les termes aux débutants et va droit au détail technique pour les experts.", az: "Yeni başlayana terminləri izah edir, təcrübəliyə birbaşa texniki detala keçir.",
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
} satisfies Record<string, Dict>;

export type AiRestKey = keyof typeof AI_REST_TEXT;

registerTexts(AI_REST_TEXT);
