// Yerel Git (GitHub oturumsuz), satır bazlı sahneleme, geçmişte sayfalama ve HEAD karşılaştırma metinleri (8 dil). Kural: docs/brain/actions/git-github.md
// Modül yüklenince kendini t() kaydına ekler; kullanan bileşenler bu dosyayı içe aktarmalıdır.
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const GL_TEXT = {
  glRemoteNeedsAccount: {
    tr: "Gönder, çek ve eşzamanla için GitHub hesabını bağla. Commit, dal ve fark işlemleri hesapsız çalışır.", en: "Connect GitHub to push, pull and sync. Commits, branches and diffs work without an account.", de: "Verbinde GitHub für Push, Pull und Sync. Commits, Branches und Vergleiche funktionieren ohne Konto.", ru: "Подключите GitHub для push, pull и синхронизации. Коммиты, ветки и сравнения работают без аккаунта.", ar: "اربط GitHub لإجراء push وpull والمزامنة. تعمل الإيداعات والفروع والمقارنات بدون حساب.", es: "Conecta GitHub para hacer push, pull y sincronizar. Los commits, ramas y diferencias funcionan sin cuenta.", fr: "Connecte GitHub pour push, pull et synchroniser. Les commits, branches et différences fonctionnent sans compte.", az: "Push, pull və sinxronlaşdırma üçün GitHub-ı qoş. Commit, budaq və fərq əməliyyatları hesabsız işləyir.",
  },
  glExpandLines: {
    tr: "Satırları seç", en: "Select lines", de: "Zeilen auswählen", ru: "Выбрать строки", ar: "تحديد الأسطر", es: "Seleccionar líneas", fr: "Sélectionner des lignes", az: "Sətirləri seç",
  },
  glCollapseLines: {
    tr: "Satır seçimini kapat", en: "Close line selection", de: "Zeilenauswahl schließen", ru: "Закрыть выбор строк", ar: "إغلاق تحديد الأسطر", es: "Cerrar selección de líneas", fr: "Fermer la sélection de lignes", az: "Sətir seçimini bağla",
  },
  glStageSel: {
    tr: "Seçili satırları sahnele", en: "Stage selected lines", de: "Ausgewählte Zeilen vormerken", ru: "Добавить выбранные строки в индекс", ar: "تجهيز الأسطر المحددة", es: "Preparar las líneas seleccionadas", fr: "Indexer les lignes sélectionnées", az: "Seçilmiş sətirləri səhnələ",
  },
  glUnstageSel: {
    tr: "Seçili satırları sahneden çıkar", en: "Unstage selected lines", de: "Ausgewählte Zeilen aus der Vormerkung nehmen", ru: "Убрать выбранные строки из индекса", ar: "إلغاء تجهيز الأسطر المحددة", es: "Quitar las líneas seleccionadas de la preparación", fr: "Désindexer les lignes sélectionnées", az: "Seçilmiş sətirləri səhnədən çıxar",
  },
  glDiscardSel: {
    tr: "Seçili satırları geri al", en: "Discard selected lines", de: "Ausgewählte Zeilen verwerfen", ru: "Отменить выбранные строки", ar: "تجاهل الأسطر المحددة", es: "Descartar las líneas seleccionadas", fr: "Annuler les lignes sélectionnées", az: "Seçilmiş sətirləri geri al",
  },
  glSelAll: {
    tr: "Tümünü seç", en: "Select all", de: "Alle auswählen", ru: "Выбрать все", ar: "تحديد الكل", es: "Seleccionar todo", fr: "Tout sélectionner", az: "Hamısını seç",
  },
  glSelNone: {
    tr: "Seçimi temizle", en: "Clear selection", de: "Auswahl löschen", ru: "Снять выбор", ar: "مسح التحديد", es: "Borrar selección", fr: "Effacer la sélection", az: "Seçimi təmizlə",
  },
  glSelCount: {
    tr: "{n} satır seçili", en: "{n} lines selected", de: "{n} Zeilen ausgewählt", ru: "Выбрано строк: {n}", ar: "تم تحديد {n} سطر", es: "{n} líneas seleccionadas", fr: "{n} lignes sélectionnées", az: "{n} sətir seçilib",
  },
  glDiscardConfirm: {
    tr: "Seçili {n} satır çalışma ağacından atılacak. Bu işlem geri alınamaz. Devam edilsin mi?", en: "The {n} selected lines will be discarded from your working tree. This cannot be undone. Continue?", de: "Die {n} ausgewählten Zeilen werden aus dem Arbeitsverzeichnis verworfen. Das kann nicht rückgängig gemacht werden. Fortfahren?", ru: "Выбранные строки ({n}) будут удалены из рабочего дерева. Это нельзя отменить. Продолжить?", ar: "سيتم تجاهل {n} سطر محدد من شجرة العمل. لا يمكن التراجع عن ذلك. المتابعة؟", es: "Las {n} líneas seleccionadas se descartarán del árbol de trabajo. No se puede deshacer. ¿Continuar?", fr: "Les {n} lignes sélectionnées seront annulées dans l'arbre de travail. Action irréversible. Continuer ?", az: "Seçilmiş {n} sətir iş ağacından atılacaq. Bu əməliyyat geri qaytarıla bilməz. Davam edilsin?",
  },
  glApplied: {
    tr: "{n} satır uygulandı.", en: "{n} lines applied.", de: "{n} Zeilen angewendet.", ru: "Применено строк: {n}.", ar: "تم تطبيق {n} سطر.", es: "{n} líneas aplicadas.", fr: "{n} lignes appliquées.", az: "{n} sətir tətbiq edildi.",
  },
  glPatchFail: {
    tr: "Seçili satırlar uygulanamadı; dosya değişmiş olabilir. Liste yenilendi, tekrar dene.", en: "The selected lines could not be applied; the file may have changed. The list was refreshed, try again.", de: "Die ausgewählten Zeilen konnten nicht angewendet werden; die Datei hat sich evtl. geändert. Liste aktualisiert, bitte erneut versuchen.", ru: "Не удалось применить выбранные строки: файл мог измениться. Список обновлён, повторите попытку.", ar: "تعذر تطبيق الأسطر المحددة؛ ربما تغير الملف. تم تحديث القائمة، حاول مجدداً.", es: "No se pudieron aplicar las líneas seleccionadas; el archivo pudo cambiar. Se actualizó la lista, inténtalo de nuevo.", fr: "Impossible d'appliquer les lignes sélectionnées ; le fichier a peut-être changé. Liste actualisée, réessaie.", az: "Seçilmiş sətirlər tətbiq edilə bilmədi; fayl dəyişmiş ola bilər. Siyahı yeniləndi, yenidən cəhd et.",
  },
  glLineAdded: {
    tr: "Eklenen satır", en: "Added line", de: "Hinzugefügte Zeile", ru: "Добавленная строка", ar: "سطر مضاف", es: "Línea añadida", fr: "Ligne ajoutée", az: "Əlavə edilən sətir",
  },
  glLineRemoved: {
    tr: "Kaldırılan satır", en: "Removed line", de: "Entfernte Zeile", ru: "Удалённая строка", ar: "سطر محذوف", es: "Línea eliminada", fr: "Ligne supprimée", az: "Silinən sətir",
  },
  glLinesHint: {
    tr: "Boşluk: seç · ↑↓: gez · Ctrl+Enter: uygula · Esc: kapat", en: "Space: select · Up/Down: move · Ctrl+Enter: apply · Esc: close", de: "Leertaste: wählen · Hoch/Runter: bewegen · Strg+Enter: anwenden · Esc: schließen", ru: "Пробел: выбрать · Вверх/Вниз: перейти · Ctrl+Enter: применить · Esc: закрыть", ar: "مسافة: تحديد · أعلى/أسفل: تنقل · Ctrl+Enter: تطبيق · Esc: إغلاق", es: "Espacio: seleccionar · Arriba/Abajo: mover · Ctrl+Intro: aplicar · Esc: cerrar", fr: "Espace : choisir · Haut/Bas : se déplacer · Ctrl+Entrée : appliquer · Échap : fermer", az: "Boşluq: seç · Yuxarı/Aşağı: keç · Ctrl+Enter: tətbiq et · Esc: bağla",
  },
  glLinesBig: {
    tr: "Blok çok büyük: yalnız blok olarak işlenebilir.", en: "Block too large: it can only be handled as a whole block.", de: "Block zu groß: nur als ganzer Block bearbeitbar.", ru: "Блок слишком большой: доступен только целиком.", ar: "الكتلة كبيرة جداً: يمكن معالجتها ككتلة كاملة فقط.", es: "Bloque demasiado grande: solo se puede procesar completo.", fr: "Bloc trop grand : seulement traitable en entier.", az: "Blok çox böyükdür: yalnız bütöv blok kimi işlənə bilər.",
  },
  glMore: {
    tr: "Daha fazla yükle", en: "Load more", de: "Mehr laden", ru: "Загрузить ещё", ar: "تحميل المزيد", es: "Cargar más", fr: "Charger plus", az: "Daha çox yüklə",
  },
  glMoreLoaded: {
    tr: "{n} commit daha yüklendi.", en: "{n} more commits loaded.", de: "{n} weitere Commits geladen.", ru: "Загружено ещё коммитов: {n}.", ar: "تم تحميل {n} إيداع إضافي.", es: "Se cargaron {n} commits más.", fr: "{n} commits de plus chargés.", az: "Daha {n} commit yükləndi.",
  },
  glMoreEnd: {
    tr: "Başka commit yok.", en: "No more commits.", de: "Keine weiteren Commits.", ru: "Больше коммитов нет.", ar: "لا توجد إيداعات أخرى.", es: "No hay más commits.", fr: "Plus de commits.", az: "Başqa commit yoxdur.",
  },
  glCompareHead: {
    tr: "Git HEAD ile karşılaştır", en: "Compare with Git HEAD", de: "Mit Git-HEAD vergleichen", ru: "Сравнить с Git HEAD", ar: "مقارنة مع Git HEAD", es: "Comparar con Git HEAD", fr: "Comparer avec Git HEAD", az: "Git HEAD ilə müqayisə et",
  },
  glCompareWork: {
    tr: "Bu sürümü güncel dosyayla karşılaştır", en: "Compare this version with the current file", de: "Diese Version mit der aktuellen Datei vergleichen", ru: "Сравнить эту версию с текущим файлом", ar: "مقارنة هذه النسخة بالملف الحالي", es: "Comparar esta versión con el archivo actual", fr: "Comparer cette version avec le fichier actuel", az: "Bu versiyanı cari fayl ilə müqayisə et",
  },
  glDiffHead: {
    tr: "{n} (HEAD ↔ Çalışma ağacı)", en: "{n} (HEAD ↔ Working tree)", de: "{n} (HEAD ↔ Arbeitsverzeichnis)", ru: "{n} (HEAD ↔ Рабочее дерево)", ar: "{n} (HEAD ↔ شجرة العمل)", es: "{n} (HEAD ↔ Árbol de trabajo)", fr: "{n} (HEAD ↔ Arbre de travail)", az: "{n} (HEAD ↔ İş ağacı)",
  },
  glDiffVsWork: {
    tr: "{n} ({h} ↔ Çalışma ağacı)", en: "{n} ({h} ↔ Working tree)", de: "{n} ({h} ↔ Arbeitsverzeichnis)", ru: "{n} ({h} ↔ Рабочее дерево)", ar: "{n} ({h} ↔ شجرة العمل)", es: "{n} ({h} ↔ Árbol de trabajo)", fr: "{n} ({h} ↔ Arbre de travail)", az: "{n} ({h} ↔ İş ağacı)",
  },
} satisfies Record<string, Dict>;

export type GlTextKey = keyof typeof GL_TEXT;

registerTexts(GL_TEXT);
