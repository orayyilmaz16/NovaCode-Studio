// Git paneli ve terminal eklemeleri (8 dil): dal karşılaştırma, commit şablonu, terminalde arama. Kural: docs/brain/actions/git-github.md, terminal.md
// Modül yüklenince kendini t() kaydına ekler; kullanan bileşenler bu dosyayı içe aktarmalıdır.
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const GX_TEXT = {
  gxTemplate: {
    tr: "Commit türü ve şablon", en: "Commit type and template", de: "Commit-Typ und Vorlage", ru: "Тип коммита и шаблон", ar: "نوع الإيداع والقالب", es: "Tipo de commit y plantilla", fr: "Type de commit et modèle", az: "Commit növü və şablon",
  },
  gxTemplateProject: {
    tr: "Projenin commit şablonunu ekle", en: "Insert the project's commit template", de: "Commit-Vorlage des Projekts einfügen", ru: "Вставить шаблон коммита проекта", ar: "إدراج قالب الإيداع الخاص بالمشروع", es: "Insertar la plantilla de commit del proyecto", fr: "Insérer le modèle de commit du projet", az: "Layihənin commit şablonunu əlavə et",
  },
  gxTemplateNone: {
    tr: "Bu depoda commit.template ayarı yok", en: "This repository has no commit.template setting", de: "Dieses Repository hat keine commit.template-Einstellung", ru: "В этом репозитории не задан commit.template", ar: "لا يوجد إعداد commit.template في هذا المستودع", es: "Este repositorio no tiene commit.template", fr: "Ce dépôt n'a pas de réglage commit.template", az: "Bu depoda commit.template ayarı yoxdur",
  },
  gxTypeFeat: {
    tr: "feat: yeni özellik", en: "feat: new feature", de: "feat: neue Funktion", ru: "feat: новая функция", ar: "feat: ميزة جديدة", es: "feat: nueva función", fr: "feat : nouvelle fonctionnalité", az: "feat: yeni xüsusiyyət",
  },
  gxTypeFix: {
    tr: "fix: hata düzeltme", en: "fix: bug fix", de: "fix: Fehlerbehebung", ru: "fix: исправление ошибки", ar: "fix: إصلاح خلل", es: "fix: corrección de error", fr: "fix : correction de bogue", az: "fix: xəta düzəlişi",
  },
  gxTypeDocs: {
    tr: "docs: belge değişikliği", en: "docs: documentation", de: "docs: Dokumentation", ru: "docs: документация", ar: "docs: التوثيق", es: "docs: documentación", fr: "docs : documentation", az: "docs: sənədləşdirmə",
  },
  gxTypeStyle: {
    tr: "style: biçim (davranış değişmez)", en: "style: formatting (no behavior change)", de: "style: Formatierung (kein Verhalten)", ru: "style: форматирование (без изменения поведения)", ar: "style: تنسيق (بلا تغيير في السلوك)", es: "style: formato (sin cambio de comportamiento)", fr: "style : mise en forme (sans changement de comportement)", az: "style: format (davranış dəyişmir)",
  },
  gxTypeRefactor: {
    tr: "refactor: yeniden düzenleme", en: "refactor: code restructuring", de: "refactor: Umstrukturierung", ru: "refactor: рефакторинг", ar: "refactor: إعادة هيكلة", es: "refactor: reestructuración", fr: "refactor : restructuration", az: "refactor: yenidən qurma",
  },
  gxTypePerf: {
    tr: "perf: performans", en: "perf: performance", de: "perf: Leistung", ru: "perf: производительность", ar: "perf: الأداء", es: "perf: rendimiento", fr: "perf : performance", az: "perf: performans",
  },
  gxTypeTest: {
    tr: "test: test ekleme/düzeltme", en: "test: add or fix tests", de: "test: Tests hinzufügen/korrigieren", ru: "test: добавление/правка тестов", ar: "test: إضافة أو إصلاح الاختبارات", es: "test: añadir o corregir pruebas", fr: "test : ajout ou correction de tests", az: "test: test əlavə et/düzəlt",
  },
  gxTypeBuild: {
    tr: "build: derleme ve bağımlılıklar", en: "build: build system and dependencies", de: "build: Build und Abhängigkeiten", ru: "build: сборка и зависимости", ar: "build: البناء والاعتماديات", es: "build: compilación y dependencias", fr: "build : compilation et dépendances", az: "build: yığma və asılılıqlar",
  },
  gxTypeCi: {
    tr: "ci: sürekli tümleştirme", en: "ci: continuous integration", de: "ci: kontinuierliche Integration", ru: "ci: непрерывная интеграция", ar: "ci: التكامل المستمر", es: "ci: integración continua", fr: "ci : intégration continue", az: "ci: fasiləsiz inteqrasiya",
  },
  gxTypeChore: {
    tr: "chore: bakım işi", en: "chore: maintenance", de: "chore: Wartung", ru: "chore: обслуживание", ar: "chore: صيانة", es: "chore: mantenimiento", fr: "chore : maintenance", az: "chore: texniki xidmət",
  },
  gxTypeRevert: {
    tr: "revert: geri alma", en: "revert: revert a change", de: "revert: Änderung zurücknehmen", ru: "revert: откат изменения", ar: "revert: التراجع عن تغيير", es: "revert: revertir un cambio", fr: "revert : annuler un changement", az: "revert: dəyişikliyi geri qaytar",
  },
  gxCompareTitle: {
    tr: "Dal karşılaştır", en: "Compare branches", de: "Branches vergleichen", ru: "Сравнить ветки", ar: "مقارنة الفروع", es: "Comparar ramas", fr: "Comparer les branches", az: "Budaqları müqayisə et",
  },
  gxCompareBase: {
    tr: "Temel dal", en: "Base", de: "Basis", ru: "Основа", ar: "الأساس", es: "Base", fr: "Base", az: "Əsas budaq",
  },
  gxCompareHead: {
    tr: "Karşılaştırılan", en: "Compare", de: "Vergleich", ru: "Сравниваемая", ar: "المقارَن", es: "Comparar", fr: "Comparée", az: "Müqayisə olunan",
  },
  gxCompareSwap: {
    tr: "Tarafları değiştir", en: "Swap sides", de: "Seiten tauschen", ru: "Поменять местами", ar: "تبديل الطرفين", es: "Intercambiar lados", fr: "Inverser les côtés", az: "Tərəfləri dəyiş",
  },
  gxCompareClose: {
    tr: "Karşılaştırmayı kapat", en: "Close comparison", de: "Vergleich schließen", ru: "Закрыть сравнение", ar: "إغلاق المقارنة", es: "Cerrar comparación", fr: "Fermer la comparaison", az: "Müqayisəni bağla",
  },
  gxCompareAhead: {
    tr: "{n} commit önde", en: "{n} ahead", de: "{n} voraus", ru: "впереди на {n}", ar: "متقدم بـ {n}", es: "{n} por delante", fr: "{n} en avance", az: "{n} irəlidə",
  },
  gxCompareBehind: {
    tr: "{n} commit geride", en: "{n} behind", de: "{n} zurück", ru: "позади на {n}", ar: "متأخر بـ {n}", es: "{n} por detrás", fr: "{n} en retard", az: "{n} geridə",
  },
  gxCompareSame: {
    tr: "İki dal aynı noktada", en: "Both refs point to the same commit", de: "Beide zeigen auf denselben Commit", ru: "Обе ветки указывают на один коммит", ar: "كلاهما يشير إلى الإيداع نفسه", es: "Ambas apuntan al mismo commit", fr: "Les deux pointent vers le même commit", az: "Hər ikisi eyni commit-dədir",
  },
  gxCompareCommits: {
    tr: "Karşılaştırılanda olup temelde olmayan commit'ler", en: "Commits only in the compared branch", de: "Commits nur im verglichenen Branch", ru: "Коммиты только в сравниваемой ветке", ar: "إيداعات موجودة في الفرع المقارَن فقط", es: "Commits solo en la rama comparada", fr: "Commits présents uniquement dans la branche comparée", az: "Yalnız müqayisə olunan budaqdakı commit-lər",
  },
  gxCompareFiles: {
    tr: "Ortak atadan beri değişen dosyalar", en: "Files changed since the common ancestor", de: "Seit dem gemeinsamen Vorfahren geänderte Dateien", ru: "Файлы, изменённые с общего предка", ar: "الملفات المتغيرة منذ السلف المشترك", es: "Archivos cambiados desde el ancestro común", fr: "Fichiers modifiés depuis l'ancêtre commun", az: "Ortaq əcdaddan bəri dəyişən fayllar",
  },
  gxCompareNoFiles: {
    tr: "Dosya farkı yok", en: "No file differences", de: "Keine Dateiunterschiede", ru: "Различий в файлах нет", ar: "لا توجد فروقات في الملفات", es: "Sin diferencias de archivos", fr: "Aucune différence de fichier", az: "Fayl fərqi yoxdur",
  },
  gxCompareTruncated: {
    tr: "İlk {n} satır gösteriliyor", en: "Showing the first {n}", de: "Die ersten {n} werden angezeigt", ru: "Показаны первые {n}", ar: "عرض أول {n}", es: "Se muestran los primeros {n}", fr: "Affichage des {n} premiers", az: "İlk {n} göstərilir",
  },
  gxCompareError: {
    tr: "Karşılaştırılamadı: dallardan biri bulunamadı", en: "Could not compare: a branch was not found", de: "Vergleich nicht möglich: ein Branch fehlt", ru: "Не удалось сравнить: ветка не найдена", ar: "تعذّرت المقارنة: لم يُعثر على أحد الفروع", es: "No se pudo comparar: falta una rama", fr: "Comparaison impossible : une branche est introuvable", az: "Müqayisə alınmadı: budaqlardan biri tapılmadı",
  },
  gxCompareDiffTitle: {
    tr: "{n} ({b} … {h})", en: "{n} ({b} … {h})", de: "{n} ({b} … {h})", ru: "{n} ({b} … {h})", ar: "{n} ({b} … {h})", es: "{n} ({b} … {h})", fr: "{n} ({b} … {h})", az: "{n} ({b} … {h})",
  },
  gxRefBranches: {
    tr: "Dallar", en: "Branches", de: "Branches", ru: "Ветки", ar: "الفروع", es: "Ramas", fr: "Branches", az: "Budaqlar",
  },
  gxRefRemotes: {
    tr: "Uzak dallar", en: "Remote branches", de: "Remote-Branches", ru: "Удалённые ветки", ar: "الفروع البعيدة", es: "Ramas remotas", fr: "Branches distantes", az: "Uzaq budaqlar",
  },
  gxRefTags: {
    tr: "Etiketler", en: "Tags", de: "Tags", ru: "Теги", ar: "الوسوم", es: "Etiquetas", fr: "Étiquettes", az: "Etiketlər",
  },
  gxFindLabel: {
    tr: "Terminalde ara", en: "Search in terminal", de: "Im Terminal suchen", ru: "Поиск в терминале", ar: "البحث في الطرفية", es: "Buscar en el terminal", fr: "Rechercher dans le terminal", az: "Terminalda axtar",
  },
  gxFindPlaceholder: {
    tr: "Ara", en: "Find", de: "Suchen", ru: "Найти", ar: "بحث", es: "Buscar", fr: "Rechercher", az: "Axtar",
  },
  gxFindCase: {
    tr: "Büyük/küçük harfe duyarlı", en: "Match case", de: "Groß-/Kleinschreibung", ru: "Учитывать регистр", ar: "مطابقة حالة الأحرف", es: "Coincidir mayúsculas", fr: "Respecter la casse", az: "Böyük/kiçik hərfə həssas",
  },
  gxFindRegex: {
    tr: "Düzenli ifade", en: "Regular expression", de: "Regulärer Ausdruck", ru: "Регулярное выражение", ar: "تعبير نمطي", es: "Expresión regular", fr: "Expression régulière", az: "Requlyar ifadə",
  },
  gxFindPrev: {
    tr: "Önceki sonuç (Shift+Enter)", en: "Previous match (Shift+Enter)", de: "Vorheriger Treffer (Umschalt+Eingabe)", ru: "Предыдущее совпадение (Shift+Enter)", ar: "النتيجة السابقة (Shift+Enter)", es: "Coincidencia anterior (Mayús+Intro)", fr: "Résultat précédent (Maj+Entrée)", az: "Əvvəlki nəticə (Shift+Enter)",
  },
  gxFindNext: {
    tr: "Sonraki sonuç (Enter)", en: "Next match (Enter)", de: "Nächster Treffer (Eingabe)", ru: "Следующее совпадение (Enter)", ar: "النتيجة التالية (Enter)", es: "Siguiente coincidencia (Intro)", fr: "Résultat suivant (Entrée)", az: "Növbəti nəticə (Enter)",
  },
  gxFindClose: {
    tr: "Aramayı kapat (Esc)", en: "Close search (Esc)", de: "Suche schließen (Esc)", ru: "Закрыть поиск (Esc)", ar: "إغلاق البحث (Esc)", es: "Cerrar búsqueda (Esc)", fr: "Fermer la recherche (Échap)", az: "Axtarışı bağla (Esc)",
  },
  gxFindNone: {
    tr: "Sonuç yok", en: "No results", de: "Keine Treffer", ru: "Нет результатов", ar: "لا نتائج", es: "Sin resultados", fr: "Aucun résultat", az: "Nəticə yoxdur",
  },
  gxFindBadRegex: {
    tr: "Geçersiz ifade", en: "Invalid expression", de: "Ungültiger Ausdruck", ru: "Недопустимое выражение", ar: "تعبير غير صالح", es: "Expresión no válida", fr: "Expression invalide", az: "Yanlış ifadə",
  },
} satisfies Record<string, Dict>;

export type GxTextKey = keyof typeof GX_TEXT;

registerTexts(GX_TEXT);
