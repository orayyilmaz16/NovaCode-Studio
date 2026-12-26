// uiTextAi.ts devamı: aynı sözlük, dosya boyutu bütçesi için ayrıldı (8 dil). uiTextAi.ts içe aktarır; ayrı yükleme gerekmez.
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const AI_MORE_TEXT = {
  optDictAuto: {
    tr: "Otomatik algıla", en: "Detect automatically", de: "Automatisch erkennen", ru: "Определять автоматически", ar: "كشف تلقائي", es: "Detectar automáticamente", fr: "Détecter automatiquement", az: "Avtomatik aşkarla",
  },
  optStyleConcise: {
    tr: "Kısa", en: "Concise", de: "Knapp", ru: "Кратко", ar: "موجز", es: "Breve", fr: "Concis", az: "Qısa",
  },
  optStyleBalanced: {
    tr: "Dengeli", en: "Balanced", de: "Ausgewogen", ru: "Сбалансированно", ar: "متوازن", es: "Equilibrado", fr: "Équilibré", az: "Balanslı",
  },
  optStyleDetailed: {
    tr: "Ayrıntılı", en: "Detailed", de: "Ausführlich", ru: "Подробно", ar: "مفصّل", es: "Detallado", fr: "Détaillé", az: "Ətraflı",
  },
  optToneFriendly: {
    tr: "Samimi", en: "Friendly", de: "Freundlich", ru: "Дружелюбный", ar: "ودّي", es: "Cercano", fr: "Amical", az: "Səmimi",
  },
  optToneNeutral: {
    tr: "Nötr", en: "Neutral", de: "Neutral", ru: "Нейтральный", ar: "محايد", es: "Neutro", fr: "Neutre", az: "Neytral",
  },
  optToneFormal: {
    tr: "Resmi", en: "Formal", de: "Formell", ru: "Официальный", ar: "رسمي", es: "Formal", fr: "Formel", az: "Rəsmi",
  },
  optLevelBeginner: {
    tr: "Yeni başlıyorum", en: "Beginner", de: "Einsteiger", ru: "Новичок", ar: "مبتدئ", es: "Principiante", fr: "Débutant", az: "Yeni başlayıram",
  },
  optLevelIntermediate: {
    tr: "Orta", en: "Intermediate", de: "Fortgeschritten", ru: "Средний", ar: "متوسط", es: "Intermedio", fr: "Intermédiaire", az: "Orta",
  },
  optLevelExpert: {
    tr: "Deneyimli", en: "Expert", de: "Experte", ru: "Эксперт", ar: "خبير", es: "Experto", fr: "Expert", az: "Təcrübəli",
  },
  aiCtxSel: {
    tr: "{n} satır seçili", en: "{n} lines selected", de: "{n} Zeilen markiert", ru: "Выделено строк: {n}", ar: "{n} أسطر محددة", es: "{n} líneas seleccionadas", fr: "{n} lignes sélectionnées", az: "{n} sətir seçilib",
  },
  aiCtxFile: {
    tr: "dosya başı", en: "start of file", de: "Dateianfang", ru: "начало файла", ar: "بداية الملف", es: "inicio del archivo", fr: "début du fichier", az: "faylın əvvəli",
  },
  aiCtxOn: {
    tr: "Bu mesajla yerel modele gider. Kapatmak için tıkla.", en: "Goes to the local model with this message. Click to turn off.", de: "Geht mit dieser Nachricht ans lokale Modell. Klicken zum Ausschalten.", ru: "Уйдёт в локальную модель вместе с сообщением. Нажми, чтобы отключить.", ar: "يُرسل إلى النموذج المحلي مع هذه الرسالة. انقر للإيقاف.", es: "Va al modelo local con este mensaje. Haz clic para desactivar.", fr: "Part vers le modèle local avec ce message. Clique pour désactiver.", az: "Bu mesajla yerli modelə gedir. Söndürmək üçün klikləyin.",
  },
  aiCtxOff: {
    tr: "Bağlam kapalı: yalnız yazdığın metin gider. Açmak için tıkla.", en: "Context off: only what you type is sent. Click to turn on.", de: "Kontext aus: nur dein Text wird gesendet. Klicken zum Einschalten.", ru: "Контекст отключён: уходит только твой текст. Нажми, чтобы включить.", ar: "السياق متوقف: يُرسل نصك فقط. انقر للتشغيل.", es: "Contexto desactivado: solo se envía lo que escribes. Haz clic para activarlo.", fr: "Contexte désactivé : seul ton texte est envoyé. Clique pour l'activer.", az: "Kontekst söndürülüb: yalnız yazdığın mətn gedir. Yandırmaq üçün klikləyin.",
  },
  aiSelExplain: {
    tr: "Seçili kodu açıkla", en: "Explain the selected code", de: "Erkläre den markierten Code", ru: "Объясни выделенный код", ar: "اشرح الكود المحدد", es: "Explica el código seleccionado", fr: "Explique le code sélectionné", az: "Seçilmiş kodu izah et",
  },
  aiSelBugs: {
    tr: "Seçimdeki hataları bul", en: "Find bugs in the selection", de: "Finde Fehler in der Auswahl", ru: "Найди ошибки в выделении", ar: "ابحث عن الأخطاء في التحديد", es: "Busca errores en la selección", fr: "Trouve les bugs dans la sélection", az: "Seçimdəki xətaları tap",
  },
  aiSelSimplify: {
    tr: "Seçimi sadeleştir", en: "Simplify the selection", de: "Vereinfache die Auswahl", ru: "Упрости выделенное", ar: "بسّط التحديد", es: "Simplifica la selección", fr: "Simplifie la sélection", az: "Seçimi sadələşdir",
  },
  aiSelDoc: {
    tr: "Seçime yorum ekle", en: "Document the selection", de: "Dokumentiere die Auswahl", ru: "Задокументируй выделенное", ar: "وثّق التحديد", es: "Documenta la selección", fr: "Documente la sélection", az: "Seçimə şərh əlavə et",
  },
  aiFollowups: {
    tr: "Devam önerileri", en: "Follow-up suggestions", de: "Folgevorschläge", ru: "Подсказки продолжения", ar: "اقتراحات المتابعة", es: "Sugerencias de seguimiento", fr: "Suggestions de suite", az: "Davam təklifləri",
  },
  aiUsageTotal: {
    tr: "Oturum toplamı: {in} giriş / {out} çıkış token", en: "Session total: {in} in / {out} out tokens", de: "Sitzung gesamt: {in} Eingabe- / {out} Ausgabe-Token", ru: "Всего за сессию: {in} вх. / {out} исх. токенов", ar: "إجمالي الجلسة: {in} رمز إدخال / {out} رمز إخراج", es: "Total de la sesión: {in} de entrada / {out} de salida (tokens)", fr: "Total de la session : {in} en entrée / {out} en sortie (jetons)", az: "Sessiya cəmi: {in} giriş / {out} çıxış token",
  },
  aiProjInstr: {
    tr: "Yönergeler: {file}", en: "Instructions: {file}", de: "Anweisungen: {file}", ru: "Инструкции: {file}", ar: "التعليمات: {file}", es: "Instrucciones: {file}", fr: "Consignes : {file}", az: "Təlimatlar: {file}",
  },
  optCtxOff: {
    tr: "Kapalı", en: "Off", de: "Aus", ru: "Выкл.", ar: "متوقف", es: "Desactivado", fr: "Désactivé", az: "Söndürülüb",
  },
  aiCtxTrimmed: {
    tr: "Bağlam bütçesi için {n} eski ileti bu istekte modele gönderilmedi.", en: "{n} older message(s) were not sent to the model in this request (context budget).", de: "{n} ältere Nachricht(en) wurden bei dieser Anfrage nicht ans Modell gesendet (Kontextbudget).", ru: "Старых сообщений не отправлено модели в этом запросе (бюджет контекста): {n}.", ar: "لم تُرسل {n} رسالة قديمة إلى النموذج في هذا الطلب (ميزانية السياق).", es: "{n} mensaje(s) antiguo(s) no se enviaron al modelo en esta solicitud (presupuesto de contexto).", fr: "{n} ancien(s) message(s) non envoyé(s) au modèle pour cette requête (budget de contexte).", az: "Kontekst büdcəsi üçün {n} köhnə mesaj bu sorğuda modelə göndərilmədi.",
  },
  aiApproveSessionEdit: {
    tr: "Bu oturumda bu aracı hep onayla", en: "Always approve this tool in this session", de: "Dieses Tool in dieser Sitzung immer genehmigen", ru: "Всегда разрешать этот инструмент в этой сессии", ar: "الموافقة دائمًا على هذه الأداة في هذه الجلسة", es: "Aprobar siempre esta herramienta en esta sesión", fr: "Toujours approuver cet outil pour cette session", az: "Bu sessiyada bu alətə həmişə icazə ver",
  },
  aiGrantsTitle: {
    tr: "Oturum izinleri", en: "Session permissions", de: "Sitzungsberechtigungen", ru: "Разрешения сессии", ar: "أذونات الجلسة", es: "Permisos de la sesión", fr: "Autorisations de session", az: "Sessiya icazələri",
  },
  aiGrantRevoke: {
    tr: "İzni geri al", en: "Revoke permission", de: "Berechtigung widerrufen", ru: "Отозвать разрешение", ar: "إلغاء الإذن", es: "Revocar permiso", fr: "Révoquer l’autorisation", az: "İcazəni geri al",
  },
  aiDenyWhy: {
    tr: "Reddet + neden", en: "Deny + reason", de: "Ablehnen + Grund", ru: "Отклонить + причина", ar: "رفض + سبب", es: "Rechazar + motivo", fr: "Refuser + motif", az: "Rədd et + səbəb",
  },
  aiDenyWhyPh: {
    tr: "Neden reddettin? (ajana iletilir)", en: "Why deny? (sent to the agent)", de: "Warum ablehnen? (geht an den Agenten)", ru: "Почему отклонено? (передаётся агенту)", ar: "لماذا رفضت؟ (يُرسل إلى الوكيل)", es: "¿Por qué lo rechazas? (se envía al agente)", fr: "Pourquoi refuser ? (transmis à l’agent)", az: "Niyə rədd etdin? (agentə göndərilir)",
  },
  aiDenySend: {
    tr: "Reddet ve gönder", en: "Deny and send", de: "Ablehnen und senden", ru: "Отклонить и отправить", ar: "ارفض وأرسل", es: "Rechazar y enviar", fr: "Refuser et envoyer", az: "Rədd et və göndər",
  },
  aiCtxCodeHint: {
    tr: "Projede anlamsal ara (iletin sorgu olur; önce Ayarlar'dan dizin kur)", en: "Semantic search in the project (your message is the query; build the index in Settings first)", de: "Semantische Suche im Projekt (deine Nachricht ist die Anfrage; zuerst den Index in den Einstellungen erstellen)", ru: "Семантический поиск по проекту (ваше сообщение — запрос; сначала создайте индекс в настройках)", ar: "بحث دلالي في المشروع (رسالتك هي الاستعلام؛ أنشئ الفهرس من الإعدادات أولًا)", es: "Búsqueda semántica en el proyecto (tu mensaje es la consulta; crea antes el índice en Ajustes)", fr: "Recherche sémantique dans le projet (votre message est la requête ; créez d’abord l’index dans les paramètres)", az: "Layihədə semantik axtarış (mesajın sorğu olur; əvvəlcə Ayarlardan indeks qur)",
  },
} satisfies Record<string, Dict>;

export type AiMoreKey = keyof typeof AI_MORE_TEXT;

registerTexts(AI_MORE_TEXT);
