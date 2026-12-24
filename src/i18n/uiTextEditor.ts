// Editör araçları arayüz metinleri (8 dil): sekme bağlam menüsü, girinti göstergesi menüsü, satır/metin dönüştürme komutları.
// Modül yüklenince kendini t() kaydına ekler; kullanan dosyalar bu dosyayı içe aktarmalıdır.
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const EDITOR_TEXT = {
  // Sekme bağlam menüsü
  edxTabMenu: {
    tr: "Sekme menüsü", en: "Tab menu", de: "Tab-Menü", ru: "Меню вкладки", ar: "قائمة علامة التبويب", es: "Menú de la pestaña", fr: "Menu de l'onglet", az: "Sekmə menyusu",
  },
  edxCloseOthers: {
    tr: "Diğerlerini kapat", en: "Close others", de: "Andere schließen", ru: "Закрыть остальные", ar: "إغلاق الأخرى", es: "Cerrar las demás", fr: "Fermer les autres", az: "Digərlərini bağla",
  },
  edxCloseRight: {
    tr: "Sağdakileri kapat", en: "Close to the right", de: "Rechts schließen", ru: "Закрыть справа", ar: "إغلاق التي على اليمين", es: "Cerrar a la derecha", fr: "Fermer à droite", az: "Sağdakıları bağla",
  },
  edxCloseSaved: {
    tr: "Kaydedilenleri kapat", en: "Close saved", de: "Gespeicherte schließen", ru: "Закрыть сохранённые", ar: "إغلاق المحفوظة", es: "Cerrar guardadas", fr: "Fermer les enregistrés", az: "Saxlanılanları bağla",
  },
  edxNoClosable: {
    tr: "Kapatılacak sekme yok (sabitlenmiş ve kaydedilmemiş sekmeler atlanır)",
    en: "No tabs to close (pinned and unsaved tabs are skipped)",
    de: "Keine Tabs zum Schließen (angeheftete und ungespeicherte Tabs werden übersprungen)",
    ru: "Нет вкладок для закрытия (закреплённые и несохранённые пропускаются)",
    ar: "لا توجد علامات تبويب للإغلاق (تُتجاهل المثبّتة وغير المحفوظة)",
    es: "No hay pestañas que cerrar (se omiten las fijadas y las sin guardar)",
    fr: "Aucun onglet à fermer (les onglets épinglés et non enregistrés sont ignorés)",
    az: "Bağlanacaq sekmə yoxdur (sabitlənmiş və saxlanılmamış sekmələr atlanır)",
  },
  // Girinti göstergesi
  edxIndSpaces: {
    tr: "Boşluklar: {n}", en: "Spaces: {n}", de: "Leerzeichen: {n}", ru: "Пробелы: {n}", ar: "المسافات: {n}", es: "Espacios: {n}", fr: "Espaces : {n}", az: "Boşluqlar: {n}",
  },
  edxIndTabs: {
    tr: "Sekme boyutu: {n}", en: "Tab size: {n}", de: "Tab-Größe: {n}", ru: "Размер табуляции: {n}", ar: "حجم التبويب: {n}", es: "Tamaño de tabulación: {n}", fr: "Taille de tabulation : {n}", az: "Tab ölçüsü: {n}",
  },
  edxIndTip: {
    tr: "Girintiyi seç: {k}", en: "Select indentation: {k}", de: "Einzug wählen: {k}", ru: "Выбрать отступ: {k}", ar: "اختيار المسافة البادئة: {k}", es: "Elegir sangría: {k}", fr: "Choisir l'indentation : {k}", az: "Girintini seç: {k}",
  },
  edxIndUseSpaces: {
    tr: "Girintide boşluk kullan", en: "Indent using spaces", de: "Einzug mit Leerzeichen", ru: "Отступ пробелами", ar: "المسافة البادئة بمسافات", es: "Sangría con espacios", fr: "Indenter avec des espaces", az: "Girintidə boşluq işlət",
  },
  edxIndUseTabs: {
    tr: "Girintide sekme kullan", en: "Indent using tabs", de: "Einzug mit Tabulatoren", ru: "Отступ табуляцией", ar: "المسافة البادئة بعلامات تبويب", es: "Sangría con tabulaciones", fr: "Indenter avec des tabulations", az: "Girintidə tab işlət",
  },
  edxIndWidth: {
    tr: "Girinti genişliği: {n}", en: "Indent width: {n}", de: "Einzugsbreite: {n}", ru: "Ширина отступа: {n}", ar: "عرض المسافة البادئة: {n}", es: "Ancho de sangría: {n}", fr: "Largeur d'indentation : {n}", az: "Girinti eni: {n}",
  },
  edxIndToSpaces: {
    tr: "Girintiyi boşluğa çevir", en: "Convert indentation to spaces", de: "Einzug in Leerzeichen umwandeln", ru: "Преобразовать отступы в пробелы", ar: "تحويل المسافة البادئة إلى مسافات", es: "Convertir sangría en espacios", fr: "Convertir l'indentation en espaces", az: "Girintini boşluğa çevir",
  },
  edxIndToTabs: {
    tr: "Girintiyi sekmeye çevir", en: "Convert indentation to tabs", de: "Einzug in Tabulatoren umwandeln", ru: "Преобразовать отступы в табуляцию", ar: "تحويل المسافة البادئة إلى علامات تبويب", es: "Convertir sangría en tabulaciones", fr: "Convertir l'indentation en tabulations", az: "Girintini taba çevir",
  },
  edxIndDetect: {
    tr: "Girintiyi dosyadan algıla", en: "Detect indentation from file", de: "Einzug aus Datei erkennen", ru: "Определить отступ по файлу", ar: "اكتشاف المسافة البادئة من الملف", es: "Detectar sangría del archivo", fr: "Détecter l'indentation du fichier", az: "Girintini fayldan aşkarla",
  },
  // Satır ve metin dönüştürme komutları (komut paleti)
  edxCmdSortAsc: {
    tr: "Satırları sırala (A→Z)", en: "Sort lines (A→Z)", de: "Zeilen sortieren (A→Z)", ru: "Сортировать строки (А→Я)", ar: "فرز الأسطر (أ→ي)", es: "Ordenar líneas (A→Z)", fr: "Trier les lignes (A→Z)", az: "Sətirləri sırala (A→Z)",
  },
  edxCmdSortDesc: {
    tr: "Satırları sırala (Z→A)", en: "Sort lines (Z→A)", de: "Zeilen sortieren (Z→A)", ru: "Сортировать строки (Я→А)", ar: "فرز الأسطر (ي→أ)", es: "Ordenar líneas (Z→A)", fr: "Trier les lignes (Z→A)", az: "Sətirləri sırala (Z→A)",
  },
  edxCmdUnique: {
    tr: "Yinelenen satırları sil", en: "Remove duplicate lines", de: "Doppelte Zeilen entfernen", ru: "Удалить повторяющиеся строки", ar: "حذف الأسطر المكررة", es: "Eliminar líneas duplicadas", fr: "Supprimer les lignes en double", az: "Təkrarlanan sətirləri sil",
  },
  edxCmdReverse: {
    tr: "Satırların sırasını ters çevir", en: "Reverse line order", de: "Zeilenreihenfolge umkehren", ru: "Изменить порядок строк на обратный", ar: "عكس ترتيب الأسطر", es: "Invertir el orden de las líneas", fr: "Inverser l'ordre des lignes", az: "Sətirlərin sırasını tərsinə çevir",
  },
  edxCmdBlank: {
    tr: "Boş satırları sil", en: "Remove blank lines", de: "Leerzeilen entfernen", ru: "Удалить пустые строки", ar: "حذف الأسطر الفارغة", es: "Eliminar líneas en blanco", fr: "Supprimer les lignes vides", az: "Boş sətirləri sil",
  },
  edxCmdUpper: {
    tr: "BÜYÜK HARFE çevir", en: "Transform to UPPERCASE", de: "In GROẞBUCHSTABEN umwandeln", ru: "Преобразовать в ВЕРХНИЙ РЕГИСТР", ar: "تحويل إلى أحرف كبيرة", es: "Transformar a MAYÚSCULAS", fr: "Transformer en MAJUSCULES", az: "BÖYÜK hərfə çevir",
  },
  edxCmdLower: {
    tr: "küçük harfe çevir", en: "Transform to lowercase", de: "In Kleinbuchstaben umwandeln", ru: "Преобразовать в нижний регистр", ar: "تحويل إلى أحرف صغيرة", es: "Transformar a minúsculas", fr: "Transformer en minuscules", az: "kiçik hərfə çevir",
  },
  edxCmdTitle: {
    tr: "Her Kelimenin İlk Harfini Büyüt", en: "Transform to Title Case", de: "In Titelschreibweise umwandeln", ru: "Каждое Слово С Заглавной", ar: "تحويل إلى أول حرف كبير لكل كلمة", es: "Transformar a Tipo Título", fr: "Transformer en Casse Titre", az: "Hər Sözün İlk Hərfini Böyüt",
  },
  edxCmdCamel: {
    tr: "camelCase'e çevir", en: "Transform to camelCase", de: "In camelCase umwandeln", ru: "Преобразовать в camelCase", ar: "تحويل إلى camelCase", es: "Transformar a camelCase", fr: "Transformer en camelCase", az: "camelCase-ə çevir",
  },
  edxCmdPascal: {
    tr: "PascalCase'e çevir", en: "Transform to PascalCase", de: "In PascalCase umwandeln", ru: "Преобразовать в PascalCase", ar: "تحويل إلى PascalCase", es: "Transformar a PascalCase", fr: "Transformer en PascalCase", az: "PascalCase-ə çevir",
  },
  edxCmdSnake: {
    tr: "snake_case'e çevir", en: "Transform to snake_case", de: "In snake_case umwandeln", ru: "Преобразовать в snake_case", ar: "تحويل إلى snake_case", es: "Transformar a snake_case", fr: "Transformer en snake_case", az: "snake_case-ə çevir",
  },
  edxCmdKebab: {
    tr: "kebab-case'e çevir", en: "Transform to kebab-case", de: "In kebab-case umwandeln", ru: "Преобразовать в kebab-case", ar: "تحويل إلى kebab-case", es: "Transformar a kebab-case", fr: "Transformer en kebab-case", az: "kebab-case-ə çevir",
  },
  edxCmdConstant: {
    tr: "SABIT_ADI biçimine çevir", en: "Transform to CONSTANT_CASE", de: "In CONSTANT_CASE umwandeln", ru: "Преобразовать в CONSTANT_CASE", ar: "تحويل إلى CONSTANT_CASE", es: "Transformar a CONSTANT_CASE", fr: "Transformer en CONSTANT_CASE", az: "CONSTANT_CASE-ə çevir",
  },
  bcSymbols: {
    tr: "Dosyadaki simgelere git", en: "Go to symbol in file", de: "Zu Symbol in Datei springen", ru: "Перейти к символу в файле", ar: "الانتقال إلى رمز في الملف", es: "Ir a símbolo en el archivo", fr: "Aller au symbole du fichier", az: "Fayldakı simvola keç",
  },
  bcFolder: {
    tr: "{name} klasörünün içeriği", en: "Contents of folder {name}", de: "Inhalt des Ordners {name}", ru: "Содержимое папки {name}", ar: "محتويات المجلد {name}", es: "Contenido de la carpeta {name}", fr: "Contenu du dossier {name}", az: "{name} qovluğunun məzmunu",
  },
  bcMore: {
    tr: "… {n} öğe daha", en: "… {n} more", de: "… {n} weitere", ru: "… ещё {n}", ar: "… و{n} أخرى", es: "… {n} más", fr: "… {n} de plus", az: "… daha {n}",
  },
  bcEmpty: {
    tr: "(boş klasör)", en: "(empty folder)", de: "(leerer Ordner)", ru: "(пустая папка)", ar: "(مجلد فارغ)", es: "(carpeta vacía)", fr: "(dossier vide)", az: "(boş qovluq)",
  },
  portsPreview: {
    tr: "Uygulama içi önizlemede aç", en: "Open in the in-app preview", de: "In der App-Vorschau öffnen", ru: "Открыть во встроенном предпросмотре", ar: "فتح في المعاينة داخل التطبيق", es: "Abrir en la vista previa de la app", fr: "Ouvrir dans l’aperçu intégré", az: "Tətbiqdaxili önizləmədə aç",
  },
} satisfies Record<string, Dict>;

export type EditorTextKey = keyof typeof EDITOR_TEXT;

registerTexts(EDITOR_TEXT);
