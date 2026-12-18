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
} satisfies Record<string, Dict>;

export type CiTextKey = keyof typeof CI_TEXT;

registerTexts(CI_TEXT);
