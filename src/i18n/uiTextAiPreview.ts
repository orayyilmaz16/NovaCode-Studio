// AI / ayar / önizleme alanı metinleri (8 dil): uygulama içi onay, sohbet araması, komut yöneticisi, çalışma alanı ayarı, Ollama, öneri satırları, tema yuvaları, Markdown.
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const AIP_TEXT = {
  aipConfirmTitle: {
    tr: "Onay gerekli", en: "Confirmation needed", de: "Bestätigung erforderlich", ru: "Требуется подтверждение", ar: "التأكيد مطلوب", es: "Se necesita confirmación", fr: "Confirmation requise", az: "Təsdiq lazımdır",
  },
  aipConfirmOk: {
    tr: "Onayla", en: "Confirm", de: "Bestätigen", ru: "Подтвердить", ar: "تأكيد", es: "Confirmar", fr: "Confirmer", az: "Təsdiqlə",
  },
  aipConfirmCancel: {
    tr: "Vazgeç", en: "Cancel", de: "Abbrechen", ru: "Отмена", ar: "إلغاء", es: "Cancelar", fr: "Annuler", az: "Ləğv et",
  },
  aipMdSortBy: {
    tr: "{col} sütununa göre sırala", en: "Sort by {col}", de: "Nach {col} sortieren", ru: "Сортировать по столбцу {col}", ar: "فرز حسب العمود {col}", es: "Ordenar por {col}", fr: "Trier par {col}", az: "{col} sütununa görə sırala",
  },
  aipMdSortAsc: {
    tr: "artan", en: "ascending", de: "aufsteigend", ru: "по возрастанию", ar: "تصاعدي", es: "ascendente", fr: "croissant", az: "artan",
  },
  aipMdSortDesc: {
    tr: "azalan", en: "descending", de: "absteigend", ru: "по убыванию", ar: "تنازلي", es: "descendente", fr: "décroissant", az: "azalan",
  },
  aipMdFootnotes: {
    tr: "Dipnotlar", en: "Footnotes", de: "Fußnoten", ru: "Сноски", ar: "الحواشي", es: "Notas al pie", fr: "Notes de bas de page", az: "Qeydlər",
  },
  aipMdFnRef: {
    tr: "Dipnot {n}", en: "Footnote {n}", de: "Fußnote {n}", ru: "Сноска {n}", ar: "الحاشية {n}", es: "Nota {n}", fr: "Note {n}", az: "Qeyd {n}",
  },
  aipMdFnBack: {
    tr: "Metne dön", en: "Back to text", de: "Zurück zum Text", ru: "Вернуться к тексту", ar: "العودة إلى النص", es: "Volver al texto", fr: "Retour au texte", az: "Mətnə qayıt",
  },
} satisfies Record<string, Dict>;

export type AipTextKey = keyof typeof AIP_TEXT;

registerTexts(AIP_TEXT);
