// Yerel eklenti çalışma ortamı metinleri (8 dil): ayar, onay penceresi, komut paleti, durdurma bildirimleri. Kural: docs/brain/actions/extensions.md, security-kvkk.md
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const EXTSB_TEXT = {
  set_extSandbox: {
    tr: "Yerel eklentileri çalıştır (deneysel)", en: "Run local extensions (experimental)", de: "Lokale Erweiterungen ausführen (experimentell)", ru: "Запускать локальные расширения (экспериментально)", ar: "تشغيل الإضافات المحلية (تجريبي)", es: "Ejecutar extensiones locales (experimental)", fr: "Exécuter les extensions locales (expérimental)", az: "Yerli əlavələri işlət (eksperimental)",
  },
  setDesc_extSandbox: {
    tr: "Açıkken çalışma klasöründeki .nova/extensions/<ad>/ eklentileri (extension.json + main.js) yalıtılmış bir ortamda çalışır: ağa çıkamaz, dosya yazamaz; yalnız ileti gösterebilir ve izin verirsen etkin dosyanın metnini okuyabilir. Her eklenti için kod özetine bağlı açık onayın istenir; kod değişirse yeniden sorulur. Güvenilmeyen klasörde ve uzak (SSH) çalışma alanında çalışmaz. Eklenti verisi cihazdan çıkmaz. Yalnız masaüstü uygulamasında geçerlidir; yalnız tanıdığın kodu çalıştır.",
    en: "When on, extensions in the workspace's .nova/extensions/<name>/ (extension.json + main.js) run in an isolated environment: no network, no file writes; they can only show messages and, if you allow it, read the text of the active file. Each extension needs your explicit approval tied to its code digest; if the code changes you are asked again. They do not run in untrusted folders or remote (SSH) workspaces. Extension data never leaves your device. Desktop app only; run only code you know.",
    de: "Wenn aktiv, laufen Erweiterungen aus .nova/extensions/<Name>/ des Arbeitsordners (extension.json + main.js) in einer isolierten Umgebung: kein Netzwerk, keine Dateischreibzugriffe; sie können nur Meldungen anzeigen und, wenn du es erlaubst, den Text der aktiven Datei lesen. Jede Erweiterung braucht deine ausdrückliche, an die Code-Prüfsumme gebundene Freigabe; ändert sich der Code, wird erneut gefragt. In nicht vertrauenswürdigen Ordnern und Remote-Arbeitsbereichen (SSH) laufen sie nicht. Erweiterungsdaten verlassen dein Gerät nie. Nur Desktop-App; führe nur Code aus, den du kennst.",
    ru: "Если включено, расширения из .nova/extensions/<имя>/ рабочей папки (extension.json + main.js) работают в изолированной среде: без сети и без записи файлов; они могут только показывать сообщения и, если ты разрешишь, читать текст активного файла. Для каждого расширения нужно твоё явное подтверждение, привязанное к хэшу кода; при изменении кода спросят снова. В недоверенных папках и удалённых (SSH) рабочих областях не запускаются. Данные расширений не покидают устройство. Только в настольном приложении; запускай только знакомый код.",
    ar: "عند التفعيل تعمل إضافات المجلد .nova/extensions/<الاسم>/ (extension.json + main.js) في بيئة معزولة: بلا شبكة وبلا كتابة ملفات؛ تستطيع فقط عرض الرسائل، وقراءة نص الملف النشط إن سمحتَ بذلك. تحتاج كل إضافة إلى موافقتك الصريحة المرتبطة ببصمة شيفرتها؛ وإذا تغيّرت الشيفرة يُطلب تأكيدك من جديد. لا تعمل في المجلدات غير الموثوقة ولا في مساحات العمل البعيدة (SSH). لا تغادر بيانات الإضافة جهازك. لتطبيق سطح المكتب فقط؛ شغّل الشيفرة التي تعرفها فقط.",
    es: "Si está activado, las extensiones de .nova/extensions/<nombre>/ de la carpeta de trabajo (extension.json + main.js) se ejecutan en un entorno aislado: sin red y sin escribir archivos; solo pueden mostrar mensajes y, si lo permites, leer el texto del archivo activo. Cada extensión necesita tu aprobación explícita ligada al resumen de su código; si el código cambia, se te vuelve a preguntar. No se ejecutan en carpetas no confiables ni en espacios remotos (SSH). Los datos de la extensión no salen de tu dispositivo. Solo en la aplicación de escritorio; ejecuta solo código que conozcas.",
    fr: "Activé, les extensions de .nova/extensions/<nom>/ du dossier de travail (extension.json + main.js) s’exécutent dans un environnement isolé : pas de réseau, pas d’écriture de fichiers ; elles peuvent seulement afficher des messages et, si tu l’autorises, lire le texte du fichier actif. Chaque extension exige ton approbation explicite liée à l’empreinte de son code ; si le code change, on te redemande. Elles ne s’exécutent pas dans un dossier non approuvé ni un espace distant (SSH). Les données de l’extension ne quittent jamais ton appareil. Application de bureau uniquement ; n’exécute que du code que tu connais.",
    az: "Açıq olanda iş qovluğundakı .nova/extensions/<ad>/ əlavələri (extension.json + main.js) təcrid olunmuş mühitdə işləyir: şəbəkəyə çıxa bilmir, fayl yaza bilmir; yalnız mesaj göstərə və icazə versən aktiv faylın mətnini oxuya bilər. Hər əlavə üçün kod xülasəsinə bağlı açıq təsdiqin istənilir; kod dəyişsə yenidən soruşulur. Etibarsız qovluqda və uzaq (SSH) iş sahəsində işləmir. Əlavə məlumatı cihazdan çıxmır. Yalnız masaüstü tətbiqində; yalnız tanıdığın kodu işlət.",
  },
  esbTitle: {
    tr: "Eklentiyi etkinleştir", en: "Enable extension", de: "Erweiterung aktivieren", ru: "Включить расширение", ar: "تفعيل الإضافة", es: "Activar la extensión", fr: "Activer l’extension", az: "Əlavəni aktivləşdir",
  },
  esbBody: {
    tr: "“{name}” {version} yerel eklentisi bu klasörde çalışmak istiyor.", en: "The local extension “{name}” {version} wants to run in this folder.", de: "Die lokale Erweiterung „{name}“ {version} möchte in diesem Ordner laufen.", ru: "Локальное расширение «{name}» {version} хочет работать в этой папке.", ar: "تريد الإضافة المحلية «{name}» {version} العمل في هذا المجلد.", es: "La extensión local «{name}» {version} quiere ejecutarse en esta carpeta.", fr: "L’extension locale « {name} » {version} souhaite s’exécuter dans ce dossier.", az: "Yerli “{name}” {version} əlavəsi bu qovluqda işləmək istəyir.",
  },
  esbSource: {
    tr: "Kaynak: Yerel, imzasız, doğrulanmamış", en: "Source: Local, unsigned, unverified", de: "Quelle: Lokal, unsigniert, ungeprüft", ru: "Источник: локальное, без подписи, не проверено", ar: "المصدر: محلي، غير موقّع، غير موثّق", es: "Origen: local, sin firma, sin verificar", fr: "Source : locale, non signée, non vérifiée", az: "Mənbə: yerli, imzasız, təsdiqlənməmiş",
  },
  esbPermsTitle: {
    tr: "İstenen izinler", en: "Requested permissions", de: "Angeforderte Berechtigungen", ru: "Запрашиваемые разрешения", ar: "الأذونات المطلوبة", es: "Permisos solicitados", fr: "Autorisations demandées", az: "İstənilən icazələr",
  },
  esbPermNone: {
    tr: "İzin yok: yalnız ileti gösterebilir.", en: "No permissions: it can only show messages.", de: "Keine Berechtigungen: kann nur Meldungen anzeigen.", ru: "Разрешений нет: может только показывать сообщения.", ar: "لا أذونات: يمكنها عرض الرسائل فقط.", es: "Sin permisos: solo puede mostrar mensajes.", fr: "Aucune autorisation : peut seulement afficher des messages.", az: "İcazə yoxdur: yalnız mesaj göstərə bilər.",
  },
  esbPermRead: {
    tr: "Etkin dosyanın metnini okur", en: "Reads the text of the active file", de: "Liest den Text der aktiven Datei", ru: "Читает текст активного файла", ar: "تقرأ نص الملف النشط", es: "Lee el texto del archivo activo", fr: "Lit le texte du fichier actif", az: "Aktiv faylın mətnini oxuyur",
  },
  esbDigest: {
    tr: "Kod özeti (SHA-256)", en: "Code digest (SHA-256)", de: "Code-Prüfsumme (SHA-256)", ru: "Хэш кода (SHA-256)", ar: "بصمة الشيفرة (SHA-256)", es: "Resumen del código (SHA-256)", fr: "Empreinte du code (SHA-256)", az: "Kod xülasəsi (SHA-256)",
  },
  esbWarn: {
    tr: "Bu eklenti kodu bilgisayarında yalıtılmış bir ortamda çalışır ve ağa çıkamaz. Yalnız tanıdığın kodu çalıştır. Kod değişirse yeniden onay istenir.", en: "This extension code runs in an isolated environment on your computer and cannot reach the network. Only run code you know. If the code changes, you will be asked again.", de: "Dieser Erweiterungscode läuft isoliert auf deinem Computer und hat keinen Netzzugang. Führe nur Code aus, den du kennst. Ändert sich der Code, wird erneut gefragt.", ru: "Код расширения выполняется на твоём компьютере в изолированной среде и не имеет доступа к сети. Запускай только знакомый код. Если код изменится, подтверждение запросят снова.", ar: "تعمل شيفرة هذه الإضافة في بيئة معزولة على جهازك ولا يمكنها الوصول إلى الشبكة. شغّل الشيفرة التي تعرفها فقط. إذا تغيّرت الشيفرة سيُطلب تأكيدك من جديد.", es: "El código de esta extensión se ejecuta aislado en tu equipo y no puede acceder a la red. Ejecuta solo código que conozcas. Si el código cambia, se te volverá a preguntar.", fr: "Le code de cette extension s’exécute de façon isolée sur ton ordinateur et n’a pas accès au réseau. N’exécute que du code que tu connais. Si le code change, une nouvelle confirmation sera demandée.", az: "Bu əlavənin kodu kompüterində təcrid olunmuş mühitdə işləyir və şəbəkəyə çıxa bilmir. Yalnız tanıdığın kodu işlət. Kod dəyişsə yenidən təsdiq istənilər.",
  },
  esbAllow: {
    tr: "Etkinleştir", en: "Enable", de: "Aktivieren", ru: "Включить", ar: "تفعيل", es: "Activar", fr: "Activer", az: "Aktivləşdir",
  },
  esbDeny: {
    tr: "Vazgeç", en: "Cancel", de: "Abbrechen", ru: "Отмена", ar: "إلغاء", es: "Cancelar", fr: "Annuler", az: "İmtina",
  },
  esbCmdEnable: {
    tr: "Eklentiyi etkinleştir: {name}", en: "Enable extension: {name}", de: "Erweiterung aktivieren: {name}", ru: "Включить расширение: {name}", ar: "تفعيل الإضافة: {name}", es: "Activar extensión: {name}", fr: "Activer l’extension : {name}", az: "Əlavəni aktivləşdir: {name}",
  },
  esbCmdRevoke: {
    tr: "Bu klasördeki eklenti onaylarını kaldır", en: "Remove extension approvals for this folder", de: "Erweiterungs-Freigaben für diesen Ordner entfernen", ru: "Отозвать подтверждения расширений для этой папки", ar: "إزالة موافقات الإضافات لهذا المجلد", es: "Quitar las aprobaciones de extensiones de esta carpeta", fr: "Retirer les approbations d’extensions pour ce dossier", az: "Bu qovluqdakı əlavə təsdiqlərini sil",
  },
  esbRevoked: {
    tr: "Bu klasördeki eklenti onayları kaldırıldı.", en: "Extension approvals for this folder were removed.", de: "Erweiterungs-Freigaben für diesen Ordner wurden entfernt.", ru: "Подтверждения расширений для этой папки отозваны.", ar: "أُزيلت موافقات الإضافات لهذا المجلد.", es: "Se quitaron las aprobaciones de extensiones de esta carpeta.", fr: "Les approbations d’extensions de ce dossier ont été retirées.", az: "Bu qovluqdakı əlavə təsdiqləri silindi.",
  },
  esbStopped: {
    tr: "“{name}” eklentisi durduruldu: {reason}.", en: "Extension “{name}” was stopped: {reason}.", de: "Erweiterung „{name}“ wurde gestoppt: {reason}.", ru: "Расширение «{name}» остановлено: {reason}.", ar: "تم إيقاف الإضافة «{name}»: {reason}.", es: "La extensión «{name}» se detuvo: {reason}.", fr: "L’extension « {name} » a été arrêtée : {reason}.", az: "“{name}” əlavəsi dayandırıldı: {reason}.",
  },
  esbWhyTimeout: {
    tr: "zaman aşımı", en: "timeout", de: "Zeitüberschreitung", ru: "тайм-аут", ar: "انتهت المهلة", es: "tiempo agotado", fr: "délai dépassé", az: "vaxt aşımı",
  },
  esbWhyLimit: {
    tr: "sınır aşıldı", en: "limit exceeded", de: "Grenze überschritten", ru: "превышен лимит", ar: "تم تجاوز الحد", es: "límite superado", fr: "limite dépassée", az: "limit aşıldı",
  },
  esbWhyCrash: {
    tr: "çöktü", en: "crashed", de: "abgestürzt", ru: "сбой", ar: "تعطّلت", es: "falló", fr: "plantage", az: "çökdü",
  },
  esbWhyBad: {
    tr: "geçersiz ileti", en: "invalid message", de: "ungültige Nachricht", ru: "недопустимое сообщение", ar: "رسالة غير صالحة", es: "mensaje no válido", fr: "message invalide", az: "yanlış mesaj",
  },
  esbWhyStart: {
    tr: "başlatılamadı", en: "could not start", de: "Start fehlgeschlagen", ru: "не удалось запустить", ar: "تعذّر التشغيل", es: "no se pudo iniciar", fr: "démarrage impossible", az: "başladıla bilmədi",
  },
  esbWhyHang: {
    tr: "yanıt vermiyor", en: "not responding", de: "reagiert nicht", ru: "не отвечает", ar: "لا تستجيب", es: "no responde", fr: "ne répond plus", az: "cavab vermir",
  },
  esbWhyMemory: {
    tr: "bellek sınırı aşıldı", en: "memory limit exceeded", de: "Speichergrenze überschritten", ru: "превышен лимит памяти", ar: "تم تجاوز حد الذاكرة", es: "límite de memoria superado", fr: "limite de mémoire dépassée", az: "yaddaş limiti aşıldı",
  },
  esbSlow: {
    tr: "“{name}” eklentisi yavaş: yanıtı {ms} ms gecikiyor. Sürerse eklenti durdurulur.", en: "Extension “{name}” is slow: its reply is delayed by {ms} ms. If this continues, it will be stopped.", de: "Erweiterung „{name}“ ist langsam: Die Antwort verzögert sich um {ms} ms. Hält das an, wird sie gestoppt.", ru: "Расширение «{name}» тормозит: ответ задерживается на {ms} мс. Если так продолжится, оно будет остановлено.", ar: "الإضافة «{name}» بطيئة: يتأخر ردها {ms} مللي ثانية. إن استمر ذلك فسيتم إيقافها.", es: "La extensión «{name}» va lenta: su respuesta se retrasa {ms} ms. Si continúa, se detendrá.", fr: "L’extension « {name} » est lente : sa réponse tarde de {ms} ms. Si cela continue, elle sera arrêtée.", az: "“{name}” əlavəsi yavaşdır: cavabı {ms} ms gecikir. Davam etsə əlavə dayandırılacaq.",
  },
  esbHeavy: {
    tr: "“{name}” eklentisi çok bellek kullanıyor (yaklaşık {mb} MB). Artmaya devam ederse eklenti durdurulur.", en: "Extension “{name}” uses a lot of memory (about {mb} MB). If it keeps growing, it will be stopped.", de: "Erweiterung „{name}“ belegt viel Speicher (etwa {mb} MB). Wächst er weiter, wird sie gestoppt.", ru: "Расширение «{name}» использует много памяти (около {mb} МБ). Если рост продолжится, оно будет остановлено.", ar: "الإضافة «{name}» تستهلك ذاكرة كبيرة (نحو {mb} ميغابايت). إن استمر ارتفاعها فسيتم إيقافها.", es: "La extensión «{name}» usa mucha memoria (unos {mb} MB). Si sigue creciendo, se detendrá.", fr: "L’extension « {name} » utilise beaucoup de mémoire (environ {mb} Mo). Si elle continue d’augmenter, elle sera arrêtée.", az: "“{name}” əlavəsi çox yaddaş işlədir (təxminən {mb} MB). Artmağa davam etsə dayandırılacaq.",
  },
  esbCmdStatus: {
    tr: "Eklenti durumunu göster (yanıt süresi, bellek)", en: "Show extension status (response time, memory)", de: "Erweiterungsstatus anzeigen (Antwortzeit, Speicher)", ru: "Показать состояние расширений (время ответа, память)", ar: "عرض حالة الإضافات (زمن الاستجابة، الذاكرة)", es: "Mostrar estado de las extensiones (tiempo de respuesta, memoria)", fr: "Afficher l’état des extensions (temps de réponse, mémoire)", az: "Əlavə vəziyyətini göstər (cavab vaxtı, yaddaş)",
  },
  esbStatusLine: {
    tr: "{name}: yanıt {ms} ms · CPU %{cpu} · bellek {mb} MB", en: "{name}: reply {ms} ms · CPU {cpu}% · memory {mb} MB", de: "{name}: Antwort {ms} ms · CPU {cpu} % · Speicher {mb} MB", ru: "{name}: ответ {ms} мс · CPU {cpu}% · память {mb} МБ", ar: "{name}: الرد {ms} مللي ثانية · المعالج {cpu}٪ · الذاكرة {mb} ميغابايت", es: "{name}: respuesta {ms} ms · CPU {cpu} % · memoria {mb} MB", fr: "{name} : réponse {ms} ms · CPU {cpu} % · mémoire {mb} Mo", az: "{name}: cavab {ms} ms · CPU {cpu}% · yaddaş {mb} MB",
  },
  esbStatusNoMem: {
    tr: "{name}: yanıt {ms} ms · bellek ölçülemiyor", en: "{name}: reply {ms} ms · memory not measurable", de: "{name}: Antwort {ms} ms · Speicher nicht messbar", ru: "{name}: ответ {ms} мс · память не измеряется", ar: "{name}: الرد {ms} مللي ثانية · تعذّر قياس الذاكرة", es: "{name}: respuesta {ms} ms · memoria no medible", fr: "{name} : réponse {ms} ms · mémoire non mesurable", az: "{name}: cavab {ms} ms · yaddaş ölçülə bilmir",
  },
  esbRunFailed: {
    tr: "“{name}” komutu hata verdi.", en: "Command of “{name}” failed.", de: "Befehl von „{name}“ ist fehlgeschlagen.", ru: "Команда «{name}» завершилась с ошибкой.", ar: "فشل أمر الإضافة «{name}».", es: "El comando de «{name}» falló.", fr: "La commande de « {name} » a échoué.", az: "“{name}” əmri xəta verdi.",
  },
  esbApproveFailed: {
    tr: "Eklenti dosyaları değişti; onay verilemedi. Klasörü yeniden aç.", en: "Extension files changed; approval failed. Reopen the folder.", de: "Die Erweiterungsdateien haben sich geändert; Freigabe fehlgeschlagen. Öffne den Ordner erneut.", ru: "Файлы расширения изменились; подтверждение не удалось. Открой папку заново.", ar: "تغيّرت ملفات الإضافة؛ تعذّرت الموافقة. أعد فتح المجلد.", es: "Los archivos de la extensión cambiaron; no se pudo aprobar. Vuelve a abrir la carpeta.", fr: "Les fichiers de l’extension ont changé ; approbation impossible. Rouvre le dossier.", az: "Əlavənin faylları dəyişib; təsdiq alınmadı. Qovluğu yenidən aç.",
  },
  esbClose: {
    tr: "Kapat", en: "Close", de: "Schließen", ru: "Закрыть", ar: "إغلاق", es: "Cerrar", fr: "Fermer", az: "Bağla",
  },
  oiExtChanged: {
    tr: "“{name}” eklentisinin kodu çalışırken değişti; eklenti durduruldu. Yeniden çalıştırmak için paletten “Etkinleştir” komutuyla değişikliği gözden geçirip onayla.",
    en: "The code of “{name}” changed while it was running; the extension was stopped. To run it again, review the change and approve it with the “Enable” command in the palette.",
    de: "Der Code von „{name}“ hat sich während der Ausführung geändert; die Erweiterung wurde gestoppt. Prüfe die Änderung und bestätige sie über den Befehl „Aktivieren“ in der Palette, um sie erneut zu starten.",
    ru: "Код расширения «{name}» изменился во время работы; расширение остановлено. Чтобы запустить его снова, проверь изменение и подтверди его командой «Включить» в палитре.",
    ar: "تغيّر كود الإضافة «{name}» أثناء تشغيلها فتم إيقافها. لتشغيلها مجددًا راجع التغيير ووافق عليه عبر أمر «تفعيل» في لوحة الأوامر.",
    es: "El código de «{name}» cambió mientras se ejecutaba; la extensión se detuvo. Para ejecutarla de nuevo, revisa el cambio y apruébalo con el comando «Activar» de la paleta.",
    fr: "Le code de « {name} » a changé pendant l’exécution ; l’extension a été arrêtée. Pour la relancer, examine la modification et approuve-la avec la commande « Activer » de la palette.",
    az: "“{name}” əlavəsinin kodu işləyərkən dəyişdi; əlavə dayandırıldı. Yenidən işə salmaq üçün dəyişikliyə baxıb paletdəki “Aktivləşdir” əmri ilə təsdiqlə.",
  },
  esbStatusExtra: {
    tr: "çalışma {up} · {err} reddedilen çağrı · izin: {perm}", en: "up {up} · {err} refused calls · permissions: {perm}", de: "Laufzeit {up} · {err} abgelehnte Aufrufe · Rechte: {perm}", ru: "работает {up} · отклонённых вызовов: {err} · разрешения: {perm}", ar: "يعمل منذ {up} · {err} استدعاءات مرفوضة · الأذونات: {perm}", es: "activa {up} · {err} llamadas rechazadas · permisos: {perm}", fr: "actif depuis {up} · {err} appels refusés · permissions : {perm}", az: "işləyir {up} · {err} rədd edilən çağırış · icazələr: {perm}",
  },
} satisfies Record<string, Dict>;

export type ExtSbTextKey = keyof typeof EXTSB_TEXT;

registerTexts(EXTSB_TEXT);
