// Yardım ve erişilebilirlik metinleri (8 dil): kısayol hızlı başvurusu, "Başlarken" listesi, ekran okuyucu duyuruları.
// Modül yüklenince kendini t() kaydına ekler; kullanan dosyalar bu dosyayı içe aktarmalıdır (gecikmeli sözlük, vite i18n-later).
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const HELP_TEXT = {
  // ---- Kısayol hızlı başvurusu
  shOpen: {
    tr: "Klavye kısayolları: hızlı başvuru", en: "Keyboard shortcuts: quick reference", de: "Tastenkürzel: Kurzübersicht", ru: "Горячие клавиши: краткий справочник",
    ar: "اختصارات لوحة المفاتيح: مرجع سريع", es: "Atajos de teclado: referencia rápida", fr: "Raccourcis clavier : aide-mémoire", az: "Klaviatura qısayolları: sürətli məlumat",
  },
  shTitle: {
    tr: "Klavye kısayolları", en: "Keyboard shortcuts", de: "Tastenkürzel", ru: "Горячие клавиши", ar: "اختصارات لوحة المفاتيح", es: "Atajos de teclado", fr: "Raccourcis clavier", az: "Klaviatura qısayolları",
  },
  shSearch: {
    tr: "Kısayol ara (ad ya da tuş)", en: "Search shortcuts (name or key)", de: "Kürzel suchen (Name oder Taste)", ru: "Поиск (название или клавиша)",
    ar: "ابحث في الاختصارات (الاسم أو المفتاح)", es: "Buscar atajos (nombre o tecla)", fr: "Chercher un raccourci (nom ou touche)", az: "Qısayol axtar (ad və ya düymə)",
  },
  shCount: {
    tr: "{n} kısayol gösteriliyor", en: "Showing {n} shortcuts", de: "{n} Kürzel angezeigt", ru: "Показано сочетаний: {n}",
    ar: "عدد الاختصارات المعروضة: {n}", es: "Mostrando {n} atajos", fr: "{n} raccourcis affichés", az: "{n} qısayol göstərilir",
  },
  shNone: {
    tr: "Eşleşen kısayol yok.", en: "No matching shortcut.", de: "Kein passendes Kürzel.", ru: "Подходящих сочетаний нет.",
    ar: "لا يوجد اختصار مطابق.", es: "Ningún atajo coincide.", fr: "Aucun raccourci correspondant.", az: "Uyğun qısayol yoxdur.",
  },
  shEdit: {
    tr: "Kısayolları düzenle", en: "Edit shortcuts", de: "Kürzel bearbeiten", ru: "Изменить сочетания", ar: "تعديل الاختصارات", es: "Editar atajos", fr: "Modifier les raccourcis", az: "Qısayolları redaktə et",
  },
  shCustom: {
    tr: "özel", en: "custom", de: "eigene", ru: "своё", ar: "مخصص", es: "personal", fr: "perso", az: "fərdi",
  },
  shFixed: {
    tr: "sabit", en: "fixed", de: "fest", ru: "фикс.", ar: "ثابت", es: "fijo", fr: "fixe", az: "sabit",
  },
  shNote: {
    tr: "Tuşlar senin ayarlarına göre gösterilir. \"sabit\" olanlar değiştirilemez. Her şey yalnız bu cihazda kalır.",
    en: "Keys reflect your own settings. Ones marked \"fixed\" cannot be changed. Everything stays on this device.",
    de: "Die Tasten zeigen deine Einstellungen. Als \"fest\" markierte lassen sich nicht ändern. Alles bleibt auf diesem Gerät.",
    ru: "Показаны твои текущие сочетания. Отмеченные «фикс.» изменить нельзя. Всё хранится только на этом устройстве.",
    ar: "تُعرض المفاتيح وفق إعداداتك. المفاتيح الموسومة بـ «ثابت» لا يمكن تغييرها. كل شيء يبقى على هذا الجهاز فقط.",
    es: "Las teclas reflejan tu configuración. Las marcadas como «fijo» no se pueden cambiar. Todo se queda en este dispositivo.",
    fr: "Les touches reflètent tes réglages. Celles marquées « fixe » ne se modifient pas. Tout reste sur cet appareil.",
    az: "Düymələr sənin ayarlarına görə göstərilir. \"Sabit\" olanlar dəyişdirilə bilməz. Hər şey yalnız bu cihazda qalır.",
  },
  shGroupFiles: {
    tr: "Dosya ve sekmeler", en: "Files and tabs", de: "Dateien und Tabs", ru: "Файлы и вкладки", ar: "الملفات والعلامات", es: "Archivos y pestañas", fr: "Fichiers et onglets", az: "Fayllar və tablar",
  },
  shGroupNav: {
    tr: "Gezinme ve arama", en: "Navigation and search", de: "Navigation und Suche", ru: "Навигация и поиск", ar: "التنقل والبحث", es: "Navegación y búsqueda", fr: "Navigation et recherche", az: "Naviqasiya və axtarış",
  },
  shGroupView: {
    tr: "Görünüm ve paneller", en: "View and panels", de: "Ansicht und Bereiche", ru: "Вид и панели", ar: "العرض واللوحات", es: "Vista y paneles", fr: "Affichage et panneaux", az: "Görünüş və panellər",
  },
  shGroupEdit: {
    tr: "Editörde düzenleme", en: "Editing in the editor", de: "Bearbeiten im Editor", ru: "Редактирование", ar: "التحرير في المحرر", es: "Edición en el editor", fr: "Édition dans l'éditeur", az: "Redaktorda düzəliş",
  },
  shGroupRun: {
    tr: "Çalıştırma ve hata ayıklama", en: "Run and debug", de: "Ausführen und Debuggen", ru: "Запуск и отладка", ar: "التشغيل وتصحيح الأخطاء", es: "Ejecutar y depurar", fr: "Exécution et débogage", az: "İşə salma və sazlama",
  },
  shGroupHelp: {
    tr: "Yardım", en: "Help", de: "Hilfe", ru: "Справка", ar: "المساعدة", es: "Ayuda", fr: "Aide", az: "Kömək",
  },
  mnWiki: {
    tr: "Wiki (kullanım kılavuzu)", en: "Wiki (user guide)", de: "Wiki (Benutzerhandbuch)", ru: "Вики (руководство)", ar: "الويكي (دليل الاستخدام)", es: "Wiki (guía de uso)", fr: "Wiki (guide d'utilisation)", az: "Wiki (istifadə bələdçisi)",
  },
  mnFaq: {
    tr: "Sık sorulan sorular", en: "Frequently asked questions", de: "Häufige Fragen", ru: "Частые вопросы", ar: "الأسئلة الشائعة", es: "Preguntas frecuentes", fr: "Questions fréquentes", az: "Tez-tez verilən suallar",
  },
  shFixEsc: {
    tr: "Pencereyi, menüyü ya da paleti kapat", en: "Close the dialog, menu or palette", de: "Dialog, Menü oder Palette schließen", ru: "Закрыть окно, меню или палитру",
    ar: "إغلاق النافذة أو القائمة أو اللوحة", es: "Cerrar el cuadro, menú o paleta", fr: "Fermer la fenêtre, le menu ou la palette", az: "Pəncərəni, menyunu və ya paleti bağla",
  },

  // ---- Başlarken listesi
  gsTitle: {
    tr: "Başlarken", en: "Getting started", de: "Erste Schritte", ru: "Начало работы", ar: "البدء", es: "Primeros pasos", fr: "Premiers pas", az: "Başlayarkən",
  },
  gsProgress: {
    tr: "{n}/{m} adım tamam", en: "{n} of {m} steps done", de: "{n} von {m} Schritten erledigt", ru: "Выполнено шагов: {n} из {m}",
    ar: "اكتملت {n} من {m} خطوات", es: "{n} de {m} pasos completados", fr: "{n} étapes sur {m} terminées", az: "{n}/{m} addım tamamdır",
  },
  gsAllDone: {
    tr: "Hepsi tamam. İyi kodlamalar!", en: "All done. Happy coding!", de: "Alles erledigt. Viel Spaß beim Programmieren!", ru: "Всё готово. Приятной работы!",
    ar: "اكتمل كل شيء. برمجة ممتعة!", es: "Todo listo. ¡Feliz código!", fr: "Tout est fait. Bon code !", az: "Hamısı tamamdır. Uğurlu kodlamalar!",
  },
  gsFolder: {
    tr: "Bir klasör aç", en: "Open a folder", de: "Einen Ordner öffnen", ru: "Открой папку", ar: "افتح مجلدًا", es: "Abre una carpeta", fr: "Ouvre un dossier", az: "Bir qovluq aç",
  },
  gsNewFile: {
    tr: "Yeni bir dosya oluştur", en: "Create a new file", de: "Eine neue Datei anlegen", ru: "Создай новый файл", ar: "أنشئ ملفًا جديدًا", es: "Crea un archivo nuevo", fr: "Crée un nouveau fichier", az: "Yeni fayl yarat",
  },
  gsAi: {
    tr: "Yapay zekâ asistanını dene", en: "Try the AI assistant", de: "Den KI-Assistenten ausprobieren", ru: "Попробуй ИИ-ассистента", ar: "جرّب مساعد الذكاء الاصطناعي", es: "Prueba el asistente de IA", fr: "Essaie l'assistant IA", az: "Süni intellekt köməkçisini sına",
  },
  gsGit: {
    tr: "Git panelini keşfet", en: "Explore the Git panel", de: "Das Git-Panel entdecken", ru: "Загляни в панель Git", ar: "استكشف لوحة Git", es: "Explora el panel de Git", fr: "Découvre le panneau Git", az: "Git panelini kəşf et",
  },
  gsTerminal: {
    tr: "Terminali aç", en: "Open the terminal", de: "Das Terminal öffnen", ru: "Открой терминал", ar: "افتح الطرفية", es: "Abre la terminal", fr: "Ouvre le terminal", az: "Terminalı aç",
  },
  gsShortcuts: {
    tr: "Klavye kısayollarına göz at", en: "Browse the keyboard shortcuts", de: "Die Tastenkürzel ansehen", ru: "Просмотри горячие клавиши", ar: "تصفّح اختصارات لوحة المفاتيح", es: "Mira los atajos de teclado", fr: "Parcours les raccourcis clavier", az: "Klaviatura qısayollarına bax",
  },
  gsDone: {
    tr: "tamamlandı", en: "done", de: "erledigt", ru: "выполнено", ar: "مكتمل", es: "hecho", fr: "fait", az: "tamamlandı",
  },
  gsTodo: {
    tr: "yapılacak", en: "to do", de: "offen", ru: "не выполнено", ar: "قيد الإنجاز", es: "pendiente", fr: "à faire", az: "gözləyir",
  },
  gsToggle: {
    tr: "{step}: yapıldı olarak işaretle ya da işareti kaldır", en: "{step}: mark as done or undo", de: "{step}: als erledigt markieren oder zurücknehmen", ru: "{step}: отметить как выполненное или снять отметку",
    ar: "{step}: وضع علامة مكتمل أو إزالتها", es: "{step}: marcar como hecho o deshacer", fr: "{step} : marquer comme fait ou annuler", az: "{step}: tamamlandı kimi işarələ və ya geri al",
  },
  gsHide: {
    tr: "Rehberi gizle", en: "Hide guide", de: "Anleitung ausblenden", ru: "Скрыть подсказки", ar: "إخفاء الدليل", es: "Ocultar guía", fr: "Masquer le guide", az: "Bələdçini gizlət",
  },
  gsShow: {
    tr: "Başlarken rehberini göster", en: "Show the getting started guide", de: "Die Einstiegshilfe anzeigen", ru: "Показать руководство для начала", ar: "إظهار دليل البدء", es: "Mostrar la guía de primeros pasos", fr: "Afficher le guide de démarrage", az: "Başlayarkən bələdçisini göstər",
  },
  gsNote: {
    tr: "İlerleme yalnız bu cihazda tutulur.", en: "Progress is stored only on this device.", de: "Der Fortschritt wird nur auf diesem Gerät gespeichert.", ru: "Прогресс хранится только на этом устройстве.",
    ar: "يُحفظ التقدّم على هذا الجهاز فقط.", es: "El progreso se guarda solo en este dispositivo.", fr: "La progression reste uniquement sur cet appareil.", az: "İrəliləyiş yalnız bu cihazda saxlanılır.",
  },

  // ---- Ekran okuyucu duyuruları
  anTab: {
    tr: "Etkin sekme: {name}", en: "Active tab: {name}", de: "Aktiver Tab: {name}", ru: "Активная вкладка: {name}", ar: "العلامة النشطة: {name}", es: "Pestaña activa: {name}", fr: "Onglet actif : {name}", az: "Aktiv tab: {name}",
  },
  anSaved: {
    tr: "Kaydedildi: {name}", en: "Saved: {name}", de: "Gespeichert: {name}", ru: "Сохранено: {name}", ar: "تم الحفظ: {name}", es: "Guardado: {name}", fr: "Enregistré : {name}", az: "Yadda saxlanıldı: {name}",
  },
  anNoTab: {
    tr: "Açık sekme kalmadı", en: "No open tabs", de: "Keine offenen Tabs", ru: "Открытых вкладок нет", ar: "لا توجد علامات مفتوحة", es: "No quedan pestañas abiertas", fr: "Aucun onglet ouvert", az: "Açıq tab qalmadı",
  },
  anTestStart: {
    tr: "Testler başladı: {name}", en: "Tests started: {name}", de: "Tests gestartet: {name}", ru: "Тесты запущены: {name}", ar: "بدأت الاختبارات: {name}", es: "Pruebas iniciadas: {name}", fr: "Tests lancés : {name}", az: "Testlər başladı: {name}",
  },
  anTestPass: {
    tr: "Testler geçti: {n} test", en: "Tests passed: {n} tests", de: "Tests bestanden: {n} Tests", ru: "Тесты пройдены: {n}", ar: "نجحت الاختبارات: {n} اختبار", es: "Pruebas superadas: {n}", fr: "Tests réussis : {n}", az: "Testlər keçdi: {n} test",
  },
  anTestPassNoCount: {
    tr: "Testler geçti.", en: "Tests passed.", de: "Tests bestanden.", ru: "Тесты пройдены.", ar: "نجحت الاختبارات.", es: "Pruebas superadas.", fr: "Tests réussis.", az: "Testlər keçdi.",
  },
  anTestFail: {
    tr: "Testler başarısız: {f} / {n} test kırıldı", en: "Tests failed: {f} of {n} failed", de: "Tests fehlgeschlagen: {f} von {n}", ru: "Тесты не пройдены: {f} из {n}", ar: "فشلت الاختبارات: {f} من {n}", es: "Pruebas fallidas: {f} de {n}", fr: "Tests en échec : {f} sur {n}", az: "Testlər uğursuz: {f} / {n}",
  },
  anTestCrashed: {
    tr: "Test çalıştırıcı hatayla bitti (kod {c}).", en: "The test runner exited with an error (code {c}).", de: "Der Testlauf endete mit einem Fehler (Code {c}).", ru: "Запуск тестов завершился ошибкой (код {c}).", ar: "انتهى مشغّل الاختبارات بخطأ (الرمز {c}).", es: "El ejecutor de pruebas terminó con un error (código {c}).", fr: "L’exécuteur de tests s’est terminé avec une erreur (code {c}).", az: "Test icraçısı xəta ilə bitdi (kod {c}).",
  },
  anTestCancelled: {
    tr: "Test çalıştırma durduruldu.", en: "Test run stopped.", de: "Testlauf gestoppt.", ru: "Запуск тестов остановлен.", ar: "تم إيقاف تشغيل الاختبارات.", es: "Ejecución de pruebas detenida.", fr: "Exécution des tests arrêtée.", az: "Test icrası dayandırıldı.",
  },
  lyGroup: {
    tr: "Düzen", en: "Layout", de: "Layout", ru: "Раскладка", ar: "التخطيط", es: "Diseño", fr: "Disposition", az: "Yerləşim",
  },
  lyFocus: {
    tr: "Odak", en: "Focus", de: "Fokus", ru: "Фокус", ar: "تركيز", es: "Enfoque", fr: "Concentration", az: "Fokus",
  },
  lyReview: {
    tr: "İnceleme", en: "Review", de: "Review", ru: "Ревью", ar: "مراجعة", es: "Revisión", fr: "Revue", az: "Yoxlama",
  },
  lyDebug: {
    tr: "Hata ayıklama", en: "Debugging", de: "Debugging", ru: "Отладка", ar: "تصحيح الأخطاء", es: "Depuración", fr: "Débogage", az: "Debaq",
  },
  lySave: {
    tr: "Mevcut düzeni kaydet", en: "Save current layout", de: "Aktuelles Layout speichern", ru: "Сохранить текущую раскладку", ar: "حفظ التخطيط الحالي", es: "Guardar diseño actual", fr: "Enregistrer la disposition actuelle", az: "Cari yerləşimi saxla",
  },
  lyDelete: {
    tr: "'{name}' düzenini sil", en: "Delete layout '{name}'", de: "Layout '{name}' löschen", ru: "Удалить раскладку «{name}»", ar: "حذف التخطيط '{name}'", es: "Eliminar diseño '{name}'", fr: "Supprimer la disposition '{name}'", az: "'{name}' yerləşimini sil",
  },
  lyApplied: {
    tr: "Düzen uygulandı: {name}", en: "Layout applied: {name}", de: "Layout angewendet: {name}", ru: "Раскладка применена: {name}", ar: "تم تطبيق التخطيط: {name}", es: "Diseño aplicado: {name}", fr: "Disposition appliquée : {name}", az: "Yerləşim tətbiq olundu: {name}",
  },
  lySaved: {
    tr: "Düzen kaydedildi: {name}", en: "Layout saved: {name}", de: "Layout gespeichert: {name}", ru: "Раскладка сохранена: {name}", ar: "تم حفظ التخطيط: {name}", es: "Diseño guardado: {name}", fr: "Disposition enregistrée : {name}", az: "Yerləşim saxlanıldı: {name}",
  },
  lyDeleted: {
    tr: "Düzen silindi: {name}", en: "Layout deleted: {name}", de: "Layout gelöscht: {name}", ru: "Раскладка удалена: {name}", ar: "تم حذف التخطيط: {name}", es: "Diseño eliminado: {name}", fr: "Disposition supprimée : {name}", az: "Yerləşim silindi: {name}",
  },
  lyFull: {
    tr: "En çok 20 düzen kaydedilebilir; önce birini sil.", en: "You can save up to 20 layouts; delete one first.", de: "Es können höchstens 20 Layouts gespeichert werden; lösche zuerst eines.", ru: "Можно сохранить до 20 раскладок; сначала удалите одну.", ar: "يمكن حفظ 20 تخطيطًا كحد أقصى؛ احذف واحدًا أولًا.", es: "Se pueden guardar hasta 20 diseños; elimina uno primero.", fr: "Vous pouvez enregistrer jusqu’à 20 dispositions ; supprimez-en une d’abord.", az: "Ən çox 20 yerləşim saxlamaq olar; əvvəl birini sil.",
  },
  envToggle: {
    tr: ".env gizli değerlerini göster/gizle", en: "Show/hide .env secret values", de: ".env-Geheimwerte ein-/ausblenden", ru: "Показать/скрыть значения .env", ar: "إظهار/إخفاء قيم .env السرية", es: "Mostrar/ocultar valores secretos de .env", fr: "Afficher/masquer les valeurs secrètes .env", az: ".env gizli dəyərlərini göstər/gizlə",
  },
  envShown: {
    tr: ".env değerleri görünür (bu oturumda).", en: ".env values are visible (this session).", de: ".env-Werte sind sichtbar (diese Sitzung).", ru: "Значения .env видны (в этой сессии).", ar: "قيم .env ظاهرة (في هذه الجلسة).", es: "Los valores de .env están visibles (esta sesión).", fr: "Les valeurs .env sont visibles (cette session).", az: ".env dəyərləri görünür (bu sessiyada).",
  },
  envHidden: {
    tr: ".env değerleri maskelendi.", en: ".env values are masked.", de: ".env-Werte sind maskiert.", ru: "Значения .env скрыты.", ar: "تم إخفاء قيم .env.", es: "Los valores de .env están ocultos.", fr: "Les valeurs .env sont masquées.", az: ".env dəyərləri gizlədildi.",
  },
} satisfies Record<string, Dict>;

export type HelpTextKey = keyof typeof HELP_TEXT;

registerTexts(HELP_TEXT);
