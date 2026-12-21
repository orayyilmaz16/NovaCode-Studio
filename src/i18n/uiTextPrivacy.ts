// Gizlilik "veri akışı özeti" metinleri (8 dil). Kural: docs/brain/actions/security-kvkk.md
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const PRIVACY_TEXT = {
  dfTitle: {
    tr: "Veri akışı özeti", en: "Data flow summary", de: "Datenfluss-Übersicht", ru: "Сводка потоков данных", ar: "ملخص تدفق البيانات", es: "Resumen del flujo de datos", fr: "Résumé des flux de données", az: "Məlumat axını icmalı",
  },
  dfNote: {
    tr: "Şu an açık olan ayarlara göre verinin nereye gidebileceği. Hepsini istediğin an Ayarlar'dan kapatabilirsin.", en: "Where data can go, based on your current settings. You can turn each of them off in Settings at any time.", de: "Wohin Daten gehen können, abhängig von deinen aktuellen Einstellungen. Du kannst alles jederzeit in den Einstellungen ausschalten.", ru: "Куда могут попадать данные при текущих настройках. Каждый пункт можно отключить в настройках в любой момент.", ar: "إلى أين يمكن أن تذهب البيانات بحسب إعداداتك الحالية. يمكنك إيقاف كل منها من الإعدادات في أي وقت.", es: "Adónde pueden ir los datos según tu configuración actual. Puedes desactivar cada una en Ajustes cuando quieras.", fr: "Où les données peuvent aller selon tes réglages actuels. Tu peux tout désactiver dans les Paramètres à tout moment.", az: "Cari ayarlarına görə məlumatın hara gedə biləcəyi. Hər birini istədiyin vaxt Ayarlardan söndürə bilərsən.",
  },
  dfOn: {
    tr: "Açık", en: "On", de: "An", ru: "Вкл.", ar: "مفعّل", es: "Activado", fr: "Activé", az: "Açıq",
  },
  dfOff: {
    tr: "Kapalı", en: "Off", de: "Aus", ru: "Выкл.", ar: "متوقف", es: "Desactivado", fr: "Désactivé", az: "Bağlı",
  },
  dfAnalytics: {
    tr: "Anonim kullanım sayacı", en: "Anonymous usage counter", de: "Anonymer Nutzungszähler", ru: "Анонимный счётчик использования", ar: "عدّاد استخدام مجهول", es: "Contador de uso anónimo", fr: "Compteur d'usage anonyme", az: "Anonim istifadə sayğacı",
  },
  dfAnalyticsOn: {
    tr: "Yalnız anonim olay sayıları gider; dosya içeriği, yol ve kimlik yok.", en: "Only anonymous event counts are sent; no file contents, paths or identity.", de: "Es werden nur anonyme Ereigniszahlen gesendet; keine Dateiinhalte, Pfade oder Identität.", ru: "Отправляются только анонимные счётчики событий; без содержимого файлов, путей и личных данных.", ar: "تُرسل أعداد أحداث مجهولة فقط؛ بلا محتوى ملفات أو مسارات أو هوية.", es: "Solo se envían recuentos anónimos de eventos; sin contenido de archivos, rutas ni identidad.", fr: "Seuls des compteurs d'événements anonymes sont envoyés ; ni contenu de fichiers, ni chemins, ni identité.", az: "Yalnız anonim hadisə sayları göndərilir; fayl məzmunu, yol və kimlik yoxdur.",
  },
  dfAnalyticsOff: {
    tr: "Hiçbir şey gönderilmez.", en: "Nothing is sent.", de: "Es wird nichts gesendet.", ru: "Ничего не отправляется.", ar: "لا يُرسل شيء.", es: "No se envía nada.", fr: "Rien n'est envoyé.", az: "Heç nə göndərilmir.",
  },
  dfCollab: {
    tr: "Ortak düzenleme", en: "Shared editing", de: "Gemeinsames Bearbeiten", ru: "Совместное редактирование", ar: "التحرير المشترك", es: "Edición compartida", fr: "Édition partagée", az: "Birgə redaktə",
  },
  dfCollabOn: {
    tr: "Ortak düzenlenen dosyanın içeriği, seçtiğin senkron sunucusuna gider.", en: "The content of the shared file goes to the sync server you chose.", de: "Der Inhalt der gemeinsam bearbeiteten Datei geht an den von dir gewählten Sync-Server.", ru: "Содержимое совместно редактируемого файла отправляется на выбранный тобой сервер синхронизации.", ar: "يُرسل محتوى الملف المشترك إلى خادم المزامنة الذي اخترته.", es: "El contenido del archivo compartido va al servidor de sincronización que elegiste.", fr: "Le contenu du fichier partagé va vers le serveur de synchronisation que tu as choisi.", az: "Birgə redaktə olunan faylın məzmunu seçdiyin sinxron serverə gedir.",
  },
  dfCollabOff: {
    tr: "Dosyaların hiçbir sunucuya gitmez.", en: "Your files go to no server.", de: "Deine Dateien gehen an keinen Server.", ru: "Твои файлы не отправляются ни на какой сервер.", ar: "لا تُرسل ملفاتك إلى أي خادم.", es: "Tus archivos no van a ningún servidor.", fr: "Tes fichiers ne vont vers aucun serveur.", az: "Fayllarının heç biri heç bir serverə getmir.",
  },
  dfUpdate: {
    tr: "Güncelleme denetimi", en: "Update check", de: "Update-Prüfung", ru: "Проверка обновлений", ar: "التحقق من التحديثات", es: "Comprobación de actualizaciones", fr: "Vérification des mises à jour", az: "Yeniləmə yoxlaması",
  },
  dfUpdateOn: {
    tr: "Sürüm bilgisi için GitHub'a istek gider; kodun ve dosyaların gitmez.", en: "A request goes to GitHub for version info; your code and files are not sent.", de: "Für Versionsinfos geht eine Anfrage an GitHub; dein Code und deine Dateien werden nicht gesendet.", ru: "Для сведений о версии отправляется запрос в GitHub; код и файлы не передаются.", ar: "يُرسل طلب إلى GitHub لمعرفة الإصدار؛ لا يُرسل الكود ولا الملفات.", es: "Se envía una petición a GitHub para la información de versión; tu código y archivos no se envían.", fr: "Une requête part vers GitHub pour les infos de version ; ton code et tes fichiers ne sont pas envoyés.", az: "Versiya məlumatı üçün GitHub-a sorğu gedir; kodun və faylların getmir.",
  },
  dfUpdateOff: {
    tr: "Otomatik istek yok.", en: "No automatic request.", de: "Keine automatische Anfrage.", ru: "Автоматических запросов нет.", ar: "لا طلبات تلقائية.", es: "Sin peticiones automáticas.", fr: "Aucune requête automatique.", az: "Avtomatik sorğu yoxdur.",
  },
  dfHistory: {
    tr: "Yerel geçmiş", en: "Local history", de: "Lokaler Verlauf", ru: "Локальная история", ar: "السجل المحلي", es: "Historial local", fr: "Historique local", az: "Yerli tarixçə",
  },
  dfHistoryOn: {
    tr: "Dosya sürümleri yalnız bu bilgisayarda saklanır.", en: "File versions are stored only on this computer.", de: "Dateiversionen werden nur auf diesem Computer gespeichert.", ru: "Версии файлов хранятся только на этом компьютере.", ar: "تُحفظ نسخ الملفات على هذا الحاسوب فقط.", es: "Las versiones de archivos se guardan solo en este equipo.", fr: "Les versions de fichiers sont stockées uniquement sur cet ordinateur.", az: "Fayl versiyaları yalnız bu kompüterdə saxlanır.",
  },
  dfHistoryOff: {
    tr: "Sürüm kaydı tutulmaz.", en: "No versions are kept.", de: "Es werden keine Versionen gespeichert.", ru: "Версии не сохраняются.", ar: "لا تُحفظ نسخ.", es: "No se guardan versiones.", fr: "Aucune version n'est conservée.", az: "Versiya saxlanmır.",
  },
  dfAi: {
    tr: "Yapay zekâ", en: "AI", de: "KI", ru: "ИИ", ar: "الذكاء الاصطناعي", es: "IA", fr: "IA", az: "Süni intellekt",
  },
  dfAiText: {
    tr: "Yalnız sen bir istek gönderince çalışır. Bulut sağlayıcıya giden metindeki anahtar ve parolalar temizlenir. Yerel model (Ollama) kullanırsan veri bilgisayarından çıkmaz.", en: "It runs only when you send a request. Keys and passwords are removed from text sent to a cloud provider. With a local model (Ollama), data never leaves your computer.", de: "Läuft nur, wenn du eine Anfrage sendest. Schlüssel und Passwörter werden aus Text entfernt, der an einen Cloud-Anbieter geht. Mit einem lokalen Modell (Ollama) verlassen die Daten deinen Computer nie.", ru: "Работает только когда ты отправляешь запрос. Ключи и пароли удаляются из текста, уходящего облачному провайдеру. С локальной моделью (Ollama) данные не покидают компьютер.", ar: "يعمل فقط عندما ترسل طلبًا. تُحذف المفاتيح وكلمات المرور من النص المرسل إلى مزوّد سحابي. مع نموذج محلي (Ollama) لا تغادر البيانات حاسوبك.", es: "Solo funciona cuando envías una petición. Las claves y contraseñas se eliminan del texto enviado a un proveedor en la nube. Con un modelo local (Ollama) los datos no salen de tu equipo.", fr: "Ne s'exécute que lorsque tu envoies une requête. Les clés et mots de passe sont retirés du texte envoyé à un fournisseur cloud. Avec un modèle local (Ollama), les données ne quittent pas ton ordinateur.", az: "Yalnız sən sorğu göndərəndə işləyir. Bulud təchizatçısına gedən mətndən açarlar və parollar təmizlənir. Yerli modeldən (Ollama) istifadə etsən, məlumat kompüterindən çıxmır.",
  },
} satisfies Record<string, Dict>;

export type PrivacyTextKey = keyof typeof PRIVACY_TEXT;

registerTexts(PRIVACY_TEXT);
