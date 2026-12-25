// Terminal dördüncü tur metinleri (8 dil): kabuk entegrasyonu (OSC 133) ayarı, "hatayı yapay zekâya sor" onay penceresi, renkli HTML kopyası, bölme düzeni geri yükleme.
// Modül yüklenince kendini t() kaydına ekler; kullanan bileşenler bu dosyayı içe aktarmalıdır. Kural: docs/brain/actions/terminal.md
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const SHELLINT_TEXT = {
  set_terminalShellIntegration: {
    tr: "Kabuk entegrasyonu (komut blokları)", en: "Shell integration (command blocks)", de: "Shell-Integration (Befehlsblöcke)", ru: "Интеграция с оболочкой (блоки команд)", ar: "تكامل الصدفة (كتل الأوامر)", es: "Integración del shell (bloques de comandos)", fr: "Intégration du shell (blocs de commandes)", az: "Qabıq inteqrasiyası (əmr blokları)",
  },
  setDesc_terminalShellIntegration: {
    tr: "Yeni terminal oturumunda kabuğa geçici bir başlangıç betiği verir (PowerShell, bash, zsh; CMD'de yok). Komut sınırı ve çıkış kodu kabuktan gelir: başarısız komut işaretlenir ve \"Hatayı yapay zekâya sor\" düğmesi çıkar. Profil dosyalarına (.bashrc, $PROFILE…) yazılmaz, veri cihazdan çıkmaz. Yalnız bundan sonra açılan terminalleri etkiler.",
    en: "Gives the shell a temporary startup script in each new terminal session (PowerShell, bash, zsh; not CMD). Command boundaries and exit codes come from the shell: failed commands are marked and an \"Ask AI about the error\" button appears. Your profile files (.bashrc, $PROFILE…) are never written and no data leaves the device. Only affects terminals opened afterwards.",
    de: "Übergibt der Shell in jeder neuen Terminalsitzung ein temporäres Startskript (PowerShell, bash, zsh; nicht CMD). Befehlsgrenzen und Exit-Codes kommen von der Shell: Fehlgeschlagene Befehle werden markiert und die Schaltfläche „KI zum Fehler fragen“ erscheint. Profildateien (.bashrc, $PROFILE…) werden nie beschrieben, es verlassen keine Daten das Gerät. Wirkt nur auf danach geöffnete Terminals.",
    ru: "В каждой новой сессии терминала оболочке передаётся временный стартовый скрипт (PowerShell, bash, zsh; в CMD нет). Границы команд и коды выхода приходят от оболочки: неудачные команды отмечаются, появляется кнопка «Спросить ИИ об ошибке». Файлы профиля (.bashrc, $PROFILE…) не изменяются, данные не покидают устройство. Действует только на терминалы, открытые после включения.",
    ar: "يمنح الصدفة نصًّا مؤقتًا للبدء في كل جلسة طرفية جديدة (PowerShell وbash وzsh؛ لا يشمل CMD). تأتي حدود الأوامر ورموز الخروج من الصدفة: تُعلَّم الأوامر الفاشلة ويظهر زر «اسأل الذكاء الاصطناعي عن الخطأ». لا تُكتب ملفات الملف الشخصي (.bashrc و$PROFILE…) ولا تغادر البيانات الجهاز. يسري على الطرفيات المفتوحة بعد ذلك فقط.",
    es: "Entrega al shell un script de inicio temporal en cada sesión de terminal nueva (PowerShell, bash, zsh; no CMD). Los límites de los comandos y los códigos de salida vienen del shell: los comandos fallidos se marcan y aparece el botón «Preguntar a la IA por el error». Nunca se escriben tus archivos de perfil (.bashrc, $PROFILE…) y ningún dato sale del dispositivo. Solo afecta a los terminales que abras después.",
    fr: "Fournit au shell un script de démarrage temporaire à chaque nouvelle session de terminal (PowerShell, bash, zsh ; pas CMD). Les limites des commandes et les codes de sortie viennent du shell : les commandes en échec sont marquées et le bouton « Demander à l’IA à propos de l’erreur » apparaît. Vos fichiers de profil (.bashrc, $PROFILE…) ne sont jamais modifiés et aucune donnée ne quitte l’appareil. N’affecte que les terminaux ouverts ensuite.",
    az: "Hər yeni terminal sessiyasında qabığa müvəqqəti başlanğıc skripti verir (PowerShell, bash, zsh; CMD-də yoxdur). Əmr sərhədləri və çıxış kodu qabıqdan gəlir: uğursuz əmr işarələnir və \"Xətanı süni intellektdən soruş\" düyməsi çıxır. Profil fayllarına (.bashrc, $PROFILE…) yazılmır, məlumat cihazdan çıxmır. Yalnız bundan sonra açılan terminallara təsir edir.",
  },
  tsCopyHtmlLast: {
    tr: "Son komutun çıktısını renkli HTML olarak kopyala", en: "Copy output of last command as colored HTML", de: "Ausgabe des letzten Befehls als farbiges HTML kopieren", ru: "Копировать вывод последней команды как цветной HTML", ar: "نسخ مخرجات آخر أمر كـ HTML ملوّن", es: "Copiar la salida del último comando como HTML en color", fr: "Copier la sortie de la dernière commande en HTML coloré", az: "Son əmrin çıxışını rəngli HTML kimi kopyala",
  },
  tsCopyHtmlView: {
    tr: "Görünümdeki komutun çıktısını renkli HTML olarak kopyala", en: "Copy output of command in view as colored HTML", de: "Ausgabe des sichtbaren Befehls als farbiges HTML kopieren", ru: "Копировать вывод команды в окне как цветной HTML", ar: "نسخ مخرجات الأمر الظاهر كـ HTML ملوّن", es: "Copiar la salida del comando visible como HTML en color", fr: "Copier la sortie de la commande visible en HTML coloré", az: "Görünən əmrin çıxışını rəngli HTML kimi kopyala",
  },
  tsHtmlCopied: {
    tr: "Renkli HTML olarak kopyalandı ({n} satır).", en: "Copied as colored HTML ({n} lines).", de: "Als farbiges HTML kopiert ({n} Zeilen).", ru: "Скопировано как цветной HTML (строк: {n}).", ar: "تم النسخ كـ HTML ملوّن ({n} سطرًا).", es: "Copiado como HTML en color ({n} líneas).", fr: "Copié en HTML coloré ({n} lignes).", az: "Rəngli HTML kimi kopyalandı ({n} sətir).",
  },
  tsHtmlTextOnly: {
    tr: "Renkli kopya desteklenmiyor: düz metin kopyalandı ({n} satır).", en: "Colored copy is not supported: plain text copied ({n} lines).", de: "Farbiges Kopieren wird nicht unterstützt: Klartext kopiert ({n} Zeilen).", ru: "Цветное копирование не поддерживается: скопирован обычный текст (строк: {n}).", ar: "النسخ الملوّن غير مدعوم: نُسخ نص عادي ({n} سطرًا).", es: "No se admite la copia en color: se copió texto sin formato ({n} líneas).", fr: "La copie en couleur n’est pas prise en charge : texte brut copié ({n} lignes).", az: "Rəngli kopyalama dəstəklənmir: sadə mətn kopyalandı ({n} sətir).",
  },
  tsFailAnnounce: {
    tr: "Komut başarısız oldu (çıkış kodu {code}).", en: "Command failed (exit code {code}).", de: "Befehl fehlgeschlagen (Exit-Code {code}).", ru: "Команда завершилась с ошибкой (код выхода {code}).", ar: "فشل الأمر (رمز الخروج {code}).", es: "El comando falló (código de salida {code}).", fr: "La commande a échoué (code de sortie {code}).", az: "Əmr uğursuz oldu (çıxış kodu {code}).",
  },
  tsAskBtn: {
    tr: "Hatayı yapay zekâya sor", en: "Ask AI about the error", de: "KI zum Fehler fragen", ru: "Спросить ИИ об ошибке", ar: "اسأل الذكاء الاصطناعي عن الخطأ", es: "Preguntar a la IA por el error", fr: "Demander à l’IA à propos de l’erreur", az: "Xətanı süni intellektdən soruş",
  },
  tsAskBtnTitle: {
    tr: "Son komut başarısız oldu (çıkış kodu {code}). Çıktısını yapay zekâya sor (önce onay istenir).", en: "The last command failed (exit code {code}). Ask AI about its output (asks for confirmation first).", de: "Der letzte Befehl ist fehlgeschlagen (Exit-Code {code}). KI zur Ausgabe fragen (vorher wird um Bestätigung gebeten).", ru: "Последняя команда завершилась с ошибкой (код выхода {code}). Спросить ИИ о её выводе (сначала запрашивается подтверждение).", ar: "فشل آخر أمر (رمز الخروج {code}). اسأل الذكاء الاصطناعي عن مخرجاته (يُطلب التأكيد أولًا).", es: "El último comando falló (código de salida {code}). Pregunta a la IA por su salida (antes se pide confirmación).", fr: "La dernière commande a échoué (code de sortie {code}). Interroger l’IA sur sa sortie (une confirmation est demandée d’abord).", az: "Son əmr uğursuz oldu (çıxış kodu {code}). Çıxışını süni intellektdən soruş (əvvəl təsdiq istənir).",
  },
  tsAskTitle: {
    tr: "Başarısız komutun çıktısı yapay zekâya gönderilsin mi?", en: "Send the failed command's output to AI?", de: "Ausgabe des fehlgeschlagenen Befehls an die KI senden?", ru: "Отправить вывод неудачной команды в ИИ?", ar: "هل تريد إرسال مخرجات الأمر الفاشل إلى الذكاء الاصطناعي؟", es: "¿Enviar la salida del comando fallido a la IA?", fr: "Envoyer la sortie de la commande en échec à l’IA ?", az: "Uğursuz əmrin çıxışı süni intellektə göndərilsin?",
  },
  tsAskWhat: {
    tr: "Gidecek veri: komut satırı ve çıktının son {n} satırı. Çalışma klasörü yolu eklenmez.", en: "Data to be sent: the command line and the last {n} lines of its output. The working folder path is not included.", de: "Zu sendende Daten: die Befehlszeile und die letzten {n} Zeilen der Ausgabe. Der Arbeitsordnerpfad wird nicht mitgesendet.", ru: "Будет отправлено: командная строка и последние {n} строк вывода. Путь к рабочей папке не включается.", ar: "البيانات التي ستُرسل: سطر الأمر وآخر {n} سطرًا من المخرجات. لا يُضاف مسار مجلد العمل.", es: "Datos que se enviarán: la línea de comandos y las últimas {n} líneas de la salida. No se incluye la ruta de la carpeta de trabajo.", fr: "Données envoyées : la ligne de commande et les {n} dernières lignes de sa sortie. Le chemin du dossier de travail n’est pas inclus.", az: "Göndəriləcək məlumat: əmr sətri və çıxışın son {n} sətri. İş qovluğunun yolu əlavə edilmir.",
  },
  tsAskLocal: {
    tr: "Alıcı: yerel Ollama, model {model}. Veri bu bilgisayardan çıkmaz.", en: "Recipient: local Ollama, model {model}. The data does not leave this computer.", de: "Empfänger: lokales Ollama, Modell {model}. Die Daten verlassen diesen Computer nicht.", ru: "Получатель: локальный Ollama, модель {model}. Данные не покидают этот компьютер.", ar: "المستلم: Ollama المحلي، النموذج {model}. لا تغادر البيانات هذا الحاسوب.", es: "Destinatario: Ollama local, modelo {model}. Los datos no salen de este equipo.", fr: "Destinataire : Ollama local, modèle {model}. Les données ne quittent pas cet ordinateur.", az: "Alıcı: yerli Ollama, model {model}. Məlumat bu kompüterdən çıxmır.",
  },
  tsAskCloud: {
    tr: "Alıcı: Ollama bulut modeli ({model}). Metin internet üzerinden bulut hizmetine gider.", en: "Recipient: Ollama cloud model ({model}). The text goes over the internet to a cloud service.", de: "Empfänger: Ollama-Cloud-Modell ({model}). Der Text geht über das Internet an einen Cloud-Dienst.", ru: "Получатель: облачная модель Ollama ({model}). Текст уходит через интернет в облачный сервис.", ar: "المستلم: نموذج Ollama السحابي ({model}). يُرسل النص عبر الإنترنت إلى خدمة سحابية.", es: "Destinatario: modelo en la nube de Ollama ({model}). El texto viaja por internet a un servicio en la nube.", fr: "Destinataire : modèle cloud d’Ollama ({model}). Le texte part sur Internet vers un service cloud.", az: "Alıcı: Ollama bulud modeli ({model}). Mətn internet üzərindən bulud xidmətinə gedir.",
  },
  tsAskSecret: {
    tr: "Çıktıda parola, anahtar ya da belirteç olabilir. Aşağıdaki önizlemeyi gözden geçir.", en: "The output may contain a password, key or token. Review the preview below.", de: "Die Ausgabe enthält möglicherweise ein Passwort, einen Schlüssel oder ein Token. Prüfe die Vorschau unten.", ru: "В выводе может быть пароль, ключ или токен. Проверьте предпросмотр ниже.", ar: "قد تحتوي المخرجات على كلمة مرور أو مفتاح أو رمز. راجع المعاينة أدناه.", es: "La salida puede contener una contraseña, clave o token. Revisa la vista previa de abajo.", fr: "La sortie peut contenir un mot de passe, une clé ou un jeton. Vérifiez l’aperçu ci-dessous.", az: "Çıxışda parol, açar və ya token ola bilər. Aşağıdakı önizləməni yoxla.",
  },
  tsAskSecretOk: {
    tr: "Önizlemeyi gözden geçirdim, yine de gönder", en: "I reviewed the preview, send anyway", de: "Ich habe die Vorschau geprüft, trotzdem senden", ru: "Я проверил предпросмотр, всё равно отправить", ar: "راجعتُ المعاينة، أرسل على أي حال", es: "He revisado la vista previa, enviar de todos modos", fr: "J’ai vérifié l’aperçu, envoyer quand même", az: "Önizləməni yoxladım, yenə də göndər",
  },
  tsAskCut: {
    tr: "Çıktı kısaltıldı: yalnız son satırlar gider.", en: "The output was shortened: only the last lines are sent.", de: "Die Ausgabe wurde gekürzt: Es werden nur die letzten Zeilen gesendet.", ru: "Вывод сокращён: отправляются только последние строки.", ar: "تم اختصار المخرجات: تُرسل الأسطر الأخيرة فقط.", es: "La salida se acortó: solo se envían las últimas líneas.", fr: "La sortie a été raccourcie : seules les dernières lignes sont envoyées.", az: "Çıxış qısaldıldı: yalnız son sətirlər göndərilir.",
  },
  tsAskPreview: {
    tr: "Önizleme: gidecek metnin tamamı", en: "Preview: the full text to be sent", de: "Vorschau: der vollständige zu sendende Text", ru: "Предпросмотр: весь отправляемый текст", ar: "معاينة: النص الكامل الذي سيُرسل", es: "Vista previa: el texto completo que se enviará", fr: "Aperçu : le texte complet qui sera envoyé", az: "Önizləmə: göndəriləcək mətnin hamısı",
  },
  tsAskSend: {
    tr: "Gönder", en: "Send", de: "Senden", ru: "Отправить", ar: "إرسال", es: "Enviar", fr: "Envoyer", az: "Göndər",
  },
  tsAskCancel: {
    tr: "Vazgeç", en: "Cancel", de: "Abbrechen", ru: "Отмена", ar: "إلغاء", es: "Cancelar", fr: "Annuler", az: "Vaz keç",
  },
  tsAskSent: {
    tr: "Yapay zekâya gönderildi.", en: "Sent to AI.", de: "An die KI gesendet.", ru: "Отправлено в ИИ.", ar: "تم الإرسال إلى الذكاء الاصطناعي.", es: "Enviado a la IA.", fr: "Envoyé à l’IA.", az: "Süni intellektə göndərildi.",
  },
  tsAskCancelled: {
    tr: "Gönderilmedi: hiçbir veri gitmedi.", en: "Not sent: no data was sent.", de: "Nicht gesendet: Es wurden keine Daten gesendet.", ru: "Не отправлено: данные не передавались.", ar: "لم يُرسل: لم تُرسل أي بيانات.", es: "No enviado: no se envió ningún dato.", fr: "Non envoyé : aucune donnée n’a été transmise.", az: "Göndərilmədi: heç bir məlumat getmədi.",
  },
  tsAskNone: {
    tr: "Başarısız komut bulunamadı.", en: "No failed command found.", de: "Kein fehlgeschlagener Befehl gefunden.", ru: "Неудачная команда не найдена.", ar: "لم يُعثر على أمر فاشل.", es: "No se encontró ningún comando fallido.", fr: "Aucune commande en échec trouvée.", az: "Uğursuz əmr tapılmadı.",
  },
  tsAskIntro: {
    tr: "Bir terminal komutu başarısız oldu (çıkış kodu {code}, kabuk: {shell}). Hatanın nedenini kısaca açıkla ve nasıl düzeltileceğini adım adım söyle.", en: "A terminal command failed (exit code {code}, shell: {shell}). Briefly explain the cause of the error and tell me step by step how to fix it.", de: "Ein Terminalbefehl ist fehlgeschlagen (Exit-Code {code}, Shell: {shell}). Erkläre kurz die Ursache des Fehlers und sage mir Schritt für Schritt, wie ich ihn behebe.", ru: "Команда в терминале завершилась с ошибкой (код выхода {code}, оболочка: {shell}). Кратко объясни причину ошибки и по шагам расскажи, как её исправить.", ar: "فشل أمر في الطرفية (رمز الخروج {code}، الصدفة: {shell}). اشرح سبب الخطأ باختصار وأخبرني خطوة بخطوة كيف أصلحه.", es: "Falló un comando de la terminal (código de salida {code}, shell: {shell}). Explica brevemente la causa del error y dime paso a paso cómo corregirlo.", fr: "Une commande du terminal a échoué (code de sortie {code}, shell : {shell}). Explique brièvement la cause de l’erreur et indique-moi pas à pas comment la corriger.", az: "Terminal əmri uğursuz oldu (çıxış kodu {code}, qabıq: {shell}). Xətanın səbəbini qısa izah et və necə düzəldiləcəyini addım-addım de.",
  },
  tsAskCmdLabel: {
    tr: "Komut:", en: "Command:", de: "Befehl:", ru: "Команда:", ar: "الأمر:", es: "Comando:", fr: "Commande :", az: "Əmr:",
  },
  tsAskOutLabel: {
    tr: "Çıktı (son satırlar):", en: "Output (last lines):", de: "Ausgabe (letzte Zeilen):", ru: "Вывод (последние строки):", ar: "المخرجات (آخر الأسطر):", es: "Salida (últimas líneas):", fr: "Sortie (dernières lignes) :", az: "Çıxış (son sətirlər):",
  },
  tsSplitNav: {
    tr: "Bölmeler arasında Alt+Ok ile geç", en: "Move between panes with Alt+Arrow", de: "Mit Alt+Pfeil zwischen Bereichen wechseln", ru: "Переход между панелями: Alt+стрелка", ar: "التنقل بين الألواح بـ Alt+السهم", es: "Cambia entre paneles con Alt+Flecha", fr: "Passer d’un volet à l’autre avec Alt+Flèche", az: "Bölmələr arasında Alt+Ox ilə keç",
  },
  tsSplitRestored: {
    tr: "Bölme düzeni geri yüklendi: {n} terminal.", en: "Split layout restored: {n} terminals.", de: "Teilungslayout wiederhergestellt: {n} Terminals.", ru: "Раскладка разделения восстановлена: терминалов: {n}.", ar: "تمت استعادة تخطيط التقسيم: {n} طرفيات.", es: "Diseño de división restaurado: {n} terminales.", fr: "Disposition de division restaurée : {n} terminaux.", az: "Bölmə düzeni bərpa olundu: {n} terminal.",
  },
  tsErrDigestBtn: {
    tr: "Hataları kopyala", en: "Copy errors", de: "Fehler kopieren", ru: "Копировать ошибки", ar: "نسخ الأخطاء", es: "Copiar errores", fr: "Copier les erreurs", az: "Xətaları kopyala",
  },
  tsErrDigestTip: {
    tr: "Çıktıdan yalnız hata satırlarını ayıklayıp panoya kopyalar (yerelde, hiçbir yere gönderilmez)", en: "Extracts only the error lines from the output and copies them to the clipboard (local, nothing is sent)", de: "Extrahiert nur die Fehlerzeilen und kopiert sie in die Zwischenablage (lokal, nichts wird gesendet)", ru: "Выбирает из вывода только строки с ошибками и копирует в буфер (локально, ничего не отправляется)", ar: "يستخرج أسطر الأخطاء فقط من المخرجات وينسخها إلى الحافظة (محليًا، لا يُرسل شيء)", es: "Extrae solo las líneas de error de la salida y las copia al portapapeles (local, no se envía nada)", fr: "Extrait seulement les lignes d’erreur de la sortie et les copie dans le presse-papiers (local, rien n’est envoyé)", az: "Çıxışdan yalnız xəta sətirlərini ayırıb mübadilə buferinə kopyalayır (yerli, heç nə göndərilmir)",
  },
  tsErrDigestDone: {
    tr: "{n} hata satırı kopyalandı ({total} satırdan)", en: "Copied {n} error lines (of {total})", de: "{n} Fehlerzeilen kopiert (von {total})", ru: "Скопировано строк с ошибками: {n} (из {total})", ar: "تم نسخ {n} سطر خطأ (من {total})", es: "Copiadas {n} líneas de error (de {total})", fr: "{n} lignes d’erreur copiées (sur {total})", az: "{n} xəta sətri kopyalandı ({total} sətirdən)",
  },
  tsNlThinking: {
    tr: "Komut öneriliyor…", en: "Suggesting a command…", de: "Befehl wird vorgeschlagen …", ru: "Подбираю команду…", ar: "جارٍ اقتراح أمر…", es: "Sugiriendo un comando…", fr: "Suggestion d’une commande…", az: "Əmr təklif olunur…",
  },
  tsNlReady: {
    tr: "Önerilen komut satıra yazıldı ({risk}). Çalıştırmak için Enter'a bas.", en: "Suggested command typed on the line ({risk}). Press Enter to run it.", de: "Vorgeschlagener Befehl in die Zeile geschrieben ({risk}). Zum Ausführen Enter drücken.", ru: "Предложенная команда введена в строку ({risk}). Нажмите Enter для запуска.", ar: "تمت كتابة الأمر المقترح في السطر ({risk}). اضغط Enter لتشغيله.", es: "Comando sugerido escrito en la línea ({risk}). Pulsa Enter para ejecutarlo.", fr: "Commande suggérée saisie sur la ligne ({risk}). Appuie sur Entrée pour l’exécuter.", az: "Təklif olunan əmr sətrə yazıldı ({risk}). İcra üçün Enter bas.",
  },
  tsNlFailed: {
    tr: "Komut önerilemedi (yerel Ollama çalışıyor ve model kurulu mu?)", en: "Could not suggest a command (is local Ollama running with a model?)", de: "Befehl konnte nicht vorgeschlagen werden (läuft lokales Ollama mit Modell?)", ru: "Не удалось предложить команду (запущен ли локальный Ollama с моделью?)", ar: "تعذّر اقتراح أمر (هل يعمل Ollama المحلي مع نموذج؟)", es: "No se pudo sugerir un comando (¿Ollama local en marcha con un modelo?)", fr: "Impossible de suggérer une commande (Ollama local actif avec un modèle ?)", az: "Əmr təklif edilə bilmədi (yerli Ollama və model hazırdırmı?)",
  },
  tsNlRisk_read: {
    tr: "salt okunur", en: "read-only", de: "nur lesend", ru: "только чтение", ar: "قراءة فقط", es: "solo lectura", fr: "lecture seule", az: "yalnız oxuma",
  },
  tsNlRisk_write: {
    tr: "dosya değiştirir", en: "writes files", de: "ändert Dateien", ru: "меняет файлы", ar: "يعدّل الملفات", es: "modifica archivos", fr: "modifie des fichiers", az: "faylları dəyişir",
  },
  tsNlRisk_network: {
    tr: "ağa erişir", en: "uses the network", de: "nutzt das Netzwerk", ru: "использует сеть", ar: "يستخدم الشبكة", es: "usa la red", fr: "utilise le réseau", az: "şəbəkədən istifadə edir",
  },
  tsNlRisk_destructive: {
    tr: "YIKICI", en: "DESTRUCTIVE", de: "ZERSTÖRERISCH", ru: "ДЕСТРУКТИВНАЯ", ar: "مدمّر", es: "DESTRUCTIVO", fr: "DESTRUCTIVE", az: "MƏHVEDİCİ",
  },
  tsNlRisk_privileged: {
    tr: "YÖNETİCİ YETKİSİ", en: "PRIVILEGED", de: "PRIVILEGIERT", ru: "ПРИВИЛЕГИРОВАННАЯ", ar: "بصلاحيات مرتفعة", es: "PRIVILEGIADO", fr: "PRIVILÉGIÉE", az: "İMTİYAZLI",
  },
  set_termNlCommand: {
    tr: "Terminalde '# istek' ile komut öner", en: "Suggest commands from '# request' in the terminal", de: "Befehle aus '# Anfrage' im Terminal vorschlagen", ru: "Предлагать команды по '# запрос' в терминале", ar: "اقتراح أوامر من '# طلب' في الطرفية", es: "Sugerir comandos con '# petición' en el terminal", fr: "Suggérer des commandes depuis '# demande' dans le terminal", az: "Terminalda '# sorğu' ilə əmr təklif et",
  },
  setDesc_termNlCommand: {
    tr: "Satırı '# ' ile başlatıp Enter'a basınca yazdığın istek yalnız bu bilgisayardaki Ollama'ya gider; önerilen komut satıra yazılır, çalıştırmazsın Enter'a basmadıkça. Kapalı varsayılan.", en: "When you start a line with '# ' and press Enter, your request goes only to Ollama on this computer; the suggested command is typed on the line and never runs until you press Enter. Off by default.", de: "Beginnt eine Zeile mit '# ' und drückst du Enter, geht deine Anfrage nur an Ollama auf diesem Rechner; der Befehl wird in die Zeile geschrieben und läuft erst nach Enter. Standardmäßig aus.", ru: "Если начать строку с '# ' и нажать Enter, запрос уходит только в Ollama на этом компьютере; команда вписывается в строку и не выполняется без Enter. По умолчанию выключено.", ar: "عند بدء السطر بـ '# ' والضغط على Enter يُرسل طلبك إلى Ollama على هذا الجهاز فقط؛ يُكتب الأمر في السطر ولا يُنفَّذ حتى تضغط Enter. معطّل افتراضيًا.", es: "Si empiezas una línea con '# ' y pulsas Enter, tu petición va solo al Ollama de este equipo; el comando se escribe en la línea y no se ejecuta hasta que pulses Enter. Desactivado por defecto.", fr: "Si tu commences une ligne par '# ' et appuies sur Entrée, ta demande va uniquement à Ollama sur cet ordinateur ; la commande est saisie sur la ligne et ne s’exécute qu’après Entrée. Désactivé par défaut.", az: "Sətri '# ' ilə başlayıb Enter basanda sorğun yalnız bu kompüterdəki Ollama-ya gedir; təklif olunan əmr sətrə yazılır və Enter basmayana qədər icra olunmur. Defolt olaraq söndürülüb.",
  },
} satisfies Record<string, Dict>;

export type ShellIntTextKey = keyof typeof SHELLINT_TEXT;

registerTexts(SHELLINT_TEXT);
