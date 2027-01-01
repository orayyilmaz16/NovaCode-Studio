// uiTextTheme.ts devamı: aynı sözlük, dosya boyutu bütçesi için ayrıldı (8 dil). uiTextTheme.ts içe aktarır; ayrı yükleme gerekmez.
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const THEME_MORE_TEXT = {
  scToggleSidebar: {
    tr: "Kenar çubuğunu aç/kapat", en: "Toggle sidebar", de: "Seitenleiste ein-/ausblenden", ru: "Показать/скрыть боковую панель", ar: "إظهار/إخفاء الشريط الجانبي", es: "Mostrar/ocultar barra lateral", fr: "Afficher/masquer la barre latérale", az: "Yan paneli göstər/gizlət",
  },
  scToggleTerminal: {
    tr: "Terminali aç/kapat", en: "Toggle terminal", de: "Terminal ein-/ausblenden", ru: "Показать/скрыть терминал", ar: "إظهار/إخفاء الطرفية", es: "Mostrar/ocultar terminal", fr: "Afficher/masquer le terminal", az: "Terminalı göstər/gizlət",
  },
  scClearTerminal: {
    tr: "Terminali temizle", en: "Clear terminal", de: "Terminal leeren", ru: "Очистить терминал", ar: "مسح الطرفية", es: "Limpiar terminal", fr: "Effacer le terminal", az: "Terminalı təmizlə",
  },
  aboutVersion: {
    tr: "Sürüm", en: "Version", de: "Version", ru: "Версия", ar: "الإصدار", es: "Versión", fr: "Version", az: "Versiya",
  },
  aboutRuntime: {
    tr: "Çalışma ortamı", en: "Runtime", de: "Laufzeit", ru: "Среда выполнения", ar: "بيئة التشغيل", es: "Entorno de ejecución", fr: "Environnement d’exécution", az: "İcra mühiti",
  },
  aboutStorage: {
    tr: "Ayarlar yalnız bu cihazda saklanır ve hiçbir yere gönderilmez. Ortak düzenleme token'ı şifreli tutulur; dışa aktarılan dosyaya girmez.", en: "Settings stay on this device and are never sent anywhere. The collaboration token is stored encrypted and is not included in exports.", de: "Einstellungen bleiben auf diesem Gerät und werden nirgends hingesendet. Das Kollaborations-Token ist verschlüsselt und nicht im Export enthalten.", ru: "Настройки хранятся только на этом устройстве и никуда не отправляются. Токен совместной работы зашифрован и не попадает в экспорт.", ar: "تبقى الإعدادات على هذا الجهاز ولا تُرسل إلى أي مكان. رمز التحرير المشترك مشفّر ولا يدخل في التصدير.", es: "Los ajustes permanecen en este dispositivo y no se envían a ningún sitio. El token de colaboración se guarda cifrado y no se incluye en la exportación.", fr: "Les paramètres restent sur cet appareil et ne sont envoyés nulle part. Le jeton de collaboration est chiffré et exclu de l’export.", az: "Parametrlər yalnız bu cihazda qalır və heç yerə göndərilmir. Birgə redaktə tokeni şifrələnir və ixraca daxil edilmir.",
  },
  aboutCrashTitle: {
    tr: "Çökme günlüğü", en: "Crash log", de: "Absturzprotokoll", ru: "Журнал сбоев", ar: "سجل الأعطال", es: "Registro de fallos", fr: "Journal des plantages", az: "Çökmə jurnalı",
  },
  aboutCrashDesc: {
    tr: "Uygulama çökerse veya beklenmedik hata verirse kısa bir kayıt bu cihazda tutulur. Hiçbir yere gönderilmez; yollar dosya adına indirilir, kişisel veri yazılmaz. En çok 30 kayıt, 30 gün saklanır. Hata bildirirken istersen kopyalayıp paylaşabilirsin.", en: "If the app crashes or hits an unexpected error, a short record is kept on this device. It is never sent anywhere; paths are reduced to file names and no personal data is written. At most 30 entries are kept for 30 days. You can optionally copy and share it when reporting a bug.", de: "Wenn die App abstürzt oder einen unerwarteten Fehler meldet, wird auf diesem Gerät ein kurzer Eintrag gespeichert. Er wird nirgendwohin gesendet; Pfade werden auf Dateinamen gekürzt und es werden keine personenbezogenen Daten geschrieben. Höchstens 30 Einträge, 30 Tage lang. Beim Melden eines Fehlers kannst du ihn optional kopieren und teilen.", ru: "Если приложение вылетит или выдаст непредвиденную ошибку, на этом устройстве сохраняется короткая запись. Она никуда не отправляется: пути сокращаются до имён файлов, личные данные не записываются. Хранится не более 30 записей в течение 30 дней. При сообщении об ошибке её можно при желании скопировать и передать.", ar: "إذا تعطّل التطبيق أو واجه خطأً غير متوقع، يُحفظ سجل قصير على هذا الجهاز. لا يُرسل إلى أي مكان؛ تُختصر المسارات إلى أسماء الملفات ولا تُكتب بيانات شخصية. يُحتفظ بحد أقصى 30 سجلاً لمدة 30 يوماً. يمكنك اختيارياً نسخه ومشاركته عند الإبلاغ عن خطأ.", es: "Si la aplicación se cierra o da un error inesperado, se guarda un breve registro en este dispositivo. No se envía a ningún sitio; las rutas se reducen al nombre del archivo y no se escriben datos personales. Se conservan como máximo 30 entradas durante 30 días. Al informar de un error puedes copiarlo y compartirlo si quieres.", fr: "Si l’application plante ou rencontre une erreur inattendue, un court enregistrement est conservé sur cet appareil. Il n’est envoyé nulle part ; les chemins sont réduits au nom du fichier et aucune donnée personnelle n’est écrite. 30 entrées au maximum, pendant 30 jours. Lors d’un signalement de bug, tu peux le copier et le partager si tu le souhaites.", az: "Tətbiq çökərsə və ya gözlənilməz xəta verərsə, bu cihazda qısa qeyd saxlanılır. Heç yerə göndərilmir; yollar fayl adına endirilir, şəxsi məlumat yazılmır. Ən çox 30 qeyd, 30 gün saxlanılır. Xəta bildirərkən istəsən kopyalayıb paylaşa bilərsən.",
  },
  aboutCrashCount: {
    tr: "{n} kayıt", en: "{n} entries", de: "{n} Einträge", ru: "Записей: {n}", ar: "{n} سجلات", es: "{n} entradas", fr: "{n} entrées", az: "{n} qeyd",
  },
  aboutCrashEmpty: {
    tr: "Kayıt yok", en: "No entries", de: "Keine Einträge", ru: "Записей нет", ar: "لا توجد سجلات", es: "Sin entradas", fr: "Aucune entrée", az: "Qeyd yoxdur",
  },
  aboutCrashCopy: {
    tr: "Günlüğü kopyala", en: "Copy log", de: "Protokoll kopieren", ru: "Скопировать журнал", ar: "نسخ السجل", es: "Copiar registro", fr: "Copier le journal", az: "Jurnalı kopyala",
  },
  aboutCrashCopied: {
    tr: "Panoya kopyalandı", en: "Copied to clipboard", de: "In die Zwischenablage kopiert", ru: "Скопировано в буфер обмена", ar: "تم النسخ إلى الحافظة", es: "Copiado al portapapeles", fr: "Copié dans le presse-papiers", az: "Mübadilə buferinə kopyalandı",
  },
  aboutCrashClear: {
    tr: "Günlüğü sil", en: "Delete log", de: "Protokoll löschen", ru: "Удалить журнал", ar: "حذف السجل", es: "Eliminar registro", fr: "Supprimer le journal", az: "Jurnalı sil",
  },
  aboutCrashClearConfirm: {
    tr: "Çökme günlüğü silinsin mi?", en: "Delete the crash log?", de: "Absturzprotokoll löschen?", ru: "Удалить журнал сбоев?", ar: "هل تريد حذف سجل الأعطال؟", es: "¿Eliminar el registro de fallos?", fr: "Supprimer le journal des plantages ?", az: "Çökmə jurnalı silinsin?",
  },
  aboutDocs: {
    tr: "Dökümantasyon", en: "Documentation", de: "Dokumentation", ru: "Документация", ar: "التوثيق", es: "Documentación", fr: "Documentation", az: "Sənədləşdirmə",
  },
  setTokenSaved: {
    tr: "Token şifreli kaydedildi.", en: "Token saved (encrypted).", de: "Token verschlüsselt gespeichert.", ru: "Токен сохранён (зашифрован).", ar: "تم حفظ الرمز (مشفّر).", es: "Token guardado (cifrado).", fr: "Jeton enregistré (chiffré).", az: "Token şifrələnmiş saxlanıldı.",
  },
  setTokenNoEnc: {
    tr: "Bu cihazda şifreli depolama yok; token saklanamadı (yalnız bu oturumda geçerli).", en: "Encrypted storage is unavailable; the token could not be saved (valid for this session only).", de: "Verschlüsselter Speicher nicht verfügbar; Token nicht gespeichert (nur für diese Sitzung gültig).", ru: "Зашифрованное хранилище недоступно; токен не сохранён (действует только в этом сеансе).", ar: "التخزين المشفّر غير متاح؛ لم يُحفظ الرمز (صالح لهذه الجلسة فقط).", es: "El almacenamiento cifrado no está disponible; el token no se guardó (válido solo en esta sesión).", fr: "Le stockage chiffré est indisponible ; jeton non enregistré (valable pour cette session seulement).", az: "Şifrəli saxlama yoxdur; token saxlanılmadı (yalnız bu sessiya üçün).",
  },
  layoutAiPanel: {
    tr: "Yapay zekâ paneli", en: "AI panel", de: "KI-Panel", ru: "Панель ИИ", ar: "لوحة الذكاء الاصطناعي", es: "Panel de IA", fr: "Panneau IA", az: "Süni intellekt paneli",
  },
  optLeft: {
    tr: "Sol", en: "Left", de: "Links", ru: "Слева", ar: "يسار", es: "Izquierda", fr: "Gauche", az: "Sol",
  },
  optRight: {
    tr: "Sağ", en: "Right", de: "Rechts", ru: "Справа", ar: "يمين", es: "Derecha", fr: "Droite", az: "Sağ",
  },
  termTab: {
    tr: "Terminal", en: "Terminal", de: "Terminal", ru: "Терминал", ar: "الطرفية", es: "Terminal", fr: "Terminal", az: "Terminal",
  },
  termNew: {
    tr: "Yeni terminal", en: "New terminal", de: "Neues Terminal", ru: "Новый терминал", ar: "طرفية جديدة", es: "Nuevo terminal", fr: "Nouveau terminal", az: "Yeni terminal",
  },
  termKill: {
    tr: "Terminali sonlandır", en: "Kill terminal", de: "Terminal beenden", ru: "Завершить терминал", ar: "إنهاء الطرفية", es: "Terminar terminal", fr: "Arrêter le terminal", az: "Terminalı sonlandır",
  },
  termMaximize: {
    tr: "Paneli büyüt", en: "Maximize panel", de: "Panel maximieren", ru: "Развернуть панель", ar: "تكبير اللوحة", es: "Maximizar panel", fr: "Agrandir le panneau", az: "Paneli böyüt",
  },
  termRestore: {
    tr: "Paneli küçült", en: "Restore panel size", de: "Panelgröße wiederherstellen", ru: "Восстановить размер панели", ar: "استعادة حجم اللوحة", es: "Restaurar tamaño del panel", fr: "Restaurer la taille du panneau", az: "Panelin ölçüsünü bərpa et",
  },
  termClosePanel: {
    tr: "Paneli kapat", en: "Close panel", de: "Panel schließen", ru: "Закрыть панель", ar: "إغلاق اللوحة", es: "Cerrar panel", fr: "Fermer le panneau", az: "Paneli bağla",
  },
  termPickShell: {
    tr: "Kabuk seç", en: "Select shell", de: "Shell auswählen", ru: "Выбрать оболочку", ar: "اختيار الـ shell", es: "Seleccionar shell", fr: "Choisir le shell", az: "Shell seç",
  },
  termEnded: {
    tr: "Süreç sonlandı (kod {code}). Yeni bir terminal açabilirsin.", en: "Process ended (code {code}). You can open a new terminal.", de: "Prozess beendet (Code {code}). Sie können ein neues Terminal öffnen.", ru: "Процесс завершён (код {code}). Можно открыть новый терминал.", ar: "انتهت العملية (الرمز {code}). يمكنك فتح طرفية جديدة.", es: "Proceso finalizado (código {code}). Puedes abrir un terminal nuevo.", fr: "Processus terminé (code {code}). Vous pouvez ouvrir un nouveau terminal.", az: "Proses bitdi (kod {code}). Yeni terminal aça bilərsiniz.",
  },
  termTooMany: {
    tr: "En fazla 12 terminal açılabilir.", en: "You can open up to 12 terminals.", de: "Es können bis zu 12 Terminals geöffnet werden.", ru: "Можно открыть не более 12 терминалов.", ar: "يمكن فتح 12 طرفية كحد أقصى.", es: "Se pueden abrir hasta 12 terminales.", fr: "Vous pouvez ouvrir jusqu’à 12 terminaux.", az: "Ən çoxu 12 terminal açıla bilər.",
  },
  setCatAI: {
    tr: "Yapay Zekâ", en: "AI Assistant", de: "KI-Assistent", ru: "ИИ-ассистент", ar: "المساعد الذكي", es: "Asistente IA", fr: "Assistant IA", az: "Süni intellekt",
  },
  cpNoResults: {
    tr: "Sonuç yok", en: "No results", de: "Keine Ergebnisse", ru: "Нет результатов", ar: "لا توجد نتائج", es: "Sin resultados", fr: "Aucun résultat", az: "Nəticə yoxdur",
  },
  cpGoLineN: {
    tr: "{n}. satıra git", en: "Go to line {n}", de: "Gehe zu Zeile {n}", ru: "Перейти к строке {n}", ar: "الانتقال إلى السطر {n}", es: "Ir a la línea {n}", fr: "Aller à la ligne {n}", az: "{n}-ci sətrə keç",
  },
  cpGoLineHint: {
    tr: "Bir satır numarası yaz", en: "Type a line number", de: "Zeilennummer eingeben", ru: "Введи номер строки", ar: "اكتب رقم السطر", es: "Escribe un número de línea", fr: "Tape un numéro de ligne", az: "Sətir nömrəsi yaz",
  },
  cpHintFiles: {
    tr: "Dosya", en: "Files", de: "Dateien", ru: "Файлы", ar: "ملفات", es: "Archivos", fr: "Fichiers", az: "Fayllar",
  },
  cpHintCommands: {
    tr: "komutlar", en: "commands", de: "Befehle", ru: "команды", ar: "أوامر", es: "comandos", fr: "commandes", az: "komandalar",
  },
  cpHintLine: {
    tr: "satıra git", en: "go to line", de: "Zeile", ru: "строка", ar: "سطر", es: "línea", fr: "ligne", az: "sətir",
  },
  searchPlaceholder: {
    tr: "Projede ara (en az 2 harf)", en: "Search project (min. 2 chars)", de: "Im Projekt suchen (min. 2 Zeichen)", ru: "Поиск по проекту (мин. 2 символа)", ar: "بحث في المشروع (حرفان على الأقل)", es: "Buscar en el proyecto (mín. 2 caracteres)", fr: "Rechercher (min. 2 caractères)", az: "Layihədə axtar (min. 2 simvol)",
  },
  searchCase: {
    tr: "Büyük/küçük harf duyarlı", en: "Match case", de: "Groß-/Kleinschreibung", ru: "Учитывать регистр", ar: "مطابقة حالة الأحرف", es: "Coincidir mayúsculas", fr: "Respecter la casse", az: "Böyük/kiçik hərf həssas",
  },
  searchRegex: {
    tr: "Düzenli ifade", en: "Regular expression", de: "Regulärer Ausdruck", ru: "Регулярное выражение", ar: "تعبير نمطي", es: "Expresión regular", fr: "Expression régulière", az: "Requlyar ifadə",
  },
  searchBadRegex: {
    tr: "Geçersiz düzenli ifade", en: "Invalid regular expression", de: "Ungültiger regulärer Ausdruck", ru: "Неверное регулярное выражение", ar: "تعبير نمطي غير صالح", es: "Expresión regular no válida", fr: "Expression régulière invalide", az: "Yanlış requlyar ifadə",
  },
  searchNoFolder: {
    tr: "Aramak için önce bir klasör aç.", en: "Open a folder to search.", de: "Öffne zum Suchen einen Ordner.", ru: "Чтобы искать, открой папку.", ar: "افتح مجلداً للبحث.", es: "Abre una carpeta para buscar.", fr: "Ouvre un dossier pour rechercher.", az: "Axtarmaq üçün qovluq aç.",
  },
  searchCount: {
    tr: "{f} dosyada {n} sonuç", en: "{n} results in {f} files", de: "{n} Treffer in {f} Dateien", ru: "{n} результатов в {f} файлах", ar: "{n} نتيجة في {f} ملفات", es: "{n} resultados en {f} archivos", fr: "{n} résultats dans {f} fichiers", az: "{f} faylda {n} nəticə",
  },
  searchTruncated: {
    tr: "liste kısaltıldı", en: "list truncated", de: "Liste gekürzt", ru: "список сокращён", ar: "تم اختصار القائمة", es: "lista recortada", fr: "liste tronquée", az: "siyahı qısaldıldı",
  },
  extInstalled: {
    tr: "Yüklü", en: "Installed", de: "Installiert", ru: "Установлено", ar: "مثبّتة", es: "Instaladas", fr: "Installées", az: "Quraşdırılıb",
  },
  extStore: {
    tr: "Mağaza", en: "Store", de: "Store", ru: "Магазин", ar: "المتجر", es: "Tienda", fr: "Boutique", az: "Mağaza",
  },
  extSearchPlaceholder: {
    tr: "Eklenti ara (Open VSX)", en: "Search extensions (Open VSX)", de: "Erweiterungen suchen (Open VSX)", ru: "Поиск расширений (Open VSX)", ar: "ابحث عن إضافات (Open VSX)", es: "Buscar extensiones (Open VSX)", fr: "Rechercher des extensions (Open VSX)", az: "Əlavə axtar (Open VSX)",
  },
  extInstall: {
    tr: "Yükle", en: "Install", de: "Installieren", ru: "Установить", ar: "تثبيت", es: "Instalar", fr: "Installer", az: "Quraşdır",
  },
  extUninstall: {
    tr: "Kaldır", en: "Uninstall", de: "Deinstallieren", ru: "Удалить", ar: "إزالة", es: "Desinstalar", fr: "Désinstaller", az: "Sil",
  },
  extUpdateTo: {
    tr: "Güncelle ({v})", en: "Update ({v})", de: "Aktualisieren ({v})", ru: "Обновить ({v})", ar: "تحديث ({v})", es: "Actualizar ({v})", fr: "Mettre à jour ({v})", az: "Yenilə ({v})",
  },
  extUpdateAll: {
    tr: "Tümünü güncelle", en: "Update all", de: "Alle aktualisieren", ru: "Обновить все", ar: "تحديث الكل", es: "Actualizar todo", fr: "Tout mettre à jour", az: "Hamısını yenilə",
  },
  extCheckUpdates: {
    tr: "Güncellemeleri denetle", en: "Check for updates", de: "Nach Updates suchen", ru: "Проверить обновления", ar: "التحقق من التحديثات", es: "Buscar actualizaciones", fr: "Rechercher des mises à jour", az: "Yenilikləri yoxla",
  },
  extApplyTheme: {
    tr: "Bu temayı uygula", en: "Apply this theme", de: "Dieses Theme anwenden", ru: "Применить тему", ar: "تطبيق هذه السمة", es: "Aplicar este tema", fr: "Appliquer ce thème", az: "Bu temanı tətbiq et",
  },
  extResetTheme: {
    tr: "Varsayılan temaya dön", en: "Back to default theme", de: "Zurück zum Standard-Theme", ru: "Вернуть тему по умолчанию", ar: "العودة إلى السمة الافتراضية", es: "Volver al tema predeterminado", fr: "Revenir au thème par défaut", az: "Standart temaya qayıt",
  },
  extErrTooBig: {
    tr: "Eklenti çok büyük (30 MB sınırı).", en: "The extension is too large (30 MB limit).", de: "Die Erweiterung ist zu groß (Limit 30 MB).", ru: "Расширение слишком большое (лимит 30 МБ).", ar: "الإضافة كبيرة جداً (الحد 30 ميغابايت).", es: "La extensión es demasiado grande (límite de 30 MB).", fr: "L’extension est trop volumineuse (limite de 30 Mo).", az: "Əlavə çox böyükdür (30 MB limiti).",
  },
  extErrFailed: {
    tr: "Eklenti yüklenemedi. Tekrar dene.", en: "The extension could not be installed. Try again.", de: "Die Erweiterung konnte nicht installiert werden. Versuche es erneut.", ru: "Не удалось установить расширение. Повтори попытку.", ar: "تعذّر تثبيت الإضافة. حاول مجدداً.", es: "No se pudo instalar la extensión. Inténtalo de nuevo.", fr: "L’extension n’a pas pu être installée. Réessaie.", az: "Əlavə quraşdırıla bilmədi. Yenidən cəhd et.",
  },
  extInstalledOk: {
    tr: "Eklenti yüklendi.", en: "Extension installed.", de: "Erweiterung installiert.", ru: "Расширение установлено.", ar: "تم تثبيت الإضافة.", es: "Extensión instalada.", fr: "Extension installée.", az: "Əlavə quraşdırıldı.",
  },
  extDownloads: {
    tr: "{n} indirme", en: "{n} downloads", de: "{n} Downloads", ru: "{n} загрузок", ar: "{n} تنزيل", es: "{n} descargas", fr: "{n} téléchargements", az: "{n} yükləmə",
  },
  extThemeCount: {
    tr: "{n} tema", en: "{n} themes", de: "{n} Themes", ru: "{n} тем", ar: "{n} سمات", es: "{n} temas", fr: "{n} thèmes", az: "{n} tema",
  },
  extLoadMore: {
    tr: "Daha fazla", en: "Load more", de: "Mehr laden", ru: "Показать ещё", ar: "عرض المزيد", es: "Cargar más", fr: "Charger plus", az: "Daha çox",
  },
  extDesktopOnly: {
    tr: "Eklenti mağazası yalnız masaüstü uygulamasında çalışır.", en: "The extension store works only in the desktop app.", de: "Der Erweiterungs-Store funktioniert nur in der Desktop-App.", ru: "Магазин расширений работает только в настольном приложении.", ar: "يعمل متجر الإضافات في تطبيق سطح المكتب فقط.", es: "La tienda de extensiones solo funciona en la app de escritorio.", fr: "La boutique d’extensions ne fonctionne que dans l’app de bureau.", az: "Əlavə mağazası yalnız masaüstü tətbiqdə işləyir.",
  },
  extDetails: {
    tr: "Eklenti ayrıntıları", en: "Extension details", de: "Erweiterungsdetails", ru: "Сведения о расширении", ar: "تفاصيل الإضافة", es: "Detalles de la extensión", fr: "Détails de l’extension", az: "Əlavə təfərrüatları",
  },
  extBack: {
    tr: "Geri", en: "Back", de: "Zurück", ru: "Назад", ar: "رجوع", es: "Atrás", fr: "Retour", az: "Geri",
  },
  extReadme: {
    tr: "Açıklama", en: "Details", de: "Beschreibung", ru: "Описание", ar: "الوصف", es: "Descripción", fr: "Description", az: "Təsvir",
  },
  extChangelog: {
    tr: "Değişiklikler", en: "Changelog", de: "Änderungen", ru: "Изменения", ar: "التغييرات", es: "Cambios", fr: "Changements", az: "Dəyişikliklər",
  },
  extPublisher: {
    tr: "Yayıncı", en: "Publisher", de: "Herausgeber", ru: "Издатель", ar: "الناشر", es: "Editor", fr: "Éditeur", az: "Naşir",
  },
  extLicense: {
    tr: "Lisans", en: "License", de: "Lizenz", ru: "Лицензия", ar: "الترخيص", es: "Licencia", fr: "Licence", az: "Lisenziya",
  },
  extRepository: {
    tr: "Depo", en: "Repository", de: "Repository", ru: "Репозиторий", ar: "المستودع", es: "Repositorio", fr: "Dépôt", az: "Depo",
  },
  extCategories: {
    tr: "Kategoriler", en: "Categories", de: "Kategorien", ru: "Категории", ar: "الفئات", es: "Categorías", fr: "Catégories", az: "Kateqoriyalar",
  },
  extVersion: {
    tr: "Sürüm", en: "Version", de: "Version", ru: "Версия", ar: "الإصدار", es: "Versión", fr: "Version", az: "Versiya",
  },
  extDownloadsLabel: {
    tr: "İndirme", en: "Downloads", de: "Downloads", ru: "Загрузки", ar: "التنزيلات", es: "Descargas", fr: "Téléchargements", az: "Yükləmə",
  },
  extRatingLabel: {
    tr: "Puan", en: "Rating", de: "Bewertung", ru: "Оценка", ar: "التقييم", es: "Valoración", fr: "Note", az: "Reytinq",
  },
  extUpdated: {
    tr: "Güncelleme", en: "Last updated", de: "Aktualisiert", ru: "Обновлено", ar: "آخر تحديث", es: "Actualizado", fr: "Mis à jour", az: "Yenilənib",
  },
  extNoReadme: {
    tr: "Bu eklenti için açıklama yok.", en: "This extension has no description.", de: "Für diese Erweiterung gibt es keine Beschreibung.", ru: "У этого расширения нет описания.", ar: "لا يوجد وصف لهذه الإضافة.", es: "Esta extensión no tiene descripción.", fr: "Cette extension n’a pas de description.", az: "Bu əlavə üçün təsvir yoxdur.",
  },
  extOffline: {
    tr: "Open VSX'e ulaşılamadı. İnternet bağlantını, proxy/VPN ayarlarını ve güvenlik duvarını kontrol et.", en: "Could not reach Open VSX. Check your internet connection, proxy/VPN settings and firewall.", de: "Open VSX nicht erreichbar. Prüfe Internetverbindung, Proxy/VPN und Firewall.", ru: "Не удалось подключиться к Open VSX. Проверь интернет, прокси/VPN и брандмауэр.", ar: "تعذّر الوصول إلى Open VSX. تحقق من الإنترنت وإعدادات الوكيل/VPN وجدار الحماية.", es: "No se pudo conectar con Open VSX. Revisa tu conexión, el proxy/VPN y el cortafuegos.", fr: "Open VSX est inaccessible. Vérifie ta connexion, le proxy/VPN et le pare-feu.", az: "Open VSX-ə çatmaq olmadı. İnternet, proxy/VPN və firewall-u yoxla.",
  },
  extTimeout: {
    tr: "Open VSX zamanında yanıt vermedi. Biraz sonra tekrar dene.", en: "Open VSX did not respond in time. Try again shortly.", de: "Open VSX hat nicht rechtzeitig geantwortet. Versuche es gleich erneut.", ru: "Open VSX не ответил вовремя. Повтори чуть позже.", ar: "لم يستجب Open VSX في الوقت المناسب. حاول بعد قليل.", es: "Open VSX no respondió a tiempo. Inténtalo en un momento.", fr: "Open VSX n’a pas répondu à temps. Réessaie dans un instant.", az: "Open VSX vaxtında cavab vermədi. Bir az sonra yenidən cəhd et.",
  },
  extHttp: {
    tr: "Open VSX hata döndürdü (kod {c}). Daha sonra tekrar dene.", en: "Open VSX returned an error (code {c}). Try again later.", de: "Open VSX meldete einen Fehler (Code {c}). Versuche es später erneut.", ru: "Open VSX вернул ошибку (код {c}). Повтори позже.", ar: "أعاد Open VSX خطأً (الرمز {c}). حاول لاحقاً.", es: "Open VSX devolvió un error (código {c}). Inténtalo más tarde.", fr: "Open VSX a renvoyé une erreur (code {c}). Réessaie plus tard.", az: "Open VSX xəta qaytardı (kod {c}). Sonra yenidən cəhd et.",
  },
  setResetAllConfirm: {
    tr: "Tüm ayarlar varsayılana dönecek. Devam edilsin mi?", en: "All settings will return to defaults. Continue?", de: "Alle Einstellungen werden auf Standard zurückgesetzt. Fortfahren?", ru: "Все настройки вернутся к значениям по умолчанию. Продолжить?", ar: "ستعود جميع الإعدادات إلى الافتراضي. هل تريد المتابعة؟", es: "Todos los ajustes volverán a los valores predeterminados. ¿Continuar?", fr: "Tous les paramètres reviendront aux valeurs par défaut. Continuer ?", az: "Bütün ayarlar standart qiymətlərə qayıdacaq. Davam edilsin?",
  },
  cpPlaceholder: {
    tr: "Dosya adı yaz… ( > komut, : satır )", en: "Type a file name… ( > commands, : line )", de: "Dateiname eingeben… ( > Befehle, : Zeile )", ru: "Введи имя файла… ( > команды, : строка )", ar: "اكتب اسم ملف… ( > أوامر، : سطر )", es: "Escribe un archivo… ( > comandos, : línea )", fr: "Tape un nom de fichier… ( > commandes, : ligne )", az: "Fayl adı yaz… ( > komanda, : sətir )",
  },
  extNoInstalled: {
    tr: "Henüz eklenti yok. Mağaza sekmesinden bir tema eklentisi yükleyebilirsin.", en: "No extensions yet. Install a theme extension from the Store tab.", de: "Noch keine Erweiterungen. Installiere im Store-Tab ein Theme.", ru: "Расширений пока нет. Установи тему во вкладке «Магазин».", ar: "لا توجد إضافات بعد. ثبّت سمة من تبويب المتجر.", es: "Aún no hay extensiones. Instala un tema desde la pestaña Tienda.", fr: "Aucune extension. Installe un thème depuis l’onglet Boutique.", az: "Hələ əlavə yoxdur. Mağaza vərəqindən tema əlavəsi quraşdır.",
  },
  extErrRunsCode: {
    tr: "Bu eklenti kod çalıştırıyor; NovaCode yalnız tema eklentilerini destekler.", en: "This extension runs code; NovaCode only supports theme extensions.", de: "Diese Erweiterung führt Code aus; NovaCode unterstützt nur Theme-Erweiterungen.", ru: "Это расширение выполняет код; NovaCode поддерживает только темы.", ar: "هذه الإضافة تشغّل شيفرة؛ يدعم NovaCode إضافات السمات فقط.", es: "Esta extensión ejecuta código; NovaCode solo admite extensiones de temas.", fr: "Cette extension exécute du code ; NovaCode ne gère que les thèmes.", az: "Bu əlavə kod işlədir; NovaCode yalnız tema əlavələrini dəstəkləyir.",
  },
  extErrNothing: {
    tr: "Bu eklentide desteklenen bir içerik (tema) yok.", en: "This extension has no supported content (theme).", de: "Diese Erweiterung enthält nichts Unterstütztes (Theme).", ru: "В этом расширении нет поддерживаемого содержимого (тема).", ar: "لا يحتوي هذا الامتداد على محتوى مدعوم (سمة).", es: "Esta extensión no tiene contenido compatible (tema).", fr: "Cette extension n’a aucun contenu pris en charge (thème).", az: "Bu əlavədə dəstəklənən məzmun (tema) yoxdur.",
  },
  extTrust: {
    tr: "Open VSX · yayıncı: {publisher} · yüklendi: {date}", en: "Open VSX · publisher: {publisher} · installed: {date}", de: "Open VSX · Herausgeber: {publisher} · installiert: {date}", ru: "Open VSX · издатель: {publisher} · установлено: {date}", ar: "Open VSX · الناشر: {publisher} · تم التثبيت: {date}", es: "Open VSX · editor: {publisher} · instalada: {date}", fr: "Open VSX · éditeur : {publisher} · installée : {date}", az: "Open VSX · naşir: {publisher} · quraşdırıldı: {date}",
  },
  extTrustTheme: {
    tr: "yalnız tema, kod çalıştırmaz", en: "themes only, runs no code", de: "nur Themes, führt keinen Code aus", ru: "только темы, код не выполняется", ar: "سمات فقط، لا تشغّل أي شيفرة", es: "solo temas, no ejecuta código", fr: "thèmes uniquement, n'exécute aucun code", az: "yalnız temalar, kod icra etmir",
  },
  extTrustPartial: {
    tr: "yalnız tema kısmı etkin; kod çalıştırılmaz", en: "only the theme part is active; no code runs", de: "nur der Theme-Teil ist aktiv; kein Code läuft", ru: "активна только часть с темами; код не выполняется", ar: "جزء السمات فقط مفعّل؛ لا تُشغَّل أي شيفرة", es: "solo la parte de temas está activa; no se ejecuta código", fr: "seule la partie thèmes est active ; aucun code n'est exécuté", az: "yalnız tema hissəsi aktivdir; kod icra olunmur",
  },
  extPartial: {
    tr: "Yüklendi: tema kısmı çalışır, eklentinin kod kısmı çalışmaz.", en: "Installed: the theme part works; the extension’s code part does not run.", de: "Installiert: Der Theme-Teil funktioniert, der Code-Teil läuft nicht.", ru: "Установлено: тема работает, кодовая часть расширения не запускается.", ar: "تم التثبيت: تعمل السمة ولا يعمل جزء الشيفرة.", es: "Instalada: el tema funciona; la parte de código no se ejecuta.", fr: "Installée : le thème fonctionne, la partie code ne s’exécute pas.", az: "Quraşdırıldı: tema işləyir, kod hissəsi işləmir.",
  },
  extNote: {
    tr: "Kaynak: Open VSX (açık kaynak). Yalnız tema eklentileri desteklenir; arama ve indirme sırasında open-vsx.org ile iletişim kurulur, kişisel veri gönderilmez.", en: "Source: Open VSX (open source). Only theme extensions are supported; searching and downloading contacts open-vsx.org, no personal data is sent.", de: "Quelle: Open VSX (Open Source). Nur Theme-Erweiterungen werden unterstützt; Suche und Download kontaktieren open-vsx.org, es werden keine persönlichen Daten gesendet.", ru: "Источник: Open VSX (открытый код). Поддерживаются только темы; поиск и загрузка обращаются к open-vsx.org, личные данные не передаются.", ar: "المصدر: Open VSX (مفتوح المصدر). تُدعم إضافات السمات فقط؛ يتصل البحث والتنزيل بـ open-vsx.org دون إرسال بيانات شخصية.", es: "Fuente: Open VSX (código abierto). Solo se admiten extensiones de temas; la búsqueda y descarga contactan con open-vsx.org sin enviar datos personales.", fr: "Source : Open VSX (open source). Seuls les thèmes sont pris en charge ; la recherche et le téléchargement contactent open-vsx.org sans données personnelles.", az: "Mənbə: Open VSX (açıq mənbə). Yalnız tema əlavələri dəstəklənir; axtarış və yükləmə open-vsx.org ilə əlaqə qurur, şəxsi məlumat göndərilmir.",
  },
  updChannelLabel: {
    tr: "Güncelleme kanalı", en: "Update channel", de: "Update-Kanal", ru: "Канал обновлений", ar: "قناة التحديث", es: "Canal de actualización", fr: "Canal de mise à jour", az: "Yeniləmə kanalı",
  },
  updChannelStable: {
    tr: "Kararlı (kurulu uygulama)", en: "Stable (installed app)", de: "Stabil (installierte App)", ru: "Стабильный (установленное приложение)", ar: "مستقر (تطبيق مثبّت)", es: "Estable (app instalada)", fr: "Stable (app installée)", az: "Sabit (quraşdırılmış tətbiq)",
  },
  updChannelDev: {
    tr: "Geliştirme (kaynak koddan)", en: "Development (from source)", de: "Entwicklung (aus dem Quellcode)", ru: "Разработка (из исходников)", ar: "تطوير (من الشيفرة المصدرية)", es: "Desarrollo (desde el código)", fr: "Développement (depuis le code source)", az: "Hazırlıq (mənbə koddan)",
  },
  cpThemePlaceholder: {
    tr: "Tema ara (ok tuşlarıyla gezin: canlı önizleme, Enter uygular, Esc geri alır)", en: "Search themes (arrow keys: live preview, Enter applies, Esc reverts)", de: "Themes suchen (Pfeiltasten: Live-Vorschau, Enter übernimmt, Esc macht rückgängig)", ru: "Поиск тем (стрелки: живой просмотр, Enter — применить, Esc — отмена)", ar: "ابحث عن سمة (الأسهم: معاينة مباشرة، Enter للتطبيق، Esc للتراجع)", es: "Buscar temas (flechas: vista previa en vivo, Enter aplica, Esc revierte)", fr: "Rechercher des thèmes (flèches : aperçu en direct, Entrée applique, Échap annule)", az: "Tema axtar (oxlar: canlı önizləmə, Enter tətbiq edir, Esc geri qaytarır)",
  },
  pvRefresh: {
    tr: "Yenile", en: "Refresh", de: "Aktualisieren", ru: "Обновить", ar: "تحديث", es: "Actualizar", fr: "Actualiser", az: "Yenilə",
  },
  pvConsole: {
    tr: "Konsol", en: "Console", de: "Konsole", ru: "Консоль", ar: "وحدة التحكم", es: "Consola", fr: "Console", az: "Konsol",
  },
  pvClear: {
    tr: "Temizle", en: "Clear", de: "Leeren", ru: "Очистить", ar: "مسح", es: "Borrar", fr: "Effacer", az: "Təmizlə",
  },
  pvNoPreview: {
    tr: "Bu dosya türü için önizleme yok. HTML, SVG ve Markdown dosyaları önizlenir.", en: "No preview for this file type. HTML, SVG and Markdown files can be previewed.", de: "Für diesen Dateityp gibt es keine Vorschau. HTML-, SVG- und Markdown-Dateien lassen sich anzeigen.", ru: "Для этого типа файла предпросмотра нет. Доступны HTML, SVG и Markdown.", ar: "لا توجد معاينة لهذا النوع من الملفات. تُعاين ملفات HTML وSVG وMarkdown.", es: "No hay vista previa para este tipo de archivo. Se pueden previsualizar HTML, SVG y Markdown.", fr: "Pas d’aperçu pour ce type de fichier. HTML, SVG et Markdown sont prévisualisables.", az: "Bu fayl növü üçün önizləmə yoxdur. HTML, SVG və Markdown fayllarına baxmaq olar.",
  },
  pvNoIndex: {
    tr: "Önizlemek için bu klasörde bir index.html gerekir. Bir HTML dosyası açıp önizle.", en: "Previewing needs an index.html in this folder. Open an HTML file and preview it.", de: "Für die Vorschau wird eine index.html in diesem Ordner benötigt. Öffne eine HTML-Datei.", ru: "Для предпросмотра нужен index.html в этой папке. Откройте HTML-файл.", ar: "تحتاج المعاينة إلى ملف index.html في هذا المجلد. افتح ملف HTML.", es: "La vista previa necesita un index.html en esta carpeta. Abre un archivo HTML.", fr: "L’aperçu nécessite un index.html dans ce dossier. Ouvre un fichier HTML.", az: "Önizləmə üçün bu qovluqda index.html lazımdır. HTML faylı aç.",
  },
  pvBuildFailed: {
    tr: "Önizleme hazırlanamadı. Dosyayı kaydedip yenilemeyi dene.", en: "The preview could not be built. Try saving the file and refreshing.", de: "Die Vorschau konnte nicht erstellt werden. Speichere die Datei und aktualisiere.", ru: "Не удалось подготовить предпросмотр. Сохраните файл и обновите.", ar: "تعذّر إعداد المعاينة. احفظ الملف وحدّث.", es: "No se pudo preparar la vista previa. Guarda el archivo y actualiza.", fr: "L’aperçu n’a pas pu être préparé. Enregistre le fichier et actualise.", az: "Önizləmə hazırlanmadı. Faylı saxla və yenilə.",
  },
  pvDiagramLoading: {
    tr: "Diyagram çiziliyor…", en: "Drawing diagram…", de: "Diagramm wird gezeichnet…", ru: "Рисуется диаграмма…", ar: "جارٍ رسم المخطط…", es: "Dibujando diagrama…", fr: "Dessin du diagramme…", az: "Diaqram çəkilir…",
  },
  pvDiagramFail: {
    tr: "Diyagram çizilemedi", en: "Could not draw the diagram", de: "Diagramm konnte nicht gezeichnet werden", ru: "Не удалось нарисовать диаграмму", ar: "تعذّر رسم المخطط", es: "No se pudo dibujar el diagrama", fr: "Le diagramme n’a pas pu être dessiné", az: "Diaqram çəkilmədi",
  },
  'httpSend': {
    tr: "İsteği gönder", en: "Send request", de: "Anfrage senden", ru: "Отправить запрос", ar: "إرسال الطلب", es: "Enviar solicitud", fr: "Envoyer la requête", az: "Sorğunu göndər",
  },
  'httpBinary': {
    tr: "Yanıt ikili veri; gösterilmiyor.", en: "The response is binary data and is not shown.", de: "Die Antwort enthält Binärdaten und wird nicht angezeigt.", ru: "Ответ содержит двоичные данные и не показывается.", ar: "الاستجابة بيانات ثنائية ولا تُعرض.", es: "La respuesta es binaria y no se muestra.", fr: "La réponse est binaire et n’est pas affichée.", az: "Cavab ikili verilənlərdir, göstərilmir.",
  },
  'httpTruncated': {
    tr: "Yanıt 2 MB'ta kesildi.", en: "The response was cut at 2 MB.", de: "Die Antwort wurde bei 2 MB abgeschnitten.", ru: "Ответ обрезан на 2 МБ.", ar: "تم اقتطاع الاستجابة عند 2 ميغابايت.", es: "La respuesta se cortó a 2 MB.", fr: "La réponse a été coupée à 2 Mo.", az: "Cavab 2 MB-da kəsildi.",
  },
  'httpErr_private': {
    tr: "Özel ağ adresi engellendi. Yerel adres için adresi doğrudan localhost ya da IP olarak yaz.", en: "Private network address blocked. For a local server, write the address as localhost or an IP.", de: "Adresse im privaten Netz blockiert. Für lokale Server schreibe localhost oder eine IP.", ru: "Адрес частной сети заблокирован. Для локального сервера укажите localhost или IP.", ar: "تم حظر عنوان الشبكة الخاصة. للخادم المحلي اكتب localhost أو عنوان IP.", es: "Dirección de red privada bloqueada. Para un servidor local escribe localhost o una IP.", fr: "Adresse de réseau privé bloquée. Pour un serveur local, écris localhost ou une IP.", az: "Özəl şəbəkə ünvanı bloklandı. Yerli server üçün localhost və ya IP yaz.",
  },
  'httpErr_dns': {
    tr: "Alan adı çözülemedi.", en: "The host name could not be resolved.", de: "Der Hostname konnte nicht aufgelöst werden.", ru: "Не удалось определить адрес хоста.", ar: "تعذّر حلّ اسم المضيف.", es: "No se pudo resolver el nombre del host.", fr: "Le nom d’hôte n’a pas pu être résolu.", az: "Host adı həll edilmədi.",
  },
  'httpErr_bad-url': {
    tr: "Adres geçersiz. Yalnız http ve https kullanılır.", en: "Invalid address. Only http and https are supported.", de: "Ungültige Adresse. Nur http und https werden unterstützt.", ru: "Неверный адрес. Поддерживаются только http и https.", ar: "عنوان غير صالح. يُدعم http وhttps فقط.", es: "Dirección no válida. Solo se admiten http y https.", fr: "Adresse invalide. Seuls http et https sont pris en charge.", az: "Ünvan yanlışdır. Yalnız http və https dəstəklənir.",
  },
  'httpErr_timeout': {
    tr: "İstek 30 saniyede yanıt almadı.", en: "The request got no response in 30 seconds.", de: "Die Anfrage blieb 30 Sekunden ohne Antwort.", ru: "Нет ответа на запрос за 30 секунд.", ar: "لم يصل رد على الطلب خلال 30 ثانية.", es: "La solicitud no obtuvo respuesta en 30 segundos.", fr: "La requête est restée sans réponse pendant 30 secondes.", az: "Sorğu 30 saniyədə cavab almadı.",
  },
  'httpErr_network': {
    tr: "Bağlantı kurulamadı.", en: "Could not connect.", de: "Verbindung fehlgeschlagen.", ru: "Не удалось подключиться.", ar: "تعذّر الاتصال.", es: "No se pudo conectar.", fr: "Connexion impossible.", az: "Bağlantı qurulmadı.",
  },
  'httpErr_bad-header': {
    tr: "Başlık geçersiz.", en: "A header is invalid.", de: "Ein Header ist ungültig.", ru: "Недопустимый заголовок.", ar: "ترويسة غير صالحة.", es: "Un encabezado no es válido.", fr: "Un en-tête est invalide.", az: "Başlıq yanlışdır.",
  },
  'httpErr_body-too-large': {
    tr: "Gövde 1 MB sınırını aşıyor.", en: "The body exceeds the 1 MB limit.", de: "Der Body überschreitet das 1-MB-Limit.", ru: "Тело запроса больше 1 МБ.", ar: "النص يتجاوز حد 1 ميغابايت.", es: "El cuerpo supera el límite de 1 MB.", fr: "Le corps dépasse la limite de 1 Mo.", az: "Gövdə 1 MB həddini aşır.",
  },
  'httpErr_bad-method': {
    tr: "Yöntem desteklenmiyor.", en: "The method is not supported.", de: "Die Methode wird nicht unterstützt.", ru: "Метод не поддерживается.", ar: "الطريقة غير مدعومة.", es: "El método no es compatible.", fr: "La méthode n’est pas prise en charge.", az: "Metod dəstəklənmir.",
  },
  pvLocalServer: {
    tr: "Çalışan sunucu", en: "Running server", de: "Laufender Server", ru: "Запущенный сервер", ar: "الخادم قيد التشغيل", es: "Servidor en ejecución", fr: "Serveur en cours", az: "İşləyən server",
  },
  pvOpenServer: {
    tr: "Önizle", en: "Preview", de: "Vorschau", ru: "Просмотр", ar: "معاينة", es: "Previsualizar", fr: "Prévisualiser", az: "Önizlə",
  },
  pvBackToFile: {
    tr: "Dosya önizlemesine dön", en: "Back to file preview", de: "Zurück zur Dateivorschau", ru: "Вернуться к просмотру файла", ar: "العودة إلى معاينة الملف", es: "Volver a la vista del archivo", fr: "Retour à l’aperçu du fichier", az: "Fayl önizləməsinə qayıt",
  },
  pvUrlPlaceholder: {
    tr: "Yerel sunucu adresi", en: "Local server address", de: "Adresse des lokalen Servers", ru: "Адрес локального сервера", ar: "عنوان الخادم المحلي", es: "Dirección del servidor local", fr: "Adresse du serveur local", az: "Yerli server ünvanı",
  },
  pvBadUrl: {
    tr: "Yalnız yerel adresler önizlenir (http://localhost:PORT veya 127.0.0.1).", en: "Only local addresses can be previewed (http://localhost:PORT or 127.0.0.1).", de: "Nur lokale Adressen sind erlaubt (http://localhost:PORT oder 127.0.0.1).", ru: "Допускаются только локальные адреса (http://localhost:PORT или 127.0.0.1).", ar: "تُعاين العناوين المحلية فقط (http://localhost:PORT أو 127.0.0.1).", es: "Solo se pueden previsualizar direcciones locales (http://localhost:PORT o 127.0.0.1).", fr: "Seules les adresses locales sont prévisualisables (http://localhost:PORT ou 127.0.0.1).", az: "Yalnız yerli ünvanlar önizlənir (http://localhost:PORT və ya 127.0.0.1).",
  },
  setCatRun: {
    tr: "Çalıştır ve önizleme", en: "Run & preview", de: "Ausführen & Vorschau", ru: "Запуск и предпросмотр", ar: "التشغيل والمعاينة", es: "Ejecutar y vista previa", fr: "Exécuter et aperçu", az: "İşlət və önizlə",
  },
  setCatExtensions: {
    tr: "Eklentiler", en: "Extensions", de: "Erweiterungen", ru: "Расширения", ar: "الإضافات", es: "Extensiones", fr: "Extensions", az: "Əlavələr",
  },
  setExtThemePick: {
    tr: "Renk teması", en: "Color theme", de: "Farbdesign", ru: "Цветовая тема", ar: "سمة الألوان", es: "Tema de color", fr: "Thème de couleur", az: "Rəng teması",
  },
  setExtThemePickDesc: {
    tr: "Yerleşik ve eklentilerden gelen temalar tek listede. Seçim anında editöre ve önizlemeye uygulanır.", en: "Built-in and extension themes in one list. Your choice applies instantly to the editor and the preview.", de: "Integrierte und Erweiterungs-Themes in einer Liste. Die Auswahl gilt sofort für Editor und Vorschau.", ru: "Встроенные темы и темы расширений в одном списке. Выбор сразу применяется к редактору и предпросмотру.", ar: "السمات المدمجة وسمات الإضافات في قائمة واحدة. يُطبَّق اختيارك فوراً على المحرر والمعاينة.", es: "Temas integrados y de extensiones en una sola lista. Tu elección se aplica al instante al editor y a la vista previa.", fr: "Thèmes intégrés et d’extensions dans une seule liste. Ton choix s’applique immédiatement à l’éditeur et à l’aperçu.", az: "Daxili və əlavə temaları tək siyahıda. Seçim dərhal redaktora və önizləməyə tətbiq olunur.",
  },
  setExtBuiltin: {
    tr: "Yerleşik", en: "Built-in", de: "Integriert", ru: "Встроенные", ar: "مدمجة", es: "Integrados", fr: "Intégrés", az: "Daxili",
  },
  setExtOpenStore: {
    tr: "Mağazayı aç", en: "Open store", de: "Store öffnen", ru: "Открыть магазин", ar: "فتح المتجر", es: "Abrir tienda", fr: "Ouvrir la boutique", az: "Mağazanı aç",
  },
} satisfies Record<string, Dict>;

export type ThemeMoreKey = keyof typeof THEME_MORE_TEXT;

registerTexts(THEME_MORE_TEXT);
