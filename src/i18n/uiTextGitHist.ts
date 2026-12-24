// Git geçmişi süzgeci/araması, iki sürüm karşılaştırma, stash yönetimi ve bisect rehberi metinleri (8 dil). Kural: docs/brain/actions/git-github.md
// Modül yüklenince kendini t() kaydına ekler; kullanan bileşenler bu dosyayı içe aktarmalıdır.
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const GHX_TEXT = {
  ghxSearchLabel: {
    tr: "Commit ara", en: "Search commits", de: "Commits durchsuchen", ru: "Поиск коммитов", ar: "البحث في الإيداعات", es: "Buscar commits", fr: "Rechercher des commits", az: "Commit axtar",
  },
  ghxSearchPh: {
    tr: "Mesaj, yazar veya karma ara", en: "Search message, author or hash", de: "Nachricht, Autor oder Hash suchen", ru: "Сообщение, автор или хеш", ar: "ابحث في الرسالة أو المؤلف أو الرمز", es: "Buscar mensaje, autor o hash", fr: "Message, auteur ou hash", az: "Mesaj, müəllif və ya hash axtar",
  },
  ghxClearSearch: {
    tr: "Aramayı temizle", en: "Clear search", de: "Suche leeren", ru: "Очистить поиск", ar: "مسح البحث", es: "Borrar búsqueda", fr: "Effacer la recherche", az: "Axtarışı təmizlə",
  },
  ghxRefLabel: {
    tr: "Dal veya etiket süzgeci", en: "Branch or tag filter", de: "Branch- oder Tag-Filter", ru: "Фильтр по ветке или тегу", ar: "تصفية حسب الفرع أو الوسم", es: "Filtro de rama o etiqueta", fr: "Filtre de branche ou de tag", az: "Budaq və ya etiket filtri",
  },
  ghxRefDefault: {
    tr: "Varsayılan görünüm", en: "Default view", de: "Standardansicht", ru: "Вид по умолчанию", ar: "العرض الافتراضي", es: "Vista predeterminada", fr: "Vue par défaut", az: "Susmaya görə görünüş",
  },
  ghxRefBranches: {
    tr: "Dallar", en: "Branches", de: "Branches", ru: "Ветки", ar: "الفروع", es: "Ramas", fr: "Branches", az: "Budaqlar",
  },
  ghxRefRemotes: {
    tr: "Uzak dallar", en: "Remote branches", de: "Remote-Branches", ru: "Удалённые ветки", ar: "الفروع البعيدة", es: "Ramas remotas", fr: "Branches distantes", az: "Uzaq budaqlar",
  },
  ghxRefTags: {
    tr: "Etiketler", en: "Tags", de: "Tags", ru: "Теги", ar: "الوسوم", es: "Etiquetas", fr: "Tags", az: "Etiketlər",
  },
  ghxResults: {
    tr: "{n} sonuç", en: "{n} results", de: "{n} Ergebnisse", ru: "Результатов: {n}", ar: "{n} نتيجة", es: "{n} resultados", fr: "{n} résultats", az: "{n} nəticə",
  },
  ghxNoMatch: {
    tr: "Eşleşen commit yok.", en: "No matching commits.", de: "Keine passenden Commits.", ru: "Подходящих коммитов нет.", ar: "لا توجد إيداعات مطابقة.", es: "No hay commits que coincidan.", fr: "Aucun commit correspondant.", az: "Uyğun commit yoxdur.",
  },
  ghxFilterErr: {
    tr: "Geçmiş süzülemedi. Dal adını ve arama metnini kontrol et.", en: "Could not filter history. Check the ref name and search text.", de: "Verlauf konnte nicht gefiltert werden. Prüfe Ref-Name und Suchtext.", ru: "Не удалось отфильтровать историю. Проверьте имя ссылки и текст поиска.", ar: "تعذّرت تصفية السجل. تحقق من اسم المرجع ونص البحث.", es: "No se pudo filtrar el historial. Revisa el nombre de la referencia y el texto.", fr: "Impossible de filtrer l’historique. Vérifie le nom de la référence et le texte.", az: "Tarixçə süzülə bilmədi. Ref adını və axtarış mətnini yoxla.",
  },
  ghxCap: {
    tr: "En çok {n} commit yüklenir; daha eskisini görmek için aramayı kullan.", en: "Up to {n} commits are loaded; use search to reach older ones.", de: "Es werden höchstens {n} Commits geladen; nutze die Suche für ältere.", ru: "Загружается не более {n} коммитов; для более старых используйте поиск.", ar: "يتم تحميل {n} إيداع كحد أقصى؛ استخدم البحث للوصول إلى الأقدم.", es: "Se cargan hasta {n} commits; usa la búsqueda para los más antiguos.", fr: "Jusqu’à {n} commits sont chargés ; utilise la recherche pour les plus anciens.", az: "Ən çox {n} commit yüklənir; daha köhnələr üçün axtarışdan istifadə et.",
  },
  ghxListLabel: {
    tr: "Commit listesi", en: "Commit list", de: "Commit-Liste", ru: "Список коммитов", ar: "قائمة الإيداعات", es: "Lista de commits", fr: "Liste des commits", az: "Commit siyahısı",
  },
  ghxPickVersion: {
    tr: "{h} sürümünü karşılaştırmaya seç", en: "Select version {h} to compare", de: "Version {h} zum Vergleich auswählen", ru: "Выбрать версию {h} для сравнения", ar: "تحديد النسخة {h} للمقارنة", es: "Seleccionar la versión {h} para comparar", fr: "Sélectionner la version {h} à comparer", az: "Müqayisə üçün {h} versiyasını seç",
  },
  ghxCompareTwo: {
    tr: "Seçili iki sürümü karşılaştır", en: "Compare the two selected versions", de: "Die zwei gewählten Versionen vergleichen", ru: "Сравнить две выбранные версии", ar: "مقارنة النسختين المحددتين", es: "Comparar las dos versiones seleccionadas", fr: "Comparer les deux versions sélectionnées", az: "Seçilən iki versiyanı müqayisə et",
  },
  ghxPickedCount: {
    tr: "{n}/2 sürüm seçildi", en: "{n}/2 versions selected", de: "{n}/2 Versionen gewählt", ru: "Выбрано версий: {n}/2", ar: "تم تحديد {n}/2 نسخة", es: "{n}/2 versiones seleccionadas", fr: "{n}/2 versions sélectionnées", az: "{n}/2 versiya seçildi",
  },
  ghxPickHint: {
    tr: "İki sürümün kutusunu işaretle, sonra karşılaştır.", en: "Tick two versions, then compare.", de: "Hake zwei Versionen an und vergleiche sie.", ru: "Отметьте две версии и сравните их.", ar: "حدّد نسختين ثم قارن بينهما.", es: "Marca dos versiones y compáralas.", fr: "Coche deux versions, puis compare-les.", az: "İki versiyanı işarələ, sonra müqayisə et.",
  },
  ghxDiffBetween: {
    tr: "{n} ({a} ↔ {b})", en: "{n} ({a} ↔ {b})", de: "{n} ({a} ↔ {b})", ru: "{n} ({a} ↔ {b})", ar: "{n} ({a} ↔ {b})", es: "{n} ({a} ↔ {b})", fr: "{n} ({a} ↔ {b})", az: "{n} ({a} ↔ {b})",
  },
  ghxStashMsgPh: {
    tr: "Stash iletisi (isteğe bağlı)", en: "Stash message (optional)", de: "Stash-Nachricht (optional)", ru: "Сообщение stash (необязательно)", ar: "رسالة stash (اختيارية)", es: "Mensaje del stash (opcional)", fr: "Message du stash (facultatif)", az: "Stash mesajı (istəyə görə)",
  },
  ghxStashUntracked: {
    tr: "İzlenmeyen dosyaları da ekle", en: "Include untracked files", de: "Unversionierte Dateien einbeziehen", ru: "Включить неотслеживаемые файлы", ar: "تضمين الملفات غير المتتبعة", es: "Incluir archivos sin seguimiento", fr: "Inclure les fichiers non suivis", az: "İzlənməyən faylları da daxil et",
  },
  ghxStashCreate: {
    tr: "Stash oluştur", en: "Create stash", de: "Stash erstellen", ru: "Создать stash", ar: "إنشاء stash", es: "Crear stash", fr: "Créer un stash", az: "Stash yarat",
  },
  ghxStashRename: {
    tr: "Yeniden adlandır", en: "Rename", de: "Umbenennen", ru: "Переименовать", ar: "إعادة التسمية", es: "Renombrar", fr: "Renommer", az: "Adını dəyiş",
  },
  ghxStashNewName: {
    tr: "Stash için yeni ad", en: "New name for the stash", de: "Neuer Name für den Stash", ru: "Новое имя stash", ar: "اسم جديد لـ stash", es: "Nuevo nombre del stash", fr: "Nouveau nom du stash", az: "Stash üçün yeni ad",
  },
  ghxStashSave: {
    tr: "Kaydet", en: "Save", de: "Speichern", ru: "Сохранить", ar: "حفظ", es: "Guardar", fr: "Enregistrer", az: "Yadda saxla",
  },
  ghxStashCancel: {
    tr: "Vazgeç", en: "Cancel", de: "Abbrechen", ru: "Отмена", ar: "إلغاء", es: "Cancelar", fr: "Annuler", az: "Ləğv et",
  },
  ghxStashNone: {
    tr: "Kayıtlı stash yok.", en: "No stashes saved.", de: "Keine Stashes gespeichert.", ru: "Сохранённых stash нет.", ar: "لا توجد stash محفوظة.", es: "No hay stashes guardados.", fr: "Aucun stash enregistré.", az: "Saxlanmış stash yoxdur.",
  },
  ghxStashNothing: {
    tr: "Stash için değişiklik yok.", en: "There are no changes to stash.", de: "Keine Änderungen zum Stashen.", ru: "Нет изменений для stash.", ar: "لا توجد تغييرات لحفظها في stash.", es: "No hay cambios para guardar en el stash.", fr: "Aucun changement à mettre de côté.", az: "Stash üçün dəyişiklik yoxdur.",
  },
  ghxStashCreated: {
    tr: "Stash oluşturuldu.", en: "Stash created.", de: "Stash erstellt.", ru: "Stash создан.", ar: "تم إنشاء stash.", es: "Stash creado.", fr: "Stash créé.", az: "Stash yaradıldı.",
  },
  ghxStashApplied: {
    tr: "Stash uygulandı.", en: "Stash applied.", de: "Stash angewendet.", ru: "Stash применён.", ar: "تم تطبيق stash.", es: "Stash aplicado.", fr: "Stash appliqué.", az: "Stash tətbiq edildi.",
  },
  ghxStashPopped: {
    tr: "Stash uygulandı ve listeden kaldırıldı.", en: "Stash applied and removed from the list.", de: "Stash angewendet und aus der Liste entfernt.", ru: "Stash применён и удалён из списка.", ar: "تم تطبيق stash وإزالته من القائمة.", es: "Stash aplicado y quitado de la lista.", fr: "Stash appliqué et retiré de la liste.", az: "Stash tətbiq edildi və siyahıdan silindi.",
  },
  ghxStashDropped: {
    tr: "Stash silindi.", en: "Stash deleted.", de: "Stash gelöscht.", ru: "Stash удалён.", ar: "تم حذف stash.", es: "Stash eliminado.", fr: "Stash supprimé.", az: "Stash silindi.",
  },
  ghxStashRenamed: {
    tr: "Stash yeniden adlandırıldı (listenin başına taşındı).", en: "Stash renamed (moved to the top of the list).", de: "Stash umbenannt (an den Listenanfang verschoben).", ru: "Stash переименован (перемещён в начало списка).", ar: "تمت إعادة تسمية stash (نُقل إلى أعلى القائمة).", es: "Stash renombrado (movido al principio de la lista).", fr: "Stash renommé (déplacé en haut de la liste).", az: "Stash adı dəyişdi (siyahının başına köçürüldü).",
  },
  ghxStashDropConfirm: {
    tr: "{n} kalıcı olarak silinsin mi? Bu işlem geri alınamaz.", en: "Delete {n} permanently? This cannot be undone.", de: "{n} endgültig löschen? Das lässt sich nicht rückgängig machen.", ru: "Удалить {n} навсегда? Это действие нельзя отменить.", ar: "حذف {n} نهائيًا؟ لا يمكن التراجع عن ذلك.", es: "¿Eliminar {n} definitivamente? No se puede deshacer.", fr: "Supprimer {n} définitivement ? Cette action est irréversible.", az: "{n} birdəfəlik silinsin? Bu geri qaytarıla bilməz.",
  },
  ghxStashApplyFail: {
    tr: "Stash uygulanamadı (çakışma olabilir); stash silinmedi.", en: "Could not apply the stash (possible conflict); the stash was kept.", de: "Stash konnte nicht angewendet werden (evtl. Konflikt); der Stash blieb erhalten.", ru: "Не удалось применить stash (возможен конфликт); stash сохранён.", ar: "تعذّر تطبيق stash (قد يكون هناك تعارض)؛ تم الاحتفاظ بـ stash.", es: "No se pudo aplicar el stash (posible conflicto); se conservó.", fr: "Impossible d’appliquer le stash (conflit possible) ; il a été conservé.", az: "Stash tətbiq edilə bilmədi (toqquşma ola bilər); stash saxlanıldı.",
  },
  ghxStashBadName: {
    tr: "Ad boş, 200 karakterden uzun ya da denetim karakteri içeriyor.", en: "The name is empty, longer than 200 characters or has control characters.", de: "Der Name ist leer, länger als 200 Zeichen oder enthält Steuerzeichen.", ru: "Имя пустое, длиннее 200 символов или содержит управляющие символы.", ar: "الاسم فارغ أو أطول من 200 حرف أو يحتوي على محارف تحكم.", es: "El nombre está vacío, supera los 200 caracteres o tiene caracteres de control.", fr: "Le nom est vide, dépasse 200 caractères ou contient des caractères de contrôle.", az: "Ad boşdur, 200 simvoldan uzundur və ya idarəetmə simvolu var.",
  },
  ghxStashShowFiles: {
    tr: "Stash dosyalarını göster", en: "Show stash files", de: "Stash-Dateien anzeigen", ru: "Показать файлы stash", ar: "عرض ملفات stash", es: "Mostrar archivos del stash", fr: "Afficher les fichiers du stash", az: "Stash fayllarını göstər",
  },
  ghxBisectTitle: {
    tr: "Hata avı (bisect)", en: "Bug hunt (bisect)", de: "Fehlersuche (Bisect)", ru: "Поиск ошибки (bisect)", ar: "البحث عن الخطأ (bisect)", es: "Caza de errores (bisect)", fr: "Chasse au bug (bisect)", az: "Xəta ovu (bisect)",
  },
  ghxBisectIntro: {
    tr: "Hatanın hangi commit ile girdiğini ikili aramayla bulur: kötü ve iyi bir commit seç, her adımda o sürümü dene ve işaretle. Bisect çalışma klasörünü eski sürümlere geçirir; veriler bu bilgisayardan çıkmaz.", en: "Finds which commit introduced a bug by binary search: pick a bad and a good commit, then test each version and mark it. Bisect moves the working folder to older versions; nothing leaves this computer.", de: "Findet per Binärsuche den Commit, der einen Fehler eingeführt hat: Wähle einen schlechten und einen guten Commit, teste jede Version und markiere sie. Bisect setzt den Arbeitsordner auf ältere Stände; nichts verlässt diesen Computer.", ru: "Находит коммит, внёсший ошибку, бинарным поиском: выберите плохой и хороший коммит, проверяйте каждую версию и отмечайте её. Bisect переключает рабочую папку на старые версии; данные не покидают этот компьютер.", ar: "يجد الإيداع الذي أدخل الخطأ بالبحث الثنائي: اختر إيداعًا سيئًا وآخر جيدًا ثم جرّب كل نسخة وعلّمها. ينقل bisect مجلد العمل إلى نسخ أقدم؛ ولا تغادر البيانات هذا الحاسوب.", es: "Encuentra qué commit introdujo un error con búsqueda binaria: elige un commit malo y uno bueno, prueba cada versión y márcala. Bisect lleva la carpeta de trabajo a versiones antiguas; nada sale de este equipo.", fr: "Trouve le commit qui a introduit un bug par recherche binaire : choisis un commit mauvais et un bon, teste chaque version et marque-la. Bisect place le dossier de travail sur d’anciennes versions ; rien ne quitte cet ordinateur.", az: "Xətanı hansı commitin gətirdiyini ikili axtarışla tapır: pis və yaxşı bir commit seç, hər versiyanı sına və işarələ. Bisect iş qovluğunu köhnə versiyalara keçirir; heç nə bu kompüterdən çıxmır.",
  },
  ghxBisectBad: {
    tr: "Kötü commit (hata var)", en: "Bad commit (has the bug)", de: "Schlechter Commit (Fehler vorhanden)", ru: "Плохой коммит (ошибка есть)", ar: "إيداع سيئ (فيه الخطأ)", es: "Commit malo (tiene el error)", fr: "Mauvais commit (bug présent)", az: "Pis commit (xəta var)",
  },
  ghxBisectGood: {
    tr: "İyi commit (hata yok)", en: "Good commit (no bug)", de: "Guter Commit (kein Fehler)", ru: "Хороший коммит (ошибки нет)", ar: "إيداع جيد (بلا خطأ)", es: "Commit bueno (sin error)", fr: "Bon commit (pas de bug)", az: "Yaxşı commit (xəta yoxdur)",
  },
  ghxBisectHeadOpt: {
    tr: "Geçerli sürüm (HEAD)", en: "Current version (HEAD)", de: "Aktuelle Version (HEAD)", ru: "Текущая версия (HEAD)", ar: "النسخة الحالية (HEAD)", es: "Versión actual (HEAD)", fr: "Version actuelle (HEAD)", az: "Cari versiya (HEAD)",
  },
  ghxBisectPick: {
    tr: "Commit seç", en: "Choose a commit", de: "Commit wählen", ru: "Выберите коммит", ar: "اختر إيداعًا", es: "Elige un commit", fr: "Choisis un commit", az: "Commit seç",
  },
  ghxBisectStart: {
    tr: "Aramayı başlat", en: "Start searching", de: "Suche starten", ru: "Начать поиск", ar: "بدء البحث", es: "Iniciar búsqueda", fr: "Lancer la recherche", az: "Axtarışa başla",
  },
  ghxBisectDirty: {
    tr: "Kaydedilmemiş değişiklikler var. Bisect dosyaları değiştirir: önce commit et ya da stash'e al.", en: "There are unsaved changes. Bisect changes files: commit or stash them first.", de: "Es gibt nicht gespeicherte Änderungen. Bisect ändert Dateien: committe oder stashe sie zuerst.", ru: "Есть несохранённые изменения. Bisect меняет файлы: сначала сделайте коммит или stash.", ar: "توجد تغييرات غير محفوظة. يغيّر bisect الملفات: أنشئ إيداعًا أو stash أولًا.", es: "Hay cambios sin guardar. Bisect modifica archivos: haz commit o stash antes.", fr: "Des modifications ne sont pas enregistrées. Bisect modifie les fichiers : fais d’abord un commit ou un stash.", az: "Saxlanmamış dəyişikliklər var. Bisect faylları dəyişir: əvvəlcə commit et və ya stash et.",
  },
  ghxBisectSame: {
    tr: "İyi ve kötü commit aynı olamaz.", en: "The good and bad commits must differ.", de: "Guter und schlechter Commit müssen verschieden sein.", ru: "Хороший и плохой коммиты должны различаться.", ar: "يجب أن يختلف الإيداع الجيد عن السيئ.", es: "El commit bueno y el malo deben ser distintos.", fr: "Le bon et le mauvais commit doivent différer.", az: "Yaxşı və pis commit eyni ola bilməz.",
  },
  ghxBisectCurrent: {
    tr: "Şimdi denenecek sürüm: {h} {s}", en: "Version to test now: {h} {s}", de: "Jetzt zu testende Version: {h} {s}", ru: "Версия для проверки: {h} {s}", ar: "النسخة المطلوب تجربتها الآن: {h} {s}", es: "Versión a probar ahora: {h} {s}", fr: "Version à tester maintenant : {h} {s}", az: "İndi sınanacaq versiya: {h} {s}",
  },
  ghxBisectTestHint: {
    tr: "Projeyi bu sürümde dene: hata var mı?", en: "Try the project at this version: is the bug there?", de: "Teste das Projekt in dieser Version: Ist der Fehler da?", ru: "Проверьте проект в этой версии: есть ли ошибка?", ar: "جرّب المشروع بهذه النسخة: هل الخطأ موجود؟", es: "Prueba el proyecto en esta versión: ¿está el error?", fr: "Teste le projet à cette version : le bug est-il présent ?", az: "Layihəni bu versiyada sına: xəta var?",
  },
  ghxBisectMarkGood: {
    tr: "İyi (hata yok)", en: "Good (no bug)", de: "Gut (kein Fehler)", ru: "Хорошо (ошибки нет)", ar: "جيد (بلا خطأ)", es: "Bueno (sin error)", fr: "Bon (pas de bug)", az: "Yaxşı (xəta yox)",
  },
  ghxBisectMarkBad: {
    tr: "Kötü (hata var)", en: "Bad (has the bug)", de: "Schlecht (Fehler da)", ru: "Плохо (ошибка есть)", ar: "سيئ (فيه الخطأ)", es: "Malo (con error)", fr: "Mauvais (bug présent)", az: "Pis (xəta var)",
  },
  ghxBisectSkip: {
    tr: "Atla (denenemiyor)", en: "Skip (cannot test)", de: "Überspringen (nicht testbar)", ru: "Пропустить (нельзя проверить)", ar: "تخطَّ (لا يمكن اختباره)", es: "Omitir (no se puede probar)", fr: "Passer (non testable)", az: "Keç (sınamaq olmur)",
  },
  ghxBisectProgress: {
    tr: "Yaklaşık {n} commit kaldı, en çok {s} adım.", en: "About {n} commits left, at most {s} steps.", de: "Noch ca. {n} Commits, höchstens {s} Schritte.", ru: "Осталось около {n} коммитов, не более {s} шагов.", ar: "تبقى نحو {n} إيداع، {s} خطوات كحد أقصى.", es: "Quedan unos {n} commits, como mucho {s} pasos.", fr: "Environ {n} commits restants, {s} étapes au plus.", az: "Təxminən {n} commit qalıb, ən çox {s} addım.",
  },
  ghxBisectCounts: {
    tr: "{g} iyi · {b} kötü · {k} atlandı", en: "{g} good · {b} bad · {k} skipped", de: "{g} gut · {b} schlecht · {k} übersprungen", ru: "{g} хор. · {b} плох. · {k} пропущено", ar: "{g} جيد · {b} سيئ · {k} متخطى", es: "{g} buenos · {b} malos · {k} omitidos", fr: "{g} bons · {b} mauvais · {k} ignorés", az: "{g} yaxşı · {b} pis · {k} keçildi",
  },
  ghxBisectFound: {
    tr: "İlk kötü commit bulundu: {h} {s}", en: "First bad commit found: {h} {s}", de: "Erster schlechter Commit gefunden: {h} {s}", ru: "Найден первый плохой коммит: {h} {s}", ar: "تم العثور على أول إيداع سيئ: {h} {s}", es: "Primer commit malo encontrado: {h} {s}", fr: "Premier mauvais commit trouvé : {h} {s}", az: "İlk pis commit tapıldı: {h} {s}",
  },
  ghxBisectReset: {
    tr: "Bitir ve ilk dala dön", en: "Finish and return to the original branch", de: "Beenden und zum ursprünglichen Branch zurückkehren", ru: "Завершить и вернуться на исходную ветку", ar: "إنهاء والعودة إلى الفرع الأصلي", es: "Terminar y volver a la rama original", fr: "Terminer et revenir à la branche d’origine", az: "Bitir və ilk budağa qayıt",
  },
  ghxBisectResetConfirm: {
    tr: "Bisect sona erecek ve çalışma klasörü ilk dala dönecek. Devam edilsin mi?", en: "Bisect will end and the working folder returns to the original branch. Continue?", de: "Bisect wird beendet und der Arbeitsordner kehrt zum ursprünglichen Branch zurück. Fortfahren?", ru: "Bisect завершится, рабочая папка вернётся на исходную ветку. Продолжить?", ar: "سينتهي bisect ويعود مجلد العمل إلى الفرع الأصلي. هل تريد المتابعة؟", es: "Bisect terminará y la carpeta de trabajo volverá a la rama original. ¿Continuar?", fr: "Bisect va se terminer et le dossier de travail reviendra à la branche d’origine. Continuer ?", az: "Bisect bitəcək və iş qovluğu ilk budağa qayıdacaq. Davam edilsin?",
  },
  ghxBisectStarted: {
    tr: "Bisect başladı.", en: "Bisect started.", de: "Bisect gestartet.", ru: "Bisect запущен.", ar: "بدأ bisect.", es: "Bisect iniciado.", fr: "Bisect démarré.", az: "Bisect başladı.",
  },
  ghxBisectEnded: {
    tr: "Bisect sona erdi.", en: "Bisect finished.", de: "Bisect beendet.", ru: "Bisect завершён.", ar: "انتهى bisect.", es: "Bisect terminado.", fr: "Bisect terminé.", az: "Bisect bitdi.",
  },
  ghxBisectActive: {
    tr: "Zaten bir bisect sürüyor.", en: "A bisect is already running.", de: "Ein Bisect läuft bereits.", ru: "Bisect уже выполняется.", ar: "يوجد bisect قيد التشغيل بالفعل.", es: "Ya hay un bisect en curso.", fr: "Un bisect est déjà en cours.", az: "Artıq bir bisect davam edir.",
  },
  ghxBisectBadRef: {
    tr: "Commit geçersiz ya da bulunamadı.", en: "The commit is invalid or was not found.", de: "Der Commit ist ungültig oder wurde nicht gefunden.", ru: "Коммит недействителен или не найден.", ar: "الإيداع غير صالح أو لم يُعثر عليه.", es: "El commit no es válido o no se encontró.", fr: "Le commit est invalide ou introuvable.", az: "Commit yanlışdır və ya tapılmadı.",
  },
  ghxBisectFail: {
    tr: "Bisect işlemi tamamlanamadı.", en: "The bisect step failed.", de: "Der Bisect-Schritt ist fehlgeschlagen.", ru: "Не удалось выполнить шаг bisect.", ar: "فشلت خطوة bisect.", es: "El paso de bisect falló.", fr: "L’étape de bisect a échoué.", az: "Bisect addımı alınmadı.",
  },
} satisfies Record<string, Dict>;

export type GhxTextKey = keyof typeof GHX_TEXT;

registerTexts(GHX_TEXT);
