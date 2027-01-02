// uiTextTheme.ts devamı: seçenek etiketleri ve kalan ayar metinleri (8 dil); dosya boyutu bütçesi için ayrıldı. uiTextTheme.ts içe aktarır; ayrı yükleme gerekmez.
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const THEME_OPTS_TEXT = {
  optAfterDelay: {
    tr: "Gecikmeden sonra", en: "After delay", de: "Nach Verzögerung", ru: "После задержки", ar: "بعد تأخير", es: "Tras un retraso", fr: "Après un délai", az: "Gecikmədən sonra",
  },
  optOnFocusChange: {
    tr: "Odak değişince", en: "On focus change", de: "Bei Fokuswechsel", ru: "При потере фокуса", ar: "عند تغيير التركيز", es: "Al cambiar el foco", fr: "Au changement de focus", az: "Fokus dəyişəndə",
  },
  optCustom: {
    tr: "Özel...", en: "Custom...", de: "Benutzerdefiniert...", ru: "Свой...", ar: "مخصص...", es: "Personalizado...", fr: "Personnalisé...", az: "Xüsusi...",
  },
  optNone: {
    tr: "Hiçbiri", en: "None", de: "Keine", ru: "Нет", ar: "بدون", es: "Ninguno", fr: "Aucun", az: "Heç biri",
  },
  optTop: {
    tr: "Üstte", en: "Top", de: "Oben", ru: "Сверху", ar: "في الأعلى", es: "Arriba", fr: "En haut", az: "Yuxarıda",
  },
  optBottom: {
    tr: "Altta", en: "Bottom", de: "Unten", ru: "Снизу", ar: "في الأسفل", es: "Abajo", fr: "En bas", az: "Aşağıda",
  },
  optInline: {
    tr: "Satır içi", en: "Inline", de: "Inline", ru: "В строке", ar: "ضمن السطر", es: "En línea", fr: "En ligne", az: "Sətir daxili",
  },
  optNormal: {
    tr: "Normal", en: "Normal", de: "Normal", ru: "Обычный", ar: "عادي", es: "Normal", fr: "Normal", az: "Normal",
  },
  optBold: {
    tr: "Kalın", en: "Bold", de: "Fett", ru: "Жирный", ar: "عريض", es: "Negrita", fr: "Gras", az: "Qalın",
  },
  optMono: {
    tr: "Sabit aralıklı", en: "Monospace", de: "Monospace", ru: "Моноширинный", ar: "أحادي المسافة", es: "Monoespaciado", fr: "Monospace", az: "Monoşirinli",
  },
  accIndigo: {
    tr: "İndigo", en: "Indigo", de: "Indigo", ru: "Индиго", ar: "نيلي", es: "Índigo", fr: "Indigo", az: "İndiqo",
  },
  accBlue: {
    tr: "Mavi", en: "Blue", de: "Blau", ru: "Синий", ar: "أزرق", es: "Azul", fr: "Bleu", az: "Mavi",
  },
  accTeal: {
    tr: "Turkuaz", en: "Teal", de: "Türkis", ru: "Бирюзовый", ar: "فيروزي", es: "Turquesa", fr: "Turquoise", az: "Firuzəyi",
  },
  accGreen: {
    tr: "Yeşil", en: "Green", de: "Grün", ru: "Зелёный", ar: "أخضر", es: "Verde", fr: "Vert", az: "Yaşıl",
  },
  accOrange: {
    tr: "Turuncu", en: "Orange", de: "Orange", ru: "Оранжевый", ar: "برتقالي", es: "Naranja", fr: "Orange", az: "Narıncı",
  },
  accPink: {
    tr: "Pembe", en: "Pink", de: "Pink", ru: "Розовый", ar: "وردي", es: "Rosa", fr: "Rose", az: "Çəhrayı",
  },
  set_themeMode: {
    tr: "Tema modu", en: "Color mode", de: "Farbmodus", ru: "Режим темы", ar: "وضع السمة", es: "Modo de color", fr: "Mode de couleur", az: "Tema rejimi",
  },
  set_accent: {
    tr: "Vurgu rengi", en: "Accent color", de: "Akzentfarbe", ru: "Акцентный цвет", ar: "لون التمييز", es: "Color de acento", fr: "Couleur d’accent", az: "Vurğu rəngi",
  },
  set_uiFont: {
    tr: "Arayüz yazı tipi", en: "Interface font", de: "Oberflächenschrift", ru: "Шрифт интерфейса", ar: "خط الواجهة", es: "Fuente de la interfaz", fr: "Police de l’interface", az: "İnterfeys şrifti",
  },
  set_uiZoom: {
    tr: "Arayüz yakınlaştırma", en: "Interface zoom", de: "Oberflächen-Zoom", ru: "Масштаб интерфейса", ar: "تكبير الواجهة", es: "Zoom de la interfaz", fr: "Zoom de l’interface", az: "İnterfeys miqyası",
  },
  set_animations: {
    tr: "Animasyonlar", en: "Animations", de: "Animationen", ru: "Анимации", ar: "الرسوم المتحركة", es: "Animaciones", fr: "Animations", az: "Animasiyalar",
  },
  set_language: {
    tr: "Dil", en: "Language", de: "Sprache", ru: "Язык", ar: "اللغة", es: "Idioma", fr: "Langue", az: "Dil",
  },
  set_editorTheme: {
    tr: "Editör teması", en: "Editor theme", de: "Editor-Design", ru: "Тема редактора", ar: "سمة المحرر", es: "Tema del editor", fr: "Thème de l’éditeur", az: "Redaktor temasi",
  },
  set_fontFamily: {
    tr: "Kod yazı tipi", en: "Code font", de: "Code-Schrift", ru: "Шрифт кода", ar: "خط الكود", es: "Fuente del código", fr: "Police du code", az: "Kod şrifti",
  },
  set_fontFamilyCustom: {
    tr: "Özel yazı tipi", en: "Custom font", de: "Eigene Schrift", ru: "Свой шрифт", ar: "خط مخصص", es: "Fuente personalizada", fr: "Police personnalisée", az: "Xüsusi şrift",
  },
  set_fontSize: {
    tr: "Yazı boyutu", en: "Font size", de: "Schriftgröße", ru: "Размер шрифта", ar: "حجم الخط", es: "Tamaño de fuente", fr: "Taille de police", az: "Şrift ölçüsü",
  },
  set_lineHeight: {
    tr: "Satır yüksekliği", en: "Line height", de: "Zeilenhöhe", ru: "Высота строки", ar: "ارتفاع السطر", es: "Altura de línea", fr: "Hauteur de ligne", az: "Sətir hündürlüyü",
  },
  set_fontWeight: {
    tr: "Yazı kalınlığı", en: "Font weight", de: "Schriftstärke", ru: "Насыщенность шрифта", ar: "سماكة الخط", es: "Grosor de fuente", fr: "Graisse de police", az: "Şrift qalınlığı",
  },
  set_letterSpacing: {
    tr: "Harf aralığı", en: "Letter spacing", de: "Zeichenabstand", ru: "Межбуквенный интервал", ar: "تباعد الأحرف", es: "Espaciado de letras", fr: "Espacement des lettres", az: "Hərf aralığı",
  },
  set_fontLigatures: {
    tr: "Yazı tipi ligatürleri", en: "Font ligatures", de: "Schriftligaturen", ru: "Лигатуры шрифта", ar: "ربطات الخط", es: "Ligaduras de fuente", fr: "Ligatures de police", az: "Şrift liqaturaları",
  },
  set_tabSize: {
    tr: "Sekme boşluğu", en: "Tab size", de: "Tab-Breite", ru: "Размер табуляции", ar: "حجم علامة التبويب", es: "Tamaño de tabulación", fr: "Taille de tabulation", az: "Tab ölçüsü",
  },
  set_insertSpaces: {
    tr: "Sekme yerine boşluk kullan", en: "Insert spaces instead of tabs", de: "Leerzeichen statt Tabs", ru: "Пробелы вместо табуляции", ar: "استخدام مسافات بدل التبويب", es: "Usar espacios en lugar de tabulaciones", fr: "Espaces au lieu de tabulations", az: "Tab əvəzinə boşluq",
  },
  set_wordWrap: {
    tr: "Satır kaydırma", en: "Word wrap", de: "Zeilenumbruch", ru: "Перенос строк", ar: "التفاف الأسطر", es: "Ajuste de línea", fr: "Retour à la ligne", az: "Sətir keçidi",
  },
  set_lineNumbers: {
    tr: "Satır numaraları", en: "Line numbers", de: "Zeilennummern", ru: "Номера строк", ar: "أرقام الأسطر", es: "Números de línea", fr: "Numéros de ligne", az: "Sətir nömrələri",
  },
  set_minimap: {
    tr: "Mini harita", en: "Minimap", de: "Minimap", ru: "Мини-карта", ar: "الخريطة المصغرة", es: "Minimapa", fr: "Minimap", az: "Mini xəritə",
  },
  set_renderWhitespace: {
    tr: "Boşlukları göster", en: "Render whitespace", de: "Leerzeichen anzeigen", ru: "Показывать пробелы", ar: "إظهار المسافات", es: "Mostrar espacios", fr: "Afficher les espaces", az: "Boşluqları göstər",
  },
  set_cursorStyle: {
    tr: "İmleç stili", en: "Cursor style", de: "Cursor-Stil", ru: "Стиль курсора", ar: "نمط المؤشر", es: "Estilo del cursor", fr: "Style du curseur", az: "Kursor üslubu",
  },
  set_cursorBlinking: {
    tr: "İmleç yanıp sönmesi", en: "Cursor blinking", de: "Cursor-Blinken", ru: "Мигание курсора", ar: "وميض المؤشر", es: "Parpadeo del cursor", fr: "Clignotement du curseur", az: "Kursor yanıb-sönməsi",
  },
  set_multiCursorModifier: {
    tr: "Çoklu imleç için tuş", en: "Multi-cursor modifier", de: "Taste für mehrere Cursor", ru: "Клавиша для нескольких курсоров", ar: "مفتاح المؤشرات المتعددة", es: "Tecla para varios cursores", fr: "Touche pour plusieurs curseurs", az: "Çoxlu kursor düyməsi",
  },
  set_linkedEditing: {
    tr: "Bağlı düzenleme (eşleşen etiketi birlikte yeniden adlandır)", en: "Linked editing (rename matching tags together)", de: "Verknüpftes Bearbeiten (passende Tags gemeinsam umbenennen)", ru: "Связанное редактирование (переименование парных тегов)", ar: "التحرير المرتبط (إعادة تسمية الوسوم المتطابقة معًا)", es: "Edición vinculada (renombrar etiquetas emparejadas)", fr: "Édition liée (renommer ensemble les balises appariées)", az: "Bağlı redaktə (uyğun teqləri birlikdə adlandır)",
  },
  set_smoothCaret: {
    tr: "Yumuşak imleç animasyonu", en: "Smooth caret animation", de: "Sanfte Cursor-Animation", ru: "Плавная анимация курсора", ar: "حركة مؤشر سلسة", es: "Animación suave del cursor", fr: "Animation fluide du curseur", az: "Yumşaq kursor animasiyası",
  },
  set_smoothScrolling: {
    tr: "Yumuşak kaydırma", en: "Smooth scrolling", de: "Sanftes Scrollen", ru: "Плавная прокрутка", ar: "تمرير سلس", es: "Desplazamiento suave", fr: "Défilement fluide", az: "Yumşaq sürüşdürmə",
  },
  set_bracketColorization: {
    tr: "Parantez çiftlerini renklendir", en: "Colorize bracket pairs", de: "Klammerpaare einfärben", ru: "Раскрашивать парные скобки", ar: "تلوين أزواج الأقواس", es: "Colorear pares de corchetes", fr: "Colorer les paires de parenthèses", az: "Mötərizə cütlərini rəngləndir",
  },
  set_indentGuides: {
    tr: "Girinti kılavuzları", en: "Indent guides", de: "Einzugslinien", ru: "Направляющие отступов", ar: "أدلة المسافات البادئة", es: "Guías de sangría", fr: "Repères d’indentation", az: "Girinti bələdçiləri",
  },
  set_renderLineHighlight: {
    tr: "Etkin satırı vurgula", en: "Highlight active line", de: "Aktive Zeile hervorheben", ru: "Подсветка текущей строки", ar: "تمييز السطر النشط", es: "Resaltar línea activa", fr: "Surligner la ligne active", az: "Aktiv sətri vurğula",
  },
  set_folding: {
    tr: "Kod katlama", en: "Code folding", de: "Code-Faltung", ru: "Сворачивание кода", ar: "طي الكود", es: "Plegado de código", fr: "Repli du code", az: "Kod qatlanması",
  },
  set_stickyScroll: {
    tr: "Yapışkan kaydırma (üstte bağlam)", en: "Sticky scroll (context on top)", de: "Sticky Scroll (Kontext oben)", ru: "Закреплённый контекст сверху", ar: "تمرير ملتصق (السياق في الأعلى)", es: "Desplazamiento fijo (contexto arriba)", fr: "Défilement collant (contexte en haut)", az: "Yapışqan sürüşdürmə (yuxarıda kontekst)",
  },
  set_scrollBeyondLastLine: {
    tr: "Son satırın ötesine kaydır", en: "Scroll beyond last line", de: "Über letzte Zeile hinaus scrollen", ru: "Прокрутка за последнюю строку", ar: "التمرير بعد السطر الأخير", es: "Desplazar más allá de la última línea", fr: "Défiler au-delà de la dernière ligne", az: "Son sətirdən kənara sürüşdür",
  },
  set_formatOnPaste: {
    tr: "Yapıştırırken biçimlendir", en: "Format on paste", de: "Beim Einfügen formatieren", ru: "Форматировать при вставке", ar: "تنسيق عند اللصق", es: "Formatear al pegar", fr: "Formater au collage", az: "Yapışdırarkən formatla",
  },
  set_formatOnType: {
    tr: "Yazarken biçimlendir", en: "Format on type", de: "Beim Tippen formatieren", ru: "Форматировать при вводе", ar: "تنسيق عند الكتابة", es: "Formatear al escribir", fr: "Formater à la saisie", az: "Yazarkən formatla",
  },
  set_autoClosingBrackets: {
    tr: "Parantezleri otomatik kapat", en: "Auto-close brackets", de: "Klammern automatisch schließen", ru: "Автозакрытие скобок", ar: "إغلاق الأقواس تلقائيًا", es: "Cerrar corchetes automáticamente", fr: "Fermer les parenthèses automatiquement", az: "Mötərizələri avtomatik bağla",
  },
  set_quickSuggestions: {
    tr: "Yazarken öneri göster", en: "Quick suggestions while typing", de: "Schnellvorschläge beim Tippen", ru: "Подсказки при вводе", ar: "اقتراحات سريعة أثناء الكتابة", es: "Sugerencias rápidas al escribir", fr: "Suggestions rapides à la saisie", az: "Yazarkən təkliflər",
  },
  set_suggestOnTriggerCharacters: {
    tr: "Tetikleyici karakterlerde öner", en: "Suggest on trigger characters", de: "Bei Auslösezeichen vorschlagen", ru: "Подсказки по символам-триггерам", ar: "اقتراح عند أحرف التفعيل", es: "Sugerir con caracteres desencadenantes", fr: "Suggérer sur caractères déclencheurs", az: "Tətik simvollarında təklif et",
  },
  set_parameterHints: {
    tr: "Parametre ipuçları", en: "Parameter hints", de: "Parameterhinweise", ru: "Подсказки параметров", ar: "تلميحات المعاملات", es: "Sugerencias de parámetros", fr: "Aide sur les paramètres", az: "Parametr göstərişləri",
  },
  set_hover: {
    tr: "Üzerine gelince bilgi", en: "Hover information", de: "Hover-Informationen", ru: "Информация при наведении", ar: "معلومات عند التمرير", es: "Información al pasar el cursor", fr: "Infobulles au survol", az: "Üzərinə gələndə məlumat",
  },
  set_rulers: {
    tr: "Cetvel sütunları", en: "Ruler columns", de: "Lineal-Spalten", ru: "Колонки линейки", ar: "أعمدة المسطرة", es: "Columnas de regla", fr: "Colonnes de règle", az: "Xətkeş sütunları",
  },
  set_autoSave: {
    tr: "Otomatik kaydet", en: "Auto save", de: "Automatisch speichern", ru: "Автосохранение", ar: "الحفظ التلقائي", es: "Guardado automático", fr: "Enregistrement automatique", az: "Avtomatik yadda saxla",
  },
  set_autoSaveDelay: {
    tr: "Otomatik kayıt gecikmesi", en: "Auto save delay", de: "Verzögerung beim automatischen Speichern", ru: "Задержка автосохранения", ar: "تأخير الحفظ التلقائي", es: "Retraso del guardado automático", fr: "Délai d’enregistrement automatique", az: "Avtomatik saxlama gecikməsi",
  },
  set_formatOnSave: {
    tr: "Kayıtta kodu biçimlendir", en: "Format code on save", de: "Code beim Speichern formatieren", ru: "Форматировать код при сохранении", ar: "تنسيق الكود عند الحفظ", es: "Formatear el código al guardar", fr: "Formater le code à l’enregistrement", az: "Saxlayarkən kodu formatla",
  },
  setDesc_formatOnSave: {
    tr: "Ctrl+S ile kaydederken etkin dosya, dilinin biçimlendiricisiyle düzenlenir (JS/TS, JSON, CSS, HTML…). Biçimlendirici yoksa dosya olduğu gibi kaydedilir. Otomatik kayıtta çalışmaz.", en: "When saving with Ctrl+S, the active file is formatted with its language formatter (JS/TS, JSON, CSS, HTML…). If there is no formatter, the file is saved as is. Does not run on auto save.", de: "Beim Speichern mit Strg+S wird die aktive Datei mit dem Formatierer ihrer Sprache formatiert (JS/TS, JSON, CSS, HTML…). Ohne Formatierer wird unverändert gespeichert. Läuft nicht beim automatischen Speichern.", ru: "При сохранении по Ctrl+S активный файл форматируется форматтером его языка (JS/TS, JSON, CSS, HTML…). Если форматтера нет, файл сохраняется как есть. При автосохранении не работает.", ar: "عند الحفظ بـ Ctrl+S يُنسَّق الملف النشط بمنسّق لغته (JS/TS وJSON وCSS وHTML…). إن لم يوجد منسّق يُحفظ الملف كما هو. لا يعمل مع الحفظ التلقائي.", es: "Al guardar con Ctrl+S, el archivo activo se formatea con el formateador de su lenguaje (JS/TS, JSON, CSS, HTML…). Si no hay formateador, se guarda tal cual. No se ejecuta en el guardado automático.", fr: "À l’enregistrement avec Ctrl+S, le fichier actif est formaté avec le formateur de son langage (JS/TS, JSON, CSS, HTML…). Sans formateur, il est enregistré tel quel. Ne s’exécute pas à l’enregistrement automatique.", az: "Ctrl+S ilə saxlayarkən aktiv fayl dilinin formatlayıcısı ilə formatlanır (JS/TS, JSON, CSS, HTML…). Formatlayıcı yoxdursa fayl olduğu kimi saxlanılır. Avtomatik saxlamada işləmir.",
  },
  set_formatter: {
    tr: "Biçimlendirici", en: "Formatter", de: "Formatierer", ru: "Форматтер", ar: "المنسّق", es: "Formateador", fr: "Formateur", az: "Formatlayıcı",
  },
  setDesc_formatter: {
    tr: "Prettier yerleşiktir. Biome (JS/TS/JSON/CSS) ve Black (Python) bilgisayarına kurulu olmalı (PATH) ve klasör güvenilen olmalı; projedeki ikili dosyalar çalıştırılmaz. Araç yoksa ya da dosya türü desteklenmiyorsa dosya biçimlendirilmez (Prettier'a sessizce dönülmez).", en: "Prettier is built in. Biome (JS/TS/JSON/CSS) and Black (Python) must be installed on your PATH and the folder must be trusted; binaries inside the project are never run. If the tool is missing or the file type is unsupported the file is not formatted (no silent fallback to Prettier).", de: "Prettier ist eingebaut. Biome (JS/TS/JSON/CSS) und Black (Python) müssen im PATH installiert und der Ordner vertrauenswürdig sein; Programme im Projekt werden nie ausgeführt. Fehlt das Tool oder wird der Dateityp nicht unterstützt, wird nicht formatiert (kein stiller Wechsel zu Prettier).", ru: "Prettier встроен. Biome (JS/TS/JSON/CSS) и Black (Python) должны быть установлены в PATH, а папка — доверенной; программы из проекта никогда не запускаются. Если инструмента нет или тип файла не поддерживается, файл не форматируется (без тихого возврата к Prettier).", ar: "Prettier مدمج. يجب تثبيت Biome (JS/TS/JSON/CSS) وBlack (Python) في PATH وأن يكون المجلد موثوقًا؛ لا تُشغَّل الملفات التنفيذية داخل المشروع أبدًا. إن لم تتوفر الأداة أو لم يكن نوع الملف مدعومًا فلن يُنسَّق الملف (دون عودة صامتة إلى Prettier).", es: "Prettier viene integrado. Biome (JS/TS/JSON/CSS) y Black (Python) deben estar instalados en el PATH y la carpeta debe ser de confianza; los binarios del proyecto nunca se ejecutan. Si falta la herramienta o el tipo de archivo no es compatible, el archivo no se formatea (sin volver a Prettier en silencio).", fr: "Prettier est intégré. Biome (JS/TS/JSON/CSS) et Black (Python) doivent être installés dans le PATH et le dossier doit être approuvé ; les binaires du projet ne sont jamais exécutés. Si l'outil manque ou que le type de fichier n'est pas pris en charge, le fichier n'est pas formaté (pas de retour silencieux à Prettier).", az: "Prettier daxilidir. Biome (JS/TS/JSON/CSS) və Black (Python) PATH-da quraşdırılmalı və qovluq etibarlı olmalıdır; layihədəki icra olunanlar heç vaxt işə salınmır. Alət yoxdursa və ya fayl növü dəstəklənmirsə fayl formatlanmır (səssizcə Prettier-ə keçid yoxdur).",
  },
  set_formatProjectConfig: {
    tr: "Proje Prettier ayarını kullan", en: "Use project Prettier config", de: "Prettier-Konfiguration des Projekts verwenden", ru: "Использовать конфигурацию Prettier проекта", ar: "استخدام إعدادات Prettier الخاصة بالمشروع", es: "Usar la configuración de Prettier del proyecto", fr: "Utiliser la configuration Prettier du projet", az: "Layihənin Prettier ayarını istifadə et",
  },
  setDesc_formatProjectConfig: {
    tr: ".prettierrc, .prettierrc.json ya da package.json içindeki \"prettier\" alanı varsa aşağıdaki ayarların yerine o kullanılır. Yalnız güvenli biçim seçenekleri okunur; kod çalıştırılmaz.", en: "If .prettierrc, .prettierrc.json or a \"prettier\" field in package.json exists, it is used instead of the settings below. Only safe format options are read; no code is run.", de: "Wenn .prettierrc, .prettierrc.json oder ein „prettier“-Feld in package.json existiert, wird es statt der folgenden Einstellungen verwendet. Es werden nur sichere Formatoptionen gelesen; es wird kein Code ausgeführt.", ru: "Если есть .prettierrc, .prettierrc.json или поле «prettier» в package.json, оно используется вместо настроек ниже. Читаются только безопасные параметры форматирования; код не выполняется.", ar: "إذا وُجد .prettierrc أو .prettierrc.json أو حقل «prettier» في package.json فسيُستخدم بدل الإعدادات أدناه. تُقرأ خيارات التنسيق الآمنة فقط ولا يُنفَّذ أي كود.", es: "Si existe .prettierrc, .prettierrc.json o un campo «prettier» en package.json, se usa en lugar de los ajustes de abajo. Solo se leen opciones de formato seguras; no se ejecuta código.", fr: "Si .prettierrc, .prettierrc.json ou un champ « prettier » dans package.json existe, il remplace les réglages ci-dessous. Seules les options de format sûres sont lues ; aucun code n’est exécuté.", az: ".prettierrc, .prettierrc.json və ya package.json-da \"prettier\" sahəsi varsa, aşağıdakı ayarların əvəzinə o istifadə olunur. Yalnız təhlükəsiz format seçimləri oxunur; kod icra edilmir.",
  },
  set_formatPrintWidth: {
    tr: "Biçimlendirme satır genişliği", en: "Format line width", de: "Zeilenbreite beim Formatieren", ru: "Ширина строки при форматировании", ar: "عرض السطر عند التنسيق", es: "Ancho de línea al formatear", fr: "Largeur de ligne au formatage", az: "Formatlama sətir eni",
  },
  setDesc_formatPrintWidth: {
    tr: "Prettier satırları bu genişlikte böler. Proje ayar dosyası varsa o öncelik alır.", en: "Prettier wraps lines at this width. A project config file takes priority.", de: "Prettier bricht Zeilen bei dieser Breite um. Eine Projekt-Konfigurationsdatei hat Vorrang.", ru: "Prettier переносит строки при этой ширине. Файл конфигурации проекта имеет приоритет.", ar: "يقسّم Prettier الأسطر عند هذا العرض. وملف إعدادات المشروع له الأولوية.", es: "Prettier divide las líneas con este ancho. Un archivo de configuración del proyecto tiene prioridad.", fr: "Prettier coupe les lignes à cette largeur. Un fichier de configuration du projet est prioritaire.", az: "Prettier sətirləri bu enlikdə bölür. Layihə konfiqurasiya faylı varsa, o üstünlük təşkil edir.",
  },
  set_formatSemi: {
    tr: "Biçimlendirmede noktalı virgül", en: "Semicolons when formatting", de: "Semikolons beim Formatieren", ru: "Точки с запятой при форматировании", ar: "الفاصلة المنقوطة عند التنسيق", es: "Punto y coma al formatear", fr: "Points-virgules au formatage", az: "Formatlayarkən nöqtəli vergül",
  },
  set_formatSingleQuote: {
    tr: "Biçimlendirmede tek tırnak", en: "Single quotes when formatting", de: "Einfache Anführungszeichen beim Formatieren", ru: "Одинарные кавычки при форматировании", ar: "علامات اقتباس مفردة عند التنسيق", es: "Comillas simples al formatear", fr: "Guillemets simples au formatage", az: "Formatlayarkən tək dırnaq",
  },
  set_formatTrailingComma: {
    tr: "Biçimlendirmede sondaki virgül", en: "Trailing commas when formatting", de: "Nachgestellte Kommas beim Formatieren", ru: "Завершающие запятые при форматировании", ar: "الفاصلة الأخيرة عند التنسيق", es: "Comas finales al formatear", fr: "Virgules finales au formatage", az: "Formatlayarkən sondakı vergül",
  },
  set_gitIgnoreFormatOnly: {
    tr: "Yalnız biçim farkını değişiklik sayma", en: "Ignore format-only changes", de: "Reine Formatänderungen ignorieren", ru: "Игнорировать изменения только форматирования", ar: "تجاهل تغييرات التنسيق فقط", es: "Ignorar cambios solo de formato", fr: "Ignorer les changements de format seul", az: "Yalnız format dəyişikliyini nəzərə alma",
  },
  setDesc_gitIgnoreFormatOnly: {
    tr: "Kodu biçimlendirdiğinde içerikte bir şey eklenmediyse ya da silinmediyse (tırnak, boşluk, satır bölme) dosya Git değişiklikleri listesinde ve sayaçta görünmez. Yalnız JS/TS, JSON, CSS, HTML, Markdown ve YAML için, yerelde karşılaştırılır.", en: "If formatting your code did not add or remove anything (quotes, spaces, line breaks), the file does not appear in the Git changes list or counter. Only for JS/TS, JSON, CSS, HTML, Markdown and YAML; compared locally.", de: "Wenn das Formatieren nichts hinzugefügt oder entfernt hat (Anführungszeichen, Leerzeichen, Zeilenumbrüche), erscheint die Datei nicht in der Git-Änderungsliste und im Zähler. Nur für JS/TS, JSON, CSS, HTML, Markdown und YAML; Vergleich lokal.", ru: "Если форматирование ничего не добавило и не удалило (кавычки, пробелы, переносы строк), файл не отображается в списке изменений Git и в счётчике. Только для JS/TS, JSON, CSS, HTML, Markdown и YAML; сравнение локально.", ar: "إذا لم يضف التنسيق أو يحذف شيئاً (علامات الاقتباس، المسافات، فواصل الأسطر) فلن يظهر الملف في قائمة تغييرات Git ولا في العداد. لملفات JS/TS وJSON وCSS وHTML وMarkdown وYAML فقط؛ تتم المقارنة محلياً.", es: "Si al formatear no se añadió ni se quitó nada (comillas, espacios, saltos de línea), el archivo no aparece en la lista de cambios de Git ni en el contador. Solo para JS/TS, JSON, CSS, HTML, Markdown y YAML; se compara localmente.", fr: "Si le formatage n’a rien ajouté ni supprimé (guillemets, espaces, sauts de ligne), le fichier n’apparaît ni dans la liste des changements Git ni dans le compteur. Uniquement pour JS/TS, JSON, CSS, HTML, Markdown et YAML ; comparaison locale.", az: "Formatlama heç nə əlavə etmədisə və ya silmədisə (dırnaq, boşluq, sətir bölünməsi), fayl Git dəyişiklikləri siyahısında və sayğacda görünmür. Yalnız JS/TS, JSON, CSS, HTML, Markdown və YAML üçün; müqayisə yerli aparılır.",
  },
  grpTheme: {
    tr: "Tema ve renk", en: "Theme and color", de: "Design und Farbe", ru: "Тема и цвет", ar: "السمة واللون", es: "Tema y color", fr: "Thème et couleur", az: "Mövzu və rəng",
  },
  grpUiFont: {
    tr: "Yazı tipi ve yakınlaştırma", en: "Font and zoom", de: "Schrift und Zoom", ru: "Шрифт и масштаб", ar: "الخط والتكبير", es: "Fuente y zoom", fr: "Police et zoom", az: "Şrift və miqyas",
  },
  grpLayout: {
    tr: "Düzen", en: "Layout", de: "Layout", ru: "Макет", ar: "التخطيط", es: "Diseño", fr: "Disposition", az: "Düzən",
  },
  grpLangMotion: {
    tr: "Dil ve hareket", en: "Language and motion", de: "Sprache und Bewegung", ru: "Язык и анимация", ar: "اللغة والحركة", es: "Idioma y movimiento", fr: "Langue et animation", az: "Dil və hərəkət",
  },
  grpEdTheme: {
    tr: "Editör teması", en: "Editor theme", de: "Editor-Design", ru: "Тема редактора", ar: "سمة المحرر", es: "Tema del editor", fr: "Thème de l’éditeur", az: "Redaktor mövzusu",
  },
  grpEdFont: {
    tr: "Yazı tipi", en: "Font", de: "Schrift", ru: "Шрифт", ar: "الخط", es: "Fuente", fr: "Police", az: "Şrift",
  },
  grpEdIndent: {
    tr: "Girinti ve satır sarma", en: "Indentation and wrapping", de: "Einrückung und Umbruch", ru: "Отступы и перенос строк", ar: "المسافة البادئة والالتفاف", es: "Sangría y ajuste de línea", fr: "Indentation et retour à la ligne", az: "Girinti və sətir sarğısı",
  },
  grpLook: {
    tr: "Görünüm", en: "Appearance", de: "Darstellung", ru: "Вид", ar: "المظهر", es: "Apariencia", fr: "Affichage", az: "Görünüş",
  },
  grpEdCursor: {
    tr: "İmleç ve kaydırma", en: "Cursor and scrolling", de: "Cursor und Scrollen", ru: "Курсор и прокрутка", ar: "المؤشر والتمرير", es: "Cursor y desplazamiento", fr: "Curseur et défilement", az: "Kursor və sürüşdürmə",
  },
  grpEdAssist: {
    tr: "Yazma yardımı", en: "Writing assistance", de: "Schreibhilfe", ru: "Помощь при вводе", ar: "مساعدة الكتابة", es: "Ayuda de escritura", fr: "Aide à la saisie", az: "Yazı köməyi",
  },
  grpEdFormat: {
    tr: "Yapıştırırken ve yazarken biçim", en: "Format on paste and type", de: "Formatieren beim Einfügen und Tippen", ru: "Формат при вставке и вводе", ar: "التنسيق عند اللصق والكتابة", es: "Formato al pegar y escribir", fr: "Format au collage et à la saisie", az: "Yapışdırarkən və yazarkən format",
  },
  grpFilesSave: {
    tr: "Kaydetme", en: "Saving", de: "Speichern", ru: "Сохранение", ar: "الحفظ", es: "Guardado", fr: "Enregistrement", az: "Saxlama",
  },
  grpFilesFormat: {
    tr: "Kod biçimlendirme (Prettier)", en: "Code formatting (Prettier)", de: "Code-Formatierung (Prettier)", ru: "Форматирование кода (Prettier)", ar: "تنسيق الكود (Prettier)", es: "Formato de código (Prettier)", fr: "Formatage du code (Prettier)", az: "Kod formatlama (Prettier)",
  },
  grpFilesHistory: {
    tr: "Yerel geçmiş", en: "Local history", de: "Lokaler Verlauf", ru: "Локальная история", ar: "السجل المحلي", es: "Historial local", fr: "Historique local", az: "Yerli tarixçə",
  },
  grpFilesStartup: {
    tr: "Açılış", en: "Startup", de: "Start", ru: "Запуск", ar: "بدء التشغيل", es: "Inicio", fr: "Démarrage", az: "Açılış",
  },
  grpFilesTree: {
    tr: "Dosya ağacı", en: "File tree", de: "Dateibaum", ru: "Дерево файлов", ar: "شجرة الملفات", es: "Árbol de archivos", fr: "Arborescence", az: "Fayl ağacı",
  },
  grpRunBehavior: {
    tr: "Çalıştırma davranışı", en: "Run behavior", de: "Ausführungsverhalten", ru: "Поведение запуска", ar: "سلوك التشغيل", es: "Comportamiento de ejecución", fr: "Comportement d’exécution", az: "İcra davranışı",
  },
  grpRunCommands: {
    tr: "Dil komutları", en: "Language commands", de: "Sprachbefehle", ru: "Команды языков", ar: "أوامر اللغات", es: "Comandos por lenguaje", fr: "Commandes par langage", az: "Dil əmrləri",
  },
  grpTermShell: {
    tr: "Kabuk ve oturum", en: "Shell and session", de: "Shell und Sitzung", ru: "Оболочка и сеанс", ar: "الصدفة والجلسة", es: "Shell y sesión", fr: "Shell et session", az: "Qabıq və sessiya",
  },
  grpGitSync: {
    tr: "Eşzamanlama", en: "Sync", de: "Synchronisierung", ru: "Синхронизация", ar: "المزامنة", es: "Sincronización", fr: "Synchronisation", az: "Sinxronlaşdırma",
  },
  grpGitChanges: {
    tr: "Değişiklik algılama", en: "Change detection", de: "Änderungserkennung", ru: "Обнаружение изменений", ar: "اكتشاف التغييرات", es: "Detección de cambios", fr: "Détection des changements", az: "Dəyişiklik aşkarlanması",
  },
  grpAboutUpdate: {
    tr: "Güncellemeler", en: "Updates", de: "Updates", ru: "Обновления", ar: "التحديثات", es: "Actualizaciones", fr: "Mises à jour", az: "Yenilənmələr",
  },
  grpAboutPrivacy: {
    tr: "Gizlilik", en: "Privacy", de: "Datenschutz", ru: "Конфиденциальность", ar: "الخصوصية", es: "Privacidad", fr: "Confidentialité", az: "Məxfilik",
  },
  set_trimTrailingWhitespace: {
    tr: "Kayıtta satır sonu boşluklarını sil", en: "Trim trailing whitespace on save", de: "Nachgestellte Leerzeichen beim Speichern entfernen", ru: "Удалять пробелы в конце строк при сохранении", ar: "حذف المسافات الزائدة عند الحفظ", es: "Recortar espacios finales al guardar", fr: "Supprimer les espaces de fin à l’enregistrement", az: "Saxlayarkən sətir sonu boşluqlarını sil",
  },
  set_insertFinalNewline: {
    tr: "Kayıtta sona boş satır ekle", en: "Insert final newline on save", de: "Beim Speichern abschließenden Zeilenumbruch einfügen", ru: "Добавлять пустую строку в конце при сохранении", ar: "إضافة سطر فارغ أخير عند الحفظ", es: "Insertar salto de línea final al guardar", fr: "Insérer un saut de ligne final à l’enregistrement", az: "Saxlayarkən sona boş sətir əlavə et",
  },
  set_welcomeOnStartup: {
    tr: "Açılışta karşılama sayfasını göster", en: "Show welcome page on startup", de: "Willkommensseite beim Start anzeigen", ru: "Показывать приветствие при запуске", ar: "إظهار صفحة الترحيب عند البدء", es: "Mostrar la página de bienvenida al iniciar", fr: "Afficher la page d’accueil au démarrage", az: "Açılışda xoş gəlmisiniz səhifəsini göstər",
  },
  set_terminalFontSize: {
    tr: "Terminal yazı boyutu", en: "Terminal font size", de: "Terminal-Schriftgröße", ru: "Размер шрифта терминала", ar: "حجم خط الطرفية", es: "Tamaño de fuente del terminal", fr: "Taille de police du terminal", az: "Terminal şrift ölçüsü",
  },
  set_defaultShell: {
    tr: "Varsayılan kabuk", en: "Default shell", de: "Standard-Shell", ru: "Оболочка по умолчанию", ar: "الـ shell الافتراضي", es: "Shell predeterminado", fr: "Shell par défaut", az: "Susmaya görə shell",
  },
  set_terminalColorInput: {
    tr: "Komutları renklendir", en: "Colorize commands", de: "Befehle einfärben", ru: "Подсвечивать команды", ar: "تلوين الأوامر", es: "Colorear comandos", fr: "Colorer les commandes", az: "Komandaları rəngləndir",
  },
  set_terminalShowBranch: {
    tr: "İstemde Git dalını göster", en: "Show Git branch in prompt", de: "Git-Branch im Prompt anzeigen", ru: "Показывать ветку Git в приглашении", ar: "إظهار فرع Git في المؤشر", es: "Mostrar rama de Git en el prompt", fr: "Afficher la branche Git dans l’invite", az: "Sətirdə Git budağını göstər",
  },
  set_gitAutoFetch: {
    tr: "Uzak değişiklikleri otomatik getir (fetch)", en: "Automatically fetch remote changes", de: "Remote-Änderungen automatisch abrufen (fetch)", ru: "Автоматически получать изменения (fetch)", ar: "جلب التغييرات البعيدة تلقائيًا (fetch)", es: "Obtener cambios remotos automáticamente (fetch)", fr: "Récupérer automatiquement les changements distants (fetch)", az: "Uzaq dəyişiklikləri avtomatik gətir (fetch)",
  },
  set_gitStatusInterval: {
    tr: "Git durumu yenileme aralığı", en: "Git status refresh interval", de: "Git-Status-Aktualisierungsintervall", ru: "Интервал обновления статуса Git", ar: "فاصل تحديث حالة Git", es: "Intervalo de actualización del estado de Git", fr: "Intervalle d’actualisation de l’état Git", az: "Git statusu yenilənmə intervalı",
  },
  set_gitFetchInterval: {
    tr: "Otomatik fetch aralığı", en: "Auto fetch interval", de: "Intervall für automatisches Fetch", ru: "Интервал автоматического fetch", ar: "فاصل الجلب التلقائي", es: "Intervalo de fetch automático", fr: "Intervalle de fetch automatique", az: "Avtomatik fetch intervalı",
  },
  set_collabEnabled: {
    tr: "Ortak düzenlemeyi aç", en: "Enable collaboration", de: "Zusammenarbeit aktivieren", ru: "Включить совместную работу", ar: "تفعيل التحرير المشترك", es: "Activar colaboración", fr: "Activer la collaboration", az: "Birgə redaktəni aktiv et",
  },
  set_collabShowName: {
    tr: "Adımı ortak düzenlemede göster", en: "Show my name in collaboration", de: "Meinen Namen bei der Zusammenarbeit anzeigen", ru: "Показывать моё имя при совместной работе", ar: "إظهار اسمي في التحرير المشترك", es: "Mostrar mi nombre en la colaboración", fr: "Afficher mon nom dans la collaboration", az: "Birgə redaktədə adımı göstər",
  },
  setDesc_collabShowName: {
    tr: "Açıkken diğer katılımcılar imlecinde GitHub kullanıcı adını görür. Kapalıyken \"Misafir\" görünür. Avatar ve e-posta paylaşılmaz; ad yalnız oturum boyunca bellekte kalır.", en: "When on, other participants see your GitHub username on your cursor. When off, they see \"Guest\". Avatar and email are never shared; the name stays in memory only for the session.", de: "Wenn aktiviert, sehen andere Teilnehmer deinen GitHub-Benutzernamen am Cursor. Sonst erscheint \"Gast\". Avatar und E-Mail werden nie geteilt; der Name bleibt nur für die Sitzung im Speicher.", ru: "Если включено, другие участники видят твоё имя GitHub у курсора. Иначе — «Гость». Аватар и e-mail не передаются; имя хранится в памяти только на время сеанса.", ar: "عند التفعيل يرى المشاركون الآخرون اسم GitHub الخاص بك عند المؤشر، وعند الإيقاف يرون \"ضيف\". لا تتم مشاركة الصورة الرمزية أو البريد الإلكتروني، ويبقى الاسم في الذاكرة طوال الجلسة فقط.", es: "Si está activado, los demás participantes ven tu nombre de usuario de GitHub en tu cursor. Si no, ven \"Invitado\". El avatar y el correo nunca se comparten; el nombre solo queda en memoria durante la sesión.", fr: "Activé, les autres participants voient ton nom d'utilisateur GitHub sur ton curseur. Désactivé, ils voient « Invité ». L'avatar et l'e-mail ne sont jamais partagés ; le nom reste en mémoire uniquement pendant la session.", az: "Aktiv olduqda digər iştirakçılar kursorunda GitHub istifadəçi adını görür. Deaktiv olduqda \"Qonaq\" görünür. Avatar və e-poçt paylaşılmır; ad yalnız sessiya boyu yaddaşda qalır.",
  },
  set_collabUrl: {
    tr: "Sunucu adresi", en: "Server address", de: "Server-Adresse", ru: "Адрес сервера", ar: "عنوان الخادم", es: "Dirección del servidor", fr: "Adresse du serveur", az: "Server ünvanı",
  },
  set_collabToken: {
    tr: "Sunucu token'ı", en: "Server token", de: "Server-Token", ru: "Токен сервера", ar: "رمز الخادم", es: "Token del servidor", fr: "Jeton du serveur", az: "Server tokeni",
  },
  setDesc_themeMode: {
    tr: "Koyu, açık ya da sistem temasını izle. Anında uygulanır.", en: "Dark, light, or follow the system theme. Applies instantly.", de: "Dunkel, hell oder Systemdesign folgen. Wird sofort angewendet.", ru: "Тёмная, светлая или системная тема. Применяется сразу.", ar: "داكن أو فاتح أو اتباع سمة النظام. يُطبَّق فورًا.", es: "Oscuro, claro o seguir el tema del sistema. Se aplica al instante.", fr: "Sombre, clair ou thème du système. S’applique instantanément.", az: "Tünd, açıq və ya sistem temasını izlə. Dərhal tətbiq olunur.",
  },
  setDesc_uiZoom: {
    tr: "Tüm arayüzü eşit ölçekler (%80–150).", en: "Scales the whole interface evenly (80–150%).", de: "Skaliert die gesamte Oberfläche gleichmäßig (80–150 %).", ru: "Равномерно масштабирует весь интерфейс (80–150 %).", ar: "يكبّر الواجهة كلها بشكل متساوٍ (80–150٪).", es: "Escala toda la interfaz por igual (80–150 %).", fr: "Met à l’échelle toute l’interface (80–150 %).", az: "Bütün interfeysi bərabər miqyaslayır (80–150%).",
  },
  setDesc_language: {
    tr: "Otomatik: sistem dilini izler. Değişiklik anında uygulanır.", en: "Automatic follows your system language. Applies instantly.", de: "Automatisch folgt der Systemsprache. Wird sofort angewendet.", ru: "Автоматически — язык системы. Применяется сразу.", ar: "تلقائي يتبع لغة النظام. يُطبَّق فورًا.", es: "Automático sigue el idioma del sistema. Se aplica al instante.", fr: "Automatique suit la langue du système. S’applique instantanément.", az: "Avtomatik sistem dilini izləyir. Dərhal tətbiq olunur.",
  },
  setDesc_editorTheme: {
    tr: "Otomatik: tema moduna göre Nova Dark veya Nova Light.", en: "Automatic: Nova Dark or Nova Light following the color mode.", de: "Automatisch: Nova Dark oder Nova Light je nach Farbmodus.", ru: "Автоматически: Nova Dark или Nova Light по режиму темы.", ar: "تلقائي: Nova Dark أو Nova Light حسب وضع السمة.", es: "Automático: Nova Dark o Nova Light según el modo de color.", fr: "Automatique : Nova Dark ou Nova Light selon le mode.", az: "Avtomatik: tema rejiminə görə Nova Dark və ya Nova Light.",
  },
  setDesc_fontFamilyCustom: {
    tr: "Yüklü bir yazı tipi adı yaz; virgülle yedek ekleyebilirsin.", en: "Enter an installed font name; add fallbacks separated by commas.", de: "Name einer installierten Schrift eingeben; Ersatzschriften mit Komma trennen.", ru: "Введите имя установленного шрифта; запасные — через запятую.", ar: "اكتب اسم خط مثبّت؛ يمكنك إضافة بدائل مفصولة بفواصل.", es: "Escribe el nombre de una fuente instalada; añade alternativas separadas por comas.", fr: "Saisissez le nom d’une police installée ; ajoutez des alternatives séparées par des virgules.", az: "Quraşdırılmış şrift adı yazın; ehtiyatları vergüllə ayırın.",
  },
  setDesc_lineHeight: {
    tr: "0 = yazı boyutundan otomatik. 8'den küçük değerler yazı boyutuyla çarpılır.", en: "0 = automatic from font size. Values below 8 multiply the font size.", de: "0 = automatisch aus der Schriftgröße. Werte unter 8 werden mit der Schriftgröße multipliziert.", ru: "0 = автоматически от размера шрифта. Значения меньше 8 умножаются на размер шрифта.", ar: "0 = تلقائي من حجم الخط. القيم الأقل من 8 تُضرب بحجم الخط.", es: "0 = automático según el tamaño de fuente. Valores menores de 8 multiplican el tamaño.", fr: "0 = automatique selon la taille de police. Les valeurs < 8 multiplient la taille.", az: "0 = şrift ölçüsündən avtomatik. 8-dən kiçik dəyərlər şrift ölçüsünə vurulur.",
  },
  setDesc_rulers: {
    tr: "Dikey cetvel çizgisi sütunları, virgülle (örn: 80, 120).", en: "Vertical ruler columns, comma-separated (e.g. 80, 120).", de: "Spalten für vertikale Lineale, kommagetrennt (z. B. 80, 120).", ru: "Колонки вертикальных линеек через запятую (напр. 80, 120).", ar: "أعمدة خطوط المسطرة العمودية مفصولة بفواصل (مثل 80, 120).", es: "Columnas de reglas verticales separadas por comas (p. ej. 80, 120).", fr: "Colonnes des règles verticales, séparées par des virgules (ex. 80, 120).", az: "Şaquli xətkeş sütunları, vergüllə (məs. 80, 120).",
  },
  setDesc_autoSave: {
    tr: "Gecikmeden sonra: yazmayı bırakınca; odak değişince: başka pencereye geçince.", en: "After delay: when you stop typing; on focus change: when you leave the window.", de: "Nach Verzögerung: wenn Sie aufhören zu tippen; bei Fokuswechsel: beim Verlassen des Fensters.", ru: "После задержки — когда перестали печатать; при потере фокуса — при уходе из окна.", ar: "بعد تأخير: عند التوقف عن الكتابة؛ عند تغيير التركيز: عند مغادرة النافذة.", es: "Tras un retraso: al dejar de escribir; al cambiar el foco: al salir de la ventana.", fr: "Après un délai : quand vous arrêtez de taper ; au changement de focus : en quittant la fenêtre.", az: "Gecikmədən sonra: yazmağı dayandırdıqda; fokus dəyişəndə: pəncərədən çıxdıqda.",
  },
  setDesc_autoSaveDelay: {
    tr: "Yazmayı bıraktıktan kaç ms sonra kaydedilsin.", en: "Milliseconds after you stop typing before saving.", de: "Millisekunden nach dem letzten Tastendruck bis zum Speichern.", ru: "Через сколько мс после остановки ввода сохранять.", ar: "عدد الميلي ثانية بعد التوقف عن الكتابة قبل الحفظ.", es: "Milisegundos tras dejar de escribir antes de guardar.", fr: "Millisecondes après l’arrêt de la saisie avant l’enregistrement.", az: "Yazmağı dayandırdıqdan neçə ms sonra saxlanılsın.",
  },
  setDesc_trimTrailingWhitespace: {
    tr: "Yalnız kaydederken uygulanır; dosya içeriğini değiştirir.", en: "Applied only when saving; it changes the file content.", de: "Wird nur beim Speichern angewendet; ändert den Dateiinhalt.", ru: "Применяется только при сохранении; изменяет содержимое файла.", ar: "يُطبَّق عند الحفظ فقط؛ ويغيّر محتوى الملف.", es: "Se aplica solo al guardar; modifica el contenido del archivo.", fr: "Appliqué uniquement à l’enregistrement ; modifie le contenu du fichier.", az: "Yalnız saxlayarkən tətbiq olunur; fayl məzmununu dəyişir.",
  },
  setDesc_terminalColorInput: {
    tr: "Komut, bayrak, metin ve değişkenleri farklı renklerle gösterir.", en: "Shows commands, flags, strings and variables in different colors.", de: "Zeigt Befehle, Flags, Zeichenketten und Variablen farbig.", ru: "Показывает команды, флаги, строки и переменные разными цветами.", ar: "يعرض الأوامر والخيارات والنصوص والمتغيرات بألوان مختلفة.", es: "Muestra comandos, flags, cadenas y variables en distintos colores.", fr: "Affiche commandes, options, chaînes et variables en couleurs.", az: "Komanda, bayraq, mətn və dəyişənləri müxtəlif rənglərdə göstərir.",
  },
  setDesc_gitStatusInterval: {
    tr: "Terminalde yapılan değişiklikler dışında .git izleyicisi zaten anlıktır.", en: "The .git watcher is already instant; this is a fallback poll.", de: "Der .git-Watcher ist bereits sofort; dies ist eine Ersatzabfrage.", ru: "Наблюдатель .git и так мгновенный; это резервный опрос.", ar: "مراقب .git فوري أصلًا؛ هذا استعلام احتياطي.", es: "El observador de .git ya es instantáneo; esto es un sondeo de respaldo.", fr: "L’observateur .git est déjà instantané ; ceci est un sondage de secours.", az: ".git izləyicisi onsuz da ani işləyir; bu ehtiyat sorğusudur.",
  },
  setDesc_gitFetchInterval: {
    tr: "Uzak depodaki yeni commit'lerin (↑↓) ne sıklıkla kontrol edileceği.", en: "How often to check the remote for new commits (↑↓).", de: "Wie oft das Remote auf neue Commits (↑↓) geprüft wird.", ru: "Как часто проверять удалённый репозиторий на новые коммиты (↑↓).", ar: "عدد مرات التحقق من المستودع البعيد بحثًا عن commits جديدة (↑↓).", es: "Con qué frecuencia comprobar el remoto en busca de commits nuevos (↑↓).", fr: "Fréquence de vérification du dépôt distant (↑↓).", az: "Uzaq depoda yeni commitlərin (↑↓) nə qədər tez yoxlanılacağı.",
  },
  setDesc_collabUrl: {
    tr: "Yalnız kendi sunucun. Dosya içeriği yalnız bu adrese gönderilir.", en: "Your own server only. File contents are sent only to this address.", de: "Nur Ihr eigener Server. Dateiinhalte gehen nur an diese Adresse.", ru: "Только ваш сервер. Содержимое файлов отправляется только на этот адрес.", ar: "خادمك الخاص فقط. يُرسل محتوى الملفات إلى هذا العنوان فقط.", es: "Solo tu propio servidor. El contenido de los archivos se envía solo a esta dirección.", fr: "Uniquement votre serveur. Le contenu des fichiers n’est envoyé qu’à cette adresse.", az: "Yalnız öz serveriniz. Fayl məzmunu yalnız bu ünvana göndərilir.",
  },
  setDesc_collabToken: {
    tr: "Cihazda şifreli saklanır (kayıt: ana süreç, düz metin yok).", en: "Stored encrypted on this device (main process, never plain text).", de: "Verschlüsselt auf diesem Gerät gespeichert (Hauptprozess, nie im Klartext).", ru: "Хранится на устройстве в зашифрованном виде (основной процесс, не в открытом виде).", ar: "يُخزَّن مشفرًا على هذا الجهاز (العملية الرئيسية، لا نص عادي).", es: "Se guarda cifrado en este dispositivo (proceso principal, nunca en texto plano).", fr: "Stocké chiffré sur cet appareil (processus principal, jamais en clair).", az: "Bu cihazda şifrələnmiş saxlanılır (əsas proses, açıq mətn yoxdur).",
  },
  scSave: {
    tr: "Kaydet", en: "Save", de: "Speichern", ru: "Сохранить", ar: "حفظ", es: "Guardar", fr: "Enregistrer", az: "Yadda saxla",
  },
  scNextTab: {
    tr: "Sonraki / önceki sekme", en: "Next / previous tab", de: "Nächster / vorheriger Tab", ru: "Следующая / предыдущая вкладка", ar: "علامة التبويب التالية / السابقة", es: "Pestaña siguiente / anterior", fr: "Onglet suivant / précédent", az: "Növbəti / əvvəlki vərəq",
  },
  aboutLatest: {
    tr: "son: {v}", en: "latest: {v}", de: "neueste: {v}", ru: "последняя: {v}", ar: "الأحدث: {v}", es: "última: {v}", fr: "dernière : {v}", az: "son: {v}",
  },
  set_sidebarPosition: {
    tr: "Kenar çubuğu konumu", en: "Sidebar position", de: "Position der Seitenleiste", ru: "Положение боковой панели", ar: "موضع الشريط الجانبي", es: "Posición de la barra lateral", fr: "Position de la barre latérale", az: "Yan panelin yeri",
  },
  set_activityBarVisible: {
    tr: "Etkinlik çubuğunu göster", en: "Show activity bar", de: "Aktivitätsleiste anzeigen", ru: "Показывать панель действий", ar: "إظهار شريط الأنشطة", es: "Mostrar barra de actividad", fr: "Afficher la barre d’activité", az: "Fəaliyyət panelini göstər",
  },
  set_powerSaver: {
    tr: "Güç tasarrufu (animasyonları kapat)", en: "Power saving (turn off animations)", de: "Energiesparen (Animationen aus)", ru: "Энергосбережение (отключить анимации)", ar: "توفير الطاقة (إيقاف الرسوم المتحركة)", es: "Ahorro de energía (sin animaciones)", fr: "Économie d'énergie (sans animations)", az: "Enerji qənaəti (animasiyalar söndürülür)",
  },
  setDesc_powerSaver: {
    tr: "Otomatik: yalnız pildeyken animasyon ve geçişleri kapatır. Açık: her zaman kapatır. Kapalı: hiç dokunmaz. Yalnızca pilde mi olduğun bilgisi okunur, bu bilgi cihazdan çıkmaz.", en: "Automatic: turns animations and transitions off only on battery. On: always off. Off: never touched. Only whether you are on battery is read, and it never leaves the device.", de: "Automatisch: schaltet Animationen und Übergänge nur im Akkubetrieb aus. An: immer aus. Aus: unverändert. Gelesen wird nur, ob du im Akkubetrieb bist; das verlässt nie das Gerät.", ru: "Авто: отключает анимации и переходы только при работе от батареи. Вкл.: всегда отключены. Выкл.: не трогать. Читается только факт работы от батареи, он не покидает устройство.", ar: "تلقائي: يوقف الرسوم المتحركة والانتقالات عند العمل على البطارية فقط. تشغيل: دائمًا. إيقاف: بلا تغيير. يُقرأ فقط ما إذا كنت على البطارية ولا تغادر هذه المعلومة الجهاز.", es: "Automático: desactiva animaciones y transiciones solo con batería. Sí: siempre. No: sin cambios. Solo se lee si estás con batería y ese dato nunca sale del dispositivo.", fr: "Automatique : coupe animations et transitions uniquement sur batterie. Oui : toujours. Non : aucun changement. Seul l'état « sur batterie » est lu et il ne quitte jamais l'appareil.", az: "Avtomatik: animasiya və keçidləri yalnız batareyada söndürür. Açıq: həmişə. Qapalı: toxunulmur. Yalnız batareyada olub-olmadığın oxunur və cihazdan çıxmır.",
  },
  set_statusBarVisible: {
    tr: "Durum çubuğunu göster", en: "Show status bar", de: "Statusleiste anzeigen", ru: "Показывать строку состояния", ar: "إظهار شريط الحالة", es: "Mostrar barra de estado", fr: "Afficher la barre d’état", az: "Status panelini göstər",
  },
  set_stShowLastCommit: {
    tr: "Durum çubuğunda son commit", en: "Last commit in status bar", de: "Letzter Commit in der Statusleiste", ru: "Последний коммит в строке состояния", ar: "آخر commit في شريط الحالة", es: "Último commit en la barra de estado", fr: "Dernier commit dans la barre d'état", az: "Status panelində son commit",
  },
  set_stShowIndent: {
    tr: "Durum çubuğunda girinti", en: "Indentation in status bar", de: "Einrückung in der Statusleiste", ru: "Отступы в строке состояния", ar: "المسافة البادئة في شريط الحالة", es: "Sangría en la barra de estado", fr: "Indentation dans la barre d'état", az: "Status panelində girinti",
  },
  set_stShowEncoding: {
    tr: "Durum çubuğunda kodlama", en: "Encoding in status bar", de: "Kodierung in der Statusleiste", ru: "Кодировка в строке состояния", ar: "الترميز في شريط الحالة", es: "Codificación en la barra de estado", fr: "Encodage dans la barre d'état", az: "Status panelində kodlaşdırma",
  },
  set_stShowBlame: {
    tr: "Durum çubuğunda satır yazarı", en: "Line author (blame) in status bar", de: "Zeilenautor (Blame) in der Statusleiste", ru: "Автор строки (blame) в строке состояния", ar: "مؤلف السطر (blame) في شريط الحالة", es: "Autor de línea (blame) en la barra de estado", fr: "Auteur de la ligne (blame) dans la barre d'état", az: "Status panelində sətir müəllifi (blame)",
  },
  set_stShowEol: {
    tr: "Durum çubuğunda satır sonu (LF/CRLF)", en: "Line ending (LF/CRLF) in status bar", de: "Zeilenende (LF/CRLF) in der Statusleiste", ru: "Конец строки (LF/CRLF) в строке состояния", ar: "نهاية السطر (LF/CRLF) في شريط الحالة", es: "Fin de línea (LF/CRLF) en la barra de estado", fr: "Fin de ligne (LF/CRLF) dans la barre d'état", az: "Status panelində sətir sonu (LF/CRLF)",
  },
  set_aiButtonVisible: {
    tr: "Yapay zekâ düğmesini başlıkta göster", en: "Show AI button in the title bar", de: "KI-Schaltfläche in der Titelleiste anzeigen", ru: "Показывать кнопку ИИ в заголовке", ar: "إظهار زر الذكاء الاصطناعي في شريط العنوان", es: "Mostrar el botón de IA en la barra de título", fr: "Afficher le bouton IA dans la barre de titre", az: "Başlıqda süni intellekt düyməsini göstər",
  },
  layoutCustomize: {
    tr: "Düzeni özelleştir", en: "Customize layout", de: "Layout anpassen", ru: "Настроить макет", ar: "تخصيص التخطيط", es: "Personalizar diseño", fr: "Personnaliser la disposition", az: "Düzəni fərdiləşdir",
  },
  layoutSidebarPos: {
    tr: "Kenar çubuğu konumu", en: "Sidebar position", de: "Position der Seitenleiste", ru: "Положение боковой панели", ar: "موضع الشريط الجانبي", es: "Posición de la barra lateral", fr: "Position de la barre latérale", az: "Yan panelin yeri",
  },
  layoutActivityBar: {
    tr: "Etkinlik çubuğu", en: "Activity bar", de: "Aktivitätsleiste", ru: "Панель действий", ar: "شريط الأنشطة", es: "Barra de actividad", fr: "Barre d’activité", az: "Fəaliyyət paneli",
  },
  layoutStatusBar: {
    tr: "Durum çubuğu", en: "Status bar", de: "Statusleiste", ru: "Строка состояния", ar: "شريط الحالة", es: "Barra de estado", fr: "Barre d’état", az: "Status paneli",
  },
  layoutAiButton: {
    tr: "Yapay zekâ düğmesi (başlık)", en: "AI button (title bar)", de: "KI-Schaltfläche (Titelleiste)", ru: "Кнопка ИИ (заголовок)", ar: "زر الذكاء الاصطناعي (شريط العنوان)", es: "Botón de IA (barra de título)", fr: "Bouton IA (barre de titre)", az: "Süni intellekt düyməsi (başlıq)",
  },
  layoutAiButtonHint: {
    tr: "Gizliyken panel Ctrl+Shift+L ve Görünüm menüsünden açılır", en: "When hidden, open the panel with Ctrl+Shift+L or the View menu", de: "Ausgeblendet: Panel über Strg+Umschalt+L oder das Ansicht-Menü öffnen", ru: "Когда скрыта, панель открывается через Ctrl+Shift+L и меню «Вид»", ar: "عند الإخفاء، افتح اللوحة عبر Ctrl+Shift+L أو قائمة عرض", es: "Si está oculto, abre el panel con Ctrl+Shift+L o el menú Ver", fr: "Une fois masqué, ouvrez le panneau avec Ctrl+Maj+L ou le menu Affichage", az: "Gizlidirsə paneli Ctrl+Shift+L və ya Görünüş menyusu ilə aç",
  },
  layoutReset: {
    tr: "Varsayılan düzene dön", en: "Reset to default layout", de: "Auf Standardlayout zurücksetzen", ru: "Вернуть макет по умолчанию", ar: "استعادة التخطيط الافتراضي", es: "Restablecer diseño predeterminado", fr: "Rétablir la disposition par défaut", az: "Susmaya görə düzənə qayıt",
  },
  set_menuBarVisible: {
    tr: "Menü çubuğunu göster", en: "Show menu bar", de: "Menüleiste anzeigen", ru: "Показывать строку меню", ar: "إظهار شريط القوائم", es: "Mostrar barra de menús", fr: "Afficher la barre de menus", az: "Menyu panelini göstər",
  },
  set_centeredLayout: {
    tr: "Ortalanmış düzen (editör)", en: "Centered layout (editor)", de: "Zentriertes Layout (Editor)", ru: "Центрированный макет (редактор)", ar: "تخطيط متمركز (المحرر)", es: "Diseño centrado (editor)", fr: "Disposition centrée (éditeur)", az: "Mərkəzləşdirilmiş düzən (redaktor)",
  },
  set_quickInputPosition: {
    tr: "Hızlı giriş (komut paleti) konumu", en: "Quick input (command palette) position", de: "Position der Schnelleingabe (Befehlspalette)", ru: "Положение быстрого ввода (палитра команд)", ar: "موضع الإدخال السريع (لوحة الأوامر)", es: "Posición de la entrada rápida (paleta de comandos)", fr: "Position de la saisie rapide (palette de commandes)", az: "Sürətli daxiletmə (komanda paleti) yeri",
  },
  set_layoutDensity: {
    tr: "Düzen yoğunluğu", en: "Layout density", de: "Layoutdichte", ru: "Плотность макета", ar: "كثافة التخطيط", es: "Densidad del diseño", fr: "Densité de la disposition", az: "Düzən sıxlığı",
  },
  optCenter: {
    tr: "Ortada", en: "Center", de: "Mitte", ru: "По центру", ar: "في الوسط", es: "Centro", fr: "Centre", az: "Mərkəzdə",
  },
  optDefault: {
    tr: "Varsayılan", en: "Default", de: "Standard", ru: "По умолчанию", ar: "افتراضي", es: "Predeterminada", fr: "Par défaut", az: "Susmaya görə",
  },
  layoutSidebar: {
    tr: "Birincil kenar çubuğu", en: "Primary side bar", de: "Primäre Seitenleiste", ru: "Основная боковая панель", ar: "الشريط الجانبي الأساسي", es: "Barra lateral principal", fr: "Barre latérale principale", az: "Əsas yan panel",
  },
  layoutMenuBar: {
    tr: "Menü çubuğu", en: "Menu bar", de: "Menüleiste", ru: "Строка меню", ar: "شريط القوائم", es: "Barra de menús", fr: "Barre de menus", az: "Menyu paneli",
  },
  layoutSecondary: {
    tr: "İkincil kenar çubuğu (yapay zekâ)", en: "Secondary side bar (AI)", de: "Sekundäre Seitenleiste (KI)", ru: "Дополнительная панель (ИИ)", ar: "الشريط الجانبي الثانوي (الذكاء الاصطناعي)", es: "Barra lateral secundaria (IA)", fr: "Barre latérale secondaire (IA)", az: "İkinci yan panel (süni intellekt)",
  },
  layoutPanel: {
    tr: "Panel (terminal)", en: "Panel (terminal)", de: "Panel (Terminal)", ru: "Панель (терминал)", ar: "اللوحة (الطرفية)", es: "Panel (terminal)", fr: "Panneau (terminal)", az: "Panel (terminal)",
  },
  layoutVisibility: {
    tr: "Görünürlük", en: "Visibility", de: "Sichtbarkeit", ru: "Видимость", ar: "الظهور", es: "Visibilidad", fr: "Visibilité", az: "Görünürlük",
  },
  layoutSidebarPosCap: {
    tr: "Birincil kenar çubuğu konumu", en: "Primary side bar position", de: "Position der primären Seitenleiste", ru: "Положение основной боковой панели", ar: "موضع الشريط الجانبي الأساسي", es: "Posición de la barra lateral principal", fr: "Position de la barre latérale principale", az: "Əsas yan panelin yeri",
  },
  layoutQuickInput: {
    tr: "Hızlı giriş konumu", en: "Quick input position", de: "Position der Schnelleingabe", ru: "Положение быстрого ввода", ar: "موضع الإدخال السريع", es: "Posición de la entrada rápida", fr: "Position de la saisie rapide", az: "Sürətli daxiletmə yeri",
  },
  layoutDensity: {
    tr: "Düzen yoğunluğu", en: "Layout density", de: "Layoutdichte", ru: "Плотность макета", ar: "كثافة التخطيط", es: "Densidad del diseño", fr: "Densité de la disposition", az: "Düzən sıxlığı",
  },
  layoutModes: {
    tr: "Modlar", en: "Modes", de: "Modi", ru: "Режимы", ar: "الأوضاع", es: "Modos", fr: "Modes", az: "Rejimlər",
  },
  layoutFullScreen: {
    tr: "Tam ekran", en: "Full screen", de: "Vollbild", ru: "Полноэкранный режим", ar: "ملء الشاشة", es: "Pantalla completa", fr: "Plein écran", az: "Tam ekran",
  },
  layoutZen: {
    tr: "Zen modu", en: "Zen mode", de: "Zen-Modus", ru: "Режим дзен", ar: "وضع التركيز", es: "Modo Zen", fr: "Mode Zen", az: "Zen rejimi",
  },
  layoutZenHint: {
    tr: "Çıkmak için Esc tuşuna iki kez bas", en: "Press Esc twice to exit", de: "Zum Beenden zweimal Esc drücken", ru: "Для выхода дважды нажмите Esc", ar: "اضغط Esc مرتين للخروج", es: "Pulsa Esc dos veces para salir", fr: "Appuyez deux fois sur Échap pour quitter", az: "Çıxmaq üçün Esc-i iki dəfə bas",
  },
  layoutCentered: {
    tr: "Ortalanmış düzen", en: "Centered layout", de: "Zentriertes Layout", ru: "Центрированный макет", ar: "تخطيط متمركز", es: "Diseño centrado", fr: "Disposition centrée", az: "Mərkəzləşdirilmiş düzən",
  },
  layoutClose: {
    tr: "Kapat", en: "Close", de: "Schließen", ru: "Закрыть", ar: "إغلاق", es: "Cerrar", fr: "Fermer", az: "Bağla",
  },
  set_showBreadcrumbs: {
    tr: "Dosya yolu göstergesi (breadcrumb)", en: "File path breadcrumbs", de: "Dateipfad-Breadcrumbs", ru: "Хлебные крошки пути файла", ar: "مسار الملف (breadcrumbs)", es: "Ruta de navegación del archivo", fr: "Fil d’Ariane du chemin", az: "Fayl yolu göstəricisi",
  },
  set_terminalLineHeight: {
    tr: "Terminal satır yüksekliği", en: "Terminal line height", de: "Terminal-Zeilenhöhe", ru: "Высота строки терминала", ar: "ارتفاع سطر الطرفية", es: "Altura de línea del terminal", fr: "Hauteur de ligne du terminal", az: "Terminal sətir hündürlüyü",
  },
  set_terminalScrollback: {
    tr: "Terminal geçmiş sınırı (karakter)", en: "Terminal scrollback (characters)", de: "Terminal-Verlauf (Zeichen)", ru: "История терминала (символы)", ar: "سجل الطرفية (أحرف)", es: "Historial del terminal (caracteres)", fr: "Historique du terminal (caractères)", az: "Terminal tarixçəsi (simvol)",
  },
  set_terminalCursor: {
    tr: "Terminal imleç şekli", en: "Terminal cursor shape", de: "Terminal-Cursorform", ru: "Форма курсора терминала", ar: "شكل مؤشر الطرفية", es: "Forma del cursor del terminal", fr: "Forme du curseur du terminal", az: "Terminal kursor forması",
  },
  searchRemoteLimit: {
    tr: "Uzak arama: yalnız düz metin; büyük klasörlerde sonuçlar kısmi olabilir", en: "Remote search: plain text only; results may be partial in large folders", de: "Remote-Suche: nur Klartext; in großen Ordnern können Ergebnisse unvollständig sein", ru: "Удалённый поиск: только простой текст; в больших папках результаты могут быть неполными", ar: "البحث عن بُعد: نص عادي فقط؛ قد تكون النتائج جزئية في المجلدات الكبيرة", es: "Búsqueda remota: solo texto plano; en carpetas grandes los resultados pueden ser parciales", fr: "Recherche distante : texte brut uniquement ; résultats possiblement partiels dans les gros dossiers", az: "Uzaq axtarış: yalnız sadə mətn; böyük qovluqlarda nəticələr qismən ola bilər"
  },
  set_extTheme: {
    tr: "Eklenti teması", en: "Extension theme", de: "Erweiterungs-Theme", ru: "Тема расширения", ar: "سمة الإضافة", es: "Tema de extensión", fr: "Thème d’extension", az: "Əlavə teması",
  },
  set_analyticsEnabled: {
    tr: "Anonim kullanım istatistiklerini paylaş", en: "Share anonymous usage statistics", de: "Anonyme Nutzungsstatistik teilen", ru: "Отправлять анонимную статистику использования", ar: "مشاركة إحصاءات الاستخدام المجهولة", es: "Compartir estadísticas de uso anónimas", fr: "Partager des statistiques d’utilisation anonymes", az: "Anonim istifadə statistikasını paylaş",
  },
  setDesc_analyticsEnabled: {
    tr: "Açıksa günde en çok bir kez, hangi bölümlerin kaç kez kullanıldığını gösteren toplu sayılar gönderilir (sürüm, işletim sistemi, dil). Sayaçlar: bölüm kullanımı, dosya dili, GitHub giriş/çıkış, güncelleme ve hata sayısı. Kimlik, IP, dosya adı, yol veya kod gönderilmez. Kapatınca henüz gönderilmemiş sayaçlar silinir.", en: "If on, at most once a day the app sends aggregate counts of which areas were used (version, operating system, language). Counters: area usage, file language, GitHub sign-in/out, update and error counts. No identity, IP, file name, path or code is sent. Turning it off deletes unsent counters.", de: "Wenn aktiviert, sendet die App höchstens einmal täglich Sammelzahlen darüber, welche Bereiche genutzt wurden (Version, Betriebssystem, Sprache). Zähler: Bereichsnutzung, Dateisprache, GitHub-An-/Abmeldung, Update- und Fehlerzahl. Es werden weder Identität, IP, Dateinamen, Pfade noch Code gesendet. Beim Ausschalten werden ungesendete Zähler gelöscht.", ru: "Если включено, не чаще раза в день отправляются сводные числа об использовании разделов (версия, ОС, язык). Счётчики: использование разделов, язык файлов, вход/выход GitHub, число обновлений и ошибок. Личность, IP, имена файлов, пути и код не отправляются. При отключении неотправленные счётчики удаляются.", ar: "عند التفعيل يرسل التطبيق مرة واحدة يوميًا على الأكثر أعدادًا إجمالية عن الأقسام المستخدمة (الإصدار ونظام التشغيل واللغة). العدّادات: استخدام الأقسام ولغة الملفات وتسجيل الدخول/الخروج من GitHub وعدد التحديثات والأخطاء. لا تُرسل الهوية ولا IP ولا أسماء الملفات ولا المسارات ولا الشيفرة. عند الإيقاف تُحذف العدّادات غير المرسلة.", es: "Si está activado, la app envía como máximo una vez al día recuentos agregados de qué secciones se usaron (versión, sistema operativo, idioma). Contadores: uso de secciones, lenguaje de los archivos, inicios/cierres de sesión de GitHub, y número de actualizaciones y errores. No se envían identidad, IP, nombres de archivo, rutas ni código. Al desactivarlo se borran los contadores no enviados.", fr: "Si activé, l’app envoie au plus une fois par jour des totaux sur les sections utilisées (version, système, langue). Compteurs : usage des sections, langage des fichiers, connexions/déconnexions GitHub, nombre de mises à jour et d’erreurs. Aucune identité, IP, nom de fichier, chemin ni code n’est envoyé. La désactivation supprime les compteurs non envoyés.", az: "Açıqdırsa, gündə ən çox bir dəfə hansı bölmələrdən istifadə edildiyini göstərən ümumi saylar göndərilir (versiya, əməliyyat sistemi, dil). Sayğaclar: bölmə istifadəsi, fayl dili, GitHub giriş/çıxış, yeniləmə və xəta sayı. Kimlik, IP, fayl adı, yol və kod göndərilmir. Söndürəndə göndərilməmiş sayğaclar silinir.",
  },
  set_updateAutoCheck: {
    tr: "Açılışta güncellemeleri denetle", en: "Check for updates at startup", de: "Beim Start nach Updates suchen", ru: "Проверять обновления при запуске", ar: "التحقق من التحديثات عند البدء", es: "Buscar actualizaciones al iniciar", fr: "Rechercher les mises à jour au démarrage", az: "Açılışda yenilikləri yoxla",
  },
  setDesc_updateAutoCheck: {
    tr: "Uygulama açılırken ve 6 saatte bir GitHub'dan yeni sürüm var mı diye bakılır (IP ve sürüm bilgisi gider, kişisel veri gitmez).", en: "On startup and every 6 hours GitHub is asked whether a newer version exists (IP and version info are sent, no personal data).", de: "Beim Start und alle 6 Stunden wird bei GitHub nach einer neueren Version gefragt (IP und Versionsinfo, keine persönlichen Daten).", ru: "При запуске и каждые 6 часов проверяется наличие новой версии на GitHub (передаются IP и версия, личные данные — нет).", ar: "عند البدء وكل 6 ساعات يُسأل GitHub عن إصدار أحدث (يُرسل IP والإصدار دون بيانات شخصية).", es: "Al iniciar y cada 6 horas se consulta a GitHub si hay una versión nueva (se envían IP y versión, sin datos personales).", fr: "Au démarrage et toutes les 6 heures, GitHub est interrogé sur une version plus récente (IP et version, aucune donnée personnelle).", az: "Açılışda və hər 6 saatdan bir GitHub-dan yeni versiya soruşulur (IP və versiya gedir, şəxsi məlumat getmir).",
  },
  set_updateChannel: {
    tr: "Güncelleme kanalı", en: "Update channel", de: "Update-Kanal", ru: "Канал обновлений", ar: "قناة التحديث", es: "Canal de actualización", fr: "Canal de mise à jour", az: "Yenilənmə kanalı",
  },
  setDesc_updateChannel: {
    tr: "Beta seçersen yalnız ön sürümler (beta) önerilir: daha yeni ama daha az sınanmıştır. Kararlı sürüm önerilmez; kararlıya geçmek için kanalı Kararlı yap ya da Güncelle penceresindeki Sürümler sekmesinden seç. Denetimde yalnız IP ve sürüm bilgisi github.com'a gider.", en: "If you pick Beta, only pre-release (beta) versions are offered: newer but less tested. Stable versions are not offered; to move to stable, switch the channel to Stable or pick one in the Versions tab of the Update window. Only your IP and version go to github.com when checking.", de: "Bei Beta werden nur Vorabversionen (Beta) angeboten: neuer, aber weniger getestet. Stabile Versionen werden nicht angeboten; zum Wechsel auf Stabil stelle den Kanal auf Stabil oder wähle im Update-Fenster auf dem Tab Versionen eine aus. Beim Prüfen gehen nur IP und Version an github.com.", ru: "При выборе Beta предлагаются только предварительные (бета) версии: новее, но менее проверены. Стабильные версии не предлагаются; чтобы перейти на стабильную, выбери канал «Стабильный» или версию на вкладке «Версии» в окне обновления. При проверке на github.com уходят только IP и версия.", ar: "عند اختيار بيتا تُعرض إصدارات بيتا التجريبية فقط: أحدث لكنها أقل اختبارًا. لا تُعرض الإصدارات المستقرة؛ للانتقال إلى المستقر غيّر القناة إلى مستقر أو اختر إصدارًا من تبويب الإصدارات في نافذة التحديث. عند الفحص يُرسل فقط عنوان IP والإصدار إلى github.com.", es: "Con Beta solo se ofrecen versiones preliminares (beta): más nuevas pero menos probadas. No se ofrecen versiones estables; para pasar a estable, cambia el canal a Estable o elige una en la pestaña Versiones de la ventana de actualización. Al comprobar solo se envían IP y versión a github.com.", fr: "Avec Bêta, seules les pré-versions (bêta) sont proposées : plus récentes mais moins testées. Les versions stables ne sont pas proposées ; pour passer en stable, change le canal en Stable ou choisis une version dans l’onglet Versions de la fenêtre de mise à jour. Lors de la vérification, seuls l’IP et la version vont vers github.com.", az: "Beta seçsən yalnız ilkin (beta) versiyalar təklif olunur: daha yeni, amma az sınaqdan keçib. Sabit versiyalar təklif olunmur; sabitə keçmək üçün kanalı Sabit et və ya yenilənmə pəncərəsindəki Versiyalar bölməsindən seç. Yoxlama zamanı github.com-a yalnız IP və versiya gedir.",
  },
  optChannelStable: {
    tr: "Kararlı", en: "Stable", de: "Stabil", ru: "Стабильный", ar: "مستقر", es: "Estable", fr: "Stable", az: "Sabit",
  },
  optChannelBeta: {
    tr: "Beta (ön sürümler)", en: "Beta (pre-releases)", de: "Beta (Vorabversionen)", ru: "Beta (предварительные)", ar: "بيتا (إصدارات تجريبية)", es: "Beta (preliminares)", fr: "Bêta (pré-versions)", az: "Beta (ilkin versiyalar)",
  },
  set_updateAutoDownload: {
    tr: "Güncellemeyi otomatik indir", en: "Download updates automatically", de: "Updates automatisch laden", ru: "Скачивать обновления автоматически", ar: "تنزيل التحديثات تلقائياً", es: "Descargar actualizaciones automáticamente", fr: "Télécharger les mises à jour automatiquement", az: "Yenilikləri avtomatik yüklə",
  },
  setDesc_updateAutoDownload: {
    tr: "Açıksa yeni sürüm bulununca arka planda indirilir; kurulum yine senin \"Yeniden başlat ve güncelle\" onayınla olur.", en: "If on, a new version is downloaded in the background; installing still needs your \"Restart and update\" confirmation.", de: "Wenn aktiv, wird eine neue Version im Hintergrund geladen; die Installation erfordert weiterhin deine Bestätigung.", ru: "Если включено, новая версия скачивается в фоне; установка по-прежнему требует твоего подтверждения.", ar: "عند التفعيل يُنزَّل الإصدار الجديد في الخلفية؛ ويبقى التثبيت بتأكيدك.", es: "Si está activo, la nueva versión se descarga en segundo plano; instalar sigue requiriendo tu confirmación.", fr: "Si activé, la nouvelle version est téléchargée en arrière-plan ; l’installation demande toujours ta confirmation.", az: "Açıqdırsa yeni versiya arxa planda yüklənir; quraşdırma yenə də sənin təsdiqinlə olur.",
  },
  set_whatsNewOnUpdate: {
    tr: "Güncellemeden sonra yenilikleri göster", en: "Show what's new after updates", de: "Neuigkeiten nach Updates anzeigen", ru: "Показывать новости после обновления", ar: "عرض الجديد بعد التحديثات", es: "Mostrar novedades tras actualizar", fr: "Afficher les nouveautés après une mise à jour", az: "Yeniləmədən sonra yenilikləri göstər",
  },
  setDesc_whatsNewOnUpdate: {
    tr: "Uygulama yeni sürümle ilk açıldığında sürüm notlarını karşılama penceresinde gösterir. Notlar uygulamanın içindedir; ağa gidilmez, yalnız son görülen sürüm numarası bu cihazda tutulur.", en: "When the app opens on a new version for the first time, the release notes appear in a welcome window. Notes ship inside the app; nothing goes over the network and only the last seen version number is kept on this device.", de: "Beim ersten Start einer neuen Version erscheinen die Versionshinweise in einem Willkommensfenster. Die Hinweise sind in der App enthalten; es wird nichts über das Netzwerk gesendet, nur die zuletzt gesehene Versionsnummer bleibt auf diesem Gerät.", ru: "При первом запуске новой версии примечания к выпуску показываются в приветственном окне. Заметки встроены в приложение; в сеть ничего не отправляется, на устройстве хранится только номер последней увиденной версии.", ar: "عند فتح التطبيق بإصدار جديد لأول مرة تظهر ملاحظات الإصدار في نافذة ترحيب. الملاحظات مضمّنة في التطبيق؛ لا يُرسل شيء عبر الشبكة ويُحفظ على هذا الجهاز رقم آخر إصدار شوهد فقط.", es: "Al abrir la app con una versión nueva por primera vez, las notas de versión aparecen en una ventana de bienvenida. Las notas van dentro de la app; nada sale por la red y solo se guarda en este dispositivo el número de la última versión vista.", fr: "À la première ouverture d'une nouvelle version, les notes de version s'affichent dans une fenêtre d'accueil. Les notes sont intégrées à l'application ; rien ne passe par le réseau et seul le dernier numéro de version vu est conservé sur cet appareil.", az: "Tətbiq yeni versiya ilə ilk dəfə açılanda buraxılış qeydləri salamlama pəncərəsində göstərilir. Qeydlər tətbiqin içindədir; şəbəkəyə heç nə göndərilmir, bu cihazda yalnız son görülən versiya nömrəsi saxlanılır.",
  },
  pvExportHtml: {
    tr: "HTML olarak dışa aktar", en: "Export as HTML", de: "Als HTML exportieren", ru: "Экспорт в HTML", ar: "تصدير بصيغة HTML", es: "Exportar como HTML", fr: "Exporter en HTML", az: "HTML kimi ixrac et",
  },
  set_previewAutoOpen: {
    tr: "HTML açılınca önizlemeyi otomatik aç", en: "Open the preview automatically for HTML files", de: "Vorschau bei HTML-Dateien automatisch öffnen", ru: "Автоматически открывать предпросмотр для HTML", ar: "فتح المعاينة تلقائياً لملفات HTML", es: "Abrir la vista previa automáticamente para HTML", fr: "Ouvrir automatiquement l’aperçu pour les fichiers HTML", az: "HTML açılanda önizləməni avtomatik aç",
  },
  setDesc_previewAutoOpen: {
    tr: "Bir HTML dosyası ilk kez etkin olunca önizleme paneli açılır (pencere 1100 px'ten genişse ve başka bir sağ panel açık değilse). Sunucu veya localhost gerekmez; yerel CSS/JS/görseller otomatik yüklenir.", en: "When an HTML file first becomes active the preview panel opens (if the window is wider than 1100 px and no other right panel is open). No server or localhost needed; local CSS/JS/images load automatically.", de: "Wird eine HTML-Datei erstmals aktiv, öffnet sich die Vorschau (bei Fensterbreite über 1100 px und ohne anderes rechtes Panel). Kein Server nötig; lokale CSS/JS/Bilder werden automatisch geladen.", ru: "Когда HTML-файл впервые становится активным, открывается предпросмотр (если окно шире 1100 px и нет другой правой панели). Сервер не нужен; локальные CSS/JS/изображения загружаются сами.", ar: "عند تنشيط ملف HTML لأول مرة تُفتح لوحة المعاينة (إذا كان عرض النافذة أكبر من 1100 بكسل ولا توجد لوحة يمنى أخرى). لا حاجة لخادم؛ تُحمَّل ملفات CSS/JS/الصور المحلية تلقائياً.", es: "Cuando un archivo HTML se activa por primera vez se abre la vista previa (si la ventana supera 1100 px y no hay otro panel derecho). No hace falta servidor; el CSS/JS/imágenes locales se cargan solos.", fr: "Quand un fichier HTML devient actif pour la première fois, l’aperçu s’ouvre (si la fenêtre dépasse 1100 px et qu’aucun autre panneau droit n’est ouvert). Aucun serveur requis ; CSS/JS/images locaux chargés automatiquement.", az: "HTML faylı ilk dəfə aktiv olanda önizləmə paneli açılır (pəncərə 1100 px-dən genişdirsə və başqa sağ panel açıq deyilsə). Server lazım deyil; yerli CSS/JS/şəkillər avtomatik yüklənir.",
  },
  set_runSaveBefore: {
    tr: "Çalıştırmadan önce kaydet", en: "Save before running", de: "Vor dem Ausführen speichern", ru: "Сохранять перед запуском", ar: "الحفظ قبل التشغيل", es: "Guardar antes de ejecutar", fr: "Enregistrer avant d’exécuter", az: "İşlətməzdən əvvəl saxla",
  },
  setDesc_runSaveBefore: {
    tr: "Kaydedilmemiş dosya, Çalıştır (F5) ile terminalde çalıştırılmadan önce diske kaydedilir.", en: "An unsaved file is saved to disk before Run (F5) executes it in the terminal.", de: "Eine ungespeicherte Datei wird vor Ausführen (F5) im Terminal gespeichert.", ru: "Несохранённый файл сохраняется на диск перед запуском (F5) в терминале.", ar: "يُحفظ الملف غير المحفوظ على القرص قبل تشغيله (F5) في الطرفية.", es: "Un archivo sin guardar se guarda en disco antes de ejecutarlo (F5) en la terminal.", fr: "Un fichier non enregistré est sauvegardé avant l’exécution (F5) dans le terminal.", az: "Saxlanmamış fayl F5 ilə terminalda işlədilməzdən əvvəl diskə saxlanır.",
  },
  set_runClearTerminal: {
    tr: "Çalıştırmadan önce terminali temizle", en: "Clear the terminal before running", de: "Terminal vor dem Ausführen leeren", ru: "Очищать терминал перед запуском", ar: "مسح الطرفية قبل التشغيل", es: "Limpiar la terminal antes de ejecutar", fr: "Effacer le terminal avant d’exécuter", az: "İşlətməzdən əvvəl terminalı təmizlə",
  },
  set_runCommandNode: {
    tr: "JavaScript çalıştırma komutu", en: "JavaScript run command", de: "JavaScript-Startbefehl", ru: "Команда запуска JavaScript", ar: "أمر تشغيل JavaScript", es: "Comando para ejecutar JavaScript", fr: "Commande d’exécution JavaScript", az: "JavaScript işlətmə komandası",
  },
  setDesc_runCommandNode: {
    tr: "Boşsa yerleşik komut kullanılır (node). Dile özel komutlar şablondur: {file} dosya yolunu, {dir} klasörünü yerleştirir. Değişiklik anında geçerli olur; komut her zaman senin terminalinde çalışır.", en: "If empty the built-in command (node) is used. Per-language commands are templates: {file} inserts the file path, {dir} its folder. Changes apply instantly; the command always runs in your own terminal.", de: "Leer = eingebauter Befehl (node). Sprachbefehle sind Vorlagen: {file} fügt den Dateipfad ein, {dir} den Ordner. Änderungen gelten sofort; der Befehl läuft stets in deinem Terminal.", ru: "Пусто — встроенная команда (node). Команды по языкам — шаблоны: {file} подставляет путь к файлу, {dir} — папку. Изменения применяются сразу; команда всегда выполняется в вашем терминале.", ar: "إذا تُرك فارغاً يُستخدم الأمر المدمج (node). أوامر اللغات قوالب: {file} يدرج مسار الملف و{dir} مجلده. تُطبَّق التغييرات فوراً؛ ويعمل الأمر دائماً في طرفيتك.", es: "Si está vacío se usa el comando integrado (node). Los comandos por lenguaje son plantillas: {file} inserta la ruta del archivo y {dir} su carpeta. Los cambios se aplican al instante; el comando siempre se ejecuta en tu propia terminal.", fr: "Si vide, la commande intégrée (node) est utilisée. Les commandes par langage sont des modèles : {file} insère le chemin du fichier, {dir} son dossier. Les changements s’appliquent immédiatement ; la commande s’exécute toujours dans ton terminal.", az: "Boşdursa daxili komanda (node) işlədilir. Dilə məxsus komandalar şablondur: {file} fayl yolunu, {dir} qovluğu yerləşdirir. Dəyişiklik dərhal qüvvəyə minir; komanda həmişə sənin terminalında işləyir.",
  },
  set_runCommandTs: {
    tr: "TypeScript çalıştırma komutu", en: "TypeScript run command", de: "TypeScript-Startbefehl", ru: "Команда запуска TypeScript", ar: "أمر تشغيل TypeScript", es: "Comando para ejecutar TypeScript", fr: "Commande d’exécution TypeScript", az: "TypeScript işlətmə komandası",
  },
  set_runCommandPython: {
    tr: "Python çalıştırma komutu", en: "Python run command", de: "Python-Startbefehl", ru: "Команда запуска Python", ar: "أمر تشغيل Python", es: "Comando para ejecutar Python", fr: "Commande d’exécution Python", az: "Python işlətmə komandası",
  },
  set_runCommandGo: {
    tr: "Go çalıştırma komutu", en: "Go run command", de: "Go-Startbefehl", ru: "Команда запуска Go", ar: "أمر تشغيل Go", es: "Comando para ejecutar Go", fr: "Commande d’exécution Go", az: "Go işlətmə komandası",
  },
  set_runCommandPhp: {
    tr: "PHP çalıştırma komutu", en: "PHP run command", de: "PHP-Startbefehl", ru: "Команда запуска PHP", ar: "أمر تشغيل PHP", es: "Comando para ejecutar PHP", fr: "Commande d’exécution PHP", az: "PHP işlətmə komandası",
  },
  set_extAutoUpdate: {
    tr: "Eklentileri otomatik güncelle", en: "Update extensions automatically", de: "Erweiterungen automatisch aktualisieren", ru: "Обновлять расширения автоматически", ar: "تحديث الإضافات تلقائياً", es: "Actualizar extensiones automáticamente", fr: "Mettre à jour les extensions automatiquement", az: "Əlavələri avtomatik yenilə",
  },
  setDesc_extAutoUpdate: {
    tr: "Açılıştan kısa süre sonra ve 6 saatte bir yüklü eklentiler için Open VSX'te yeni sürüm aranır ve sessizce yüklenir (arama sözcüğü yok; yalnız IP ve eklenti kimliği gider).", en: "Shortly after startup and every 6 hours Open VSX is checked for newer versions of installed extensions and they are installed silently (no search terms; only IP and extension ID are sent).", de: "Kurz nach dem Start und alle 6 Stunden wird Open VSX nach neueren Versionen installierter Erweiterungen gefragt, die still installiert werden (keine Suchbegriffe; nur IP und Erweiterungs-ID).", ru: "Вскоре после запуска и каждые 6 часов Open VSX проверяется на новые версии установленных расширений, которые ставятся тихо (без поисковых слов; передаются только IP и ID расширения).", ar: "بعد البدء بقليل وكل 6 ساعات يُفحص Open VSX عن إصدارات أحدث للإضافات المثبّتة وتُثبَّت بصمت (دون كلمات بحث؛ يُرسل فقط IP ومعرّف الإضافة).", es: "Poco después de iniciar y cada 6 horas se consulta Open VSX por versiones nuevas de las extensiones instaladas y se instalan en silencio (sin términos de búsqueda; solo IP e ID de la extensión).", fr: "Peu après le démarrage et toutes les 6 heures, Open VSX est interrogé sur les nouvelles versions des extensions installées, installées en silence (aucun terme de recherche ; seulement IP et identifiant).", az: "Açılışdan az sonra və hər 6 saatdan bir quraşdırılmış əlavələr üçün Open VSX-də yeni versiya axtarılır və səssiz quraşdırılır (axtarış sözü yoxdur; yalnız IP və əlavə kimliyi gedir).",
  },
  pvDiagramSaveSvg: {
    tr: "Diyagramı SVG olarak kaydet", en: "Save diagram as SVG", de: "Diagramm als SVG speichern", ru: "Сохранить диаграмму как SVG", ar: "حفظ المخطط بصيغة SVG", es: "Guardar diagrama como SVG", fr: "Enregistrer le diagramme en SVG", az: "Diaqramı SVG kimi saxla",
  },
  pvDiagramSavePng: {
    tr: "Diyagramı PNG olarak kaydet", en: "Save diagram as PNG", de: "Diagramm als PNG speichern", ru: "Сохранить диаграмму как PNG", ar: "حفظ المخطط بصيغة PNG", es: "Guardar diagrama como PNG", fr: "Enregistrer le diagramme en PNG", az: "Diaqramı PNG kimi saxla",
  },
  taskRecent: {
    tr: "Son çalıştırılanlar", en: "Recently run", de: "Zuletzt ausgeführt", ru: "Недавно запущенные", ar: "المشغَّلة مؤخرًا", es: "Ejecutadas recientemente", fr: "Exécutées récemment", az: "Son işə salınanlar",
  },
  taskRecentClear: {
    tr: "Geçmişi temizle", en: "Clear history", de: "Verlauf löschen", ru: "Очистить историю", ar: "مسح السجل", es: "Borrar historial", fr: "Effacer l’historique", az: "Tarixçəni təmizlə",
  },
  taskRunTimes: {
    tr: "{n} kez", en: "{n}×", de: "{n}×", ru: "{n} раз", ar: "{n} مرة", es: "{n} veces", fr: "{n} fois", az: "{n} dəfə",
  },
  cpSymHint: {
    tr: "Sınıf, işlev ya da tür adının en az 2 harfini yaz (yalnız harf, rakam, _ ve $).", en: "Type at least 2 characters of a class, function or type name (letters, digits, _ and $ only).", de: "Mindestens 2 Zeichen eines Klassen-, Funktions- oder Typnamens eingeben (nur Buchstaben, Ziffern, _ und $).", ru: "Введите минимум 2 символа имени класса, функции или типа (только буквы, цифры, _ и $).", ar: "اكتب حرفين على الأقل من اسم صنف أو دالة أو نوع (أحرف وأرقام و _ و $ فقط).", es: "Escribe al menos 2 caracteres de un nombre de clase, función o tipo (solo letras, dígitos, _ y $).", fr: "Saisissez au moins 2 caractères d’un nom de classe, fonction ou type (lettres, chiffres, _ et $ uniquement).", az: "Sinif, funksiya və ya tip adının ən azı 2 simvolunu yaz (yalnız hərf, rəqəm, _ və $).",
  },
  cpSymFilter: {
    tr: "Süzgeç: t:class, t:function, t:type, t:enum, t:module, t:var · d:ts, d:py gibi uzantı (ör. kullanici t:class d:ts)", en: "Filters: t:class, t:function, t:type, t:enum, t:module, t:var · extension such as d:ts, d:py (e.g. user t:class d:ts)", de: "Filter: t:class, t:function, t:type, t:enum, t:module, t:var · Endung wie d:ts, d:py (z. B. user t:class d:ts)", ru: "Фильтры: t:class, t:function, t:type, t:enum, t:module, t:var · расширение, например d:ts, d:py (напр. user t:class d:ts)", ar: "عوامل التصفية: t:class وt:function وt:type وt:enum وt:module وt:var · الامتداد مثل d:ts وd:py (مثال: user t:class d:ts)", es: "Filtros: t:class, t:function, t:type, t:enum, t:module, t:var · extensión como d:ts, d:py (p. ej. user t:class d:ts)", fr: "Filtres : t:class, t:function, t:type, t:enum, t:module, t:var · extension comme d:ts, d:py (p. ex. user t:class d:ts)", az: "Süzgəclər: t:class, t:function, t:type, t:enum, t:module, t:var · d:ts, d:py kimi uzantı (məs. user t:class d:ts)",
  },
  cpHintSymbol: {
    tr: "sembol ara", en: "symbols", de: "Symbole", ru: "символы", ar: "رموز", es: "símbolos", fr: "symboles", az: "simvollar",
  },
} satisfies Record<string, Dict>;

export type ThemeOptsKey = keyof typeof THEME_OPTS_TEXT;

registerTexts(THEME_OPTS_TEXT);
