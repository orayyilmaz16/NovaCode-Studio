// Fark editöründe kenar çubuğundan satır seçimi ve büyük blok için sayfalı satır listesi metinleri (8 dil). Kural: docs/brain/actions/git-github.md
// Modül yüklenince kendini t() kaydına ekler; kullanan bileşenler bu dosyayı içe aktarmalıdır.
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const GGT_TEXT = {
  ggtPickTip: {
    tr: "Satırı seç / bırak (Boşluk)", en: "Select / deselect line (Space)", de: "Zeile auswählen / abwählen (Leertaste)", ru: "Выбрать / снять строку (Пробел)", ar: "تحديد السطر / إلغاء تحديده (مسافة)", es: "Seleccionar / quitar línea (Espacio)", fr: "Sélectionner / désélectionner la ligne (Espace)", az: "Sətri seç / seçimi ləğv et (Boşluq)",
  },
  ggtGroup: {
    tr: "Fark editöründe seçilen satırlar", en: "Lines selected in the diff editor", de: "Im Diff-Editor ausgewählte Zeilen", ru: "Строки, выбранные в редакторе различий", ar: "الأسطر المحددة في محرر الفروقات", es: "Líneas seleccionadas en el editor de diferencias", fr: "Lignes sélectionnées dans l'éditeur de différences", az: "Fərq redaktorunda seçilən sətirlər",
  },
  ggtCount: {
    tr: "{n} satır seçili", en: "{n} lines selected", de: "{n} Zeilen ausgewählt", ru: "Выбрано строк: {n}", ar: "عدد الأسطر المحددة: {n}", es: "{n} líneas seleccionadas", fr: "{n} lignes sélectionnées", az: "{n} sətir seçilib",
  },
  ggtClear: {
    tr: "Seçimi temizle", en: "Clear selection", de: "Auswahl aufheben", ru: "Снять выделение", ar: "مسح التحديد", es: "Borrar selección", fr: "Effacer la sélection", az: "Seçimi təmizlə",
  },
  ggtStage: {
    tr: "Seçili satırları sahnele", en: "Stage selected lines", de: "Ausgewählte Zeilen stagen", ru: "Добавить выбранные строки в индекс", ar: "تجهيز الأسطر المحددة", es: "Preparar las líneas seleccionadas", fr: "Indexer les lignes sélectionnées", az: "Seçilən sətirləri səhnələ",
  },
  ggtUnstage: {
    tr: "Seçili satırları sahneden çıkar", en: "Unstage selected lines", de: "Ausgewählte Zeilen aus dem Stage nehmen", ru: "Убрать выбранные строки из индекса", ar: "إزالة الأسطر المحددة من التجهيز", es: "Quitar las líneas seleccionadas de preparación", fr: "Retirer les lignes sélectionnées de l'index", az: "Seçilən sətirləri səhnədən çıxar",
  },
  ggtDiscard: {
    tr: "Seçili satırları geri al", en: "Discard selected lines", de: "Ausgewählte Zeilen verwerfen", ru: "Отменить выбранные строки", ar: "تجاهل الأسطر المحددة", es: "Descartar las líneas seleccionadas", fr: "Annuler les lignes sélectionnées", az: "Seçilən sətirləri geri al",
  },
  ggtHint: {
    tr: "Kenar çubuğundaki kutuya tıkla ya da Boşluk ile seç. Shift+tık / Shift+Boşluk: aralık. Ctrl+Enter: uygula. Esc: temizle.", en: "Click the gutter box or press Space to select. Shift+click / Shift+Space: range. Ctrl+Enter: apply. Esc: clear.", de: "Kästchen am Rand anklicken oder Leertaste zum Auswählen. Umschalt+Klick / Umschalt+Leertaste: Bereich. Strg+Eingabe: anwenden. Esc: aufheben.", ru: "Щёлкните по флажку на поле или нажмите Пробел. Shift+щелчок / Shift+Пробел: диапазон. Ctrl+Enter: применить. Esc: сбросить.", ar: "انقر على المربع في الهامش أو اضغط مسافة للتحديد. Shift+نقر / Shift+مسافة: نطاق. Ctrl+Enter: تطبيق. Esc: مسح.", es: "Haz clic en la casilla del margen o pulsa Espacio para seleccionar. Mayús+clic / Mayús+Espacio: rango. Ctrl+Enter: aplicar. Esc: borrar.", fr: "Clique sur la case de la marge ou appuie sur Espace pour sélectionner. Maj+clic / Maj+Espace : plage. Ctrl+Entrée : appliquer. Échap : effacer.", az: "Kənardakı qutuya klikləyin və ya seçmək üçün Boşluq basın. Shift+klik / Shift+Boşluq: aralıq. Ctrl+Enter: tətbiq et. Esc: təmizlə.",
  },
  ggtInlineNote: {
    tr: "Satır içi görünümde kenar çubuğundan yalnız eklenen satırlar seçilir; kaldırılan satırlar için blok listesindeki satır seçimini kullan.", en: "In inline view only added lines can be picked from the gutter; use the line picker in the block list for removed lines.", de: "In der Inline-Ansicht lassen sich am Rand nur hinzugefügte Zeilen wählen; für entfernte Zeilen die Zeilenauswahl in der Blockliste nutzen.", ru: "В режиме одного столбца на поле выбираются только добавленные строки; удалённые выбирайте в списке блоков.", ar: "في العرض المضمّن تُحدَّد الأسطر المضافة فقط من الهامش؛ استخدم تحديد الأسطر في قائمة الكتل للأسطر المحذوفة.", es: "En la vista en línea solo se pueden elegir desde el margen las líneas añadidas; usa la selección de líneas de la lista de bloques para las eliminadas.", fr: "En vue en ligne, seules les lignes ajoutées se choisissent dans la marge ; utilise la sélection de lignes de la liste des blocs pour les lignes supprimées.", az: "Sətirdaxili görünüşdə kənardan yalnız əlavə olunan sətirlər seçilir; silinənlər üçün blok siyahısındakı sətir seçimini istifadə edin.",
  },
  ggtOn: {
    tr: "{line}. satır seçildi ({kind}). Toplam {n} satır seçili.", en: "Line {line} selected ({kind}). {n} lines selected in total.", de: "Zeile {line} ausgewählt ({kind}). Insgesamt {n} Zeilen ausgewählt.", ru: "Строка {line} выбрана ({kind}). Всего выбрано строк: {n}.", ar: "تم تحديد السطر {line} ({kind}). إجمالي الأسطر المحددة: {n}.", es: "Línea {line} seleccionada ({kind}). {n} líneas seleccionadas en total.", fr: "Ligne {line} sélectionnée ({kind}). {n} lignes sélectionnées au total.", az: "{line}-ci sətir seçildi ({kind}). Cəmi {n} sətir seçilib.",
  },
  ggtOff: {
    tr: "{line}. satır seçimden çıkarıldı. Toplam {n} satır seçili.", en: "Line {line} deselected. {n} lines selected in total.", de: "Zeile {line} abgewählt. Insgesamt {n} Zeilen ausgewählt.", ru: "Выбор строки {line} снят. Всего выбрано строк: {n}.", ar: "تم إلغاء تحديد السطر {line}. إجمالي الأسطر المحددة: {n}.", es: "Línea {line} deseleccionada. {n} líneas seleccionadas en total.", fr: "Ligne {line} désélectionnée. {n} lignes sélectionnées au total.", az: "{line}-ci sətirin seçimi ləğv edildi. Cəmi {n} sətir seçilib.",
  },
  ggtRange: {
    tr: "{a} satır aralığa eklendi. Toplam {n} satır seçili.", en: "{a} lines added to the range. {n} lines selected in total.", de: "{a} Zeilen zum Bereich hinzugefügt. Insgesamt {n} Zeilen ausgewählt.", ru: "В диапазон добавлено строк: {a}. Всего выбрано строк: {n}.", ar: "أُضيفت {a} أسطر إلى النطاق. إجمالي الأسطر المحددة: {n}.", es: "{a} líneas añadidas al rango. {n} líneas seleccionadas en total.", fr: "{a} lignes ajoutées à la plage. {n} lignes sélectionnées au total.", az: "Aralığa {a} sətir əlavə edildi. Cəmi {n} sətir seçilib.",
  },
  ggtCleared: {
    tr: "Satır seçimi temizlendi.", en: "Line selection cleared.", de: "Zeilenauswahl aufgehoben.", ru: "Выбор строк сброшен.", ar: "تم مسح تحديد الأسطر.", es: "Selección de líneas borrada.", fr: "Sélection de lignes effacée.", az: "Sətir seçimi təmizləndi.",
  },
  ggtNoLine: {
    tr: "Bu satırda değişiklik yok; seçilemez.", en: "This line has no change; it cannot be selected.", de: "Diese Zeile enthält keine Änderung und kann nicht ausgewählt werden.", ru: "В этой строке нет изменений; её нельзя выбрать.", ar: "لا يوجد تغيير في هذا السطر؛ لا يمكن تحديده.", es: "Esta línea no tiene cambios; no se puede seleccionar.", fr: "Cette ligne n'a pas de changement ; elle ne peut pas être sélectionnée.", az: "Bu sətirdə dəyişiklik yoxdur; seçilə bilməz.",
  },
  ggtKindAdded: {
    tr: "eklenen", en: "added", de: "hinzugefügt", ru: "добавлена", ar: "مضاف", es: "añadida", fr: "ajoutée", az: "əlavə olunan",
  },
  ggtKindRemoved: {
    tr: "kaldırılan", en: "removed", de: "entfernt", ru: "удалена", ar: "محذوف", es: "eliminada", fr: "supprimée", az: "silinən",
  },
  ggtPageOf: {
    tr: "Sayfa {a} / {b}", en: "Page {a} of {b}", de: "Seite {a} von {b}", ru: "Страница {a} из {b}", ar: "الصفحة {a} من {b}", es: "Página {a} de {b}", fr: "Page {a} sur {b}", az: "Səhifə {a} / {b}",
  },
  ggtPrev: {
    tr: "Önceki sayfa", en: "Previous page", de: "Vorherige Seite", ru: "Предыдущая страница", ar: "الصفحة السابقة", es: "Página anterior", fr: "Page précédente", az: "Əvvəlki səhifə",
  },
  ggtNext: {
    tr: "Sonraki sayfa", en: "Next page", de: "Nächste Seite", ru: "Следующая страница", ar: "الصفحة التالية", es: "Página siguiente", fr: "Page suivante", az: "Növbəti səhifə",
  },
  ggtLoadFail: {
    tr: "Satırlar yüklenemedi; dosya değişmiş olabilir, listeyi yenile.", en: "Could not load the lines; the file may have changed, refresh the list.", de: "Zeilen konnten nicht geladen werden; die Datei hat sich evtl. geändert, Liste aktualisieren.", ru: "Не удалось загрузить строки; файл мог измениться, обновите список.", ar: "تعذّر تحميل الأسطر؛ ربما تغيّر الملف، حدّث القائمة.", es: "No se pudieron cargar las líneas; el archivo puede haber cambiado, actualiza la lista.", fr: "Impossible de charger les lignes ; le fichier a peut-être changé, actualise la liste.", az: "Sətirlər yüklənmədi; fayl dəyişmiş ola bilər, siyahını yeniləyin.",
  },
  ggtBigHunk: {
    tr: "Büyük blok: satırlar sayfa sayfa listelenir; seçimin sayfalar arasında korunur.", en: "Large block: lines are listed page by page; your selection is kept across pages.", de: "Großer Block: Zeilen werden seitenweise aufgelistet; die Auswahl bleibt über Seiten erhalten.", ru: "Большой блок: строки показываются постранично; выбор сохраняется между страницами.", ar: "كتلة كبيرة: تُعرض الأسطر صفحةً صفحة؛ ويبقى تحديدك محفوظًا بين الصفحات.", es: "Bloque grande: las líneas se listan por páginas; la selección se conserva entre páginas.", fr: "Bloc volumineux : les lignes sont listées page par page ; la sélection est conservée entre les pages.", az: "Böyük blok: sətirlər səhifə-səhifə göstərilir; seçiminiz səhifələr arasında saxlanılır.",
  },
  ggtSelPage: {
    tr: "Bu sayfayı seç", en: "Select this page", de: "Diese Seite auswählen", ru: "Выбрать эту страницу", ar: "تحديد هذه الصفحة", es: "Seleccionar esta página", fr: "Sélectionner cette page", az: "Bu səhifəni seç",
  },
} satisfies Record<string, Dict>;

export type GgtTextKey = keyof typeof GGT_TEXT;

registerTexts(GGT_TEXT);
