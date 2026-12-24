// Eklenti imzası metinleri (8 dil): onay penceresindeki imza/yazar parmak izi bölümü, "geliştirici modu" rozeti, engel nedenleri. Kural: docs/brain/actions/extensions.md
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const EXTSIG_TEXT = {
  esbSigDev: {
    tr: "Geliştirici modu (imzasız)", en: "Developer mode (unsigned)", de: "Entwicklermodus (unsigniert)", ru: "Режим разработчика (без подписи)", ar: "وضع المطوّر (بلا توقيع)", es: "Modo desarrollador (sin firma)", fr: "Mode développeur (non signé)", az: "Developer rejimi (imzasız)",
  },
  esbSigDevNote: {
    tr: "Bu eklenti imzasız: yayımcısı doğrulanamaz ve değişiklikleri bir imzayla izlenmez. Yalnız kendi yazdığın ya da satır satır incelediğin kodu etkinleştir.",
    en: "This extension is unsigned: its publisher cannot be verified and changes are not tracked by a signature. Enable only code you wrote or reviewed line by line.",
    de: "Diese Erweiterung ist unsigniert: Der Herausgeber lässt sich nicht prüfen und Änderungen werden nicht per Signatur nachverfolgt. Aktiviere nur Code, den du selbst geschrieben oder Zeile für Zeile geprüft hast.",
    ru: "Это расширение без подписи: издателя нельзя проверить, а изменения не отслеживаются подписью. Включай только код, который написал сам или проверил построчно.",
    ar: "هذه الإضافة بلا توقيع: لا يمكن التحقق من ناشرها ولا تُتتبَّع تغييراتها بتوقيع. فعّل فقط الشيفرة التي كتبتها أو راجعتها سطرًا بسطر.",
    es: "Esta extensión no está firmada: no se puede verificar su editor y los cambios no se rastrean con una firma. Activa solo código que hayas escrito o revisado línea por línea.",
    fr: "Cette extension n’est pas signée : son éditeur ne peut pas être vérifié et les modifications ne sont pas suivies par une signature. N’active que du code que tu as écrit ou relu ligne par ligne.",
    az: "Bu əlavə imzasızdır: naşiri yoxlanıla bilməz və dəyişikliklər imza ilə izlənmir. Yalnız özünün yazdığı və ya sətir-sətir yoxladığın kodu aktivləşdir.",
  },
  esbSigDevTag: {
    tr: "imzasız", en: "unsigned", de: "unsigniert", ru: "без подписи", ar: "بلا توقيع", es: "sin firma", fr: "non signé", az: "imzasız",
  },
  esbSigSigned: {
    tr: "İmzalı paket · yayımcı: {publisher}", en: "Signed package · publisher: {publisher}", de: "Signiertes Paket · Herausgeber: {publisher}", ru: "Подписанный пакет · издатель: {publisher}", ar: "حزمة موقّعة · الناشر: {publisher}", es: "Paquete firmado · editor: {publisher}", fr: "Paquet signé · éditeur : {publisher}", az: "İmzalı paket · naşir: {publisher}",
  },
  esbSigSignedTag: {
    tr: "imzalı: {publisher}", en: "signed: {publisher}", de: "signiert: {publisher}", ru: "подписано: {publisher}", ar: "موقّع: {publisher}", es: "firmado: {publisher}", fr: "signé : {publisher}", az: "imzalı: {publisher}",
  },
  esbSigFingerprint: {
    tr: "Yazar parmak izi", en: "Author fingerprint", de: "Autoren-Fingerabdruck", ru: "Отпечаток автора", ar: "بصمة المؤلف", es: "Huella del autor", fr: "Empreinte de l’auteur", az: "Müəllif barmaq izi",
  },
  esbSigFirst: {
    tr: "Bu yazar anahtarını ilk kez görüyorsun. Parmak izini yayımcıdan başka bir kanaldan (örneğin sitesi ya da yazışma) doğrulayabilirsin. Onaylarsan sonraki sürümler aynı anahtarla gelmek zorunda.",
    en: "This is the first time you see this author key. You can check the fingerprint with the publisher through another channel (for example their site or a message). If you approve, later versions must come with the same key.",
    de: "Du siehst diesen Autorenschlüssel zum ersten Mal. Du kannst den Fingerabdruck über einen anderen Kanal beim Herausgeber prüfen (z. B. Website oder Nachricht). Bei Freigabe müssen spätere Versionen mit demselben Schlüssel kommen.",
    ru: "Ты видишь этот ключ автора впервые. Отпечаток можно сверить с издателем по другому каналу (например, на его сайте или в переписке). Если подтвердишь, следующие версии должны приходить с тем же ключом.",
    ar: "هذه أول مرة ترى فيها مفتاح هذا المؤلف. يمكنك التحقق من البصمة مع الناشر عبر قناة أخرى (مثل موقعه أو رسالة). إن وافقت، فيجب أن تأتي الإصدارات اللاحقة بالمفتاح نفسه.",
    es: "Es la primera vez que ves esta clave de autor. Puedes comprobar la huella con el editor por otro canal (por ejemplo su sitio o un mensaje). Si apruebas, las versiones posteriores deberán llegar con la misma clave.",
    fr: "C’est la première fois que tu vois cette clé d’auteur. Tu peux vérifier l’empreinte auprès de l’éditeur par un autre canal (son site ou un message, par exemple). Si tu approuves, les versions suivantes devront venir avec la même clé.",
    az: "Bu müəllif açarını ilk dəfə görürsən. Barmaq izini naşirlə başqa kanaldan (məsələn, saytı və ya yazışma) yoxlaya bilərsən. Təsdiq etsən, sonrakı versiyalar eyni açarla gəlməlidir.",
  },
  esbSigKnown: {
    tr: "Yazar anahtarı, daha önce onayladığınla aynı.", en: "The author key is the same one you approved before.", de: "Der Autorenschlüssel ist derselbe, den du zuvor freigegeben hast.", ru: "Ключ автора тот же, который ты подтверждал ранее.", ar: "مفتاح المؤلف هو نفسه الذي وافقت عليه سابقًا.", es: "La clave del autor es la misma que aprobaste antes.", fr: "La clé de l’auteur est la même que celle que tu as déjà approuvée.", az: "Müəllif açarı əvvəl təsdiq etdiyinlə eynidir.",
  },
  esbSigKeyChanged: {
    tr: "DİKKAT: Yazar anahtarı değişti. Bu eklentiyi daha önce başka bir anahtarla onaylamıştın. Yazar anahtarını yenilemiş olabilir; ama paketi başkası yayımlamış da olabilir. Parmak izini yazardan doğrulamadan onaylama.",
    en: "WARNING: The author key has changed. You approved this extension earlier with a different key. The author may have rotated their key, but someone else may also have published the package. Do not approve before confirming the fingerprint with the author.",
    de: "ACHTUNG: Der Autorenschlüssel hat sich geändert. Du hattest diese Erweiterung zuvor mit einem anderen Schlüssel freigegeben. Der Autor hat den Schlüssel womöglich erneuert, das Paket könnte aber auch von jemand anderem stammen. Gib nicht frei, bevor du den Fingerabdruck beim Autor bestätigt hast.",
    ru: "ВНИМАНИЕ: ключ автора изменился. Ранее ты подтверждал это расширение с другим ключом. Автор мог сменить ключ, но пакет мог опубликовать и кто-то другой. Не подтверждай, пока не сверишь отпечаток с автором.",
    ar: "تنبيه: تغيّر مفتاح المؤلف. كنت قد وافقت على هذه الإضافة سابقًا بمفتاح مختلف. قد يكون المؤلف جدّد مفتاحه، لكن قد يكون شخص آخر نشر الحزمة. لا توافق قبل التأكد من البصمة مع المؤلف.",
    es: "ATENCIÓN: La clave del autor ha cambiado. Antes aprobaste esta extensión con otra clave. El autor pudo renovar su clave, pero también puede que otra persona haya publicado el paquete. No apruebes sin confirmar la huella con el autor.",
    fr: "ATTENTION : la clé de l’auteur a changé. Tu avais approuvé cette extension avec une autre clé. L’auteur a peut-être renouvelé sa clé, mais quelqu’un d’autre a pu publier le paquet. N’approuve pas avant d’avoir confirmé l’empreinte auprès de l’auteur.",
    az: "DİQQƏT: Müəllif açarı dəyişib. Bu əlavəni əvvəl başqa açarla təsdiq etmişdin. Müəllif açarını yeniləmiş ola bilər, amma paketi başqası da yayımlamış ola bilər. Barmaq izini müəllifdən təsdiqləmədən təsdiq etmə.",
  },
  esbSigNote: {
    tr: "İmza yayımcıyı ve içeriğin değişmediğini gösterir; zararsız olduğunu göstermez. Zararı yine izin modeli ve yalıtım sınırlar. Ağ, dosya yazma ve arama gibi izinler imzalı pakette bile her zaman senden onay ister.",
    en: "A signature shows the publisher and that the content has not changed; it does not show that it is harmless. The permission model and isolation still limit the harm. Permissions such as network, file writing and search always ask for your approval, even in a signed package.",
    de: "Eine Signatur zeigt den Herausgeber und dass der Inhalt unverändert ist; sie zeigt nicht, dass er harmlos ist. Berechtigungsmodell und Isolation begrenzen den Schaden weiterhin. Berechtigungen wie Netzwerk, Dateischreiben und Suche fragen auch bei signierten Paketen immer nach deiner Freigabe.",
    ru: "Подпись показывает издателя и то, что содержимое не менялось; она не доказывает безвредность. Ущерб по-прежнему ограничивают модель разрешений и изоляция. Разрешения вроде сети, записи файлов и поиска всегда требуют твоего подтверждения, даже в подписанном пакете.",
    ar: "يُظهر التوقيع الناشر وأن المحتوى لم يتغيّر؛ ولا يثبت أنه غير ضار. ما زال نموذج الأذونات والعزل يحدّان من الضرر. أذونات مثل الشبكة وكتابة الملفات والبحث تطلب موافقتك دائمًا حتى في الحزمة الموقّعة.",
    es: "La firma muestra quién publica y que el contenido no ha cambiado; no demuestra que sea inofensivo. El modelo de permisos y el aislamiento siguen limitando el daño. Permisos como red, escritura de archivos y búsqueda siempre piden tu aprobación, incluso en un paquete firmado.",
    fr: "Une signature indique l’éditeur et que le contenu n’a pas changé ; elle ne prouve pas qu’il est inoffensif. Le modèle de permissions et l’isolation limitent toujours les dégâts. Les permissions comme le réseau, l’écriture de fichiers et la recherche demandent toujours ton accord, même dans un paquet signé.",
    az: "İmza naşiri və məzmunun dəyişmədiyini göstərir; zərərsiz olduğunu göstərmir. Zərəri yenə icazə modeli və izolyasiya məhdudlaşdırır. Şəbəkə, fayl yazma və axtarış kimi icazələr imzalı paketdə belə həmişə səndən təsdiq istəyir.",
  },
  esbSigBlocked: {
    tr: "{name} engellendi: {reason}", en: "{name} blocked: {reason}", de: "{name} blockiert: {reason}", ru: "{name} заблокировано: {reason}", ar: "تم حظر {name}: {reason}", es: "{name} bloqueada: {reason}", fr: "{name} bloquée : {reason}", az: "{name} bloklandı: {reason}",
  },
  esbCmdBlocked: {
    tr: "Eklenti engellendi: {name} (nedeni için seç)", en: "Extension blocked: {name} (select for the reason)", de: "Erweiterung blockiert: {name} (für den Grund auswählen)", ru: "Расширение заблокировано: {name} (выбери, чтобы узнать причину)", ar: "إضافة محظورة: {name} (اخترها لمعرفة السبب)", es: "Extensión bloqueada: {name} (selecciónala para ver el motivo)", fr: "Extension bloquée : {name} (sélectionne pour voir la raison)", az: "Əlavə bloklandı: {name} (səbəb üçün seç)",
  },
  esbSigWhyFiles: {
    tr: "imzalandıktan sonra dosyaları değişmiş, eksik ya da fazladan dosya var. Eklenti çalışmaz. Yazardan temiz paketi al ya da kendi eklentinse yeniden imzala.",
    en: "its files changed after signing, or files are missing or extra. The extension will not run. Get a clean package from the author, or re-sign it if it is your own.",
    de: "Dateien wurden nach dem Signieren geändert, fehlen oder sind zusätzlich vorhanden. Die Erweiterung läuft nicht. Hole ein sauberes Paket vom Autor oder signiere neu, wenn es deine eigene ist.",
    ru: "файлы изменены после подписания, отсутствуют или лишние. Расширение не запустится. Возьми чистый пакет у автора или подпиши заново, если оно твоё.",
    ar: "تغيّرت ملفاتها بعد التوقيع أو هناك ملفات ناقصة أو زائدة. لن تعمل الإضافة. احصل على حزمة سليمة من المؤلف أو أعد التوقيع إن كانت إضافتك.",
    es: "sus archivos cambiaron después de firmar, o faltan o sobran archivos. La extensión no se ejecutará. Obtén un paquete limpio del autor o fírmala de nuevo si es tuya.",
    fr: "ses fichiers ont changé après la signature, ou des fichiers manquent ou sont en trop. L’extension ne s’exécutera pas. Récupère un paquet propre auprès de l’auteur, ou signe-la à nouveau si elle est à toi.",
    az: "fayllar imzalandıqdan sonra dəyişib, çatışmır və ya artıqdır. Əlavə işləməyəcək. Müəllifdən təmiz paket al, öz əlavənsə yenidən imzala.",
  },
  esbSigWhyBad: {
    tr: "imza geçersiz ya da bozuk. Eklenti çalışmaz.", en: "the signature is invalid or damaged. The extension will not run.", de: "die Signatur ist ungültig oder beschädigt. Die Erweiterung läuft nicht.", ru: "подпись недействительна или повреждена. Расширение не запустится.", ar: "التوقيع غير صالح أو تالف. لن تعمل الإضافة.", es: "la firma no es válida o está dañada. La extensión no se ejecutará.", fr: "la signature est invalide ou endommagée. L’extension ne s’exécutera pas.", az: "imza etibarsızdır və ya zədələnib. Əlavə işləməyəcək.",
  },
  esbSigWhyRemoved: {
    tr: "daha önce imzalı olarak onaylanmıştı, şimdi imza dosyası yok. İmzanın sessizce kaldırılması engellenir. Bilerek geri dönmek istiyorsan bu klasörün eklenti onaylarını kaldır.",
    en: "it was approved as signed before and the signature file is now missing. Silently removing a signature is blocked. If you really want to go back, remove this folder's extension approvals.",
    de: "sie wurde zuvor als signiert freigegeben und die Signaturdatei fehlt jetzt. Das stille Entfernen einer Signatur wird blockiert. Wenn du bewusst zurückwillst, entferne die Erweiterungsfreigaben dieses Ordners.",
    ru: "ранее она была подтверждена как подписанная, а файла подписи теперь нет. Тихое удаление подписи блокируется. Если хочешь вернуться осознанно, сними подтверждения расширений этой папки.",
    ar: "كانت موافَقًا عليها سابقًا كموقّعة والآن ملف التوقيع مفقود. يُمنع حذف التوقيع بصمت. إن أردت العودة عمدًا فأزل موافقات إضافات هذا المجلد.",
    es: "se aprobó antes como firmada y ahora falta el archivo de firma. Se bloquea quitar una firma en silencio. Si de verdad quieres volver atrás, quita las aprobaciones de extensiones de esta carpeta.",
    fr: "elle avait été approuvée comme signée et le fichier de signature est maintenant absent. Retirer une signature en silence est bloqué. Si tu veux vraiment revenir en arrière, retire les approbations d’extensions de ce dossier.",
    az: "əvvəl imzalı kimi təsdiq edilmişdi, indi imza faylı yoxdur. İmzanın səssizcə silinməsi bloklanır. Bilərəkdən geri qayıtmaq istəyirsənsə, bu qovluğun əlavə təsdiqlərini sil.",
  },
  esbSigWhyDowngrade: {
    tr: "kurulu sürümden daha eski bir imzalı sürüm. Sürüm düşürme engellenir. Bilerek eski sürüme dönmek istiyorsan bu klasörün eklenti onaylarını kaldır.",
    en: "this is an older signed version than the one installed. Downgrades are blocked. If you really want the older version, remove this folder's extension approvals.",
    de: "dies ist eine ältere signierte Version als die installierte. Downgrades werden blockiert. Wenn du die ältere Version bewusst willst, entferne die Erweiterungsfreigaben dieses Ordners.",
    ru: "это более старая подписанная версия, чем установленная. Понижение версии блокируется. Если нужна старая версия осознанно, сними подтверждения расширений этой папки.",
    ar: "هذا إصدار موقّع أقدم من المثبّت. يُمنع خفض الإصدار. إن أردت الإصدار الأقدم عمدًا فأزل موافقات إضافات هذا المجلد.",
    es: "es una versión firmada más antigua que la instalada. Se bloquean los retrocesos de versión. Si de verdad quieres la versión anterior, quita las aprobaciones de extensiones de esta carpeta.",
    fr: "c’est une version signée plus ancienne que celle installée. Les retours en arrière de version sont bloqués. Si tu veux vraiment l’ancienne version, retire les approbations d’extensions de ce dossier.",
    az: "quraşdırılmışdan daha köhnə imzalı versiyadır. Versiyanın aşağı salınması bloklanır. Bilərəkdən köhnə versiyanı istəyirsənsə, bu qovluğun əlavə təsdiqlərini sil.",
  },
  esbSigWhyApp: {
    tr: "bu eklenti NovaCode'un daha yeni bir sürümünü istiyor. Uygulamayı güncelle.", en: "this extension needs a newer version of NovaCode. Update the app.", de: "diese Erweiterung benötigt eine neuere Version von NovaCode. Aktualisiere die App.", ru: "этому расширению нужна более новая версия NovaCode. Обнови приложение.", ar: "تتطلب هذه الإضافة إصدارًا أحدث من NovaCode. حدّث التطبيق.", es: "esta extensión necesita una versión más reciente de NovaCode. Actualiza la aplicación.", fr: "cette extension nécessite une version plus récente de NovaCode. Mets l’application à jour.", az: "bu əlavə NovaCode-un daha yeni versiyasını tələb edir. Tətbiqi yenilə.",
  },
  esbSigWhyPkg: {
    tr: "paket yapısı geçersiz (sınır aşımı, sembolik bağ ya da güvensiz yol). Eklenti çalışmaz.", en: "the package structure is invalid (limit exceeded, symbolic link or unsafe path). The extension will not run.", de: "die Paketstruktur ist ungültig (Limit überschritten, symbolischer Link oder unsicherer Pfad). Die Erweiterung läuft nicht.", ru: "структура пакета недопустима (превышен лимит, символическая ссылка или небезопасный путь). Расширение не запустится.", ar: "بنية الحزمة غير صالحة (تجاوز الحدّ أو رابط رمزي أو مسار غير آمن). لن تعمل الإضافة.", es: "la estructura del paquete no es válida (límite superado, enlace simbólico o ruta insegura). La extensión no se ejecutará.", fr: "la structure du paquet est invalide (limite dépassée, lien symbolique ou chemin non sûr). L’extension ne s’exécutera pas.", az: "paket strukturu etibarsızdır (limit aşılıb, simvolik keçid və ya təhlükəli yol). Əlavə işləməyəcək.",
  },
} satisfies Record<string, Dict>;

export type ExtSigTextKey = keyof typeof EXTSIG_TEXT;

registerTexts(EXTSIG_TEXT);
