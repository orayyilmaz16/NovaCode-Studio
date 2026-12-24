// "Sorun bildir" penceresi ve "Yenilikler" rozeti metinleri (8 dil). Kural: docs/brain/actions/updates.md
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const PRODUCT_TEXT = {
  riTitle: {
    tr: "Sorun bildir", en: "Report an issue", de: "Problem melden", ru: "Сообщить о проблеме", ar: "الإبلاغ عن مشكلة", es: "Informar de un problema", fr: "Signaler un problème", az: "Problem bildir",
  },
  riIntro: {
    tr: "GitHub'da önceden doldurulmuş bir hata bildirimi taslağı açılır. Neyi gönderip göndermeyeceğine sen karar verirsin.", en: "A pre-filled bug report draft opens on GitHub. You decide what to send and whether to send it.", de: "Auf GitHub öffnet sich ein vorausgefüllter Fehlerbericht-Entwurf. Du entscheidest, was gesendet wird und ob überhaupt.", ru: "На GitHub откроется заполненный черновик отчёта об ошибке. Ты сам решаешь, что и стоит ли отправлять.", ar: "سيُفتح مسودة بلاغ خطأ معبّأة مسبقًا على GitHub. أنت من يقرر ما يُرسل وهل يُرسل.", es: "Se abre en GitHub un borrador de informe de error ya rellenado. Tú decides qué enviar y si lo envías.", fr: "Un brouillon de rapport de bogue prérempli s'ouvre sur GitHub. Tu décides quoi envoyer et si tu l'envoies.", az: "GitHub-da əvvəlcədən doldurulmuş xəta bildirişi qaralaması açılır. Nəyi və göndərib-göndərməyəcəyini sən qərara alırsan.",
  },
  riWhat: {
    tr: "Taslağa yazılacak bilgiler", en: "Information written into the draft", de: "Im Entwurf eingetragene Angaben", ru: "Данные, попадающие в черновик", ar: "المعلومات التي ستُكتب في المسودة", es: "Información que se escribe en el borrador", fr: "Informations inscrites dans le brouillon", az: "Qaralamaya yazılacaq məlumatlar",
  },
  riVersion: {
    tr: "Sürüm", en: "Version", de: "Version", ru: "Версия", ar: "الإصدار", es: "Versión", fr: "Version", az: "Versiya",
  },
  riOs: {
    tr: "İşletim sistemi", en: "Operating system", de: "Betriebssystem", ru: "Операционная система", ar: "نظام التشغيل", es: "Sistema operativo", fr: "Système d'exploitation", az: "Əməliyyat sistemi",
  },
  riChannel: {
    tr: "Kanal", en: "Channel", de: "Kanal", ru: "Канал", ar: "القناة", es: "Canal", fr: "Canal", az: "Kanal",
  },
  riChStable: {
    tr: "Kararlı", en: "Stable", de: "Stabil", ru: "Стабильный", ar: "مستقرة", es: "Estable", fr: "Stable", az: "Stabil",
  },
  riChBeta: {
    tr: "Beta", en: "Beta", de: "Beta", ru: "Бета", ar: "تجريبية", es: "Beta", fr: "Bêta", az: "Beta",
  },
  riChWeb: {
    tr: "Web", en: "Web", de: "Web", ru: "Веб", ar: "ويب", es: "Web", fr: "Web", az: "Veb",
  },
  riChDev: {
    tr: "Geliştirme", en: "Development", de: "Entwicklung", ru: "Разработка", ar: "تطوير", es: "Desarrollo", fr: "Développement", az: "Hazırlanma",
  },
  riNever: {
    tr: "Hiçbir şey otomatik gönderilmez. Dosya yolu, kod, dosya adı, hesap bilgisi ya da kullanıcı adı eklenmez.", en: "Nothing is sent automatically. No file paths, code, file names, account details or user names are added.", de: "Es wird nichts automatisch gesendet. Es werden keine Dateipfade, kein Code, keine Dateinamen, keine Kontodaten und keine Benutzernamen hinzugefügt.", ru: "Ничего не отправляется автоматически. Пути к файлам, код, имена файлов, данные аккаунта и имена пользователей не добавляются.", ar: "لا يُرسل أي شيء تلقائيًا. لا تُضاف مسارات ملفات أو شيفرة أو أسماء ملفات أو بيانات حساب أو أسماء مستخدمين.", es: "No se envía nada automáticamente. No se añaden rutas de archivo, código, nombres de archivo, datos de cuenta ni nombres de usuario.", fr: "Rien n'est envoyé automatiquement. Aucun chemin de fichier, code, nom de fichier, information de compte ni nom d'utilisateur n'est ajouté.", az: "Heç nə avtomatik göndərilmir. Fayl yolu, kod, fayl adı, hesab məlumatı və ya istifadəçi adı əlavə edilmir.",
  },
  riPublic: {
    tr: "Göndermek için GitHub hesabın gerekir; gönderdiğin bildirim herkese açık olur. Gizli bilgi (anahtar, parola, kişisel veri) yazma.", en: "Sending needs a GitHub account, and what you send becomes public. Do not write secrets (keys, passwords, personal data).", de: "Zum Senden brauchst du ein GitHub-Konto; das Gesendete ist öffentlich. Schreibe keine Geheimnisse (Schlüssel, Passwörter, personenbezogene Daten).", ru: "Для отправки нужен аккаунт GitHub, а отправленное становится публичным. Не пиши секреты (ключи, пароли, личные данные).", ar: "الإرسال يتطلب حساب GitHub وما ترسله يصبح عامًا. لا تكتب أسرارًا (مفاتيح أو كلمات مرور أو بيانات شخصية).", es: "Para enviar necesitas una cuenta de GitHub y lo que envíes será público. No escribas secretos (claves, contraseñas, datos personales).", fr: "L'envoi nécessite un compte GitHub et ce que tu envoies devient public. N'écris pas de secrets (clés, mots de passe, données personnelles).", az: "Göndərmək üçün GitHub hesabı lazımdır və göndərdiyin hər kəsə açıq olur. Gizli məlumat (açar, parol, şəxsi məlumat) yazma.",
  },
  riOpen: {
    tr: "Taslağı tarayıcıda aç", en: "Open the draft in browser", de: "Entwurf im Browser öffnen", ru: "Открыть черновик в браузере", ar: "فتح المسودة في المتصفح", es: "Abrir el borrador en el navegador", fr: "Ouvrir le brouillon dans le navigateur", az: "Qaralamanı brauzerdə aç",
  },
  riCancel: {
    tr: "Vazgeç", en: "Cancel", de: "Abbrechen", ru: "Отмена", ar: "إلغاء", es: "Cancelar", fr: "Annuler", az: "Ləğv et",
  },
  riClose: {
    tr: "Kapat", en: "Close", de: "Schließen", ru: "Закрыть", ar: "إغلاق", es: "Cerrar", fr: "Fermer", az: "Bağla",
  },
  pdBadgeTip: {
    tr: "Yenilikler: v{v} sürümünde neler değişti", en: "What's new: see what changed in v{v}", de: "Neuigkeiten: Das hat sich in v{v} geändert", ru: "Что нового: изменения в v{v}", ar: "الجديد: ما تغيّر في الإصدار v{v}", es: "Novedades: qué cambió en v{v}", fr: "Nouveautés : ce qui a changé dans v{v}", az: "Yeniliklər: v{v} versiyasında nələr dəyişdi",
  },
  pdBadgeDismiss: {
    tr: "Rozeti gizle", en: "Hide badge", de: "Hinweis ausblenden", ru: "Скрыть значок", ar: "إخفاء الشارة", es: "Ocultar insignia", fr: "Masquer le badge", az: "Nişanı gizlət",
  },
} satisfies Record<string, Dict>;

export type PdTextKey = keyof typeof PRODUCT_TEXT;

registerTexts(PRODUCT_TEXT);
