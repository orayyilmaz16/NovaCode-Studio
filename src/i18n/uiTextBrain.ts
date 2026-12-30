// Proje beyni not gezgini metinleri (8 dil): salt okunur, yerel, hiçbir veri gönderilmez.
// Modül yüklenince kendini t() kaydına ekler; kullanan bileşenler bu dosyayı içe aktarmalıdır.
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const BRAIN_TEXT = {
  cmdBrain: {
    tr: "Proje beyni: not gezgini", en: "Project brain: note browser", de: "Projekt-Gehirn: Notizbrowser", ru: "Память проекта: обозреватель заметок", ar: "دماغ المشروع: متصفح الملاحظات", es: "Cerebro del proyecto: explorador de notas", fr: "Cerveau du projet : navigateur de notes", az: "Layihə beyni: qeyd gəzgini",
  },
  brTitle: {
    tr: "Proje beyni", en: "Project brain", de: "Projekt-Gehirn", ru: "Память проекта", ar: "دماغ المشروع", es: "Cerebro del proyecto", fr: "Cerveau du projet", az: "Layihə beyni",
  },
  brLocalNote: {
    tr: "Salt okunur. Notlar yalnız bu bilgisayarda açılır, hiçbir yere gönderilmez.", en: "Read-only. Notes open on this computer only and are never sent anywhere.", de: "Nur lesbar. Notizen werden nur auf diesem Computer geöffnet und nirgendwohin gesendet.", ru: "Только чтение. Заметки открываются только на этом компьютере и никуда не отправляются.", ar: "للقراءة فقط. تُفتح الملاحظات على هذا الجهاز فقط ولا تُرسل إلى أي مكان.", es: "Solo lectura. Las notas se abren solo en este equipo y no se envían a ningún sitio.", fr: "Lecture seule. Les notes s'ouvrent uniquement sur cet ordinateur et ne sont envoyées nulle part.", az: "Yalnız oxunur. Qeydlər yalnız bu kompüterdə açılır, heç yerə göndərilmir.",
  },
  brSearch: {
    tr: "Not ara…", en: "Search notes…", de: "Notizen suchen…", ru: "Поиск заметок…", ar: "ابحث في الملاحظات…", es: "Buscar notas…", fr: "Rechercher des notes…", az: "Qeydlərdə axtar…",
  },
  brNone: {
    tr: "Eşleşen not yok.", en: "No matching notes.", de: "Keine passenden Notizen.", ru: "Подходящих заметок нет.", ar: "لا توجد ملاحظات مطابقة.", es: "No hay notas coincidentes.", fr: "Aucune note correspondante.", az: "Uyğun qeyd yoxdur.",
  },
  brNoBrain: {
    tr: "Bu klasörde proje beyni (docs/brain) yok.", en: "This folder has no project brain (docs/brain).", de: "Dieser Ordner hat kein Projekt-Gehirn (docs/brain).", ru: "В этой папке нет памяти проекта (docs/brain).", ar: "لا يحتوي هذا المجلد على دماغ مشروع (docs/brain).", es: "Esta carpeta no tiene cerebro de proyecto (docs/brain).", fr: "Ce dossier n'a pas de cerveau de projet (docs/brain).", az: "Bu qovluqda layihə beyni (docs/brain) yoxdur.",
  },
  brBack: {
    tr: "Geri", en: "Back", de: "Zurück", ru: "Назад", ar: "رجوع", es: "Atrás", fr: "Retour", az: "Geri",
  },
  brOpenEditor: {
    tr: "Editörde aç", en: "Open in editor", de: "Im Editor öffnen", ru: "Открыть в редакторе", ar: "افتح في المحرر", es: "Abrir en el editor", fr: "Ouvrir dans l'éditeur", az: "Redaktorda aç",
  },
  brLinks: {
    tr: "Bağlantılı notlar", en: "Linked notes", de: "Verknüpfte Notizen", ru: "Связанные заметки", ar: "ملاحظات مرتبطة", es: "Notas enlazadas", fr: "Notes liées", az: "Əlaqəli qeydlər",
  },
  brLoading: {
    tr: "Yükleniyor…", en: "Loading…", de: "Wird geladen…", ru: "Загрузка…", ar: "جارٍ التحميل…", es: "Cargando…", fr: "Chargement…", az: "Yüklənir…",
  },
  brReadFail: {
    tr: "Not okunamadı (çok büyük ya da erişilemiyor).", en: "The note could not be read (too large or unavailable).", de: "Notiz konnte nicht gelesen werden (zu groß oder nicht verfügbar).", ru: "Не удалось прочитать заметку (слишком большая или недоступна).", ar: "تعذّرت قراءة الملاحظة (كبيرة جدًا أو غير متاحة).", es: "No se pudo leer la nota (demasiado grande o no disponible).", fr: "Impossible de lire la note (trop volumineuse ou indisponible).", az: "Qeydi oxumaq mümkün olmadı (çox böyük və ya əlçatmaz).",
  },
  brClose: {
    tr: "Kapat", en: "Close", de: "Schließen", ru: "Закрыть", ar: "إغلاق", es: "Cerrar", fr: "Fermer", az: "Bağla",
  },
} satisfies Record<string, Dict>;

export type BrTextKey = keyof typeof BRAIN_TEXT;

registerTexts(BRAIN_TEXT);
