// Editör + gezgin dördüncü tur metinleri (8 dil): sekme grubu klasör kapsamı ve "mevcut sekmeleri kapat", gezgin süzgeç ipucu (-ext:, is:folder),
// arama önayarı "son N dakikada değişenler", snippet gizli değer uyarısı, büyük dosya salt okunur parça parça görünümü.
// Modül yüklenince kendini t() kaydına ekler; kullanan bileşenler bu dosyayı içe aktarmalıdır.
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const EDN_TEXT = {
  ednTsFolderOnly: {
    tr: "Yeni grup yalnız bu klasörde görünsün", en: "Show the new group only in this folder", de: "Neue Gruppe nur in diesem Ordner anzeigen", ru: "Показывать новую группу только в этой папке", ar: "إظهار المجموعة الجديدة في هذا المجلد فقط", es: "Mostrar el grupo nuevo solo en esta carpeta", fr: "Afficher le nouveau groupe uniquement dans ce dossier", az: "Yeni qrup yalnız bu qovluqda görünsün",
  },
  ednTsThisFolder: {
    tr: "bu klasör", en: "this folder", de: "dieser Ordner", ru: "эта папка", ar: "هذا المجلد", es: "esta carpeta", fr: "ce dossier", az: "bu qovluq",
  },
  ednTsHidden: {
    tr: "Başka klasörlere bağlı {c} grup gizli.", en: "{c} groups tied to other folders are hidden.", de: "{c} Gruppen anderer Ordner sind ausgeblendet.", ru: "Скрыто групп, привязанных к другим папкам: {c}.", ar: "{c} مجموعات مرتبطة بمجلدات أخرى مخفية.", es: "{c} grupos de otras carpetas están ocultos.", fr: "{c} groupes liés à d'autres dossiers sont masqués.", az: "Digər qovluqlara bağlı {c} qrup gizlidir.",
  },
  ednTsCloseOld: {
    tr: "Geri yüklerken gruptaki dışındaki sekmeleri kapat", en: "Close tabs outside the group when restoring", de: "Beim Wiederherstellen Tabs außerhalb der Gruppe schließen", ru: "При восстановлении закрыть вкладки вне группы", ar: "إغلاق علامات التبويب خارج المجموعة عند الاستعادة", es: "Cerrar las pestañas ajenas al grupo al restaurar", fr: "Fermer les onglets hors du groupe lors de la restauration", az: "Bərpa edərkən qrupdan kənar sekmələri bağla",
  },
  ednTsCancelled: {
    tr: "Vazgeçildi: sekmelere dokunulmadı.", en: "Cancelled: no tabs were changed.", de: "Abgebrochen: Tabs wurden nicht verändert.", ru: "Отменено: вкладки не изменены.", ar: "تم الإلغاء: لم تتغير علامات التبويب.", es: "Cancelado: no se tocó ninguna pestaña.", fr: "Annulé : aucun onglet n'a été modifié.", az: "Ləğv edildi: sekmələrə toxunulmadı.",
  },
  ednFilterHelp: {
    tr: "Ad parçası yaz. Dosya türü: ext:ts,tsx ya da .md. Hariç tut: -ext:map. Yalnız klasörler: is:folder. Hepsini birleştirebilirsin (ör. ext:ts -ext:map auth).",
    en: "Type part of a name. File type: ext:ts,tsx or .md. Exclude: -ext:map. Folders only: is:folder. You can combine them (e.g. ext:ts -ext:map auth).",
    de: "Namensteil eingeben. Dateityp: ext:ts,tsx oder .md. Ausschließen: -ext:map. Nur Ordner: is:folder. Alles lässt sich kombinieren (z. B. ext:ts -ext:map auth).",
    ru: "Введи часть имени. Тип файла: ext:ts,tsx или .md. Исключить: -ext:map. Только папки: is:folder. Всё можно сочетать (напр. ext:ts -ext:map auth).",
    ar: "اكتب جزءًا من الاسم. نوع الملف: ext:ts,tsx أو .md. للاستبعاد: -ext:map. المجلدات فقط: is:folder. يمكن الجمع بينها (مثل ext:ts -ext:map auth).",
    es: "Escribe parte del nombre. Tipo de archivo: ext:ts,tsx o .md. Excluir: -ext:map. Solo carpetas: is:folder. Puedes combinarlo todo (p. ej. ext:ts -ext:map auth).",
    fr: "Saisis une partie du nom. Type de fichier : ext:ts,tsx ou .md. Exclure : -ext:map. Dossiers uniquement : is:folder. Tout est combinable (p. ex. ext:ts -ext:map auth).",
    az: "Adın bir hissəsini yaz. Fayl növü: ext:ts,tsx və ya .md. İstisna: -ext:map. Yalnız qovluqlar: is:folder. Hamısını birləşdirə bilərsən (məs. ext:ts -ext:map auth).",
  },
  ednSrRecent: {
    tr: "Son değişenler", en: "Recently modified", de: "Zuletzt geändert", ru: "Недавно изменённые", ar: "المعدّلة مؤخرًا", es: "Modificados recientemente", fr: "Modifiés récemment", az: "Son dəyişənlər",
  },
  ednSrRecentMin: {
    tr: "Son {m} dk", en: "Last {m} min", de: "Letzte {m} Min.", ru: "Последние {m} мин", ar: "آخر {m} د", es: "Últimos {m} min", fr: "{m} dernières min", az: "Son {m} dəq",
  },
  ednSrRecentLabel: {
    tr: "Son değişenler için süre", en: "Time window for recently modified", de: "Zeitfenster für zuletzt geänderte Dateien", ru: "Период для недавно изменённых", ar: "المدة للملفات المعدّلة مؤخرًا", es: "Intervalo para modificados recientemente", fr: "Période pour les fichiers modifiés récemment", az: "Son dəyişənlər üçün müddət",
  },
  ednSrRecentBusy: {
    tr: "Değişiklik zamanları okunuyor…", en: "Reading modification times…", de: "Änderungszeiten werden gelesen…", ru: "Чтение времени изменения…", ar: "جارٍ قراءة أوقات التعديل…", es: "Leyendo las fechas de modificación…", fr: "Lecture des dates de modification…", az: "Dəyişiklik vaxtları oxunur…",
  },
  ednSrRecentNone: {
    tr: "Bu sürede değişen dosya yok.", en: "No files changed in this time window.", de: "In diesem Zeitfenster wurde keine Datei geändert.", ru: "За этот период файлы не менялись.", ar: "لا توجد ملفات معدّلة في هذه المدة.", es: "Ningún archivo cambió en este intervalo.", fr: "Aucun fichier modifié sur cette période.", az: "Bu müddətdə dəyişən fayl yoxdur.",
  },
  ednSrRecentCapped: {
    tr: "Büyük klasör: yalnız ilk {c} dosya tarandı.", en: "Large folder: only the first {c} files were scanned.", de: "Großer Ordner: nur die ersten {c} Dateien wurden geprüft.", ru: "Большая папка: проверены только первые {c} файлов.", ar: "مجلد كبير: تم فحص أول {c} ملف فقط.", es: "Carpeta grande: solo se analizaron los primeros {c} archivos.", fr: "Dossier volumineux : seuls les {c} premiers fichiers ont été analysés.", az: "Böyük qovluq: yalnız ilk {c} fayl yoxlandı.",
  },
  ednSrRecentFail: {
    tr: "Dosya zamanları okunamadı.", en: "Could not read file times.", de: "Dateizeiten konnten nicht gelesen werden.", ru: "Не удалось прочитать время файлов.", ar: "تعذّرت قراءة أوقات الملفات.", es: "No se pudieron leer las fechas de los archivos.", fr: "Impossible de lire les dates des fichiers.", az: "Fayl vaxtları oxunmadı.",
  },
  ednSnSecret: {
    tr: "Uyarı: Metinde gizli değer (anahtar, parola, jeton) olabilir. Paylaşmadan önce kontrol et.", en: "Warning: the text may contain a secret (key, password, token). Check it before sharing.", de: "Warnung: Der Text kann ein Geheimnis (Schlüssel, Passwort, Token) enthalten. Vor dem Teilen prüfen.", ru: "Внимание: в тексте может быть секрет (ключ, пароль, токен). Проверь перед отправкой.", ar: "تحذير: قد يحتوي النص على سر (مفتاح أو كلمة مرور أو رمز). تحقق منه قبل المشاركة.", es: "Aviso: el texto puede contener un secreto (clave, contraseña, token). Revísalo antes de compartir.", fr: "Attention : le texte peut contenir un secret (clé, mot de passe, jeton). Vérifie-le avant de partager.", az: "Xəbərdarlıq: mətndə gizli dəyər (açar, parol, token) ola bilər. Paylaşmazdan əvvəl yoxla.",
  },
  ednLfTitle: {
    tr: "Büyük dosya: salt okunur görünüm", en: "Large file: read-only view", de: "Große Datei: schreibgeschützte Ansicht", ru: "Большой файл: просмотр только для чтения", ar: "ملف كبير: عرض للقراءة فقط", es: "Archivo grande: vista de solo lectura", fr: "Fichier volumineux : vue en lecture seule", az: "Böyük fayl: yalnız oxunan görünüş",
  },
  ednLfInfo: {
    tr: "Bu dosya {s}. Editör donmasın diye parça parça gösteriliyor; düzenleme ve kaydetme kapalı.", en: "This file is {s}. It is shown piece by piece so the editor does not freeze; editing and saving are turned off.", de: "Diese Datei ist {s} groß. Sie wird stückweise angezeigt, damit der Editor nicht einfriert; Bearbeiten und Speichern sind deaktiviert.", ru: "Размер файла: {s}. Он показывается по частям, чтобы редактор не зависал; правка и сохранение отключены.", ar: "حجم هذا الملف {s}. يُعرض على أجزاء حتى لا يتجمد المحرر؛ التعديل والحفظ معطّلان.", es: "Este archivo pesa {s}. Se muestra por partes para que el editor no se congele; editar y guardar están desactivados.", fr: "Ce fichier fait {s}. Il s'affiche par morceaux pour que l'éditeur ne se fige pas ; la modification et l'enregistrement sont désactivés.", az: "Bu faylın ölçüsü {s}. Redaktor donmasın deyə hissə-hissə göstərilir; redaktə və yadda saxlama bağlıdır.",
  },
  ednLfRange: {
    tr: "{a} – {b} / {c} (%{p})", en: "{a} – {b} of {c} ({p}%)", de: "{a} – {b} von {c} ({p} %)", ru: "{a} – {b} из {c} ({p}%)", ar: "{a} – {b} من {c} ({p}%)", es: "{a} – {b} de {c} ({p} %)", fr: "{a} – {b} sur {c} ({p} %)", az: "{a} – {b} / {c} (%{p})",
  },
  ednLfStart: {
    tr: "Başa git", en: "Go to start", de: "Zum Anfang", ru: "В начало", ar: "إلى البداية", es: "Ir al inicio", fr: "Aller au début", az: "Əvvələ get",
  },
  ednLfPrev: {
    tr: "Önceki parça", en: "Previous part", de: "Vorheriger Teil", ru: "Предыдущая часть", ar: "الجزء السابق", es: "Parte anterior", fr: "Partie précédente", az: "Əvvəlki hissə",
  },
  ednLfNext: {
    tr: "Sonraki parça", en: "Next part", de: "Nächster Teil", ru: "Следующая часть", ar: "الجزء التالي", es: "Parte siguiente", fr: "Partie suivante", az: "Növbəti hissə",
  },
  ednLfEnd: {
    tr: "Sona git", en: "Go to end", de: "Zum Ende", ru: "В конец", ar: "إلى النهاية", es: "Ir al final", fr: "Aller à la fin", az: "Sona get",
  },
  ednLfPercent: {
    tr: "Konuma git (%)", en: "Jump to position (%)", de: "Zu Position springen (%)", ru: "Перейти к позиции (%)", ar: "الانتقال إلى الموضع (%)", es: "Ir a la posición (%)", fr: "Aller à la position (%)", az: "Mövqeyə get (%)",
  },
  ednLfGo: {
    tr: "Git", en: "Go", de: "Los", ru: "Перейти", ar: "انتقال", es: "Ir", fr: "Aller", az: "Get",
  },
  ednLfBody: {
    tr: "Dosya içeriği (salt okunur)", en: "File content (read-only)", de: "Dateiinhalt (schreibgeschützt)", ru: "Содержимое файла (только чтение)", ar: "محتوى الملف (للقراءة فقط)", es: "Contenido del archivo (solo lectura)", fr: "Contenu du fichier (lecture seule)", az: "Fayl məzmunu (yalnız oxunur)",
  },
  ednLfLoading: {
    tr: "Okunuyor…", en: "Reading…", de: "Wird gelesen…", ru: "Чтение…", ar: "جارٍ القراءة…", es: "Leyendo…", fr: "Lecture…", az: "Oxunur…",
  },
  ednLfFail: {
    tr: "Dosya okunamadı.", en: "The file could not be read.", de: "Die Datei konnte nicht gelesen werden.", ru: "Не удалось прочитать файл.", ar: "تعذّرت قراءة الملف.", es: "No se pudo leer el archivo.", fr: "Impossible de lire le fichier.", az: "Fayl oxunmadı.",
  },
  ednLfBinary: {
    tr: "Bu dosya metin değil (ikili); gösterilemiyor.", en: "This file is not text (binary); it cannot be shown.", de: "Diese Datei ist kein Text (binär) und kann nicht angezeigt werden.", ru: "Файл не текстовый (двоичный); показать нельзя.", ar: "هذا الملف ليس نصًا (ثنائي) ولا يمكن عرضه.", es: "Este archivo no es texto (binario); no se puede mostrar.", fr: "Ce fichier n'est pas du texte (binaire) ; il ne peut pas être affiché.", az: "Bu fayl mətn deyil (ikili); göstərilə bilmir.",
  },
  ednLfRemote: {
    tr: "Uzak (SSH) büyük dosyalar bu görünümde açılamaz.", en: "Large remote (SSH) files cannot be opened in this view.", de: "Große Remote-Dateien (SSH) lassen sich in dieser Ansicht nicht öffnen.", ru: "Большие удалённые файлы (SSH) в этом режиме не открываются.", ar: "لا يمكن فتح الملفات الكبيرة عن بُعد (SSH) في هذا العرض.", es: "Los archivos grandes remotos (SSH) no se pueden abrir en esta vista.", fr: "Les gros fichiers distants (SSH) ne peuvent pas s'ouvrir dans cette vue.", az: "Böyük uzaq (SSH) fayllar bu görünüşdə açıla bilmir.",
  },
} satisfies Record<string, Dict>;

export type EdnTextKey = keyof typeof EDN_TEXT;

registerTexts(EDN_TEXT);
