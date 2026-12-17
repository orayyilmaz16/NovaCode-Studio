// Notebook (.ipynb) görünümü metinleri (8 dil).
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const NOTEBOOK_TEXT = {
  'nbRun': {
    tr: "Hücreyi çalıştır", en: "Run cell", de: "Zelle ausführen", ru: "Выполнить ячейку", ar: "تشغيل الخلية", es: "Ejecutar celda", fr: "Exécuter la cellule", az: "Xananı işə sal",
  },
  'nbRunAll': {
    tr: "Tümünü çalıştır", en: "Run all", de: "Alle ausführen", ru: "Выполнить все", ar: "تشغيل الكل", es: "Ejecutar todo", fr: "Tout exécuter", az: "Hamısını işə sal",
  },
  'nbRestart': {
    tr: "Çekirdeği yeniden başlat", en: "Restart kernel", de: "Kernel neu starten", ru: "Перезапустить ядро", ar: "إعادة تشغيل النواة", es: "Reiniciar kernel", fr: "Redémarrer le noyau", az: "Nüvəni yenidən başlat",
  },
  'nbStopKernel': {
    tr: "Durdur", en: "Stop", de: "Stoppen", ru: "Остановить", ar: "إيقاف", es: "Detener", fr: "Arrêter", az: "Dayandır",
  },
  'nbAddCode': {
    tr: "+ Kod", en: "+ Code", de: "+ Code", ru: "+ Код", ar: "+ كود", es: "+ Código", fr: "+ Code", az: "+ Kod",
  },
  'nbAddText': {
    tr: "+ Metin", en: "+ Text", de: "+ Text", ru: "+ Текст", ar: "+ نص", es: "+ Texto", fr: "+ Texte", az: "+ Mətn",
  },
  'nbClearOutputs': {
    tr: "Çıktıları temizle", en: "Clear outputs", de: "Ausgaben löschen", ru: "Очистить вывод", ar: "مسح المخرجات", es: "Borrar salidas", fr: "Effacer les sorties", az: "Çıxışları təmizlə",
  },
  'nbMoveUp': {
    tr: "Yukarı taşı", en: "Move up", de: "Nach oben", ru: "Выше", ar: "نقل لأعلى", es: "Subir", fr: "Monter", az: "Yuxarı",
  },
  'nbMoveDown': {
    tr: "Aşağı taşı", en: "Move down", de: "Nach unten", ru: "Ниже", ar: "نقل لأسفل", es: "Bajar", fr: "Descendre", az: "Aşağı",
  },
  'nbDelete': {
    tr: "Hücreyi sil", en: "Delete cell", de: "Zelle löschen", ru: "Удалить ячейку", ar: "حذف الخلية", es: "Eliminar celda", fr: "Supprimer la cellule", az: "Xananı sil",
  },
  'nbToText': {
    tr: "Metne çevir", en: "Convert to text", de: "In Text umwandeln", ru: "Преобразовать в текст", ar: "تحويل إلى نص", es: "Convertir a texto", fr: "Convertir en texte", az: "Mətnə çevir",
  },
  'nbToCode': {
    tr: "Koda çevir", en: "Convert to code", de: "In Code umwandeln", ru: "Преобразовать в код", ar: "تحويل إلى كود", es: "Convertir a código", fr: "Convertir en code", az: "Koda çevir",
  },
  'nbEditHint': {
    tr: "Düzenlemek için çift tıkla", en: "Double-click to edit", de: "Zum Bearbeiten doppelklicken", ru: "Дважды щёлкните для правки", ar: "انقر مرتين للتحرير", es: "Doble clic para editar", fr: "Double-clique pour modifier", az: "Redaktə üçün iki dəfə klik et",
  },
  'nbInvalid': {
    tr: "Bu dosya geçerli bir Jupyter defteri değil.", en: "This file is not a valid Jupyter notebook.", de: "Diese Datei ist kein gültiges Jupyter-Notebook.", ru: "Файл не является корректным блокнотом Jupyter.", ar: "هذا الملف ليس دفتر Jupyter صالحًا.", es: "Este archivo no es un cuaderno de Jupyter válido.", fr: "Ce fichier n’est pas un notebook Jupyter valide.", az: "Bu fayl etibarlı Jupyter dəftəri deyil.",
  },
  'nbTooLarge': {
    tr: "Defter 8 MB sınırını aşıyor; burada açılmıyor.", en: "The notebook exceeds the 8 MB limit and is not opened here.", de: "Das Notebook überschreitet das 8-MB-Limit und wird hier nicht geöffnet.", ru: "Блокнот больше 8 МБ и здесь не открывается.", ar: "الدفتر يتجاوز حد 8 ميغابايت ولا يُفتح هنا.", es: "El cuaderno supera el límite de 8 MB y no se abre aquí.", fr: "Le notebook dépasse la limite de 8 Mo et n’est pas ouvert ici.", az: "Dəftər 8 MB həddini aşır, burada açılmır.",
  },
  'nbOldVersion': {
    tr: "Yalnız nbformat 4 desteklenir.", en: "Only nbformat 4 is supported.", de: "Nur nbformat 4 wird unterstützt.", ru: "Поддерживается только nbformat 4.", ar: "يُدعم nbformat 4 فقط.", es: "Solo se admite nbformat 4.", fr: "Seul nbformat 4 est pris en charge.", az: "Yalnız nbformat 4 dəstəklənir.",
  },
  'nbErr_no-python': {
    tr: "Python bulunamadı. Python kur ya da klasörde .venv oluştur.", en: "Python was not found. Install Python or create a .venv in the folder.", de: "Python wurde nicht gefunden. Installiere Python oder erstelle eine .venv im Ordner.", ru: "Python не найден. Установите Python или создайте .venv в папке.", ar: "لم يتم العثور على Python. ثبّته أو أنشئ .venv في المجلد.", es: "No se encontró Python. Instálalo o crea un .venv en la carpeta.", fr: "Python introuvable. Installe Python ou crée un .venv dans le dossier.", az: "Python tapılmadı. Python quraşdır və ya qovluqda .venv yarat.",
  },
  'nbErr_untrusted': {
    tr: "Bu klasöre güvenmediğin için kod çalıştırılmaz. Önce klasöre güven.", en: "Code does not run because you have not trusted this folder. Trust it first.", de: "Code wird nicht ausgeführt, weil du diesem Ordner nicht vertraust. Vertraue ihm zuerst.", ru: "Код не выполняется, так как вы не доверяете этой папке. Сначала доверьтесь ей.", ar: "لا يُشغَّل الكود لأنك لا تثق بهذا المجلد. ثق به أولًا.", es: "No se ejecuta código porque no confías en esta carpeta. Confía primero.", fr: "Le code ne s’exécute pas car tu ne fais pas confiance à ce dossier. Fais-lui confiance d’abord.", az: "Bu qovluğa etibar etmədiyin üçün kod işləmir. Əvvəl etibar et.",
  },
  'nbErr_no-folder': {
    tr: "Kod çalıştırmak için önce bir klasör aç.", en: "Open a folder first to run code.", de: "Öffne zuerst einen Ordner, um Code auszuführen.", ru: "Сначала откройте папку, чтобы выполнять код.", ar: "افتح مجلدًا أولًا لتشغيل الكود.", es: "Abre primero una carpeta para ejecutar código.", fr: "Ouvre d’abord un dossier pour exécuter du code.", az: "Kod işlətmək üçün əvvəl qovluq aç.",
  },
  'nbErr_exited': {
    tr: "Çekirdek beklenmedik şekilde kapandı. Yeniden başlat.", en: "The kernel exited unexpectedly. Restart it.", de: "Der Kernel wurde unerwartet beendet. Starte ihn neu.", ru: "Ядро неожиданно завершилось. Перезапустите его.", ar: "أُغلقت النواة بشكل غير متوقع. أعد تشغيلها.", es: "El kernel se cerró de forma inesperada. Reinícialo.", fr: "Le noyau s’est arrêté de façon inattendue. Redémarre-le.", az: "Nüvə gözlənilmədən bağlandı. Yenidən başlat.",
  },
  'nbErr_stopped': {
    tr: "Çalışma durduruldu.", en: "The run was stopped.", de: "Die Ausführung wurde gestoppt.", ru: "Выполнение остановлено.", ar: "تم إيقاف التشغيل.", es: "La ejecución se detuvo.", fr: "L’exécution a été arrêtée.", az: "İcra dayandırıldı.",
  },
  'nbErr_bad-code': {
    tr: "Hücre çok büyük.", en: "The cell is too large.", de: "Die Zelle ist zu groß.", ru: "Ячейка слишком большая.", ar: "الخلية كبيرة جدًا.", es: "La celda es demasiado grande.", fr: "La cellule est trop grande.", az: "Xana çox böyükdür.",
  },
  'nbRunning': {
    tr: "Çalışıyor…", en: "Running…", de: "Läuft…", ru: "Выполняется…", ar: "قيد التشغيل…", es: "Ejecutando…", fr: "En cours…", az: "İşləyir…",
  },
  'nbOnlyPython': {
    tr: "Yalnız Python hücreleri çalışır. Kod bu bilgisayarda, çalışma klasöründe çalışır; hiçbir yere gönderilmez.", en: "Only Python cells run. Code runs on this computer in the workspace folder and is not sent anywhere.", de: "Nur Python-Zellen laufen. Der Code läuft auf diesem Computer im Arbeitsordner und wird nirgendwohin gesendet.", ru: "Выполняются только ячейки Python. Код работает на этом компьютере в рабочей папке и никуда не отправляется.", ar: "تعمل خلايا Python فقط. يعمل الكود على هذا الجهاز في مجلد العمل ولا يُرسل إلى أي مكان.", es: "Solo se ejecutan celdas de Python. El código corre en este equipo, en la carpeta de trabajo, y no se envía a ningún sitio.", fr: "Seules les cellules Python s’exécutent. Le code tourne sur cet ordinateur, dans le dossier de travail, et n’est envoyé nulle part.", az: "Yalnız Python xanaları işləyir. Kod bu kompüterdə, iş qovluğunda işləyir və heç yerə göndərilmir.",
  },
  'nbCellCode': {
    tr: "Kod hücresi", en: "Code cell", de: "Codezelle", ru: "Ячейка кода", ar: "خلية كود", es: "Celda de código", fr: "Cellule de code", az: "Kod xanası",
  },
  'nbCellText': {
    tr: "Metin hücresi", en: "Text cell", de: "Textzelle", ru: "Текстовая ячейка", ar: "خلية نص", es: "Celda de texto", fr: "Cellule de texte", az: "Mətn xanası",
  },
  'nbOutputImage': {
    tr: "Hücre çıktısı: görsel", en: "Cell output: image", de: "Zellenausgabe: Bild", ru: "Вывод ячейки: изображение", ar: "مخرجات الخلية: صورة", es: "Salida de la celda: imagen", fr: "Sortie de la cellule : image", az: "Xana çıxışı: şəkil",
  },
} satisfies Record<string, Dict>;

export type NotebookTextKey = keyof typeof NOTEBOOK_TEXT;

registerTexts(NOTEBOOK_TEXT);
