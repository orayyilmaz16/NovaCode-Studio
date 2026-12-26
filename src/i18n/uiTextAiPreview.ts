// AI / ayar / önizleme alanı metinleri (8 dil): uygulama içi onay, sohbet araması, komut yöneticisi, çalışma alanı ayarı, Ollama, öneri satırları, tema yuvaları, Markdown.
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const AIP_TEXT = {
  aipConfirmTitle: {
    tr: "Onay gerekli", en: "Confirmation needed", de: "Bestätigung erforderlich", ru: "Требуется подтверждение", ar: "التأكيد مطلوب", es: "Se necesita confirmación", fr: "Confirmation requise", az: "Təsdiq lazımdır",
  },
  aipConfirmOk: {
    tr: "Onayla", en: "Confirm", de: "Bestätigen", ru: "Подтвердить", ar: "تأكيد", es: "Confirmar", fr: "Confirmer", az: "Təsdiqlə",
  },
  aipConfirmCancel: {
    tr: "Vazgeç", en: "Cancel", de: "Abbrechen", ru: "Отмена", ar: "إلغاء", es: "Cancelar", fr: "Annuler", az: "Ləğv et",
  },
  aipMdSortBy: {
    tr: "{col} sütununa göre sırala", en: "Sort by {col}", de: "Nach {col} sortieren", ru: "Сортировать по столбцу {col}", ar: "فرز حسب العمود {col}", es: "Ordenar por {col}", fr: "Trier par {col}", az: "{col} sütununa görə sırala",
  },
  aipMdSortAsc: {
    tr: "artan", en: "ascending", de: "aufsteigend", ru: "по возрастанию", ar: "تصاعدي", es: "ascendente", fr: "croissant", az: "artan",
  },
  aipMdSortDesc: {
    tr: "azalan", en: "descending", de: "absteigend", ru: "по убыванию", ar: "تنازلي", es: "descendente", fr: "décroissant", az: "azalan",
  },
  aipMdFootnotes: {
    tr: "Dipnotlar", en: "Footnotes", de: "Fußnoten", ru: "Сноски", ar: "الحواشي", es: "Notas al pie", fr: "Notes de bas de page", az: "Qeydlər",
  },
  aipMdFnRef: {
    tr: "Dipnot {n}", en: "Footnote {n}", de: "Fußnote {n}", ru: "Сноска {n}", ar: "الحاشية {n}", es: "Nota {n}", fr: "Note {n}", az: "Qeyd {n}",
  },
  aipMdFnBack: {
    tr: "Metne dön", en: "Back to text", de: "Zurück zum Text", ru: "Вернуться к тексту", ar: "العودة إلى النص", es: "Volver al texto", fr: "Retour au texte", az: "Mətnə qayıt",
  },
  aipVarsTypes: {
    tr: "Tür: {{ad:uzun}} çok satırlı alan, {{ad:seç(a|b|c)}} seçim listesi (ilk seçenek varsayılan).", en: "Types: {{name:long}} is a multi-line field, {{name:select(a|b|c)}} is a choice list (the first option is the default).", de: "Typen: {{name:long}} ist ein mehrzeiliges Feld, {{name:select(a|b|c)}} eine Auswahlliste (die erste Option ist der Standard).", ru: "Типы: {{name:long}} — многострочное поле, {{name:select(a|b|c)}} — список выбора (первый вариант по умолчанию).", ar: "الأنواع: {{name:long}} حقل متعدد الأسطر، و{{name:select(a|b|c)}} قائمة اختيار (الخيار الأول هو الافتراضي).", es: "Tipos: {{name:long}} es un campo de varias líneas y {{name:select(a|b|c)}} una lista de opciones (la primera es la predeterminada).", fr: "Types : {{name:long}} est un champ multiligne, {{name:select(a|b|c)}} une liste de choix (la première option est la valeur par défaut).", az: "Tiplər: {{ad:uzun}} çoxsətirli sahədir, {{ad:seç(a|b|c)}} seçim siyahısıdır (ilk seçim defoltdur).",
  },
  aipLinePick: {
    tr: "Satırları seç", en: "Choose lines", de: "Zeilen auswählen", ru: "Выбрать строки", ar: "اختيار الأسطر", es: "Elegir líneas", fr: "Choisir les lignes", az: "Sətirləri seç",
  },
  aipLineHide: {
    tr: "Satır seçimini gizle", en: "Hide line selection", de: "Zeilenauswahl ausblenden", ru: "Скрыть выбор строк", ar: "إخفاء اختيار الأسطر", es: "Ocultar selección de líneas", fr: "Masquer la sélection de lignes", az: "Sətir seçimini gizlət",
  },
  aipLineAll: {
    tr: "Tümünü seç", en: "Select all", de: "Alle auswählen", ru: "Выбрать все", ar: "تحديد الكل", es: "Seleccionar todo", fr: "Tout sélectionner", az: "Hamısını seç",
  },
  aipLineNone: {
    tr: "Seçimi temizle", en: "Clear selection", de: "Auswahl aufheben", ru: "Снять выбор", ar: "مسح التحديد", es: "Quitar selección", fr: "Tout désélectionner", az: "Seçimi təmizlə",
  },
  aipLineApply: {
    tr: "Seçilenleri uygula ({n}/{total})", en: "Apply selected ({n}/{total})", de: "Auswahl anwenden ({n}/{total})", ru: "Применить выбранное ({n}/{total})", ar: "تطبيق المحدد ({n}/{total})", es: "Aplicar selección ({n}/{total})", fr: "Appliquer la sélection ({n}/{total})", az: "Seçilənləri tətbiq et ({n}/{total})",
  },
  aipLineAdded: {
    tr: "Eklenen satır", en: "Added line", de: "Hinzugefügte Zeile", ru: "Добавленная строка", ar: "سطر مضاف", es: "Línea añadida", fr: "Ligne ajoutée", az: "Əlavə olunan sətir",
  },
  aipLineRemoved: {
    tr: "Silinen satır", en: "Removed line", de: "Entfernte Zeile", ru: "Удалённая строка", ar: "سطر محذوف", es: "Línea eliminada", fr: "Ligne supprimée", az: "Silinən sətir",
  },
  aipLineGap: {
    tr: "{n} satır değişmedi", en: "{n} lines unchanged", de: "{n} Zeilen unverändert", ru: "{n} строк без изменений", ar: "{n} أسطر دون تغيير", es: "{n} líneas sin cambios", fr: "{n} lignes inchangées", az: "{n} sətir dəyişmədi",
  },
  aipLinePartial: {
    tr: "Kısmen kabul edildi: {n}/{total} satır", en: "Partly accepted: {n}/{total} lines", de: "Teilweise übernommen: {n}/{total} Zeilen", ru: "Принято частично: {n}/{total} строк", ar: "قُبل جزئيًا: {n}/{total} سطر", es: "Aceptado en parte: {n}/{total} líneas", fr: "Accepté en partie : {n}/{total} lignes", az: "Qismən qəbul edildi: {n}/{total} sətir",
  },
  aipSearchGoto: {
    tr: "Eşleşen iletiye git", en: "Go to the matching message", de: "Zur passenden Nachricht springen", ru: "Перейти к найденному сообщению", ar: "الانتقال إلى الرسالة المطابقة", es: "Ir al mensaje coincidente", fr: "Aller au message correspondant", az: "Uyğun mesaja get",
  },
  aipSearchMore: {
    tr: "+{n} ileti daha", en: "+{n} more messages", de: "+{n} weitere Nachrichten", ru: "ещё {n} сообщ.", ar: "+{n} رسائل أخرى", es: "+{n} mensajes más", fr: "+{n} messages de plus", az: "+{n} mesaj daha",
  },
  aipCmdTitle: {
    tr: "Klasördeki komutlar", en: "Commands in this folder", de: "Befehle in diesem Ordner", ru: "Команды в этой папке", ar: "الأوامر في هذا المجلد", es: "Comandos de esta carpeta", fr: "Commandes de ce dossier", az: "Qovluqdakı əmrlər",
  },
  aipCmdEmpty: {
    tr: "Bu klasörde kayıtlı komut yok.", en: "No commands saved in this folder.", de: "In diesem Ordner sind keine Befehle gespeichert.", ru: "В этой папке нет сохранённых команд.", ar: "لا توجد أوامر محفوظة في هذا المجلد.", es: "No hay comandos guardados en esta carpeta.", fr: "Aucune commande enregistrée dans ce dossier.", az: "Bu qovluqda saxlanmış əmr yoxdur.",
  },
  aipCmdNoWs: {
    tr: "Komutları görmek için önce bir klasör aç.", en: "Open a folder first to see its commands.", de: "Öffne zuerst einen Ordner, um Befehle zu sehen.", ru: "Сначала откройте папку, чтобы увидеть команды.", ar: "افتح مجلدًا أولًا لعرض الأوامر.", es: "Abre primero una carpeta para ver sus comandos.", fr: "Ouvre d’abord un dossier pour voir ses commandes.", az: "Əmrləri görmək üçün əvvəlcə qovluq aç.",
  },
  aipCmdUntrusted: {
    tr: "Düzenlemek ve silmek için bu klasöre güven vermelisin.", en: "Trust this folder to edit or delete commands.", de: "Vertraue diesem Ordner, um Befehle zu bearbeiten oder zu löschen.", ru: "Чтобы изменять и удалять команды, доверьте эту папку.", ar: "امنح هذا المجلد الثقة لتعديل الأوامر أو حذفها.", es: "Confía en esta carpeta para editar o borrar comandos.", fr: "Fais confiance à ce dossier pour modifier ou supprimer des commandes.", az: "Əmrləri redaktə etmək və silmək üçün bu qovluğa güvən.",
  },
  aipCmdDeleteConfirm: {
    tr: "“/{name}” komutu klasörden silinsin mi? Bu işlem geri alınamaz.", en: "Delete the “/{name}” command from the folder? This cannot be undone.", de: "Befehl „/{name}“ aus dem Ordner löschen? Das lässt sich nicht rückgängig machen.", ru: "Удалить команду «/{name}» из папки? Это действие нельзя отменить.", ar: "حذف الأمر «/{name}» من المجلد؟ لا يمكن التراجع عن ذلك.", es: "¿Borrar el comando «/{name}» de la carpeta? No se puede deshacer.", fr: "Supprimer la commande « /{name} » du dossier ? Action irréversible.", az: "“/{name}” əmri qovluqdan silinsin? Bu geri qaytarıla bilməz.",
  },
  aipCmdDeleted: {
    tr: "Silindi: {path}", en: "Deleted: {path}", de: "Gelöscht: {path}", ru: "Удалено: {path}", ar: "تم الحذف: {path}", es: "Borrado: {path}", fr: "Supprimé : {path}", az: "Silindi: {path}",
  },
  aipCmdSaved: {
    tr: "Kaydedildi: {path}", en: "Saved: {path}", de: "Gespeichert: {path}", ru: "Сохранено: {path}", ar: "تم الحفظ: {path}", es: "Guardado: {path}", fr: "Enregistré : {path}", az: "Yadda saxlanıldı: {path}",
  },
  aipCmdEditing: {
    tr: "Düzenleniyor: /{name}", en: "Editing: /{name}", de: "Bearbeitung: /{name}", ru: "Редактирование: /{name}", ar: "تعديل: /{name}", es: "Editando: /{name}", fr: "Modification : /{name}", az: "Redaktə: /{name}",
  },
  aipCmdSaveEdit: {
    tr: "Klasördeki komutu güncelle", en: "Update the command in the folder", de: "Befehl im Ordner aktualisieren", ru: "Обновить команду в папке", ar: "تحديث الأمر في المجلد", es: "Actualizar el comando en la carpeta", fr: "Mettre à jour la commande du dossier", az: "Qovluqdakı əmri yenilə",
  },
  aipCmdNotEditable: {
    tr: "Bu ad biçimi düzenlemeye uygun değil; yalnız silebilirsin.", en: "This name format cannot be edited; you can only delete it.", de: "Dieses Namensformat lässt sich nicht bearbeiten; du kannst es nur löschen.", ru: "Этот формат имени нельзя редактировать; можно только удалить.", ar: "لا يمكن تعديل صيغة هذا الاسم؛ يمكنك حذفه فقط.", es: "Este formato de nombre no se puede editar; solo puedes borrarlo.", fr: "Ce format de nom n’est pas modifiable ; tu peux seulement le supprimer.", az: "Bu ad formatı redaktə oluna bilməz; yalnız silə bilərsən.",
  },
  aipCmdFail: {
    tr: "İşlem yapılamadı.", en: "The action could not be completed.", de: "Die Aktion konnte nicht ausgeführt werden.", ru: "Не удалось выполнить действие.", ar: "تعذّر تنفيذ العملية.", es: "No se pudo completar la acción.", fr: "L’action n’a pas pu être effectuée.", az: "Əməliyyat yerinə yetirilmədi.",
  },
  aipWsTitle: {
    tr: "Çalışma alanı ayarı", en: "Workspace settings", de: "Arbeitsbereich-Einstellungen", ru: "Настройки рабочей области", ar: "إعدادات مساحة العمل", es: "Ajustes del espacio de trabajo", fr: "Paramètres de l’espace de travail", az: "İş sahəsi ayarları",
  },
  aipWsDesc: {
    tr: "Değiştirdiğin ayarları açık klasördeki .nova/settings.json dosyasına yazar; klasörü paylaştığın kişiler aynı ayarları uygulayabilir. Rıza, kimlik, sunucu, anahtar ve komut çalıştıran ayarlar hiç yazılmaz. Dosya yalnız bu cihazda, klasörde durur.", en: "Writes the settings you changed to .nova/settings.json in the open folder so people who share the folder can apply the same settings. Consent, identity, server, key and command-running settings are never written. The file stays on this device, in the folder.", de: "Schreibt deine geänderten Einstellungen in .nova/settings.json im geöffneten Ordner, damit Personen, die den Ordner teilen, dieselben Einstellungen anwenden können. Einwilligungs-, Identitäts-, Server-, Schlüssel- und Befehlseinstellungen werden nie geschrieben. Die Datei bleibt auf diesem Gerät im Ordner.", ru: "Записывает изменённые настройки в .nova/settings.json открытой папки, чтобы те, кто делит папку, могли применить те же настройки. Согласия, идентификаторы, серверы, ключи и настройки запуска команд не записываются. Файл остаётся на этом устройстве, в папке.", ar: "يكتب الإعدادات التي غيّرتها في ‎.nova/settings.json‎ داخل المجلد المفتوح ليطبّق من يشاركون المجلد الإعدادات نفسها. لا تُكتب إعدادات الموافقة والهوية والخادم والمفاتيح وتشغيل الأوامر أبدًا. يبقى الملف على هذا الجهاز داخل المجلد.", es: "Escribe los ajustes que cambiaste en .nova/settings.json de la carpeta abierta para que quienes comparten la carpeta apliquen los mismos ajustes. Nunca se escriben ajustes de consentimiento, identidad, servidor, claves ni de ejecución de comandos. El archivo queda en este dispositivo, en la carpeta.", fr: "Écrit les paramètres modifiés dans .nova/settings.json du dossier ouvert pour que les personnes qui partagent le dossier appliquent les mêmes paramètres. Les paramètres de consentement, d’identité, de serveur, de clés et d’exécution de commandes ne sont jamais écrits. Le fichier reste sur cet appareil, dans le dossier.", az: "Dəyişdiyin ayarları açıq qovluqdakı .nova/settings.json faylına yazır; qovluğu paylaşanlar eyni ayarları tətbiq edə bilər. Razılıq, kimlik, server, açar və əmr işlədən ayarlar heç vaxt yazılmır. Fayl yalnız bu cihazda, qovluqda qalır.",
  },
  aipWsWrite: {
    tr: "Çalışma alanı ayarı olarak yaz", en: "Write as workspace settings", de: "Als Arbeitsbereich-Einstellungen schreiben", ru: "Записать как настройки рабочей области", ar: "كتابة كإعدادات مساحة العمل", es: "Escribir como ajustes del espacio", fr: "Écrire comme paramètres de l’espace", az: "İş sahəsi ayarı kimi yaz",
  },
  aipWsApply: {
    tr: "Çalışma alanı ayarlarını uygula", en: "Apply workspace settings", de: "Arbeitsbereich-Einstellungen anwenden", ru: "Применить настройки рабочей области", ar: "تطبيق إعدادات مساحة العمل", es: "Aplicar ajustes del espacio", fr: "Appliquer les paramètres de l’espace", az: "İş sahəsi ayarlarını tətbiq et",
  },
  aipWsNeedFolder: {
    tr: "Bu özellik için önce bir klasör aç.", en: "Open a folder first to use this.", de: "Öffne dafür zuerst einen Ordner.", ru: "Сначала откройте папку.", ar: "افتح مجلدًا أولًا لاستخدام هذا.", es: "Abre primero una carpeta para usar esto.", fr: "Ouvre d’abord un dossier pour l’utiliser.", az: "Bunun üçün əvvəlcə qovluq aç.",
  },
  aipWsNeedTrust: {
    tr: "Bu klasöre önce güven vermelisin.", en: "Trust this folder first.", de: "Vertraue diesem Ordner zuerst.", ru: "Сначала доверьте эту папку.", ar: "امنح هذا المجلد الثقة أولًا.", es: "Primero confía en esta carpeta.", fr: "Fais d’abord confiance à ce dossier.", az: "Əvvəlcə bu qovluğa güvən.",
  },
  aipWsNone: {
    tr: "Yazılacak değiştirilmiş ayar yok.", en: "There are no changed settings to write.", de: "Es gibt keine geänderten Einstellungen zum Schreiben.", ru: "Нет изменённых настроек для записи.", ar: "لا توجد إعدادات معدّلة لكتابتها.", es: "No hay ajustes modificados para escribir.", fr: "Aucun paramètre modifié à écrire.", az: "Yazılacaq dəyişdirilmiş ayar yoxdur.",
  },
  aipWsWritten: {
    tr: "{n} ayar yazıldı: {path}", en: "{n} settings written: {path}", de: "{n} Einstellungen geschrieben: {path}", ru: "Записано настроек: {n}: {path}", ar: "تمت كتابة {n} إعدادًا: {path}", es: "{n} ajustes escritos: {path}", fr: "{n} paramètres écrits : {path}", az: "{n} ayar yazıldı: {path}",
  },
  aipWsSkipped: {
    tr: "{s} ayar gizlilik/güvenlik nedeniyle yazılmadı.", en: "{s} settings were left out for privacy/security reasons.", de: "{s} Einstellungen wurden aus Datenschutz-/Sicherheitsgründen ausgelassen.", ru: "{s} настроек пропущено по соображениям конфиденциальности и безопасности.", ar: "تم استثناء {s} إعدادًا لأسباب الخصوصية والأمان.", es: "{s} ajustes se omitieron por privacidad o seguridad.", fr: "{s} paramètres ont été exclus pour des raisons de confidentialité ou de sécurité.", az: "{s} ayar məxfilik/təhlükəsizlik səbəbilə yazılmadı.",
  },
  aipWsOverwrite: {
    tr: "Klasörde zaten bir çalışma alanı ayarı dosyası var. Üzerine yazılsın mı?", en: "This folder already has a workspace settings file. Overwrite it?", de: "In diesem Ordner gibt es bereits eine Einstellungsdatei. Überschreiben?", ru: "В папке уже есть файл настроек рабочей области. Перезаписать?", ar: "يوجد ملف إعدادات لمساحة العمل في المجلد بالفعل. هل تريد الكتابة فوقه؟", es: "La carpeta ya tiene un archivo de ajustes del espacio. ¿Sobrescribirlo?", fr: "Ce dossier contient déjà un fichier de paramètres. L’écraser ?", az: "Qovluqda artıq iş sahəsi ayar faylı var. Üzərinə yazılsın?",
  },
  aipWsApplyConfirm: {
    tr: "Bu klasördeki dosyadan {n} ayar uygulanacak (kişisel ayarların bu değerlerle değişir). Devam edilsin mi?", en: "{n} settings from this folder's file will be applied (your own settings change to these values). Continue?", de: "{n} Einstellungen aus der Datei dieses Ordners werden angewendet (deine eigenen Einstellungen ändern sich). Fortfahren?", ru: "Будет применено настроек из файла папки: {n} (ваши настройки изменятся). Продолжить?", ar: "سيتم تطبيق {n} إعدادًا من ملف هذا المجلد (ستتغير إعداداتك إلى هذه القيم). المتابعة؟", es: "Se aplicarán {n} ajustes del archivo de la carpeta (tus ajustes cambiarán). ¿Continuar?", fr: "{n} paramètres du fichier de ce dossier vont être appliqués (tes paramètres changeront). Continuer ?", az: "Bu qovluqdakı fayldan {n} ayar tətbiq olunacaq (öz ayarların dəyişəcək). Davam edilsin?",
  },
  aipWsApplied: {
    tr: "{n} ayar uygulandı.", en: "{n} settings applied.", de: "{n} Einstellungen angewendet.", ru: "Применено настроек: {n}.", ar: "تم تطبيق {n} إعدادًا.", es: "{n} ajustes aplicados.", fr: "{n} paramètres appliqués.", az: "{n} ayar tətbiq olundu.",
  },
  aipWsMissing: {
    tr: "Bu klasörde .nova/settings.json yok.", en: "There is no .nova/settings.json in this folder.", de: "In diesem Ordner gibt es keine .nova/settings.json.", ru: "В этой папке нет .nova/settings.json.", ar: "لا يوجد ‎.nova/settings.json‎ في هذا المجلد.", es: "Esta carpeta no tiene .nova/settings.json.", fr: "Ce dossier n’a pas de .nova/settings.json.", az: "Bu qovluqda .nova/settings.json yoxdur.",
  },
  aipWsBad: {
    tr: "Dosya geçersiz ya da uygulanabilir ayar içermiyor; hiçbir şey değişmedi.", en: "The file is invalid or has no applicable settings; nothing changed.", de: "Die Datei ist ungültig oder enthält keine anwendbaren Einstellungen; nichts wurde geändert.", ru: "Файл недействителен или не содержит применимых настроек; ничего не изменено.", ar: "الملف غير صالح أو لا يحتوي إعدادات قابلة للتطبيق؛ لم يتغير شيء.", es: "El archivo no es válido o no tiene ajustes aplicables; no cambió nada.", fr: "Le fichier est invalide ou sans paramètre applicable ; rien n’a changé.", az: "Fayl yararsızdır və ya tətbiq oluna bilən ayar yoxdur; heç nə dəyişmədi.",
  },
  aipWsFail: {
    tr: "Dosya yazılamadı ya da okunamadı.", en: "The file could not be written or read.", de: "Die Datei konnte nicht geschrieben oder gelesen werden.", ru: "Не удалось записать или прочитать файл.", ar: "تعذّرت كتابة الملف أو قراءته.", es: "No se pudo escribir o leer el archivo.", fr: "Le fichier n’a pas pu être écrit ou lu.", az: "Fayl yazıla və ya oxuna bilmədi.",
  },
  aipOllTitle: {
    tr: "Ollama modelleri", en: "Ollama models", de: "Ollama-Modelle", ru: "Модели Ollama", ar: "نماذج Ollama", es: "Modelos de Ollama", fr: "Modèles Ollama", az: "Ollama modelləri",
  },
  aipOllDesc: {
    tr: "Yalnız bu bilgisayardaki Ollama ile çalışır (127.0.0.1). Model indirmeyi Ollama yapar; NovaCode hiçbir içerik göndermez. İndirme internet kotanı ve diskini kullanır.", en: "Works only with Ollama on this computer (127.0.0.1). Ollama does the download; NovaCode sends no content. Downloads use your internet quota and disk.", de: "Funktioniert nur mit Ollama auf diesem Computer (127.0.0.1). Ollama lädt herunter; NovaCode sendet keine Inhalte. Downloads verbrauchen Datenvolumen und Speicherplatz.", ru: "Работает только с Ollama на этом компьютере (127.0.0.1). Загрузку выполняет Ollama; NovaCode ничего не отправляет. Загрузка расходует трафик и место на диске.", ar: "يعمل فقط مع Ollama على هذا الحاسوب (127.0.0.1). تنفّذ Ollama التنزيل ولا ترسل NovaCode أي محتوى. يستهلك التنزيل باقة الإنترنت ومساحة القرص.", es: "Funciona solo con Ollama en este equipo (127.0.0.1). Ollama hace la descarga; NovaCode no envía contenido. La descarga usa tu cuota de internet y disco.", fr: "Fonctionne uniquement avec Ollama sur cet ordinateur (127.0.0.1). Ollama télécharge ; NovaCode n’envoie aucun contenu. Le téléchargement consomme ton forfait et ton disque.", az: "Yalnız bu kompüterdəki Ollama ilə işləyir (127.0.0.1). Yükləməni Ollama edir; NovaCode heç bir məzmun göndərmir. Yükləmə internet kotanı və diski işlədir.",
  },
  aipOllDown: {
    tr: "Ollama çalışmıyor ya da erişilemiyor.", en: "Ollama is not running or cannot be reached.", de: "Ollama läuft nicht oder ist nicht erreichbar.", ru: "Ollama не запущена или недоступна.", ar: "Ollama لا تعمل أو لا يمكن الوصول إليها.", es: "Ollama no está en ejecución o no es accesible.", fr: "Ollama ne tourne pas ou est injoignable.", az: "Ollama işləmir və ya əlçatmazdır.",
  },
  aipOllEmpty: {
    tr: "Yüklü model yok.", en: "No models installed.", de: "Keine Modelle installiert.", ru: "Нет установленных моделей.", ar: "لا توجد نماذج مثبتة.", es: "No hay modelos instalados.", fr: "Aucun modèle installé.", az: "Quraşdırılmış model yoxdur.",
  },
  aipOllNamePh: {
    tr: "Model adı (örn. qwen2.5-coder:7b)", en: "Model name (e.g. qwen2.5-coder:7b)", de: "Modellname (z. B. qwen2.5-coder:7b)", ru: "Имя модели (напр. qwen2.5-coder:7b)", ar: "اسم النموذج (مثل qwen2.5-coder:7b)", es: "Nombre del modelo (p. ej. qwen2.5-coder:7b)", fr: "Nom du modèle (ex. qwen2.5-coder:7b)", az: "Model adı (məs. qwen2.5-coder:7b)",
  },
  aipOllPull: {
    tr: "Modeli çek", en: "Pull model", de: "Modell laden", ru: "Загрузить модель", ar: "سحب النموذج", es: "Descargar modelo", fr: "Télécharger le modèle", az: "Modeli yüklə",
  },
  aipOllPullConfirm: {
    tr: "“{name}” indirilecek. Bu bir internet indirmesidir ve birkaç GB olabilir. Devam edilsin mi?", en: "“{name}” will be downloaded. This is an internet download and can be several GB. Continue?", de: "„{name}“ wird heruntergeladen. Das ist ein Internet-Download und kann mehrere GB groß sein. Fortfahren?", ru: "Будет загружена «{name}». Это загрузка из интернета, она может занять несколько ГБ. Продолжить?", ar: "سيتم تنزيل «{name}». هذا تنزيل من الإنترنت وقد يبلغ عدة غيغابايت. المتابعة؟", es: "Se descargará «{name}». Es una descarga de internet y puede ocupar varios GB. ¿Continuar?", fr: "« {name} » va être téléchargé. C’est un téléchargement internet pouvant faire plusieurs Go. Continuer ?", az: "“{name}” yüklənəcək. Bu internet yükləməsidir və bir neçə GB ola bilər. Davam edilsin?",
  },
  aipOllCancel: {
    tr: "İndirmeyi durdur", en: "Stop download", de: "Download abbrechen", ru: "Остановить загрузку", ar: "إيقاف التنزيل", es: "Detener descarga", fr: "Arrêter le téléchargement", az: "Yükləməni dayandır",
  },
  aipOllDelete: {
    tr: "Modeli sil", en: "Delete model", de: "Modell löschen", ru: "Удалить модель", ar: "حذف النموذج", es: "Borrar modelo", fr: "Supprimer le modèle", az: "Modeli sil",
  },
  aipOllDeleteConfirm: {
    tr: "“{name}” modeli bu bilgisayardan silinsin mi? Gerekirse yeniden indirmen gerekir.", en: "Delete the “{name}” model from this computer? You would need to download it again.", de: "Modell „{name}“ von diesem Computer löschen? Du müsstest es erneut herunterladen.", ru: "Удалить модель «{name}» с этого компьютера? При необходимости её придётся загрузить снова.", ar: "حذف النموذج «{name}» من هذا الحاسوب؟ ستحتاج إلى تنزيله مجددًا عند الحاجة.", es: "¿Borrar el modelo «{name}» de este equipo? Tendrías que descargarlo de nuevo.", fr: "Supprimer le modèle « {name} » de cet ordinateur ? Il faudrait le retélécharger.", az: "“{name}” modeli bu kompüterdən silinsin? Lazım olsa yenidən yükləməli olacaqsan.",
  },
  aipOllBadName: {
    tr: "Geçersiz model adı. “ad” ya da “ad-alanı/ad:etiket” biçimini kullan.", en: "Invalid model name. Use “name” or “namespace/name:tag”.", de: "Ungültiger Modellname. Nutze „name“ oder „namespace/name:tag“.", ru: "Недопустимое имя модели. Используйте «name» или «namespace/name:tag».", ar: "اسم النموذج غير صالح. استخدم «name» أو «namespace/name:tag».", es: "Nombre de modelo no válido. Usa «name» o «namespace/name:tag».", fr: "Nom de modèle invalide. Utilise « name » ou « namespace/name:tag ».", az: "Yanlış model adı. “ad” və ya “ad-sahəsi/ad:etiket” formatını işlət.",
  },
  aipOllDone: {
    tr: "{name} hazır.", en: "{name} is ready.", de: "{name} ist bereit.", ru: "{name} готова.", ar: "{name} جاهز.", es: "{name} está listo.", fr: "{name} est prêt.", az: "{name} hazırdır.",
  },
  aipOllDeleted: {
    tr: "{name} silindi.", en: "{name} deleted.", de: "{name} gelöscht.", ru: "{name} удалена.", ar: "تم حذف {name}.", es: "{name} borrado.", fr: "{name} supprimé.", az: "{name} silindi.",
  },
  aipOllFail: {
    tr: "İşlem başarısız oldu.", en: "The action failed.", de: "Die Aktion ist fehlgeschlagen.", ru: "Действие не удалось.", ar: "فشلت العملية.", es: "La acción falló.", fr: "L’action a échoué.", az: "Əməliyyat uğursuz oldu.",
  },
  aipOllBusy: {
    tr: "Zaten bir indirme sürüyor.", en: "A download is already in progress.", de: "Es läuft bereits ein Download.", ru: "Загрузка уже идёт.", ar: "هناك تنزيل جارٍ بالفعل.", es: "Ya hay una descarga en curso.", fr: "Un téléchargement est déjà en cours.", az: "Artıq bir yükləmə gedir.",
  },
  aipOllRefresh: {
    tr: "Listeyi yenile", en: "Refresh list", de: "Liste aktualisieren", ru: "Обновить список", ar: "تحديث القائمة", es: "Actualizar lista", fr: "Actualiser la liste", az: "Siyahını yenilə",
  },
  aipOllProgress: {
    tr: "{name}: {status} {percent}", en: "{name}: {status} {percent}", de: "{name}: {status} {percent}", ru: "{name}: {status} {percent}", ar: "{name}: {status} {percent}", es: "{name}: {status} {percent}", fr: "{name} : {status} {percent}", az: "{name}: {status} {percent}",
  },
  aipThTitle: {
    tr: "Tema galerisi", en: "Theme gallery", de: "Themengalerie", ru: "Галерея тем", ar: "معرض السمات", es: "Galería de temas", fr: "Galerie de thèmes", az: "Tema qalereyası",
  },
  aipThDesc: {
    tr: "Kendi temalarını en çok 5 yuvada bu cihazda sakla; istediğini tek tıkla uygula. Hiçbir tema cihazdan çıkmaz.", en: "Keep up to 5 of your own themes on this device and apply any with one click. No theme leaves the device.", de: "Speichere bis zu 5 eigene Themen auf diesem Gerät und wende sie mit einem Klick an. Kein Thema verlässt das Gerät.", ru: "Храните до 5 своих тем на этом устройстве и применяйте одним щелчком. Темы не покидают устройство.", ar: "احتفظ بما يصل إلى 5 سمات خاصة بك على هذا الجهاز وطبّق أيًّا منها بنقرة. لا تغادر أي سمة الجهاز.", es: "Guarda hasta 5 temas propios en este dispositivo y aplica cualquiera con un clic. Ningún tema sale del dispositivo.", fr: "Garde jusqu’à 5 thèmes personnels sur cet appareil et applique-les en un clic. Aucun thème ne quitte l’appareil.", az: "Bu cihazda 5-ə qədər öz temanı saxla və bir kliklə tətbiq et. Heç bir tema cihazdan çıxmır.",
  },
  aipThSlot: {
    tr: "Yuva {n}", en: "Slot {n}", de: "Platz {n}", ru: "Ячейка {n}", ar: "الخانة {n}", es: "Ranura {n}", fr: "Emplacement {n}", az: "Yuva {n}",
  },
  aipThEmpty: {
    tr: "Boş", en: "Empty", de: "Leer", ru: "Пусто", ar: "فارغة", es: "Vacía", fr: "Vide", az: "Boş",
  },
  aipThUse: {
    tr: "Uygula", en: "Apply", de: "Anwenden", ru: "Применить", ar: "تطبيق", es: "Aplicar", fr: "Appliquer", az: "Tətbiq et",
  },
  aipThActive: {
    tr: "Etkin", en: "Active", de: "Aktiv", ru: "Активна", ar: "نشطة", es: "Activa", fr: "Active", az: "Aktiv",
  },
  aipThSave: {
    tr: "Geçerli temayı buraya kaydet", en: "Save the current theme here", de: "Aktuelles Thema hier speichern", ru: "Сохранить текущую тему сюда", ar: "حفظ السمة الحالية هنا", es: "Guardar aquí el tema actual", fr: "Enregistrer ici le thème actuel", az: "Cari temanı bura saxla",
  },
  aipThSaved: {
    tr: "“{name}” {slot} yuvasına kaydedildi.", en: "“{name}” saved to {slot}.", de: "„{name}“ in {slot} gespeichert.", ru: "«{name}» сохранена: {slot}.", ar: "تم حفظ «{name}» في {slot}.", es: "«{name}» guardado en {slot}.", fr: "« {name} » enregistré dans {slot}.", az: "“{name}” {slot} yuvasına saxlanıldı.",
  },
  aipThDelete: {
    tr: "Temayı sil", en: "Delete theme", de: "Thema löschen", ru: "Удалить тему", ar: "حذف السمة", es: "Borrar tema", fr: "Supprimer le thème", az: "Temanı sil",
  },
  aipThDeleteConfirm: {
    tr: "“{name}” teması silinsin mi? Bu işlem geri alınamaz.", en: "Delete the “{name}” theme? This cannot be undone.", de: "Thema „{name}“ löschen? Das lässt sich nicht rückgängig machen.", ru: "Удалить тему «{name}»? Это действие нельзя отменить.", ar: "حذف السمة «{name}»؟ لا يمكن التراجع عن ذلك.", es: "¿Borrar el tema «{name}»? No se puede deshacer.", fr: "Supprimer le thème « {name} » ? Action irréversible.", az: "“{name}” temasını sil? Bu geri qaytarıla bilməz.",
  },
  aipThImportTo: {
    tr: "İçe aktarılan tema kaydedilecek yuva", en: "Slot for the imported theme", de: "Platz für das importierte Thema", ru: "Ячейка для импортируемой темы", ar: "خانة السمة المستوردة", es: "Ranura del tema importado", fr: "Emplacement du thème importé", az: "İdxal olunan temanın yuvası",
  },
  aipThName: {
    tr: "Tema adı", en: "Theme name", de: "Themenname", ru: "Название темы", ar: "اسم السمة", es: "Nombre del tema", fr: "Nom du thème", az: "Tema adı",
  },
  aipThOverwrite: {
    tr: "“{name}” yuvasındaki tema üzerine yazılsın mı? Bu işlem geri alınamaz.", en: "Overwrite the theme in “{name}”? This cannot be undone.", de: "Das Thema in „{name}“ überschreiben? Das lässt sich nicht rückgängig machen.", ru: "Перезаписать тему в «{name}»? Это действие нельзя отменить.", ar: "الكتابة فوق السمة في «{name}»؟ لا يمكن التراجع عن ذلك.", es: "¿Sobrescribir el tema de «{name}»? No se puede deshacer.", fr: "Écraser le thème de « {name} » ? Action irréversible.", az: "“{name}” yuvasındakı tema üzərinə yazılsın? Bu geri qaytarıla bilməz.",
  },
  aipOllRecTitle: {
    tr: "Önerilen modeller", en: "Recommended models", de: "Empfohlene Modelle", ru: "Рекомендуемые модели", ar: "النماذج الموصى بها", es: "Modelos recomendados", fr: "Modèles recommandés", az: "Tövsiyə olunan modellər",
  },
  aipOllRecMem: {
    tr: "Bellek: {total} GB (şu an boş ≈ {free} GB)", en: "Memory: {total} GB (≈ {free} GB free now)", de: "Speicher: {total} GB (jetzt ≈ {free} GB frei)", ru: "Память: {total} ГБ (сейчас свободно ≈ {free} ГБ)", ar: "الذاكرة: {total} غيغابايت (المتاح الآن ≈ {free} غيغابايت)", es: "Memoria: {total} GB (≈ {free} GB libres ahora)", fr: "Mémoire : {total} Go (≈ {free} Go libres actuellement)", az: "Yaddaş: {total} GB (hazırda ≈ {free} GB boş)",
  },
  aipOllRoleComplete: {
    tr: "tamamlama", en: "completion", de: "Vervollständigung", ru: "автодополнение", ar: "إكمال", es: "autocompletado", fr: "complétion", az: "tamamlama",
  },
  aipOllRoleChat: {
    tr: "sohbet", en: "chat", de: "Chat", ru: "чат", ar: "محادثة", es: "chat", fr: "discussion", az: "söhbət",
  },
  aipOllRoleAgent: {
    tr: "ajan", en: "agent", de: "Agent", ru: "агент", ar: "وكيل", es: "agente", fr: "agent", az: "agent",
  },
  aipOllFitOk: {
    tr: "uygun", en: "fits", de: "passt", ru: "подходит", ar: "مناسب", es: "cabe", fr: "convient", az: "uyğundur",
  },
  aipOllFitTight: {
    tr: "sınırda (boş bellek az)", en: "tight (little free memory)", de: "knapp (wenig freier Speicher)", ru: "на пределе (мало свободной памяти)", ar: "على الحد (ذاكرة متاحة قليلة)", es: "justo (poca memoria libre)", fr: "juste (peu de mémoire libre)", az: "sərhəddə (boş yaddaş az)",
  },
  aipOllFitLow: {
    tr: "bellek yetersiz", en: "not enough memory", de: "zu wenig Speicher", ru: "не хватает памяти", ar: "الذاكرة غير كافية", es: "memoria insuficiente", fr: "mémoire insuffisante", az: "yaddaş çatmır",
  },
  aipOllFitUnknown: {
    tr: "bellek bilinmiyor", en: "memory unknown", de: "Speicher unbekannt", ru: "память неизвестна", ar: "الذاكرة غير معروفة", es: "memoria desconocida", fr: "mémoire inconnue", az: "yaddaş bilinmir",
  },
  aipOllInstalled: {
    tr: "kurulu", en: "installed", de: "installiert", ru: "установлена", ar: "مثبّت", es: "instalado", fr: "installé", az: "quraşdırılıb",
  },
  aipOllUse: {
    tr: "Seç", en: "Select", de: "Wählen", ru: "Выбрать", ar: "اختيار", es: "Elegir", fr: "Choisir", az: "Seç",
  },
  aipOllRecNote: {
    tr: "Boyutlar yaklaşıktır. 'Seç' yalnızca adı kutuya yazar; indirme onay sorulduktan sonra başlar ve internet kotası ile disk kullanır (indirmeyi Ollama yapar).", en: "Sizes are approximate. 'Select' only fills the name box; the download starts after you confirm and uses data and disk (Ollama does the download).", de: "Größen sind ungefähr. 'Wählen' trägt nur den Namen ein; der Download startet nach deiner Bestätigung und nutzt Datenvolumen und Speicherplatz (Ollama lädt herunter).", ru: "Размеры приблизительные. «Выбрать» лишь вписывает имя; загрузка начнётся после подтверждения и расходует трафик и диск (загружает Ollama).", ar: "الأحجام تقريبية. «اختيار» يكتب الاسم فقط؛ يبدأ التنزيل بعد تأكيدك ويستهلك البيانات والقرص (Ollama هو من ينزّل).", es: "Los tamaños son aproximados. 'Elegir' solo rellena el nombre; la descarga empieza tras confirmar y usa datos y disco (Ollama descarga).", fr: "Les tailles sont approximatives. « Choisir » remplit seulement le nom ; le téléchargement démarre après confirmation et consomme données et disque (c’est Ollama qui télécharge).", az: "Ölçülər təqribidir. 'Seç' yalnız adı yazır; endirmə təsdiqdən sonra başlayır və data ilə disk işlədir (endirməni Ollama edir).",
  },
  mcTitle: {
    tr: "Modelleri karşılaştır", en: "Compare models", de: "Modelle vergleichen", ru: "Сравнить модели", ar: "مقارنة النماذج", es: "Comparar modelos", fr: "Comparer les modèles", az: "Modelləri müqayisə et",
  },
  mcQuestion: {
    tr: "Her iki modele sorulacak soru", en: "Question for both models", de: "Frage an beide Modelle", ru: "Вопрос для обеих моделей", ar: "السؤال لكلا النموذجين", es: "Pregunta para ambos modelos", fr: "Question pour les deux modèles", az: "Hər iki modelə sual",
  },
  mcModelA: {
    tr: "Model A", en: "Model A", de: "Modell A", ru: "Модель A", ar: "النموذج A", es: "Modelo A", fr: "Modèle A", az: "Model A",
  },
  mcModelB: {
    tr: "Model B", en: "Model B", de: "Modell B", ru: "Модель B", ar: "النموذج B", es: "Modelo B", fr: "Modèle B", az: "Model B",
  },
  mcRun: {
    tr: "Karşılaştır", en: "Compare", de: "Vergleichen", ru: "Сравнить", ar: "قارن", es: "Comparar", fr: "Comparer", az: "Müqayisə et",
  },
  mcBusy: {
    tr: "Modeller sırayla çalışıyor…", en: "Models are running one after the other…", de: "Modelle laufen nacheinander…", ru: "Модели работают по очереди…", ar: "تعمل النماذج واحدًا تلو الآخر…", es: "Los modelos se ejecutan uno tras otro…", fr: "Les modèles s’exécutent l’un après l’autre…", az: "Modellər ardıcıl işləyir…",
  },
  mcFailed: {
    tr: "Bu model yanıt vermedi.", en: "This model did not answer.", de: "Dieses Modell hat nicht geantwortet.", ru: "Эта модель не ответила.", ar: "لم يستجب هذا النموذج.", es: "Este modelo no respondió.", fr: "Ce modèle n’a pas répondu.", az: "Bu model cavab vermədi.",
  },
  mcSimilar: {
    tr: "Satır benzerliği: %{p} · yalnız A'da {a} satır, yalnız B'de {b} satır", en: "Line similarity: {p}% · {a} line(s) only in A, {b} only in B", de: "Zeilenähnlichkeit: {p} % · {a} Zeile(n) nur in A, {b} nur in B", ru: "Сходство строк: {p}% · только в A: {a}, только в B: {b}", ar: "تشابه الأسطر: {p}% · {a} سطر فقط في A و{b} فقط في B", es: "Similitud de líneas: {p} % · {a} línea(s) solo en A, {b} solo en B", fr: "Similarité des lignes : {p} % · {a} ligne(s) seulement en A, {b} seulement en B", az: "Sətir oxşarlığı: {p}% · yalnız A-da {a}, yalnız B-də {b} sətir",
  },
  mcCopy: {
    tr: "Yanıtı kopyala", en: "Copy answer", de: "Antwort kopieren", ru: "Копировать ответ", ar: "نسخ الإجابة", es: "Copiar respuesta", fr: "Copier la réponse", az: "Cavabı kopyala",
  },
  mcCopied: {
    tr: "Kopyalandı", en: "Copied", de: "Kopiert", ru: "Скопировано", ar: "تم النسخ", es: "Copiado", fr: "Copié", az: "Kopyalandı",
  },
  mcNote: {
    tr: "Soru yalnız yerel Ollama'ya gider, saklanmaz; sırlar maskelenir. Kod yapıştırıyorsan gizli bilgileri sil. Modeller sırayla çalışır, büyük modellerde birkaç dakika sürebilir.", en: "The question only goes to your local Ollama and is not stored; secrets are masked. Remove secrets from pasted code. Models run one after the other and big ones can take minutes.", de: "Die Frage geht nur an dein lokales Ollama und wird nicht gespeichert; Geheimnisse werden maskiert. Entferne Geheimnisse aus eingefügtem Code. Modelle laufen nacheinander; große können Minuten brauchen.", ru: "Вопрос уходит только в ваш локальный Ollama и не сохраняется; секреты маскируются. Удалите секреты из вставленного кода. Модели работают по очереди, большие могут занять минуты.", ar: "يُرسل السؤال إلى Ollama المحلي فقط ولا يُخزَّن؛ تُخفى الأسرار. احذف الأسرار من الشيفرة الملصقة. تعمل النماذج بالتتابع وقد تستغرق الكبيرة دقائق.", es: "La pregunta solo va a tu Ollama local y no se guarda; los secretos se enmascaran. Quita secretos del código pegado. Los modelos se ejecutan uno tras otro y los grandes pueden tardar minutos.", fr: "La question va uniquement à votre Ollama local et n’est pas conservée ; les secrets sont masqués. Retirez les secrets du code collé. Les modèles s’exécutent l’un après l’autre ; les gros peuvent prendre des minutes.", az: "Sual yalnız yerli Ollama-ya gedir və saxlanmır; sirlər maskalanır. Yapışdırdığın koddan sirləri sil. Modellər ardıcıl işləyir, böyüklər dəqiqələr çəkə bilər.",
  },
  libTitle: {
    tr: "Referans kitaplık", en: "Reference library", de: "Referenzbibliothek", ru: "Справочная библиотека", ar: "المكتبة المرجعية", es: "Biblioteca de referencia", fr: "Bibliothèque de référence", az: "İstinad kitabxanası",
  },
  libDesc: {
    tr: "Kendi belge klasörünü seç (md, txt, html). Sohbette @library yazınca iletin bu belgelerde aranır ve en ilgili parçalar modele eklenir. İnternetten hiçbir şey çekilmez; dosyaları sen koyarsın.", en: "Pick your own folder of documents (md, txt, html). Typing @library in chat searches them with your message and adds the best matching passages for the model. Nothing is fetched from the internet; you provide the files.", de: "Wähle deinen eigenen Dokumentenordner (md, txt, html). Mit @library im Chat wird deine Nachricht darin gesucht und die besten Passagen werden dem Modell mitgegeben. Es wird nichts aus dem Internet geladen; du legst die Dateien selbst ab.", ru: "Выберите свою папку с документами (md, txt, html). Набрав @library в чате, вы запускаете поиск по ним по тексту сообщения, и лучшие фрагменты добавляются для модели. Из интернета ничего не загружается; файлы кладёте вы.", ar: "اختر مجلد مستنداتك (md وtxt وhtml). عند كتابة @library في المحادثة يُبحث في رسالتك داخلها وتُضاف أفضل المقاطع للنموذج. لا يُجلب شيء من الإنترنت؛ أنت من تضع الملفات.", es: "Elige tu propia carpeta de documentos (md, txt, html). Al escribir @library en el chat se busca con tu mensaje y se añaden los mejores fragmentos para el modelo. No se descarga nada de internet; tú pones los archivos.", fr: "Choisissez votre propre dossier de documents (md, txt, html). Écrire @library dans le chat lance une recherche avec votre message et ajoute les meilleurs passages pour le modèle. Rien n’est téléchargé sur internet ; vous fournissez les fichiers.", az: "Öz sənəd qovluğunu seç (md, txt, html). Söhbətdə @library yazanda mesajın bu sənədlərdə axtarılır və ən uyğun hissələr modelə əlavə olunur. İnternetdən heç nə çəkilmir; faylları özün qoyursan.",
  },
  libChoose: {
    tr: "Klasör seç…", en: "Choose folder…", de: "Ordner wählen…", ru: "Выбрать папку…", ar: "اختيار مجلد…", es: "Elegir carpeta…", fr: "Choisir un dossier…", az: "Qovluq seç…",
  },
  libClear: {
    tr: "Kitaplığı kaldır", en: "Remove library", de: "Bibliothek entfernen", ru: "Убрать библиотеку", ar: "إزالة المكتبة", es: "Quitar biblioteca", fr: "Retirer la bibliothèque", az: "Kitabxananı sil",
  },
  libNone: {
    tr: "Kitaplık seçilmedi.", en: "No library selected.", de: "Keine Bibliothek gewählt.", ru: "Библиотека не выбрана.", ar: "لم تُحدَّد مكتبة.", es: "No hay biblioteca seleccionada.", fr: "Aucune bibliothèque sélectionnée.", az: "Kitabxana seçilməyib.",
  },
  libStatus: {
    tr: "{files} dosya, {chunks} parça dizinlendi (yalnız bellekte).", en: "{files} files, {chunks} passages indexed (in memory only).", de: "{files} Dateien, {chunks} Abschnitte indiziert (nur im Speicher).", ru: "Проиндексировано файлов: {files}, фрагментов: {chunks} (только в памяти).", ar: "تمت فهرسة {files} ملف و{chunks} مقطع (في الذاكرة فقط).", es: "{files} archivos, {chunks} fragmentos indexados (solo en memoria).", fr: "{files} fichiers, {chunks} passages indexés (en mémoire uniquement).", az: "{files} fayl, {chunks} hissə indekslənib (yalnız yaddaşda).",
  },
  libTruncated: {
    tr: "Sınır aşıldı: dosyaların bir kısmı atlandı (en çok 400 dosya).", en: "Limit reached: some files were skipped (max 400 files).", de: "Limit erreicht: einige Dateien wurden übersprungen (max. 400).", ru: "Достигнут лимит: часть файлов пропущена (максимум 400).", ar: "تم بلوغ الحد: تم تخطي بعض الملفات (الحد 400 ملف).", es: "Límite alcanzado: se omitieron algunos archivos (máx. 400).", fr: "Limite atteinte : certains fichiers ont été ignorés (max. 400).", az: "Limit aşıldı: bəzi fayllar atlandı (ən çox 400).",
  },
  libPrivacy: {
    tr: "Eşleşen parçalar (sırlar maskelenir) yalnız yerel modele gider. Dizin diske yazılmaz; yalnız klasör yolu bu bilgisayarda saklanır.", en: "Matching passages (secrets masked) go only to your local model. The index is not written to disk; only the folder path is stored on this computer.", de: "Passende Abschnitte (Geheimnisse maskiert) gehen nur an dein lokales Modell. Der Index wird nicht auf die Festplatte geschrieben; nur der Ordnerpfad wird auf diesem Computer gespeichert.", ru: "Найденные фрагменты (секреты маскируются) уходят только в вашу локальную модель. Индекс на диск не пишется; на этом компьютере хранится лишь путь к папке.", ar: "تُرسل المقاطع المطابقة (مع إخفاء الأسرار) إلى نموذجك المحلي فقط. لا يُكتب الفهرس على القرص؛ يُخزَّن مسار المجلد فقط على هذا الحاسوب.", es: "Los fragmentos coincidentes (secretos enmascarados) van solo a tu modelo local. El índice no se escribe en disco; solo se guarda la ruta de la carpeta en este equipo.", fr: "Les passages correspondants (secrets masqués) vont uniquement à votre modèle local. L’index n’est pas écrit sur disque ; seul le chemin du dossier est conservé sur cet ordinateur.", az: "Uyğun hissələr (sirlər maskalanır) yalnız yerli modelə gedir. İndeks diskə yazılmır; yalnız qovluq yolu bu kompüterdə saxlanır.",
  },
  evTitle: {
    tr: "Ajan değerlendirmeleri", en: "Agent evaluations", de: "Agenten-Bewertungen", ru: "Оценки агента", ar: "تقييمات الوكيل", es: "Evaluaciones del agente", fr: "Évaluations de l’agent", az: "Agent qiymətləndirmələri",
  },
  evDesc: {
    tr: "Çalışma klasöründeki .nova/evals/*.json dosyalarında görev ve beklenen doğrulama tanımla. 'İstemi gönder' görevi ajana verir; ajan bitince 'Doğrula' kontrolleri çalıştırır ve geçti/kaldı gösterir. Model ya da yönergeyi değiştirip aynı görevi yeniden koşarak sonuçları karşılaştırabilirsin.", en: "Define tasks with expected checks in .nova/evals/*.json inside your workspace. 'Send prompt' gives the task to the agent; when it finishes, 'Verify' runs the checks and shows pass/fail. Change the model or instructions and re-run the same task to compare results.", de: "Definiere Aufgaben mit erwarteten Prüfungen in .nova/evals/*.json im Arbeitsordner. 'Prompt senden' gibt dem Agenten die Aufgabe; nach dem Lauf führt 'Prüfen' die Checks aus und zeigt bestanden/durchgefallen. Ändere Modell oder Anweisungen und führe dieselbe Aufgabe erneut aus, um Ergebnisse zu vergleichen.", ru: "Описывайте задачи и ожидаемые проверки в .nova/evals/*.json в рабочей папке. «Отправить запрос» передаёт задачу агенту; после завершения «Проверить» запускает проверки и показывает пройдено/не пройдено. Меняйте модель или инструкции и запускайте ту же задачу снова, чтобы сравнивать результаты.", ar: "عرّف المهام والتحققات المتوقعة في ملفات .nova/evals/*.json داخل مجلد العمل. «إرسال الطلب» يعطي المهمة للوكيل؛ وعند انتهائه يشغّل «تحقق» الفحوص ويعرض نجح/فشل. غيّر النموذج أو التعليمات وأعد تشغيل المهمة نفسها للمقارنة.", es: "Define tareas con comprobaciones esperadas en .nova/evals/*.json dentro de tu carpeta de trabajo. 'Enviar prompt' da la tarea al agente; al terminar, 'Verificar' ejecuta las comprobaciones y muestra aprobado/fallido. Cambia el modelo o las instrucciones y repite la tarea para comparar resultados.", fr: "Définissez des tâches avec des vérifications attendues dans .nova/evals/*.json de votre dossier de travail. « Envoyer le prompt » confie la tâche à l’agent ; une fois terminé, « Vérifier » lance les contrôles et affiche réussi/échoué. Changez de modèle ou d’instructions et relancez la même tâche pour comparer.", az: "İş qovluğundakı .nova/evals/*.json fayllarında tapşırıq və gözlənilən yoxlamaları təyin et. 'Sorğunu göndər' tapşırığı agentə verir; bitəndə 'Yoxla' yoxlamaları işlədir və keçdi/qaldı göstərir. Modeli və ya təlimatı dəyişib eyni tapşırığı təkrar işlədərək nəticələri müqayisə edə bilərsən.",
  },
  evSend: {
    tr: "İstemi gönder", en: "Send prompt", de: "Prompt senden", ru: "Отправить запрос", ar: "إرسال الطلب", es: "Enviar prompt", fr: "Envoyer le prompt", az: "Sorğunu göndər",
  },
  evVerify: {
    tr: "Doğrula", en: "Verify", de: "Prüfen", ru: "Проверить", ar: "تحقق", es: "Verificar", fr: "Vérifier", az: "Yoxla",
  },
  evPass: {
    tr: "geçti", en: "pass", de: "bestanden", ru: "пройдено", ar: "نجح", es: "aprobado", fr: "réussi", az: "keçdi",
  },
  evFail: {
    tr: "kaldı", en: "fail", de: "durchgefallen", ru: "не пройдено", ar: "فشل", es: "fallido", fr: "échoué", az: "qaldı",
  },
  evSkipped: {
    tr: "atlandı", en: "skipped", de: "übersprungen", ru: "пропущено", ar: "تم التخطي", es: "omitido", fr: "ignoré", az: "atlandı",
  },
  evSummary: {
    tr: "{pass}/{total} kontrol geçti", en: "{pass}/{total} checks passed", de: "{pass}/{total} Prüfungen bestanden", ru: "Пройдено проверок: {pass}/{total}", ar: "نجح {pass} من {total} فحصًا", es: "{pass}/{total} comprobaciones aprobadas", fr: "{pass}/{total} contrôles réussis", az: "{pass}/{total} yoxlama keçdi",
  },
  evConfirmCmd: {
    tr: "Bu değerlendirme depodaki tanım dosyasında yazılı şu komutları çalıştıracak:\n{cmds}\nYalnızca güvenli derleme/test komutları çalışır. Devam edilsin mi? (Hayır dersen komut kontrolleri atlanır.)", en: "This evaluation will run these commands written in the definition file in your repository:\n{cmds}\nOnly safe build/test commands run. Continue? (If you decline, command checks are skipped.)", de: "Diese Bewertung führt die folgenden Befehle aus der Definitionsdatei in deinem Repository aus:\n{cmds}\nNur sichere Build-/Testbefehle laufen. Fortfahren? (Bei Nein werden Befehlsprüfungen übersprungen.)", ru: "Эта оценка выполнит команды, записанные в файле описания в вашем репозитории:\n{cmds}\nВыполняются только безопасные команды сборки/тестов. Продолжить? (При отказе проверки команд пропускаются.)", ar: "سينفّذ هذا التقييم الأوامر المكتوبة في ملف التعريف داخل مستودعك:\n{cmds}\nتعمل أوامر البناء/الاختبار الآمنة فقط. المتابعة؟ (عند الرفض تُتخطى فحوص الأوامر.)", es: "Esta evaluación ejecutará estos comandos escritos en el archivo de definición de tu repositorio:\n{cmds}\nSolo se ejecutan comandos seguros de compilación/pruebas. ¿Continuar? (Si no, se omiten las comprobaciones de comandos.)", fr: "Cette évaluation exécutera ces commandes écrites dans le fichier de définition de votre dépôt :\n{cmds}\nSeules les commandes sûres de build/test s’exécutent. Continuer ? (Sinon, les contrôles de commande sont ignorés.)", az: "Bu qiymətləndirmə depodakı təyin faylında yazılmış bu əmrləri işlədəcək:\n{cmds}\nYalnız təhlükəsiz build/test əmrləri işləyir. Davam edilsin? (Xeyr desən, əmr yoxlamaları atlanır.)",
  },
  evNone: {
    tr: "Bu klasörde .nova/evals tanımı yok.", en: "No .nova/evals definitions in this folder.", de: "Keine .nova/evals-Definitionen in diesem Ordner.", ru: "В этой папке нет описаний .nova/evals.", ar: "لا توجد تعريفات .nova/evals في هذا المجلد.", es: "No hay definiciones .nova/evals en esta carpeta.", fr: "Aucune définition .nova/evals dans ce dossier.", az: "Bu qovluqda .nova/evals təyini yoxdur.",
  },
  evNoRoot: {
    tr: "Önce bir çalışma klasörü aç.", en: "Open a workspace folder first.", de: "Öffne zuerst einen Arbeitsordner.", ru: "Сначала откройте рабочую папку.", ar: "افتح مجلد عمل أولًا.", es: "Abre primero una carpeta de trabajo.", fr: "Ouvrez d’abord un dossier de travail.", az: "Əvvəlcə iş qovluğu aç.",
  },
  evInvalid: {
    tr: "{n} tanım dosyası geçersiz olduğu için atlandı.", en: "{n} definition file(s) skipped as invalid.", de: "{n} Definitionsdatei(en) als ungültig übersprungen.", ru: "Пропущено недопустимых файлов описаний: {n}.", ar: "تم تخطي {n} ملف تعريف غير صالح.", es: "Se omitieron {n} archivo(s) de definición no válidos.", fr: "{n} fichier(s) de définition ignoré(s) car invalide(s).", az: "{n} təyin faylı yararsız olduğu üçün atlandı.",
  },
  evRefresh: {
    tr: "Yenile", en: "Refresh", de: "Aktualisieren", ru: "Обновить", ar: "تحديث", es: "Actualizar", fr: "Actualiser", az: "Yenilə",
  },
  daTitle: {
    tr: "Bağımlılık güvenlik taraması", en: "Dependency security scan", de: "Sicherheitsscan der Abhängigkeiten", ru: "Проверка безопасности зависимостей", ar: "فحص أمان التبعيات", es: "Análisis de seguridad de dependencias", fr: "Analyse de sécurité des dépendances", az: "Asılılıqların təhlükəsizlik skanı",
  },
  daDesc: {
    tr: "npm audit çalıştırır, bulguları yerel modelle açıklar ve güvenli yükseltme planı çıkarır. Yükseltmeyi ajana yalnız sen tıklayınca verirsin; ajan her dosya ve komut için yine onay ister.", en: "Runs npm audit, explains the findings with the local model and drafts a safe upgrade plan. You hand the upgrade to the agent only when you click; the agent still asks for approval on every file and command.", de: "Führt npm audit aus, erklärt die Befunde mit dem lokalen Modell und erstellt einen sicheren Upgrade-Plan. Das Upgrade gibst du dem Agenten nur per Klick; der Agent fragt weiterhin bei jeder Datei und jedem Befehl nach.", ru: "Запускает npm audit, объясняет результаты локальной моделью и составляет безопасный план обновления. Обновление передаётся агенту только по вашему клику; агент по-прежнему спрашивает подтверждение для каждого файла и команды.", ar: "يشغّل npm audit ويشرح النتائج بالنموذج المحلي ويضع خطة ترقية آمنة. لا تسلّم الترقية للوكيل إلا بنقرتك؛ ويظل الوكيل يطلب الموافقة لكل ملف وأمر.", es: "Ejecuta npm audit, explica los hallazgos con el modelo local y propone un plan de actualización seguro. Solo entregas la actualización al agente si haces clic; el agente sigue pidiendo aprobación para cada archivo y comando.", fr: "Lance npm audit, explique les résultats avec le modèle local et propose un plan de mise à jour sûr. Vous ne confiez la mise à jour à l’agent que par un clic ; l’agent demande toujours l’approbation pour chaque fichier et commande.", az: "npm audit işlədir, tapıntıları yerli modellə izah edir və təhlükəsiz yeniləmə planı hazırlayır. Yeniləməni agentə yalnız kliklədikdə verirsən; agent hər fayl və əmr üçün yenə təsdiq istəyir.",
  },
  daRun: {
    tr: "Taramayı çalıştır", en: "Run scan", de: "Scan starten", ru: "Запустить проверку", ar: "تشغيل الفحص", es: "Ejecutar análisis", fr: "Lancer l’analyse", az: "Skanı işlət",
  },
  daBusy: {
    tr: "Taranıyor…", en: "Scanning…", de: "Wird gescannt…", ru: "Проверка…", ar: "جارٍ الفحص…", es: "Analizando…", fr: "Analyse en cours…", az: "Skan edilir…",
  },
  daConfirm: {
    tr: "Tarama, paket adlarını ve sürümlerini kayıt sunucusuna gönderir (npm audit → npm; requirements.txt varsa pip-audit → PyPI/OSV). Kodun ve dosya içeriğin gitmez; sunucu yurt dışında olabilir. Devam edilsin mi?", en: "The scan sends package names and versions to the registry (npm audit → npm; with requirements.txt, pip-audit → PyPI/OSV). Your code and file contents are not sent; the server may be abroad. Continue?", de: "Der Scan sendet Paketnamen und Versionen an das Register (npm audit → npm; mit requirements.txt pip-audit → PyPI/OSV). Dein Code und Dateiinhalte werden nicht gesendet; der Server kann im Ausland stehen. Fortfahren?", ru: "Сканирование отправляет имена и версии пакетов в реестр (npm audit → npm; при requirements.txt pip-audit → PyPI/OSV). Ваш код и содержимое файлов не отправляются; сервер может находиться за рубежом. Продолжить?", ar: "يرسل الفحص أسماء الحزم وإصداراتها إلى السجل (npm audit ← npm؛ ومع requirements.txt يستخدم pip-audit ← PyPI/OSV). لا يُرسل الكود ولا محتوى الملفات؛ وقد يكون الخادم في الخارج. المتابعة؟", es: "El análisis envía nombres y versiones de paquetes al registro (npm audit → npm; con requirements.txt, pip-audit → PyPI/OSV). Tu código y el contenido de los archivos no se envían; el servidor puede estar en el extranjero. ¿Continuar?", fr: "L’analyse envoie les noms et versions des paquets au registre (npm audit → npm ; avec requirements.txt, pip-audit → PyPI/OSV). Votre code et le contenu des fichiers ne sont pas envoyés ; le serveur peut être à l’étranger. Continuer ?", az: "Skan paket adlarını və versiyalarını reyestrə göndərir (npm audit → npm; requirements.txt varsa pip-audit → PyPI/OSV). Kodun və fayl məzmunun göndərilmir; server xaricdə ola bilər. Davam edilsin?"
  },
  daClean: {
    tr: "Bilinen güvenlik açığı bulunmadı.", en: "No known vulnerabilities found.", de: "Keine bekannten Schwachstellen gefunden.", ru: "Известных уязвимостей не найдено.", ar: "لم يُعثر على ثغرات معروفة.", es: "No se encontraron vulnerabilidades conocidas.", fr: "Aucune vulnérabilité connue trouvée.", az: "Məlum zəiflik tapılmadı.",
  },
  daNoLock: {
    tr: "Çalışma klasöründe package-lock.json ya da requirements.txt (ve kurulu pip-audit) yok.", en: "The workspace has no package-lock.json, or no requirements.txt with pip-audit installed.", de: "Im Arbeitsordner gibt es keine package-lock.json bzw. keine requirements.txt mit installiertem pip-audit.", ru: "В рабочей папке нет package-lock.json или requirements.txt при установленном pip-audit.", ar: "لا يوجد package-lock.json أو requirements.txt مع pip-audit مثبّت في مجلد العمل.", es: "No hay package-lock.json, ni requirements.txt con pip-audit instalado, en la carpeta de trabajo.", fr: "Il n’y a ni package-lock.json, ni requirements.txt avec pip-audit installé, dans le dossier de travail.", az: "İş qovluğunda package-lock.json yoxdur və ya requirements.txt üçün pip-audit quraşdırılmayıb."
  },
  daFailed: {
    tr: "Tarama tamamlanamadı (ağ ya da npm hatası).", en: "The scan did not complete (network or npm error).", de: "Der Scan wurde nicht abgeschlossen (Netzwerk- oder npm-Fehler).", ru: "Проверка не завершена (ошибка сети или npm).", ar: "لم يكتمل الفحص (خطأ في الشبكة أو npm).", es: "El análisis no se completó (error de red o de npm).", fr: "L’analyse n’a pas abouti (erreur réseau ou npm).", az: "Skan tamamlanmadı (şəbəkə və ya npm xətası).",
  },
  daNoRoot: {
    tr: "Önce bir çalışma klasörü aç.", en: "Open a workspace folder first.", de: "Öffne zuerst einen Arbeitsordner.", ru: "Сначала откройте рабочую папку.", ar: "افتح مجلد عمل أولًا.", es: "Abre primero una carpeta de trabajo.", fr: "Ouvrez d’abord un dossier de travail.", az: "Əvvəlcə iş qovluğu aç.",
  },
  daCounts: {
    tr: "Kritik {c}, yüksek {h}, orta {m}, düşük {l}", en: "Critical {c}, high {h}, moderate {m}, low {l}", de: "Kritisch {c}, hoch {h}, mittel {m}, niedrig {l}", ru: "Критических {c}, высоких {h}, средних {m}, низких {l}", ar: "حرجة {c}، عالية {h}، متوسطة {m}، منخفضة {l}", es: "Críticas {c}, altas {h}, moderadas {m}, bajas {l}", fr: "Critiques {c}, élevées {h}, modérées {m}, faibles {l}", az: "Kritik {c}, yüksək {h}, orta {m}, aşağı {l}",
  },
  daHandOff: {
    tr: "Yükseltmeyi ajana ver", en: "Hand the upgrade to the agent", de: "Upgrade an den Agenten übergeben", ru: "Передать обновление агенту", ar: "تسليم الترقية للوكيل", es: "Entregar la actualización al agente", fr: "Confier la mise à jour à l’agent", az: "Yeniləməni agentə ver",
  },
  daNoAdvice: {
    tr: "Yerel model açıklama üretemedi; bulgu listesi yukarıda.", en: "The local model could not write an explanation; the findings are listed above.", de: "Das lokale Modell konnte keine Erklärung erstellen; die Befunde stehen oben.", ru: "Локальная модель не смогла составить пояснение; список находок выше.", ar: "تعذّر على النموذج المحلي كتابة شرح؛ قائمة النتائج أعلاه.", es: "El modelo local no pudo redactar una explicación; los hallazgos están arriba.", fr: "Le modèle local n’a pas pu rédiger d’explication ; les résultats sont listés ci-dessus.", az: "Yerli model izah yaza bilmədi; tapıntılar yuxarıdadır.",
  },
  imTitle: {
    tr: "NovaCode'u MCP sunucusu olarak sun", en: "Serve NovaCode as an MCP server", de: "NovaCode als MCP-Server bereitstellen", ru: "Предоставить NovaCode как MCP-сервер", ar: "إتاحة NovaCode كخادم MCP", es: "Ofrecer NovaCode como servidor MCP", fr: "Exposer NovaCode comme serveur MCP", az: "NovaCode-u MCP serveri kimi təqdim et",
  },
  imDesc: {
    tr: "Bu bilgisayardaki başka araçların (yerel ajanlar, IDE'ler) açık çalışma klasörünü salt okunur görmesine izin verir: klasör listele, dosya oku, ara. Yalnız bu cihazdan (127.0.0.1) ve belirteçle erişilir; yazma ve komut yok. Uygulama her açıldığında kapalı başlar.", en: "Lets other tools on this computer (local agents, IDEs) see the open workspace read-only: list folders, read files, search. Reachable only from this device (127.0.0.1) with a token; no writing and no commands. It starts off every time the app opens.", de: "Erlaubt anderen Werkzeugen auf diesem Computer (lokale Agenten, IDEs), den offenen Arbeitsordner schreibgeschützt zu sehen: Ordner auflisten, Dateien lesen, suchen. Nur von diesem Gerät (127.0.0.1) und mit Token erreichbar; kein Schreiben, keine Befehle. Startet bei jedem App-Start deaktiviert.", ru: "Позволяет другим программам на этом компьютере (локальным агентам, IDE) видеть открытую рабочую папку только для чтения: список папок, чтение файлов, поиск. Доступ только с этого устройства (127.0.0.1) и по токену; без записи и команд. При каждом запуске приложения выключено.", ar: "يسمح لأدوات أخرى على هذا الحاسوب (وكلاء محليون، بيئات تطوير) برؤية مجلد العمل المفتوح للقراءة فقط: عرض المجلدات وقراءة الملفات والبحث. الوصول من هذا الجهاز فقط (127.0.0.1) وبرمز؛ بلا كتابة ولا أوامر. يبدأ معطّلًا في كل مرة يُفتح فيها التطبيق.", es: "Permite que otras herramientas de este equipo (agentes locales, IDE) vean la carpeta de trabajo abierta en solo lectura: listar carpetas, leer archivos, buscar. Solo accesible desde este dispositivo (127.0.0.1) y con token; sin escritura ni comandos. Siempre arranca desactivado.", fr: "Permet à d’autres outils de cet ordinateur (agents locaux, IDE) de voir le dossier de travail ouvert en lecture seule : lister, lire, rechercher. Accessible uniquement depuis cet appareil (127.0.0.1) avec un jeton ; ni écriture ni commandes. Désactivé à chaque démarrage de l’application.", az: "Bu kompüterdəki digər alətlərin (yerli agentlər, IDE-lər) açıq iş qovluğunu yalnız oxumaq üçün görməsinə icazə verir: qovluq siyahısı, fayl oxuma, axtarış. Yalnız bu cihazdan (127.0.0.1) və tokenlə əlçatandır; yazma və əmr yoxdur. Tətbiq hər açılanda söndürülmüş başlayır.",
  },
  imEnable: {
    tr: "Sunucuyu aç", en: "Start server", de: "Server starten", ru: "Запустить сервер", ar: "تشغيل الخادم", es: "Iniciar servidor", fr: "Démarrer le serveur", az: "Serveri aç",
  },
  imDisable: {
    tr: "Sunucuyu kapat", en: "Stop server", de: "Server stoppen", ru: "Остановить сервер", ar: "إيقاف الخادم", es: "Detener servidor", fr: "Arrêter le serveur", az: "Serveri bağla",
  },
  imConfirm: {
    tr: "Bağlanan program, çalışma klasöründeki gizli olmayan dosyaları okuyabilir ve bunları kendi yapay zekâsına/sunucusuna gönderebilir; bu, onun sorumluluğundadır. Belirteci yalnız güvendiğin programlarla paylaş. Açılsın mı?", en: "The connecting program can read the non-secret files of your workspace and may send them to its own AI or server; that is its responsibility. Share the token only with programs you trust. Start the server?", de: "Das verbundene Programm kann die nicht geheimen Dateien deines Arbeitsordners lesen und an seine eigene KI bzw. seinen Server senden; dafür ist es selbst verantwortlich. Teile den Token nur mit vertrauenswürdigen Programmen. Server starten?", ru: "Подключённая программа сможет читать несекретные файлы рабочей папки и отправлять их своему ИИ или серверу; это её ответственность. Делитесь токеном только с доверенными программами. Запустить сервер?", ar: "يمكن للبرنامج المتصل قراءة الملفات غير السرية في مجلد العمل وقد يرسلها إلى ذكائه الاصطناعي أو خادمه؛ وهذه مسؤوليته. شارك الرمز مع البرامج الموثوقة فقط. تشغيل الخادم؟", es: "El programa conectado puede leer los archivos no secretos de tu carpeta de trabajo y enviarlos a su propia IA o servidor; eso es responsabilidad suya. Comparte el token solo con programas de confianza. ¿Iniciar el servidor?", fr: "Le programme connecté peut lire les fichiers non secrets de votre dossier de travail et les envoyer à sa propre IA ou son serveur ; cela relève de sa responsabilité. Ne partagez le jeton qu’avec des programmes de confiance. Démarrer le serveur ?", az: "Qoşulan proqram iş qovluğundakı gizli olmayan faylları oxuya və öz süni intellektinə/serverinə göndərə bilər; bu onun məsuliyyətidir. Tokeni yalnız etibar etdiyin proqramlarla paylaş. Server açılsın?",
  },
  imUrl: {
    tr: "Adres", en: "Address", de: "Adresse", ru: "Адрес", ar: "العنوان", es: "Dirección", fr: "Adresse", az: "Ünvan",
  },
  imToken: {
    tr: "Belirteç (her açışta yenilenir)", en: "Token (renewed on every start)", de: "Token (bei jedem Start erneuert)", ru: "Токен (обновляется при каждом запуске)", ar: "الرمز (يتجدد عند كل تشغيل)", es: "Token (se renueva en cada inicio)", fr: "Jeton (renouvelé à chaque démarrage)", az: "Token (hər açılışda yenilənir)",
  },
  imCopy: {
    tr: "Belirteci kopyala", en: "Copy token", de: "Token kopieren", ru: "Копировать токен", ar: "نسخ الرمز", es: "Copiar token", fr: "Copier le jeton", az: "Tokeni kopyala",
  },
  imCopied: {
    tr: "Kopyalandı", en: "Copied", de: "Kopiert", ru: "Скопировано", ar: "تم النسخ", es: "Copiado", fr: "Copié", az: "Kopyalandı",
  },
  imFailed: {
    tr: "Sunucu başlatılamadı.", en: "The server could not be started.", de: "Der Server konnte nicht gestartet werden.", ru: "Не удалось запустить сервер.", ar: "تعذّر تشغيل الخادم.", es: "No se pudo iniciar el servidor.", fr: "Le serveur n’a pas pu démarrer.", az: "Server başladıla bilmədi.",
  },
  cpShow: {
    tr: "Kontrol noktaları ({n})", en: "Checkpoints ({n})", de: "Kontrollpunkte ({n})", ru: "Контрольные точки ({n})", ar: "نقاط التحقق ({n})", es: "Puntos de control ({n})", fr: "Points de contrôle ({n})", az: "Yoxlama nöqtələri ({n})",
  },
  cpStep: {
    tr: "Adım {i} · {n} dosya", en: "Step {i} · {n} files", de: "Schritt {i} · {n} Dateien", ru: "Шаг {i} · файлов: {n}", ar: "الخطوة {i} · {n} ملفات", es: "Paso {i} · {n} archivos", fr: "Étape {i} · {n} fichiers", az: "Addım {i} · {n} fayl",
  },
  cpBack: {
    tr: "Bu adımdan öncesine dön", en: "Go back to before this step", de: "Zu vor diesem Schritt zurückkehren", ru: "Вернуться к состоянию до этого шага", ar: "العودة إلى ما قبل هذه الخطوة", es: "Volver a antes de este paso", fr: "Revenir à avant cette étape", az: "Bu addımdan əvvələ qayıt",
  },
  cpHelp: {
    tr: "Yalnız ajanın dokunduğu dosyalar geri yüklenir. Seçtiklerinin şimdiki hâli önce yerel geçmişe alınır. Ajanın çalıştırdığı komutların dosya etkileri izlenmez.", en: "Only files the agent touched are restored. Their current version is saved to local history first. File effects of commands the agent ran are not tracked.", de: "Nur Dateien, die der Agent angefasst hat, werden wiederhergestellt. Der aktuelle Stand kommt vorher in den lokalen Verlauf. Dateieffekte ausgeführter Befehle werden nicht verfolgt.", ru: "Восстанавливаются только файлы, которых касался агент. Их текущая версия сначала сохраняется в локальную историю. Влияние выполненных команд на файлы не отслеживается.", ar: "تُستعاد الملفات التي لمسها الوكيل فقط. تُحفظ نسختها الحالية أولًا في السجل المحلي. لا تُتتبَّع آثار الأوامر التي شغّلها الوكيل على الملفات.", es: "Solo se restauran los archivos que tocó el agente. Su versión actual se guarda antes en el historial local. No se rastrean los efectos en archivos de los comandos que ejecutó el agente.", fr: "Seuls les fichiers touchés par l’agent sont restaurés. Leur version actuelle est d’abord enregistrée dans l’historique local. Les effets sur les fichiers des commandes lancées par l’agent ne sont pas suivis.", az: "Yalnız agentin toxunduğu fayllar bərpa olunur. Onların hazırkı versiyası əvvəlcə yerli tarixçəyə yazılır. Agentin işlətdiyi əmrlərin fayllara təsiri izlənmir.",
  },
  cpUserChanged: {
    tr: "ajandan sonra sen değiştirdin; seçersen ezilir", en: "you changed it after the agent; selecting it overwrites your change", de: "nach dem Agenten von dir geändert; Auswahl überschreibt deine Änderung", ru: "вы изменили файл после агента; выбор перезапишет ваши правки", ar: "عدّلته بعد الوكيل؛ اختياره سيستبدل تعديلك", es: "lo cambiaste después del agente; si lo eliges, se sobrescribe tu cambio", fr: "modifié par vous après l’agent ; le choisir écrase votre modification", az: "agentdən sonra sən dəyişdin; seçsən üzərinə yazılır",
  },
  cpSame: {
    tr: "zaten eski hâlinde", en: "already in its earlier state", de: "bereits im früheren Zustand", ru: "уже в прежнем состоянии", ar: "بحالته السابقة بالفعل", es: "ya está en su estado anterior", fr: "déjà dans son état précédent", az: "artıq əvvəlki vəziyyətdədir",
  },
  cpSkipped: {
    tr: "geri yüklenemez (çok büyük ya da ikili)", en: "cannot be restored (too large or binary)", de: "nicht wiederherstellbar (zu groß oder binär)", ru: "нельзя восстановить (слишком большой или двоичный)", ar: "لا يمكن استعادته (كبير جدًا أو ثنائي)", es: "no se puede restaurar (demasiado grande o binario)", fr: "ne peut pas être restauré (trop gros ou binaire)", az: "bərpa edilə bilməz (çox böyük və ya ikili)",
  },
  cpDelete: {
    tr: "silinecek (ajan oluşturdu)", en: "will be deleted (created by the agent)", de: "wird gelöscht (vom Agenten erstellt)", ru: "будет удалён (создан агентом)", ar: "سيُحذف (أنشأه الوكيل)", es: "se eliminará (lo creó el agente)", fr: "sera supprimé (créé par l’agent)", az: "silinəcək (agent yaratdı)",
  },
  cpDiff: {
    tr: "geri gelecek {a} satır, silinecek {d} yer", en: "{a} lines come back, {d} places removed", de: "{a} Zeilen kommen zurück, {d} Stellen entfallen", ru: "вернётся строк: {a}, удаляемых мест: {d}", ar: "ستعود {a} أسطر، وتُزال {d} مواضع", es: "vuelven {a} líneas, se quitan {d} sitios", fr: "{a} lignes reviennent, {d} endroits supprimés", az: "{a} sətir geri qayıdır, {d} yer silinir",
  },
  cpApply: {
    tr: "Seçilenleri geri yükle", en: "Restore selected", de: "Auswahl wiederherstellen", ru: "Восстановить выбранное", ar: "استعادة المحدد", es: "Restaurar lo seleccionado", fr: "Restaurer la sélection", az: "Seçilənləri bərpa et",
  },
  cpConfirm: {
    tr: "Seçilen dosyalar ajandan önceki hâline döner (şimdiki hâli yerel geçmişe alınır). Devam edilsin mi?", en: "The selected files go back to their state before the agent (the current version is saved to local history). Continue?", de: "Die gewählten Dateien kehren in den Zustand vor dem Agenten zurück (der aktuelle Stand kommt in den lokalen Verlauf). Fortfahren?", ru: "Выбранные файлы вернутся к состоянию до агента (текущая версия сохранится в локальной истории). Продолжить?", ar: "ستعود الملفات المحددة إلى حالتها قبل الوكيل (تُحفظ النسخة الحالية في السجل المحلي). المتابعة؟", es: "Los archivos seleccionados vuelven a su estado previo al agente (la versión actual se guarda en el historial local). ¿Continuar?", fr: "Les fichiers sélectionnés reviennent à leur état d’avant l’agent (la version actuelle est enregistrée dans l’historique local). Continuer ?", az: "Seçilən fayllar agentdən əvvəlki vəziyyətə qayıdır (hazırkı versiya yerli tarixçəyə yazılır). Davam edilsin?",
  },
  cpDone: {
    tr: "{n} dosya geri yüklendi.", en: "{n} files restored.", de: "{n} Dateien wiederhergestellt.", ru: "Восстановлено файлов: {n}.", ar: "تمت استعادة {n} ملفات.", es: "{n} archivos restaurados.", fr: "{n} fichiers restaurés.", az: "{n} fayl bərpa edildi.",
  },
  cpFailed: {
    tr: "Geri yükleme tamamlanamadı.", en: "The restore did not complete.", de: "Die Wiederherstellung wurde nicht abgeschlossen.", ru: "Восстановление не завершено.", ar: "لم تكتمل الاستعادة.", es: "No se completó la restauración.", fr: "La restauration n’a pas abouti.", az: "Bərpa tamamlanmadı.",
  },
  cpNone: {
    tr: "Geri yüklenecek bir şey kalmadı.", en: "Nothing left to restore.", de: "Nichts mehr wiederherzustellen.", ru: "Восстанавливать больше нечего.", ar: "لم يتبقَّ شيء للاستعادة.", es: "No queda nada por restaurar.", fr: "Il ne reste rien à restaurer.", az: "Bərpa ediləcək bir şey qalmadı.",
  },
  rcLabel: {
    tr: "Tarifler", en: "Recipes", de: "Rezepte", ru: "Рецепты", ar: "وصفات", es: "Recetas", fr: "Recettes", az: "Reseptlər",
  },
  rcChoose: {
    tr: "Tarif seç…", en: "Choose a recipe…", de: "Rezept wählen…", ru: "Выберите рецепт…", ar: "اختر وصفة…", es: "Elige una receta…", fr: "Choisir une recette…", az: "Resept seç…",
  },
  rcSearchHint: {
    tr: "Alanlar dolduruldu. \"Tümünü değiştir\"e basınca önce satır satır önizleme çıkar; hiçbir şey onaylamadan yazılmaz.", en: "The fields are filled in. \"Replace all\" first shows a line-by-line preview; nothing is written without your approval.", de: "Die Felder sind ausgefüllt. \"Alle ersetzen\" zeigt zuerst eine Zeilenvorschau; ohne deine Zustimmung wird nichts geschrieben.", ru: "Поля заполнены. «Заменить всё» сначала покажет построчный предпросмотр; без вашего подтверждения ничего не записывается.", ar: "تمت تعبئة الحقول. \"استبدال الكل\" يعرض معاينة سطرًا بسطر أولًا؛ لا يُكتب شيء دون موافقتك.", es: "Los campos están rellenados. \"Reemplazar todo\" muestra primero una vista previa línea por línea; no se escribe nada sin tu aprobación.", fr: "Les champs sont remplis. « Tout remplacer » affiche d’abord un aperçu ligne par ligne ; rien n’est écrit sans votre accord.", az: "Sahələr dolduruldu. \"Hamısını əvəz et\" əvvəlcə sətir-sətir önizləmə göstərir; təsdiqin olmadan heç nə yazılmır.",
  },
  rcAgent: {
    tr: "Ajana ver", en: "Hand to agent", de: "An Agenten übergeben", ru: "Передать агенту", ar: "تسليم للوكيل", es: "Dárselo al agente", fr: "Confier à l’agent", az: "Agentə ver",
  },
  rcAgentNote: {
    tr: "Ajan sohbete gönderildi; her dosya değişikliğini senin onayına sunar.", en: "Sent to the agent chat; it asks for your approval on every file change.", de: "An den Agenten-Chat gesendet; er fragt bei jeder Dateiänderung nach deiner Zustimmung.", ru: "Отправлено в чат агента; он запрашивает подтверждение для каждого изменения файла.", ar: "أُرسلت إلى محادثة الوكيل؛ وسيطلب موافقتك على كل تغيير في الملفات.", es: "Enviado al chat del agente; pide tu aprobación en cada cambio de archivo.", fr: "Envoyé au chat de l’agent ; il demande votre accord pour chaque modification de fichier.", az: "Agent söhbətinə göndərildi; hər fayl dəyişikliyi üçün təsdiqini istəyir.",
  },
  rcErrors: {
    tr: "{n} tarif dosyası geçersiz, atlandı.", en: "{n} recipe files were invalid and skipped.", de: "{n} Rezeptdateien waren ungültig und wurden übersprungen.", ru: "Недопустимых файлов рецептов пропущено: {n}.", ar: "تم تخطي {n} ملفات وصفات غير صالحة.", es: "{n} archivos de receta no eran válidos y se omitieron.", fr: "{n} fichiers de recette invalides ont été ignorés.", az: "{n} resept faylı yararsızdır, buraxıldı.",
  },
  rcWs: {
    tr: "Satır sonu boşluklarını sil", en: "Remove trailing whitespace", de: "Leerzeichen am Zeilenende entfernen", ru: "Удалить пробелы в конце строк", ar: "إزالة المسافات في نهاية الأسطر", es: "Quitar espacios al final de línea", fr: "Supprimer les espaces en fin de ligne", az: "Sətir sonundakı boşluqları sil",
  },
  rcVar: {
    tr: "var → const/let (ajan)", en: "var → const/let (agent)", de: "var → const/let (Agent)", ru: "var → const/let (агент)", ar: "var ← const/let (الوكيل)", es: "var → const/let (agente)", fr: "var → const/let (agent)", az: "var → const/let (agent)",
  },
  rcCb: {
    tr: "callback → async/await (ajan)", en: "callback → async/await (agent)", de: "Callback → async/await (Agent)", ru: "callback → async/await (агент)", ar: "callback ← async/await (الوكيل)", es: "callback → async/await (agente)", fr: "callback → async/await (agent)", az: "callback → async/await (agent)",
  },
  siTitle: {
    tr: "Yerel anlamsal kod dizini", en: "Local semantic code index", de: "Lokaler semantischer Code-Index", ru: "Локальный семантический индекс кода", ar: "فهرس الكود الدلالي المحلي", es: "Índice semántico de código local", fr: "Index sémantique de code local", az: "Yerli semantik kod indeksi",
  },
  siDesc: {
    tr: "Çalışma klasörünü yerel bir gömme modeliyle (Ollama) parçalar ve vektörler; sohbette @code yazınca \"X nerede?\" sorusuna en ilgili kod parçaları eklenir. Gizli ve ikili dosyalar hariçtir.", en: "Splits the workspace into pieces and embeds them with a local embedding model (Ollama); type @code in chat and the most relevant code pieces are added for questions like \"where is X?\". Secret and binary files are excluded.", de: "Teilt den Arbeitsordner in Stücke und bettet sie mit einem lokalen Embedding-Modell (Ollama) ein; mit @code im Chat werden die relevantesten Codestücke für Fragen wie \"wo ist X?\" ergänzt. Geheime und binäre Dateien sind ausgeschlossen.", ru: "Разбивает рабочую папку на части и векторизует их локальной моделью эмбеддингов (Ollama); напишите @code в чате, и к вопросам вроде «где X?» добавятся самые релевантные фрагменты кода. Секретные и двоичные файлы исключены.", ar: "يقسّم مجلد العمل إلى أجزاء ويحوّلها إلى متجهات بنموذج تضمين محلي (Ollama)؛ اكتب @code في المحادثة لتُضاف أنسب أجزاء الكود لأسئلة مثل \"أين X؟\". الملفات السرية والثنائية مستثناة.", es: "Divide la carpeta de trabajo en fragmentos y los vectoriza con un modelo de embeddings local (Ollama); escribe @code en el chat y se añaden los fragmentos más relevantes para preguntas como \"¿dónde está X?\". Se excluyen archivos secretos y binarios.", fr: "Découpe le dossier de travail en morceaux et les vectorise avec un modèle d’embeddings local (Ollama) ; écrivez @code dans le chat pour ajouter les extraits les plus pertinents aux questions du type « où est X ? ». Fichiers secrets et binaires exclus.", az: "İş qovluğunu hissələrə bölür və yerli embedding modeli (Ollama) ilə vektorlaşdırır; söhbətdə @code yazsan \"X haradadır?\" kimi suallara ən uyğun kod parçaları əlavə olunur. Gizli və ikili fayllar xaric edilir.",
  },
  siBuild: {
    tr: "Dizini kur / güncelle", en: "Build / update index", de: "Index erstellen / aktualisieren", ru: "Создать / обновить индекс", ar: "إنشاء / تحديث الفهرس", es: "Crear / actualizar índice", fr: "Créer / mettre à jour l’index", az: "İndeksi qur / yenilə",
  },
  siCancel: {
    tr: "İptal", en: "Cancel", de: "Abbrechen", ru: "Отмена", ar: "إلغاء", es: "Cancelar", fr: "Annuler", az: "Ləğv et",
  },
  siClear: {
    tr: "Dizini sil", en: "Delete index", de: "Index löschen", ru: "Удалить индекс", ar: "حذف الفهرس", es: "Eliminar índice", fr: "Supprimer l’index", az: "İndeksi sil",
  },
  siStatus: {
    tr: "{files} dosya, {chunks} parça · model: {model}", en: "{files} files, {chunks} pieces · model: {model}", de: "{files} Dateien, {chunks} Stücke · Modell: {model}", ru: "Файлов: {files}, фрагментов: {chunks} · модель: {model}", ar: "{files} ملفات، {chunks} أجزاء · النموذج: {model}", es: "{files} archivos, {chunks} fragmentos · modelo: {model}", fr: "{files} fichiers, {chunks} morceaux · modèle : {model}", az: "{files} fayl, {chunks} parça · model: {model}",
  },
  siNone: {
    tr: "Dizin yok.", en: "No index yet.", de: "Noch kein Index.", ru: "Индекса ещё нет.", ar: "لا يوجد فهرس بعد.", es: "Aún no hay índice.", fr: "Pas encore d’index.", az: "Hələ indeks yoxdur.",
  },
  siBusy: {
    tr: "Dizinleniyor… {done}/{total} dosya", en: "Indexing… {done}/{total} files", de: "Indexierung… {done}/{total} Dateien", ru: "Индексация… файлов {done}/{total}", ar: "جارٍ الفهرسة… {done}/{total} ملفات", es: "Indexando… {done}/{total} archivos", fr: "Indexation… {done}/{total} fichiers", az: "İndekslənir… {done}/{total} fayl",
  },
  siConfirm: {
    tr: "Dosya içerikleri yalnızca bu bilgisayardaki Ollama'ya gömme için gönderilir (ağa çıkmaz). Dizin çalışma klasöründeki .nova-cache içinde vektör olarak durur, kod metni saklanmaz. Başlatılsın mı?", en: "File contents are sent only to the Ollama on this computer for embedding (nothing leaves the machine). The index stays as vectors in .nova-cache in the workspace; code text is not stored. Start?", de: "Dateiinhalte gehen nur an das Ollama auf diesem Computer zur Einbettung (nichts verlässt den Rechner). Der Index bleibt als Vektoren in .nova-cache im Arbeitsordner; Codetext wird nicht gespeichert. Starten?", ru: "Содержимое файлов отправляется только в Ollama на этом компьютере для векторизации (ничто не покидает машину). Индекс хранится как векторы в .nova-cache в рабочей папке; текст кода не сохраняется. Начать?", ar: "يُرسل محتوى الملفات إلى Ollama على هذا الحاسوب فقط للتضمين (لا شيء يغادر الجهاز). يبقى الفهرس كمتجهات في .nova-cache داخل مجلد العمل؛ ولا يُخزَّن نص الكود. البدء؟", es: "El contenido de los archivos solo se envía al Ollama de este equipo para vectorizar (nada sale de la máquina). El índice queda como vectores en .nova-cache dentro de la carpeta de trabajo; no se guarda el texto del código. ¿Empezar?", fr: "Le contenu des fichiers n’est envoyé qu’à l’Ollama de cet ordinateur pour la vectorisation (rien ne quitte la machine). L’index reste sous forme de vecteurs dans .nova-cache du dossier de travail ; le texte du code n’est pas conservé. Démarrer ?", az: "Fayl məzmunu yalnız bu kompüterdəki Ollama-ya vektorlaşdırma üçün göndərilir (heç nə maşından çıxmır). İndeks iş qovluğundakı .nova-cache içində vektor kimi qalır; kod mətni saxlanmır. Başladılsın?",
  },
  siNoModel: {
    tr: "Gömme modeli bulunamadı. Terminalde `ollama pull nomic-embed-text` yazıp tekrar dene.", en: "No embedding model found. Run `ollama pull nomic-embed-text` in a terminal and try again.", de: "Kein Embedding-Modell gefunden. Führe `ollama pull nomic-embed-text` im Terminal aus und versuche es erneut.", ru: "Модель эмбеддингов не найдена. Выполните в терминале `ollama pull nomic-embed-text` и повторите.", ar: "لم يُعثر على نموذج تضمين. نفّذ `ollama pull nomic-embed-text` في الطرفية ثم أعد المحاولة.", es: "No se encontró un modelo de embeddings. Ejecuta `ollama pull nomic-embed-text` en una terminal e inténtalo de nuevo.", fr: "Aucun modèle d’embeddings trouvé. Lancez `ollama pull nomic-embed-text` dans un terminal puis réessayez.", az: "Embedding modeli tapılmadı. Terminalda `ollama pull nomic-embed-text` yazıb yenidən cəhd et.",
  },
  siNotLocal: {
    tr: "Ollama adresi bu bilgisayarda değil; güvenlik için dizin yalnız yerel Ollama ile kurulur.", en: "The Ollama address is not on this computer; for safety the index is built only with a local Ollama.", de: "Die Ollama-Adresse liegt nicht auf diesem Computer; aus Sicherheitsgründen wird der Index nur mit lokalem Ollama erstellt.", ru: "Адрес Ollama не на этом компьютере; для безопасности индекс строится только с локальным Ollama.", ar: "عنوان Ollama ليس على هذا الحاسوب؛ للأمان يُبنى الفهرس بـ Ollama المحلي فقط.", es: "La dirección de Ollama no está en este equipo; por seguridad el índice solo se crea con un Ollama local.", fr: "L’adresse d’Ollama n’est pas sur cet ordinateur ; par sécurité l’index n’est créé qu’avec un Ollama local.", az: "Ollama ünvanı bu kompüterdə deyil; təhlükəsizlik üçün indeks yalnız yerli Ollama ilə qurulur.",
  },
  siFailed: {
    tr: "Dizin kurulamadı (Ollama çalışıyor mu?).", en: "The index could not be built (is Ollama running?).", de: "Der Index konnte nicht erstellt werden (läuft Ollama?).", ru: "Не удалось построить индекс (запущен ли Ollama?).", ar: "تعذّر بناء الفهرس (هل Ollama يعمل؟).", es: "No se pudo crear el índice (¿está Ollama en marcha?).", fr: "L’index n’a pas pu être créé (Ollama tourne-t-il ?).", az: "İndeks qurula bilmədi (Ollama işləyirmi?).",
  },
  siTruncated: {
    tr: "Sınıra ulaşıldı, bazı dosyalar dışarıda.", en: "Limit reached, some files are left out.", de: "Limit erreicht, einige Dateien fehlen.", ru: "Достигнут лимит, часть файлов не вошла.", ar: "تم بلوغ الحد، وبعض الملفات خارج الفهرس.", es: "Se alcanzó el límite, algunos archivos quedan fuera.", fr: "Limite atteinte, certains fichiers sont exclus.", az: "Limitə çatıldı, bəzi fayllar kənarda qaldı.",
  },
  abCmds: {
    tr: "{n} komut", en: "{n} commands", de: "{n} Befehle", ru: "команд: {n}", ar: "{n} أوامر", es: "{n} comandos", fr: "{n} commandes", az: "{n} əmr",
  },
  wtTitle: {
    tr: "Ajanı ayrı çalışma ağacında çalıştır", en: "Run the agent in a separate worktree", de: "Agent in separatem Arbeitsbaum ausführen", ru: "Запускать агента в отдельном рабочем дереве", ar: "تشغيل الوكيل في شجرة عمل منفصلة", es: "Ejecutar el agente en un árbol de trabajo separado", fr: "Exécuter l’agent dans un arbre de travail séparé", az: "Agenti ayrıca iş ağacında işlət",
  },
  wtDesc: {
    tr: "Açıkken her ajan görevi kendi git çalışma ağacında ve dalında çalışır; ana klasörüne dokunmaz, birden çok ajan çakışmadan paralel çalışabilir. Bitince farkı görür, birleştirirsin ya da atarsın. Klasör git deposunun kökü olmalı ve en az bir commit içermeli; kaydedilmemiş değişikliklerin ajanın ağacında görünmez.", en: "When on, each agent task runs in its own git worktree and branch; it does not touch your main folder, and several agents can work in parallel without clashing. When it finishes you see the diff and merge or discard it. The folder must be the root of a git repository with at least one commit; your uncommitted changes are not visible in the agent's tree.", de: "Wenn aktiv, läuft jede Agentenaufgabe in einem eigenen Git-Arbeitsbaum und Branch; dein Hauptordner bleibt unberührt, mehrere Agenten arbeiten parallel ohne Konflikte. Danach siehst du den Diff und führst zusammen oder verwirfst. Der Ordner muss die Wurzel eines Git-Repos mit mindestens einem Commit sein; nicht committete Änderungen sind im Baum des Agenten nicht sichtbar.", ru: "Если включено, каждая задача агента выполняется в собственном git-worktree и ветке; основная папка не затрагивается, несколько агентов работают параллельно без конфликтов. По завершении вы видите diff и сливаете или отбрасываете. Папка должна быть корнем git-репозитория хотя бы с одним коммитом; незакоммиченные изменения в дереве агента не видны.", ar: "عند التفعيل تعمل كل مهمة وكيل في شجرة عمل git وفرع خاصين بها؛ لا تمسّ مجلدك الرئيسي ويمكن لعدة وكلاء العمل بالتوازي دون تعارض. عند الانتهاء ترى الفروق وتدمجها أو تتجاهلها. يجب أن يكون المجلد جذر مستودع git وفيه التزام واحد على الأقل؛ تغييراتك غير الملتزم بها لا تظهر في شجرة الوكيل.", es: "Activado, cada tarea del agente se ejecuta en su propio árbol de trabajo y rama de git; no toca tu carpeta principal y varios agentes pueden trabajar en paralelo sin chocar. Al terminar ves el diff y fusionas o descartas. La carpeta debe ser la raíz de un repositorio git con al menos un commit; tus cambios sin confirmar no se ven en el árbol del agente.", fr: "Activé, chaque tâche d’agent s’exécute dans son propre arbre de travail et sa propre branche git ; votre dossier principal n’est pas touché et plusieurs agents travaillent en parallèle sans conflit. À la fin vous voyez le diff et fusionnez ou rejetez. Le dossier doit être la racine d’un dépôt git avec au moins un commit ; vos modifications non commitées ne sont pas visibles dans l’arbre de l’agent.", az: "Açıq olanda hər agent tapşırığı öz git iş ağacında və budağında işləyir; əsas qovluğuna toxunmur, bir neçə agent toqquşmadan paralel işləyə bilər. Bitəndə fərqi görür, birləşdirir və ya atırsan. Qovluq ən azı bir commit olan git deposunun kökü olmalıdır; commit olunmamış dəyişikliklərin agentin ağacında görünmür.",
  },
  wtToggle: {
    tr: "Ayrı çalışma ağacı kullan", en: "Use a separate worktree", de: "Separaten Arbeitsbaum verwenden", ru: "Использовать отдельное рабочее дерево", ar: "استخدام شجرة عمل منفصلة", es: "Usar un árbol de trabajo separado", fr: "Utiliser un arbre de travail séparé", az: "Ayrıca iş ağacı istifadə et",
  },
  wtEmpty: {
    tr: "Henüz ayrı çalışma ağacında bir ajan görevi yok.", en: "No agent task in a separate worktree yet.", de: "Noch keine Agentenaufgabe in einem separaten Arbeitsbaum.", ru: "Пока нет задач агента в отдельных рабочих деревьях.", ar: "لا توجد مهمة وكيل في شجرة عمل منفصلة بعد.", es: "Aún no hay tareas del agente en un árbol de trabajo separado.", fr: "Aucune tâche d’agent dans un arbre de travail séparé pour l’instant.", az: "Hələ ayrıca iş ağacında agent tapşırığı yoxdur.",
  },
  wtState: {
    tr: "{s} · {n} dosya", en: "{s} · {n} files", de: "{s} · {n} Dateien", ru: "{s} · файлов: {n}", ar: "{s} · {n} ملفات", es: "{s} · {n} archivos", fr: "{s} · {n} fichiers", az: "{s} · {n} fayl",
  },
  wtSRunning: {
    tr: "çalışıyor", en: "running", de: "läuft", ru: "выполняется", ar: "قيد التشغيل", es: "en curso", fr: "en cours", az: "işləyir",
  },
  wtSReady: {
    tr: "birleştirmeye hazır", en: "ready to merge", de: "bereit zum Zusammenführen", ru: "готово к слиянию", ar: "جاهز للدمج", es: "listo para fusionar", fr: "prêt à fusionner", az: "birləşdirməyə hazır",
  },
  wtSEmpty: {
    tr: "değişiklik yok", en: "no changes", de: "keine Änderungen", ru: "без изменений", ar: "بلا تغييرات", es: "sin cambios", fr: "aucun changement", az: "dəyişiklik yoxdur",
  },
  wtSMerged: {
    tr: "birleştirildi", en: "merged", de: "zusammengeführt", ru: "слито", ar: "تم الدمج", es: "fusionado", fr: "fusionné", az: "birləşdirildi",
  },
  wtSOther: {
    tr: "kapalı", en: "closed", de: "geschlossen", ru: "закрыто", ar: "مغلق", es: "cerrado", fr: "fermé", az: "bağlı",
  },
  wtDiff: {
    tr: "Farkı göster", en: "Show diff", de: "Diff anzeigen", ru: "Показать diff", ar: "عرض الفروق", es: "Ver diff", fr: "Voir le diff", az: "Fərqi göstər",
  },
  wtMerge: {
    tr: "Birleştir", en: "Merge", de: "Zusammenführen", ru: "Слить", ar: "دمج", es: "Fusionar", fr: "Fusionner", az: "Birləşdir",
  },
  wtUndo: {
    tr: "Birleştirmeyi geri al", en: "Undo merge", de: "Zusammenführung rückgängig", ru: "Отменить слияние", ar: "التراجع عن الدمج", es: "Deshacer fusión", fr: "Annuler la fusion", az: "Birləşdirməni geri al",
  },
  wtDiscard: {
    tr: "At", en: "Discard", de: "Verwerfen", ru: "Отбросить", ar: "تجاهل", es: "Descartar", fr: "Rejeter", az: "At",
  },
  wtConfirmMerge: {
    tr: "Ajanın dalı şu an açık olan dalına birleştirilecek. Çakışma olursa çakışma çözücü açılır. Birleştirmeden sonra \"Birleştirmeyi geri al\" ile önceki commit'e dönebilirsin. Devam edilsin mi?", en: "The agent's branch will be merged into your current branch. If there are conflicts the conflict resolver opens. After merging you can go back to the previous commit with \"Undo merge\". Continue?", de: "Der Branch des Agenten wird in deinen aktuellen Branch zusammengeführt. Bei Konflikten öffnet sich der Konfliktlöser. Danach kannst du mit \"Zusammenführung rückgängig\" zum vorherigen Commit zurück. Fortfahren?", ru: "Ветка агента будет слита в вашу текущую ветку. При конфликтах откроется разрешение конфликтов. После слияния можно вернуться к прежнему коммиту через «Отменить слияние». Продолжить?", ar: "سيُدمج فرع الوكيل في فرعك الحالي. عند وجود تعارضات يُفتح محلّ التعارضات. بعد الدمج يمكنك العودة إلى الالتزام السابق عبر \"التراجع عن الدمج\". المتابعة؟", es: "La rama del agente se fusionará en tu rama actual. Si hay conflictos se abre el resolvedor. Tras fusionar puedes volver al commit anterior con \"Deshacer fusión\". ¿Continuar?", fr: "La branche de l’agent sera fusionnée dans votre branche actuelle. En cas de conflit, le résolveur s’ouvre. Après la fusion, « Annuler la fusion » ramène au commit précédent. Continuer ?", az: "Agentin budağı hazırkı budağına birləşdiriləcək. Toqquşma olsa toqquşma həlledicisi açılır. Birləşdirdikdən sonra \"Birləşdirməni geri al\" ilə əvvəlki commit-ə qayıda bilərsən. Davam edilsin?",
  },
  wtConfirmUndo: {
    tr: "Birleştirme geri alınacak: dal, birleştirmeden önceki commit'e sert sıfırlanır. Yalnız hiçbir yeni commit/değişiklik yoksa yapılır. Devam edilsin mi?", en: "The merge will be undone: the branch is hard-reset to the commit before the merge. This only happens if there are no newer commits or changes. Continue?", de: "Die Zusammenführung wird rückgängig gemacht: der Branch wird hart auf den Commit vor der Zusammenführung zurückgesetzt. Nur wenn es keine neueren Commits oder Änderungen gibt. Fortfahren?", ru: "Слияние будет отменено: ветка жёстко сбросится на коммит до слияния. Выполняется только если нет новых коммитов и изменений. Продолжить?", ar: "سيُتراجع عن الدمج: يُعاد الفرع بالقوة إلى الالتزام السابق للدمج. يحدث ذلك فقط إن لم تكن هناك التزامات أو تغييرات أحدث. المتابعة؟", es: "Se deshará la fusión: la rama vuelve (reset --hard) al commit previo a la fusión. Solo ocurre si no hay commits ni cambios más nuevos. ¿Continuar?", fr: "La fusion sera annulée : la branche est remise (reset --hard) au commit précédant la fusion. Uniquement s’il n’y a ni commit ni modification plus récents. Continuer ?", az: "Birləşdirmə geri alınacaq: budaq birləşdirmədən əvvəlki commit-ə sərt sıfırlanır. Yalnız daha yeni commit/dəyişiklik yoxdursa edilir. Davam edilsin?",
  },
  wtConfirmDiscard: {
    tr: "Ajanın çalışma ağacı ve dalı silinecek; birleştirilmemiş değişiklikler kaybolur. Devam edilsin mi?", en: "The agent's worktree and branch will be deleted; unmerged changes are lost. Continue?", de: "Arbeitsbaum und Branch des Agenten werden gelöscht; nicht zusammengeführte Änderungen gehen verloren. Fortfahren?", ru: "Рабочее дерево и ветка агента будут удалены; неслитые изменения пропадут. Продолжить?", ar: "ستُحذف شجرة عمل الوكيل وفرعه؛ وتضيع التغييرات غير المدموجة. المتابعة؟", es: "Se eliminarán el árbol de trabajo y la rama del agente; los cambios sin fusionar se pierden. ¿Continuar?", fr: "L’arbre de travail et la branche de l’agent seront supprimés ; les changements non fusionnés sont perdus. Continuer ?", az: "Agentin iş ağacı və budağı silinəcək; birləşdirilməmiş dəyişikliklər itir. Davam edilsin?",
  },
  wtOk: {
    tr: "Tamam.", en: "Done.", de: "Fertig.", ru: "Готово.", ar: "تم.", es: "Hecho.", fr: "Terminé.", az: "Hazırdır.",
  },
  wtConflict: {
    tr: "Çakışma var: Git panelindeki çakışma çözücüyle çöz.", en: "There are conflicts: resolve them with the conflict resolver in the Git panel.", de: "Es gibt Konflikte: im Git-Panel mit dem Konfliktlöser lösen.", ru: "Есть конфликты: разрешите их в панели Git.", ar: "توجد تعارضات: عالجها بمحلّ التعارضات في لوحة Git.", es: "Hay conflictos: resuélvelos con el resolvedor del panel Git.", fr: "Il y a des conflits : résolvez-les avec le résolveur du panneau Git.", az: "Toqquşma var: Git panelindəki toqquşma həlledicisi ilə həll et.",
  },
  wtMainDirty: {
    tr: "Ana klasörde kaydedilmemiş değişiklik ya da yarım kalan bir git işlemi var; önce onu bitir.", en: "The main folder has uncommitted changes or an unfinished git operation; finish that first.", de: "Im Hauptordner gibt es nicht committete Änderungen oder eine unfertige Git-Operation; schließe das zuerst ab.", ru: "В основной папке есть незакоммиченные изменения или незавершённая операция git; сначала завершите её.", ar: "في المجلد الرئيسي تغييرات غير ملتزم بها أو عملية git غير مكتملة؛ أنهِها أولًا.", es: "La carpeta principal tiene cambios sin confirmar o una operación git sin terminar; termínala primero.", fr: "Le dossier principal a des changements non commités ou une opération git inachevée ; terminez-la d’abord.", az: "Əsas qovluqda commit olunmamış dəyişiklik və ya yarımçıq git əməliyyatı var; əvvəlcə onu bitir.",
  },
  wtFailedAct: {
    tr: "İşlem tamamlanamadı.", en: "The action did not complete.", de: "Die Aktion wurde nicht abgeschlossen.", ru: "Действие не выполнено.", ar: "لم يكتمل الإجراء.", es: "La acción no se completó.", fr: "L’action n’a pas abouti.", az: "Əməliyyat tamamlanmadı.",
  },
  dgTitle: {
    tr: "Alt görev devri", en: "Subtask delegation", de: "Teilaufgaben delegieren", ru: "Делегирование подзадач", ar: "تفويض المهام الفرعية", es: "Delegación de subtareas", fr: "Délégation de sous-tâches", az: "Alt tapşırıq həvaləsi",
  },
  dgDesc: {
    tr: "Açıkken ajan büyük işi en çok 4 bağımsız alt göreve bölebilir; sen planı onaylarsın, her alt görev ayrı ajan oturumunda (mümkünse ayrı çalışma ağacında) koşar ve sonuçlar ana sohbette özetlenir. Eşzamanlı alt ajan sayısını sınırla: yerel modelin belleği için 2 önerilir.", en: "When on, the agent may split a big job into up to 4 independent subtasks; you approve the plan, each subtask runs in its own agent session (in a separate worktree when possible) and results are summarized in the main chat. Limit concurrent sub-agents: 2 is recommended for local model memory.", de: "Wenn aktiv, kann der Agent eine große Aufgabe in bis zu 4 unabhängige Teilaufgaben aufteilen; du genehmigst den Plan, jede läuft in einer eigenen Agentensitzung (wenn möglich in separatem Arbeitsbaum), Ergebnisse werden im Haupt-Chat zusammengefasst. Gleichzeitige Unteragenten begrenzen: 2 wird für den Speicher lokaler Modelle empfohlen.", ru: "Если включено, агент может разбить большую задачу на до 4 независимых подзадач; вы утверждаете план, каждая выполняется в отдельной сессии агента (по возможности в отдельном рабочем дереве), итоги сводятся в основном чате. Ограничьте число одновременных субагентов: для памяти локальной модели рекомендуется 2.", ar: "عند التفعيل يمكن للوكيل تقسيم عمل كبير إلى 4 مهام فرعية مستقلة كحد أقصى؛ توافق على الخطة وتعمل كل مهمة في جلسة وكيل خاصة (في شجرة عمل منفصلة إن أمكن) وتُلخَّص النتائج في المحادثة الرئيسية. حدّد عدد الوكلاء الفرعيين المتزامنين: يُنصح بـ 2 لذاكرة النموذج المحلي.", es: "Activado, el agente puede dividir un trabajo grande en hasta 4 subtareas independientes; tú apruebas el plan, cada una corre en su propia sesión de agente (en un árbol de trabajo separado si es posible) y los resultados se resumen en el chat principal. Limita los subagentes simultáneos: se recomienda 2 por la memoria del modelo local.", fr: "Activé, l’agent peut découper un gros travail en 4 sous-tâches indépendantes au plus ; vous approuvez le plan, chacune tourne dans sa propre session d’agent (dans un arbre de travail séparé si possible) et les résultats sont résumés dans le chat principal. Limitez les sous-agents simultanés : 2 est recommandé pour la mémoire du modèle local.", az: "Açıq olanda agent böyük işi ən çox 4 müstəqil alt tapşırığa böləbilər; sən planı təsdiqləyirsən, hər biri ayrıca agent sessiyasında (mümkünsə ayrıca iş ağacında) işləyir, nəticələr əsas söhbətdə yekunlaşdırılır. Eyni anda işləyən alt agentləri məhdudlaşdır: yerli modelin yaddaşı üçün 2 tövsiyə olunur.",
  },
  dgOff: {
    tr: "Kapalı", en: "Off", de: "Aus", ru: "Выкл.", ar: "متوقف", es: "Desactivado", fr: "Désactivé", az: "Söndürülüb",
  },
  dgN: {
    tr: "{n} eşzamanlı alt ajan", en: "{n} concurrent sub-agents", de: "{n} gleichzeitige Unteragenten", ru: "Одновременных субагентов: {n}", ar: "{n} وكلاء فرعيين متزامنين", es: "{n} subagentes simultáneos", fr: "{n} sous-agents simultanés", az: "{n} eyni vaxtlı alt agent",
  },
  neTitle: {
    tr: "Sonraki düzenleme tahmini", en: "Next edit suggestion", de: "Vorschlag für die nächste Änderung", ru: "Подсказка следующей правки", ar: "اقتراح التعديل التالي", es: "Sugerencia de la siguiente edición", fr: "Suggestion de la modification suivante", az: "Növbəti redaktə təklifi",
  },
  neDesc: {
    tr: "Bir satırdaki bir parçayı değiştirip durduğunda, aynı parçanın dosyada geçtiği sonraki yer altı çizilir. Tab: oraya atla, Tab: uygula ve sıradakine geç, Esc: vazgeç. Yalnız tek satırlık, anlamlı değişikliklerde çalışır; model kullanmaz, hiçbir veri cihazdan çıkmaz. Varsayılan kapalı.", en: "After you change a piece of a line and pause, the next place in the file with the same piece is underlined. Tab: jump there, Tab: apply and move to the next one, Esc: dismiss. Works only for meaningful single-line changes; uses no model and no data leaves your device. Off by default.", de: "Wenn du ein Stück einer Zeile änderst und kurz pausierst, wird die nächste Stelle mit demselben Stück unterstrichen. Tab: dorthin springen, Tab: anwenden und zur nächsten, Esc: verwerfen. Nur bei sinnvollen einzeiligen Änderungen; nutzt kein Modell, keine Daten verlassen dein Gerät. Standardmäßig aus.", ru: "Когда вы меняете часть строки и делаете паузу, следующее место в файле с тем же фрагментом подчёркивается. Tab: перейти туда, Tab: применить и перейти к следующему, Esc: отменить. Работает только для осмысленных однострочных правок; модель не используется, данные не покидают устройство. По умолчанию выключено.", ar: "عندما تغيّر جزءًا من سطر وتتوقف قليلًا، يُسطَّر الموضع التالي في الملف الذي يحوي الجزء نفسه. Tab: انتقل إليه، Tab: طبّق وانتقل إلى التالي، Esc: تجاهل. يعمل فقط مع التغييرات ذات المعنى في سطر واحد؛ لا يستخدم نموذجًا ولا تغادر أي بيانات جهازك. متوقف افتراضيًا.", es: "Al cambiar un fragmento de una línea y hacer una pausa, se subraya el siguiente lugar del archivo con el mismo fragmento. Tab: saltar allí, Tab: aplicar y pasar al siguiente, Esc: descartar. Solo con cambios significativos de una línea; no usa modelo y ningún dato sale de tu equipo. Desactivado por defecto.", fr: "Quand vous modifiez un morceau de ligne puis faites une pause, le prochain endroit du fichier contenant le même morceau est souligné. Tab : y aller, Tab : appliquer et passer au suivant, Échap : ignorer. Uniquement pour des changements significatifs d’une seule ligne ; aucun modèle, aucune donnée ne quitte l’appareil. Désactivé par défaut.", az: "Sətirdəki bir hissəni dəyişib dayandıqda, faylda eyni hissənin olduğu növbəti yer altından xətlənir. Tab: ora keç, Tab: tətbiq et və növbətiyə keç, Esc: imtina. Yalnız mənalı tək sətirlik dəyişikliklərdə işləyir; model istifadə etmir, heç bir məlumat cihazdan çıxmır. Susmaya görə söndürülüb.",
  },
  neToggle: {
    tr: "Sonraki düzenleme tahminini aç", en: "Enable next edit suggestions", de: "Änderungsvorschläge aktivieren", ru: "Включить подсказки следующей правки", ar: "تفعيل اقتراح التعديل التالي", es: "Activar sugerencias de siguiente edición", fr: "Activer les suggestions de modification suivante", az: "Növbəti redaktə təklifini aç",
  },
  neHover: {
    tr: "«{old}» → «{new}» · {n} yer kaldı · Tab: atla/uygula · Esc: vazgeç", en: "“{old}” → “{new}” · {n} left · Tab: jump/apply · Esc: dismiss", de: "„{old}“ → „{new}“ · noch {n} · Tab: springen/anwenden · Esc: verwerfen", ru: "«{old}» → «{new}» · осталось {n} · Tab: перейти/применить · Esc: отмена", ar: "«{old}» ← «{new}» · تبقّى {n} · Tab: انتقال/تطبيق · Esc: تجاهل", es: "«{old}» → «{new}» · quedan {n} · Tab: saltar/aplicar · Esc: descartar", fr: "« {old} » → « {new} » · {n} restant(s) · Tab : aller/appliquer · Échap : ignorer", az: "«{old}» → «{new}» · {n} yer qalıb · Tab: keç/tətbiq et · Esc: imtina",
  },
  ctTitle: {
    tr: "Ajan komutları geliştirme kapsayıcısında", en: "Agent commands in a dev container", de: "Agentenbefehle im Dev-Container", ru: "Команды агента в dev-контейнере", ar: "أوامر الوكيل في حاوية التطوير", es: "Comandos del agente en un contenedor de desarrollo", fr: "Commandes de l’agent dans un conteneur de développement", az: "Agent əmrləri inkişaf konteynerində",
  },
  ctDesc: {
    tr: "Docker kuruluysa ve klasörde .devcontainer/devcontainer.json varsa, ajanın çalıştırdığı komutlar (derleme, test vb.) ana makinede değil, klasörünün bağlandığı yerel bir kapsayıcıda koşar. Dosya okuma/yazma araçları yine klasörün kendisinde çalışır; yalnız KOMUTLAR kapsayıcıdadır. Kapsayıcıya yalnız bu klasör bağlanır; ayrıcalık, Docker soketi ve ana makine ağı yok. Ayrı çalışma ağacında (paralel oturum) çalışan ajanlar kapsayıcıyı kullanmaz.", en: "If Docker is installed and the folder has .devcontainer/devcontainer.json, the commands the agent runs (build, test, etc.) execute in a local container with your folder mounted instead of on your machine. File read/write tools still operate on the folder itself; only COMMANDS run in the container. Only this folder is mounted; no privileges, no Docker socket, no host network. Agents running in a separate worktree (parallel sessions) do not use the container.", de: "Ist Docker installiert und der Ordner enthält .devcontainer/devcontainer.json, laufen die Befehle des Agenten (Build, Test usw.) in einem lokalen Container mit eingebundenem Ordner statt auf deinem Rechner. Datei-Tools arbeiten weiter direkt im Ordner; nur BEFEHLE laufen im Container. Nur dieser Ordner wird eingebunden; keine Privilegien, kein Docker-Socket, kein Host-Netzwerk. Agenten in einem separaten Arbeitsbaum (parallele Sitzungen) nutzen den Container nicht.", ru: "Если установлен Docker и в папке есть .devcontainer/devcontainer.json, команды агента (сборка, тесты и т. д.) выполняются в локальном контейнере с примонтированной папкой, а не на вашем компьютере. Инструменты чтения/записи файлов по-прежнему работают в самой папке; в контейнере выполняются только КОМАНДЫ. Монтируется только эта папка; без привилегий, сокета Docker и сети хоста. Агенты в отдельном рабочем дереве (параллельные сессии) контейнер не используют.", ar: "إذا كان Docker مثبّتًا وفي المجلد ملف .devcontainer/devcontainer.json، تُنفَّذ الأوامر التي يشغّلها الوكيل (بناء، اختبار...) في حاوية محلية يُربط بها مجلدك بدل جهازك. تبقى أدوات قراءة/كتابة الملفات تعمل على المجلد نفسه؛ فقط الأوامر تعمل في الحاوية. يُربط هذا المجلد فقط؛ بلا صلاحيات ولا مقبس Docker ولا شبكة المضيف. الوكلاء في شجرة عمل منفصلة (جلسات متوازية) لا يستخدمون الحاوية.", es: "Si Docker está instalado y la carpeta tiene .devcontainer/devcontainer.json, los comandos del agente (compilar, probar, etc.) se ejecutan en un contenedor local con tu carpeta montada, no en tu equipo. Las herramientas de archivos siguen trabajando en la carpeta; solo los COMANDOS corren en el contenedor. Solo se monta esta carpeta; sin privilegios, sin socket de Docker ni red del host. Los agentes en un árbol de trabajo separado (sesiones paralelas) no usan el contenedor.", fr: "Si Docker est installé et que le dossier contient .devcontainer/devcontainer.json, les commandes de l’agent (build, tests, etc.) s’exécutent dans un conteneur local où votre dossier est monté, et non sur votre machine. Les outils de fichiers travaillent toujours sur le dossier lui-même ; seules les COMMANDES tournent dans le conteneur. Seul ce dossier est monté ; ni privilèges, ni socket Docker, ni réseau hôte. Les agents dans un arbre de travail séparé (sessions parallèles) n’utilisent pas le conteneur.", az: "Docker quraşdırılıbsa və qovluqda .devcontainer/devcontainer.json varsa, agentin işlətdiyi əmrlər (build, test və s.) maşınında deyil, qovluğun qoşulduğu yerli konteynerdə icra olunur. Fayl oxuma/yazma alətləri yenə qovluğun özündə işləyir; yalnız ƏMRLƏR konteynerdədir. Yalnız bu qovluq qoşulur; imtiyaz, Docker soketi və host şəbəkəsi yoxdur. Ayrıca iş ağacındakı agentlər (paralel sessiyalar) konteynerdən istifadə etmir.",
  },
  ctStart: {
    tr: "Kapsayıcıyı başlat", en: "Start container", de: "Container starten", ru: "Запустить контейнер", ar: "تشغيل الحاوية", es: "Iniciar contenedor", fr: "Démarrer le conteneur", az: "Konteyneri başlat",
  },
  ctStop: {
    tr: "Kapsayıcıyı durdur", en: "Stop container", de: "Container stoppen", ru: "Остановить контейнер", ar: "إيقاف الحاوية", es: "Detener contenedor", fr: "Arrêter le conteneur", az: "Konteyneri dayandır",
  },
  ctNoNet: {
    tr: "Kapsayıcının ağını kapat (--network none; paket indirme çalışmaz)", en: "Disable the container's network (--network none; package downloads will not work)", de: "Netzwerk des Containers deaktivieren (--network none; Paket-Downloads gehen nicht)", ru: "Отключить сеть контейнера (--network none; загрузка пакетов не работает)", ar: "تعطيل شبكة الحاوية (--network none؛ لن تعمل تنزيلات الحزم)", es: "Desactivar la red del contenedor (--network none; no funcionan las descargas de paquetes)", fr: "Désactiver le réseau du conteneur (--network none ; les téléchargements de paquets ne marchent pas)", az: "Konteynerin şəbəkəsini bağla (--network none; paket yükləmələri işləməz)",
  },
  ctRunning: {
    tr: "Çalışıyor: ajan komutları kapsayıcıda ({image}){net}", en: "Running: agent commands run in the container ({image}){net}", de: "Läuft: Agentenbefehle laufen im Container ({image}){net}", ru: "Работает: команды агента выполняются в контейнере ({image}){net}", ar: "قيد التشغيل: أوامر الوكيل تعمل في الحاوية ({image}){net}", es: "En marcha: los comandos del agente corren en el contenedor ({image}){net}", fr: "En cours : les commandes de l’agent tournent dans le conteneur ({image}){net}", az: "İşləyir: agent əmrləri konteynerdə icra olunur ({image}){net}",
  },
  ctNetOff: {
    tr: " · ağ kapalı", en: " · network off", de: " · Netzwerk aus", ru: " · сеть отключена", ar: " · الشبكة متوقفة", es: " · red desactivada", fr: " · réseau désactivé", az: " · şəbəkə bağlı",
  },
  ctStopped: {
    tr: "Kapalı: ajan komutları ana makinede çalışır.", en: "Off: agent commands run on your machine.", de: "Aus: Agentenbefehle laufen auf deinem Rechner.", ru: "Выключено: команды агента выполняются на вашем компьютере.", ar: "متوقف: تعمل أوامر الوكيل على جهازك.", es: "Apagado: los comandos del agente corren en tu equipo.", fr: "Arrêté : les commandes de l’agent tournent sur votre machine.", az: "Söndürülüb: agent əmrləri maşınında icra olunur.",
  },
  ctNoDocker: {
    tr: "Docker bulunamadı ya da çalışmıyor.", en: "Docker was not found or is not running.", de: "Docker wurde nicht gefunden oder läuft nicht.", ru: "Docker не найден или не запущен.", ar: "لم يُعثر على Docker أو أنه لا يعمل.", es: "No se encontró Docker o no está en ejecución.", fr: "Docker introuvable ou arrêté.", az: "Docker tapılmadı və ya işləmir.",
  },
  ctNoConfig: {
    tr: "Klasörde geçerli bir .devcontainer/devcontainer.json yok.", en: "The folder has no valid .devcontainer/devcontainer.json.", de: "Der Ordner hat keine gültige .devcontainer/devcontainer.json.", ru: "В папке нет корректного .devcontainer/devcontainer.json.", ar: "لا يوجد ملف .devcontainer/devcontainer.json صالح في المجلد.", es: "La carpeta no tiene un .devcontainer/devcontainer.json válido.", fr: "Le dossier n’a pas de .devcontainer/devcontainer.json valide.", az: "Qovluqda etibarlı .devcontainer/devcontainer.json yoxdur.",
  },
  ctConfirm: {
    tr: "Şu komut çalıştırılacak ve bundan sonra ajanın komutları kapsayıcıda koşacak:\n\n{cmd}\n\nİmaj ilk kullanımda ağdan indirilebilir (Docker yapar). Devam edilsin mi?", en: "This command will run, and afterwards the agent's commands will execute in the container:\n\n{cmd}\n\nThe image may be downloaded on first use (Docker does this). Continue?", de: "Dieser Befehl wird ausgeführt; danach laufen die Befehle des Agenten im Container:\n\n{cmd}\n\nDas Image wird beim ersten Mal ggf. heruntergeladen (macht Docker). Fortfahren?", ru: "Будет выполнена эта команда, после чего команды агента пойдут в контейнере:\n\n{cmd}\n\nОбраз может быть загружен при первом использовании (это делает Docker). Продолжить?", ar: "سيُنفَّذ هذا الأمر وبعده ستعمل أوامر الوكيل داخل الحاوية:\n\n{cmd}\n\nقد تُنزَّل الصورة عند أول استخدام (يقوم Docker بذلك). المتابعة؟", es: "Se ejecutará este comando y después los comandos del agente correrán en el contenedor:\n\n{cmd}\n\nLa imagen puede descargarse la primera vez (lo hace Docker). ¿Continuar?", fr: "Cette commande va s’exécuter, puis les commandes de l’agent tourneront dans le conteneur :\n\n{cmd}\n\nL’image peut être téléchargée à la première utilisation (Docker s’en charge). Continuer ?", az: "Bu əmr icra olunacaq, bundan sonra agentin əmrləri konteynerdə işləyəcək:\n\n{cmd}\n\nİmic ilk istifadədə yüklənə bilər (Docker edir). Davam edilsin?",
  },
  ctErr: {
    tr: "Başlatılamadı ({e}). Dockerfile ile derlenen imaj için önce palette \"Dev Container imajını derle\" çalıştır.", en: "Could not start ({e}). For an image built from a Dockerfile, first run \"Build Dev Container image\" from the palette.", de: "Start fehlgeschlagen ({e}). Bei einem aus einem Dockerfile gebauten Image zuerst „Dev-Container-Image bauen“ in der Palette ausführen.", ru: "Не удалось запустить ({e}). Для образа из Dockerfile сначала выполните в палитре «Собрать образ Dev Container».", ar: "تعذّر التشغيل ({e}). للصورة المبنية من Dockerfile، شغّل أولًا \"بناء صورة Dev Container\" من اللوحة.", es: "No se pudo iniciar ({e}). Para una imagen construida desde un Dockerfile, primero ejecuta «Compilar imagen de Dev Container» en la paleta.", fr: "Échec du démarrage ({e}). Pour une image construite depuis un Dockerfile, lancez d’abord « Construire l’image Dev Container » depuis la palette.", az: "Başlamadı ({e}). Dockerfile ilə qurulan imic üçün əvvəlcə paletdən \"Dev Container imicini qur\" işlət.",
  },
  nnTitle: {
    tr: "Ağ yok kipi (kısmi)", en: "No-network mode (partial)", de: "Kein-Netzwerk-Modus (teilweise)", ru: "Режим без сети (частичный)", ar: "وضع بلا شبكة (جزئي)", es: "Modo sin red (parcial)", fr: "Mode sans réseau (partiel)", az: "Şəbəkəsiz rejim (qismən)",
  },
  nnDesc: {
    tr: "Açıkken ajanın komutlarına proxy ve çevrimdışı ortam değişkenleri konur (npm, pip, cargo, go, git protokolü vb.) ve ağ kullanan komutlar her seferinde onay ister. DİKKAT: bu TAM yalıtım değildir; bu değişkenlere uymayan bir program (doğrudan soket, --noproxy vb.) yine ağa çıkabilir. Gerçek yalıtım için yukarıdaki kapsayıcıyı \"ağı kapat\" ile başlat.", en: "When on, the agent's commands get proxy and offline environment variables (npm, pip, cargo, go, git protocols, etc.) and commands that use the network always ask for approval. WARNING: this is NOT full isolation; a program that ignores these variables (direct sockets, --noproxy, etc.) can still reach the network. For real isolation start the container above with \"disable network\".", de: "Wenn aktiv, erhalten die Befehle des Agenten Proxy- und Offline-Umgebungsvariablen (npm, pip, cargo, go, Git-Protokolle usw.), und Befehle mit Netzwerkzugriff fragen immer nach. ACHTUNG: Das ist KEINE vollständige Isolation; ein Programm, das diese Variablen ignoriert (direkte Sockets, --noproxy usw.), kann trotzdem ins Netz. Für echte Isolation den Container oben mit „Netzwerk deaktivieren“ starten.", ru: "Если включено, в окружение команд агента добавляются переменные прокси и офлайн-режима (npm, pip, cargo, go, протоколы git и т. д.), а команды с доступом к сети всегда запрашивают подтверждение. ВНИМАНИЕ: это НЕ полная изоляция; программа, игнорирующая эти переменные (прямые сокеты, --noproxy и т. п.), всё равно может выйти в сеть. Для настоящей изоляции запустите контейнер выше с «отключить сеть».", ar: "عند التفعيل تُضاف إلى بيئة أوامر الوكيل متغيرات وكيل ووضع دون اتصال (npm وpip وcargo وgo وبروتوكولات git...) وتطلب الأوامر التي تستخدم الشبكة الموافقة دائمًا. تنبيه: هذا ليس عزلًا كاملًا؛ فبرنامج يتجاهل هذه المتغيرات (مقابس مباشرة، --noproxy...) قد يصل إلى الشبكة. للعزل الحقيقي شغّل الحاوية أعلاه مع \"تعطيل الشبكة\".", es: "Activado, a los comandos del agente se les añaden variables de proxy y de modo sin conexión (npm, pip, cargo, go, protocolos git, etc.) y los comandos que usan la red siempre piden aprobación. ATENCIÓN: NO es aislamiento total; un programa que ignore estas variables (sockets directos, --noproxy, etc.) aún puede salir a la red. Para aislamiento real inicia el contenedor de arriba con «desactivar la red».", fr: "Activé, les commandes de l’agent reçoivent des variables de proxy et de mode hors ligne (npm, pip, cargo, go, protocoles git, etc.) et les commandes qui utilisent le réseau demandent toujours une approbation. ATTENTION : ce n’est PAS une isolation complète ; un programme qui ignore ces variables (sockets directs, --noproxy, etc.) peut quand même accéder au réseau. Pour une vraie isolation, démarrez le conteneur ci-dessus avec « désactiver le réseau ».", az: "Açıq olanda agentin əmrlərinə proxy və oflayn mühit dəyişənləri qoyulur (npm, pip, cargo, go, git protokolları və s.) və şəbəkədən istifadə edən əmrlər hər dəfə təsdiq istəyir. DİQQƏT: bu TAM izolyasiya DEYİL; bu dəyişənlərə əməl etməyən proqram (birbaşa soket, --noproxy və s.) yenə şəbəkəyə çıxa bilər. Real izolyasiya üçün yuxarıdakı konteyneri \"şəbəkəni bağla\" ilə başlat.",
  },
  nnToggle: {
    tr: "Ağ yok kipini aç (ajan komutları)", en: "Enable no-network mode (agent commands)", de: "Kein-Netzwerk-Modus aktivieren (Agentenbefehle)", ru: "Включить режим без сети (команды агента)", ar: "تفعيل وضع بلا شبكة (أوامر الوكيل)", es: "Activar modo sin red (comandos del agente)", fr: "Activer le mode sans réseau (commandes de l’agent)", az: "Şəbəkəsiz rejimi aç (agent əmrləri)",
  },
  ssTitle: {
    tr: "Yapısal arama (kod yapısına göre)", en: "Structural search (by code structure)", de: "Strukturelle Suche (nach Codestruktur)", ru: "Структурный поиск (по структуре кода)", ar: "بحث بنيوي (حسب بنية الشيفرة)", es: "Búsqueda estructural (por estructura del código)", fr: "Recherche structurelle (par structure du code)", az: "Struktur axtarışı (kod quruluşuna görə)",
  },
  ssHelp: {
    tr: "Desen bir kod parçasıdır; $AD tek bir ifadeyi, $$$AD bir listeyi (argümanlar, deyimler) yakalar. Örn. console.log($$$ARGS). JS/TS dosyalarında çalışır; yerel ayrıştırıcı, ağ yok. Değiştirme şablonunda aynı adlar kullanılır.", en: "The pattern is a piece of code; $NAME captures one expression, $$$NAME a list (arguments, statements). E.g. console.log($$$ARGS). Works on JS/TS files; local parser, no network. Use the same names in the replacement template.", de: "Das Muster ist ein Codestück; $NAME erfasst einen Ausdruck, $$$NAME eine Liste (Argumente, Anweisungen). Z. B. console.log($$$ARGS). Funktioniert für JS/TS-Dateien; lokaler Parser, kein Netzwerk. Im Ersatz dieselben Namen verwenden.", ru: "Шаблон — фрагмент кода; $NAME захватывает одно выражение, $$$NAME — список (аргументы, операторы). Напр. console.log($$$ARGS). Работает с файлами JS/TS; локальный парсер, без сети. В шаблоне замены используйте те же имена.", ar: "النمط جزء من الشيفرة؛ $NAME يلتقط تعبيرًا واحدًا و$$$NAME قائمة (وسائط، عبارات). مثال: console.log($$$ARGS). يعمل مع ملفات JS/TS؛ محلل محلي بلا شبكة. استخدم الأسماء نفسها في قالب الاستبدال.", es: "El patrón es un fragmento de código; $NAME captura una expresión y $$$NAME una lista (argumentos, sentencias). P. ej. console.log($$$ARGS). Funciona en archivos JS/TS; analizador local, sin red. Usa los mismos nombres en la plantilla de reemplazo.", fr: "Le motif est un morceau de code ; $NAME capture une expression, $$$NAME une liste (arguments, instructions). Ex. console.log($$$ARGS). Fonctionne sur les fichiers JS/TS ; analyseur local, sans réseau. Utilisez les mêmes noms dans le modèle de remplacement.", az: "Nümunə kod parçasıdır; $AD bir ifadəni, $$$AD siyahını (arqumentlər, ifadələr) tutur. Məs. console.log($$$ARGS). JS/TS fayllarında işləyir; yerli analizator, şəbəkə yoxdur. Əvəzetmə şablonunda eyni adlardan istifadə et.",
  },
  ssPattern: {
    tr: "Desen", en: "Pattern", de: "Muster", ru: "Шаблон", ar: "النمط", es: "Patrón", fr: "Motif", az: "Nümunə",
  },
  ssReplace: {
    tr: "Değiştirme şablonu (boşsa yalnız ara)", en: "Replacement template (empty = search only)", de: "Ersetzungsvorlage (leer = nur suchen)", ru: "Шаблон замены (пусто = только поиск)", ar: "قالب الاستبدال (فارغ = بحث فقط)", es: "Plantilla de reemplazo (vacía = solo buscar)", fr: "Modèle de remplacement (vide = recherche seule)", az: "Əvəzetmə şablonu (boşdursa yalnız axtar)",
  },
  ssRun: {
    tr: "Ara / önizle", en: "Search / preview", de: "Suchen / Vorschau", ru: "Найти / предпросмотр", ar: "بحث / معاينة", es: "Buscar / vista previa", fr: "Chercher / aperçu", az: "Axtar / önbaxış",
  },
  ssApply: {
    tr: "Seçilenleri uygula", en: "Apply selected", de: "Auswahl anwenden", ru: "Применить выбранное", ar: "تطبيق المحدد", es: "Aplicar selección", fr: "Appliquer la sélection", az: "Seçilənləri tətbiq et",
  },
  ssCount: {
    tr: "{n} eşleşme", en: "{n} matches", de: "{n} Treffer", ru: "Совпадений: {n}", ar: "{n} تطابقات", es: "{n} coincidencias", fr: "{n} correspondances", az: "{n} uyğunluq",
  },
  ssTruncated: {
    tr: "Sonuç sınırına ulaşıldı; deseni daralt.", en: "Result limit reached; narrow the pattern.", de: "Ergebnislimit erreicht; Muster eingrenzen.", ru: "Достигнут предел результатов; сузьте шаблон.", ar: "بلغت حدّ النتائج؛ ضيّق النمط.", es: "Se alcanzó el límite de resultados; acota el patrón.", fr: "Limite de résultats atteinte ; affinez le motif.", az: "Nəticə həddinə çatıldı; nümunəni daralt.",
  },
  ssConfirm: {
    tr: "Seçilen {n} eşleşme değiştirilecek. Her dosya yeniden ayrıştırılır; sonuç geçerli kod değilse o dosya yazılmaz. Geri almak için yerel geçmişi/Git'i kullanabilirsin. Devam edilsin mi?", en: "The {n} selected matches will be replaced. Each file is re-parsed; if the result is not valid code that file is not written. You can undo via local history/Git. Continue?", de: "Die {n} ausgewählten Treffer werden ersetzt. Jede Datei wird neu geparst; ist das Ergebnis kein gültiger Code, wird sie nicht geschrieben. Rückgängig über lokalen Verlauf/Git. Fortfahren?", ru: "Выбранные совпадения ({n}) будут заменены. Каждый файл разбирается заново; если результат — не корректный код, файл не записывается. Отменить можно через локальную историю/Git. Продолжить?", ar: "سيتم استبدال {n} من التطابقات المحددة. يُعاد تحليل كل ملف؛ وإن لم تكن النتيجة شيفرة صالحة فلن يُكتب الملف. يمكنك التراجع عبر السجل المحلي/Git. المتابعة؟", es: "Se reemplazarán las {n} coincidencias seleccionadas. Cada archivo se vuelve a analizar; si el resultado no es código válido, ese archivo no se escribe. Puedes deshacer con el historial local/Git. ¿Continuar?", fr: "Les {n} correspondances sélectionnées seront remplacées. Chaque fichier est ré-analysé ; si le résultat n’est pas du code valide, le fichier n’est pas écrit. Annulation possible via l’historique local/Git. Continuer ?", az: "Seçilən {n} uyğunluq dəyişdiriləcək. Hər fayl yenidən təhlil olunur; nəticə düzgün kod deyilsə fayl yazılmır. Yerli tarixçə/Git ilə geri qaytara bilərsən. Davam edilsin?",
  },
  ssDone: {
    tr: "{files} dosyada {n} eşleşme değiştirildi.", en: "Replaced {n} matches in {files} files.", de: "{n} Treffer in {files} Dateien ersetzt.", ru: "Заменено совпадений: {n} в файлах: {files}.", ar: "تم استبدال {n} تطابقات في {files} ملفات.", es: "Se reemplazaron {n} coincidencias en {files} archivos.", fr: "{n} correspondances remplacées dans {files} fichiers.", az: "{files} faylda {n} uyğunluq dəyişdirildi.",
  },
  ssErr: {
    tr: "Olmadı ({e}). Desen tek bir geçerli JS/TS ifadesi ya da deyimi olmalı; şablondaki adlar desende bulunmalı.", en: "Failed ({e}). The pattern must be a single valid JS/TS expression or statement; template names must exist in the pattern.", de: "Fehlgeschlagen ({e}). Das Muster muss ein einzelner gültiger JS/TS-Ausdruck oder eine Anweisung sein; Namen der Vorlage müssen im Muster vorkommen.", ru: "Не удалось ({e}). Шаблон должен быть одним корректным выражением или оператором JS/TS; имена в замене должны быть в шаблоне.", ar: "فشل ({e}). يجب أن يكون النمط تعبيرًا أو عبارة JS/TS واحدة صالحة؛ ويجب أن تكون أسماء القالب موجودة في النمط.", es: "Falló ({e}). El patrón debe ser una única expresión o sentencia JS/TS válida; los nombres de la plantilla deben existir en el patrón.", fr: "Échec ({e}). Le motif doit être une seule expression ou instruction JS/TS valide ; les noms du modèle doivent exister dans le motif.", az: "Alınmadı ({e}). Nümunə tək düzgün JS/TS ifadəsi olmalıdır; şablondakı adlar nümunədə olmalıdır.",
  },
  ssP1: {
    tr: "console.log çağrıları", en: "console.log calls", de: "console.log-Aufrufe", ru: "Вызовы console.log", ar: "استدعاءات console.log", es: "Llamadas a console.log", fr: "Appels console.log", az: "console.log çağırışları",
  },
  ssP2: {
    tr: "Boş catch blokları", en: "Empty catch blocks", de: "Leere catch-Blöcke", ru: "Пустые блоки catch", ar: "كتل catch الفارغة", es: "Bloques catch vacíos", fr: "Blocs catch vides", az: "Boş catch blokları",
  },
  ssP3: {
    tr: "== yerine ===", en: "== to ===", de: "== zu ===", ru: "== на ===", ar: "== إلى ===", es: "== a ===", fr: "== vers ===", az: "== əvəzinə ===",
  },
  ssP4: {
    tr: "var yerine let", en: "var to let", de: "var zu let", ru: "var на let", ar: "var إلى let", es: "var a let", fr: "var vers let", az: "var əvəzinə let",
  },
  wrTitle: {
    tr: "Çalışma alanı klasörleri (çoklu klasör)", en: "Workspace folders (multi-root)", de: "Arbeitsbereich-Ordner (mehrere Wurzeln)", ru: "Папки рабочей области (несколько корней)", ar: "مجلدات مساحة العمل (جذور متعددة)", es: "Carpetas del espacio de trabajo (multirraíz)", fr: "Dossiers de l’espace de travail (multi-racines)", az: "İş sahəsi qovluqları (çox kök)",
  },
  wrDesc: {
    tr: "Açık klasörünün yanına başka klasörler ekleyebilirsin: bu klasörlerde dosya açma/kaydetme, arama ve Git çalışır. Ekleme yalnız klasör seçme penceresinden ve senin onayınla olur; klasör güvenilir olmalıdır (gerekirse burada güven verirsin). Dosya ağacı, kod dili sunucuları (LSP) ve yapay zekâ araçları yalnız ana klasörde çalışmaya devam eder. Liste .nova-workspace.json olarak dışa/içe aktarılabilir.", en: "You can add other folders next to the open one: file open/save, search and Git work in them. Adding happens only through the folder picker and with your confirmation; the folder must be trusted (you can grant that here). The file tree, language servers (LSP) and AI tools still work only in the main folder. The list can be exported/imported as .nova-workspace.json.", de: "Neben dem geöffneten Ordner kannst du weitere Ordner hinzufügen: Öffnen/Speichern, Suche und Git funktionieren darin. Hinzufügen geht nur über den Ordnerdialog und mit deiner Bestätigung; der Ordner muss vertrauenswürdig sein (hier kannst du das erteilen). Dateibaum, Sprachserver (LSP) und KI-Werkzeuge arbeiten weiterhin nur im Hauptordner. Die Liste lässt sich als .nova-workspace.json exportieren/importieren.", ru: "Рядом с открытой папкой можно добавить другие папки: в них работают открытие/сохранение файлов, поиск и Git. Добавление — только через диалог выбора папки и с вашего подтверждения; папка должна быть доверенной (доверие можно дать здесь). Дерево файлов, языковые серверы (LSP) и инструменты ИИ по-прежнему работают только в основной папке. Список можно экспортировать/импортировать как .nova-workspace.json.", ar: "يمكنك إضافة مجلدات أخرى بجانب المجلد المفتوح: يعمل فيها فتح/حفظ الملفات والبحث وGit. تتم الإضافة فقط عبر نافذة اختيار المجلد وبموافقتك؛ ويجب أن يكون المجلد موثوقًا (يمكنك منح الثقة هنا). تبقى شجرة الملفات وخوادم اللغة (LSP) وأدوات الذكاء الاصطناعي تعمل في المجلد الرئيسي فقط. يمكن تصدير/استيراد القائمة كملف .nova-workspace.json.", es: "Puedes añadir otras carpetas junto a la abierta: en ellas funcionan abrir/guardar archivos, la búsqueda y Git. Solo se añaden con el selector de carpetas y con tu confirmación; la carpeta debe ser de confianza (puedes concederlo aquí). El árbol de archivos, los servidores de lenguaje (LSP) y las herramientas de IA siguen funcionando solo en la carpeta principal. La lista se puede exportar/importar como .nova-workspace.json.", fr: "Vous pouvez ajouter d’autres dossiers à côté du dossier ouvert : ouverture/enregistrement de fichiers, recherche et Git y fonctionnent. L’ajout se fait uniquement via le sélecteur de dossier et avec votre confirmation ; le dossier doit être de confiance (vous pouvez l’accorder ici). L’arborescence, les serveurs de langage (LSP) et les outils d’IA ne fonctionnent toujours que dans le dossier principal. La liste s’exporte/s’importe en .nova-workspace.json.", az: "Açıq qovluğun yanına başqa qovluqlar əlavə edə bilərsən: onlarda fayl açma/yadda saxlama, axtarış və Git işləyir. Əlavə yalnız qovluq seçmə pəncərəsi ilə və sənin təsdiqinlə olur; qovluq etibarlı olmalıdır (burada verə bilərsən). Fayl ağacı, dil serverləri (LSP) və AI alətləri yenə yalnız əsas qovluqda işləyir. Siyahı .nova-workspace.json kimi ixrac/idxal edilə bilər.",
  },
  wrAdd: {
    tr: "Klasör ekle…", en: "Add folder…", de: "Ordner hinzufügen…", ru: "Добавить папку…", ar: "إضافة مجلد…", es: "Añadir carpeta…", fr: "Ajouter un dossier…", az: "Qovluq əlavə et…",
  },
  wrRemove: {
    tr: "Kaldır", en: "Remove", de: "Entfernen", ru: "Убрать", ar: "إزالة", es: "Quitar", fr: "Retirer", az: "Sil",
  },
  wrExport: {
    tr: "Dışa aktar", en: "Export", de: "Exportieren", ru: "Экспорт", ar: "تصدير", es: "Exportar", fr: "Exporter", az: "İxrac et",
  },
  wrImport: {
    tr: "İçe aktar", en: "Import", de: "Importieren", ru: "Импорт", ar: "استيراد", es: "Importar", fr: "Importer", az: "İdxal et",
  },
  wrNone: {
    tr: "Ek klasör yok.", en: "No extra folders.", de: "Keine zusätzlichen Ordner.", ru: "Дополнительных папок нет.", ar: "لا مجلدات إضافية.", es: "Sin carpetas adicionales.", fr: "Aucun dossier supplémentaire.", az: "Əlavə qovluq yoxdur.",
  },
  wrConfirm: {
    tr: "Bu klasöre OKUMA VE YAZMA erişimi verilecek:\n\n{p}\n\nDosya açma/kaydetme, arama ve Git bu klasörde de çalışır. Devam edilsin mi?", en: "This folder will get READ AND WRITE access:\n\n{p}\n\nFile open/save, search and Git will work in it too. Continue?", de: "Dieser Ordner erhält LESE- UND SCHREIBZUGRIFF:\n\n{p}\n\nÖffnen/Speichern, Suche und Git funktionieren dann auch darin. Fortfahren?", ru: "Эта папка получит доступ НА ЧТЕНИЕ И ЗАПИСЬ:\n\n{p}\n\nОткрытие/сохранение файлов, поиск и Git будут работать и в ней. Продолжить?", ar: "سيُمنح هذا المجلد صلاحية القراءة والكتابة:\n\n{p}\n\nسيعمل فتح/حفظ الملفات والبحث وGit فيه أيضًا. المتابعة؟", es: "Esta carpeta tendrá acceso de LECTURA Y ESCRITURA:\n\n{p}\n\nAbrir/guardar archivos, la búsqueda y Git funcionarán también en ella. ¿Continuar?", fr: "Ce dossier aura un accès en LECTURE ET ÉCRITURE :\n\n{p}\n\nOuverture/enregistrement, recherche et Git y fonctionneront aussi. Continuer ?", az: "Bu qovluğa OXUMA VƏ YAZMA icazəsi veriləcək:\n\n{p}\n\nFayl açma/yadda saxlama, axtarış və Git burada da işləyəcək. Davam edilsin?",
  },
  wrTrustAsk: {
    tr: "Bu klasör güvenilir değil. Eklemek için güvenilir olarak işaretlenecek (Git kancaları ve komutlar çalışabilir). Yalnız kendi/tanıdığın bir klasörse devam et.", en: "This folder is not trusted. Adding it marks it as trusted (Git hooks and commands may run). Continue only if it is your own or a folder you know.", de: "Dieser Ordner ist nicht vertrauenswürdig. Das Hinzufügen markiert ihn als vertrauenswürdig (Git-Hooks und Befehle können laufen). Nur fortfahren, wenn es dein eigener oder ein bekannter Ordner ist.", ru: "Эта папка не является доверенной. При добавлении она будет помечена как доверенная (могут выполняться хуки Git и команды). Продолжайте, только если это ваша или знакомая папка.", ar: "هذا المجلد غير موثوق. إضافته تعني اعتباره موثوقًا (قد تعمل خطافات Git والأوامر). تابع فقط إن كان مجلدك أو مجلدًا تعرفه.", es: "Esta carpeta no es de confianza. Al añadirla se marcará como de confianza (pueden ejecutarse hooks de Git y comandos). Continúa solo si es tuya o la conoces.", fr: "Ce dossier n’est pas de confiance. L’ajouter le marque comme de confiance (hooks Git et commandes possibles). Continuez seulement s’il est à vous ou connu.", az: "Bu qovluq etibarlı deyil. Əlavə etmək onu etibarlı kimi qeyd edir (Git hook-ları və əmrlər işləyə bilər). Yalnız özünün və ya tanıdığın qovluqdursa davam et.",
  },
  wrErr: {
    tr: "Eklenemedi ({e}). Ev klasörü/sürücü kökü, ana klasörü içeren ya da başka bir kökün içindeki klasörler eklenemez; en çok 8 ek klasör.", en: "Could not add ({e}). The home folder/drive root, folders containing the main folder or inside another root cannot be added; at most 8 extra folders.", de: "Hinzufügen fehlgeschlagen ({e}). Home-Ordner/Laufwerkswurzel, Ordner, die den Hauptordner enthalten oder in einer anderen Wurzel liegen, sind nicht erlaubt; höchstens 8 zusätzliche Ordner.", ru: "Не удалось добавить ({e}). Нельзя добавлять домашнюю папку/корень диска, папки, содержащие основную, или лежащие внутри другого корня; максимум 8 дополнительных папок.", ar: "تعذّرت الإضافة ({e}). لا يمكن إضافة المجلد الرئيسي للمستخدم/جذر القرص أو مجلدات تحوي المجلد الرئيسي أو داخل جذر آخر؛ 8 مجلدات إضافية كحد أقصى.", es: "No se pudo añadir ({e}). No se admiten la carpeta personal/raíz de unidad, carpetas que contengan la principal ni las que estén dentro de otra raíz; máximo 8 carpetas extra.", fr: "Ajout impossible ({e}). Le dossier personnel/la racine du lecteur, les dossiers contenant le dossier principal ou situés dans une autre racine sont refusés ; 8 dossiers supplémentaires au plus.", az: "Əlavə olunmadı ({e}). Ev qovluğu/disk kökü, əsas qovluğu ehtiva edən və ya başqa kökün içindəki qovluqlar əlavə edilə bilməz; ən çox 8 əlavə qovluq.",
  },
  wrImported: {
    tr: "{n} klasör eklendi.", en: "{n} folders added.", de: "{n} Ordner hinzugefügt.", ru: "Добавлено папок: {n}.", ar: "تمت إضافة {n} مجلدات.", es: "{n} carpetas añadidas.", fr: "{n} dossiers ajoutés.", az: "{n} qovluq əlavə edildi.",
  },
  wrNoFile: {
    tr: ".nova-workspace.json bulunamadı ya da geçersiz.", en: ".nova-workspace.json was not found or is invalid.", de: ".nova-workspace.json nicht gefunden oder ungültig.", ru: ".nova-workspace.json не найден или некорректен.", ar: "لم يُعثر على .nova-workspace.json أو أنه غير صالح.", es: "No se encontró .nova-workspace.json o no es válido.", fr: ".nova-workspace.json introuvable ou invalide.", az: ".nova-workspace.json tapılmadı və ya yanlışdır.",
  },
  wrExported: {
    tr: ".nova-workspace.json yazıldı.", en: ".nova-workspace.json written.", de: ".nova-workspace.json geschrieben.", ru: ".nova-workspace.json записан.", ar: "تمت كتابة .nova-workspace.json.", es: ".nova-workspace.json escrito.", fr: ".nova-workspace.json écrit.", az: ".nova-workspace.json yazıldı.",
  },
  wrImportAsk: {
    tr: ".nova-workspace.json'daki şu klasörler eklenecek (OKUMA VE YAZMA erişimi):\n\n{list}\n\nGüvenilir olmayanlar güvenilir işaretlenir. Devam edilsin mi?", en: "These folders from .nova-workspace.json will be added (READ AND WRITE access):\n\n{list}\n\nUntrusted ones are marked trusted. Continue?", de: "Diese Ordner aus .nova-workspace.json werden hinzugefügt (LESE- UND SCHREIBZUGRIFF):\n\n{list}\n\nNicht vertrauenswürdige werden als vertrauenswürdig markiert. Fortfahren?", ru: "Эти папки из .nova-workspace.json будут добавлены (доступ НА ЧТЕНИЕ И ЗАПИСЬ):\n\n{list}\n\nНедоверенные будут помечены доверенными. Продолжить?", ar: "ستُضاف هذه المجلدات من .nova-workspace.json (صلاحية القراءة والكتابة):\n\n{list}\n\nغير الموثوقة ستُعتبر موثوقة. المتابعة؟", es: "Se añadirán estas carpetas de .nova-workspace.json (acceso de LECTURA Y ESCRITURA):\n\n{list}\n\nLas que no son de confianza se marcarán como tales. ¿Continuar?", fr: "Ces dossiers de .nova-workspace.json seront ajoutés (accès en LECTURE ET ÉCRITURE) :\n\n{list}\n\nCeux qui ne sont pas de confiance seront marqués comme tels. Continuer ?", az: ".nova-workspace.json-dakı bu qovluqlar əlavə olunacaq (OXUMA VƏ YAZMA icazəsi):\n\n{list}\n\nEtibarlı olmayanlar etibarlı kimi qeyd edilir. Davam edilsin?",
  },
  ctStrict: {
    tr: "Katı ağ yok: ağsız kapsayıcı çalışmıyorsa ajan komut çalıştırmasın (tam yalıtım)", en: "Strict no-network: the agent runs no commands unless a network-less container is running (full isolation)", de: "Striktes Kein-Netz: Der Agent führt keine Befehle aus, solange kein netzloser Container läuft (volle Isolation)", ru: "Строго без сети: агент не запускает команды, если не работает контейнер без сети (полная изоляция)", ar: "بدون شبكة صارمًا: لا ينفّذ الوكيل أوامر ما لم تعمل حاوية بلا شبكة (عزل كامل)", es: "Sin red estricto: el agente no ejecuta comandos si no hay un contenedor sin red en marcha (aislamiento total)", fr: "Sans réseau strict : l’agent n’exécute aucune commande sans conteneur sans réseau actif (isolation totale)", az: "Sərt şəbəkəsiz: şəbəkəsiz konteyner işləmirsə agent əmr icra etmir (tam izolyasiya)",
  },
  rcStructHint: {
    tr: "Yapısal tarif Yapısal arama alanlarına dolduruldu; Önizle ile gözden geçir.", en: "The structural recipe was filled into the Structural search fields; review with Preview.", de: "Das strukturelle Rezept wurde in die Felder der strukturellen Suche eingetragen; mit Vorschau prüfen.", ru: "Структурный рецепт внесён в поля структурного поиска; проверьте через предпросмотр.", ar: "تمت تعبئة الوصفة البنيوية في حقول البحث البنيوي؛ راجعها عبر المعاينة.", es: "La receta estructural se rellenó en los campos de búsqueda estructural; revísala con la vista previa.", fr: "La recette structurelle a été saisie dans les champs de la recherche structurelle ; vérifiez avec l’aperçu.", az: "Struktur resept struktur axtarış sahələrinə dolduruldu; Önizləmə ilə yoxla.",
  },
  rcStruct: {
    tr: "Yapısal", en: "Structural", de: "Strukturell", ru: "Структурный", ar: "بنيوي", es: "Estructural", fr: "Structurel", az: "Struktur",
  },
  siAuto: {
    tr: "Aramadan önce dizini otomatik tazele (yalnız değişen dosyalar, yerel model)", en: "Refresh the index automatically before searching (changed files only, local model)", de: "Index vor der Suche automatisch aktualisieren (nur geänderte Dateien, lokales Modell)", ru: "Автоматически обновлять индекс перед поиском (только изменённые файлы, локальная модель)", ar: "تحديث الفهرس تلقائيًا قبل البحث (الملفات المتغيرة فقط، نموذج محلي)", es: "Actualizar el índice automáticamente antes de buscar (solo archivos cambiados, modelo local)", fr: "Actualiser l’index automatiquement avant la recherche (fichiers modifiés uniquement, modèle local)", az: "Axtarışdan əvvəl indeksi avtomatik yenilə (yalnız dəyişən fayllar, yerli model)",
  },
  neModel: {
    tr: "Kural eşleşmezse yerel modelden öneri iste (düzenlediğin satır ve çevresindeki en çok 80 satır yalnız yerel Ollama’ya gider)", en: "Ask the local model when no rule matches (the edited line and up to 80 surrounding lines go only to local Ollama)", de: "Lokales Modell fragen, wenn keine Regel passt (die bearbeitete Zeile und bis zu 80 Zeilen Umgebung gehen nur an lokales Ollama)", ru: "Спрашивать локальную модель, если правило не подошло (изменённая строка и до 80 соседних строк отправляются только в локальный Ollama)", ar: "اسأل النموذج المحلي عند عدم تطابق أي قاعدة (السطر المعدَّل وحتى 80 سطرًا حوله يُرسل إلى Ollama المحلي فقط)", es: "Preguntar al modelo local si ninguna regla coincide (la línea editada y hasta 80 líneas alrededor van solo a Ollama local)", fr: "Interroger le modèle local si aucune règle ne correspond (la ligne modifiée et jusqu’à 80 lignes autour vont uniquement à Ollama local)", az: "Qayda uyğun gəlmədikdə yerli modeldən soruş (redaktə etdiyin sətir və ətrafındakı ən çox 80 sətir yalnız yerli Ollama-ya göndərilir)",
  },
  tkTitle: {
    tr: "Sohbet ve yorumlar", en: "Chat and comments", de: "Chat und Kommentare", ru: "Чат и комментарии", ar: "الدردشة والتعليقات", es: "Chat y comentarios", fr: "Chat et commentaires", az: "Söhbət və şərhlər",
  },
  tkChatPh: {
    tr: "Kısa mesaj (imlecinde görünür)…", en: "Short message (shown at your cursor)…", de: "Kurze Nachricht (am Cursor sichtbar)…", ru: "Короткое сообщение (у вашего курсора)…", ar: "رسالة قصيرة (تظهر عند المؤشر)…", es: "Mensaje corto (visible en tu cursor)…", fr: "Message court (affiché à votre curseur)…", az: "Qısa mesaj (kursorunda görünür)…",
  },
  tkSend: {
    tr: "Gönder", en: "Send", de: "Senden", ru: "Отправить", ar: "إرسال", es: "Enviar", fr: "Envoyer", az: "Göndər",
  },
  tkCommentPh: {
    tr: "İmleç satırına yorum…", en: "Comment on the cursor line…", de: "Kommentar zur Cursor-Zeile…", ru: "Комментарий к строке курсора…", ar: "تعليق على سطر المؤشر…", es: "Comentario en la línea del cursor…", fr: "Commentaire sur la ligne du curseur…", az: "Kursor sətrinə şərh…",
  },
  tkAddComment: {
    tr: "Yorum ekle", en: "Add comment", de: "Kommentar hinzufügen", ru: "Добавить комментарий", ar: "إضافة تعليق", es: "Añadir comentario", fr: "Ajouter un commentaire", az: "Şərh əlavə et",
  },
  tkNoComments: {
    tr: "Bu dosyada yorum yok.", en: "No comments in this file.", de: "Keine Kommentare in dieser Datei.", ru: "В этом файле нет комментариев.", ar: "لا تعليقات في هذا الملف.", es: "No hay comentarios en este archivo.", fr: "Aucun commentaire dans ce fichier.", az: "Bu faylda şərh yoxdur.",
  },
  tkNoChats: {
    tr: "Şu an mesaj yok.", en: "No messages right now.", de: "Derzeit keine Nachrichten.", ru: "Сейчас нет сообщений.", ar: "لا رسائل حاليًا.", es: "Sin mensajes por ahora.", fr: "Aucun message pour le moment.", az: "Hazırda mesaj yoxdur.",
  },
  tkDelete: {
    tr: "Yorumumu sil", en: "Delete my comment", de: "Meinen Kommentar löschen", ru: "Удалить мой комментарий", ar: "حذف تعليقي", es: "Eliminar mi comentario", fr: "Supprimer mon commentaire", az: "Şərhimi sil",
  },
  tkLine: {
    tr: "Satır {n}", en: "Line {n}", de: "Zeile {n}", ru: "Строка {n}", ar: "السطر {n}", es: "Línea {n}", fr: "Ligne {n}", az: "Sətir {n}",
  },
  tkEphemeral: {
    tr: "Mesajlar ve yorumlar geçicidir: yalnız bu dosya odasındakiler görür, eşzamanlama sunucusunun belleğinde durur ve son katılımcı çıkınca silinir. Diske ya da günlüğe yazılmaz; kimse (yönetici dâhil) sonradan okuyamaz.", en: "Messages and comments are temporary: only people in this file room see them, they live in the sync server's memory and are deleted when the last participant leaves. Nothing is written to disk or logs; nobody (admins included) can read them later.", de: "Nachrichten und Kommentare sind flüchtig: Nur Personen in diesem Dateiraum sehen sie, sie liegen im Speicher des Sync-Servers und werden gelöscht, wenn der letzte Teilnehmer geht. Nichts wird auf Datenträger oder in Logs geschrieben; niemand (auch Admins) kann sie später lesen.", ru: "Сообщения и комментарии временные: их видят только участники этой комнаты файла, они хранятся в памяти сервера синхронизации и удаляются, когда уходит последний участник. На диск и в журналы ничего не пишется; позже их никто (включая администраторов) прочитать не может.", ar: "الرسائل والتعليقات مؤقتة: لا يراها إلا من في غرفة هذا الملف، وتبقى في ذاكرة خادم المزامنة وتُحذف عند مغادرة آخر مشارك. لا يُكتب شيء على القرص أو في السجلات؛ ولا يستطيع أحد (ولا المسؤولون) قراءتها لاحقًا.", es: "Los mensajes y comentarios son temporales: solo los ven quienes están en esta sala de archivo, viven en la memoria del servidor de sincronización y se borran cuando sale el último participante. No se escribe nada en disco ni en registros; nadie (ni los administradores) puede leerlos después.", fr: "Les messages et commentaires sont temporaires : seules les personnes de cette salle de fichier les voient, ils résident dans la mémoire du serveur de synchronisation et sont supprimés quand le dernier participant part. Rien n’est écrit sur disque ni dans les journaux ; personne (administrateurs compris) ne peut les lire ensuite.", az: "Mesajlar və şərhlər müvəqqətidir: yalnız bu fayl otağındakılar görür, sinxronizasiya serverinin yaddaşında qalır və son iştirakçı çıxanda silinir. Diskə və ya jurnala heç nə yazılmır; heç kim (inzibatçılar daxil) sonradan oxuya bilməz.",
  },
  tkNeedConsent: {
    tr: "Bu eşzamanlama sunucusu Türkiye dışında olabilir. Mesaj ve yorumların (metin, GitHub kullanıcı adın, satır konumu, zaman) sunucu üzerinden aynı dosya odasındaki katılımcılara iletilir; veriler yalnızca sunucu belleğinde tutulur ve son katılımcı çıkınca silinir. Yurt dışındaki sunucuya aktarım için 6698 sayılı KVKK m.9 uyarınca açık rızan gerekir. Rıza vermezsen bu özellik kapalı kalır; rızanı istediğin zaman geri alabilirsin.", en: "This sync server may be outside Türkiye. Your messages and comments (text, your GitHub username, line position, time) are relayed through the server to participants in the same file room; data is kept only in server memory and deleted when the last participant leaves. Transfer to a server abroad requires your explicit consent under Law No. 6698 (KVKK) Art. 9. Without consent this feature stays off; you can withdraw consent at any time.", de: "Dieser Sync-Server kann außerhalb der Türkei stehen. Deine Nachrichten und Kommentare (Text, GitHub-Benutzername, Zeilenposition, Zeit) werden über den Server an Teilnehmer im selben Dateiraum weitergeleitet; Daten liegen nur im Serverspeicher und werden gelöscht, wenn der letzte Teilnehmer geht. Für die Übermittlung an einen Server im Ausland brauchst du nach Art. 9 des türkischen Datenschutzgesetzes (KVKK, Nr. 6698) deine ausdrückliche Einwilligung. Ohne Einwilligung bleibt die Funktion aus; du kannst sie jederzeit widerrufen.", ru: "Этот сервер синхронизации может находиться за пределами Турции. Ваши сообщения и комментарии (текст, имя пользователя GitHub, позиция строки, время) передаются через сервер участникам той же комнаты файла; данные хранятся только в памяти сервера и удаляются, когда уходит последний участник. Для передачи на сервер за рубежом по ст. 9 закона № 6698 (KVKK) нужно ваше явное согласие. Без согласия функция остаётся выключенной; согласие можно отозвать в любой момент.", ar: "قد يكون خادم المزامنة هذا خارج تركيا. تُرسل رسائلك وتعليقاتك (النص، اسم مستخدم GitHub، موضع السطر، الوقت) عبر الخادم إلى المشاركين في غرفة الملف نفسها؛ وتُحفظ البيانات في ذاكرة الخادم فقط وتُحذف عند مغادرة آخر مشارك. يتطلب النقل إلى خادم خارج البلاد موافقتك الصريحة وفق المادة 9 من القانون رقم 6698 (KVKK). بدون موافقة تبقى الميزة معطّلة؛ ويمكنك سحب الموافقة في أي وقت.", es: "Este servidor de sincronización puede estar fuera de Turquía. Tus mensajes y comentarios (texto, tu usuario de GitHub, posición de línea, hora) se retransmiten por el servidor a los participantes de la misma sala de archivo; los datos solo se guardan en la memoria del servidor y se borran cuando sale el último participante. La transferencia a un servidor en el extranjero requiere tu consentimiento explícito según el art. 9 de la Ley n.º 6698 (KVKK). Sin consentimiento la función sigue desactivada; puedes retirarlo en cualquier momento.", fr: "Ce serveur de synchronisation peut se trouver hors de Turquie. Vos messages et commentaires (texte, nom d’utilisateur GitHub, position de ligne, heure) sont relayés par le serveur aux participants de la même salle de fichier ; les données ne restent qu’en mémoire du serveur et sont supprimées quand le dernier participant part. Le transfert vers un serveur à l’étranger exige votre consentement explicite (loi n° 6698 KVKK, art. 9). Sans consentement la fonction reste désactivée ; vous pouvez le retirer à tout moment.", az: "Bu sinxronizasiya serveri Türkiyədən kənarda ola bilər. Mesaj və şərhlərin (mətn, GitHub istifadəçi adın, sətir mövqeyi, vaxt) server vasitəsilə eyni fayl otağındakı iştirakçılara ötürülür; məlumat yalnız server yaddaşında saxlanır və son iştirakçı çıxanda silinir. Xaricdəki serverə ötürmə üçün 6698 saylı KVKK m.9 üzrə açıq razılığın lazımdır. Razılıq verməsən funksiya bağlı qalır; razılığı istənilən vaxt geri ala bilərsən.",
  },
  tkGrant: {
    tr: "Açık rızam var, etkinleştir", en: "I consent, enable", de: "Ich willige ein, aktivieren", ru: "Я согласен(на), включить", ar: "أوافق، تفعيل", es: "Doy mi consentimiento, activar", fr: "Je consens, activer", az: "Razıyam, aktiv et",
  },
  tkTurkey: {
    tr: "Bu sunucu Türkiye’de (kendi sunucum)", en: "This server is in Türkiye (my own server)", de: "Dieser Server steht in der Türkei (mein eigener Server)", ru: "Этот сервер находится в Турции (мой собственный)", ar: "هذا الخادم في تركيا (خادمي الخاص)", es: "Este servidor está en Turquía (mi propio servidor)", fr: "Ce serveur est en Turquie (mon propre serveur)", az: "Bu server Türkiyədədir (öz serverim)",
  },
  tkRevoke: {
    tr: "Rızamı geri al", en: "Withdraw my consent", de: "Einwilligung widerrufen", ru: "Отозвать согласие", ar: "سحب موافقتي", es: "Retirar mi consentimiento", fr: "Retirer mon consentement", az: "Razılığımı geri al",
  },
  tkFailed: {
    tr: "Eklenemedi (en çok 200 yorum; imleç gerekli).", en: "Could not add (max 200 comments; a cursor is required).", de: "Konnte nicht hinzugefügt werden (max. 200 Kommentare; Cursor erforderlich).", ru: "Не удалось добавить (максимум 200 комментариев; нужен курсор).", ar: "تعذّرت الإضافة (200 تعليق كحد أقصى؛ المؤشر مطلوب).", es: "No se pudo añadir (máx. 200 comentarios; se requiere cursor).", fr: "Ajout impossible (200 commentaires max. ; curseur requis).", az: "Əlavə olunmadı (ən çox 200 şərh; kursor lazımdır).",
  },
} satisfies Record<string, Dict>;

export type AipTextKey = keyof typeof AIP_TEXT;

registerTexts(AIP_TEXT);
