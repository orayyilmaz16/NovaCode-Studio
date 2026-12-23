// Yapay zekâ ve görünüm eklemeleri (8 dil): kayıtlı istem şablonları (ax*), Ayarlar "Değiştirilenler" görünümü ile Markdown önizleme
// içindekiler/eşzamanlı kaydırma (sx*). Kural: docs/brain/actions/ai-assistant.md, settings.md
// Modül yüklenince kendini t() kaydına ekler; kullanan bileşenler bu dosyayı içe aktarmalıdır.
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const AIT_TEXT = {
  sxModified: {
    tr: "Değiştirilenler", en: "Modified", de: "Geändert", ru: "Изменённые", ar: "المعدَّلة", es: "Modificados", fr: "Modifiés", az: "Dəyişdirilənlər",
  },
  sxModifiedTip: {
    tr: "Yalnız varsayılandan farklı ayarları göster", en: "Show only settings that differ from the default", de: "Nur Einstellungen anzeigen, die vom Standard abweichen", ru: "Показать только настройки, отличающиеся от значений по умолчанию", ar: "عرض الإعدادات المختلفة عن الافتراضي فقط", es: "Mostrar solo los ajustes distintos del valor predeterminado", fr: "Afficher uniquement les réglages différents de la valeur par défaut", az: "Yalnız defolt dəyərdən fərqli ayarları göstər",
  },
  sxNoneModified: {
    tr: "Varsayılandan farklı ayar yok", en: "No settings differ from the default", de: "Keine Einstellung weicht vom Standard ab", ru: "Нет настроек, отличающихся от значений по умолчанию", ar: "لا توجد إعدادات مختلفة عن الافتراضي", es: "Ningún ajuste difiere del valor predeterminado", fr: "Aucun réglage ne diffère de la valeur par défaut", az: "Defolt dəyərdən fərqli ayar yoxdur",
  },
  sxNoneModifiedHint: {
    tr: "Bir ayarı değiştirdiğinde burada görünür ve tek tıkla geri alabilirsin.", en: "When you change a setting it shows up here and you can undo it in one click.", de: "Wenn du eine Einstellung änderst, erscheint sie hier und lässt sich mit einem Klick zurücksetzen.", ru: "Изменённая настройка появится здесь, и её можно вернуть одним щелчком.", ar: "عند تغيير أي إعداد يظهر هنا ويمكنك التراجع عنه بنقرة واحدة.", es: "Cuando cambies un ajuste aparecerá aquí y podrás deshacerlo con un clic.", fr: "Quand tu modifies un réglage, il apparaît ici et tu peux l’annuler en un clic.", az: "Bir ayarı dəyişdikdə burada görünür və bir kliklə geri qaytara bilərsən.",
  },
  sxResetListed: {
    tr: "Listelenenleri varsayılana döndür ({n})", en: "Reset listed to default ({n})", de: "Aufgelistete auf Standard zurücksetzen ({n})", ru: "Вернуть перечисленные к значениям по умолчанию ({n})", ar: "إعادة المدرجة إلى الافتراضي ({n})", es: "Restablecer los listados ({n})", fr: "Réinitialiser ceux listés ({n})", az: "Siyahıdakıları defolta qaytar ({n})",
  },
  sxResetListedConfirm: {
    tr: "{n} ayar varsayılan değerine döndürülsün mü?", en: "Reset {n} settings to their default values?", de: "{n} Einstellungen auf die Standardwerte zurücksetzen?", ru: "Вернуть {n} настроек к значениям по умолчанию?", ar: "هل تريد إعادة {n} من الإعدادات إلى قيمها الافتراضية؟", es: "¿Restablecer {n} ajustes a sus valores predeterminados?", fr: "Réinitialiser {n} réglages à leurs valeurs par défaut ?", az: "{n} ayar defolt dəyərinə qaytarılsın?",
  },
  sxSyncScroll: {
    tr: "Editörle birlikte kaydır", en: "Scroll together with the editor", de: "Mit dem Editor mitscrollen", ru: "Прокручивать вместе с редактором", ar: "التمرير مع المحرر", es: "Desplazar junto con el editor", fr: "Défiler avec l’éditeur", az: "Redaktorla birlikdə sürüşdür",
  },
  sxToc: {
    tr: "İçindekiler", en: "Table of contents", de: "Inhaltsverzeichnis", ru: "Содержание", ar: "جدول المحتويات", es: "Tabla de contenido", fr: "Table des matières", az: "Mündəricat",
  },
  sxTocEmpty: {
    tr: "Bu belgede başlık yok", en: "This document has no headings", de: "Dieses Dokument hat keine Überschriften", ru: "В документе нет заголовков", ar: "لا توجد عناوين في هذا المستند", es: "Este documento no tiene encabezados", fr: "Ce document n’a pas de titres", az: "Bu sənəddə başlıq yoxdur",
  },
  axPrompts: {
    tr: "İstem şablonları", en: "Prompt templates", de: "Prompt-Vorlagen", ru: "Шаблоны запросов", ar: "قوالب الطلبات", es: "Plantillas de prompts", fr: "Modèles de prompts", az: "Sorğu şablonları",
  },
  axEmpty: {
    tr: "Henüz şablon yok. Sık kullandığın bir istemi kaydet, sohbet kutusunda /ad yazarak çağır. Şablonlar yalnız bu cihazda durur.", en: "No templates yet. Save a prompt you use often and call it by typing /name in the chat box. Templates stay on this device only.", de: "Noch keine Vorlagen. Speichere einen oft genutzten Prompt und rufe ihn im Chat mit /name auf. Vorlagen bleiben nur auf diesem Gerät.", ru: "Шаблонов пока нет. Сохрани частый запрос и вызывай его в чате командой /имя. Шаблоны хранятся только на этом устройстве.", ar: "لا توجد قوالب بعد. احفظ طلبًا تستخدمه كثيرًا واستدعِه في المحادثة بكتابة /الاسم. تبقى القوالب على هذا الجهاز فقط.", es: "Aún no hay plantillas. Guarda un prompt que uses a menudo y llámalo escribiendo /nombre en el chat. Las plantillas se quedan solo en este dispositivo.", fr: "Pas encore de modèles. Enregistre un prompt que tu utilises souvent et appelle-le en tapant /nom dans le chat. Les modèles restent uniquement sur cet appareil.", az: "Hələ şablon yoxdur. Tez-tez işlətdiyin sorğunu saxla və söhbət qutusuna /ad yazaraq çağır. Şablonlar yalnız bu cihazda qalır.",
  },
  axName: {
    tr: "Ad (örn. kod-incele)", en: "Name (e.g. review-code)", de: "Name (z. B. code-pruefen)", ru: "Имя (напр. review-code)", ar: "الاسم (مثل review-code)", es: "Nombre (p. ej. revisar-codigo)", fr: "Nom (p. ex. revoir-code)", az: "Ad (məs. kod-yoxla)",
  },
  axBody: {
    tr: "İstem metni", en: "Prompt text", de: "Prompt-Text", ru: "Текст запроса", ar: "نص الطلب", es: "Texto del prompt", fr: "Texte du prompt", az: "Sorğu mətni",
  },
  axVars: {
    tr: "Değişkenler: {{args}} komuttan sonra yazdığın metin, {{selection}} editördeki seçim, {{file}} açık dosyanın adı.", en: "Variables: {{args}} is the text you type after the command, {{selection}} the editor selection, {{file}} the open file name.", de: "Variablen: {{args}} ist der Text nach dem Befehl, {{selection}} die Auswahl im Editor, {{file}} der Name der offenen Datei.", ru: "Переменные: {{args}} — текст после команды, {{selection}} — выделение в редакторе, {{file}} — имя открытого файла.", ar: "المتغيرات: {{args}} النص بعد الأمر، {{selection}} التحديد في المحرر، {{file}} اسم الملف المفتوح.", es: "Variables: {{args}} es el texto tras el comando, {{selection}} la selección del editor, {{file}} el nombre del archivo abierto.", fr: "Variables : {{args}} est le texte après la commande, {{selection}} la sélection de l’éditeur, {{file}} le nom du fichier ouvert.", az: "Dəyişənlər: {{args}} əmrdən sonra yazdığın mətn, {{selection}} redaktordakı seçim, {{file}} açıq faylın adı.",
  },
  axSave: {
    tr: "Şablonu kaydet", en: "Save template", de: "Vorlage speichern", ru: "Сохранить шаблон", ar: "حفظ القالب", es: "Guardar plantilla", fr: "Enregistrer le modèle", az: "Şablonu saxla",
  },
  axUpdate: {
    tr: "Güncelle", en: "Update", de: "Aktualisieren", ru: "Обновить", ar: "تحديث", es: "Actualizar", fr: "Mettre à jour", az: "Yenilə",
  },
  axFromInput: {
    tr: "Giriş kutusundan al", en: "Use chat input", de: "Aus Eingabefeld übernehmen", ru: "Взять из поля ввода", ar: "أخذ من مربع الإدخال", es: "Tomar del cuadro de entrada", fr: "Reprendre la saisie", az: "Giriş qutusundan götür",
  },
  axCancel: {
    tr: "Vazgeç", en: "Cancel", de: "Abbrechen", ru: "Отмена", ar: "إلغاء", es: "Cancelar", fr: "Annuler", az: "Ləğv et",
  },
  axEdit: {
    tr: "Düzenle", en: "Edit", de: "Bearbeiten", ru: "Изменить", ar: "تعديل", es: "Editar", fr: "Modifier", az: "Redaktə et",
  },
  axDelete: {
    tr: "Sil", en: "Delete", de: "Löschen", ru: "Удалить", ar: "حذف", es: "Eliminar", fr: "Supprimer", az: "Sil",
  },
  axDeleteConfirm: {
    tr: "/{name} şablonu silinsin mi?", en: "Delete the /{name} template?", de: "Vorlage /{name} löschen?", ru: "Удалить шаблон /{name}?", ar: "هل تريد حذف القالب /{name}؟", es: "¿Eliminar la plantilla /{name}?", fr: "Supprimer le modèle /{name} ?", az: "/{name} şablonu silinsin?",
  },
  axExport: {
    tr: "Şablonları dosyaya aktar", en: "Export templates to a file", de: "Vorlagen in Datei exportieren", ru: "Экспортировать шаблоны в файл", ar: "تصدير القوالب إلى ملف", es: "Exportar plantillas a un archivo", fr: "Exporter les modèles dans un fichier", az: "Şablonları fayla ixrac et",
  },
  axImport: {
    tr: "Şablonları dosyadan al", en: "Import templates from a file", de: "Vorlagen aus Datei importieren", ru: "Импортировать шаблоны из файла", ar: "استيراد القوالب من ملف", es: "Importar plantillas desde un archivo", fr: "Importer des modèles depuis un fichier", az: "Şablonları fayldan idxal et",
  },
  axImported: {
    tr: "{n} şablon eklendi, {s} atlandı (aynı ad ya da geçersiz).", en: "{n} templates added, {s} skipped (same name or invalid).", de: "{n} Vorlagen hinzugefügt, {s} übersprungen (gleicher Name oder ungültig).", ru: "Добавлено шаблонов: {n}, пропущено: {s} (то же имя или недопустимо).", ar: "أُضيف {n} قالب وتُخطّي {s} (اسم مكرر أو غير صالح).", es: "{n} plantillas añadidas, {s} omitidas (mismo nombre o no válidas).", fr: "{n} modèles ajoutés, {s} ignorés (même nom ou invalide).", az: "{n} şablon əlavə edildi, {s} ötürüldü (eyni ad və ya yararsız).",
  },
  axImportBad: {
    tr: "Bu dosya geçerli bir şablon dosyası değil.", en: "This is not a valid template file.", de: "Das ist keine gültige Vorlagendatei.", ru: "Это не файл шаблонов.", ar: "هذا ليس ملف قوالب صالحًا.", es: "Este no es un archivo de plantillas válido.", fr: "Ce n’est pas un fichier de modèles valide.", az: "Bu, etibarlı şablon faylı deyil.",
  },
  axErrName: {
    tr: "Bir ad yaz (harf, rakam, tire).", en: "Enter a name (letters, digits, hyphen).", de: "Gib einen Namen ein (Buchstaben, Ziffern, Bindestrich).", ru: "Введи имя (буквы, цифры, дефис).", ar: "اكتب اسمًا (حروف وأرقام وشرطة).", es: "Escribe un nombre (letras, dígitos, guion).", fr: "Saisis un nom (lettres, chiffres, tiret).", az: "Ad yaz (hərf, rəqəm, tire).",
  },
  axErrReserved: {
    tr: "Bu ad yerleşik bir komuta ait (new, ask, agent, test).", en: "This name belongs to a built-in command (new, ask, agent, test).", de: "Dieser Name gehört zu einem eingebauten Befehl (new, ask, agent, test).", ru: "Это имя занято встроенной командой (new, ask, agent, test).", ar: "هذا الاسم لأمر مدمج (new وask وagent وtest).", es: "Este nombre pertenece a un comando integrado (new, ask, agent, test).", fr: "Ce nom appartient à une commande intégrée (new, ask, agent, test).", az: "Bu ad daxili əmrə aiddir (new, ask, agent, test).",
  },
  axErrText: {
    tr: "İstem metni boş olamaz.", en: "The prompt text cannot be empty.", de: "Der Prompt-Text darf nicht leer sein.", ru: "Текст запроса не может быть пустым.", ar: "لا يمكن أن يكون نص الطلب فارغًا.", es: "El texto del prompt no puede estar vacío.", fr: "Le texte du prompt ne peut pas être vide.", az: "Sorğu mətni boş ola bilməz.",
  },
  axErrDup: {
    tr: "Bu adda bir şablon zaten var.", en: "A template with this name already exists.", de: "Eine Vorlage mit diesem Namen gibt es schon.", ru: "Шаблон с таким именем уже есть.", ar: "يوجد قالب بهذا الاسم بالفعل.", es: "Ya existe una plantilla con este nombre.", fr: "Un modèle portant ce nom existe déjà.", az: "Bu adda şablon artıq var.",
  },
  axErrLimit: {
    tr: "En çok 50 şablon saklanır; birini silip yeniden dene.", en: "At most 50 templates are kept; delete one and try again.", de: "Es werden höchstens 50 Vorlagen gespeichert; lösche eine und versuche es erneut.", ru: "Хранится не более 50 шаблонов; удали один и повтори.", ar: "يُحفظ 50 قالبًا كحد أقصى؛ احذف واحدًا وحاول مجددًا.", es: "Se guardan como máximo 50 plantillas; elimina una e inténtalo de nuevo.", fr: "50 modèles au maximum sont conservés ; supprime-en un et réessaie.", az: "Ən çox 50 şablon saxlanır; birini silib yenidən cəhd et.",
  },
  axSavedHint: {
    tr: "Kayıtlı şablon", en: "Saved template", de: "Gespeicherte Vorlage", ru: "Сохранённый шаблон", ar: "قالب محفوظ", es: "Plantilla guardada", fr: "Modèle enregistré", az: "Saxlanmış şablon",
  },
} satisfies Record<string, Dict>;

export type AiToolsTextKey = keyof typeof AIT_TEXT;

registerTexts(AIT_TEXT);
