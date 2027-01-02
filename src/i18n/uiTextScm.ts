// Kaynak denetimi (Git) genişletmeleri, Sorunlar paneli ve dal seçici metinleri (8 dil). Ana pakette değil, bu bölümlerle birlikte gecikmeli yüklenir.
// Modül yüklenince kendini t() kaydına ekler; kullanan bileşenler bu dosyayı içe aktarmalıdır.
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const SCM_TEXT = {
  scmDiffSide: {
    tr: "Yan yana göster", en: "Show side by side", de: "Nebeneinander anzeigen", ru: "Показать рядом", ar: "عرض جنباً إلى جنب", es: "Ver en paralelo", fr: "Afficher côte à côte", az: "Yan-yana göstər",
  },
  scmDiffInline: {
    tr: "Satır içi göster", en: "Show inline", de: "Inline anzeigen", ru: "Показать в одной колонке", ar: "عرض ضمن السطر", es: "Ver en línea", fr: "Afficher en ligne", az: "Sətir daxilində göstər",
  },
  scmOpenFile: {
    tr: "Dosyayı aç", en: "Open file", de: "Datei öffnen", ru: "Открыть файл", ar: "فتح الملف", es: "Abrir archivo", fr: "Ouvrir le fichier", az: "Faylı aç",
  },
  scmDiffBinary: {
    tr: "İkili dosya: fark gösterilemez", en: "Binary file: no diff to show", de: "Binärdatei: kein Vergleich möglich", ru: "Двоичный файл: различия недоступны", ar: "ملف ثنائي: لا يمكن عرض الفروق", es: "Archivo binario: no se puede mostrar la diferencia", fr: "Fichier binaire : aucune différence à afficher", az: "İkili fayl: fərq göstərilə bilməz",
  },
  scmDiffTooLarge: {
    tr: "Dosya çok büyük: fark gösterilemiyor", en: "File too large to show a diff", de: "Datei zu groß für einen Vergleich", ru: "Файл слишком большой для сравнения", ar: "الملف كبير جداً لعرض الفروق", es: "Archivo demasiado grande para mostrar la diferencia", fr: "Fichier trop volumineux pour afficher la différence", az: "Fayl çox böyükdür: fərq göstərilə bilmir",
  },
  scmDiffWorking: {
    tr: "{n} (Çalışma ağacı)", en: "{n} (Working tree)", de: "{n} (Arbeitsverzeichnis)", ru: "{n} (Рабочее дерево)", ar: "{n} (شجرة العمل)", es: "{n} (Árbol de trabajo)", fr: "{n} (Arbre de travail)", az: "{n} (İş ağacı)",
  },
  scmDiffStaged: {
    tr: "{n} (Sahnede)", en: "{n} (Staged)", de: "{n} (Gestaged)", ru: "{n} (В индексе)", ar: "{n} (مُجهَّز)", es: "{n} (Preparado)", fr: "{n} (Indexé)", az: "{n} (Mərhələdə)",
  },
  scmDiffCommit: {
    tr: "{n} ({h})", en: "{n} ({h})", de: "{n} ({h})", ru: "{n} ({h})", ar: "{n} ({h})", es: "{n} ({h})", fr: "{n} ({h})", az: "{n} ({h})",
  },
  scmHunks: {
    tr: "Değişiklik blokları", en: "Change blocks", de: "Änderungsblöcke", ru: "Блоки изменений", ar: "كتل التغييرات", es: "Bloques de cambios", fr: "Blocs de modifications", az: "Dəyişiklik blokları",
  },
  scmHunkStage: {
    tr: "Bloğu sahnele", en: "Stage block", de: "Block stagen", ru: "Подготовить блок", ar: "تجهيز الكتلة", es: "Preparar bloque", fr: "Indexer le bloc", az: "Bloku hazırla",
  },
  scmHunkUnstage: {
    tr: "Bloğu sahneden çıkar", en: "Unstage block", de: "Block entstagen", ru: "Убрать блок из индекса", ar: "إلغاء تجهيز الكتلة", es: "Quitar bloque", fr: "Désindexer le bloc", az: "Bloku hazırlıqdan çıxar",
  },
  scmHunksStageAll: {
    tr: "Tüm blokları sahnele", en: "Stage all blocks", de: "Alle Blöcke stagen", ru: "Подготовить все блоки", ar: "تجهيز كل الكتل", es: "Preparar todos los bloques", fr: "Indexer tous les blocs", az: "Bütün blokları hazırla",
  },
  scmHunksUnstageAll: {
    tr: "Tüm blokları sahneden çıkar", en: "Unstage all blocks", de: "Alle Blöcke entstagen", ru: "Убрать все блоки из индекса", ar: "إلغاء تجهيز كل الكتل", es: "Quitar todos los bloques", fr: "Désindexer tous les blocs", az: "Bütün blokları hazırlıqdan çıxar",
  },
  scmHunkLine: {
    tr: "Satır {a}", en: "Line {a}", de: "Zeile {a}", ru: "Строка {a}", ar: "السطر {a}", es: "Línea {a}", fr: "Ligne {a}", az: "Sətir {a}",
  },
  scmHunkRange: {
    tr: "Satır {a}–{b}", en: "Lines {a}–{b}", de: "Zeilen {a}–{b}", ru: "Строки {a}–{b}", ar: "الأسطر {a}–{b}", es: "Líneas {a}–{b}", fr: "Lignes {a}–{b}", az: "Sətir {a}–{b}",
  },
  scmHunkRemovedAt: {
    tr: "{a}. satırdan sonra silindi", en: "Removed after line {a}", de: "Nach Zeile {a} entfernt", ru: "Удалено после строки {a}", ar: "حُذف بعد السطر {a}", es: "Eliminado tras la línea {a}", fr: "Supprimé après la ligne {a}", az: "{a}-ci sətirdən sonra silindi",
  },
  scmHunkReveal: {
    tr: "Satıra git", en: "Go to line", de: "Zur Zeile springen", ru: "Перейти к строке", ar: "الانتقال إلى السطر", es: "Ir a la línea", fr: "Aller à la ligne", az: "Sətrə keç",
  },
  scmHunkStale: {
    tr: "Dosya değişti; bloklar yenilendi, tekrar dene", en: "The file changed; blocks refreshed, try again", de: "Die Datei hat sich geändert; Blöcke aktualisiert, bitte erneut versuchen", ru: "Файл изменился; блоки обновлены, повторите", ar: "تغيّر الملف؛ حُدّثت الكتل، حاول مرة أخرى", es: "El archivo cambió; bloques actualizados, inténtalo de nuevo", fr: "Le fichier a changé ; blocs actualisés, réessayez", az: "Fayl dəyişdi; bloklar yeniləndi, yenidən cəhd edin",
  },
  scmHunkFail: {
    tr: "Blok işlenemedi", en: "Could not apply the block", de: "Block konnte nicht angewendet werden", ru: "Не удалось применить блок", ar: "تعذّر تطبيق الكتلة", es: "No se pudo aplicar el bloque", fr: "Impossible d'appliquer le bloc", az: "Blok tətbiq edilə bilmədi",
  },
  scmHunkTrust: {
    tr: "Önce klasöre güven ver", en: "Trust this folder first", de: "Vertraue zuerst diesem Ordner", ru: "Сначала доверьте этой папке", ar: "امنح الثقة للمجلد أولاً", es: "Primero confía en esta carpeta", fr: "Faites d'abord confiance à ce dossier", az: "Əvvəlcə bu qovluğa etibar edin",
  },
  scmHunksUnsupported: {
    tr: "Bu dosyada blok sahneleme kullanılamıyor (yeni/silinen dosya, ikili, UTF-8 dışı ya da sonunda satır sonu yok). Dosyanın tamamını sahneleyebilirsin.", en: "Block staging is not available for this file (new/deleted, binary, non-UTF-8, or no trailing newline). You can still stage the whole file.", de: "Block-Staging ist für diese Datei nicht verfügbar (neu/gelöscht, binär, kein UTF-8 oder ohne abschließenden Zeilenumbruch). Die ganze Datei lässt sich weiterhin stagen.", ru: "Поблочная подготовка недоступна для этого файла (новый/удалённый, двоичный, не UTF-8 или без завершающего перевода строки). Можно подготовить файл целиком.", ar: "تجهيز الكتل غير متاح لهذا الملف (جديد/محذوف أو ثنائي أو غير UTF-8 أو بلا نهاية سطر). يمكنك تجهيز الملف كاملاً.", es: "El guardado por bloques no está disponible para este archivo (nuevo/eliminado, binario, no UTF-8 o sin salto de línea final). Aún puedes preparar el archivo completo.", fr: "La mise en index par bloc n'est pas disponible pour ce fichier (nouveau/supprimé, binaire, non UTF-8 ou sans saut de ligne final). Vous pouvez indexer le fichier entier.", az: "Bu fayl üçün blok hazırlığı mümkün deyil (yeni/silinmiş, ikili, UTF-8 deyil və ya sonda sətir sonu yoxdur). Faylın hamısını hazırlaya bilərsiniz.",
  },
  scmSubjectLong: {
    tr: "İlk satır {n} karakter; 72'yi aşmamalı", en: "Subject line is {n} characters; keep it under 72", de: "Betreffzeile hat {n} Zeichen; höchstens 72 empfohlen", ru: "Первая строка — {n} симв.; лучше не более 72", ar: "السطر الأول {n} حرفاً؛ يُفضَّل ألا يتجاوز 72", es: "La primera línea tiene {n} caracteres; mejor no más de 72", fr: "La première ligne fait {n} caractères ; évitez de dépasser 72", az: "İlk sətir {n} simvoldur; 72-dən çox olmasın",
  },
  scmAiCommit: {
    tr: "Yapay zekâ ile commit mesajı yaz (yerel, veri bu bilgisayardan çıkmaz)", en: "Write commit message with AI (local, data stays on this computer)", de: "Commit-Nachricht mit KI schreiben (lokal, Daten bleiben auf diesem Computer)", ru: "Написать сообщение коммита с помощью ИИ (локально, данные остаются на этом компьютере)", ar: "اكتب رسالة الـ commit بالذكاء الاصطناعي (محلياً، لا تغادر البيانات هذا الحاسوب)", es: "Escribir el mensaje de commit con IA (local, los datos no salen de este equipo)", fr: "Rédiger le message de commit avec l'IA (local, les données restent sur cet ordinateur)", az: "Commit mesajını süni intellektlə yaz (lokal, data bu kompüterdən çıxmır)",
  },
  scmAiCancel: {
    tr: "Üretimi durdur", en: "Stop generating", de: "Erzeugung stoppen", ru: "Остановить генерацию", ar: "إيقاف التوليد", es: "Detener la generación", fr: "Arrêter la génération", az: "Yaratmanı dayandır",
  },
  scmAiNoChanges: {
    tr: "Commit edilecek değişiklik yok", en: "There are no changes to commit", de: "Es gibt keine Änderungen zum Committen", ru: "Нет изменений для коммита", ar: "لا توجد تغييرات للـ commit", es: "No hay cambios para confirmar", fr: "Aucune modification à valider", az: "Commit ediləcək dəyişiklik yoxdur",
  },
  scmCommitAllConfirm: {
    tr: "Sahnelenmiş değişiklik yok. {n} dosyadaki tüm değişiklikler (yeni dosyalar dahil, gizli dosyalar hariç) sahnelenip commit edilecek. Devam edilsin mi?", en: "Nothing is staged. All changes in {n} files (new files included, secret files excluded) will be staged and committed. Continue?", de: "Nichts ist gestaget. Alle Änderungen in {n} Dateien (neue Dateien eingeschlossen, geheime Dateien ausgenommen) werden gestaget und committet. Fortfahren?", ru: "Ничего не подготовлено. Все изменения в {n} файлах (включая новые, кроме секретных) будут подготовлены и закоммичены. Продолжить?", ar: "لا شيء مجهّز. ستُجهَّز كل التغييرات في {n} ملفاً (بما فيها الملفات الجديدة وباستثناء الملفات السرية) ويُنفَّذ لها commit. هل تتابع؟", es: "No hay nada preparado. Todos los cambios de {n} archivos (incluidos los nuevos, excluidos los secretos) se prepararán y confirmarán. ¿Continuar?", fr: "Rien n'est indexé. Toutes les modifications de {n} fichiers (nouveaux fichiers inclus, fichiers secrets exclus) seront indexées et validées. Continuer ?", az: "Heç nə hazırlanmayıb. {n} faylın bütün dəyişiklikləri (yeni fayllar daxil, gizli fayllar xaric) hazırlanıb commit ediləcək. Davam edilsin?",
  },
  scmCommitAllHint: {
    tr: "Sahnelenmiş değişiklik yok: Commit, tüm değişiklikleri sahneleyip commit eder.", en: "Nothing is staged: Commit will stage all changes and commit them.", de: "Nichts ist gestaget: Commit staget alle Änderungen und committet sie.", ru: "Ничего не подготовлено: Коммит подготовит все изменения и закоммитит их.", ar: "لا شيء مجهّز: سيُجهّز Commit كل التغييرات وينفّذها.", es: "No hay nada preparado: Commit preparará todos los cambios y los confirmará.", fr: "Rien n'est indexé : Commit indexera toutes les modifications et les validera.", az: "Heç nə hazırlanmayıb: Commit bütün dəyişiklikləri hazırlayıb commit edəcək.",
  },
  scmCommitSkipped: {
    tr: "{n} gizli dosya (.env, anahtar vb.) sahnelenmedi", en: "{n} secret files (.env, keys, etc.) were not staged", de: "{n} geheime Dateien (.env, Schlüssel usw.) wurden nicht gestaget", ru: "Секретные файлы ({n}: .env, ключи и т. д.) не были подготовлены", ar: "لم يُجهَّز {n} من الملفات السرية (.env والمفاتيح وغيرها)", es: "{n} archivos secretos (.env, claves, etc.) no se prepararon", fr: "{n} fichiers secrets (.env, clés, etc.) n'ont pas été indexés", az: "{n} gizli fayl (.env, açar və s.) hazırlanmadı",
  },
  scmCommitAllHasStaged: {
    tr: "Sahnede dosyalar var; liste yenilendi, tekrar dene", en: "There are staged files; the list was refreshed, try again", de: "Es gibt gestagete Dateien; die Liste wurde aktualisiert, versuche es erneut", ru: "Есть подготовленные файлы; список обновлён, повторите", ar: "توجد ملفات مجهّزة؛ حُدّثت القائمة، حاول مرة أخرى", es: "Hay archivos preparados; la lista se actualizó, inténtalo de nuevo", fr: "Des fichiers sont indexés ; la liste a été actualisée, réessayez", az: "Hazırlanmış fayllar var; siyahı yeniləndi, yenidən cəhd et",
  },
  scmCommitAllConflicts: {
    tr: "Çözülmemiş çakışmalar var; önce çakışmaları çöz", en: "There are unresolved conflicts; resolve them first", de: "Es gibt ungelöste Konflikte; löse sie zuerst", ru: "Есть неразрешённые конфликты; сначала разрешите их", ar: "توجد تعارضات غير محلولة؛ حلّها أولاً", es: "Hay conflictos sin resolver; resuélvelos primero", fr: "Des conflits ne sont pas résolus ; résolvez-les d'abord", az: "Həll olunmamış toqquşmalar var; əvvəlcə onları həll et",
  },
  scmCommitAllNothing: {
    tr: "Commit edilecek değişiklik yok (gizli dosyalar sahnelenmez)", en: "There is nothing to commit (secret files are never staged)", de: "Es gibt nichts zu committen (geheime Dateien werden nie gestaget)", ru: "Нечего коммитить (секретные файлы никогда не подготавливаются)", ar: "لا يوجد ما يمكن تنفيذ commit له (الملفات السرية لا تُجهَّز أبداً)", es: "No hay nada que confirmar (los archivos secretos nunca se preparan)", fr: "Rien à valider (les fichiers secrets ne sont jamais indexés)", az: "Commit ediləcək heç nə yoxdur (gizli fayllar heç vaxt hazırlanmır)",
  },
  scmAiOverwrite: {
    tr: "Yazdığın mesajın yerine yapay zekâ önerisi gelecek. Devam edilsin mi?", en: "The AI suggestion will replace the message you typed. Continue?", de: "Der KI-Vorschlag ersetzt deine Nachricht. Fortfahren?", ru: "Предложение ИИ заменит введённое сообщение. Продолжить?", ar: "سيحل اقتراح الذكاء الاصطناعي محل الرسالة التي كتبتها. هل تتابع؟", es: "La sugerencia de la IA reemplazará el mensaje que escribiste. ¿Continuar?", fr: "La suggestion de l'IA remplacera le message saisi. Continuer ?", az: "Süni intellekt təklifi yazdığın mesajı əvəz edəcək. Davam edilsin?",
  },
  scmAiNoOllama: {
    tr: "Yerel yapay zekâ (Ollama) çalışmıyor. Ollama'yı başlatıp tekrar dene.", en: "Local AI (Ollama) is not running. Start Ollama and try again.", de: "Die lokale KI (Ollama) läuft nicht. Starte Ollama und versuche es erneut.", ru: "Локальный ИИ (Ollama) не запущен. Запустите Ollama и повторите.", ar: "الذكاء الاصطناعي المحلي (Ollama) لا يعمل. شغّل Ollama وحاول مرة أخرى.", es: "La IA local (Ollama) no está en ejecución. Inicia Ollama e inténtalo de nuevo.", fr: "L'IA locale (Ollama) n'est pas lancée. Démarrez Ollama et réessayez.", az: "Lokal süni intellekt (Ollama) işləmir. Ollama-nı işə salıb yenidən cəhd et.",
  },
  scmAiNoModel: {
    tr: "Ollama'da uygun bir model yüklü değil. Bir kod modeli indir (örn. ollama pull qwen2.5-coder:7b) ve tekrar dene.", en: "No suitable model is installed in Ollama. Pull a code model (e.g. ollama pull qwen2.5-coder:7b) and try again.", de: "In Ollama ist kein geeignetes Modell installiert. Lade ein Code-Modell (z. B. ollama pull qwen2.5-coder:7b) und versuche es erneut.", ru: "В Ollama нет подходящей модели. Загрузите модель для кода (например, ollama pull qwen2.5-coder:7b) и повторите.", ar: "لا يوجد نموذج مناسب مثبّت في Ollama. نزّل نموذج برمجة (مثل ollama pull qwen2.5-coder:7b) وحاول مرة أخرى.", es: "No hay un modelo adecuado instalado en Ollama. Descarga un modelo de código (p. ej. ollama pull qwen2.5-coder:7b) e inténtalo de nuevo.", fr: "Aucun modèle adapté n'est installé dans Ollama. Téléchargez un modèle de code (ex. ollama pull qwen2.5-coder:7b) et réessayez.", az: "Ollama-da uyğun model quraşdırılmayıb. Kod modeli yüklə (məs. ollama pull qwen2.5-coder:7b) və yenidən cəhd et.",
  },
  scmAiUsed: {
    tr: "Mesaj {m} ile yazıldı; göndermeden önce kontrol et", en: "Message written with {m}; review it before committing", de: "Nachricht mit {m} geschrieben; prüfe sie vor dem Commit", ru: "Сообщение написано моделью {m}; проверьте его перед коммитом", ar: "كُتبت الرسالة بواسطة {m}؛ راجعها قبل تنفيذ commit", es: "Mensaje escrito con {m}; revísalo antes de confirmar", fr: "Message rédigé avec {m} ; relisez-le avant de valider", az: "Mesaj {m} ilə yazıldı; commit etməzdən əvvəl yoxla",
  },
  scmPublishBranch: {
    tr: "Dalı yayınla", en: "Publish branch", de: "Branch veröffentlichen", ru: "Опубликовать ветку", ar: "نشر الفرع", es: "Publicar rama", fr: "Publier la branche", az: "Budağı dərc et",
  },
  scmPublishBranchTip: {
    tr: "Bu dal uzak depoda yok. Yayınla ve takip etmeye başla", en: "This branch is not on the remote yet. Publish it and start tracking it", de: "Dieser Branch ist noch nicht im Remote. Veröffentlichen und verfolgen", ru: "Этой ветки ещё нет на удалённом сервере. Опубликуйте её и начните отслеживание", ar: "هذا الفرع غير موجود في المستودع البعيد. انشره وابدأ بتتبعه", es: "Esta rama aún no está en el remoto. Publícala y empieza a seguirla", fr: "Cette branche n'est pas encore sur le dépôt distant. Publiez-la et suivez-la", az: "Bu budaq hələ uzaq depoda yoxdur. Dərc et və izləməyə başla",
  },
  scmPrimaryPush: {
    tr: "Gönder", en: "Push", de: "Pushen", ru: "Отправить", ar: "إرسال", es: "Enviar", fr: "Envoyer", az: "Göndər",
  },
  scmPrimaryPull: {
    tr: "Çek", en: "Pull", de: "Pullen", ru: "Получить", ar: "سحب", es: "Traer", fr: "Récupérer", az: "Çək",
  },
  scmPrimarySync: {
    tr: "Eşzamanla", en: "Sync", de: "Synchronisieren", ru: "Синхронизировать", ar: "مزامنة", es: "Sincronizar", fr: "Synchroniser", az: "Sinxronlaşdır",
  },
  scmPublishDone: {
    tr: "Dal yayınlandı", en: "Branch published", de: "Branch veröffentlicht", ru: "Ветка опубликована", ar: "تم نشر الفرع", es: "Rama publicada", fr: "Branche publiée", az: "Budaq dərc edildi",
  },
  scmRevert: {
    tr: "Geri al (revert)", en: "Revert", de: "Revert", ru: "Откатить (revert)", ar: "تراجع (revert)", es: "Revertir", fr: "Annuler (revert)", az: "Geri qaytar (revert)",
  },
  scmRevertTip: {
    tr: "Bu commit'in değişikliklerini geri alan yeni bir commit oluştur (geçmiş yeniden yazılmaz)", en: "Create a new commit that undoes this commit's changes (history is not rewritten)", de: "Neuen Commit erstellen, der die Änderungen dieses Commits rückgängig macht (Verlauf bleibt unverändert)", ru: "Создать новый коммит, отменяющий изменения этого коммита (история не переписывается)", ar: "أنشئ commit جديداً يلغي تغييرات هذا الـ commit (لا يُعاد كتابة السجل)", es: "Crear un nuevo commit que deshace los cambios de este commit (no se reescribe el historial)", fr: "Créer un nouveau commit qui annule les changements de ce commit (l'historique n'est pas réécrit)", az: "Bu commit-in dəyişikliklərini geri qaytaran yeni commit yarat (tarixçə yenidən yazılmır)",
  },
  scmRevertConfirm: {
    tr: "\"{s}\" commit'inin değişiklikleri geri alınacak ve yeni bir \"Revert\" commit'i oluşturulacak. Geçmiş yeniden yazılmaz. Devam edilsin mi?", en: "The changes of \"{s}\" will be undone with a new \"Revert\" commit. History is not rewritten. Continue?", de: "Die Änderungen von \"{s}\" werden mit einem neuen \"Revert\"-Commit rückgängig gemacht. Der Verlauf bleibt unverändert. Fortfahren?", ru: "Изменения коммита \"{s}\" будут отменены новым коммитом \"Revert\". История не переписывается. Продолжить?", ar: "ستُلغى تغييرات \"{s}\" بـ commit جديد من نوع \"Revert\". لا يُعاد كتابة السجل. هل تتابع؟", es: "Los cambios de \"{s}\" se deshacerán con un nuevo commit \"Revert\". No se reescribe el historial. ¿Continuar?", fr: "Les changements de \"{s}\" seront annulés par un nouveau commit \"Revert\". L'historique n'est pas réécrit. Continuer ?", az: "\"{s}\" commit-inin dəyişiklikləri yeni \"Revert\" commit-i ilə geri qaytarılacaq. Tarixçə yenidən yazılmır. Davam edilsin?",
  },
  scmRevertDone: {
    tr: "Geri alma commit'i oluşturuldu", en: "Revert commit created", de: "Revert-Commit erstellt", ru: "Коммит отката создан", ar: "تم إنشاء commit التراجع", es: "Commit de reversión creado", fr: "Commit d'annulation créé", az: "Geri qaytarma commit-i yaradıldı",
  },
  scmCherryPick: {
    tr: "Bu dala al (cherry-pick)", en: "Apply to this branch (cherry-pick)", de: "Auf diesen Branch anwenden (Cherry-Pick)", ru: "Применить к этой ветке (cherry-pick)", ar: "طبّق على هذا الفرع (cherry-pick)", es: "Aplicar a esta rama (cherry-pick)", fr: "Appliquer à cette branche (cherry-pick)", az: "Bu budağa tətbiq et (cherry-pick)",
  },
  scmCherryPickTip: {
    tr: "Bu commit'in değişikliklerini geçerli dala yeni bir commit olarak uygula", en: "Apply this commit's changes to the current branch as a new commit", de: "Die Änderungen dieses Commits als neuen Commit auf den aktuellen Branch anwenden", ru: "Применить изменения этого коммита к текущей ветке как новый коммит", ar: "طبّق تغييرات هذا الـ commit على الفرع الحالي كـ commit جديد", es: "Aplicar los cambios de este commit a la rama actual como un nuevo commit", fr: "Appliquer les changements de ce commit à la branche actuelle sous forme de nouveau commit", az: "Bu commit-in dəyişikliklərini cari budağa yeni commit kimi tətbiq et",
  },
  scmCherryConfirm: {
    tr: "\"{s}\" commit'inin değişiklikleri \"{b}\" dalına yeni bir commit olarak uygulanacak. Devam edilsin mi?", en: "The changes of \"{s}\" will be applied to \"{b}\" as a new commit. Continue?", de: "Die Änderungen von \"{s}\" werden als neuer Commit auf \"{b}\" angewendet. Fortfahren?", ru: "Изменения коммита \"{s}\" будут применены к \"{b}\" новым коммитом. Продолжить?", ar: "ستُطبَّق تغييرات \"{s}\" على \"{b}\" كـ commit جديد. هل تتابع؟", es: "Los cambios de \"{s}\" se aplicarán a \"{b}\" como un nuevo commit. ¿Continuar?", fr: "Les changements de \"{s}\" seront appliqués à \"{b}\" sous forme de nouveau commit. Continuer ?", az: "\"{s}\" commit-inin dəyişiklikləri \"{b}\" budağına yeni commit kimi tətbiq ediləcək. Davam edilsin?",
  },
  scmCherryDone: {
    tr: "Commit bu dala uygulandı", en: "Commit applied to this branch", de: "Commit auf diesen Branch angewendet", ru: "Коммит применён к этой ветке", ar: "تم تطبيق الـ commit على هذا الفرع", es: "Commit aplicado a esta rama", fr: "Commit appliqué à cette branche", az: "Commit bu budağa tətbiq edildi",
  },
  scmGitDetached: {
    tr: "Ayrık HEAD'de yayınlanacak bir dal yok; önce bir dala geç", en: "There is no branch to publish on a detached HEAD; switch to a branch first", de: "Bei losgelöstem HEAD gibt es keinen Branch zum Veröffentlichen; wechsle zuerst zu einem Branch", ru: "В состоянии отсоединённого HEAD нечего публиковать; сначала перейдите на ветку", ar: "لا يوجد فرع للنشر مع HEAD منفصل؛ انتقل إلى فرع أولاً", es: "No hay una rama que publicar con HEAD desacoplado; cambia primero a una rama", fr: "Aucune branche à publier avec un HEAD détaché ; passez d'abord sur une branche", az: "Ayrılmış HEAD-də dərc ediləcək budaq yoxdur; əvvəlcə bir budağa keç",
  },
  scmGitDirty: {
    tr: "Takip edilen dosyalarda kaydedilmemiş değişiklik var; önce commit et ya da geri al", en: "There are uncommitted changes in tracked files; commit or discard them first", de: "In verfolgten Dateien gibt es nicht committete Änderungen; committe oder verwirf sie zuerst", ru: "В отслеживаемых файлах есть незакоммиченные изменения; сначала закоммитьте или отмените их", ar: "توجد تغييرات غير مُلتزَم بها في الملفات المتتبَّعة؛ نفّذ commit لها أو تراجع عنها أولاً", es: "Hay cambios sin confirmar en archivos rastreados; confírmalos o descártalos primero", fr: "Des changements non validés existent dans des fichiers suivis ; validez-les ou annulez-les d'abord", az: "İzlənən fayllarda commit edilməmiş dəyişikliklər var; əvvəlcə commit et və ya ləğv et",
  },
  scmGitConflictAborted: {
    tr: "Çakışma çıktı; işlem geri alındı, hiçbir şey değişmedi. Çakışmayı terminalde elle çözebilirsin", en: "A conflict came up; the operation was undone and nothing changed. You can resolve it by hand in the terminal", de: "Es gab einen Konflikt; der Vorgang wurde rückgängig gemacht, nichts hat sich geändert. Du kannst ihn im Terminal manuell lösen", ru: "Возник конфликт; операция отменена, ничего не изменилось. Решите его вручную в терминале", ar: "حدث تعارض؛ أُلغيت العملية ولم يتغير شيء. يمكنك حله يدوياً في الطرفية", es: "Surgió un conflicto; la operación se deshizo y nada cambió. Puedes resolverlo a mano en la terminal", fr: "Un conflit est survenu ; l'opération a été annulée et rien n'a changé. Vous pouvez le résoudre à la main dans le terminal", az: "Toqquşma yarandı; əməliyyat geri alındı, heç nə dəyişmədi. Terminalda əl ilə həll edə bilərsən",
  },
  scmGitEmptyPick: {
    tr: "Bu değişiklik zaten bu dalda; uygulanacak bir şey yok", en: "This change is already on this branch; there is nothing to apply", de: "Diese Änderung ist bereits in diesem Branch; es gibt nichts anzuwenden", ru: "Это изменение уже есть в этой ветке; применять нечего", ar: "هذا التغيير موجود بالفعل في هذا الفرع؛ لا شيء لتطبيقه", es: "Este cambio ya está en esta rama; no hay nada que aplicar", fr: "Ce changement est déjà dans cette branche ; rien à appliquer", az: "Bu dəyişiklik artıq bu budaqdadır; tətbiq ediləcək heç nə yoxdur",
  },
  scmGitMergeCommit: {
    tr: "Birleştirme (merge) commit'leri bu yolla uygulanamaz ya da geri alınamaz", en: "Merge commits cannot be applied or reverted this way", de: "Merge-Commits können so nicht angewendet oder rückgängig gemacht werden", ru: "Коммиты слияния нельзя применить или откатить таким способом", ar: "لا يمكن تطبيق commits الدمج أو التراجع عنها بهذه الطريقة", es: "Los commits de fusión no se pueden aplicar ni revertir de esta forma", fr: "Les commits de fusion ne peuvent pas être appliqués ou annulés de cette façon", az: "Birləşdirmə (merge) commit-ləri bu üsulla tətbiq edilə və ya geri qaytarıla bilməz",
  },
  scmGitOpInProgress: {
    tr: "Başka bir işlem (birleştirme, geri alma vb.) yarım kalmış; önce onu bitir ya da iptal et", en: "Another operation (merge, revert, etc.) is in progress; finish or abort it first", de: "Ein anderer Vorgang (Merge, Revert usw.) läuft noch; beende oder breche ihn zuerst ab", ru: "Другая операция (слияние, откат и т. д.) не завершена; сначала завершите или отмените её", ar: "عملية أخرى (دمج أو تراجع وغيرها) غير مكتملة؛ أنهِها أو ألغِها أولاً", es: "Hay otra operación en curso (fusión, reversión, etc.); termínala o abórtala primero", fr: "Une autre opération (fusion, annulation, etc.) est en cours ; terminez-la ou abandonnez-la d'abord", az: "Başqa əməliyyat (birləşdirmə, geri qaytarma və s.) yarımçıqdır; əvvəlcə onu bitir və ya ləğv et",
  },
  scmGitNoCommits: {
    tr: "Bu depoda henüz commit yok", en: "This repository has no commits yet", de: "Dieses Repository hat noch keine Commits", ru: "В этом репозитории пока нет коммитов", ar: "لا توجد commits في هذا المستودع بعد", es: "Este repositorio aún no tiene commits", fr: "Ce dépôt n'a pas encore de commits", az: "Bu depoda hələ commit yoxdur",
  },
  scmAiWriting: {
    tr: "Mesaj yazılıyor…", en: "Writing the message…", de: "Nachricht wird geschrieben…", ru: "Сообщение пишется…", ar: "جارٍ كتابة الرسالة…", es: "Escribiendo el mensaje…", fr: "Rédaction du message…", az: "Mesaj yazılır…",
  },
  scmAiUnavailable: {
    tr: "Yapay zekâ commit mesajı yalnız masaüstü uygulamasının güncel sürümünde çalışır (yerel Ollama gerekir)", en: "AI commit messages only work in the latest desktop app (local Ollama required)", de: "KI-Commit-Nachrichten funktionieren nur in der aktuellen Desktop-App (lokales Ollama erforderlich)", ru: "Сообщения коммитов с ИИ работают только в актуальном настольном приложении (нужен локальный Ollama)", ar: "رسائل الـ commit بالذكاء الاصطناعي تعمل فقط في أحدث تطبيق سطح مكتب (يتطلب Ollama محلياً)", es: "Los mensajes de commit con IA solo funcionan en la última app de escritorio (requiere Ollama local)", fr: "Les messages de commit par IA ne fonctionnent que dans la dernière application de bureau (Ollama local requis)", az: "Süni intellektlə commit mesajı yalnız masaüstü tətbiqinin son versiyasında işləyir (lokal Ollama lazımdır)",
  },
  scmAiTimeout: {
    tr: "Yapay zekâ zaman aşımına uğradı; daha küçük bir model dene ya da daha az dosya sahnele", en: "The AI timed out; try a smaller model or stage fewer files", de: "Zeitüberschreitung der KI; versuche ein kleineres Modell oder stage weniger Dateien", ru: "ИИ не ответил вовремя; попробуйте модель поменьше или подготовьте меньше файлов", ar: "انتهت مهلة الذكاء الاصطناعي؛ جرّب نموذجاً أصغر أو جهّز ملفات أقل", es: "La IA agotó el tiempo; prueba un modelo más pequeño o prepara menos archivos", fr: "L'IA a dépassé le délai ; essayez un modèle plus petit ou indexez moins de fichiers", az: "Süni intellektin vaxtı bitdi; daha kiçik model sına və ya daha az fayl hazırla",
  },
  scmAiEmpty: {
    tr: "Yapay zekâ kullanılabilir bir mesaj üretemedi; tekrar dene ya da ayarlardan daha büyük bir sohbet modeli seç", en: "The AI could not produce a usable message; try again or pick a larger chat model in settings", de: "Die KI konnte keine brauchbare Nachricht erzeugen; versuche es erneut oder wähle in den Einstellungen ein größeres Chat-Modell", ru: "ИИ не смог создать пригодное сообщение; повторите или выберите в настройках модель чата побольше", ar: "تعذّر على الذكاء الاصطناعي إنتاج رسالة صالحة؛ حاول مرة أخرى أو اختر نموذج محادثة أكبر من الإعدادات", es: "La IA no pudo generar un mensaje utilizable; inténtalo de nuevo o elige un modelo de chat más grande en ajustes", fr: "L'IA n'a pas pu produire de message exploitable ; réessayez ou choisissez un modèle de chat plus grand dans les réglages", az: "Süni intellekt yararlı mesaj yarada bilmədi; yenidən cəhd et və ya ayarlardan daha böyük söhbət modeli seç",
  },
  scmAiFail: {
    tr: "Mesaj üretilemedi", en: "Could not generate a message", de: "Nachricht konnte nicht erzeugt werden", ru: "Не удалось создать сообщение", ar: "تعذّر إنشاء الرسالة", es: "No se pudo generar un mensaje", fr: "Impossible de générer un message", az: "Mesaj yaradıla bilmədi",
  },
  scmCommitSync: {
    tr: "Commit ve eşzamanla", en: "Commit & Sync", de: "Commit & Synchronisieren", ru: "Коммит и синхронизация", ar: "Commit ومزامنة", es: "Commit y sincronizar", fr: "Commit et synchroniser", az: "Commit et və sinxronlaşdır",
  },
  prbTab: {
    tr: "Sorunlar", en: "Problems", de: "Probleme", ru: "Проблемы", ar: "المشاكل", es: "Problemas", fr: "Problèmes", az: "Problemlər",
  },
  prbEmpty: {
    tr: "Açık dosyalarda sorun yok", en: "No problems in open files", de: "Keine Probleme in geöffneten Dateien", ru: "В открытых файлах проблем нет", ar: "لا توجد مشاكل في الملفات المفتوحة", es: "Sin problemas en los archivos abiertos", fr: "Aucun problème dans les fichiers ouverts", az: "Açıq fayllarda problem yoxdur",
  },
  prbTip: {
    tr: "Sorunlar (açık dosyalar): {e} hata, {w} uyarı", en: "Problems (open files): {e} errors, {w} warnings", de: "Probleme (geöffnete Dateien): {e} Fehler, {w} Warnungen", ru: "Проблемы (открытые файлы): ошибок {e}, предупреждений {w}", ar: "المشاكل (الملفات المفتوحة): {e} أخطاء، {w} تحذيرات", es: "Problemas (archivos abiertos): {e} errores, {w} advertencias", fr: "Problèmes (fichiers ouverts) : {e} erreurs, {w} avertissements", az: "Problemlər (açıq fayllar): {e} xəta, {w} xəbərdarlıq",
  },
  bpPlaceholder: {
    tr: "Dal veya etiket seç", en: "Select a branch or tag", de: "Branch oder Tag auswählen", ru: "Выберите ветку или тег", ar: "اختر فرعاً أو وسماً", es: "Selecciona una rama o etiqueta", fr: "Sélectionner une branche ou un tag", az: "Budaq və ya teq seç",
  },
  bpCreate: {
    tr: "Yeni dal oluştur…", en: "Create new branch…", de: "Neuen Branch erstellen…", ru: "Создать новую ветку…", ar: "إنشاء فرع جديد…", es: "Crear nueva rama…", fr: "Créer une branche…", az: "Yeni budaq yarat…",
  },
  bpCreateFrom: {
    tr: "Şuradan yeni dal oluştur…", en: "Create new branch from…", de: "Neuen Branch erstellen von…", ru: "Создать ветку из…", ar: "إنشاء فرع جديد من…", es: "Crear nueva rama desde…", fr: "Créer une branche à partir de…", az: "Buradan yeni budaq yarat…",
  },
  bpLocal: {
    tr: "Dallar", en: "Branches", de: "Branches", ru: "Ветки", ar: "الفروع", es: "Ramas", fr: "Branches", az: "Budaqlar",
  },
  bpRemote: {
    tr: "Uzak dallar", en: "Remote branches", de: "Remote-Branches", ru: "Удалённые ветки", ar: "الفروع البعيدة", es: "Ramas remotas", fr: "Branches distantes", az: "Uzaq budaqlar",
  },
  bpTags: {
    tr: "Etiketler", en: "Tags", de: "Tags", ru: "Теги", ar: "الوسوم", es: "Etiquetas", fr: "Tags", az: "Teqlər",
  },
  bpCurrent: {
    tr: "geçerli", en: "current", de: "aktuell", ru: "текущая", ar: "الحالي", es: "actual", fr: "actuelle", az: "cari",
  },
  bpMergeTitle: {
    tr: "Geçerli dala birleştirilecek dalı seç", en: "Select a branch to merge into the current one", de: "Branch zum Zusammenführen auswählen", ru: "Выберите ветку для слияния с текущей", ar: "اختر فرعاً لدمجه في الفرع الحالي", es: "Selecciona una rama para fusionar en la actual", fr: "Sélectionner une branche à fusionner dans la courante", az: "Cari budağa birləşdiriləcək budağı seç",
  },
  bpDeleteTitle: {
    tr: "Silinecek dalı seç", en: "Select a branch to delete", de: "Zu löschenden Branch auswählen", ru: "Выберите ветку для удаления", ar: "اختر فرعاً للحذف", es: "Selecciona una rama para eliminar", fr: "Sélectionner une branche à supprimer", az: "Silinəcək budağı seç",
  },
  bpDeleteTagTitle: {
    tr: "Silinecek etiketi seç", en: "Select a tag to delete", de: "Zu löschenden Tag auswählen", ru: "Выберите тег для удаления", ar: "اختر وسماً للحذف", es: "Selecciona una etiqueta para eliminar", fr: "Sélectionner un tag à supprimer", az: "Silinəcək teqi seç",
  },
  bpFromTitle: {
    tr: "Yeni dal hangi daldan/etiketten başlasın?", en: "Select a ref to create the branch from", de: "Ausgangspunkt für den neuen Branch wählen", ru: "Выберите точку начала новой ветки", ar: "اختر نقطة بداية الفرع الجديد", es: "Selecciona el origen de la nueva rama", fr: "Choisir le point de départ de la branche", az: "Yeni budaq haradan başlasın?",
  },
  bpNameTitle: {
    tr: "Yeni dalın adı", en: "New branch name", de: "Name des neuen Branches", ru: "Имя новой ветки", ar: "اسم الفرع الجديد", es: "Nombre de la nueva rama", fr: "Nom de la nouvelle branche", az: "Yeni budağın adı",
  },
  bpNameHint: {
    tr: "Adı yaz, Enter'a bas", en: "Type a name and press Enter", de: "Namen eingeben und Enter drücken", ru: "Введите имя и нажмите Enter", ar: "اكتب الاسم ثم اضغط Enter", es: "Escribe un nombre y pulsa Enter", fr: "Saisissez un nom puis Entrée", az: "Adı yaz və Enter bas",
  },
  bpNoResults: {
    tr: "Eşleşme yok", en: "No matches", de: "Keine Treffer", ru: "Нет совпадений", ar: "لا توجد نتائج", es: "Sin coincidencias", fr: "Aucun résultat", az: "Uyğunluq yoxdur",
  },
  scmMergeChanges: {
    tr: "Birleştirme değişiklikleri", en: "Merge changes", de: "Merge-Änderungen", ru: "Изменения слияния", ar: "تغييرات الدمج", es: "Cambios de fusión", fr: "Changements de fusion", az: "Birləşdirmə dəyişiklikləri",
  },
  scmMerging: {
    tr: "Birleştirme sürüyor", en: "Merge in progress", de: "Merge läuft", ru: "Идёт слияние", ar: "الدمج قيد التنفيذ", es: "Fusión en curso", fr: "Fusion en cours", az: "Birləşdirmə davam edir",
  },
  scmMergeContinue: {
    tr: "Birleştirmeyi tamamla", en: "Complete merge", de: "Merge abschließen", ru: "Завершить слияние", ar: "إكمال الدمج", es: "Completar fusión", fr: "Terminer la fusion", az: "Birləşdirməni tamamla",
  },
  scmMergeAbort: {
    tr: "Birleştirmeyi iptal et", en: "Abort merge", de: "Merge abbrechen", ru: "Отменить слияние", ar: "إلغاء الدمج", es: "Cancelar fusión", fr: "Annuler la fusion", az: "Birləşdirməni ləğv et",
  },
  scmMergeAbortConfirm: {
    tr: "Birleştirme iptal edilsin mi? Çözülmemiş değişiklikler kaybolur.", en: "Abort the merge? Unresolved changes will be lost.", de: "Merge abbrechen? Ungelöste Änderungen gehen verloren.", ru: "Отменить слияние? Неразрешённые изменения будут потеряны.", ar: "إلغاء الدمج؟ ستضيع التغييرات غير المحلولة.", es: "¿Cancelar la fusión? Se perderán los cambios sin resolver.", fr: "Annuler la fusion ? Les changements non résolus seront perdus.", az: "Birləşdirmə ləğv edilsin? Həll olunmamış dəyişikliklər itəcək.",
  },
  scmMergeConflictMsg: {
    tr: "Birleştirme çakışması: çakışan dosyaları çöz, sonra birleştirmeyi tamamla.", en: "Merge conflict: resolve the conflicting files, then complete the merge.", de: "Merge-Konflikt: Konflikte lösen, dann Merge abschließen.", ru: "Конфликт слияния: разрешите конфликты и завершите слияние.", ar: "تعارض في الدمج: حلّ الملفات المتعارضة ثم أكمل الدمج.", es: "Conflicto de fusión: resuelve los archivos en conflicto y completa la fusión.", fr: "Conflit de fusion : résolvez les fichiers en conflit puis terminez la fusion.", az: "Birləşdirmə ziddiyyəti: ziddiyyətli faylları həll et, sonra birləşdirməni tamamla.",
  },
  scmMergedOk: {
    tr: "Birleştirildi", en: "Merged", de: "Zusammengeführt", ru: "Слияние выполнено", ar: "تم الدمج", es: "Fusionado", fr: "Fusionné", az: "Birləşdirildi",
  },
  scmAcceptOurs: {
    tr: "Bizimkini al (geçerli dal)", en: "Accept current (ours)", de: "Eigene Version übernehmen", ru: "Принять текущую (нашу)", ar: "اعتماد الحالي (نسختنا)", es: "Aceptar actual (nuestra)", fr: "Garder la version courante", az: "Cari versiyanı qəbul et",
  },
  scmAcceptTheirs: {
    tr: "Gelen değişikliği al", en: "Accept incoming (theirs)", de: "Eingehende Version übernehmen", ru: "Принять входящую (их)", ar: "اعتماد الوارد (نسختهم)", es: "Aceptar entrante (suya)", fr: "Garder la version entrante", az: "Gələn dəyişikliyi qəbul et",
  },
  scmMore: {
    tr: "Diğer eylemler", en: "More actions", de: "Weitere Aktionen", ru: "Другие действия", ar: "إجراءات أخرى", es: "Más acciones", fr: "Autres actions", az: "Digər əməliyyatlar",
  },
  scmFetch: {
    tr: "Getir (fetch)", en: "Fetch", de: "Abrufen (Fetch)", ru: "Получить (fetch)", ar: "جلب (fetch)", es: "Traer (fetch)", fr: "Récupérer (fetch)", az: "Gətir (fetch)",
  },
  scmMerge: {
    tr: "Dal birleştir…", en: "Merge branch…", de: "Branch zusammenführen…", ru: "Слить ветку…", ar: "دمج فرع…", es: "Fusionar rama…", fr: "Fusionner une branche…", az: "Budağı birləşdir…",
  },
  scmNewTag: {
    tr: "Etiket oluştur…", en: "Create tag…", de: "Tag erstellen…", ru: "Создать тег…", ar: "إنشاء وسم…", es: "Crear etiqueta…", fr: "Créer un tag…", az: "Teq yarat…",
  },
  scmTagName: {
    tr: "Etiket adı (ör. v1.0.0)", en: "Tag name (e.g. v1.0.0)", de: "Tag-Name (z. B. v1.0.0)", ru: "Имя тега (напр. v1.0.0)", ar: "اسم الوسم (مثل v1.0.0)", es: "Nombre de etiqueta (p. ej. v1.0.0)", fr: "Nom du tag (ex. v1.0.0)", az: "Teq adı (məs. v1.0.0)",
  },
  scmTagMsg: {
    tr: "Etiket iletisi (isteğe bağlı)", en: "Tag message (optional)", de: "Tag-Nachricht (optional)", ru: "Сообщение тега (необязательно)", ar: "رسالة الوسم (اختياري)", es: "Mensaje de etiqueta (opcional)", fr: "Message du tag (facultatif)", az: "Teq mesajı (könüllü)",
  },
  scmTagPushAsk: {
    tr: "Etiket oluşturuldu. Uzak depoya da gönderilsin mi?", en: "Tag created. Push it to the remote too?", de: "Tag erstellt. Auch zum Remote pushen?", ru: "Тег создан. Отправить его и на удалённый репозиторий?", ar: "تم إنشاء الوسم. هل ترسله إلى المستودع البعيد أيضاً؟", es: "Etiqueta creada. ¿Enviarla también al remoto?", fr: "Tag créé. L’envoyer aussi au dépôt distant ?", az: "Teq yaradıldı. Uzaq depoya da göndərilsin?",
  },
  scmPushDefaultAsk: {
    tr: "“{b}” ana dalına doğrudan gönderilecek ({n} commit). Devam edilsin mi?", en: "You are pushing directly to the main branch “{b}” ({n} commits). Continue?", de: "Du pushst direkt auf den Hauptbranch „{b}“ ({n} Commits). Fortfahren?", ru: "Вы отправляете изменения прямо в основную ветку «{b}» ({n} коммитов). Продолжить?", ar: "ستدفع مباشرةً إلى الفرع الرئيسي «{b}» ({n} من الالتزامات). هل تتابع؟", es: "Vas a hacer push directamente a la rama principal «{b}» ({n} commits). ¿Continuar?", fr: "Vous poussez directement sur la branche principale « {b} » ({n} commits). Continuer ?", az: "“{b}” əsas budağına birbaşa göndərəcəksən ({n} commit). Davam edilsin?",
  },
  scmSecretWarn: {
    tr: "Eklenen satırlarda olası gizli bilgi bulundu ({n}):\n{list}\n\nAnahtar/parola commit'lenirse geçmişte kalır. Yine de commit edilsin mi?", en: "Possible secrets found in added lines ({n}):\n{list}\n\nA committed key or password stays in history. Commit anyway?", de: "In hinzugefügten Zeilen wurden mögliche Geheimnisse gefunden ({n}):\n{list}\n\nEin committeter Schlüssel oder ein Passwort bleibt im Verlauf. Trotzdem committen?", ru: "В добавленных строках найдены возможные секреты ({n}):\n{list}\n\nЗакоммиченный ключ или пароль остаётся в истории. Всё равно закоммитить?", ar: "تم العثور على أسرار محتملة في الأسطر المضافة ({n}):\n{list}\n\nيبقى المفتاح أو كلمة المرور في السجل بعد الالتزام. هل تتابع الالتزام؟", es: "Se encontraron posibles secretos en las líneas añadidas ({n}):\n{list}\n\nUna clave o contraseña confirmada queda en el historial. ¿Hacer commit de todos modos?", fr: "Secrets possibles trouvés dans les lignes ajoutées ({n}) :\n{list}\n\nUne clé ou un mot de passe commité reste dans l’historique. Commiter quand même ?", az: "Əlavə edilən sətirlərdə mümkün gizli məlumat tapıldı ({n}):\n{list}\n\nAçar və ya parol commit edilsə tarixçədə qalır. Yenə də commit edilsin?",
  },
  scmDeleteBranch: {
    tr: "Dal sil…", en: "Delete branch…", de: "Branch löschen…", ru: "Удалить ветку…", ar: "حذف فرع…", es: "Eliminar rama…", fr: "Supprimer une branche…", az: "Budağı sil…",
  },
  scmDeleteTag: {
    tr: "Etiket sil…", en: "Delete tag…", de: "Tag löschen…", ru: "Удалить тег…", ar: "حذف وسم…", es: "Eliminar etiqueta…", fr: "Supprimer un tag…", az: "Teqi sil…",
  },
  scmNotMerged: {
    tr: "Bu dal henüz birleştirilmemiş. Yine de silinsin mi?", en: "This branch is not fully merged. Delete it anyway?", de: "Dieser Branch ist nicht vollständig gemergt. Trotzdem löschen?", ru: "Ветка не полностью слита. Всё равно удалить?", ar: "هذا الفرع لم يُدمج بالكامل. هل تحذفه رغم ذلك؟", es: "Esta rama no está totalmente fusionada. ¿Eliminarla igualmente?", fr: "Cette branche n’est pas entièrement fusionnée. La supprimer quand même ?", az: "Bu budaq tam birləşdirilməyib. Yenə də silinsin?",
  },
  scmStash: {
    tr: "Rafa kaldır (stash)…", en: "Stash changes…", de: "Änderungen stashen…", ru: "Спрятать изменения (stash)…", ar: "إخفاء التغييرات (stash)…", es: "Guardar cambios (stash)…", fr: "Mettre de côté (stash)…", az: "Rafa qoy (stash)…",
  },
  scmStashPrompt: {
    tr: "Stash iletisi (isteğe bağlı)", en: "Stash message (optional)", de: "Stash-Nachricht (optional)", ru: "Сообщение stash (необязательно)", ar: "رسالة stash (اختياري)", es: "Mensaje del stash (opcional)", fr: "Message du stash (facultatif)", az: "Stash mesajı (könüllü)",
  },
  scmStashes: {
    tr: "Raf (stash)", en: "Stashes", de: "Stashes", ru: "Stash", ar: "المخبأ (stash)", es: "Stashes", fr: "Stashes", az: "Raf (stash)",
  },
  scmStashApply: {
    tr: "Uygula", en: "Apply", de: "Anwenden", ru: "Применить", ar: "تطبيق", es: "Aplicar", fr: "Appliquer", az: "Tətbiq et",
  },
  scmStashPop: {
    tr: "Uygula ve sil", en: "Pop", de: "Pop", ru: "Применить и удалить", ar: "تطبيق وحذف", es: "Aplicar y eliminar", fr: "Appliquer et supprimer", az: "Tətbiq et və sil",
  },
  scmStashDrop: {
    tr: "Sil", en: "Drop", de: "Verwerfen", ru: "Удалить", ar: "حذف", es: "Eliminar", fr: "Supprimer", az: "Sil",
  },
  scmStashDropConfirm: {
    tr: "Bu raf kaydı silinsin mi?", en: "Drop this stash?", de: "Diesen Stash verwerfen?", ru: "Удалить этот stash?", ar: "حذف هذا المخبأ؟", es: "¿Eliminar este stash?", fr: "Supprimer ce stash ?", az: "Bu raf qeydi silinsin?",
  },
  scmStashDone: {
    tr: "Değişiklikler rafa kaldırıldı", en: "Changes stashed", de: "Änderungen gestasht", ru: "Изменения спрятаны", ar: "تم إخفاء التغييرات", es: "Cambios guardados en stash", fr: "Changements mis de côté", az: "Dəyişikliklər rafa qoyuldu",
  },
  scmUndoCommit: {
    tr: "Son commit'i geri al", en: "Undo last commit", de: "Letzten Commit rückgängig machen", ru: "Отменить последний коммит", ar: "التراجع عن آخر commit", es: "Deshacer último commit", fr: "Annuler le dernier commit", az: "Son commit-i geri al",
  },
  scmUndoConfirm: {
    tr: "Son commit geri alınsın mı? Değişiklikler sahnede kalır, silinmez.", en: "Undo the last commit? Changes stay staged, nothing is deleted.", de: "Letzten Commit rückgängig machen? Änderungen bleiben gestaged.", ru: "Отменить последний коммит? Изменения останутся в индексе.", ar: "التراجع عن آخر commit؟ تبقى التغييرات مُجهَّزة ولا يُحذف شيء.", es: "¿Deshacer el último commit? Los cambios quedan preparados.", fr: "Annuler le dernier commit ? Les changements restent indexés.", az: "Son commit geri alınsın? Dəyişikliklər mərhələdə qalır, silinmir.",
  },
  scmAmend: {
    tr: "Son commit'i düzelt (amend)", en: "Amend last commit", de: "Letzten Commit ändern (amend)", ru: "Изменить последний коммит (amend)", ar: "تعديل آخر commit (amend)", es: "Modificar último commit (amend)", fr: "Modifier le dernier commit (amend)", az: "Son commit-i düzəlt (amend)",
  },
  scmAmendConfirm: {
    tr: "Son commit sahnedeki değişikliklerle (ve yukarıdaki iletiyle) yeniden yazılsın mı? Uzağa gönderilmişse sorun çıkarabilir.", en: "Rewrite the last commit with the staged changes (and the message above)? This can cause trouble if it was already pushed.", de: "Letzten Commit mit gestagten Änderungen (und obiger Nachricht) neu schreiben? Problematisch, wenn bereits gepusht.", ru: "Перезаписать последний коммит с индексом (и сообщением выше)? Это может вызвать проблемы, если он уже отправлен.", ar: "إعادة كتابة آخر commit بالتغييرات المُجهَّزة (والرسالة أعلاه)؟ قد يسبب مشاكل إن كان قد أُرسل.", es: "¿Reescribir el último commit con los cambios preparados (y el mensaje de arriba)? Puede dar problemas si ya se envió.", fr: "Réécrire le dernier commit avec les changements indexés (et le message ci-dessus) ? Risqué s’il est déjà poussé.", az: "Son commit mərhələdəki dəyişikliklərlə (və yuxarıdakı mesajla) yenidən yazılsın? Göndərilibsə problem yarada bilər.",
  },
  scmCommitPush: {
    tr: "Commit ve gönder", en: "Commit & push", de: "Commit & Push", ru: "Коммит и отправка", ar: "Commit وإرسال", es: "Commit y enviar", fr: "Commit et push", az: "Commit və göndər",
  },
  scmDiscardAll: {
    tr: "Tüm değişiklikleri at", en: "Discard all changes", de: "Alle Änderungen verwerfen", ru: "Отменить все изменения", ar: "تجاهل كل التغييرات", es: "Descartar todos los cambios", fr: "Annuler tous les changements", az: "Bütün dəyişiklikləri at",
  },
  scmDiscardAllConfirm: {
    tr: "Tüm değişiklikler geri alınamaz şekilde atılsın mı?", en: "Discard ALL changes? This cannot be undone.", de: "ALLE Änderungen verwerfen? Das kann nicht rückgängig gemacht werden.", ru: "Отменить ВСЕ изменения? Это нельзя вернуть.", ar: "تجاهل كل التغييرات؟ لا يمكن التراجع.", es: "¿Descartar TODOS los cambios? No se puede deshacer.", fr: "Annuler TOUS les changements ? Irréversible.", az: "BÜTÜN dəyişikliklər atılsın? Geri qaytarıla bilməz.",
  },
  scmHooksTitle: {
    tr: "Git kancaları", en: "Git hooks", de: "Git-Hooks", ru: "Git-хуки", ar: "خطافات Git", es: "Hooks de Git", fr: "Hooks Git", az: "Git hook-ları",
  },
  scmHooksNone: {
    tr: "Bu depoda etkin kanca yok.", en: "No active hooks in this repository.", de: "Keine aktiven Hooks in diesem Repository.", ru: "В этом репозитории нет активных хуков.", ar: "لا توجد خطافات نشطة في هذا المستودع.", es: "No hay hooks activos en este repositorio.", fr: "Aucun hook actif dans ce dépôt.", az: "Bu depoda aktiv hook yoxdur.",
  },
  scmHooksNotExec: {
    tr: "çalıştırılabilir değil", en: "not executable", de: "nicht ausführbar", ru: "не исполняемый", ar: "غير قابل للتنفيذ", es: "no ejecutable", fr: "non exécutable", az: "icra olunan deyil",
  },
  scmHooksRun: {
    tr: "Bu kancalar commit, push gibi işlemlerde çalışır. Kancalar depo sahibinin kodudur; yalnız görüntülenir, buradan değiştirilmez.", en: "These hooks run on actions such as commit and push. Hooks are the repository owner's code; they are only shown here, not editable.", de: "Diese Hooks laufen bei Aktionen wie Commit und Push. Hooks sind Code des Repository-Eigentümers; sie werden hier nur angezeigt, nicht bearbeitet.", ru: "Эти хуки запускаются при commit, push и т. п. Хуки — код владельца репозитория; здесь они только показываются, не редактируются.", ar: "تعمل هذه الخطافات عند إجراءات مثل commit وpush. الخطافات شيفرة مالك المستودع؛ تُعرض هنا فقط ولا تُعدَّل.", es: "Estos hooks se ejecutan en acciones como commit y push. Los hooks son código del propietario del repositorio; aquí solo se muestran, no se editan.", fr: "Ces hooks s'exécutent lors d'actions comme commit et push. Ce sont du code du propriétaire du dépôt ; ils sont seulement affichés ici, pas modifiables.", az: "Bu hook-lar commit, push kimi əməliyyatlarda işləyir. Hook-lar depo sahibinin kodudur; burada yalnız göstərilir, dəyişdirilmir.",
  },
  scmHooksBlocked: {
    tr: "Klasör güvenilmediği için kancalar çalıştırılmaz (kısıtlı mod). Güvenmeden önce içeriklerini kendin incele.", en: "The folder is not trusted, so hooks do not run (restricted mode). Review their contents yourself before trusting it.", de: "Der Ordner ist nicht vertrauenswürdig, daher laufen Hooks nicht (eingeschränkter Modus). Prüfe den Inhalt selbst, bevor du vertraust.", ru: "Папка не доверенная, поэтому хуки не запускаются (ограниченный режим). Проверьте их содержимое сами, прежде чем доверять.", ar: "المجلد غير موثوق لذا لا تعمل الخطافات (وضع مقيّد). راجع محتواها بنفسك قبل الوثوق.", es: "La carpeta no es de confianza, así que los hooks no se ejecutan (modo restringido). Revisa su contenido tú mismo antes de confiar.", fr: "Le dossier n'est pas approuvé, donc les hooks ne s'exécutent pas (mode restreint). Vérifie leur contenu toi-même avant d'approuver.", az: "Qovluq etibarlı deyil, ona görə hook-lar işləmir (məhdud rejim). Etibar etməzdən əvvəl məzmunu özün yoxla.",
  },
  scmPrFileList: {
    tr: "Değişen dosyalar", en: "Changed files", de: "Geänderte Dateien", ru: "Изменённые файлы", ar: "الملفات المتغيرة", es: "Archivos modificados", fr: "Fichiers modifiés", az: "Dəyişən fayllar",
  },
  scmStashFile: {
    tr: "Yalnız bu dosyayı stash'e al", en: "Stash only this file", de: "Nur diese Datei stashen", ru: "Убрать в stash только этот файл", ar: "تخزين هذا الملف فقط (stash)", es: "Guardar solo este archivo en stash", fr: "Mettre seulement ce fichier en stash", az: "Yalnız bu faylı stash-ə at",
  },
  scmReleaseDraft: {
    tr: "Sürüm notu taslağını kopyala", en: "Copy release notes draft", de: "Release-Notes-Entwurf kopieren", ru: "Копировать черновик заметок о выпуске", ar: "نسخ مسودة ملاحظات الإصدار", es: "Copiar borrador de notas de versión", fr: "Copier le brouillon des notes de version", az: "Buraxılış qeydləri qaralamasını kopyala",
  },
  scmReleaseDraftNone: {
    tr: "Taslak üretilemedi (son etiketten beri commit yok ya da pano kullanılamıyor).", en: "Could not create a draft (no commits since the last tag, or the clipboard is unavailable).", de: "Entwurf nicht möglich (keine Commits seit dem letzten Tag oder Zwischenablage nicht verfügbar).", ru: "Не удалось создать черновик (нет коммитов после последнего тега или буфер обмена недоступен).", ar: "تعذّر إنشاء المسودة (لا توجد إيداعات منذ آخر وسم أو الحافظة غير متاحة).", es: "No se pudo crear el borrador (sin commits desde la última etiqueta o portapapeles no disponible).", fr: "Brouillon impossible (aucun commit depuis le dernier tag ou presse-papiers indisponible).", az: "Qaralama yaradıla bilmədi (son etiketdən sonra commit yoxdur və ya mübadilə buferi əlçatmazdır).",
  },
  scmReleaseDraftDone: {
    tr: "Taslak panoya kopyalandı ({n} commit, son etiket: {tag}). Yayınlamadan önce gözden geçir.", en: "Draft copied to the clipboard ({n} commits, last tag: {tag}). Review it before publishing.", de: "Entwurf kopiert ({n} Commits, letzter Tag: {tag}). Vor dem Veröffentlichen prüfen.", ru: "Черновик скопирован ({n} коммитов, последний тег: {tag}). Проверьте перед публикацией.", ar: "تم نسخ المسودة ({n} إيداعًا، آخر وسم: {tag}). راجعها قبل النشر.", es: "Borrador copiado ({n} commits, última etiqueta: {tag}). Revísalo antes de publicar.", fr: "Brouillon copié ({n} commits, dernier tag : {tag}). Relis-le avant de publier.", az: "Qaralama kopyalandı ({n} commit, son etiket: {tag}). Dərc etməzdən əvvəl yoxla.",
  },
  scmIssueTitle: {
    tr: "Issue'lar", en: "Issues", de: "Issues", ru: "Задачи (issues)", ar: "القضايا (Issues)", es: "Issues", fr: "Tickets (issues)", az: "Issue-lar",
  },
  scmIssueConnect: {
    tr: "Issue listesi için GitHub'a bağlan.", en: "Connect to GitHub to list issues.", de: "Für die Issue-Liste mit GitHub verbinden.", ru: "Подключитесь к GitHub, чтобы увидеть задачи.", ar: "اتصل بـ GitHub لعرض القضايا.", es: "Conéctate a GitHub para ver los issues.", fr: "Connecte-toi à GitHub pour lister les tickets.", az: "Issue siyahısı üçün GitHub-a qoşul.",
  },
  scmIssueRefresh: {
    tr: "Yenile", en: "Refresh", de: "Aktualisieren", ru: "Обновить", ar: "تحديث", es: "Actualizar", fr: "Actualiser", az: "Yenilə",
  },
  scmIssueFail: {
    tr: "Issue'lar alınamadı.", en: "Could not load issues.", de: "Issues konnten nicht geladen werden.", ru: "Не удалось загрузить задачи.", ar: "تعذّر تحميل القضايا.", es: "No se pudieron cargar los issues.", fr: "Impossible de charger les tickets.", az: "Issue-lar yüklənə bilmədi.",
  },
  scmIssueNone: {
    tr: "Açık issue yok.", en: "No open issues.", de: "Keine offenen Issues.", ru: "Нет открытых задач.", ar: "لا توجد قضايا مفتوحة.", es: "No hay issues abiertos.", fr: "Aucun ticket ouvert.", az: "Açıq issue yoxdur.",
  },
  scmIssueBranch: {
    tr: "Bu issue için dal aç", en: "Create a branch for this issue", de: "Branch für dieses Issue erstellen", ru: "Создать ветку для этой задачи", ar: "إنشاء فرع لهذه القضية", es: "Crear una rama para este issue", fr: "Créer une branche pour ce ticket", az: "Bu issue üçün branch yarat",
  },
  scmSmTitle: {
    tr: "Alt modüller ve LFS", en: "Submodules and LFS", de: "Submodule und LFS", ru: "Подмодули и LFS", ar: "الوحدات الفرعية وLFS", es: "Submódulos y LFS", fr: "Sous-modules et LFS", az: "Alt modullar və LFS",
  },
  scmSmNone: {
    tr: "Bu depoda alt modül ya da LFS kalıbı yok.", en: "This repository has no submodules or LFS patterns.", de: "Dieses Repository hat keine Submodule oder LFS-Muster.", ru: "В этом репозитории нет подмодулей и шаблонов LFS.", ar: "لا توجد وحدات فرعية أو أنماط LFS في هذا المستودع.", es: "Este repositorio no tiene submódulos ni patrones LFS.", fr: "Ce dépôt n'a ni sous-modules ni motifs LFS.", az: "Bu anbarda alt modul və ya LFS şablonu yoxdur.",
  },
  scmSmOk: {
    tr: "güncel", en: "up to date", de: "aktuell", ru: "актуален", ar: "محدّث", es: "al día", fr: "à jour", az: "güncel",
  },
  scmSmUninit: {
    tr: "başlatılmadı", en: "not initialized", de: "nicht initialisiert", ru: "не инициализирован", ar: "غير مهيأ", es: "sin inicializar", fr: "non initialisé", az: "başladılmayıb",
  },
  scmSmModified: {
    tr: "farklı sürümde", en: "different commit", de: "anderer Commit", ru: "другой коммит", ar: "إيداع مختلف", es: "otro commit", fr: "autre commit", az: "fərqli commit",
  },
  scmSmConflict: {
    tr: "çakışma", en: "conflict", de: "Konflikt", ru: "конфликт", ar: "تعارض", es: "conflicto", fr: "conflit", az: "konflikt",
  },
  scmSmHintInit: {
    tr: "Başlatmak için terminalde: git submodule update --init", en: "To initialize, run in the terminal: git submodule update --init", de: "Zum Initialisieren im Terminal: git submodule update --init", ru: "Для инициализации выполните в терминале: git submodule update --init", ar: "للتهيئة نفّذ في الطرفية: git submodule update --init", es: "Para inicializar, ejecuta en la terminal: git submodule update --init", fr: "Pour initialiser, exécute dans le terminal : git submodule update --init", az: "Başlatmaq üçün terminalda: git submodule update --init",
  },
  scmLfsTitle: {
    tr: "Git LFS kalıpları: {n}", en: "Git LFS patterns: {n}", de: "Git-LFS-Muster: {n}", ru: "Шаблонов Git LFS: {n}", ar: "أنماط Git LFS: {n}", es: "Patrones de Git LFS: {n}", fr: "Motifs Git LFS : {n}", az: "Git LFS şablonları: {n}",
  },
  scmLfsMissing: {
    tr: "Git LFS bu bilgisayarda kurulu görünmüyor; büyük dosyalar yalnız işaretçi olarak inebilir.", en: "Git LFS does not seem to be installed here; large files may download only as pointers.", de: "Git LFS scheint hier nicht installiert zu sein; große Dateien werden evtl. nur als Zeiger geladen.", ru: "Git LFS, похоже, не установлен; большие файлы могут загрузиться только как указатели.", ar: "يبدو أن Git LFS غير مثبّت هنا؛ قد تُنزَّل الملفات الكبيرة كمؤشرات فقط.", es: "Git LFS no parece estar instalado; los archivos grandes podrían descargarse solo como punteros.", fr: "Git LFS ne semble pas installé ; les gros fichiers peuvent n'être téléchargés que sous forme de pointeurs.", az: "Git LFS burada quraşdırılmayıb; böyük fayllar yalnız göstərici kimi yüklənə bilər.",
  },
  scmBranchDeletedRestore: {
    tr: "Dal silindi. Geri getirmek için {sha} commit'inden yeni dal aç ({n}).", en: "Branch deleted. To restore it, create a new branch from commit {sha} ({n}).", de: "Branch gelöscht. Zum Wiederherstellen einen neuen Branch aus Commit {sha} erstellen ({n}).", ru: "Ветка удалена. Чтобы восстановить, создайте новую ветку из коммита {sha} ({n}).", ar: "تم حذف الفرع. لاستعادته أنشئ فرعًا جديدًا من الالتزام {sha} ({n}).", es: "Rama eliminada. Para restaurarla, crea una rama nueva desde el commit {sha} ({n}).", fr: "Branche supprimée. Pour la restaurer, crée une nouvelle branche depuis le commit {sha} ({n}).", az: "Budaq silindi. Bərpa etmək üçün {sha} commit-indən yeni budaq yarat ({n}).",
  },
  scmBranchDeleted: {
    tr: "Dal silindi", en: "Branch deleted", de: "Branch gelöscht", ru: "Ветка удалена", ar: "تم حذف الفرع", es: "Rama eliminada", fr: "Branche supprimée", az: "Budaq silindi",
  },
  scmFiles: {
    tr: "Dosyalar", en: "Files", de: "Dateien", ru: "Файлы", ar: "الملفات", es: "Archivos", fr: "Fichiers", az: "Fayllar",
  },
  scmBranchTip: {
    tr: "Dal veya etiket seç", en: "Select a branch or tag", de: "Branch oder Tag auswählen", ru: "Выбрать ветку или тег", ar: "اختر فرعاً أو وسماً", es: "Seleccionar rama o etiqueta", fr: "Sélectionner une branche ou un tag", az: "Budaq və ya teq seç",
  },
  scmSyncTip: {
    tr: "Eşzamanla (çek ve gönder)", en: "Synchronize (pull and push)", de: "Synchronisieren (Pull und Push)", ru: "Синхронизировать (pull и push)", ar: "مزامنة (سحب وإرسال)", es: "Sincronizar (pull y push)", fr: "Synchroniser (pull et push)", az: "Sinxronlaşdır (çək və göndər)",
  },
  scmRefreshTip: {
    tr: "Yenile", en: "Refresh", de: "Aktualisieren", ru: "Обновить", ar: "تحديث", es: "Actualizar", fr: "Actualiser", az: "Yenilə",
  },
  scmCollapse: {
    tr: "Daralt/Genişlet", en: "Collapse/Expand", de: "Ein-/Ausklappen", ru: "Свернуть/развернуть", ar: "طي/توسيع", es: "Contraer/Expandir", fr: "Réduire/Développer", az: "Yığ/Genişlət",
  },
  scmChecked: {
    tr: "{n} dalına geçildi", en: "Switched to {n}", de: "Zu {n} gewechselt", ru: "Переключено на {n}", ar: "تم التبديل إلى {n}", es: "Cambiado a {n}", fr: "Basculé vers {n}", az: "{n} budağına keçildi",
  },
  bpError: {
    tr: "Dal listesi alınamadı. Uygulamayı kapatıp yeniden başlat (güncelleme sonrası gerekir); sürerse klasörün bir Git deposu olduğundan emin ol.", en: "Could not load the branch list. Quit and restart the app (needed after an update); if it persists, make sure the folder is a Git repository.", de: "Branch-Liste konnte nicht geladen werden. App beenden und neu starten (nach einem Update nötig); falls es bleibt, prüfen, ob der Ordner ein Git-Repository ist.", ru: "Не удалось загрузить список веток. Закройте и перезапустите приложение (нужно после обновления); если не помогло, убедитесь, что папка — Git-репозиторий.", ar: "تعذّر تحميل قائمة الفروع. أغلق التطبيق وأعد تشغيله (مطلوب بعد التحديث)؛ وإن استمر الأمر فتأكد أن المجلد مستودع Git.", es: "No se pudo cargar la lista de ramas. Cierra y reinicia la app (necesario tras una actualización); si persiste, comprueba que la carpeta sea un repositorio Git.", fr: "Impossible de charger la liste des branches. Quittez et relancez l’application (nécessaire après une mise à jour) ; si cela persiste, vérifiez que le dossier est un dépôt Git.", az: "Budaq siyahısı yüklənmədi. Tətbiqi bağlayıb yenidən başlat (yeniləmədən sonra lazımdır); davam edərsə qovluğun Git deposu olduğunu yoxla.",
  },
  scmLnCol: {
    tr: "Sat {l}, Süt {c}", en: "Ln {l}, Col {c}", de: "Z {l}, Sp {c}", ru: "Стр {l}, Стб {c}", ar: "س {l}، ع {c}", es: "Ln {l}, Col {c}", fr: "Ln {l}, Col {c}", az: "Sət {l}, Süt {c}",
  },
  scmEolTip: {
    tr: "Satır sonunu {k} yap", en: "Convert line endings to {k}", de: "Zeilenenden in {k} umwandeln", ru: "Преобразовать окончания строк в {k}", ar: "تحويل نهايات الأسطر إلى {k}", es: "Convertir finales de línea a {k}", fr: "Convertir les fins de ligne en {k}", az: "Sətir sonlarını {k} et",
  },
  scmBlameNew: {
    tr: "Kaydedilmemiş / yeni satır", en: "Uncommitted / new line", de: "Nicht committet / neue Zeile", ru: "Не закоммичено / новая строка", ar: "غير مُودَع / سطر جديد", es: "Sin confirmar / línea nueva", fr: "Non validé / nouvelle ligne", az: "Commit edilməyib / yeni sətir",
  },
  scmBlameTip: {
    tr: "{h} · {a} · {d}\n{s}\n(Karmayı kopyalamak için tıkla)", en: "{h} · {a} · {d}\n{s}\n(Click to copy the hash)", de: "{h} · {a} · {d}\n{s}\n(Zum Kopieren des Hashs klicken)", ru: "{h} · {a} · {d}\n{s}\n(Нажмите, чтобы скопировать хеш)", ar: "{h} · {a} · {d}\n{s}\n(انقر لنسخ المعرّف)", es: "{h} · {a} · {d}\n{s}\n(Haz clic para copiar el hash)", fr: "{h} · {a} · {d}\n{s}\n(Cliquez pour copier le hash)", az: "{h} · {a} · {d}\n{s}\n(Heşi kopyalamaq üçün klikləyin)",
  },
  edPinTab: {
    tr: "Sekmeyi sabitle", en: "Pin tab", de: "Tab anheften", ru: "Закрепить вкладку", ar: "تثبيت علامة التبويب", es: "Fijar pestaña", fr: "Épingler l’onglet", az: "Sekməni sabitlə",
  },
  edUnpinTab: {
    tr: "Sabitlemeyi kaldır (kapatılabilir olur)", en: "Unpin tab (makes it closable)", de: "Tab lösen (kann dann geschlossen werden)", ru: "Открепить вкладку (её можно будет закрыть)", ar: "إلغاء التثبيت (يمكن إغلاقها بعد ذلك)", es: "Desfijar pestaña (se podrá cerrar)", fr: "Désépingler l’onglet (il pourra être fermé)", az: "Sabitləməni ləğv et (bağlana bilər)",
  },
  scmStashEmpty: {
    tr: "Bu stash dosya içermiyor.", en: "This stash has no files.", de: "Dieser Stash enthält keine Dateien.", ru: "В этом stash нет файлов.", ar: "لا يحتوي هذا الـ stash على ملفات.", es: "Este stash no tiene archivos.", fr: "Ce stash ne contient aucun fichier.", az: "Bu stash fayl ehtiva etmir.",
  },
  scmLoading: {
    tr: "Yükleniyor...", en: "Loading...", de: "Wird geladen...", ru: "Загрузка...", ar: "جارٍ التحميل...", es: "Cargando...", fr: "Chargement...", az: "Yüklənir...",
  },
  scmFileHistory: {
    tr: "Geçmiş: {n}", en: "History: {n}", de: "Verlauf: {n}", ru: "История: {n}", ar: "السجل: {n}", es: "Historial: {n}", fr: "Historique : {n}", az: "Tarixçə: {n}",
  },
  scmFileHistoryClose: {
    tr: "Dosya geçmişini kapat", en: "Close file history", de: "Dateiverlauf schließen", ru: "Закрыть историю файла", ar: "إغلاق سجل الملف", es: "Cerrar historial del archivo", fr: "Fermer l’historique du fichier", az: "Fayl tarixçəsini bağla",
  },
  scmFileHistoryNone: {
    tr: "Bu dosya için commit bulunamadı.", en: "No commits found for this file.", de: "Keine Commits für diese Datei gefunden.", ru: "Для этого файла коммитов не найдено.", ar: "لم يتم العثور على commits لهذا الملف.", es: "No se encontraron commits para este archivo.", fr: "Aucun commit trouvé pour ce fichier.", az: "Bu fayl üçün commit tapılmadı.",
  },
  expFileHistory: {
    tr: "Dosya geçmişini göster", en: "Show file history", de: "Dateiverlauf anzeigen", ru: "Показать историю файла", ar: "عرض سجل الملف", es: "Mostrar historial del archivo", fr: "Afficher l’historique du fichier", az: "Fayl tarixçəsini göstər",
  },
  expImport: {
    tr: "İçeri aktar…", en: "Import…", de: "Importieren…", ru: "Импортировать…", ar: "استيراد…", es: "Importar…", fr: "Importer…", az: "İdxal et…",
  },
  expImportDone: {
    tr: "{n} öğe içeri aktarıldı, {s} atlandı (var olan, sembolik bağ ya da gizli dosya).", en: "{n} items imported, {s} skipped (existing, symbolic link or secret file).", de: "{n} Elemente importiert, {s} übersprungen (vorhanden, symbolischer Link oder geheime Datei).", ru: "Импортировано элементов: {n}, пропущено: {s} (существующие, символические ссылки или секретные файлы).", ar: "تم استيراد {n} عنصرًا، وتخطي {s} (موجود أو رابط رمزي أو ملف سري).", es: "{n} elementos importados, {s} omitidos (existentes, enlaces simbólicos o archivos secretos).", fr: "{n} éléments importés, {s} ignorés (existants, liens symboliques ou fichiers secrets).", az: "{n} element idxal edildi, {s} atlandı (mövcud, simvolik keçid və ya gizli fayl).",
  },
  expImportFail: {
    tr: "İçeri aktarılamadı: {e}", en: "Import failed: {e}", de: "Import fehlgeschlagen: {e}", ru: "Не удалось импортировать: {e}", ar: "فشل الاستيراد: {e}", es: "Error al importar: {e}", fr: "Échec de l’importation : {e}", az: "İdxal alınmadı: {e}",
  },
  expZip: {
    tr: "Zip'le", en: "Compress to ZIP", de: "Als ZIP komprimieren", ru: "Сжать в ZIP", ar: "ضغط إلى ZIP", es: "Comprimir en ZIP", fr: "Compresser en ZIP", az: "ZIP-ə sıx",
  },
  expUnzip: {
    tr: "Zip'i çıkar", en: "Extract ZIP", de: "ZIP entpacken", ru: "Распаковать ZIP", ar: "استخراج ZIP", es: "Extraer ZIP", fr: "Extraire le ZIP", az: "ZIP-i aç",
  },
  expZipDone: {
    tr: "Zip oluşturuldu: {n} dosya, {s} atlandı (sembolik bağ ya da gizli dosya).", en: "ZIP created: {n} files, {s} skipped (symbolic link or secret file).", de: "ZIP erstellt: {n} Dateien, {s} übersprungen (symbolischer Link oder geheime Datei).", ru: "ZIP создан: файлов {n}, пропущено {s} (символические ссылки или секретные файлы).", ar: "تم إنشاء ZIP: {n} ملفًا، وتخطي {s} (رابط رمزي أو ملف سري).", es: "ZIP creado: {n} archivos, {s} omitidos (enlace simbólico o archivo secreto).", fr: "ZIP créé : {n} fichiers, {s} ignorés (lien symbolique ou fichier secret).", az: "ZIP yaradıldı: {n} fayl, {s} atlandı (simvolik keçid və ya gizli fayl).",
  },
  expZipFail: {
    tr: "Zip oluşturulamadı: {e}", en: "Could not create ZIP: {e}", de: "ZIP konnte nicht erstellt werden: {e}", ru: "Не удалось создать ZIP: {e}", ar: "تعذّر إنشاء ZIP: {e}", es: "No se pudo crear el ZIP: {e}", fr: "Impossible de créer le ZIP : {e}", az: "ZIP yaradıla bilmədi: {e}",
  },
  expUnzipDone: {
    tr: "Zip çıkarıldı: {n} dosya, {s} atlandı (sembolik bağ).", en: "ZIP extracted: {n} files, {s} skipped (symbolic link).", de: "ZIP entpackt: {n} Dateien, {s} übersprungen (symbolischer Link).", ru: "ZIP распакован: файлов {n}, пропущено {s} (символические ссылки).", ar: "تم استخراج ZIP: {n} ملفًا، وتخطي {s} (رابط رمزي).", es: "ZIP extraído: {n} archivos, {s} omitidos (enlace simbólico).", fr: "ZIP extrait : {n} fichiers, {s} ignorés (lien symbolique).", az: "ZIP açıldı: {n} fayl, {s} atlandı (simvolik keçid).",
  },
  expUnzipFail: {
    tr: "Zip çıkarılamadı: {e}", en: "Could not extract ZIP: {e}", de: "ZIP konnte nicht entpackt werden: {e}", ru: "Не удалось распаковать ZIP: {e}", ar: "تعذّر استخراج ZIP: {e}", es: "No se pudo extraer el ZIP: {e}", fr: "Impossible d’extraire le ZIP : {e}", az: "ZIP açıla bilmədi: {e}",
  },
  cmdBookmarks: {
    tr: "Yer imleri…", en: "Bookmarks…", de: "Lesezeichen…", ru: "Закладки…", ar: "الإشارات المرجعية…", es: "Marcadores…", fr: "Signets…", az: "Əlfəcinlər…",
  },
  cpBookmarksNone: {
    tr: "Yer imi yok. Satıra Ctrl+Alt+K ile ekle.", en: "No bookmarks. Add one to a line with Ctrl+Alt+K.", de: "Keine Lesezeichen. Mit Strg+Alt+K zu einer Zeile hinzufügen.", ru: "Закладок нет. Добавьте на строку через Ctrl+Alt+K.", ar: "لا توجد إشارات. أضف واحدة إلى سطر بـ Ctrl+Alt+K.", es: "Sin marcadores. Añade uno a una línea con Ctrl+Alt+K.", fr: "Aucun signet. Ajoutez-en un à une ligne avec Ctrl+Alt+K.", az: "Əlfəcin yoxdur. Sətrə Ctrl+Alt+K ilə əlavə et.",
  },
  edCollabPeers: {
    tr: "Odada {n} kişi daha", en: "{n} more in the room", de: "{n} weitere im Raum", ru: "Ещё {n} в комнате", ar: "{n} آخرون في الغرفة", es: "{n} más en la sala", fr: "{n} autres dans la salle", az: "Otaqda daha {n} nəfər",
  },
  taskItemUnsafe: {
    tr: "Görev çalıştırılmadı: yol kabuk için özel karakter içeriyor (tırnak, $, &, ; vb.) ya da iptal edildi.", en: "Task did not run: the path contains shell-special characters (quotes, $, &, ; etc.) or it was cancelled.", de: "Aufgabe nicht ausgeführt: Der Pfad enthält Shell-Sonderzeichen (Anführungszeichen, $, &, ; usw.) oder wurde abgebrochen.", ru: "Задача не запущена: путь содержит специальные символы оболочки (кавычки, $, &, ; и т. д.) или запуск отменён.", ar: "لم تُنفَّذ المهمة: المسار يحتوي أحرفًا خاصة بالصدفة (علامات اقتباس، $، &، ; إلخ) أو أُلغيت.", es: "La tarea no se ejecutó: la ruta contiene caracteres especiales del shell (comillas, $, &, ; etc.) o se canceló.", fr: "Tâche non exécutée : le chemin contient des caractères spéciaux du shell (guillemets, $, &, ; etc.) ou elle a été annulée.", az: "Tapşırıq icra olunmadı: yolda shell üçün xüsusi simvollar (dırnaq, $, &, ; və s.) var və ya ləğv edildi.",
  },
  scmSelected: {
    tr: "({n} seçili)", en: "({n} selected)", de: "({n} ausgewählt)", ru: "(выбрано {n})", ar: "({n} محدد)", es: "({n} seleccionados)", fr: "({n} sélectionnés)", az: "({n} seçilib)",
  },
  aiCompReady: {
    tr: "AI kod tamamlama hazır (Tab ile kabul)", en: "AI code completion ready (Tab to accept)", de: "KI-Vervollständigung bereit (Tab zum Übernehmen)", ru: "ИИ-автодополнение готово (Tab — принять)", ar: "إكمال الذكاء الاصطناعي جاهز (Tab للقبول)", es: "Autocompletado con IA listo (Tab para aceptar)", fr: "Complétion IA prête (Tab pour accepter)", az: "AI tamamlama hazırdır (qəbul üçün Tab)",
  },
  aiCompBusy: {
    tr: "AI öneri hazırlıyor…", en: "AI is preparing a suggestion…", de: "KI bereitet einen Vorschlag vor…", ru: "ИИ готовит подсказку…", ar: "الذكاء الاصطناعي يُحضّر اقتراحاً…", es: "La IA está preparando una sugerencia…", fr: "L’IA prépare une suggestion…", az: "AI təklif hazırlayır…",
  },
  aiCompUnavailable: {
    tr: "AI kod tamamlama kullanılamıyor: Ollama çalışmıyor veya qwen2.5-coder:7b kurulu değil", en: "AI completion unavailable: Ollama is not running or qwen2.5-coder:7b is not installed", de: "KI-Vervollständigung nicht verfügbar: Ollama läuft nicht oder qwen2.5-coder:7b fehlt", ru: "ИИ-автодополнение недоступно: Ollama не запущен или нет qwen2.5-coder:7b", ar: "إكمال الذكاء الاصطناعي غير متاح: Ollama لا يعمل أو qwen2.5-coder:7b غير مثبّت", es: "Autocompletado con IA no disponible: Ollama no está activo o falta qwen2.5-coder:7b", fr: "Complétion IA indisponible : Ollama inactif ou qwen2.5-coder:7b absent", az: "AI tamamlama mövcud deyil: Ollama işləmir və ya qwen2.5-coder:7b yoxdur",
  },
  histTip: {
    tr: "Commit geçmişi", en: "Commit history", de: "Commit-Verlauf", ru: "История коммитов", ar: "سجل الإيداعات", es: "Historial de commits", fr: "Historique des commits", az: "Commit tarixçəsi",
  },
  histTitle: {
    tr: "Commit geçmişi", en: "Commit history", de: "Commit-Verlauf", ru: "История коммитов", ar: "سجل الإيداعات", es: "Historial de commits", fr: "Historique des commits", az: "Commit tarixçəsi",
  },
  histEmpty: {
    tr: "Bu depoda henüz commit yok.", en: "No commits in this repository yet.", de: "In diesem Repository gibt es noch keine Commits.", ru: "В этом репозитории пока нет коммитов.", ar: "لا توجد إيداعات في هذا المستودع بعد.", es: "Aún no hay commits en este repositorio.", fr: "Aucun commit dans ce dépôt pour l'instant.", az: "Bu depoda hələ commit yoxdur.",
  },
  histError: {
    tr: "Geçmiş okunamadı.", en: "Could not read the history.", de: "Der Verlauf konnte nicht gelesen werden.", ru: "Не удалось прочитать историю.", ar: "تعذّرت قراءة السجل.", es: "No se pudo leer el historial.", fr: "Impossible de lire l'historique.", az: "Tarixçəni oxumaq mümkün olmadı.",
  },
  histLocalOnly: {
    tr: "Yalnız yerel depo (uzak bağlantı yok)", en: "Local repository only (no remote)", de: "Nur lokales Repository (kein Remote)", ru: "Только локальный репозиторий (нет remote)", ar: "مستودع محلي فقط (لا يوجد مستودع بعيد)", es: "Solo repositorio local (sin remoto)", fr: "Dépôt local uniquement (pas de remote)", az: "Yalnız lokal depo (uzaq bağlantı yoxdur)",
  },
  histRemoteSet: {
    tr: "Uzak depo bağlı", en: "Remote connected", de: "Remote verbunden", ru: "Remote подключён", ar: "المستودع البعيد متصل", es: "Remoto conectado", fr: "Remote connecté", az: "Uzaq depo qoşulub",
  },
  histOpenRepo: {
    tr: "GitHub'da aç", en: "Open on GitHub", de: "Auf GitHub öffnen", ru: "Открыть на GitHub", ar: "فتح على GitHub", es: "Abrir en GitHub", fr: "Ouvrir sur GitHub", az: "GitHub-da aç",
  },
  histOpenPanel: {
    tr: "Git panelinde aç", en: "Open in Git panel", de: "Im Git-Panel öffnen", ru: "Открыть в панели Git", ar: "فتح في لوحة Git", es: "Abrir en el panel de Git", fr: "Ouvrir dans le panneau Git", az: "Git panelində aç",
  },
  histRefresh: {
    tr: "Yenile", en: "Refresh", de: "Aktualisieren", ru: "Обновить", ar: "تحديث", es: "Actualizar", fr: "Actualiser", az: "Yenilə",
  },
  histLoading: {
    tr: "Yükleniyor…", en: "Loading…", de: "Wird geladen…", ru: "Загрузка…", ar: "جارٍ التحميل…", es: "Cargando…", fr: "Chargement…", az: "Yüklənir…",
  },
  histClosePanel: {
    tr: "Git panelini kapat", en: "Close Git panel", de: "Git-Panel schließen", ru: "Закрыть панель Git", ar: "إغلاق لوحة Git", es: "Cerrar el panel de Git", fr: "Fermer le panneau Git", az: "Git panelini bağla",
  },
  histLastCommit: {
    tr: "Son commit", en: "Last commit", de: "Letzter Commit", ru: "Последний коммит", ar: "آخر إيداع", es: "Último commit", fr: "Dernier commit", az: "Son commit",
  },
  histAddedTip: {
    tr: "{n} satır eklendi", en: "{n} lines added", de: "{n} Zeilen hinzugefügt", ru: "Добавлено строк: {n}", ar: "تمت إضافة {n} سطر", es: "{n} líneas añadidas", fr: "{n} lignes ajoutées", az: "{n} sətir əlavə edildi",
  },
  histDeletedTip: {
    tr: "{n} satır silindi", en: "{n} lines deleted", de: "{n} Zeilen gelöscht", ru: "Удалено строк: {n}", ar: "تم حذف {n} سطر", es: "{n} líneas eliminadas", fr: "{n} lignes supprimées", az: "{n} sətir silindi",
  },
  histFilesTip: {
    tr: "{n} dosya değişti", en: "{n} files changed", de: "{n} Dateien geändert", ru: "Изменено файлов: {n}", ar: "تم تغيير {n} ملف", es: "{n} archivos modificados", fr: "{n} fichiers modifiés", az: "{n} fayl dəyişdi",
  },
  histCardCopy: {
    tr: "Karmayı kopyala", en: "Copy hash", de: "Hash kopieren", ru: "Копировать хеш", ar: "نسخ المعرّف", es: "Copiar hash", fr: "Copier le hash", az: "Hash-i kopyala",
  },
  stFormatter: {
    tr: "Biçimlendirici: Prettier · belgeyi biçimlendir (Shift+Alt+F)", en: "Formatter: Prettier · format document (Shift+Alt+F)", de: "Formatierer: Prettier · Dokument formatieren (Shift+Alt+F)", ru: "Форматтер: Prettier · форматировать документ (Shift+Alt+F)", ar: "المنسّق: Prettier · تنسيق المستند (Shift+Alt+F)", es: "Formateador: Prettier · formatear documento (Shift+Alt+F)", fr: "Formateur : Prettier · formater le document (Shift+Alt+F)", az: "Formatlayıcı: Prettier · sənədi formatla (Shift+Alt+F)",
  },
  stFmtClean: {
    tr: "Zaten biçimli", en: "Already formatted", de: "Bereits formatiert", ru: "Уже отформатировано", ar: "منسّق بالفعل", es: "Ya está formateado", fr: "Déjà formaté", az: "Artıq formatlanıb",
  },
  stFmtDoneN: {
    tr: "Biçimlendirildi · {n} satır", en: "Formatted · {n} lines", de: "Formatiert · {n} Zeilen", ru: "Отформатировано · строк: {n}", ar: "تم التنسيق · {n} سطر", es: "Formateado · {n} líneas", fr: "Formaté · {n} lignes", az: "Formatlandı · {n} sətir",
  },
  stFmtErrLine: {
    tr: "Sözdizimi hatası · satır {n} (tıkla: git)", en: "Syntax error · line {n} (click to go)", de: "Syntaxfehler · Zeile {n} (Klick: hin)", ru: "Синтаксическая ошибка · строка {n} (клик: перейти)", ar: "خطأ في الصياغة · السطر {n} (انقر للانتقال)", es: "Error de sintaxis · línea {n} (clic: ir)", fr: "Erreur de syntaxe · ligne {n} (clic : aller)", az: "Sintaksis xətası · sətir {n} (klik: get)",
  },
  stFmtTimeout: {
    tr: "Zaman aşımı; dosya olduğu gibi kaldı", en: "Timed out; the file was left as is", de: "Zeitüberschreitung; Datei unverändert", ru: "Тайм-аут; файл не изменён", ar: "انتهت المهلة؛ تُرك الملف كما هو", es: "Tiempo agotado; el archivo no cambió", fr: "Délai dépassé ; fichier laissé tel quel", az: "Vaxt aşımı; fayl olduğu kimi qaldı",
  },
  stFmtErrShort: {
    tr: "Biçimlendirilemedi", en: "Could not format", de: "Formatierung fehlgeschlagen", ru: "Не удалось отформатировать", ar: "تعذّر التنسيق", es: "No se pudo formatear", fr: "Formatage impossible", az: "Formatlamaq alınmadı",
  },
  stFmtOff: {
    tr: "Kayıtta biçimlendirme kapalı", en: "Format on save is off", de: "Formatieren beim Speichern ist aus", ru: "Форматирование при сохранении выключено", ar: "التنسيق عند الحفظ متوقف", es: "Formatear al guardar está desactivado", fr: "Le formatage à l’enregistrement est désactivé", az: "Saxlayarkən formatlama söndürülüb",
  },
  stFmtBusy: {
    tr: "Biçimlendiriliyor…", en: "Formatting…", de: "Wird formatiert …", ru: "Форматирование…", ar: "جارٍ التنسيق…", es: "Formateando…", fr: "Formatage…", az: "Formatlanır…",
  },
  stFmtDone: {
    tr: "Biçimlendirildi", en: "Formatted", de: "Formatiert", ru: "Отформатировано", ar: "تم التنسيق", es: "Formateado", fr: "Formaté", az: "Formatlandı",
  },
  stFmtError: {
    tr: "Biçimlendirilemedi (sözdizimi hatası ya da zaman aşımı); dosya olduğu gibi bırakıldı", en: "Could not format (syntax error or timeout); the file was left as is", de: "Formatieren nicht möglich (Syntaxfehler oder Zeitüberschreitung); Datei unverändert gelassen", ru: "Не удалось отформатировать (синтаксическая ошибка или тайм-аут); файл оставлен без изменений", ar: "تعذّر التنسيق (خطأ في الصياغة أو انتهت المهلة)؛ تُرك الملف كما هو", es: "No se pudo formatear (error de sintaxis o tiempo agotado); el archivo se dejó como estaba", fr: "Formatage impossible (erreur de syntaxe ou délai dépassé) ; le fichier est laissé tel quel", az: "Formatlamaq alınmadı (sintaksis xətası və ya vaxt aşımı); fayl olduğu kimi saxlanıldı",
  },
  stFmtNow: {
    tr: "Şimdi biçimlendir", en: "Format now", de: "Jetzt formatieren", ru: "Форматировать сейчас", ar: "تنسيق الآن", es: "Formatear ahora", fr: "Formater maintenant", az: "İndi formatla",
  },
  stFmtSettings: {
    tr: "Biçimlendirme ayarları", en: "Format settings", de: "Formatierungseinstellungen", ru: "Настройки форматирования", ar: "إعدادات التنسيق", es: "Ajustes de formato", fr: "Réglages de formatage", az: "Formatlama ayarları",
  },
  histChangedFiles: {
    tr: "Değişen dosyalar", en: "Changed files", de: "Geänderte Dateien", ru: "Изменённые файлы", ar: "الملفات المتغيرة", es: "Archivos modificados", fr: "Fichiers modifiés", az: "Dəyişən fayllar",
  },
  histCardCopyFailed: {
    tr: "Kopyalanamadı", en: "Copy failed", de: "Kopieren fehlgeschlagen", ru: "Не удалось скопировать", ar: "تعذّر النسخ", es: "No se pudo copiar", fr: "Échec de la copie", az: "Kopyalana bilmədi",
  },
  histCardCopied: {
    tr: "Kopyalandı", en: "Copied", de: "Kopiert", ru: "Скопировано", ar: "تم النسخ", es: "Copiado", fr: "Copié", az: "Kopyalandı",
  },
  histCardLocalAuthor: {
    tr: "Git kaydından · GitHub bağlı değil", en: "From the git record · GitHub not linked", de: "Aus dem Git-Eintrag · GitHub nicht verknüpft", ru: "Из записи git · GitHub не подключён", ar: "من سجل git · GitHub غير مرتبط", es: "Del registro de git · GitHub no vinculado", fr: "Depuis l'enregistrement git · GitHub non lié", az: "Git qeydindən · GitHub bağlı deyil",
  },
  histCardDate: {
    tr: "Tarih", en: "Date", de: "Datum", ru: "Дата", ar: "التاريخ", es: "Fecha", fr: "Date", az: "Tarix",
  },
  histCardParents: {
    tr: "Üst commit", en: "Parent", de: "Übergeordnet", ru: "Родитель", ar: "الأصل", es: "Padre", fr: "Parent", az: "Valideyn commit",
  },
  histCardMerge: {
    tr: "Birleştirme", en: "Merge of", de: "Zusammenführung", ru: "Слияние", ar: "دمج", es: "Fusión de", fr: "Fusion de", az: "Birləşdirmə",
  },
  gitBranchSection: {
    tr: "Dal ve eşzamanlama", en: "Branch and sync", de: "Branch und Synchronisierung", ru: "Ветка и синхронизация", ar: "الفرع والمزامنة", es: "Rama y sincronización", fr: "Branche et synchronisation", az: "Budaq və sinxronizasiya",
  },
  histCardOpenProfile: {
    tr: "Profili aç", en: "Open profile", de: "Profil öffnen", ru: "Открыть профиль", ar: "فتح الملف", es: "Abrir perfil", fr: "Ouvrir le profil", az: "Profili aç",
  },
  histCardHint: {
    tr: "Dosyaları görmek için tıkla", en: "Click to see the files", de: "Klicken, um die Dateien zu sehen", ru: "Нажмите, чтобы увидеть файлы", ar: "انقر لعرض الملفات", es: "Haz clic para ver los archivos", fr: "Cliquez pour voir les fichiers", az: "Faylları görmək üçün klikləyin",
  },
  histNeedRestart: {
    tr: "Satır sayıları için uygulamayı yeniden başlat.", en: "Restart the app to see line counts.", de: "Starte die App neu, um Zeilenzahlen zu sehen.", ru: "Перезапустите приложение, чтобы увидеть число строк.", ar: "أعد تشغيل التطبيق لرؤية عدد الأسطر.", es: "Reinicia la aplicación para ver el recuento de líneas.", fr: "Redémarrez l'application pour voir le nombre de lignes.", az: "Sətir sayını görmək üçün tətbiqi yenidən başladın.",
  },
  gitSumConflicts: {
    tr: "çakışma", en: "conflicts", de: "Konflikte", ru: "конфликтов", ar: "تعارضات", es: "conflictos", fr: "conflits", az: "konflikt",
  },
  gitSumDetached: {
    tr: "Ayrık HEAD", en: "Detached HEAD", de: "Losgelöster HEAD", ru: "Отсоединённый HEAD", ar: "HEAD منفصل", es: "HEAD separado", fr: "HEAD détaché", az: "Ayrılmış HEAD",
  },
  gitSumStagedTip: {
    tr: "Commit için hazırlanan dosyalar", en: "Files staged for commit", de: "Für Commit vorgemerkte Dateien", ru: "Файлы, подготовленные к коммиту", ar: "ملفات جاهزة للإيداع", es: "Archivos preparados para commit", fr: "Fichiers indexés pour le commit", az: "Commit üçün hazırlanan fayllar",
  },
  gitSumChangedTip: {
    tr: "Hazırlanmamış değişiklikler", en: "Unstaged changes", de: "Nicht vorgemerkte Änderungen", ru: "Неподготовленные изменения", ar: "تغييرات غير مجهزة", es: "Cambios sin preparar", fr: "Modifications non indexées", az: "Hazırlanmamış dəyişikliklər",
  },
  scmResizeSection: {
    tr: "Bölüm yüksekliğini sürükleyerek ayarla", en: "Drag to resize this section", de: "Zum Ändern der Höhe ziehen", ru: "Перетащите, чтобы изменить высоту", ar: "اسحب لتغيير الارتفاع", es: "Arrastra para cambiar la altura", fr: "Faites glisser pour redimensionner", az: "Hündürlüyü dəyişmək üçün sürüşdürün",
  },
  scmResizeReset: {
    tr: "çift tıkla: otomatik", en: "double-click: auto", de: "Doppelklick: automatisch", ru: "двойной щелчок: авто", ar: "نقر مزدوج: تلقائي", es: "doble clic: automático", fr: "double-clic : auto", az: "iki dəfə klik: avtomatik",
  },
  gitHistAll: {
    tr: "Tüm dallar", en: "All branches", de: "Alle Branches", ru: "Все ветки", ar: "كل الفروع", es: "Todas las ramas", fr: "Toutes les branches", az: "Bütün budaqlar",
  },
  gitHistCurrent: {
    tr: "Geçerli dal", en: "Current branch", de: "Aktueller Branch", ru: "Текущая ветка", ar: "الفرع الحالي", es: "Rama actual", fr: "Branche actuelle", az: "Cari budaq",
  },
  scmLintNoType: {
    tr: "İpucu: konu satırı \"feat: …\" gibi bir türle başlamıyor (Conventional Commits).", en: "Tip: the subject doesn't start with a type like \"feat: …\" (Conventional Commits).", de: "Tipp: Die Betreffzeile beginnt nicht mit einem Typ wie „feat: …“ (Conventional Commits).", ru: "Подсказка: тема не начинается с типа вроде «feat: …» (Conventional Commits).", ar: "تلميح: لا يبدأ السطر الأول بنوع مثل \"feat: …\" (Conventional Commits).", es: "Consejo: el asunto no empieza con un tipo como «feat: …» (Conventional Commits).", fr: "Astuce : le sujet ne commence pas par un type comme « feat : … » (Conventional Commits).", az: "İpucu: mövzu sətri \"feat: …\" kimi tiplə başlamır (Conventional Commits).",
  },
  scmLintTrailingDot: {
    tr: "İpucu: konu satırı noktayla bitmesin.", en: "Tip: don't end the subject line with a period.", de: "Tipp: Die Betreffzeile sollte nicht mit einem Punkt enden.", ru: "Подсказка: тема не должна заканчиваться точкой.", ar: "تلميح: لا تنهِ السطر الأول بنقطة.", es: "Consejo: el asunto no debe terminar con punto.", fr: "Astuce : le sujet ne doit pas finir par un point.", az: "İpucu: mövzu sətri nöqtə ilə bitməsin.",
  },
  scmLintNoBlank: {
    tr: "İpucu: konu ile gövde arasında boş satır bırak.", en: "Tip: leave a blank line between subject and body.", de: "Tipp: Lasse eine Leerzeile zwischen Betreff und Text.", ru: "Подсказка: оставьте пустую строку между темой и описанием.", ar: "تلميح: اترك سطرًا فارغًا بين العنوان والنص.", es: "Consejo: deja una línea en blanco entre asunto y cuerpo.", fr: "Astuce : laissez une ligne vide entre le sujet et le corps.", az: "İpucu: mövzu ilə mətn arasında boş sətir burax.",
  },
  scmWtTitle: {
    tr: "Çalışma ağaçları", en: "Worktrees", de: "Worktrees", ru: "Рабочие деревья", ar: "أشجار العمل", es: "Árboles de trabajo", fr: "Arbres de travail", az: "İş ağacları",
  },
  scmWtBranch: {
    tr: "Dal adı", en: "Branch name", de: "Branch-Name", ru: "Имя ветки", ar: "اسم الفرع", es: "Nombre de la rama", fr: "Nom de la branche", az: "Budaq adı",
  },
  scmWtDir: {
    tr: "Klasör (tam yol)", en: "Folder (full path)", de: "Ordner (vollständiger Pfad)", ru: "Папка (полный путь)", ar: "المجلد (المسار الكامل)", es: "Carpeta (ruta completa)", fr: "Dossier (chemin complet)", az: "Qovluq (tam yol)",
  },
  scmWtNew: {
    tr: "Yeni dal oluştur", en: "Create a new branch", de: "Neuen Branch erstellen", ru: "Создать новую ветку", ar: "إنشاء فرع جديد", es: "Crear una rama nueva", fr: "Créer une nouvelle branche", az: "Yeni budaq yarat",
  },
  scmWtAdd: {
    tr: "Ekle", en: "Add", de: "Hinzufügen", ru: "Добавить", ar: "إضافة", es: "Añadir", fr: "Ajouter", az: "Əlavə et",
  },
  scmWtRemove: {
    tr: "Kaldır", en: "Remove", de: "Entfernen", ru: "Удалить", ar: "إزالة", es: "Quitar", fr: "Retirer", az: "Sil",
  },
  scmWtMain: {
    tr: "ana", en: "main", de: "Haupt", ru: "основное", ar: "رئيسي", es: "principal", fr: "principal", az: "əsas",
  },
  scmWtLocked: {
    tr: "Kilitli", en: "Locked", de: "Gesperrt", ru: "Заблокировано", ar: "مقفل", es: "Bloqueado", fr: "Verrouillé", az: "Kilidli",
  },
  scmWtEmpty: {
    tr: "Ek çalışma ağacı yok.", en: "No extra worktrees.", de: "Keine zusätzlichen Worktrees.", ru: "Дополнительных рабочих деревьев нет.", ar: "لا توجد أشجار عمل إضافية.", es: "No hay árboles de trabajo adicionales.", fr: "Aucun arbre de travail supplémentaire.", az: "Əlavə iş ağacı yoxdur.",
  },
  scmWtAdded: {
    tr: "Çalışma ağacı eklendi.", en: "Worktree added.", de: "Worktree hinzugefügt.", ru: "Рабочее дерево добавлено.", ar: "تمت إضافة شجرة العمل.", es: "Árbol de trabajo añadido.", fr: "Arbre de travail ajouté.", az: "İş ağacı əlavə olundu.",
  },
  scmWtRemoved: {
    tr: "Çalışma ağacı kaldırıldı.", en: "Worktree removed.", de: "Worktree entfernt.", ru: "Рабочее дерево удалено.", ar: "تمت إزالة شجرة العمل.", es: "Árbol de trabajo quitado.", fr: "Arbre de travail retiré.", az: "İş ağacı silindi.",
  },
  scmWtRemoveFail: {
    tr: "Kaldırılamadı: kaydedilmemiş değişiklik olabilir (git zorlamadan silmez).", en: "Could not remove: there may be uncommitted changes (git won't remove without force).", de: "Entfernen nicht möglich: möglicherweise ungespeicherte Änderungen (Git entfernt nicht ohne Zwang).", ru: "Не удалось удалить: возможно, есть несохранённые изменения (git не удаляет без принуждения).", ar: "تعذّرت الإزالة: قد توجد تغييرات غير محفوظة (لن يزيل git دون إجبار).", es: "No se pudo quitar: puede haber cambios sin confirmar (git no quita sin forzar).", fr: "Retrait impossible : il y a peut-être des modifications non validées (git ne retire pas sans force).", az: "Silinmədi: saxlanmamış dəyişikliklər ola bilər (git məcbur etmədən silmir).",
  },
  scmWtRemoveConfirm: {
    tr: "«{n}» çalışma ağacı kaldırılsın mı? Klasörü silinir; kaydedilmemiş değişiklik varsa git reddeder.", en: "Remove worktree “{n}”? Its folder is deleted; git refuses if there are uncommitted changes.", de: "Worktree „{n}“ entfernen? Der Ordner wird gelöscht; Git lehnt ab, wenn es ungespeicherte Änderungen gibt.", ru: "Удалить рабочее дерево «{n}»? Папка будет удалена; git откажет, если есть несохранённые изменения.", ar: "إزالة شجرة العمل «{n}»؟ سيُحذف مجلدها؛ يرفض git إن وُجدت تغييرات غير محفوظة.", es: "¿Quitar el árbol de trabajo «{n}»? Se borra su carpeta; git lo rechaza si hay cambios sin confirmar.", fr: "Retirer l’arbre de travail « {n} » ? Son dossier est supprimé ; git refuse s’il y a des modifications non validées.", az: "«{n}» iş ağacı silinsin? Qovluğu silinir; saxlanmamış dəyişiklik varsa git imtina edir.",
  },
  scmPrTitle: {
    tr: "Pull request'ler", en: "Pull requests", de: "Pull Requests", ru: "Pull request’ы", ar: "طلبات السحب", es: "Pull requests", fr: "Pull requests", az: "Pull request-lər",
  },
  scmPrNone: {
    tr: "Açık pull request yok.", en: "No open pull requests.", de: "Keine offenen Pull Requests.", ru: "Нет открытых pull request.", ar: "لا توجد طلبات سحب مفتوحة.", es: "No hay pull requests abiertos.", fr: "Aucune pull request ouverte.", az: "Açıq pull request yoxdur.",
  },
  scmPrConnect: {
    tr: "Görmek için GitHub hesabını bağla (Ayarlar).", en: "Connect your GitHub account (Settings) to see them.", de: "Verbinde dein GitHub-Konto (Einstellungen), um sie zu sehen.", ru: "Подключите аккаунт GitHub (Настройки), чтобы увидеть их.", ar: "اربط حساب GitHub (الإعدادات) لعرضها.", es: "Conecta tu cuenta de GitHub (Ajustes) para verlos.", fr: "Connecte ton compte GitHub (Réglages) pour les voir.", az: "Görmək üçün GitHub hesabını qoş (Ayarlar).",
  },
  scmPrFail: {
    tr: "Pull request'ler alınamadı.", en: "Could not load pull requests.", de: "Pull Requests konnten nicht geladen werden.", ru: "Не удалось загрузить pull request’ы.", ar: "تعذّر تحميل طلبات السحب.", es: "No se pudieron cargar los pull requests.", fr: "Impossible de charger les pull requests.", az: "Pull request-lər yüklənmədi.",
  },
  scmPrDraft: {
    tr: "taslak", en: "draft", de: "Entwurf", ru: "черновик", ar: "مسودة", es: "borrador", fr: "brouillon", az: "layihə",
  },
  scmPrChecks: {
    tr: "Kontroller", en: "Checks", de: "Prüfungen", ru: "Проверки", ar: "الفحوصات", es: "Comprobaciones", fr: "Vérifications", az: "Yoxlamalar",
  },
  scmPrComments: {
    tr: "Son yorumlar", en: "Latest comments", de: "Letzte Kommentare", ru: "Последние комментарии", ar: "آخر التعليقات", es: "Últimos comentarios", fr: "Derniers commentaires", az: "Son şərhlər",
  },
  scmPrOpen: {
    tr: "GitHub'da aç", en: "Open on GitHub", de: "Auf GitHub öffnen", ru: "Открыть на GitHub", ar: "فتح على GitHub", es: "Abrir en GitHub", fr: "Ouvrir sur GitHub", az: "GitHub-da aç",
  },
  scmPrRefresh: {
    tr: "Yenile", en: "Refresh", de: "Aktualisieren", ru: "Обновить", ar: "تحديث", es: "Actualizar", fr: "Actualiser", az: "Yenilə",
  },
  scmPrFiles: {
    tr: "{f} dosya · +{a} −{d}", en: "{f} files · +{a} −{d}", de: "{f} Dateien · +{a} −{d}", ru: "{f} файлов · +{a} −{d}", ar: "{f} ملف · +{a} −{d}", es: "{f} archivos · +{a} −{d}", fr: "{f} fichiers · +{a} −{d}", az: "{f} fayl · +{a} −{d}",
  },
  scmRbTitle: {
    tr: "Etkileşimli rebase", en: "Interactive rebase", de: "Interaktives Rebase", ru: "Интерактивный rebase", ar: "إعادة التأسيس التفاعلية", es: "Rebase interactivo", fr: "Rebase interactif", az: "İnteraktiv rebase",
  },
  scmRbCount: {
    tr: "Son kaç commit?", en: "How many recent commits?", de: "Wie viele letzte Commits?", ru: "Сколько последних коммитов?", ar: "كم عدد آخر الإيداعات؟", es: "¿Cuántos commits recientes?", fr: "Combien de commits récents ?", az: "Son neçə commit?",
  },
  scmRbLoad: {
    tr: "Yükle", en: "Load", de: "Laden", ru: "Загрузить", ar: "تحميل", es: "Cargar", fr: "Charger", az: "Yüklə",
  },
  scmRbHint: {
    tr: "Eskiden yeniye sıralı. Eylemi seç, ▲▼ ile sırayı değiştir.", en: "Oldest to newest. Pick an action and reorder with ▲▼.", de: "Von alt nach neu. Aktion wählen, mit ▲▼ umsortieren.", ru: "От старых к новым. Выберите действие, меняйте порядок ▲▼.", ar: "من الأقدم إلى الأحدث. اختر الإجراء وغيّر الترتيب بـ ▲▼.", es: "De antiguo a nuevo. Elige la acción y reordena con ▲▼.", fr: "Du plus ancien au plus récent. Choisis l’action et réordonne avec ▲▼.", az: "Köhnədən yeniyə. Əməliyyatı seç, ▲▼ ilə sıranı dəyiş.",
  },
  scmRbApply: {
    tr: "Uygula", en: "Apply", de: "Anwenden", ru: "Применить", ar: "تطبيق", es: "Aplicar", fr: "Appliquer", az: "Tətbiq et",
  },
  scmRbUp: {
    tr: "Yukarı (daha eski)", en: "Move up (older)", de: "Nach oben (älter)", ru: "Выше (старее)", ar: "للأعلى (أقدم)", es: "Subir (más antiguo)", fr: "Monter (plus ancien)", az: "Yuxarı (daha köhnə)",
  },
  scmRbDown: {
    tr: "Aşağı (daha yeni)", en: "Move down (newer)", de: "Nach unten (neuer)", ru: "Ниже (новее)", ar: "للأسفل (أحدث)", es: "Bajar (más nuevo)", fr: "Descendre (plus récent)", az: "Aşağı (daha yeni)",
  },
  scmRbMsg: {
    tr: "Yeni commit iletisi", en: "New commit message", de: "Neue Commit-Nachricht", ru: "Новое сообщение коммита", ar: "رسالة الإيداع الجديدة", es: "Nuevo mensaje de commit", fr: "Nouveau message de commit", az: "Yeni commit mesajı",
  },
  scmRbAct_pick: {
    tr: "Olduğu gibi", en: "Keep", de: "Behalten", ru: "Оставить", ar: "إبقاء", es: "Mantener", fr: "Garder", az: "Olduğu kimi",
  },
  scmRbAct_reword: {
    tr: "İletiyi değiştir", en: "Reword", de: "Umformulieren", ru: "Изменить сообщение", ar: "تعديل الرسالة", es: "Cambiar mensaje", fr: "Reformuler", az: "Mesajı dəyiş",
  },
  scmRbAct_squash: {
    tr: "Öncekiyle birleştir (iletiler birleşir)", en: "Squash into previous (messages combined)", de: "Mit vorherigem zusammenführen (Nachrichten kombiniert)", ru: "Объединить с предыдущим (сообщения объединяются)", ar: "دمج مع السابق (تُدمج الرسائل)", es: "Combinar con el anterior (mensajes unidos)", fr: "Fusionner avec le précédent (messages combinés)", az: "Əvvəlkiylə birləşdir (mesajlar birləşir)",
  },
  scmRbAct_fixup: {
    tr: "Öncekiyle birleştir (iletiyi at)", en: "Fixup into previous (drop message)", de: "Mit vorherigem zusammenführen (Nachricht verwerfen)", ru: "Объединить с предыдущим (без сообщения)", ar: "دمج مع السابق (تجاهل الرسالة)", es: "Combinar con el anterior (sin mensaje)", fr: "Fusionner avec le précédent (sans message)", az: "Əvvəlkiylə birləşdir (mesajı at)",
  },
  scmRbAct_drop: {
    tr: "Sil (commit'i at)", en: "Drop commit", de: "Commit verwerfen", ru: "Удалить коммит", ar: "حذف الإيداع", es: "Descartar commit", fr: "Supprimer le commit", az: "Commit-i at",
  },
  scmRbConfirm: {
    tr: "Commit geçmişi yeniden yazılacak. Önce \"nova-backup/...\" yedek dalı açılır; sorun olursa `git reset --hard <yedek dal>` ya da `git reflog` ile dönebilirsin.", en: "Commit history will be rewritten. A \"nova-backup/...\" branch is created first; if something goes wrong use `git reset --hard <backup branch>` or `git reflog`.", de: "Der Commit-Verlauf wird neu geschrieben. Zuerst wird ein Branch „nova-backup/...“ angelegt; bei Problemen `git reset --hard <Backup-Branch>` oder `git reflog` nutzen.", ru: "История коммитов будет переписана. Сначала создаётся ветка «nova-backup/...»; при проблемах используйте `git reset --hard <резервная ветка>` или `git reflog`.", ar: "سيُعاد كتابة سجل الإيداعات. يُنشأ أولًا فرع «nova-backup/...»؛ عند حدوث مشكلة استخدم `git reset --hard <الفرع الاحتياطي>` أو `git reflog`.", es: "Se reescribirá el historial. Primero se crea la rama «nova-backup/...»; si algo falla usa `git reset --hard <rama de respaldo>` o `git reflog`.", fr: "L’historique sera réécrit. Une branche « nova-backup/... » est créée d’abord ; en cas de souci, utilise `git reset --hard <branche de sauvegarde>` ou `git reflog`.", az: "Commit tarixçəsi yenidən yazılacaq. Əvvəl «nova-backup/...» ehtiyat budağı yaradılır; problem olsa `git reset --hard <ehtiyat budaq>` və ya `git reflog` işlət.",
  },
  scmRbPushed: {
    tr: "Bazı commit'ler zaten yayınlanmış: yeniden yazmak sonra zorla itme gerektirir ve başkalarını etkileyebilir.", en: "Some commits are already pushed: rewriting them needs a force push later and may affect others.", de: "Einige Commits sind bereits gepusht: Umschreiben erfordert später einen Force-Push und kann andere betreffen.", ru: "Некоторые коммиты уже отправлены: переписывание потребует force push и может затронуть других.", ar: "بعض الإيداعات مدفوعة بالفعل: إعادة كتابتها تتطلب دفعًا قسريًا لاحقًا وقد تؤثر على الآخرين.", es: "Algunos commits ya están publicados: reescribirlos requiere un force push y puede afectar a otros.", fr: "Certains commits sont déjà poussés : les réécrire demandera un force push et peut gêner d’autres personnes.", az: "Bəzi commit-lər artıq göndərilib: yenidən yazmaq sonra force push tələb edir və başqalarına təsir edə bilər.",
  },
  scmRbDone: {
    tr: "Rebase tamamlandı. Yedek dal: {b}", en: "Rebase finished. Backup branch: {b}", de: "Rebase abgeschlossen. Backup-Branch: {b}", ru: "Rebase завершён. Резервная ветка: {b}", ar: "اكتملت إعادة التأسيس. الفرع الاحتياطي: {b}", es: "Rebase terminado. Rama de respaldo: {b}", fr: "Rebase terminé. Branche de sauvegarde : {b}", az: "Rebase tamamlandı. Ehtiyat budaq: {b}",
  },
  scmRbConflict: {
    tr: "Rebase çakışmada durdu. Çakışma çözücüyle sürdür ya da iptal et. Yedek dal: {b}", en: "Rebase stopped on a conflict. Continue or abort with the conflict resolver. Backup branch: {b}", de: "Rebase wegen Konflikt gestoppt. Mit dem Konfliktlöser fortsetzen oder abbrechen. Backup-Branch: {b}", ru: "Rebase остановлен из-за конфликта. Продолжите или отмените в разрешении конфликтов. Резервная ветка: {b}", ar: "توقفت إعادة التأسيس بسبب تعارض. تابع أو ألغِ عبر أداة حل التعارضات. الفرع الاحتياطي: {b}", es: "El rebase se detuvo por un conflicto. Continúa o cancela con el resolutor de conflictos. Rama de respaldo: {b}", fr: "Rebase arrêté sur un conflit. Continue ou annule avec le résolveur de conflits. Branche de sauvegarde : {b}", az: "Rebase konfliktdə dayandı. Konflikt həlledicisi ilə davam et və ya ləğv et. Ehtiyat budaq: {b}",
  },
  scmRbFail: {
    tr: "Rebase uygulanamadı.", en: "Rebase could not be applied.", de: "Rebase konnte nicht angewendet werden.", ru: "Не удалось применить rebase.", ar: "تعذّر تطبيق إعادة التأسيس.", es: "No se pudo aplicar el rebase.", fr: "Le rebase n’a pas pu être appliqué.", az: "Rebase tətbiq edilmədi.",
  },
  scmRbDirty: {
    tr: "Önce değişiklikleri commit et ya da stash'le (temiz ağaç gerekir).", en: "Commit or stash your changes first (a clean tree is required).", de: "Änderungen zuerst committen oder stashen (sauberer Arbeitsbaum nötig).", ru: "Сначала закоммитьте или спрячьте изменения (нужно чистое дерево).", ar: "أودِع تغييراتك أو خبّئها أولًا (يلزم شجرة نظيفة).", es: "Primero haz commit o stash de tus cambios (se requiere árbol limpio).", fr: "Commite ou mets d’abord tes changements de côté (arbre propre requis).", az: "Əvvəl dəyişiklikləri commit et və ya stash et (təmiz ağac lazımdır).",
  },
  scmRbBusy: {
    tr: "Devam eden bir git işlemi var; önce onu bitir ya da iptal et.", en: "A git operation is in progress; finish or abort it first.", de: "Eine Git-Operation läuft; zuerst beenden oder abbrechen.", ru: "Выполняется операция git; сначала завершите или отмените её.", ar: "هناك عملية git جارية؛ أنهِها أو ألغِها أولًا.", es: "Hay una operación de git en curso; termínala o cancélala primero.", fr: "Une opération git est en cours ; termine-la ou annule-la d’abord.", az: "Davam edən git əməliyyatı var; əvvəl onu bitir və ya ləğv et.",
  },
  scmRbBad: {
    tr: "Bu aralıkta yeniden yazılamaz (birleştirme commit'i, kök commit ya da yetersiz commit).", en: "This range cannot be rewritten (merge commit, root commit or too few commits).", de: "Dieser Bereich kann nicht umgeschrieben werden (Merge-Commit, Root-Commit oder zu wenige Commits).", ru: "Этот диапазон нельзя переписать (merge-коммит, корневой коммит или слишком мало коммитов).", ar: "لا يمكن إعادة كتابة هذا النطاق (إيداع دمج أو إيداع جذر أو إيداعات قليلة).", es: "Este rango no se puede reescribir (commit de merge, commit raíz o pocos commits).", fr: "Cette plage ne peut pas être réécrite (commit de fusion, commit racine ou trop peu de commits).", az: "Bu aralıq yenidən yazıla bilməz (merge commit, kök commit və ya az commit).",
  },
  'scmRbProb_nothing-left': {
    tr: "En az bir commit kalmalı.", en: "At least one commit must remain.", de: "Mindestens ein Commit muss bleiben.", ru: "Должен остаться хотя бы один коммит.", ar: "يجب أن يبقى إيداع واحد على الأقل.", es: "Debe quedar al menos un commit.", fr: "Au moins un commit doit rester.", az: "Ən azı bir commit qalmalıdır.",
  },
  'scmRbProb_first-cannot-squash': {
    tr: "İlk commit başkasıyla birleştirilemez (birleşecek önceki commit yok).", en: "The first commit cannot be squashed (there is no earlier commit to merge into).", de: "Der erste Commit kann nicht zusammengeführt werden (kein früherer Commit).", ru: "Первый коммит нельзя объединить (нет предыдущего).", ar: "لا يمكن دمج الإيداع الأول (لا يوجد إيداع سابق).", es: "El primer commit no se puede combinar (no hay uno anterior).", fr: "Le premier commit ne peut pas être fusionné (aucun commit précédent).", az: "İlk commit birləşdirilə bilməz (əvvəlki commit yoxdur).",
  },
  'scmRbProb_empty-message': {
    tr: "İletiyi değiştirilen commit'in yeni iletisi boş olamaz.", en: "A reworded commit needs a non-empty message.", de: "Ein umformulierter Commit braucht eine nicht leere Nachricht.", ru: "У изменённого коммита сообщение не может быть пустым.", ar: "يجب ألا تكون رسالة الإيداع المعدّلة فارغة.", es: "Un commit con mensaje cambiado no puede tener mensaje vacío.", fr: "Un commit reformulé ne peut pas avoir un message vide.", az: "Mesajı dəyişən commit-in mesajı boş ola bilməz.",
  },
  pnlProbExplain: {
    tr: "Yapay zekâ ile açıkla", en: "Explain with AI", de: "Mit KI erklären", ru: "Объяснить с помощью ИИ", ar: "اشرح بالذكاء الاصطناعي", es: "Explicar con IA", fr: "Expliquer avec l’IA", az: "Süni intellektlə izah et",
  },
  pnlProbFix: {
    tr: "Yapay zekâ ile düzelt (ajan)", en: "Fix with AI (agent)", de: "Mit KI beheben (Agent)", ru: "Исправить с помощью ИИ (агент)", ar: "أصلح بالذكاء الاصطناعي (وكيل)", es: "Corregir con IA (agente)", fr: "Corriger avec l’IA (agent)", az: "Süni intellektlə düzəlt (agent)",
  },
  pnlProbExplainPrompt: {
    tr: "Bu editör hatasını kısaca açıkla: neden oluşuyor ve nasıl düzeltilir? Kodu değiştirme.", en: "Briefly explain this editor error: why does it happen and how can it be fixed? Do not change the code.", de: "Erkläre diesen Editorfehler kurz: Warum tritt er auf und wie wird er behoben? Ändere den Code nicht.", ru: "Кратко объясните эту ошибку редактора: почему она возникает и как её исправить? Не меняйте код.", ar: "اشرح باختصار خطأ المحرر هذا: لماذا يحدث وكيف يُصلَح؟ لا تغيّر الشيفرة.", es: "Explica brevemente este error del editor: ¿por qué ocurre y cómo se corrige? No cambies el código.", fr: "Explique brièvement cette erreur de l’éditeur : pourquoi elle survient et comment la corriger ? Ne modifie pas le code.", az: "Bu redaktor xətasını qısaca izah et: niyə baş verir və necə düzəldilir? Kodu dəyişmə.",
  },
  pnlProbFixPrompt: {
    tr: "Bu editör hatasını düzelt. Yalnız gerekli satırları değiştir, sonra hatanın gittiğini kontrol et.", en: "Fix this editor error. Change only the necessary lines, then check that the error is gone.", de: "Behebe diesen Editorfehler. Ändere nur die nötigen Zeilen und prüfe danach, ob der Fehler weg ist.", ru: "Исправьте эту ошибку редактора. Меняйте только нужные строки, затем проверьте, что ошибка исчезла.", ar: "أصلح خطأ المحرر هذا. غيّر الأسطر اللازمة فقط ثم تحقق من زوال الخطأ.", es: "Corrige este error del editor. Cambia solo las líneas necesarias y comprueba que el error desaparece.", fr: "Corrige cette erreur de l’éditeur. Ne modifie que les lignes nécessaires puis vérifie que l’erreur a disparu.", az: "Bu redaktor xətasını düzəlt. Yalnız lazımi sətirləri dəyiş, sonra xətanın getdiyini yoxla.",
  },
  prdOpen: {
    tr: "PR taslağı yaz", en: "Draft a PR description", de: "PR-Beschreibung entwerfen", ru: "Черновик описания PR", ar: "اكتب مسودة وصف PR", es: "Redactar descripción de PR", fr: "Rédiger une description de PR", az: "PR təsviri qaralaması yaz",
  },
  prdBusy: {
    tr: "Taslak yazılıyor…", en: "Drafting…", de: "Entwurf wird geschrieben …", ru: "Пишу черновик…", ar: "جارٍ كتابة المسودة…", es: "Redactando…", fr: "Rédaction…", az: "Qaralama yazılır…",
  },
  prdTitle: {
    tr: "PR başlığı", en: "PR title", de: "PR-Titel", ru: "Заголовок PR", ar: "عنوان PR", es: "Título del PR", fr: "Titre de la PR", az: "PR başlığı",
  },
  prdBody: {
    tr: "PR açıklaması", en: "PR description", de: "PR-Beschreibung", ru: "Описание PR", ar: "وصف PR", es: "Descripción del PR", fr: "Description de la PR", az: "PR təsviri",
  },
  prdCopy: {
    tr: "Kopyala", en: "Copy", de: "Kopieren", ru: "Копировать", ar: "نسخ", es: "Copiar", fr: "Copier", az: "Kopyala",
  },
  prdCopied: {
    tr: "Panoya kopyalandı", en: "Copied to clipboard", de: "In die Zwischenablage kopiert", ru: "Скопировано в буфер", ar: "تم النسخ إلى الحافظة", es: "Copiado al portapapeles", fr: "Copié dans le presse-papiers", az: "Mübadilə buferinə kopyalandı",
  },
  prdNote: {
    tr: "Taslak yalnız burada durur; PR'ı sen açarsın, hiçbir şey otomatik yayınlanmaz. Testlerin geçtiğini kendin doğrula.", en: "The draft stays here; you open the PR yourself, nothing is published automatically. Verify the tests yourself.", de: "Der Entwurf bleibt hier; du öffnest die PR selbst, nichts wird automatisch veröffentlicht. Prüfe die Tests selbst.", ru: "Черновик остаётся здесь; PR вы открываете сами, ничего не публикуется автоматически. Проверьте тесты самостоятельно.", ar: "تبقى المسودة هنا؛ تفتح أنت الـ PR بنفسك ولا يُنشر شيء تلقائيًا. تحقق من الاختبارات بنفسك.", es: "El borrador se queda aquí; tú abres el PR, nada se publica automáticamente. Verifica las pruebas tú mismo.", fr: "Le brouillon reste ici ; tu ouvres la PR toi-même, rien n’est publié automatiquement. Vérifie les tests toi-même.", az: "Qaralama burada qalır; PR-ı özün açırsan, heç nə avtomatik yayımlanmır. Testləri özün yoxla.",
  },
  prdNoChanges: {
    tr: "Ana dala göre fark yok (main/master bulunamadı ya da dal aynı).", en: "No difference from the base branch (main/master not found or same branch).", de: "Kein Unterschied zum Basis-Branch (main/master nicht gefunden oder gleicher Branch).", ru: "Нет отличий от базовой ветки (main/master не найдена или та же ветка).", ar: "لا فرق عن الفرع الأساسي (لم يُعثر على main/master أو الفرع نفسه).", es: "Sin diferencias con la rama base (no se halló main/master o es la misma).", fr: "Aucune différence avec la branche de base (main/master introuvable ou même branche).", az: "Əsas qola görə fərq yoxdur (main/master tapılmadı və ya eyni qoldur).",
  },
} satisfies Record<string, Dict>;

export type ScmTextKey = keyof typeof SCM_TEXT;

registerTexts(SCM_TEXT);
