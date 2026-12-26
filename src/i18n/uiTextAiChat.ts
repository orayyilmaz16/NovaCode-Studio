// Yapay zekâ sohbeti, ayarlar ve önizleme eklemeleri (8 dil): sohbet içi arama (aixFind*), parametreli şablonlar ve "iletiden şablon"
// (aixParams*, aixSaveTpl, aixCmd*), tema dışa/içe aktarma (th*; pal_custom uiTextTheme.ts içinde), ayar farkı dışa aktarma (setDiff*), Markdown tablo/görev/kod
// kopyala (md*). Kural: docs/brain/actions/ai-assistant.md, settings.md, preview.md. Modül yüklenince kendini t() kaydına ekler;
// kullanan bileşenler bu dosyayı içe aktarmalıdır.
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const AICHAT_TEXT = {
  aixFind: {
    tr: "Sohbette ara", en: "Search in chat", de: "Im Chat suchen", ru: "Поиск в чате", ar: "البحث في المحادثة", es: "Buscar en el chat", fr: "Rechercher dans la discussion", az: "Söhbətdə axtar",
  },
  aixFindPh: {
    tr: "Sohbette ara…", en: "Search in chat…", de: "Im Chat suchen…", ru: "Поиск в чате…", ar: "ابحث في المحادثة…", es: "Buscar en el chat…", fr: "Rechercher dans la discussion…", az: "Söhbətdə axtar…",
  },
  aixFindNone: {
    tr: "Eşleşme yok", en: "No matches", de: "Keine Treffer", ru: "Нет совпадений", ar: "لا توجد نتائج", es: "Sin coincidencias", fr: "Aucun résultat", az: "Uyğunluq yoxdur",
  },
  aixFindPrev: {
    tr: "Önceki eşleşme (Shift+Enter)", en: "Previous match (Shift+Enter)", de: "Vorheriger Treffer (Umschalt+Enter)", ru: "Предыдущее совпадение (Shift+Enter)", ar: "النتيجة السابقة (Shift+Enter)", es: "Coincidencia anterior (Shift+Enter)", fr: "Résultat précédent (Maj+Entrée)", az: "Əvvəlki uyğunluq (Shift+Enter)",
  },
  aixFindNext: {
    tr: "Sonraki eşleşme (Enter)", en: "Next match (Enter)", de: "Nächster Treffer (Enter)", ru: "Следующее совпадение (Enter)", ar: "النتيجة التالية (Enter)", es: "Siguiente coincidencia (Enter)", fr: "Résultat suivant (Entrée)", az: "Növbəti uyğunluq (Enter)",
  },
  aixFindClose: {
    tr: "Aramayı kapat (Esc)", en: "Close search (Esc)", de: "Suche schließen (Esc)", ru: "Закрыть поиск (Esc)", ar: "إغلاق البحث (Esc)", es: "Cerrar la búsqueda (Esc)", fr: "Fermer la recherche (Échap)", az: "Axtarışı bağla (Esc)",
  },
  aixParamsTitle: {
    tr: "{name} için değerler", en: "Values for {name}", de: "Werte für {name}", ru: "Значения для {name}", ar: "قيم {name}", es: "Valores para {name}", fr: "Valeurs pour {name}", az: "{name} üçün dəyərlər",
  },
  aixParamsSend: {
    tr: "Gönder", en: "Send", de: "Senden", ru: "Отправить", ar: "إرسال", es: "Enviar", fr: "Envoyer", az: "Göndər",
  },
  aixSaveTpl: {
    tr: "Şablon olarak kaydet", en: "Save as template", de: "Als Vorlage speichern", ru: "Сохранить как шаблон", ar: "حفظ كقالب", es: "Guardar como plantilla", fr: "Enregistrer comme modèle", az: "Şablon kimi saxla",
  },
  aixVarsParams: {
    tr: "Parametre: {{name:default}} yazarsan şablon çağrılınca bu alan sorulur; boş bırakırsan varsayılan kullanılır.", en: "Parameters: write {{name:default}} and that field is asked when the template runs; if you leave it empty the default is used.", de: "Parameter: Schreibst du {{name:default}}, wird das Feld beim Aufruf der Vorlage abgefragt; bleibt es leer, gilt der Standardwert.", ru: "Параметры: если написать {{name:default}}, поле будет запрошено при вызове шаблона; если оставить пустым, используется значение по умолчанию.", ar: "المعلمات: عند كتابة {{name:default}} يُطلب هذا الحقل عند تشغيل القالب، وإن تركته فارغًا تُستخدم القيمة الافتراضية.", es: "Parámetros: si escribes {{name:default}}, ese campo se pide al ejecutar la plantilla; si lo dejas vacío se usa el valor predeterminado.", fr: "Paramètres : écris {{name:default}} et ce champ sera demandé à l'exécution du modèle ; s'il reste vide, la valeur par défaut est utilisée.", az: "Parametr: {{name:default}} yazsan, şablon çağırılanda bu sahə soruşulur; boş qoysan susmaya görə dəyər istifadə olunur.",
  },
  aixSecretWarn: {
    tr: "Bu metinde anahtar, parola ya da belirteç gibi gizli bir değer olabilir. Şablonlar bu cihazda düz metin saklanır; klasöre yazılırsa Git'e girebilir. Yine de kaydetmeden önce değeri çıkar.", en: "This text may contain a secret such as a key, password or token. Templates are stored as plain text on this device; written to a folder, it could end up in Git. Remove the value before saving.", de: "Dieser Text enthält möglicherweise ein Geheimnis wie Schlüssel, Passwort oder Token. Vorlagen werden auf diesem Gerät im Klartext gespeichert; in einen Ordner geschrieben, könnte es in Git landen. Entferne den Wert vor dem Speichern.", ru: "В этом тексте может быть секрет: ключ, пароль или токен. Шаблоны хранятся на этом устройстве открытым текстом; при записи в папку они могут попасть в Git. Удалите значение перед сохранением.", ar: "قد يحتوي هذا النص على قيمة سرية مثل مفتاح أو كلمة مرور أو رمز. تُخزَّن القوالب نصًا عاديًا على هذا الجهاز، وعند كتابتها في مجلد قد تدخل إلى Git. أزل القيمة قبل الحفظ.", es: "Este texto puede contener un secreto como una clave, contraseña o token. Las plantillas se guardan como texto plano en este dispositivo; si se escriben en una carpeta podrían acabar en Git. Quita el valor antes de guardar.", fr: "Ce texte peut contenir un secret (clé, mot de passe ou jeton). Les modèles sont stockés en clair sur cet appareil ; écrits dans un dossier, ils pourraient finir dans Git. Retire la valeur avant d'enregistrer.", az: "Bu mətndə açar, parol və ya token kimi gizli dəyər ola bilər. Şablonlar bu cihazda açıq mətn kimi saxlanır; qovluğa yazılsa Git-ə düşə bilər. Saxlamazdan əvvəl dəyəri sil.",
  },
  aixSaveAnyway: {
    tr: "Yine de kaydet", en: "Save anyway", de: "Trotzdem speichern", ru: "Всё равно сохранить", ar: "احفظ على أي حال", es: "Guardar de todos modos", fr: "Enregistrer quand même", az: "Yenə də saxla",
  },
  aixToFolder: {
    tr: "Klasöre yaz (.nova/commands)", en: "Write to folder (.nova/commands)", de: "In Ordner schreiben (.nova/commands)", ru: "Записать в папку (.nova/commands)", ar: "كتابة في المجلد (.nova/commands)", es: "Escribir en la carpeta (.nova/commands)", fr: "Écrire dans le dossier (.nova/commands)", az: "Qovluğa yaz (.nova/commands)",
  },
  aixToFolderDone: {
    tr: "Yazıldı: {path}", en: "Written: {path}", de: "Geschrieben: {path}", ru: "Записано: {path}", ar: "تمت الكتابة: {path}", es: "Escrito: {path}", fr: "Écrit : {path}", az: "Yazıldı: {path}",
  },
  aixSavedLocal: {
    tr: "Şablon kaydedildi: /{name}", en: "Template saved: /{name}", de: "Vorlage gespeichert: /{name}", ru: "Шаблон сохранён: /{name}", ar: "تم حفظ القالب: /{name}", es: "Plantilla guardada: /{name}", fr: "Modèle enregistré : /{name}", az: "Şablon saxlandı: /{name}",
  },
  aixOverwrite: {
    tr: "{name} komutu klasörde zaten var. Üzerine yazılsın mı?", en: "The {name} command already exists in the folder. Overwrite it?", de: "Der Befehl {name} existiert im Ordner bereits. Überschreiben?", ru: "Команда {name} уже есть в папке. Перезаписать?", ar: "الأمر {name} موجود بالفعل في المجلد. هل تريد استبداله؟", es: "El comando {name} ya existe en la carpeta. ¿Sobrescribirlo?", fr: "La commande {name} existe déjà dans le dossier. L'écraser ?", az: "{name} əmri qovluqda artıq var. Üzərinə yazılsın?",
  },
  aixCmdNoWs: {
    tr: "Önce bir çalışma klasörü aç.", en: "Open a workspace folder first.", de: "Öffne zuerst einen Arbeitsordner.", ru: "Сначала откройте рабочую папку.", ar: "افتح مجلد عمل أولًا.", es: "Abre primero una carpeta de trabajo.", fr: "Ouvre d'abord un dossier de travail.", az: "Əvvəlcə iş qovluğunu aç.",
  },
  aixCmdUntrusted: {
    tr: "Klasöre yazmak için bu klasöre güvenmelisin (Ayarlar > Güven).", en: "To write into the folder you must trust it first (Settings > Trust).", de: "Zum Schreiben in den Ordner musst du ihm zuerst vertrauen (Einstellungen > Vertrauen).", ru: "Чтобы записывать в папку, ей нужно сначала доверять (Настройки > Доверие).", ar: "للكتابة في المجلد يجب أن تثق به أولًا (الإعدادات > الثقة).", es: "Para escribir en la carpeta debes confiar en ella primero (Ajustes > Confianza).", fr: "Pour écrire dans le dossier, tu dois d'abord lui faire confiance (Paramètres > Confiance).", az: "Qovluğa yazmaq üçün əvvəlcə ona etibar etməlisən (Parametrlər > Etibar).",
  },
  aixCmdBadDir: {
    tr: "Klasördeki .nova/commands güvenli değil (sembolik bağ ya da dosya); yazılmadı.", en: "The .nova/commands path in the folder is not safe (a symbolic link or a file); nothing was written.", de: "Der Pfad .nova/commands im Ordner ist nicht sicher (symbolischer Link oder Datei); es wurde nichts geschrieben.", ru: "Путь .nova/commands в папке небезопасен (символическая ссылка или файл); ничего не записано.", ar: "المسار .nova/commands في المجلد غير آمن (رابط رمزي أو ملف)؛ لم تتم الكتابة.", es: "La ruta .nova/commands de la carpeta no es segura (enlace simbólico o archivo); no se escribió nada.", fr: "Le chemin .nova/commands du dossier n'est pas sûr (lien symbolique ou fichier) ; rien n'a été écrit.", az: "Qovluqdakı .nova/commands təhlükəsiz deyil (simvolik keçid və ya fayl); yazılmadı.",
  },
  aixCmdFail: {
    tr: "Dosya yazılamadı.", en: "The file could not be written.", de: "Die Datei konnte nicht geschrieben werden.", ru: "Не удалось записать файл.", ar: "تعذرت كتابة الملف.", es: "No se pudo escribir el archivo.", fr: "Le fichier n'a pas pu être écrit.", az: "Fayl yazıla bilmədi.",
  },
  aixCmdSecret: {
    tr: "Gizli değer içeren şablon klasöre yazılmaz (Git'e girebilir).", en: "A template containing a secret is not written to the folder (it could end up in Git).", de: "Eine Vorlage mit einem Geheimnis wird nicht in den Ordner geschrieben (sie könnte in Git landen).", ru: "Шаблон с секретом не записывается в папку (он мог бы попасть в Git).", ar: "لا يُكتب في المجلد قالب يحتوي على قيمة سرية (قد يدخل إلى Git).", es: "Una plantilla con un secreto no se escribe en la carpeta (podría acabar en Git).", fr: "Un modèle contenant un secret n'est pas écrit dans le dossier (il pourrait finir dans Git).", az: "Gizli dəyər olan şablon qovluğa yazılmır (Git-ə düşə bilər).",
  },
  thIoTitle: {
    tr: "Tema dışa/içe aktar", en: "Export / import theme", de: "Design exportieren / importieren", ru: "Экспорт и импорт темы", ar: "تصدير / استيراد السمة", es: "Exportar / importar tema", fr: "Exporter / importer le thème", az: "Temanı ixrac / idxal et",
  },
  thIoDesc: {
    tr: "Etkin renk temasını JSON dosyasına yaz ya da bir tema dosyası aç. İçe aktarılan tema uygulanmadan önce burada önizlenir; renk biçimi ve okunabilirlik (kontrast) denetlenir. Her şey bu cihazda kalır.", en: "Save the active color theme to a JSON file or open a theme file. An imported theme is previewed here before it is applied; the color format and readability (contrast) are checked. Everything stays on this device.", de: "Speichere das aktive Farbthema in einer JSON-Datei oder öffne eine Themendatei. Ein importiertes Thema wird hier vorab angezeigt, bevor es angewendet wird; Farbformat und Lesbarkeit (Kontrast) werden geprüft. Alles bleibt auf diesem Gerät.", ru: "Сохраните активную цветовую тему в JSON-файл или откройте файл темы. Импортированная тема сначала показывается здесь в предпросмотре; проверяются формат цветов и читаемость (контраст). Всё остаётся на этом устройстве.", ar: "احفظ سمة الألوان النشطة في ملف JSON أو افتح ملف سمة. تُعرض السمة المستوردة هنا للمعاينة قبل تطبيقها، ويُفحص تنسيق الألوان والوضوح (التباين). كل شيء يبقى على هذا الجهاز.", es: "Guarda el tema de color activo en un archivo JSON o abre un archivo de tema. El tema importado se previsualiza aquí antes de aplicarse; se comprueban el formato de color y la legibilidad (contraste). Todo se queda en este dispositivo.", fr: "Enregistre le thème de couleurs actif dans un fichier JSON ou ouvre un fichier de thème. Un thème importé est d'abord prévisualisé ici ; le format des couleurs et la lisibilité (contraste) sont vérifiés. Tout reste sur cet appareil.", az: "Aktiv rəng temasını JSON faylına yaz və ya tema faylı aç. İdxal olunan tema tətbiq edilməzdən əvvəl burada önizlənir; rəng formatı və oxunaqlılıq (kontrast) yoxlanır. Hər şey bu cihazda qalır.",
  },
  thExport: {
    tr: "Temayı dışa aktar", en: "Export theme", de: "Thema exportieren", ru: "Экспортировать тему", ar: "تصدير السمة", es: "Exportar tema", fr: "Exporter le thème", az: "Temanı ixrac et",
  },
  thImport: {
    tr: "Tema dosyası aç…", en: "Open theme file…", de: "Themendatei öffnen…", ru: "Открыть файл темы…", ar: "فتح ملف سمة…", es: "Abrir archivo de tema…", fr: "Ouvrir un fichier de thème…", az: "Tema faylı aç…",
  },
  thExported: {
    tr: "Tema dosyası indirildi.", en: "Theme file downloaded.", de: "Themendatei heruntergeladen.", ru: "Файл темы скачан.", ar: "تم تنزيل ملف السمة.", es: "Archivo de tema descargado.", fr: "Fichier de thème téléchargé.", az: "Tema faylı endirildi.",
  },
  thErrJson: {
    tr: "Dosya okunamadı: geçerli bir JSON değil.", en: "The file could not be read: it is not valid JSON.", de: "Die Datei konnte nicht gelesen werden: kein gültiges JSON.", ru: "Не удалось прочитать файл: это не корректный JSON.", ar: "تعذرت قراءة الملف: ليس JSON صالحًا.", es: "No se pudo leer el archivo: no es JSON válido.", fr: "Le fichier n'a pas pu être lu : JSON non valide.", az: "Fayl oxuna bilmədi: etibarlı JSON deyil.",
  },
  thErrKind: {
    tr: "Bu bir NovaCode tema dosyası değil.", en: "This is not a NovaCode theme file.", de: "Das ist keine NovaCode-Themendatei.", ru: "Это не файл темы NovaCode.", ar: "هذا ليس ملف سمة NovaCode.", es: "Este no es un archivo de tema de NovaCode.", fr: "Ce n'est pas un fichier de thème NovaCode.", az: "Bu NovaCode tema faylı deyil.",
  },
  thErrSize: {
    tr: "Tema dosyası çok büyük (en çok 16 KB).", en: "The theme file is too large (16 KB at most).", de: "Die Themendatei ist zu groß (höchstens 16 KB).", ru: "Файл темы слишком большой (не более 16 КБ).", ar: "ملف السمة كبير جدًا (16 كيلوبايت كحد أقصى).", es: "El archivo de tema es demasiado grande (16 KB como máximo).", fr: "Le fichier de thème est trop volumineux (16 Ko maximum).", az: "Tema faylı çox böyükdür (ən çox 16 KB).",
  },
  thErrName: {
    tr: "Temanın bir adı olmalı (en çok 32 karakter).", en: "The theme needs a name (32 characters at most).", de: "Das Thema braucht einen Namen (höchstens 32 Zeichen).", ru: "У темы должно быть имя (не более 32 символов).", ar: "يجب أن يكون للسمة اسم (32 حرفًا كحد أقصى).", es: "El tema necesita un nombre (32 caracteres como máximo).", fr: "Le thème doit avoir un nom (32 caractères maximum).", az: "Temanın adı olmalıdır (ən çox 32 simvol).",
  },
  thErrColor: {
    tr: "Renklerden biri geçersiz: renkler #rrggbb biçiminde olmalı, sözdizimi renkleri rrggbb.", en: "One of the colors is invalid: colors must be #rrggbb, syntax colors rrggbb.", de: "Eine der Farben ist ungültig: Farben müssen #rrggbb sein, Syntaxfarben rrggbb.", ru: "Один из цветов недопустим: цвета должны быть в формате #rrggbb, цвета синтаксиса — rrggbb.", ar: "أحد الألوان غير صالح: يجب أن تكون الألوان بصيغة #rrggbb وألوان الصياغة rrggbb.", es: "Uno de los colores no es válido: los colores deben ser #rrggbb y los de sintaxis rrggbb.", fr: "Une des couleurs est invalide : les couleurs doivent être #rrggbb, celles de la syntaxe rrggbb.", az: "Rənglərdən biri yanlışdır: rənglər #rrggbb, sintaksis rəngləri rrggbb olmalıdır.",
  },
  thErrMode: {
    tr: "Tema modu (koyu/açık) eksik ya da zemin ve metin rengiyle uyuşmuyor.", en: "The theme mode (dark/light) is missing or does not match the background and text colors.", de: "Der Themenmodus (dunkel/hell) fehlt oder passt nicht zu Hintergrund- und Textfarbe.", ru: "Режим темы (тёмная/светлая) отсутствует или не соответствует цветам фона и текста.", ar: "وضع السمة (داكن/فاتح) مفقود أو لا يتوافق مع لوني الخلفية والنص.", es: "Falta el modo del tema (oscuro/claro) o no coincide con los colores de fondo y texto.", fr: "Le mode du thème (sombre/clair) est absent ou ne correspond pas aux couleurs de fond et de texte.", az: "Tema rejimi (tünd/açıq) yoxdur və ya fon və mətn rəngləri ilə uyğun deyil.",
  },
  thErrContrast: {
    tr: "Metin ile zemin arasındaki kontrast çok düşük ({ratio}:1); en az 4.5:1 olmalı. Tema uygulanmadı.", en: "The contrast between text and background is too low ({ratio}:1); it must be at least 4.5:1. The theme was not applied.", de: "Der Kontrast zwischen Text und Hintergrund ist zu niedrig ({ratio}:1); er muss mindestens 4,5:1 betragen. Das Thema wurde nicht angewendet.", ru: "Контраст между текстом и фоном слишком низкий ({ratio}:1); нужно не менее 4,5:1. Тема не применена.", ar: "التباين بين النص والخلفية منخفض جدًا ({ratio}:1)؛ يجب ألا يقل عن 4.5:1. لم يتم تطبيق السمة.", es: "El contraste entre texto y fondo es demasiado bajo ({ratio}:1); debe ser de al menos 4,5:1. No se aplicó el tema.", fr: "Le contraste entre le texte et le fond est trop faible ({ratio}:1) ; il doit être d'au moins 4,5:1. Le thème n'a pas été appliqué.", az: "Mətn və fon arasındakı kontrast çox aşağıdır ({ratio}:1); ən azı 4,5:1 olmalıdır. Tema tətbiq edilmədi.",
  },
  thPreview: {
    tr: "Önizleme", en: "Preview", de: "Vorschau", ru: "Предпросмотр", ar: "معاينة", es: "Vista previa", fr: "Aperçu", az: "Önizləmə",
  },
  thPreviewLabel: {
    tr: "{name} temasının önizlemesi", en: "Preview of the {name} theme", de: "Vorschau des Themas {name}", ru: "Предпросмотр темы {name}", ar: "معاينة سمة {name}", es: "Vista previa del tema {name}", fr: "Aperçu du thème {name}", az: "{name} temasının önizləməsi",
  },
  thWarnWeak: {
    tr: "{n} renk zeminde zor okunabilir (kontrast 3:1'in altında). Yine de uygulayabilirsin.", en: "{n} colors are hard to read on the background (contrast below 3:1). You can still apply it.", de: "{n} Farben sind auf dem Hintergrund schwer lesbar (Kontrast unter 3:1). Du kannst es trotzdem anwenden.", ru: "{n} цветов плохо читаются на фоне (контраст ниже 3:1). Всё равно можно применить.", ar: "{n} من الألوان يصعب قراءتها على الخلفية (تباين أقل من 3:1). يمكنك تطبيقها مع ذلك.", es: "{n} colores se leen con dificultad sobre el fondo (contraste inferior a 3:1). Aun así puedes aplicarlo.", fr: "{n} couleurs sont difficiles à lire sur le fond (contraste inférieur à 3:1). Tu peux quand même l'appliquer.", az: "{n} rəngi fonda çətin oxunur (kontrast 3:1-dən aşağı). Yenə də tətbiq edə bilərsən.",
  },
  thApply: {
    tr: "Özel tema olarak uygula", en: "Apply as custom theme", de: "Als eigenes Thema anwenden", ru: "Применить как свою тему", ar: "تطبيق كسمة مخصصة", es: "Aplicar como tema personalizado", fr: "Appliquer comme thème personnalisé", az: "Fərdi tema kimi tətbiq et",
  },
  thApplied: {
    tr: "Özel tema uygulandı.", en: "Custom theme applied.", de: "Eigenes Thema angewendet.", ru: "Своя тема применена.", ar: "تم تطبيق السمة المخصصة.", es: "Tema personalizado aplicado.", fr: "Thème personnalisé appliqué.", az: "Fərdi tema tətbiq edildi.",
  },
  setDiffExport: {
    tr: "Yalnız değişenleri dışa aktar", en: "Export only changes", de: "Nur Änderungen exportieren", ru: "Экспортировать только изменения", ar: "تصدير التغييرات فقط", es: "Exportar solo los cambios", fr: "Exporter uniquement les modifications", az: "Yalnız dəyişənləri ixrac et",
  },
  setDiffTip: {
    tr: "Yalnız varsayılandan farklı ayarlar yazılır; kimlik, rıza, sunucu adresi ve anahtar ayarları hiç yazılmaz.", en: "Only settings that differ from the default are written; identity, consent, server address and key settings are never written.", de: "Es werden nur Einstellungen geschrieben, die vom Standard abweichen; Identitäts-, Einwilligungs-, Serveradress- und Schlüsseleinstellungen werden nie geschrieben.", ru: "Записываются только настройки, отличающиеся от значений по умолчанию; настройки личности, согласия, адреса сервера и ключей не записываются никогда.", ar: "تُكتب فقط الإعدادات المختلفة عن الافتراضي، ولا تُكتب أبدًا إعدادات الهوية والموافقة وعنوان الخادم والمفاتيح.", es: "Solo se escriben los ajustes que difieren del valor predeterminado; los de identidad, consentimiento, dirección del servidor y claves nunca se escriben.", fr: "Seuls les réglages différents de la valeur par défaut sont écrits ; les réglages d'identité, de consentement, d'adresse de serveur et de clés ne le sont jamais.", az: "Yalnız susmaya görə dəyərdən fərqli parametrlər yazılır; kimlik, razılıq, server ünvanı və açar parametrləri heç vaxt yazılmır.",
  },
  setDiffNone: {
    tr: "Varsayılandan farklı ayar yok; dışa aktarılacak bir şey yok.", en: "No setting differs from the default; there is nothing to export.", de: "Keine Einstellung weicht vom Standard ab; es gibt nichts zu exportieren.", ru: "Нет настроек, отличающихся от значений по умолчанию; экспортировать нечего.", ar: "لا توجد إعدادات مختلفة عن الافتراضي؛ لا شيء لتصديره.", es: "Ningún ajuste difiere del valor predeterminado; no hay nada que exportar.", fr: "Aucun réglage ne diffère de la valeur par défaut ; rien à exporter.", az: "Susmaya görə dəyərdən fərqli parametr yoxdur; ixrac ediləcək heç nə yoxdur.",
  },
  setDiffDone: {
    tr: "{n} ayar dışa aktarıldı.", en: "{n} settings exported.", de: "{n} Einstellungen exportiert.", ru: "Экспортировано настроек: {n}.", ar: "تم تصدير {n} إعدادًا.", es: "{n} ajustes exportados.", fr: "{n} réglages exportés.", az: "{n} parametr ixrac edildi.",
  },
  setDiffSkipped: {
    tr: "{s} ayar gizlilik nedeniyle dışarıda bırakıldı.", en: "{s} settings were left out for privacy.", de: "{s} Einstellungen wurden aus Datenschutzgründen ausgelassen.", ru: "Настроек пропущено из соображений конфиденциальности: {s}.", ar: "تم استبعاد {s} إعدادًا حفاظًا على الخصوصية.", es: "{s} ajustes se omitieron por privacidad.", fr: "{s} réglages ont été omis pour des raisons de confidentialité.", az: "{s} parametr məxfilik səbəbilə kənarda qaldı.",
  },
  mdCopyCode: {
    tr: "Kodu kopyala", en: "Copy code", de: "Code kopieren", ru: "Копировать код", ar: "نسخ الشيفرة", es: "Copiar código", fr: "Copier le code", az: "Kodu kopyala",
  },
  mdCopied: {
    tr: "Kopyalandı", en: "Copied", de: "Kopiert", ru: "Скопировано", ar: "تم النسخ", es: "Copiado", fr: "Copié", az: "Kopyalandı",
  },
  mdTaskDone: {
    tr: "Tamamlandı", en: "Done", de: "Erledigt", ru: "Выполнено", ar: "مكتمل", es: "Hecho", fr: "Terminé", az: "Tamamlandı",
  },
  mdTaskOpen: {
    tr: "Yapılmadı", en: "Not done", de: "Offen", ru: "Не выполнено", ar: "غير مكتمل", es: "Pendiente", fr: "À faire", az: "Görülməyib",
  },
  thEdit: {
    tr: "Temayı düzenle", en: "Edit theme", de: "Design bearbeiten", ru: "Изменить тему", ar: "تعديل السمة", es: "Editar tema", fr: "Modifier le thème", az: "Temanı redaktə et",
  },
  thEditHint: {
    tr: "Renkleri değiştirdikçe önizleme anında güncellenir. Metin kontrastı en az 4,5 olmalı; vurgu ve jetonlarda 3'ün altı uyarı verir.", en: "The preview updates as you change colors. Text contrast must be at least 4.5; accent and tokens below 3 show a warning.", de: "Die Vorschau aktualisiert sich bei jeder Farbänderung. Der Textkontrast muss mindestens 4,5 betragen; Akzent und Tokens unter 3 lösen eine Warnung aus.", ru: "Предпросмотр обновляется при каждом изменении цвета. Контраст текста — не менее 4,5; для акцента и токенов ниже 3 показывается предупреждение.", ar: "تتحدّث المعاينة فورًا عند تغيير الألوان. يجب ألا يقل تباين النص عن 4.5؛ وأقل من 3 للتمييز والرموز يعطي تحذيرًا.", es: "La vista previa se actualiza al cambiar los colores. El contraste del texto debe ser al menos 4,5; acento y tokens por debajo de 3 muestran una advertencia.", fr: "L’aperçu se met à jour à chaque changement de couleur. Le contraste du texte doit être d’au moins 4,5 ; en dessous de 3, l’accent et les jetons affichent un avertissement.", az: "Rəngləri dəyişdikcə önizləmə dərhal yenilənir. Mətn kontrastı ən azı 4,5 olmalıdır; vurğu və tokenlərdə 3-dən aşağı xəbərdarlıq verir.",
  },
  thEditName: {
    tr: "Tema adı", en: "Theme name", de: "Designname", ru: "Название темы", ar: "اسم السمة", es: "Nombre del tema", fr: "Nom du thème", az: "Tema adı",
  },
  thcEditor: {
    tr: "Editör zemini", en: "Editor background", de: "Editorhintergrund", ru: "Фон редактора", ar: "خلفية المحرر", es: "Fondo del editor", fr: "Fond de l’éditeur", az: "Redaktor fonu",
  },
  thcSide: {
    tr: "Kenar çubuğu zemini", en: "Sidebar background", de: "Seitenleistenhintergrund", ru: "Фон боковой панели", ar: "خلفية الشريط الجانبي", es: "Fondo de la barra lateral", fr: "Fond de la barre latérale", az: "Yan panel fonu",
  },
  thcFg: {
    tr: "Gövde metni", en: "Body text", de: "Fließtext", ru: "Основной текст", ar: "نص المتن", es: "Texto principal", fr: "Texte principal", az: "Əsas mətn",
  },
  thcAccent: {
    tr: "Vurgu", en: "Accent", de: "Akzent", ru: "Акцент", ar: "التمييز", es: "Acento", fr: "Accent", az: "Vurğu",
  },
  thcComment: {
    tr: "Yorum", en: "Comment", de: "Kommentar", ru: "Комментарий", ar: "تعليق", es: "Comentario", fr: "Commentaire", az: "Şərh",
  },
  thcKeyword: {
    tr: "Anahtar sözcük", en: "Keyword", de: "Schlüsselwort", ru: "Ключевое слово", ar: "كلمة مفتاحية", es: "Palabra clave", fr: "Mot-clé", az: "Açar söz",
  },
  thcString: {
    tr: "Metin (string)", en: "String", de: "Zeichenkette", ru: "Строка", ar: "سلسلة نصية", es: "Cadena", fr: "Chaîne", az: "Sətir",
  },
  thcNumber: {
    tr: "Sayı", en: "Number", de: "Zahl", ru: "Число", ar: "رقم", es: "Número", fr: "Nombre", az: "Ədəd",
  },
  thcType: {
    tr: "Tür", en: "Type", de: "Typ", ru: "Тип", ar: "النوع", es: "Tipo", fr: "Type", az: "Tip",
  },
  thcFn: {
    tr: "İşlev", en: "Function", de: "Funktion", ru: "Функция", ar: "دالة", es: "Función", fr: "Fonction", az: "Funksiya",
  },
  thcVariable: {
    tr: "Değişken", en: "Variable", de: "Variable", ru: "Переменная", ar: "متغير", es: "Variable", fr: "Variable", az: "Dəyişən",
  },
  thEditSave: {
    tr: "Özel tema olarak kaydet", en: "Save as custom theme", de: "Als eigenes Design speichern", ru: "Сохранить как свою тему", ar: "حفظ كسمة مخصصة", es: "Guardar como tema personalizado", fr: "Enregistrer comme thème personnalisé", az: "Fərdi tema kimi saxla",
  },
  thEditResetBtn: {
    tr: "Sıfırla", en: "Reset", de: "Zurücksetzen", ru: "Сбросить", ar: "إعادة ضبط", es: "Restablecer", fr: "Réinitialiser", az: "Sıfırla",
  },
  aipHistory: {
    tr: "Önceki sürümler", en: "Previous versions", de: "Frühere Versionen", ru: "Предыдущие версии", ar: "النسخ السابقة", es: "Versiones anteriores", fr: "Versions précédentes", az: "Əvvəlki versiyalar",
  },
  aipRestore: {
    tr: "Kutuya geri yükle (kaydetmek sana kalır)", en: "Restore into the box (saving is up to you)", de: "In das Feld zurückladen (Speichern liegt bei dir)", ru: "Вернуть в поле (сохранение за вами)", ar: "استعادة إلى الحقل (الحفظ بيدك)", es: "Restaurar en el cuadro (guardar depende de ti)", fr: "Restaurer dans la zone (l’enregistrement t’appartient)", az: "Xanaya geri yüklə (saxlamaq sənin ixtiyarındadır)",
  },
  aiBranchHere: {
    tr: "Buradan dal oluştur", en: "Branch from here", de: "Hier verzweigen", ru: "Создать ветку отсюда", ar: "إنشاء فرع من هنا", es: "Crear rama desde aquí", fr: "Créer une branche d’ici", az: "Buradan budaq yarat",
  },
  aiBranchName: {
    tr: "dal", en: "branch", de: "Zweig", ru: "ветка", ar: "فرع", es: "rama", fr: "branche", az: "budaq",
  },
  aiBranchMade: {
    tr: "Dal açıldı: {title}", en: "Branch opened: {title}", de: "Zweig geöffnet: {title}", ru: "Ветка открыта: {title}", ar: "تم فتح الفرع: {title}", es: "Rama abierta: {title}", fr: "Branche ouverte : {title}", az: "Budaq açıldı: {title}",
  },
  aiBranchBar: {
    tr: "Sohbet dalları", en: "Chat branches", de: "Chat-Zweige", ru: "Ветки чата", ar: "فروع المحادثة", es: "Ramas del chat", fr: "Branches du chat", az: "Söhbət budaqları",
  },
  aiBranchMain: {
    tr: "Ana sohbet", en: "Main chat", de: "Haupt-Chat", ru: "Основной чат", ar: "المحادثة الرئيسية", es: "Chat principal", fr: "Chat principal", az: "Əsas söhbət",
  },
  aiBranchN: {
    tr: "Dal", en: "Branch", de: "Zweig", ru: "Ветка", ar: "فرع", es: "Rama", fr: "Branche", az: "Budaq",
  },
  aiSumTitle: {
    tr: "Önceki konuşmanın özeti", en: "Summary of the earlier conversation", de: "Zusammenfassung des früheren Gesprächs", ru: "Сводка предыдущей беседы", ar: "ملخص المحادثة السابقة", es: "Resumen de la conversación anterior", fr: "Résumé de la conversation précédente", az: "Əvvəlki söhbətin xülasəsi",
  },
  aiSumEdited: {
    tr: "düzenlendi", en: "edited", de: "bearbeitet", ru: "изменено", ar: "تم التعديل", es: "editado", fr: "modifié", az: "redaktə edildi",
  },
  aiSumDelete: {
    tr: "Özeti sil", en: "Delete summary", de: "Zusammenfassung löschen", ru: "Удалить сводку", ar: "حذف الملخص", es: "Eliminar resumen", fr: "Supprimer le résumé", az: "Xülasəni sil",
  },
  aiSumHint: {
    tr: "Bu özet, bağlam bütçesi yüzünden modele gönderilmeyen eski iletilerin yerine gider. Yanlışsa düzelt; yerel modelle üretildi, cihazdan çıkmadı.", en: "This summary stands in for older messages that no longer fit the context budget. Fix it if it is wrong; it was made by your local model and never left your device.", de: "Diese Zusammenfassung ersetzt ältere Nachrichten, die nicht mehr ins Kontextbudget passen. Korrigiere sie bei Fehlern; sie stammt vom lokalen Modell und hat das Gerät nie verlassen.", ru: "Эта сводка заменяет старые сообщения, не помещающиеся в бюджет контекста. Исправьте, если неточна; создана локальной моделью и не покидала устройство.", ar: "يحلّ هذا الملخص محل الرسائل القديمة التي لم تعد تتسع في ميزانية السياق. صحّحه إن كان خاطئاً؛ أنشأه نموذجك المحلي ولم يغادر جهازك.", es: "Este resumen sustituye a mensajes antiguos que ya no caben en el presupuesto de contexto. Corrígelo si es erróneo; lo creó tu modelo local y no salió del dispositivo.", fr: "Ce résumé remplace d’anciens messages qui ne tiennent plus dans le budget de contexte. Corrigez-le s’il est faux ; il a été créé par votre modèle local sans quitter l’appareil.", az: "Bu xülasə kontekst büdcəsinə sığmayan köhnə mesajların yerinə keçir. Səhvdirsə düzəlt; yerli modellə yaradılıb, cihazdan çıxmayıb.",
  },
  aiSumLabel: {
    tr: "[Önceki konuşmanın özeti]", en: "[Summary of the earlier conversation]", de: "[Zusammenfassung des früheren Gesprächs]", ru: "[Сводка предыдущей беседы]", ar: "[ملخص المحادثة السابقة]", es: "[Resumen de la conversación anterior]", fr: "[Résumé de la conversation précédente]", az: "[Əvvəlki söhbətin xülasəsi]",
  },
  aiSumBusy: {
    tr: "Eski iletiler özetleniyor…", en: "Summarizing older messages…", de: "Ältere Nachrichten werden zusammengefasst…", ru: "Старые сообщения обобщаются…", ar: "جارٍ تلخيص الرسائل القديمة…", es: "Resumiendo mensajes antiguos…", fr: "Résumé des anciens messages…", az: "Köhnə mesajlar xülasə edilir…",
  },
  ctxSuggestTitle: {
    tr: "Önerilen dosyalar:", en: "Suggested files:", de: "Vorgeschlagene Dateien:", ru: "Предлагаемые файлы:", ar: "الملفات المقترحة:", es: "Archivos sugeridos:", fr: "Fichiers suggérés :", az: "Təklif olunan fayllar:",
  },
  ctxWhyImport: {
    tr: "açık dosyanın içe aktardığı", en: "imported by the open file", de: "von der offenen Datei importiert", ru: "импортируется открытым файлом", ar: "مستورد من الملف المفتوح", es: "importado por el archivo abierto", fr: "importé par le fichier ouvert", az: "açıq faylın idxal etdiyi",
  },
  ctxWhyName: {
    tr: "sorudaki ad eşleşti", en: "name matches your question", de: "Name passt zur Frage", ru: "имя совпадает с вопросом", ar: "الاسم يطابق سؤالك", es: "el nombre coincide con tu pregunta", fr: "le nom correspond à ta question", az: "ad sualınla uyğundur",
  },
  ctxWhyRecent: {
    tr: "son açılan", en: "recently opened", de: "zuletzt geöffnet", ru: "недавно открыт", ar: "فُتح مؤخراً", es: "abierto recientemente", fr: "ouvert récemment", az: "son açılan",
  },
} satisfies Record<string, Dict>;

export type AiChatTextKey = keyof typeof AICHAT_TEXT;

registerTexts(AICHAT_TEXT);
