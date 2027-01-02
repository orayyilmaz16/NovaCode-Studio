// Ortak çalışma daveti metinleri (8 dil). Kural: docs/brain/actions/collab-invite.md
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const CI_TEXT = {
  'ciCopy': {
    tr: "Davet bağlantısını kopyala", en: "Copy invite link", de: "Einladungslink kopieren", ru: "Копировать ссылку-приглашение", ar: "نسخ رابط الدعوة", es: "Copiar enlace de invitación", fr: "Copier le lien d'invitation", az: "Dəvət linkini kopyala",
  },
  'ciCopied': {
    tr: "Davet kopyalandı. Belirteç davete dahil değil; onu ayrı bir kanaldan paylaş.", en: "Invite copied. It does not include the token; share that over a separate channel.", de: "Einladung kopiert. Das Token ist nicht enthalten; teile es über einen anderen Kanal.", ru: "Приглашение скопировано. Токен в него не входит; передайте его другим каналом.", ar: "تم نسخ الدعوة. الرمز غير مضمَّن فيها؛ شاركه عبر قناة منفصلة.", es: "Invitación copiada. No incluye el token; compártelo por otro canal.", fr: "Invitation copiée. Elle n'inclut pas le jeton ; partage-le par un autre canal.", az: "Dəvət kopyalandı. Token daxil deyil; onu ayrı kanaldan paylaş.",
  },
  'ciNeedServer': {
    tr: "Davet için önce geçerli bir ortak çalışma sunucusu adresi gir (wss://).", en: "Enter a valid collaboration server address (wss://) first to create an invite.", de: "Gib zuerst eine gültige Adresse des Kollaborationsservers (wss://) ein.", ru: "Сначала укажите действительный адрес сервера совместной работы (wss://).", ar: "أدخل أولًا عنوان خادم تعاون صالحًا (wss://) لإنشاء دعوة.", es: "Primero escribe una dirección válida del servidor de colaboración (wss://).", fr: "Saisis d'abord une adresse valide du serveur de collaboration (wss://).", az: "Dəvət üçün əvvəlcə etibarlı əməkdaşlıq serveri ünvanı (wss://) daxil et.",
  },
  'ciPaste': {
    tr: "Davet yapıştır", en: "Paste invite", de: "Einladung einfügen", ru: "Вставить приглашение", ar: "لصق دعوة", es: "Pegar invitación", fr: "Coller une invitation", az: "Dəvəti yapışdır",
  },
  'ciInvalid': {
    tr: "Geçersiz davet. Güvenlik için yalnız oda kimliği ve wss:// sunucu adresi içeren davetler kabul edilir.", en: "Invalid invite. For safety only invites with a room id and a wss:// server address are accepted.", de: "Ungültige Einladung. Aus Sicherheitsgründen werden nur Einladungen mit Raum-ID und wss://-Adresse akzeptiert.", ru: "Недействительное приглашение. Из соображений безопасности принимаются только приглашения с ID комнаты и адресом wss://.", ar: "دعوة غير صالحة. لأسباب أمنية تُقبل فقط الدعوات التي تحتوي على معرّف الغرفة وعنوان wss://.", es: "Invitación no válida. Por seguridad solo se aceptan invitaciones con ID de sala y dirección wss://.", fr: "Invitation invalide. Par sécurité, seules les invitations avec identifiant de salle et adresse wss:// sont acceptées.", az: "Yanlış dəvət. Təhlükəsizlik üçün yalnız otaq ID və wss:// ünvanı olan dəvətlər qəbul edilir.",
  },
  'ciConfirm': {
    tr: "Bu davet, bu klasördeki dosyaların içeriğini {host} sunucusuna gönderecek (ortak düzenleme sırasında). Yalnız güvendiğin sunucuya katıl.", en: "This invite will send the content of files in this folder to the server {host} while co-editing. Join only servers you trust.", de: "Diese Einladung sendet beim gemeinsamen Bearbeiten den Inhalt der Dateien dieses Ordners an den Server {host}. Tritt nur vertrauenswürdigen Servern bei.", ru: "Это приглашение будет отправлять содержимое файлов этой папки на сервер {host} при совместном редактировании. Присоединяйтесь только к доверенным серверам.", ar: "ستُرسل هذه الدعوة محتوى ملفات هذا المجلد إلى الخادم {host} أثناء التحرير المشترك. انضم فقط إلى خوادم تثق بها.", es: "Esta invitación enviará el contenido de los archivos de esta carpeta al servidor {host} durante la edición conjunta. Únete solo a servidores de confianza.", fr: "Cette invitation enverra le contenu des fichiers de ce dossier au serveur {host} pendant la co-édition. Ne rejoins que des serveurs de confiance.", az: "Bu dəvət birgə redaktə zamanı bu qovluqdakı faylların məzmununu {host} serverinə göndərəcək. Yalnız etibar etdiyin serverə qoşul.",
  },
  'ciJoin': {
    tr: "Katıl", en: "Join", de: "Beitreten", ru: "Присоединиться", ar: "انضمام", es: "Unirse", fr: "Rejoindre", az: "Qoşul",
  },
  'ciJoined': {
    tr: "Odaya ve sunucuya geçildi. Belirteci davet edenden al ve yukarıya gir.", en: "Switched to the room and server. Get the token from whoever invited you and enter it above.", de: "Raum und Server wurden übernommen. Hole das Token von der einladenden Person und gib es oben ein.", ru: "Комната и сервер переключены. Получите токен у пригласившего и введите его выше.", ar: "تم التبديل إلى الغرفة والخادم. احصل على الرمز ممن دعاك وأدخله أعلاه.", es: "Cambiado a la sala y al servidor. Pide el token a quien te invitó e introdúcelo arriba.", fr: "Salle et serveur changés. Demande le jeton à la personne qui t'a invité et saisis-le ci-dessus.", az: "Otağa və servərə keçildi. Tokeni dəvət edəndən al və yuxarıda daxil et.",
  },
  'ciMake': {
    tr: "Süreli davet oluştur", en: "Create timed invite", de: "Befristete Einladung erstellen", ru: "Создать временное приглашение", ar: "إنشاء دعوة مؤقتة", es: "Crear invitación con caducidad", fr: "Créer une invitation temporaire", az: "Müddətli dəvət yarat"
  },
  'ciRoleR': {
    tr: "Salt okunur", en: "Read-only", de: "Nur lesen", ru: "Только чтение", ar: "للقراءة فقط", es: "Solo lectura", fr: "Lecture seule", az: "Yalnız oxu"
  },
  'ciRoleRW': {
    tr: "Düzenleyebilir", en: "Can edit", de: "Darf bearbeiten", ru: "Может редактировать", ar: "يمكنه التعديل", es: "Puede editar", fr: "Peut modifier", az: "Redaktə edə bilər"
  },
  'ciTtl1': {
    tr: "1 saat", en: "1 hour", de: "1 Stunde", ru: "1 час", ar: "ساعة واحدة", es: "1 hora", fr: "1 heure", az: "1 saat"
  },
  'ciTtl24': {
    tr: "24 saat", en: "24 hours", de: "24 Stunden", ru: "24 часа", ar: "24 ساعة", es: "24 horas", fr: "24 heures", az: "24 saat"
  },
  'ciTtl7': {
    tr: "7 gün", en: "7 days", de: "7 Tage", ru: "7 дней", ar: "7 أيام", es: "7 días", fr: "7 jours", az: "7 gün"
  },
  'ciMadeOk': {
    tr: "Davet kopyalandı ({role}, {date} tarihine kadar). Davet belirteç içermez ama bağlantıya sahip herkes süre dolana kadar katılabilir; yalnız güvendiğin kişilere gönder.", en: "Invite copied ({role}, valid until {date}). It contains no token, but anyone with the link can join until it expires; send it only to people you trust.", de: "Einladung kopiert ({role}, gültig bis {date}). Sie enthält kein Token, aber jeder mit dem Link kann bis zum Ablauf beitreten; sende sie nur an vertrauenswürdige Personen.", ru: "Приглашение скопировано ({role}, действует до {date}). В нём нет токена, но любой с ссылкой может присоединиться до окончания срока; отправляйте только доверенным людям.", ar: "تم نسخ الدعوة ({role}، صالحة حتى {date}). لا تحتوي على رمز، لكن أي شخص لديه الرابط يمكنه الانضمام حتى انتهائها؛ أرسلها لمن تثق بهم فقط.", es: "Invitación copiada ({role}, válida hasta {date}). No incluye el token, pero cualquiera con el enlace puede unirse hasta que caduque; envíala solo a personas de confianza.", fr: "Invitation copiée ({role}, valable jusqu'au {date}). Elle ne contient pas de jeton, mais toute personne ayant le lien peut rejoindre jusqu'à expiration ; envoie-la uniquement à des personnes de confiance.", az: "Dəvət kopyalandı ({role}, {date} tarixinə qədər). Tokeni ehtiva etmir, lakin linki olan hər kəs müddət bitənə qədər qoşula bilər; yalnız etibar etdiyin şəxslərə göndər."
  },
  'ciMakeDisabled': {
    tr: "Sunucuda davet kapalı (sunucuda NOVA_SYNC_INVITE_SECRET tanımlı değil).", en: "Invites are disabled on the server (NOVA_SYNC_INVITE_SECRET is not set).", de: "Einladungen sind auf dem Server deaktiviert (NOVA_SYNC_INVITE_SECRET fehlt).", ru: "Приглашения отключены на сервере (NOVA_SYNC_INVITE_SECRET не задан).", ar: "الدعوات معطّلة على الخادم (NOVA_SYNC_INVITE_SECRET غير معيّن).", es: "Las invitaciones están desactivadas en el servidor (falta NOVA_SYNC_INVITE_SECRET).", fr: "Les invitations sont désactivées sur le serveur (NOVA_SYNC_INVITE_SECRET absent).", az: "Serverdə dəvət söndürülüb (NOVA_SYNC_INVITE_SECRET təyin edilməyib)."
  },
  'ciMakeNoToken': {
    tr: "Önce yukarıya ortak çalışma belirtecini gir.", en: "Enter the collaboration token above first.", de: "Gib zuerst oben das Zusammenarbeits-Token ein.", ru: "Сначала введите токен совместной работы выше.", ar: "أدخل رمز التعاون أعلاه أولاً.", es: "Primero introduce arriba el token de colaboración.", fr: "Saisis d'abord le jeton de collaboration ci-dessus.", az: "Əvvəlcə yuxarıda əməkdaşlıq tokenini daxil et."
  },
  'ciMakeAuth': {
    tr: "Sunucu belirteci reddetti.", en: "The server rejected the token.", de: "Der Server hat das Token abgelehnt.", ru: "Сервер отклонил токен.", ar: "رفض الخادم الرمز.", es: "El servidor rechazó el token.", fr: "Le serveur a refusé le jeton.", az: "Server tokeni rədd etdi."
  },
  'ciMakeFail': {
    tr: "Davet oluşturulamadı.", en: "Could not create the invite.", de: "Einladung konnte nicht erstellt werden.", ru: "Не удалось создать приглашение.", ar: "تعذّر إنشاء الدعوة.", es: "No se pudo crear la invitación.", fr: "Impossible de créer l'invitation.", az: "Dəvət yaradıla bilmədi."
  },
  'ciJoinedTimed': {
    tr: "Süreli davetle katıldın ({role}, {date} tarihine kadar). Belirteç gerekmez.", en: "Joined with a timed invite ({role}, until {date}). No token needed.", de: "Mit befristeter Einladung beigetreten ({role}, bis {date}). Kein Token nötig.", ru: "Вы присоединились по временному приглашению ({role}, до {date}). Токен не нужен.", ar: "انضممت بدعوة مؤقتة ({role}، حتى {date}). لا حاجة لرمز.", es: "Te uniste con una invitación con caducidad ({role}, hasta {date}). No hace falta token.", fr: "Tu as rejoint avec une invitation temporaire ({role}, jusqu'au {date}). Aucun jeton requis.", az: "Müddətli dəvətlə qoşuldun ({role}, {date} tarixinə qədər). Token lazım deyil."
  },
  'edCollabReadOnly': {
    tr: "Salt okunur", en: "Read-only", de: "Nur lesen", ru: "Только чтение", ar: "للقراءة فقط", es: "Solo lectura", fr: "Lecture seule", az: "Yalnız oxu"
  },
  'ciRoleOwner': {
    tr: "Yönetici (atabilir)", en: "Admin (can remove people)", de: "Admin (darf Personen entfernen)", ru: "Администратор (может исключать)", ar: "مشرف (يمكنه إزالة المشاركين)", es: "Administrador (puede expulsar)", fr: "Admin (peut exclure)", az: "Admin (iştirakçıları çıxara bilər)"
  },
  'ciKick': {
    tr: "Odadan at", en: "Remove from room", de: "Aus dem Raum entfernen", ru: "Исключить из комнаты", ar: "إزالة من الغرفة", es: "Expulsar de la sala", fr: "Exclure de la salle", az: "Otaqdan çıxar"
  },
  'ciKickAsk': {
    tr: "{n} odadan atılsın mı? Aynı davetle geri giremez. Onaylamak için tekrar tıkla.", en: "Remove {n} from the room? They cannot rejoin with the same invite. Click again to confirm.", de: "{n} aus dem Raum entfernen? Mit derselben Einladung ist kein Beitritt mehr möglich. Zum Bestätigen erneut klicken.", ru: "Исключить {n} из комнаты? По тому же приглашению вернуться нельзя. Нажмите ещё раз для подтверждения.", ar: "إزالة {n} من الغرفة؟ لا يمكنه العودة بنفس الدعوة. انقر مرة أخرى للتأكيد.", es: "¿Expulsar a {n} de la sala? No podrá volver con la misma invitación. Haz clic de nuevo para confirmar.", fr: "Exclure {n} de la salle ? Il ne pourra pas revenir avec la même invitation. Clique à nouveau pour confirmer.", az: "{n} otaqdan çıxarılsın? Eyni dəvətlə qayıda bilməz. Təsdiq üçün yenidən klikləyin."
  },
  'ciKickSure': {
    tr: "Emin misin?", en: "Sure?", de: "Sicher?", ru: "Точно?", ar: "متأكد؟", es: "¿Seguro?", fr: "Sûr ?", az: "Əminsən?"
  },
  'edCollabKicked': {
    tr: "Odadan çıkarıldın", en: "Removed from the room", de: "Aus dem Raum entfernt", ru: "Вас исключили из комнаты", ar: "تمت إزالتك من الغرفة", es: "Te expulsaron de la sala", fr: "Tu as été exclu(e) de la salle", az: "Otaqdan çıxarıldın"
  },
} satisfies Record<string, Dict>;

export type CiTextKey = keyof typeof CI_TEXT;

registerTexts(CI_TEXT);
