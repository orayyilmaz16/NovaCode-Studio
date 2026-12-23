// Uzak çalışma alanı G/Ç metinleri (8 dil): SFTP aktarımı (ilerleme + iptal), otomatik yeniden bağlanma, ortak düzenleme katılımcı listesi.
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const RIO_TEXT = {
  rioXferTitle: {
    tr: "SFTP dosya aktarımı", en: "SFTP file transfer", de: "SFTP-Dateiübertragung", ru: "Передача файлов SFTP", ar: "نقل الملفات عبر SFTP", es: "Transferencia de archivos SFTP", fr: "Transfert de fichiers SFTP", az: "SFTP fayl köçürməsi",
  },
  rioXferNote: {
    tr: "Dosyalar yalnızca bilgisayarın ile seçtiğin sunucu arasında, şifreli SSH kanalından gider. Üçüncü tarafa uğramaz.", en: "Files travel only between your computer and the server you chose, over the encrypted SSH channel. No third party is involved.", de: "Dateien gehen nur zwischen deinem Computer und dem gewählten Server über den verschlüsselten SSH-Kanal. Kein Dritter ist beteiligt.", ru: "Файлы передаются только между твоим компьютером и выбранным сервером по зашифрованному каналу SSH. Третьи лица не участвуют.", ar: "تنتقل الملفات فقط بين جهازك والخادم الذي اخترته عبر قناة SSH المشفرة. لا يوجد طرف ثالث.", es: "Los archivos viajan solo entre tu equipo y el servidor elegido, por el canal SSH cifrado. No interviene ningún tercero.", fr: "Les fichiers circulent uniquement entre ton ordinateur et le serveur choisi, via le canal SSH chiffré. Aucun tiers n'intervient.", az: "Fayllar yalnız kompüterin ilə seçdiyin server arasında, şifrələnmiş SSH kanalı ilə gedir. Üçüncü tərəf iştirak etmir.",
  },
  rioUpload: {
    tr: "Dosya yükle…", en: "Upload files…", de: "Dateien hochladen…", ru: "Загрузить файлы…", ar: "رفع ملفات…", es: "Subir archivos…", fr: "Téléverser des fichiers…", az: "Fayl yüklə…",
  },
  rioDownload: {
    tr: "SFTP ile indir…", en: "Download via SFTP…", de: "Per SFTP herunterladen…", ru: "Скачать по SFTP…", ar: "تنزيل عبر SFTP…", es: "Descargar por SFTP…", fr: "Télécharger via SFTP…", az: "SFTP ilə endir…",
  },
  rioUploadHere: {
    tr: "SFTP ile buraya yükle…", en: "Upload here via SFTP…", de: "Per SFTP hierher hochladen…", ru: "Загрузить сюда по SFTP…", ar: "الرفع إلى هنا عبر SFTP…", es: "Subir aquí por SFTP…", fr: "Téléverser ici via SFTP…", az: "SFTP ilə bura yüklə…",
  },
  rioNeedSession: {
    tr: "Önce bir uzak klasör aç.", en: "Open a remote folder first.", de: "Öffne zuerst einen Remote-Ordner.", ru: "Сначала открой удалённую папку.", ar: "افتح مجلدًا بعيدًا أولًا.", es: "Abre primero una carpeta remota.", fr: "Ouvre d'abord un dossier distant.", az: "Əvvəlcə uzaq qovluq aç.",
  },
  rioXferEmpty: {
    tr: "Henüz aktarım yok. Gezgin'de uzak bir dosyaya sağ tıklayıp indir ya da yukarıdaki düğmeyle yükle.", en: "No transfers yet. Right-click a remote file in the Explorer to download, or upload with the button above.", de: "Noch keine Übertragungen. Rechtsklick auf eine Remote-Datei im Explorer zum Herunterladen oder oben hochladen.", ru: "Передач пока нет. Нажми правой кнопкой на удалённый файл в проводнике, чтобы скачать, или загрузи кнопкой выше.", ar: "لا توجد عمليات نقل بعد. انقر بزر الفأرة الأيمن على ملف بعيد في المستكشف للتنزيل أو ارفع بالزر أعلاه.", es: "Aún no hay transferencias. Haz clic derecho en un archivo remoto del Explorador para descargar o sube con el botón de arriba.", fr: "Aucun transfert pour l'instant. Clic droit sur un fichier distant dans l'Explorateur pour télécharger, ou téléverse avec le bouton ci-dessus.", az: "Hələ köçürmə yoxdur. Gəzgində uzaq fayla sağ klik edib endir və ya yuxarıdakı düymə ilə yüklə.",
  },
  rioXferUp: {
    tr: "Yükleniyor", en: "Uploading", de: "Wird hochgeladen", ru: "Загрузка", ar: "جارٍ الرفع", es: "Subiendo", fr: "Téléversement", az: "Yüklənir",
  },
  rioXferDown: {
    tr: "İndiriliyor", en: "Downloading", de: "Wird heruntergeladen", ru: "Скачивание", ar: "جارٍ التنزيل", es: "Descargando", fr: "Téléchargement", az: "Endirilir",
  },
  rioStDone: {
    tr: "Bitti", en: "Done", de: "Fertig", ru: "Готово", ar: "اكتمل", es: "Listo", fr: "Terminé", az: "Bitdi",
  },
  rioStCancelled: {
    tr: "İptal edildi", en: "Cancelled", de: "Abgebrochen", ru: "Отменено", ar: "أُلغي", es: "Cancelado", fr: "Annulé", az: "Ləğv edildi",
  },
  rioStFailed: {
    tr: "Başarısız", en: "Failed", de: "Fehlgeschlagen", ru: "Ошибка", ar: "فشل", es: "Falló", fr: "Échec", az: "Uğursuz",
  },
  rioCancel: {
    tr: "İptal", en: "Cancel", de: "Abbrechen", ru: "Отмена", ar: "إلغاء", es: "Cancelar", fr: "Annuler", az: "Ləğv et",
  },
  rioClose: {
    tr: "Kapat", en: "Close", de: "Schließen", ru: "Закрыть", ar: "إغلاق", es: "Cerrar", fr: "Fermer", az: "Bağla",
  },
  rioXferDone: {
    tr: "{n} aktarıldı.", en: "{n} transferred.", de: "{n} übertragen.", ru: "{n}: передано.", ar: "تم نقل {n}.", es: "{n} transferido.", fr: "{n} transféré.", az: "{n} köçürüldü.",
  },
  rioXferFailed: {
    tr: "{n} aktarılamadı.", en: "{n} could not be transferred.", de: "{n} konnte nicht übertragen werden.", ru: "{n}: не удалось передать.", ar: "تعذر نقل {n}.", es: "No se pudo transferir {n}.", fr: "Impossible de transférer {n}.", az: "{n} köçürülə bilmədi.",
  },
  rioErrExists: {
    tr: "Uzakta aynı adlı dosya var; üzerine yazılmadı.", en: "A file with the same name exists on the server; it was not overwritten.", de: "Auf dem Server existiert eine Datei mit demselben Namen; sie wurde nicht überschrieben.", ru: "На сервере уже есть файл с таким именем; он не перезаписан.", ar: "يوجد ملف بالاسم نفسه على الخادم؛ لم تتم الكتابة فوقه.", es: "Ya existe un archivo con el mismo nombre en el servidor; no se sobrescribió.", fr: "Un fichier du même nom existe sur le serveur ; il n'a pas été écrasé.", az: "Serverdə eyni adlı fayl var; üzərinə yazılmadı.",
  },
  rioErrOutside: {
    tr: "Bu yol açık uzak klasörün dışında.", en: "This path is outside the open remote folder.", de: "Dieser Pfad liegt außerhalb des geöffneten Remote-Ordners.", ru: "Этот путь вне открытой удалённой папки.", ar: "هذا المسار خارج المجلد البعيد المفتوح.", es: "Esta ruta está fuera de la carpeta remota abierta.", fr: "Ce chemin est hors du dossier distant ouvert.", az: "Bu yol açıq uzaq qovluqdan kənardadır.",
  },
  rioErrNotFile: {
    tr: "Yalnızca dosyalar aktarılır (klasör değil).", en: "Only files can be transferred (not folders).", de: "Nur Dateien können übertragen werden (keine Ordner).", ru: "Передаются только файлы (не папки).", ar: "يمكن نقل الملفات فقط (وليس المجلدات).", es: "Solo se pueden transferir archivos (no carpetas).", fr: "Seuls les fichiers peuvent être transférés (pas les dossiers).", az: "Yalnız fayllar köçürülür (qovluq yox).",
  },
  rioErrTooBig: {
    tr: "Dosya 4 GB sınırını aşıyor.", en: "The file exceeds the 4 GB limit.", de: "Die Datei überschreitet das 4-GB-Limit.", ru: "Файл превышает лимит 4 ГБ.", ar: "الملف يتجاوز حد 4 غيغابايت.", es: "El archivo supera el límite de 4 GB.", fr: "Le fichier dépasse la limite de 4 Go.", az: "Fayl 4 GB limitini aşır.",
  },
  rioErrMany: {
    tr: "Aynı anda en çok 3 aktarım yapılır; birinin bitmesini bekle.", en: "At most 3 transfers run at once; wait for one to finish.", de: "Es laufen höchstens 3 Übertragungen gleichzeitig; warte, bis eine fertig ist.", ru: "Одновременно выполняется не более 3 передач; дождись завершения одной.", ar: "يمكن تشغيل 3 عمليات نقل كحد أقصى في وقت واحد؛ انتظر انتهاء إحداها.", es: "Se ejecutan como máximo 3 transferencias a la vez; espera a que termine una.", fr: "3 transferts au maximum à la fois ; attends la fin de l'un d'eux.", az: "Eyni anda ən çox 3 köçürmə gedir; birinin bitməsini gözlə.",
  },
  rioErrName: {
    tr: "Dosya adı uzak sunucuda kullanılamaz.", en: "The file name cannot be used on the server.", de: "Der Dateiname kann auf dem Server nicht verwendet werden.", ru: "Имя файла нельзя использовать на сервере.", ar: "لا يمكن استخدام اسم الملف على الخادم.", es: "El nombre del archivo no se puede usar en el servidor.", fr: "Le nom du fichier ne peut pas être utilisé sur le serveur.", az: "Fayl adı serverdə istifadə oluna bilməz.",
  },
  rioErrFail: {
    tr: "Aktarım başarısız oldu.", en: "The transfer failed.", de: "Die Übertragung ist fehlgeschlagen.", ru: "Передача не удалась.", ar: "فشل النقل.", es: "La transferencia falló.", fr: "Le transfert a échoué.", az: "Köçürmə uğursuz oldu.",
  },
  rioErrNotFolder: {
    tr: "Hedef bir klasör değil.", en: "The target is not a folder.", de: "Das Ziel ist kein Ordner.", ru: "Цель не является папкой.", ar: "الوجهة ليست مجلدًا.", es: "El destino no es una carpeta.", fr: "La cible n'est pas un dossier.", az: "Hədəf qovluq deyil.",
  },
  rioErrDisconnected: {
    tr: "Sunucuyla bağlantı yok.", en: "Not connected to the server.", de: "Keine Verbindung zum Server.", ru: "Нет соединения с сервером.", ar: "لا يوجد اتصال بالخادم.", es: "Sin conexión con el servidor.", fr: "Pas de connexion au serveur.", az: "Serverlə bağlantı yoxdur.",
  },
  rioReTitle: {
    tr: "SSH yeniden bağlanma", en: "SSH reconnect", de: "SSH-Wiederverbindung", ru: "Переподключение SSH", ar: "إعادة اتصال SSH", es: "Reconexión SSH", fr: "Reconnexion SSH", az: "SSH yenidən qoşulma",
  },
  rioReLost: {
    tr: "{h} bağlantısı koptu.", en: "The connection to {h} was lost.", de: "Die Verbindung zu {h} wurde unterbrochen.", ru: "Соединение с {h} потеряно.", ar: "انقطع الاتصال بـ {h}.", es: "Se perdió la conexión con {h}.", fr: "La connexion à {h} a été perdue.", az: "{h} ilə bağlantı qırıldı.",
  },
  rioReTrying: {
    tr: "{h} yeniden bağlanılıyor: deneme {n}/{m}, {s} sn sonra.", en: "Reconnecting to {h}: attempt {n}/{m}, in {s} s.", de: "Verbindung zu {h} wird wiederhergestellt: Versuch {n}/{m}, in {s} s.", ru: "Переподключение к {h}: попытка {n}/{m}, через {s} с.", ar: "إعادة الاتصال بـ {h}: المحاولة {n}/{m}، بعد {s} ث.", es: "Reconectando con {h}: intento {n}/{m}, en {s} s.", fr: "Reconnexion à {h} : tentative {n}/{m}, dans {s} s.", az: "{h} yenidən qoşulur: cəhd {n}/{m}, {s} san sonra.",
  },
  rioReConnecting: {
    tr: "{h} sunucusuna bağlanılıyor…", en: "Connecting to {h}…", de: "Verbindung zu {h} wird hergestellt…", ru: "Подключение к {h}…", ar: "جارٍ الاتصال بـ {h}…", es: "Conectando con {h}…", fr: "Connexion à {h}…", az: "{h} serverinə qoşulur…",
  },
  rioReAsk: {
    tr: "{h} bağlantısı koptu. Yeniden bağlanmak için parolayı ya da anahtar parolasını gir.", en: "The connection to {h} was lost. Enter the password or key passphrase to reconnect.", de: "Die Verbindung zu {h} wurde unterbrochen. Gib zum Wiederverbinden das Passwort oder die Schlüssel-Passphrase ein.", ru: "Соединение с {h} потеряно. Введи пароль или парольную фразу ключа для переподключения.", ar: "انقطع الاتصال بـ {h}. أدخل كلمة المرور أو عبارة مرور المفتاح لإعادة الاتصال.", es: "Se perdió la conexión con {h}. Introduce la contraseña o la frase de clave para reconectar.", fr: "La connexion à {h} a été perdue. Saisis le mot de passe ou la phrase secrète de la clé pour te reconnecter.", az: "{h} ilə bağlantı qırıldı. Yenidən qoşulmaq üçün parolu və ya açar parolunu daxil et.",
  },
  rioReDone: {
    tr: "{h} yeniden bağlandı.", en: "Reconnected to {h}.", de: "Wieder mit {h} verbunden.", ru: "Соединение с {h} восстановлено.", ar: "تمت إعادة الاتصال بـ {h}.", es: "Reconectado con {h}.", fr: "Reconnecté à {h}.", az: "{h} yenidən qoşuldu.",
  },
  rioReFailed: {
    tr: "{h} yeniden bağlanamadı. Bağlantı penceresinden elle bağlanabilirsin.", en: "Could not reconnect to {h}. You can connect manually from the connection window.", de: "Wiederverbindung mit {h} fehlgeschlagen. Du kannst im Verbindungsfenster manuell verbinden.", ru: "Не удалось переподключиться к {h}. Можно подключиться вручную в окне подключения.", ar: "تعذرت إعادة الاتصال بـ {h}. يمكنك الاتصال يدويًا من نافذة الاتصال.", es: "No se pudo reconectar con {h}. Puedes conectar manualmente desde la ventana de conexión.", fr: "Impossible de se reconnecter à {h}. Tu peux te connecter manuellement depuis la fenêtre de connexion.", az: "{h} yenidən qoşula bilmədi. Bağlantı pəncərəsindən əllə qoşula bilərsən.",
  },
  rioReBadSecret: {
    tr: "Parola ya da anahtar parolası kabul edilmedi.", en: "The password or key passphrase was not accepted.", de: "Passwort oder Schlüssel-Passphrase wurde nicht akzeptiert.", ru: "Пароль или парольная фраза не приняты.", ar: "لم يتم قبول كلمة المرور أو عبارة المرور.", es: "No se aceptó la contraseña o la frase de clave.", fr: "Le mot de passe ou la phrase secrète n'a pas été accepté.", az: "Parol və ya açar parolu qəbul edilmədi.",
  },
  rioReSecret: {
    tr: "Parola / anahtar parolası", en: "Password / key passphrase", de: "Passwort / Schlüssel-Passphrase", ru: "Пароль / парольная фраза ключа", ar: "كلمة المرور / عبارة مرور المفتاح", es: "Contraseña / frase de clave", fr: "Mot de passe / phrase secrète", az: "Parol / açar parolu",
  },
  rioReConnect: {
    tr: "Yeniden bağlan", en: "Reconnect", de: "Neu verbinden", ru: "Переподключиться", ar: "إعادة الاتصال", es: "Reconectar", fr: "Se reconnecter", az: "Yenidən qoş",
  },
  rioReNotSaved: {
    tr: "Saklanmaz.", en: "Not stored.", de: "Wird nicht gespeichert.", ru: "Не сохраняется.", ar: "لا يتم حفظها.", es: "No se guarda.", fr: "Non enregistré.", az: "Saxlanmır.",
  },
  rioReCancel: {
    tr: "Vazgeç", en: "Dismiss", de: "Verwerfen", ru: "Отказаться", ar: "تجاهل", es: "Descartar", fr: "Ignorer", az: "Vaz keç",
  },
  rioReNow: {
    tr: "Şimdi dene", en: "Try now", de: "Jetzt versuchen", ru: "Попробовать сейчас", ar: "جرّب الآن", es: "Probar ahora", fr: "Réessayer maintenant", az: "İndi sına",
  },
  rioReOpenDialog: {
    tr: "Bağlantı penceresini aç", en: "Open connection window", de: "Verbindungsfenster öffnen", ru: "Открыть окно подключения", ar: "فتح نافذة الاتصال", es: "Abrir ventana de conexión", fr: "Ouvrir la fenêtre de connexion", az: "Bağlantı pəncərəsini aç",
  },
  rioReChanged: {
    tr: "Sunucunun parmak izi değişti. Güvenlik için otomatik bağlanma durduruldu.", en: "The server fingerprint changed. Automatic reconnection was stopped for your safety.", de: "Der Fingerabdruck des Servers hat sich geändert. Die automatische Wiederverbindung wurde zu deiner Sicherheit gestoppt.", ru: "Отпечаток сервера изменился. Автоматическое переподключение остановлено в целях безопасности.", ar: "تغيّرت بصمة الخادم. تم إيقاف إعادة الاتصال التلقائي حفاظًا على أمانك.", es: "La huella del servidor cambió. La reconexión automática se detuvo por tu seguridad.", fr: "L'empreinte du serveur a changé. La reconnexion automatique a été arrêtée par sécurité.", az: "Serverin barmaq izi dəyişdi. Təhlükəsizlik üçün avtomatik qoşulma dayandırıldı.",
  },
  rioReNewKey: {
    tr: "Sunucunun parmak izi onayı gerekiyor. Bağlantı penceresinden onayla.", en: "The server fingerprint needs your confirmation. Confirm it in the connection window.", de: "Der Fingerabdruck des Servers muss bestätigt werden. Bestätige ihn im Verbindungsfenster.", ru: "Нужно подтвердить отпечаток сервера. Подтверди его в окне подключения.", ar: "بصمة الخادم تحتاج إلى تأكيدك. أكّدها من نافذة الاتصال.", es: "La huella del servidor requiere tu confirmación. Confírmala en la ventana de conexión.", fr: "L'empreinte du serveur doit être confirmée. Confirme-la dans la fenêtre de connexion.", az: "Serverin barmaq izinin təsdiqi lazımdır. Bağlantı pəncərəsindən təsdiqlə.",
  },
  rioCpTitle: {
    tr: "Katılımcılar", en: "Participants", de: "Teilnehmer", ru: "Участники", ar: "المشاركون", es: "Participantes", fr: "Participants", az: "İştirakçılar",
  },
  rioCpGoto: {
    tr: "İmlecine git", en: "Go to cursor", de: "Zum Cursor springen", ru: "Перейти к курсору", ar: "الانتقال إلى المؤشر", es: "Ir al cursor", fr: "Aller au curseur", az: "Kursoruna get",
  },
  rioCpFollow: {
    tr: "İmleci takip et", en: "Follow cursor", de: "Cursor folgen", ru: "Следовать за курсором", ar: "تتبّع المؤشر", es: "Seguir el cursor", fr: "Suivre le curseur", az: "Kursoru izlə",
  },
  rioCpUnfollow: {
    tr: "Takibi bırak", en: "Stop following", de: "Nicht mehr folgen", ru: "Перестать следовать", ar: "إيقاف التتبّع", es: "Dejar de seguir", fr: "Arrêter de suivre", az: "İzləməni dayandır",
  },
  rioCpEdit: {
    tr: "Takma ad ve renk", en: "Nickname and color", de: "Spitzname und Farbe", ru: "Псевдоним и цвет", ar: "الاسم المستعار واللون", es: "Apodo y color", fr: "Pseudo et couleur", az: "Ləqəb və rəng",
  },
  rioCpAlias: {
    tr: "Yerel takma ad", en: "Local nickname", de: "Lokaler Spitzname", ru: "Локальный псевдоним", ar: "اسم مستعار محلي", es: "Apodo local", fr: "Pseudo local", az: "Yerli ləqəb",
  },
  rioCpColor: {
    tr: "Renk", en: "Color", de: "Farbe", ru: "Цвет", ar: "اللون", es: "Color", fr: "Couleur", az: "Rəng",
  },
  rioCpLocalNote: {
    tr: "Takma ad ve renk yalnızca bu bilgisayarda saklanır; sunucuya ve diğer katılımcılara gitmez.", en: "The nickname and color are stored only on this computer; they are not sent to the server or other participants.", de: "Spitzname und Farbe werden nur auf diesem Computer gespeichert; sie werden weder an den Server noch an andere Teilnehmer gesendet.", ru: "Псевдоним и цвет хранятся только на этом компьютере и не отправляются ни на сервер, ни другим участникам.", ar: "يُحفظ الاسم المستعار واللون على هذا الجهاز فقط؛ ولا يُرسلان إلى الخادم أو المشاركين الآخرين.", es: "El apodo y el color se guardan solo en este equipo; no se envían al servidor ni a otros participantes.", fr: "Le pseudo et la couleur sont enregistrés uniquement sur cet ordinateur ; ils ne sont envoyés ni au serveur ni aux autres participants.", az: "Ləqəb və rəng yalnız bu kompüterdə saxlanır; serverə və digər iştirakçılara göndərilmir.",
  },
  rioCpSave: {
    tr: "Kaydet", en: "Save", de: "Speichern", ru: "Сохранить", ar: "حفظ", es: "Guardar", fr: "Enregistrer", az: "Yadda saxla",
  },
  rioCpReset: {
    tr: "Sıfırla", en: "Reset", de: "Zurücksetzen", ru: "Сбросить", ar: "إعادة تعيين", es: "Restablecer", fr: "Réinitialiser", az: "Sıfırla",
  },
  rioCpNoCursor: {
    tr: "{n} şu an bu dosyada imleç göstermiyor.", en: "{n} has no cursor in this file right now.", de: "{n} hat gerade keinen Cursor in dieser Datei.", ru: "У {n} сейчас нет курсора в этом файле.", ar: "لا يوجد مؤشر لـ {n} في هذا الملف حاليًا.", es: "{n} no tiene cursor en este archivo ahora mismo.", fr: "{n} n'a pas de curseur dans ce fichier pour le moment.", az: "{n} hazırda bu faylda kursor göstərmir.",
  },
} satisfies Record<string, Dict>;

export type RioTextKey = keyof typeof RIO_TEXT;

registerTexts(RIO_TEXT);
