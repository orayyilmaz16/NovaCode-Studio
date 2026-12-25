// Terminal üçüncü tur metinleri (8 dil): komut çıktısını kopyala/kaydet, bölme menüsü (yan yana/alt alta, 2-4 terminal, ayırıcı).
// Modül yüklenince kendini t() kaydına ekler; kullanan bileşenler bu dosyayı içe aktarmalıdır. Kural: docs/brain/actions/terminal.md
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const TERM_TEXT = {
  tbMenu: {
    tr: "Komut çıktısı", en: "Command output", de: "Befehlsausgabe", ru: "Вывод команды", ar: "مخرجات الأمر", es: "Salida del comando", fr: "Sortie de la commande", az: "Əmr çıxışı",
  },
  tbCopyLast: {
    tr: "Son komutun çıktısını kopyala", en: "Copy output of last command", de: "Ausgabe des letzten Befehls kopieren", ru: "Копировать вывод последней команды", ar: "نسخ مخرجات آخر أمر", es: "Copiar la salida del último comando", fr: "Copier la sortie de la dernière commande", az: "Son əmrin çıxışını kopyala",
  },
  tbSaveLast: {
    tr: "Son komutun çıktısını dosyaya kaydet", en: "Save output of last command to file", de: "Ausgabe des letzten Befehls in Datei speichern", ru: "Сохранить вывод последней команды в файл", ar: "حفظ مخرجات آخر أمر في ملف", es: "Guardar la salida del último comando en un archivo", fr: "Enregistrer la sortie de la dernière commande dans un fichier", az: "Son əmrin çıxışını fayla saxla",
  },
  tbCopyView: {
    tr: "Görünümdeki komutun çıktısını kopyala", en: "Copy output of command in view", de: "Ausgabe des sichtbaren Befehls kopieren", ru: "Копировать вывод команды в окне", ar: "نسخ مخرجات الأمر الظاهر", es: "Copiar la salida del comando visible", fr: "Copier la sortie de la commande affichée", az: "Görünən əmrin çıxışını kopyala",
  },
  tbSaveView: {
    tr: "Görünümdeki komutun çıktısını dosyaya kaydet", en: "Save output of command in view to file", de: "Ausgabe des sichtbaren Befehls in Datei speichern", ru: "Сохранить вывод команды в окне в файл", ar: "حفظ مخرجات الأمر الظاهر في ملف", es: "Guardar la salida del comando visible en un archivo", fr: "Enregistrer la sortie de la commande affichée dans un fichier", az: "Görünən əmrin çıxışını fayla saxla",
  },
  tbCopied: {
    tr: "Komut çıktısı kopyalandı ({n} satır).", en: "Command output copied ({n} lines).", de: "Befehlsausgabe kopiert ({n} Zeilen).", ru: "Вывод команды скопирован (строк: {n}).", ar: "تم نسخ مخرجات الأمر ({n} سطر).", es: "Salida del comando copiada ({n} líneas).", fr: "Sortie de la commande copiée ({n} lignes).", az: "Əmr çıxışı kopyalandı ({n} sətir).",
  },
  tbSaved: {
    tr: "Komut çıktısı kaydedildi ({n} satır).", en: "Command output saved ({n} lines).", de: "Befehlsausgabe gespeichert ({n} Zeilen).", ru: "Вывод команды сохранён (строк: {n}).", ar: "تم حفظ مخرجات الأمر ({n} سطر).", es: "Salida del comando guardada ({n} líneas).", fr: "Sortie de la commande enregistrée ({n} lignes).", az: "Əmr çıxışı saxlanıldı ({n} sətir).",
  },
  tbSecretWarn: {
    tr: "Çıktıda parola, anahtar ya da belirteç olabilir: paylaşmadan önce gözden geçir.", en: "The output may contain a password, key or token: review it before sharing.", de: "Die Ausgabe enthält möglicherweise ein Passwort, einen Schlüssel oder ein Token: Vor dem Teilen prüfen.", ru: "В выводе может быть пароль, ключ или токен: проверь его перед отправкой.", ar: "قد تحتوي المخرجات على كلمة مرور أو مفتاح أو رمز: راجعها قبل المشاركة.", es: "La salida puede contener una contraseña, clave o token: revísala antes de compartirla.", fr: "La sortie peut contenir un mot de passe, une clé ou un jeton : relis-la avant de la partager.", az: "Çıxışda parol, açar və ya token ola bilər: paylaşmazdan əvvəl nəzərdən keçir.",
  },
  tbEmpty: {
    tr: "Bu komutun çıktısı boş.", en: "This command produced no output.", de: "Dieser Befehl hat keine Ausgabe erzeugt.", ru: "У этой команды нет вывода.", ar: "لا توجد مخرجات لهذا الأمر.", es: "Este comando no produjo salida.", fr: "Cette commande n'a produit aucune sortie.", az: "Bu əmrin çıxışı boşdur.",
  },
  tbNone: {
    tr: "Henüz işaretli komut yok: bir komut çalıştırıp tekrar dene.", en: "No command is marked yet: run a command and try again.", de: "Noch kein Befehl markiert: Führe einen Befehl aus und versuche es erneut.", ru: "Команд пока нет: выполни команду и повтори.", ar: "لا يوجد أمر مُعلَّم بعد: شغّل أمرًا ثم أعد المحاولة.", es: "Todavía no hay comandos marcados: ejecuta uno e inténtalo de nuevo.", fr: "Aucune commande repérée pour l'instant : exécute une commande puis réessaie.", az: "Hələ işarələnmiş əmr yoxdur: bir əmr işlədib yenidən cəhd et.",
  },
  tbClassicOnly: {
    tr: "Komut çıktısı yalnız gerçek terminalde (PTY) var; klasik terminalde tüm çıktıyı kaydedebilirsin.", en: "Command output is available only in the full terminal (PTY); in the classic terminal you can save the whole output.", de: "Befehlsausgabe gibt es nur im echten Terminal (PTY); im klassischen Terminal kannst du die gesamte Ausgabe speichern.", ru: "Вывод команды доступен только в полном терминале (PTY); в классическом можно сохранить весь вывод.", ar: "مخرجات الأمر متاحة في الطرفية الكاملة (PTY) فقط؛ في الطرفية الكلاسيكية يمكنك حفظ المخرجات كاملة.", es: "La salida del comando solo existe en el terminal completo (PTY); en el clásico puedes guardar toda la salida.", fr: "La sortie d'une commande n'existe que dans le terminal complet (PTY) ; dans le terminal classique tu peux enregistrer toute la sortie.", az: "Əmr çıxışı yalnız tam terminalda (PTY) var; klassik terminalda bütün çıxışı saxlaya bilərsən.",
  },
  tbCopyFail: {
    tr: "Kopyalanamadı: pano erişimi kapalı.", en: "Could not copy: clipboard access is blocked.", de: "Kopieren nicht möglich: Zugriff auf die Zwischenablage ist gesperrt.", ru: "Не удалось скопировать: доступ к буферу обмена закрыт.", ar: "تعذّر النسخ: الوصول إلى الحافظة محظور.", es: "No se pudo copiar: el acceso al portapapeles está bloqueado.", fr: "Copie impossible : l'accès au presse-papiers est bloqué.", az: "Kopyalamaq alınmadı: mübadilə buferinə giriş bağlıdır.",
  },
  tbSaveFail: {
    tr: "Dosya kaydedilemedi.", en: "The file could not be saved.", de: "Die Datei konnte nicht gespeichert werden.", ru: "Не удалось сохранить файл.", ar: "تعذّر حفظ الملف.", es: "No se pudo guardar el archivo.", fr: "Le fichier n'a pas pu être enregistré.", az: "Fayl saxlanıla bilmədi.",
  },
  tmSplitMenu: {
    tr: "Terminali böl", en: "Split terminal", de: "Terminal teilen", ru: "Разделить терминал", ar: "تقسيم الطرفية", es: "Dividir el terminal", fr: "Diviser le terminal", az: "Terminalı böl",
  },
  tmSplitRight: {
    tr: "Yan yana böl", en: "Split side by side", de: "Nebeneinander teilen", ru: "Разделить рядом", ar: "تقسيم جنبًا إلى جنب", es: "Dividir en columnas", fr: "Diviser côte à côte", az: "Yan-yana böl",
  },
  tmSplitDown: {
    tr: "Alt alta böl", en: "Split stacked", de: "Untereinander teilen", ru: "Разделить друг под другом", ar: "تقسيم فوق بعض", es: "Dividir en filas", fr: "Diviser l'un sous l'autre", az: "Alt-alta böl",
  },
  tmAddPane: {
    tr: "Bölmeye terminal ekle", en: "Add a terminal to the split", de: "Terminal zur Teilung hinzufügen", ru: "Добавить терминал в разделение", ar: "إضافة طرفية إلى التقسيم", es: "Añadir un terminal a la división", fr: "Ajouter un terminal à la division", az: "Bölməyə terminal əlavə et",
  },
  tmFlip: {
    tr: "Yönü değiştir (yan yana ↔ alt alta)", en: "Change direction (side by side ↔ stacked)", de: "Richtung ändern (nebeneinander ↔ untereinander)", ru: "Сменить направление (рядом ↔ друг под другом)", ar: "تغيير الاتجاه (جنبًا إلى جنب ↔ فوق بعض)", es: "Cambiar dirección (columnas ↔ filas)", fr: "Changer la direction (côte à côte ↔ empilé)", az: "İstiqaməti dəyiş (yan-yana ↔ alt-alta)",
  },
  tmEqualize: {
    tr: "Boyutları eşitle", en: "Equalize sizes", de: "Größen angleichen", ru: "Выровнять размеры", ar: "مساواة الأحجام", es: "Igualar tamaños", fr: "Égaliser les tailles", az: "Ölçüləri bərabərləşdir",
  },
  tmMaxPanes: {
    tr: "Bir bölmede en çok 4 terminal olabilir", en: "A split can hold at most 4 terminals", de: "Eine Teilung kann höchstens 4 Terminals enthalten", ru: "В одном разделении не больше 4 терминалов", ar: "يمكن أن يضم التقسيم 4 طرفيات كحد أقصى", es: "Una división admite como máximo 4 terminales", fr: "Une division peut contenir 4 terminaux au maximum", az: "Bir bölmədə ən çox 4 terminal ola bilər",
  },
  tmDivider: {
    tr: "Bölme ayırıcısı: ok tuşlarıyla boyutlandır, çift tıkla eşitle", en: "Split divider: resize with arrow keys, double-click to equalize", de: "Teilungstrenner: mit Pfeiltasten ändern, Doppelklick gleicht an", ru: "Разделитель: меняй размер стрелками, двойной щелчок выравнивает", ar: "فاصل التقسيم: غيّر الحجم بمفاتيح الأسهم، والنقر المزدوج يساوي الأحجام", es: "Divisor: cambia el tamaño con las flechas, doble clic para igualar", fr: "Séparateur : redimensionne avec les flèches, double clic pour égaliser", az: "Bölmə ayırıcısı: ox düymələri ilə ölçüləndir, ikiqat klik bərabərləşdirir",
  },
  tmPaneN: {
    tr: "Terminal bölmesi {n}/{total}", en: "Terminal pane {n} of {total}", de: "Terminal-Bereich {n} von {total}", ru: "Панель терминала {n} из {total}", ar: "لوحة الطرفية {n} من {total}", es: "Panel de terminal {n} de {total}", fr: "Volet de terminal {n} sur {total}", az: "Terminal bölməsi {n}/{total}",
  },
  tmSplitDone: {
    tr: "Terminal bölündü: {n} terminal görünüyor", en: "Terminal split: {n} terminals shown", de: "Terminal geteilt: {n} Terminals sichtbar", ru: "Терминал разделён: видно терминалов — {n}", ar: "تم تقسيم الطرفية: تظهر {n} طرفيات", es: "Terminal dividido: se muestran {n} terminales", fr: "Terminal divisé : {n} terminaux affichés", az: "Terminal bölündü: {n} terminal görünür",
  },
  tmFlipped: {
    tr: "Bölme yönü değişti: {dir}", en: "Split direction changed: {dir}", de: "Teilungsrichtung geändert: {dir}", ru: "Направление разделения изменено: {dir}", ar: "تغيّر اتجاه التقسيم: {dir}", es: "Dirección de la división cambiada: {dir}", fr: "Direction de la division modifiée : {dir}", az: "Bölmə istiqaməti dəyişdi: {dir}",
  },
  oiUnsplit: {
    tr: "Bölmeyi kaldır", en: "Remove split", de: "Teilung aufheben", ru: "Убрать разделение", ar: "إزالة التقسيم", es: "Quitar la división", fr: "Retirer la division", az: "Bölməni götür",
  },
  oiSplitOff: {
    tr: "Bölme kaldırıldı: tek terminal görünüyor", en: "Split removed: a single terminal is shown", de: "Teilung aufgehoben: ein Terminal sichtbar", ru: "Разделение убрано: виден один терминал", ar: "أُزيل التقسيم: طرفية واحدة ظاهرة", es: "División quitada: se muestra un solo terminal", fr: "Division retirée : un seul terminal affiché", az: "Bölmə götürüldü: bir terminal görünür",
  },
  oiSplitMax: {
    tr: "Bölmek için yer yok: en çok 12 terminal açılabilir", en: "Cannot split: at most 12 terminals can be open", de: "Teilen nicht möglich: höchstens 12 Terminals gleichzeitig", ru: "Нельзя разделить: открыто может быть не более 12 терминалов", ar: "لا يمكن التقسيم: الحد الأقصى 12 طرفية", es: "No se puede dividir: se admiten como máximo 12 terminales", fr: "Division impossible : 12 terminaux au maximum", az: "Bölmək olmur: ən çox 12 terminal açıq ola bilər",
  },
  tbRerunLast: {
    tr: "Son komutu yeniden çalıştır", en: "Re-run last command", de: "Letzten Befehl erneut ausführen", ru: "Повторить последнюю команду", ar: "إعادة تشغيل آخر أمر", es: "Volver a ejecutar el último comando", fr: "Relancer la dernière commande", az: "Son əmri yenidən işə sal",
  },
  tbRerunView: {
    tr: "Görünümdeki komutu yeniden çalıştır", en: "Re-run command in view", de: "Befehl in der Ansicht erneut ausführen", ru: "Повторить команду в области просмотра", ar: "إعادة تشغيل الأمر في العرض", es: "Volver a ejecutar el comando en vista", fr: "Relancer la commande affichée", az: "Görünüşdəki əmri yenidən işə sal",
  },
  tbRerunDone: {
    tr: "Yeniden çalıştırıldı: {cmd}", en: "Re-run: {cmd}", de: "Erneut ausgeführt: {cmd}", ru: "Повторено: {cmd}", ar: "أُعيد التشغيل: {cmd}", es: "Reejecutado: {cmd}", fr: "Relancé : {cmd}", az: "Yenidən işə salındı: {cmd}",
  },
  tbRerunMulti: {
    tr: "Çok satırlı komut yeniden çalıştırılmaz; seçip komut olarak çalıştır.", en: "Multi-line commands are not re-run; select it and run as a command.", de: "Mehrzeilige Befehle werden nicht erneut ausgeführt; markieren und als Befehl ausführen.", ru: "Многострочные команды не повторяются; выделите и запустите как команду.", ar: "لا تُعاد الأوامر متعددة الأسطر؛ حدّدها وشغّلها كأمر.", es: "Los comandos de varias líneas no se repiten; selecciónalo y ejecútalo como comando.", fr: "Les commandes multilignes ne sont pas relancées ; sélectionne-la et lance-la comme commande.", az: "Çoxsətirli əmrlər təkrar işə salınmır; onu seçib əmr kimi işə sal.",
  },
  tbRecStart: {
    tr: "Oturum kaydını başlat", en: "Start session recording", de: "Sitzungsaufzeichnung starten", ru: "Начать запись сеанса", ar: "بدء تسجيل الجلسة", es: "Iniciar grabación de la sesión", fr: "Démarrer l’enregistrement de la session", az: "Sessiya qeydini başlat",
  },
  tbRecStop: {
    tr: "Kaydı durdur ve kaydet (.cast)", en: "Stop recording and save (.cast)", de: "Aufzeichnung beenden und speichern (.cast)", ru: "Остановить запись и сохранить (.cast)", ar: "إيقاف التسجيل وحفظه (.cast)", es: "Detener grabación y guardar (.cast)", fr: "Arrêter et enregistrer (.cast)", az: "Qeydi dayandır və saxla (.cast)",
  },
  tbRecStarted: {
    tr: "Kayıt başladı: yalnız çıktı, bellekte; durdurunca sırlar maskelenir.", en: "Recording started: output only, in memory; secrets are masked when you stop.", de: "Aufzeichnung gestartet: nur Ausgabe, im Speicher; Geheimnisse werden beim Beenden maskiert.", ru: "Запись началась: только вывод, в памяти; секреты маскируются при остановке.", ar: "بدأ التسجيل: المخرجات فقط وفي الذاكرة؛ تُخفى الأسرار عند الإيقاف.", es: "Grabación iniciada: solo salida, en memoria; los secretos se enmascaran al detener.", fr: "Enregistrement démarré : sortie seulement, en mémoire ; les secrets sont masqués à l’arrêt.", az: "Qeyd başladı: yalnız çıxış, yaddaşda; dayandıranda sirlər maskalanır.",
  },
  tbRecSaved: {
    tr: "Kayıt kaydedildi ({n} yer maskelendi).", en: "Recording saved ({n} masked).", de: "Aufzeichnung gespeichert ({n} maskiert).", ru: "Запись сохранена (замаскировано: {n}).", ar: "حُفظ التسجيل (أُخفي {n}).", es: "Grabación guardada ({n} enmascarados).", fr: "Enregistrement sauvegardé ({n} masqués).", az: "Qeyd saxlandı ({n} maskalandı).",
  },
  tbRecFull: {
    tr: "Kayıt sınıra ulaştı (5 MB); bu kadarı kaydedildi.", en: "Recording hit the limit (5 MB); this part was saved.", de: "Aufzeichnung hat das Limit erreicht (5 MB); dieser Teil wurde gespeichert.", ru: "Запись достигла лимита (5 МБ); сохранена эта часть.", ar: "بلغ التسجيل الحد (5 ميغابايت)؛ حُفظ هذا الجزء.", es: "La grabación alcanzó el límite (5 MB); se guardó esta parte.", fr: "L’enregistrement a atteint la limite (5 Mo) ; cette partie est sauvegardée.", az: "Qeyd həddə çatdı (5 MB); bu hissə saxlandı.",
  },
  tbRecEmpty: {
    tr: "Kayıtta çıktı yok.", en: "Nothing was recorded.", de: "Nichts aufgezeichnet.", ru: "Ничего не записано.", ar: "لا يوجد ما سُجّل.", es: "No se grabó nada.", fr: "Rien n’a été enregistré.", az: "Qeyddə çıxış yoxdur.",
  },
} satisfies Record<string, Dict>;

export type TermTextKey = keyof typeof TERM_TEXT;

registerTexts(TERM_TEXT);
