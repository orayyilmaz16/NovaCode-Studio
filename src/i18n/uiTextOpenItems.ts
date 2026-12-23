// Açık işlerin kapatılması (23.12.2026): eklenti kodu çalışırken değişince bildirim, terminali yan yana bölme. Kural: docs/brain/actions/extensions.md, terminal-dev.md
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const OI_TEXT = {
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
  oiSplit: {
    tr: "Terminali yan yana böl", en: "Split terminal side by side", de: "Terminal nebeneinander teilen", ru: "Разделить терминал рядом", ar: "تقسيم الطرفية جنبًا إلى جنب", es: "Dividir el terminal en paralelo", fr: "Diviser le terminal côte à côte", az: "Terminalı yan-yana böl",
  },
  oiUnsplit: {
    tr: "Bölmeyi kaldır", en: "Remove split", de: "Teilung aufheben", ru: "Убрать разделение", ar: "إزالة التقسيم", es: "Quitar la división", fr: "Retirer la division", az: "Bölməni götür",
  },
  oiSplitOn: {
    tr: "Terminal yan yana bölündü: iki terminal görünüyor", en: "Terminal split: two terminals side by side", de: "Terminal geteilt: zwei Terminals nebeneinander", ru: "Терминал разделён: два терминала рядом", ar: "تم تقسيم الطرفية: طرفيتان جنبًا إلى جنب", es: "Terminal dividido: dos terminales en paralelo", fr: "Terminal divisé : deux terminaux côte à côte", az: "Terminal bölündü: iki terminal yan-yana görünür",
  },
  oiSplitOff: {
    tr: "Bölme kaldırıldı: tek terminal görünüyor", en: "Split removed: a single terminal is shown", de: "Teilung aufgehoben: ein Terminal sichtbar", ru: "Разделение убрано: виден один терминал", ar: "أُزيل التقسيم: طرفية واحدة ظاهرة", es: "División quitada: se muestra un solo terminal", fr: "Division retirée : un seul terminal affiché", az: "Bölmə götürüldü: bir terminal görünür",
  },
  oiPaneA: {
    tr: "Birinci terminal", en: "First terminal", de: "Erstes Terminal", ru: "Первый терминал", ar: "الطرفية الأولى", es: "Primer terminal", fr: "Premier terminal", az: "Birinci terminal",
  },
  oiPaneB: {
    tr: "İkinci terminal", en: "Second terminal", de: "Zweites Terminal", ru: "Второй терминал", ar: "الطرفية الثانية", es: "Segundo terminal", fr: "Deuxième terminal", az: "İkinci terminal",
  },
  oiSplitMax: {
    tr: "Bölmek için yer yok: en çok 12 terminal açılabilir", en: "Cannot split: at most 12 terminals can be open", de: "Teilen nicht möglich: höchstens 12 Terminals gleichzeitig", ru: "Нельзя разделить: открыто может быть не более 12 терминалов", ar: "لا يمكن التقسيم: الحد الأقصى 12 طرفية", es: "No se puede dividir: se admiten como máximo 12 terminales", fr: "Division impossible : 12 terminaux au maximum", az: "Bölmək olmur: ən çox 12 terminal açıq ola bilər",
  },
} satisfies Record<string, Dict>;

export type OiTextKey = keyof typeof OI_TEXT;

registerTexts(OI_TEXT);
