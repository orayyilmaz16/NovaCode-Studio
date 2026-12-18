// Başlangıç şablonları penceresi metinleri (8 dil). Kural: docs/brain/actions/templates.md
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const TPL_TEXT = {
  'tplMenu': {
    tr: "Şablondan yeni proje…", en: "New project from template…", de: "Neues Projekt aus Vorlage…", ru: "Новый проект из шаблона…", ar: "مشروع جديد من قالب…", es: "Nuevo proyecto desde plantilla…", fr: "Nouveau projet depuis un modèle…", az: "Şablondan yeni layihə…",
  },
  'tplTitle': {
    tr: "Şablondan yeni proje", en: "New project from template", de: "Neues Projekt aus Vorlage", ru: "Новый проект из шаблона", ar: "مشروع جديد من قالب", es: "Nuevo proyecto desde plantilla", fr: "Nouveau projet depuis un modèle", az: "Şablondan yeni layihə",
  },
  'tplName': {
    tr: "Proje adı", en: "Project name", de: "Projektname", ru: "Название проекта", ar: "اسم المشروع", es: "Nombre del proyecto", fr: "Nom du projet", az: "Layihənin adı",
  },
  'tplNameHint': {
    tr: "Harf, rakam, nokta, tire ve alt çizgi (en çok 64 karakter). Üst klasörü sonraki adımda seçersin.", en: "Letters, digits, dot, dash and underscore (up to 64 characters). You pick the parent folder next.", de: "Buchstaben, Ziffern, Punkt, Bindestrich und Unterstrich (max. 64 Zeichen). Den übergeordneten Ordner wählst du im nächsten Schritt.", ru: "Буквы, цифры, точка, дефис и подчёркивание (до 64 символов). Родительскую папку вы выберете на следующем шаге.", ar: "أحرف وأرقام ونقطة وشرطة وشرطة سفلية (حتى 64 حرفًا). ستختار المجلد الأب في الخطوة التالية.", es: "Letras, dígitos, punto, guion y guion bajo (hasta 64 caracteres). Elegirás la carpeta superior en el siguiente paso.", fr: "Lettres, chiffres, point, tiret et tiret bas (64 caractères max.). Tu choisiras le dossier parent à l'étape suivante.", az: "Hərflər, rəqəmlər, nöqtə, defis və alt xətt (ən çox 64 simvol). Üst qovluğu növbəti addımda seçəcəksən.",
  },
  'tplCreate': {
    tr: "Oluştur ve aç", en: "Create and open", de: "Erstellen und öffnen", ru: "Создать и открыть", ar: "إنشاء وفتح", es: "Crear y abrir", fr: "Créer et ouvrir", az: "Yarat və aç",
  },
  'tplCancel': {
    tr: "Vazgeç", en: "Cancel", de: "Abbrechen", ru: "Отмена", ar: "إلغاء", es: "Cancelar", fr: "Annuler", az: "Ləğv et",
  },
  'tplErrName': {
    tr: "Geçersiz ad. Harf veya rakamla başla; boşluk ve özel karakter kullanma.", en: "Invalid name. Start with a letter or digit; no spaces or special characters.", de: "Ungültiger Name. Mit Buchstabe oder Ziffer beginnen; keine Leer- oder Sonderzeichen.", ru: "Недопустимое имя. Начните с буквы или цифры; без пробелов и спецсимволов.", ar: "اسم غير صالح. ابدأ بحرف أو رقم ولا تستخدم مسافات أو رموزًا خاصة.", es: "Nombre no válido. Empieza con letra o dígito; sin espacios ni caracteres especiales.", fr: "Nom invalide. Commence par une lettre ou un chiffre ; pas d'espaces ni de caractères spéciaux.", az: "Yanlış ad. Hərf və ya rəqəmlə başla; boşluq və xüsusi simvol işlətmə.",
  },
  'tplErrExists': {
    tr: "Bu adla bir klasör zaten var; üzerine yazılmadı. Başka bir ad dene.", en: "A folder with this name already exists; nothing was overwritten. Try another name.", de: "Ein Ordner mit diesem Namen existiert bereits; nichts wurde überschrieben. Versuche einen anderen Namen.", ru: "Папка с таким именем уже существует; ничего не перезаписано. Попробуйте другое имя.", ar: "يوجد مجلد بهذا الاسم بالفعل؛ لم يتم استبدال أي شيء. جرّب اسمًا آخر.", es: "Ya existe una carpeta con ese nombre; no se sobrescribió nada. Prueba otro nombre.", fr: "Un dossier de ce nom existe déjà ; rien n'a été écrasé. Essaie un autre nom.", az: "Bu adla qovluq artıq var; heç nə üzərinə yazılmadı. Başqa ad sına.",
  },
  'tplErrFail': {
    tr: "Proje oluşturulamadı: {e}", en: "Could not create the project: {e}", de: "Projekt konnte nicht erstellt werden: {e}", ru: "Не удалось создать проект: {e}", ar: "تعذّر إنشاء المشروع: {e}", es: "No se pudo crear el proyecto: {e}", fr: "Impossible de créer le projet : {e}", az: "Layihə yaradıla bilmədi: {e}",
  },
  'tplTemplates': {
    tr: "Şablonlar", en: "Templates", de: "Vorlagen", ru: "Шаблоны", ar: "القوالب", es: "Plantillas", fr: "Modèles", az: "Şablonlar",
  },
  'tplWeb': {
    tr: "Web sayfası", en: "Web page", de: "Webseite", ru: "Веб-страница", ar: "صفحة ويب", es: "Página web", fr: "Page web", az: "Veb səhifə",
  },
  'tplWebD': {
    tr: "HTML, CSS ve JavaScript; önizlemede açılır.", en: "HTML, CSS and JavaScript; opens in the preview.", de: "HTML, CSS und JavaScript; öffnet sich in der Vorschau.", ru: "HTML, CSS и JavaScript; открывается в предпросмотре.", ar: "HTML وCSS وJavaScript؛ يُفتح في المعاينة.", es: "HTML, CSS y JavaScript; se abre en la vista previa.", fr: "HTML, CSS et JavaScript ; s'ouvre dans l'aperçu.", az: "HTML, CSS və JavaScript; önizləmədə açılır.",
  },
  'tplNode': {
    tr: "Node.js komut satırı", en: "Node.js command line", de: "Node.js-Kommandozeile", ru: "Командная строка Node.js", ar: "سطر أوامر Node.js", es: "Línea de comandos Node.js", fr: "Ligne de commande Node.js", az: "Node.js komanda sətri",
  },
  'tplNodeD': {
    tr: "package.json ve küçük bir betik; bağımlılık yok.", en: "package.json and a small script; no dependencies.", de: "package.json und ein kleines Skript; keine Abhängigkeiten.", ru: "package.json и небольшой скрипт; без зависимостей.", ar: "ملف package.json وسكربت صغير؛ بلا اعتماديات.", es: "package.json y un script pequeño; sin dependencias.", fr: "package.json et un petit script ; aucune dépendance.", az: "package.json və kiçik skript; asılılıq yoxdur.",
  },
  'tplPython': {
    tr: "Python betiği", en: "Python script", de: "Python-Skript", ru: "Скрипт Python", ar: "سكربت Python", es: "Script de Python", fr: "Script Python", az: "Python skripti",
  },
  'tplPythonD': {
    tr: "main.py ve .gitignore.", en: "main.py and .gitignore.", de: "main.py und .gitignore.", ru: "main.py и .gitignore.", ar: "main.py و.gitignore.", es: "main.py y .gitignore.", fr: "main.py et .gitignore.", az: "main.py və .gitignore.",
  },
  'tplHttp': {
    tr: "REST istekleri (.http)", en: "REST requests (.http)", de: "REST-Anfragen (.http)", ru: "REST-запросы (.http)", ar: "طلبات REST ‏(.http)", es: "Solicitudes REST (.http)", fr: "Requêtes REST (.http)", az: "REST sorğuları (.http)",
  },
  'tplHttpD': {
    tr: "Hazır GET ve POST örnekleri; satır üstünden gönder.", en: "Ready GET and POST examples; send from the line above.", de: "Fertige GET- und POST-Beispiele; direkt über der Zeile senden.", ru: "Готовые примеры GET и POST; отправка над строкой.", ar: "أمثلة GET وPOST جاهزة؛ أرسل من السطر العلوي.", es: "Ejemplos GET y POST listos; envía desde la línea superior.", fr: "Exemples GET et POST prêts ; envoie depuis la ligne au-dessus.", az: "Hazır GET və POST nümunələri; yuxarıdakı sətirdən göndər.",
  },
  'tplNotebook': {
    tr: "Python defteri (.ipynb)", en: "Python notebook (.ipynb)", de: "Python-Notebook (.ipynb)", ru: "Блокнот Python (.ipynb)", ar: "دفتر Python ‏(.ipynb)", es: "Cuaderno de Python (.ipynb)", fr: "Carnet Python (.ipynb)", az: "Python dəftəri (.ipynb)",
  },
  'tplNotebookD': {
    tr: "Metin ve kod hücreleri; Python gerekir.", en: "Text and code cells; requires Python.", de: "Text- und Codezellen; erfordert Python.", ru: "Текстовые и кодовые ячейки; нужен Python.", ar: "خلايا نصية وبرمجية؛ يتطلب Python.", es: "Celdas de texto y código; requiere Python.", fr: "Cellules de texte et de code ; nécessite Python.", az: "Mətn və kod xanaları; Python tələb edir.",
  },
  'tplApi': {
    tr: "Node.js API (bağımlılıksız)", en: "Node.js API (no dependencies)", de: "Node.js-API (ohne Abhängigkeiten)", ru: "API на Node.js (без зависимостей)", ar: "واجهة API بـ Node.js (بلا اعتماديات)", es: "API de Node.js (sin dependencias)", fr: "API Node.js (sans dépendances)", az: "Node.js API (asılılıqsız)",
  },
  'tplApiD': {
    tr: "Yalnız yerel adreste dinleyen küçük HTTP sunucusu ve .http örneği.", en: "Small HTTP server listening on localhost only, with a .http example.", de: "Kleiner HTTP-Server, der nur auf localhost lauscht, mit .http-Beispiel.", ru: "Небольшой HTTP-сервер, слушающий только localhost, с примером .http.", ar: "خادم HTTP صغير يستمع إلى localhost فقط مع مثال .http.", es: "Pequeño servidor HTTP que escucha solo en localhost, con un ejemplo .http.", fr: "Petit serveur HTTP écoutant uniquement sur localhost, avec un exemple .http.", az: "Yalnız localhost-da dinləyən kiçik HTTP server və .http nümunəsi.",
  },
  'tplNotes': {
    tr: "Markdown notları", en: "Markdown notes", de: "Markdown-Notizen", ru: "Заметки Markdown", ar: "ملاحظات Markdown", es: "Notas en Markdown", fr: "Notes Markdown", az: "Markdown qeydləri",
  },
  'tplNotesD': {
    tr: "README ve not dosyası; Mermaid diyagram örneğiyle.", en: "README and a note file, with a Mermaid diagram example.", de: "README und eine Notizdatei, mit Mermaid-Diagrammbeispiel.", ru: "README и файл заметки, с примером диаграммы Mermaid.", ar: "ملف README وملف ملاحظات مع مثال مخطط Mermaid.", es: "README y un archivo de notas, con un ejemplo de diagrama Mermaid.", fr: "README et un fichier de notes, avec un exemple de diagramme Mermaid.", az: "README və qeyd faylı, Mermaid diaqram nümunəsi ilə.",
  },
  'tplReact': {
    tr: "React + Vite", en: "React + Vite", de: "React + Vite", ru: "React + Vite", ar: "React + Vite", es: "React + Vite", fr: "React + Vite", az: "React + Vite",
  },
  'tplReactD': {
    tr: "Küçük React uygulaması; npm install gerekir, yalnız yerel adreste sunar.", en: "Small React app; needs npm install, serves on localhost only.", de: "Kleine React-App; benötigt npm install, nur lokal erreichbar.", ru: "Небольшое приложение React; нужен npm install, доступно только локально.", ar: "تطبيق React صغير؛ يتطلب npm install ويعمل على العنوان المحلي فقط.", es: "Pequeña app de React; requiere npm install y solo sirve en localhost.", fr: "Petite appli React ; nécessite npm install, sert uniquement en local.", az: "Kiçik React tətbiqi; npm install tələb edir, yalnız lokal ünvanda işləyir.",
  },
  'tplFlask': {
    tr: "Python Flask API", en: "Python Flask API", de: "Python-Flask-API", ru: "API на Python Flask", ar: "واجهة Python Flask", es: "API de Python Flask", fr: "API Python Flask", az: "Python Flask API",
  },
  'tplFlaskD': {
    tr: "Tek dosyalık Flask sunucusu; pip gerekir, yalnız yerel adreste dinler.", en: "Single-file Flask server; needs pip, listens on localhost only.", de: "Flask-Server in einer Datei; benötigt pip, hört nur lokal.", ru: "Сервер Flask в одном файле; нужен pip, слушает только локально.", ar: "خادم Flask في ملف واحد؛ يتطلب pip ويستمع محليًا فقط.", es: "Servidor Flask de un solo archivo; requiere pip y escucha solo en localhost.", fr: "Serveur Flask en un fichier ; nécessite pip, écoute uniquement en local.", az: "Tək fayllı Flask serveri; pip tələb edir, yalnız lokal ünvanı dinləyir.",
  },
} satisfies Record<string, Dict>;

export type TplTextKey = keyof typeof TPL_TEXT;

registerTexts(TPL_TEXT);
