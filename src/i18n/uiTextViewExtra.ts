// Görüntüleyici ek metinleri (8 dil): büyük JSON akışlı okuma, SQLite sütun süzme, görsel yan yana karşılaştırma, "bu dosyada" rozeti, CSV dosyaya aktarma.
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const VIEWEXTRA_TEXT = {
  vxJsStream: {
    tr: "Akışlı okuma: dosya diskten parça parça taranır, yalnız açtığın düğümler yüklenir. Salt okunur; diskteki sürüm gösterilir.",
    en: "Streaming read: the file is scanned from disk in pieces and only the nodes you open are loaded. Read-only; the version on disk is shown.",
    de: "Streaming-Lesen: Die Datei wird stückweise von der Festplatte gelesen, nur geöffnete Knoten werden geladen. Schreibgeschützt; es wird die Version auf der Festplatte angezeigt.",
    ru: "Потоковое чтение: файл сканируется с диска по частям, загружаются только открытые узлы. Только чтение; показана версия на диске.",
    ar: "قراءة متدفقة: يُفحص الملف من القرص على أجزاء ولا تُحمَّل إلا العقد التي تفتحها. للقراءة فقط؛ تُعرض النسخة المحفوظة على القرص.",
    es: "Lectura en flujo: el archivo se analiza desde el disco por partes y solo se cargan los nodos que abres. Solo lectura; se muestra la versión del disco.",
    fr: "Lecture en flux : le fichier est analysé par morceaux depuis le disque et seuls les nœuds ouverts sont chargés. Lecture seule ; la version du disque est affichée.",
    az: "Axınla oxuma: fayl diskdən hissə-hissə taranır, yalnız açdığın düyünlər yüklənir. Yalnız oxumaq üçün; diskdəki versiya göstərilir.",
  },
  vxJsOpening: {
    tr: "Dosya taranıyor…", en: "Scanning the file…", de: "Datei wird gescannt …", ru: "Сканирование файла…", ar: "جارٍ فحص الملف…", es: "Analizando el archivo…", fr: "Analyse du fichier…", az: "Fayl taranır…",
  },
  vxJsErrInvalid: {
    tr: "Geçersiz JSON: dosya akışla okunamadı.", en: "Invalid JSON: the file could not be read as a stream.", de: "Ungültiges JSON: Die Datei konnte nicht als Stream gelesen werden.", ru: "Недопустимый JSON: файл не удалось прочитать потоком.", ar: "JSON غير صالح: تعذرت قراءة الملف كتدفق.", es: "JSON no válido: no se pudo leer el archivo en flujo.", fr: "JSON invalide : le fichier n'a pas pu être lu en flux.", az: "Yanlış JSON: fayl axınla oxuna bilmədi.",
  },
  vxJsErrTooLarge: {
    tr: "Dosya 64 MB sınırını aşıyor; akışlı görüntüleyici açmaz. Metin görünümünde parça parça okuyabilirsin.", en: "The file exceeds the 64 MB limit, so the streaming viewer will not open it. You can read it piece by piece in the text view.", de: "Die Datei überschreitet das Limit von 64 MB; der Streaming-Viewer öffnet sie nicht. In der Textansicht kannst du sie stückweise lesen.", ru: "Файл превышает лимит 64 МБ, потоковый просмотр его не откроет. В текстовом режиме его можно читать по частям.", ar: "يتجاوز الملف حد 64 ميغابايت لذا لن يفتحه العارض المتدفق. يمكنك قراءته على أجزاء في عرض النص.", es: "El archivo supera el límite de 64 MB y el visor en flujo no lo abrirá. Puedes leerlo por partes en la vista de texto.", fr: "Le fichier dépasse la limite de 64 Mo ; la visionneuse en flux ne l'ouvrira pas. Tu peux le lire par morceaux dans la vue texte.", az: "Fayl 64 MB limitini aşır, axınla görüntüləyici onu açmır. Mətn görünüşündə hissə-hissə oxuya bilərsən.",
  },
  vxJsErrChanged: {
    tr: "Dosya sen açtıktan sonra değişti. Yeniden aç.", en: "The file changed after you opened it. Reopen it.", de: "Die Datei wurde nach dem Öffnen geändert. Öffne sie erneut.", ru: "Файл изменился после открытия. Откройте его заново.", ar: "تغيّر الملف بعد أن فتحته. أعد فتحه.", es: "El archivo cambió después de abrirlo. Ábrelo de nuevo.", fr: "Le fichier a changé après son ouverture. Rouvre-le.", az: "Fayl açdıqdan sonra dəyişdi. Yenidən aç.",
  },
  vxJsErrOutside: {
    tr: "Bu dosya çalışma klasörünün dışında; akışlı görüntülenemez.", en: "This file is outside the workspace folder and cannot be streamed.", de: "Diese Datei liegt außerhalb des Arbeitsordners und kann nicht gestreamt werden.", ru: "Этот файл находится вне рабочей папки, потоковый просмотр невозможен.", ar: "هذا الملف خارج مجلد العمل ولا يمكن عرضه متدفقًا.", es: "Este archivo está fuera de la carpeta de trabajo y no se puede leer en flujo.", fr: "Ce fichier est en dehors du dossier de travail et ne peut pas être lu en flux.", az: "Bu fayl iş qovluğundan kənardadır, axınla göstərilə bilməz.",
  },
  vxJsErrRead: {
    tr: "Dosya okunamadı.", en: "The file could not be read.", de: "Die Datei konnte nicht gelesen werden.", ru: "Не удалось прочитать файл.", ar: "تعذرت قراءة الملف.", es: "No se pudo leer el archivo.", fr: "Le fichier n'a pas pu être lu.", az: "Fayl oxuna bilmədi.",
  },
  vxJsReopen: {
    tr: "Yeniden aç", en: "Reopen", de: "Erneut öffnen", ru: "Открыть заново", ar: "إعادة الفتح", es: "Volver a abrir", fr: "Rouvrir", az: "Yenidən aç",
  },
  vxJsMore: {
    tr: "Daha fazla yükle ({a} / {b})", en: "Load more ({a} / {b})", de: "Mehr laden ({a} / {b})", ru: "Загрузить ещё ({a} / {b})", ar: "تحميل المزيد ({a} / {b})", es: "Cargar más ({a} / {b})", fr: "Charger plus ({a} / {b})", az: "Daha çox yüklə ({a} / {b})",
  },
  vxJsLoading: {
    tr: "Yükleniyor…", en: "Loading…", de: "Wird geladen …", ru: "Загрузка…", ar: "جارٍ التحميل…", es: "Cargando…", fr: "Chargement…", az: "Yüklənir…",
  },
  vxJsValueTooBig: {
    tr: "Değer 2 MB'ı aşıyor; kopyalanamaz.", en: "The value exceeds 2 MB and cannot be copied.", de: "Der Wert überschreitet 2 MB und kann nicht kopiert werden.", ru: "Значение превышает 2 МБ, копирование невозможно.", ar: "تتجاوز القيمة 2 ميغابايت ولا يمكن نسخها.", es: "El valor supera 2 MB y no se puede copiar.", fr: "La valeur dépasse 2 Mo et ne peut pas être copiée.", az: "Dəyər 2 MB-dan böyükdür, kopyalana bilməz.",
  },
  vxJsInfo: {
    tr: "{s} · {n} üst düzey öğe", en: "{s} · {n} top-level items", de: "{s} · {n} Elemente auf oberster Ebene", ru: "{s} · элементов верхнего уровня: {n}", ar: "{s} · {n} عنصرًا في المستوى الأعلى", es: "{s} · {n} elementos de nivel superior", fr: "{s} · {n} éléments de premier niveau", az: "{s} · {n} üst səviyyə element",
  },
  vxDbFilterCol: {
    tr: "Süzülecek sütun", en: "Column to filter", de: "Spalte zum Filtern", ru: "Столбец для фильтра", ar: "العمود المراد تصفيته", es: "Columna a filtrar", fr: "Colonne à filtrer", az: "Süzüləcək sütun",
  },
  vxDbFilterText: {
    tr: "Sütunda içerir…", en: "Column contains…", de: "Spalte enthält …", ru: "Столбец содержит…", ar: "العمود يحتوي على…", es: "La columna contiene…", fr: "La colonne contient…", az: "Sütunda ehtiva edir…",
  },
  vxDbFilterClear: {
    tr: "Süzgeci temizle", en: "Clear filter", de: "Filter löschen", ru: "Сбросить фильтр", ar: "مسح التصفية", es: "Quitar filtro", fr: "Effacer le filtre", az: "Süzgəci təmizlə",
  },
  vxDbFilterNote: {
    tr: "Parametreli LIKE ile aranır: büyük/küçük harf yalnız ASCII'de duyarsızdır, % ve _ düz karakter sayılır.", en: "Searched with a parameterized LIKE: case-insensitive for ASCII only; % and _ are treated as plain characters.", de: "Suche mit parametrisiertem LIKE: nur bei ASCII ohne Groß-/Kleinschreibung; % und _ gelten als normale Zeichen.", ru: "Поиск через параметризованный LIKE: регистр игнорируется только для ASCII; % и _ считаются обычными символами.", ar: "يُبحث باستخدام LIKE بمعاملات: لا يميّز حالة الأحرف في ASCII فقط، ويُعامل % و _ كحرفين عاديين.", es: "Se busca con LIKE parametrizado: sin distinguir mayúsculas solo en ASCII; % y _ se tratan como caracteres normales.", fr: "Recherche avec un LIKE paramétré : insensible à la casse pour l'ASCII uniquement ; % et _ sont des caractères ordinaires.", az: "Parametrli LIKE ilə axtarılır: böyük/kiçik hərf yalnız ASCII-də fərqlənmir, % və _ adi simvol sayılır.",
  },
  vxDbFilterRows: {
    tr: "{n} satır eşleşti", en: "{n} rows matched", de: "{n} Zeilen gefunden", ru: "Найдено строк: {n}", ar: "تطابق {n} صفًا", es: "{n} filas coinciden", fr: "{n} lignes correspondent", az: "{n} sətir uyğun gəldi",
  },
  vxCmpOpen: {
    tr: "Başka bir görselle karşılaştır", en: "Compare with another image", de: "Mit anderem Bild vergleichen", ru: "Сравнить с другим изображением", ar: "مقارنة مع صورة أخرى", es: "Comparar con otra imagen", fr: "Comparer avec une autre image", az: "Başqa şəkillə müqayisə et",
  },
  vxCmpClose: {
    tr: "Karşılaştırmayı kapat", en: "Close comparison", de: "Vergleich schließen", ru: "Закрыть сравнение", ar: "إغلاق المقارنة", es: "Cerrar comparación", fr: "Fermer la comparaison", az: "Müqayisəni bağla",
  },
  vxCmpPick: {
    tr: "Karşılaştırılacak görsel", en: "Image to compare", de: "Bild zum Vergleich", ru: "Изображение для сравнения", ar: "الصورة المراد مقارنتها", es: "Imagen a comparar", fr: "Image à comparer", az: "Müqayisə ediləcək şəkil",
  },
  vxCmpNone: {
    tr: "Karşılaştırmak için başka bir görseli sekmede aç; burada listelenir.", en: "Open another image in a tab to compare; it will be listed here.", de: "Öffne ein weiteres Bild in einem Tab, um es zu vergleichen; es wird hier aufgelistet.", ru: "Откройте другое изображение во вкладке, чтобы сравнить; оно появится здесь.", ar: "افتح صورة أخرى في تبويب للمقارنة؛ ستظهر هنا.", es: "Abre otra imagen en una pestaña para comparar; aparecerá aquí.", fr: "Ouvre une autre image dans un onglet pour comparer ; elle sera listée ici.", az: "Müqayisə üçün başqa şəkli sekmədə aç; burada siyahılanacaq.",
  },
  vxCmpMode: {
    tr: "Karşılaştırma kipi", en: "Comparison mode", de: "Vergleichsmodus", ru: "Режим сравнения", ar: "وضع المقارنة", es: "Modo de comparación", fr: "Mode de comparaison", az: "Müqayisə rejimi",
  },
  vxCmpSide: {
    tr: "Yan yana", en: "Side by side", de: "Nebeneinander", ru: "Рядом", ar: "جنبًا إلى جنب", es: "Lado a lado", fr: "Côte à côte", az: "Yan-yana",
  },
  vxCmpOverlay: {
    tr: "Üst üste (kaydırıcı)", en: "Overlay (slider)", de: "Überlagert (Schieberegler)", ru: "Наложение (ползунок)", ar: "تراكب (شريط تمرير)", es: "Superpuesto (control deslizante)", fr: "Superposé (curseur)", az: "Üst-üstə (sürgü)",
  },
  vxCmpSlider: {
    tr: "Karşılaştırma kaydırıcısı: soldaki görselin payı", en: "Comparison slider: share of the first image", de: "Vergleichsregler: Anteil des ersten Bilds", ru: "Ползунок сравнения: доля первого изображения", ar: "شريط المقارنة: حصة الصورة الأولى", es: "Control de comparación: parte de la primera imagen", fr: "Curseur de comparaison : part de la première image", az: "Müqayisə sürgüsü: birinci şəklin payı",
  },
  vxCmpSync: {
    tr: "Kaydırma ve yakınlaştırma eşlenir", en: "Scrolling and zoom are linked", de: "Scrollen und Zoom sind gekoppelt", ru: "Прокрутка и масштаб синхронизированы", ar: "التمرير والتكبير متزامنان", es: "El desplazamiento y el zoom están enlazados", fr: "Le défilement et le zoom sont liés", az: "Sürüşdürmə və böyütmə əlaqələndirilib",
  },
  vxCmpImgA: {
    tr: "Birinci görsel", en: "First image", de: "Erstes Bild", ru: "Первое изображение", ar: "الصورة الأولى", es: "Primera imagen", fr: "Première image", az: "Birinci şəkil",
  },
  vxCmpImgB: {
    tr: "İkinci görsel", en: "Second image", de: "Zweites Bild", ru: "Второе изображение", ar: "الصورة الثانية", es: "Segunda imagen", fr: "Deuxième image", az: "İkinci şəkil",
  },
  vxCmpFail: {
    tr: "Görsellerden biri yüklenemedi.", en: "One of the images could not be loaded.", de: "Eines der Bilder konnte nicht geladen werden.", ru: "Не удалось загрузить одно из изображений.", ar: "تعذر تحميل إحدى الصورتين.", es: "No se pudo cargar una de las imágenes.", fr: "Une des images n'a pas pu être chargée.", az: "Şəkillərdən biri yüklənə bilmədi.",
  },
  vxPresenceIn: {
    tr: "Bu dosyada: {names}", en: "In this file: {names}", de: "In dieser Datei: {names}", ru: "В этом файле: {names}", ar: "في هذا الملف: {names}", es: "En este archivo: {names}", fr: "Dans ce fichier : {names}", az: "Bu faylda: {names}",
  },
  vxPeerHere: {
    tr: "Bu dosyada ({f})", en: "In this file ({f})", de: "In dieser Datei ({f})", ru: "В этом файле ({f})", ar: "في هذا الملف ({f})", es: "En este archivo ({f})", fr: "Dans ce fichier ({f})", az: "Bu faylda ({f})",
  },
  vxPresenceNote: {
    tr: "Kim hangi dosyada bilgisi yalnız bu oturumda, odadaki katılımcıların zaten paylaştığı durumdan gösterilir; kaydedilmez, sunucuya yeni veri gitmez.", en: "Who is in which file is shown only during this session, from the state participants already share in the room; nothing is stored and no new data goes to the server.", de: "Wer in welcher Datei ist, wird nur in dieser Sitzung aus dem ohnehin im Raum geteilten Zustand angezeigt; nichts wird gespeichert, es gehen keine neuen Daten an den Server.", ru: "Кто в каком файле, показывается только в этом сеансе по данным, которыми участники и так делятся в комнате; ничего не сохраняется, новые данные на сервер не отправляются.", ar: "يظهر من في أي ملف خلال هذه الجلسة فقط، اعتمادًا على الحالة التي يشاركها المشاركون في الغرفة أصلًا؛ لا يُخزَّن شيء ولا تُرسل بيانات جديدة إلى الخادم.", es: "Quién está en qué archivo se muestra solo durante esta sesión, a partir del estado que los participantes ya comparten en la sala; no se guarda nada y no se envían datos nuevos al servidor.", fr: "Qui est dans quel fichier n'est affiché que pendant cette session, à partir de l'état que les participants partagent déjà dans la salle ; rien n'est enregistré et aucune nouvelle donnée n'est envoyée au serveur.", az: "Kimin hansı faylda olduğu yalnız bu sessiyada, otaqdakı iştirakçıların onsuz da paylaşdığı vəziyyətdən göstərilir; heç nə saxlanmır, serverə yeni məlumat getmir.",
  },
  vxCsvExport: {
    tr: "CSV dosyası olarak dışa aktar", en: "Export as a CSV file", de: "Als CSV-Datei exportieren", ru: "Экспортировать в файл CSV", ar: "تصدير كملف CSV", es: "Exportar como archivo CSV", fr: "Exporter en fichier CSV", az: "CSV faylı kimi ixrac et",
  },
  vxCsvScopeLabel: {
    tr: "Dışa aktarılacak satırlar", en: "Rows to export", de: "Zu exportierende Zeilen", ru: "Строки для экспорта", ar: "الصفوف المراد تصديرها", es: "Filas a exportar", fr: "Lignes à exporter", az: "İxrac ediləcək sətirlər",
  },
  vxCsvScopeView: {
    tr: "Görünen satırlar (süzülmüş, sıralı): {n}", en: "Visible rows (filtered, sorted): {n}", de: "Sichtbare Zeilen (gefiltert, sortiert): {n}", ru: "Видимые строки (отфильтрованные, отсортированные): {n}", ar: "الصفوف الظاهرة (بعد التصفية والفرز): {n}", es: "Filas visibles (filtradas y ordenadas): {n}", fr: "Lignes visibles (filtrées, triées) : {n}", az: "Görünən sətirlər (süzülmüş, sıralanmış): {n}",
  },
  vxCsvScopeAll: {
    tr: "Tüm satırlar (dosyadaki sıra): {n}", en: "All rows (file order): {n}", de: "Alle Zeilen (Dateireihenfolge): {n}", ru: "Все строки (порядок файла): {n}", ar: "كل الصفوف (بترتيب الملف): {n}", es: "Todas las filas (orden del archivo): {n}", fr: "Toutes les lignes (ordre du fichier) : {n}", az: "Bütün sətirlər (fayl sırası): {n}",
  },
  vxCsvSaved: {
    tr: "Dosya kaydedildi ({n} satır).", en: "File saved ({n} rows).", de: "Datei gespeichert ({n} Zeilen).", ru: "Файл сохранён (строк: {n}).", ar: "تم حفظ الملف ({n} صفًا).", es: "Archivo guardado ({n} filas).", fr: "Fichier enregistré ({n} lignes).", az: "Fayl yadda saxlanıldı ({n} sətir).",
  },
  vxCsvFail: {
    tr: "Dosya kaydedilemedi.", en: "The file could not be saved.", de: "Die Datei konnte nicht gespeichert werden.", ru: "Не удалось сохранить файл.", ar: "تعذر حفظ الملف.", es: "No se pudo guardar el archivo.", fr: "Le fichier n'a pas pu être enregistré.", az: "Fayl yadda saxlanıla bilmədi.",
  },
  vxCsvNote: {
    tr: "= + - @ ile başlayan metin hücrelerinin başına ' eklenir (Excel formül enjeksiyonu önlemi); sayılar bozulmaz. Kayıt yeri senin seçtiğin konumdur.", en: "Text cells starting with = + - @ get a leading ' (protection against spreadsheet formula injection); numbers are left intact. The file goes where you choose.", de: "Textzellen, die mit = + - @ beginnen, erhalten ein vorangestelltes ' (Schutz vor Formelinjektion); Zahlen bleiben unverändert. Die Datei wird dort gespeichert, wo du es wählst.", ru: "К текстовым ячейкам, начинающимся с = + - @, добавляется ' (защита от инъекции формул); числа не меняются. Файл сохраняется туда, куда ты укажешь.", ar: "تُضاف علامة ' في بداية الخلايا النصية التي تبدأ بـ = + - @ (حماية من حقن الصيغ)؛ ولا تتغير الأرقام. يُحفظ الملف في المكان الذي تختاره.", es: "A las celdas de texto que empiezan por = + - @ se les antepone ' (protección contra inyección de fórmulas); los números no cambian. El archivo se guarda donde elijas.", fr: "Les cellules de texte commençant par = + - @ reçoivent un ' devant (protection contre l'injection de formules) ; les nombres restent intacts. Le fichier est enregistré où tu le choisis.", az: "= + - @ ilə başlayan mətn xanalarının əvvəlinə ' əlavə olunur (düstur inyeksiyasından qoruma); rəqəmlər dəyişmir. Fayl sənin seçdiyin yerə yazılır.",
  },
  vxJsGoto: {
    tr: "Yola git: $.a.b[3]", en: "Go to path: $.a.b[3]", de: "Zu Pfad springen: $.a.b[3]", ru: "Перейти к пути: $.a.b[3]", ar: "انتقل إلى المسار: $.a.b[3]", es: "Ir a la ruta: $.a.b[3]", fr: "Aller au chemin : $.a.b[3]", az: "Yola keç: $.a.b[3]",
  },
  vxJsGotoBad: {
    tr: "Yalnız anahtar ve sıra yolu desteklenir ($.a.b[3]); joker ve süzgeç yok.", en: "Only key and index paths are supported ($.a.b[3]); no wildcards or filters.", de: "Nur Schlüssel- und Indexpfade werden unterstützt ($.a.b[3]); keine Platzhalter oder Filter.", ru: "Поддерживаются только пути из ключей и индексов ($.a.b[3]); без подстановок и фильтров.", ar: "يُدعم مسار المفاتيح والفهارس فقط ($.a.b[3])؛ بلا رموز بدل أو مرشحات.", es: "Solo se admiten rutas de claves e índices ($.a.b[3]); sin comodines ni filtros.", fr: "Seuls les chemins de clés et d’index sont pris en charge ($.a.b[3]) ; pas de jokers ni de filtres.", az: "Yalnız açar və indeks yolu dəstəklənir ($.a.b[3]); joker və süzgəc yoxdur.",
  },
  vxJsGotoMiss: {
    tr: "Yol bulunamadı: {p}", en: "Path not found: {p}", de: "Pfad nicht gefunden: {p}", ru: "Путь не найден: {p}", ar: "المسار غير موجود: {p}", es: "Ruta no encontrada: {p}", fr: "Chemin introuvable : {p}", az: "Yol tapılmadı: {p}",
  },
  pqInfo: {
    tr: "{rows} satır · {groups} satır grubu · {size}", en: "{rows} rows · {groups} row groups · {size}", de: "{rows} Zeilen · {groups} Zeilengruppen · {size}", ru: "{rows} строк · {groups} групп строк · {size}", ar: "{rows} صف · {groups} مجموعة صفوف · {size}", es: "{rows} filas · {groups} grupos de filas · {size}", fr: "{rows} lignes · {groups} groupes de lignes · {size}", az: "{rows} sətir · {groups} sətir qrupu · {size}",
  },
  pqSchema: {
    tr: "Şema", en: "Schema", de: "Schema", ru: "Схема", ar: "المخطط", es: "Esquema", fr: "Schéma", az: "Sxem",
  },
  pqFirstRows: {
    tr: "İlk {n} satır (salt okunur)", en: "First {n} rows (read-only)", de: "Erste {n} Zeilen (schreibgeschützt)", ru: "Первые {n} строк (только чтение)", ar: "أول {n} صفًا (للقراءة فقط)", es: "Primeras {n} filas (solo lectura)", fr: "{n} premières lignes (lecture seule)", az: "İlk {n} sətir (yalnız oxumaq üçün)",
  },
  pqErrRead: {
    tr: "Parquet dosyası okunamadı.", en: "Could not read the Parquet file.", de: "Parquet-Datei konnte nicht gelesen werden.", ru: "Не удалось прочитать файл Parquet.", ar: "تعذّرت قراءة ملف Parquet.", es: "No se pudo leer el archivo Parquet.", fr: "Impossible de lire le fichier Parquet.", az: "Parquet faylı oxunmadı.",
  },
  pqErrBig: {
    tr: "Dosya 16 MB sınırını aşıyor; önizleme açılmaz.", en: "The file exceeds the 16 MB limit; no preview.", de: "Die Datei überschreitet 16 MB; keine Vorschau.", ru: "Файл больше 16 МБ; предпросмотр недоступен.", ar: "الملف يتجاوز 16 ميغابايت؛ لا معاينة.", es: "El archivo supera 16 MB; sin vista previa.", fr: "Le fichier dépasse 16 Mo ; pas d’aperçu.", az: "Fayl 16 MB-ı aşır; önizləmə yoxdur.",
  },
  pqErrCodec: {
    tr: "Satırlar okunamadı (sıkıştırma türü desteklenmiyor olabilir); şema yine de gösterilir.", en: "Rows could not be read (the compression codec may be unsupported); the schema is still shown.", de: "Zeilen konnten nicht gelesen werden (Kompression evtl. nicht unterstützt); das Schema wird trotzdem gezeigt.", ru: "Не удалось прочитать строки (возможно, кодек сжатия не поддерживается); схема показана.", ar: "تعذّرت قراءة الصفوف (قد لا يُدعم نوع الضغط)؛ يظل المخطط معروضًا.", es: "No se pudieron leer las filas (puede que la compresión no sea compatible); el esquema se muestra igualmente.", fr: "Lignes illisibles (compression peut-être non prise en charge) ; le schéma reste affiché.", az: "Sətirlər oxunmadı (sıxma növü dəstəklənməyə bilər); sxem yenə də göstərilir.",
  },
  vxJsFind: {
    tr: "Anahtar/değer ara", en: "Search keys/values", de: "Schlüssel/Werte suchen", ru: "Поиск по ключам/значениям", ar: "بحث في المفاتيح/القيم", es: "Buscar claves/valores", fr: "Rechercher clés/valeurs", az: "Açar/dəyər axtar",
  },
  vxJsFindRes: {
    tr: "{a}/{b} eşleşme", en: "{a}/{b} matches", de: "{a}/{b} Treffer", ru: "{a}/{b} совпадений", ar: "{a}/{b} تطابق", es: "{a}/{b} coincidencias", fr: "{a}/{b} résultats", az: "{a}/{b} uyğunluq",
  },
  vxJsFindNone: {
    tr: "Eşleşme yok ({n} öğe tarandı).", en: "No match ({n} items scanned).", de: "Kein Treffer ({n} Elemente durchsucht).", ru: "Нет совпадений (просмотрено: {n}).", ar: "لا تطابق (تم فحص {n} عنصر).", es: "Sin coincidencias ({n} elementos revisados).", fr: "Aucun résultat ({n} éléments parcourus).", az: "Uyğunluq yoxdur ({n} element yoxlandı).",
  },
  vxJsFindPart: {
    tr: "Arama sınırına ulaşıldı; sonuçlar eksik olabilir.", en: "Search limit reached; results may be incomplete.", de: "Suchlimit erreicht; Ergebnisse evtl. unvollständig.", ru: "Достигнут предел поиска; результаты могут быть неполными.", ar: "تم بلوغ حد البحث؛ قد تكون النتائج ناقصة.", es: "Límite de búsqueda alcanzado; los resultados pueden ser incompletos.", fr: "Limite de recherche atteinte ; résultats possiblement incomplets.", az: "Axtarış həddinə çatıldı; nəticələr natamam ola bilər.",
  },
  vxJsFindBusy: {
    tr: "Aranıyor…", en: "Searching…", de: "Suche läuft…", ru: "Поиск…", ar: "جارٍ البحث…", es: "Buscando…", fr: "Recherche…", az: "Axtarılır…",
  },
  vxJsFindPrev: {
    tr: "Önceki eşleşme", en: "Previous match", de: "Vorheriger Treffer", ru: "Предыдущее совпадение", ar: "التطابق السابق", es: "Coincidencia anterior", fr: "Résultat précédent", az: "Əvvəlki uyğunluq",
  },
  vxJsFindNext: {
    tr: "Sonraki eşleşme", en: "Next match", de: "Nächster Treffer", ru: "Следующее совпадение", ar: "التطابق التالي", es: "Siguiente coincidencia", fr: "Résultat suivant", az: "Növbəti uyğunluq",
  },
  castLoading: {
    tr: "Kayıt açılıyor…", en: "Opening recording…", de: "Aufnahme wird geöffnet…", ru: "Открытие записи…", ar: "جارٍ فتح التسجيل…", es: "Abriendo grabación…", fr: "Ouverture de l’enregistrement…", az: "Qeyd açılır…",
  },
  castErrRead: {
    tr: "Kayıt dosyası okunamadı ya da çok büyük (en çok 6 MB).", en: "The recording could not be read or is too large (6 MB max).", de: "Die Aufnahme konnte nicht gelesen werden oder ist zu groß (max. 6 MB).", ru: "Не удалось прочитать запись или она слишком большая (макс. 6 МБ).", ar: "تعذّرت قراءة التسجيل أو أنه كبير جدًا (6 م.ب كحد أقصى).", es: "No se pudo leer la grabación o es demasiado grande (máx. 6 MB).", fr: "Impossible de lire l’enregistrement ou il est trop volumineux (6 Mo max).", az: "Qeyd oxuna bilmədi və ya çox böyükdür (ən çox 6 MB).",
  },
  castErrFormat: {
    tr: "Bu dosya geçerli bir asciicast v2 kaydı değil ya da çıktı içermiyor.", en: "This is not a valid asciicast v2 recording or it has no output.", de: "Das ist keine gültige asciicast-v2-Aufnahme oder sie enthält keine Ausgabe.", ru: "Это не допустимая запись asciicast v2 или в ней нет вывода.", ar: "هذا ليس تسجيل asciicast v2 صالحًا أو لا يحتوي على مخرجات.", es: "No es una grabación asciicast v2 válida o no tiene salida.", fr: "Ce n’est pas un enregistrement asciicast v2 valide ou il n’a aucune sortie.", az: "Bu, etibarlı asciicast v2 qeydi deyil və ya çıxış yoxdur.",
  },
  castPlay: {
    tr: "Oynat", en: "Play", de: "Abspielen", ru: "Воспроизвести", ar: "تشغيل", es: "Reproducir", fr: "Lire", az: "Oynat",
  },
  castPause: {
    tr: "Duraklat", en: "Pause", de: "Pause", ru: "Пауза", ar: "إيقاف مؤقت", es: "Pausa", fr: "Pause", az: "Fasilə",
  },
  castRestart: {
    tr: "Başa sar", en: "Restart", de: "Von vorn", ru: "Сначала", ar: "من البداية", es: "Reiniciar", fr: "Recommencer", az: "Başa sar",
  },
  castSeek: {
    tr: "Kayıtta konum", en: "Position in recording", de: "Position in der Aufnahme", ru: "Позиция в записи", ar: "الموضع في التسجيل", es: "Posición en la grabación", fr: "Position dans l’enregistrement", az: "Qeyddə mövqe",
  },
  castSpeed: {
    tr: "Hız", en: "Speed", de: "Tempo", ru: "Скорость", ar: "السرعة", es: "Velocidad", fr: "Vitesse", az: "Sürət",
  },
  castSkipped: {
    tr: "{n} bozuk satır atlandı", en: "{n} bad line(s) skipped", de: "{n} fehlerhafte Zeile(n) übersprungen", ru: "Пропущено некорректных строк: {n}", ar: "تم تخطي {n} سطر تالف", es: "{n} línea(s) dañada(s) omitida(s)", fr: "{n} ligne(s) invalide(s) ignorée(s)", az: "{n} pozuq sətir keçildi",
  },
  cpuInfo: {
    tr: "Süre {ms} · {n} örnek · yalnız bu cihazda ayrıştırıldı", en: "Duration {ms} · {n} samples · parsed on this device only", de: "Dauer {ms} · {n} Samples · nur auf diesem Gerät ausgewertet", ru: "Длительность {ms} · {n} выборок · разобрано только на этом устройстве", ar: "المدة {ms} · {n} عينة · حُلّل على هذا الجهاز فقط", es: "Duración {ms} · {n} muestras · analizado solo en este dispositivo", fr: "Durée {ms} · {n} échantillons · analysé uniquement sur cet appareil", az: "Müddət {ms} · {n} nümunə · yalnız bu cihazda təhlil edildi",
  },
  cpuTop: {
    tr: "En pahalı işlevler (kendi süresine göre)", en: "Most expensive functions (by self time)", de: "Teuerste Funktionen (nach Eigenzeit)", ru: "Самые затратные функции (по собственному времени)", ar: "أكثر الدوال تكلفة (حسب الوقت الذاتي)", es: "Funciones más costosas (por tiempo propio)", fr: "Fonctions les plus coûteuses (temps propre)", az: "Ən bahalı funksiyalar (öz vaxtına görə)",
  },
  cpuColFn: {
    tr: "İşlev", en: "Function", de: "Funktion", ru: "Функция", ar: "الدالة", es: "Función", fr: "Fonction", az: "Funksiya",
  },
  cpuColSelf: {
    tr: "Kendi", en: "Self", de: "Eigen", ru: "Своё", ar: "ذاتي", es: "Propio", fr: "Propre", az: "Öz",
  },
  cpuColPct: {
    tr: "Pay", en: "Share", de: "Anteil", ru: "Доля", ar: "النسبة", es: "Cuota", fr: "Part", az: "Pay",
  },
  cpuColTotal: {
    tr: "Toplam", en: "Total", de: "Gesamt", ru: "Всего", ar: "الإجمالي", es: "Total", fr: "Total", az: "Cəmi",
  },
  cpuColWhere: {
    tr: "Konum", en: "Location", de: "Ort", ru: "Место", ar: "الموقع", es: "Ubicación", fr: "Emplacement", az: "Yer",
  },
  cpuHintHot: {
    tr: "Tek bir işlev sürenin dörtte birinden fazlasını kendi başına harcıyor: önce onu incele.", en: "One function spends over a quarter of the time on its own: look at it first.", de: "Eine Funktion braucht allein über ein Viertel der Zeit: zuerst prüfen.", ru: "Одна функция сама тратит более четверти времени: начните с неё.", ar: "دالة واحدة تستهلك وحدها أكثر من ربع الوقت: ابدأ بها.", es: "Una función gasta por sí sola más de un cuarto del tiempo: empieza por ella.", fr: "Une seule fonction consomme plus d’un quart du temps : commencez par elle.", az: "Bir funksiya tək başına vaxtın dörddə birindən çoxunu aparır: əvvəlcə ona bax.",
  },
  cpuHintGc: {
    tr: "Çöp toplama sürenin %10'undan fazlasını alıyor: gereksiz nesne/dizi oluşturmayı azalt.", en: "Garbage collection takes over 10% of the time: reduce needless object/array allocation.", de: "Garbage Collection braucht über 10 % der Zeit: unnötige Objekt-/Array-Erzeugung reduzieren.", ru: "Сборка мусора занимает более 10% времени: уменьшите лишние создания объектов/массивов.", ar: "جمع المهملات يستهلك أكثر من 10% من الوقت: قلّل إنشاء الكائنات/المصفوفات غير الضرورية.", es: "La recolección de basura consume más del 10 % del tiempo: reduce la creación innecesaria de objetos/arreglos.", fr: "Le ramasse-miettes prend plus de 10 % du temps : réduisez les allocations inutiles.", az: "Zibil yığımı vaxtın 10%-indən çoxunu alır: lazımsız obyekt/massiv yaratmağı azalt.",
  },
  cpuHintIdle: {
    tr: "Sürenin çoğu boşta geçmiş: darboğaz CPU değil, G/Ç ya da bekleme olabilir.", en: "Most of the time was idle: the bottleneck may be I/O or waiting, not CPU.", de: "Die meiste Zeit war Leerlauf: Engpass eher I/O oder Warten als CPU.", ru: "Большую часть времени простой: узкое место, вероятно, ввод-вывод или ожидание, а не CPU.", ar: "معظم الوقت كان خاملاً: قد يكون عنق الزجاجة الإدخال/الإخراج أو الانتظار لا المعالج.", es: "Casi todo el tiempo estuvo inactivo: el cuello de botella puede ser E/S o espera, no CPU.", fr: "Le plus souvent inactif : le goulot est peut-être l’E/S ou l’attente, pas le CPU.", az: "Vaxtın çoxu boş keçib: problem CPU yox, giriş/çıxış və ya gözləmə ola bilər.",
  },
  cpuHintDep: {
    tr: "Önde gelen işlevlerden biri bir bağımlılıkta (node_modules): kullanımını ya da sürümünü gözden geçir.", en: "A top function lives in a dependency (node_modules): review how it is used or its version.", de: "Eine Top-Funktion liegt in einer Abhängigkeit (node_modules): Nutzung oder Version prüfen.", ru: "Одна из главных функций находится в зависимости (node_modules): проверьте использование или версию.", ar: "إحدى أبرز الدوال في اعتمادية (node_modules): راجع استخدامها أو إصدارها.", es: "Una de las funciones principales está en una dependencia (node_modules): revisa su uso o versión.", fr: "Une fonction en tête vient d’une dépendance (node_modules) : revoyez son usage ou sa version.", az: "Aparıcı funksiyalardan biri asılılıqdadır (node_modules): istifadəsinə və ya versiyasına bax.",
  },
  cpuHintWide: {
    tr: "Bir işlev toplamın yarısından fazlasını kapsıyor ama kendisi az harcıyor: asıl maliyet çağırdığı işlevlerde.", en: "A function covers over half the total but spends little itself: the real cost is in what it calls.", de: "Eine Funktion deckt über die Hälfte ab, braucht selbst aber wenig: die Kosten liegen in ihren Aufrufen.", ru: "Функция охватывает более половины общего времени, но сама тратит мало: основная стоимость в вызываемых ею функциях.", ar: "دالة تغطي أكثر من نصف الإجمالي لكنها تستهلك القليل بنفسها: التكلفة الحقيقية فيما تستدعيه.", es: "Una función cubre más de la mitad del total pero gasta poco por sí misma: el coste real está en lo que llama.", fr: "Une fonction couvre plus de la moitié du total mais consomme peu elle-même : le vrai coût est dans ses appels.", az: "Bir funksiya cəminin yarısından çoxunu əhatə edir, özü isə az sərf edir: əsl xərc çağırdıqlarındadır.",
  },
  cpuTruncated: {
    tr: "Profil çok büyük: yalnız bir kısmı işlendi.", en: "The profile is very large: only part of it was processed.", de: "Das Profil ist sehr groß: nur ein Teil wurde verarbeitet.", ru: "Профиль очень большой: обработана только часть.", ar: "الملف كبير جداً: عولج جزء منه فقط.", es: "El perfil es muy grande: solo se procesó una parte.", fr: "Le profil est très volumineux : seule une partie a été traitée.", az: "Profil çox böyükdür: yalnız bir hissəsi işlənib.",
  },
  cpuErrRead: {
    tr: "Profil dosyası okunamadı ya da çok büyük (24 MB üstü).", en: "The profile file could not be read or is too large (over 24 MB).", de: "Die Profildatei konnte nicht gelesen werden oder ist zu groß (über 24 MB).", ru: "Не удалось прочитать файл профиля или он слишком велик (более 24 МБ).", ar: "تعذّرت قراءة ملف الملف الشخصي أو أنه كبير جداً (أكثر من 24 ميغابايت).", es: "No se pudo leer el archivo de perfil o es demasiado grande (más de 24 MB).", fr: "Le fichier de profil est illisible ou trop volumineux (plus de 24 Mo).", az: "Profil faylı oxuna bilmədi və ya çox böyükdür (24 MB-dan çox).",
  },
  cpuErrFormat: {
    tr: "Bu bir CPU profili (.cpuprofile) gibi görünmüyor.", en: "This does not look like a CPU profile (.cpuprofile).", de: "Das sieht nicht wie ein CPU-Profil (.cpuprofile) aus.", ru: "Это не похоже на профиль CPU (.cpuprofile).", ar: "لا يبدو أنه ملف أداء المعالج (.cpuprofile).", es: "Esto no parece un perfil de CPU (.cpuprofile).", fr: "Cela ne ressemble pas à un profil CPU (.cpuprofile).", az: "Bu CPU profilinə (.cpuprofile) oxşamır.",
  },
} satisfies Record<string, Dict>;

export type VxTextKey = keyof typeof VIEWEXTRA_TEXT;

registerTexts(VIEWEXTRA_TEXT);
