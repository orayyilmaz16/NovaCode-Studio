// Çoklu ajan panosu metinleri (8 dil). Kural: docs/brain/actions/agent-board.md
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const AB_TEXT = {
  'abTitle': {
    tr: "Ajan panosu", en: "Agent board", de: "Agenten-Übersicht", ru: "Панель агентов", ar: "لوحة الوكلاء", es: "Panel de agentes", fr: "Tableau des agents", az: "Agent paneli",
  },
  'abEmpty': {
    tr: "Çalışan ajan yok. Birden fazla sohbette ajan başlatınca burada durumlarını ve dokundukları dosyaları görürsün.", en: "No agents running. Start agents in several chats and you will see their status and the files they touch here.", de: "Keine Agenten aktiv. Starte Agenten in mehreren Chats, dann siehst du hier Status und bearbeitete Dateien.", ru: "Нет работающих агентов. Запустите агентов в нескольких чатах, и здесь появятся их статус и затронутые файлы.", ar: "لا يوجد وكلاء قيد التشغيل. ابدأ وكلاء في عدة محادثات لترى حالتهم والملفات التي يلمسونها هنا.", es: "No hay agentes en ejecución. Inicia agentes en varios chats y verás aquí su estado y los archivos que tocan.", fr: "Aucun agent en cours. Lance des agents dans plusieurs discussions pour voir ici leur état et les fichiers touchés.", az: "İşləyən agent yoxdur. Bir neçə söhbətdə agent başlat, vəziyyəti və toxunduğu faylları burada görəcəksən.",
  },
  'abUntitled': {
    tr: "Adsız ajan", en: "Untitled agent", de: "Unbenannter Agent", ru: "Агент без названия", ar: "وكيل بلا اسم", es: "Agente sin nombre", fr: "Agent sans nom", az: "Adsız agent",
  },
  'abRunning': {
    tr: "Çalışıyor", en: "Running", de: "Läuft", ru: "Работает", ar: "قيد التشغيل", es: "En curso", fr: "En cours", az: "İşləyir",
  },
  'abApproval': {
    tr: "Onay bekliyor", en: "Waiting for approval", de: "Wartet auf Freigabe", ru: "Ожидает подтверждения", ar: "بانتظار الموافقة", es: "Esperando aprobación", fr: "En attente d'approbation", az: "Təsdiq gözləyir",
  },
  'abDone': {
    tr: "Bitti", en: "Done", de: "Fertig", ru: "Готово", ar: "انتهى", es: "Terminado", fr: "Terminé", az: "Bitdi",
  },
  'abError': {
    tr: "Hata", en: "Error", de: "Fehler", ru: "Ошибка", ar: "خطأ", es: "Error", fr: "Erreur", az: "Xəta",
  },
  'abCancelled': {
    tr: "Durduruldu", en: "Stopped", de: "Gestoppt", ru: "Остановлен", ar: "أُوقف", es: "Detenido", fr: "Arrêté", az: "Dayandırıldı",
  },
  'abStep': {
    tr: "Adım {n}", en: "Step {n}", de: "Schritt {n}", ru: "Шаг {n}", ar: "الخطوة {n}", es: "Paso {n}", fr: "Étape {n}", az: "Addım {n}",
  },
  'abFiles': {
    tr: "{n} dosya değişti", en: "{n} files changed", de: "{n} Dateien geändert", ru: "Изменено файлов: {n}", ar: "تم تغيير {n} ملفات", es: "{n} archivos modificados", fr: "{n} fichiers modifiés", az: "{n} fayl dəyişdi",
  },
  'abConflict': {
    tr: "Çakışma: başka bir ajan da bu dosyalara dokundu. Biri diğerinin değişikliğini ezebilir; birini durdurmayı düşün.", en: "Conflict: another agent also touched these files. One may overwrite the other's changes; consider stopping one.", de: "Konflikt: Ein anderer Agent hat dieselben Dateien bearbeitet. Einer kann die Änderungen des anderen überschreiben; erwäge, einen zu stoppen.", ru: "Конфликт: другой агент тоже менял эти файлы. Один может перезаписать изменения другого; подумайте об остановке одного из них.", ar: "تعارض: لمس وكيل آخر هذه الملفات أيضًا. قد يستبدل أحدهما تغييرات الآخر؛ فكّر في إيقاف أحدهما.", es: "Conflicto: otro agente también tocó estos archivos. Uno puede sobrescribir los cambios del otro; considera detener uno.", fr: "Conflit : un autre agent a aussi modifié ces fichiers. L'un peut écraser les changements de l'autre ; envisage d'en arrêter un.", az: "Toqquşma: başqa agent də bu fayllara toxundu. Biri digərinin dəyişikliyini əzə bilər; birini dayandırmağı düşün.",
  },
  'abStop': {
    tr: "Durdur", en: "Stop", de: "Stoppen", ru: "Остановить", ar: "إيقاف", es: "Detener", fr: "Arrêter", az: "Dayandır",
  },
  'abClear': {
    tr: "Bitenleri temizle", en: "Clear finished", de: "Beendete entfernen", ru: "Очистить завершённые", ar: "مسح المنتهية", es: "Limpiar terminados", fr: "Effacer les terminés", az: "Bitənləri təmizlə",
  },
  'abActive': {
    tr: "{n} ajan çalışıyor", en: "{n} agents running", de: "{n} Agenten aktiv", ru: "Работает агентов: {n}", ar: "{n} وكلاء قيد التشغيل", es: "{n} agentes en ejecución", fr: "{n} agents en cours", az: "{n} agent işləyir",
  },
} satisfies Record<string, Dict>;

export type AbTextKey = keyof typeof AB_TEXT;

registerTexts(AB_TEXT);
