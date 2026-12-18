// Dev Container metinleri (8 dil). Kural: docs/brain/actions/devcontainer.md
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const DC_TEXT = {
  'dcInit': {
    tr: "Dev Container yapılandırması oluştur", en: "Create Dev Container configuration", de: "Dev-Container-Konfiguration erstellen", ru: "Создать конфигурацию Dev Container", ar: "إنشاء إعداد Dev Container", es: "Crear configuración de Dev Container", fr: "Créer la configuration Dev Container", az: "Dev Container konfiqurasiyası yarat",
  },
  'dcOpen': {
    tr: "Terminali Dev Container'da aç", en: "Open terminal in Dev Container", de: "Terminal im Dev-Container öffnen", ru: "Открыть терминал в Dev Container", ar: "فتح الطرفية في Dev Container", es: "Abrir terminal en Dev Container", fr: "Ouvrir le terminal dans le Dev Container", az: "Terminalı Dev Container-də aç",
  },
  'dcNeedFolder': {
    tr: "Önce bir klasör aç.", en: "Open a folder first.", de: "Öffne zuerst einen Ordner.", ru: "Сначала откройте папку.", ar: "افتح مجلدًا أولًا.", es: "Abre primero una carpeta.", fr: "Ouvre d'abord un dossier.", az: "Əvvəlcə qovluq aç.",
  },
  'dcCreated': {
    tr: "Dev Container yapılandırması oluşturuldu: .devcontainer/devcontainer.json ({kind}). İncele, sonra \"Terminali Dev Container'da aç\"ı seç.", en: "Dev Container configuration created: .devcontainer/devcontainer.json ({kind}). Review it, then choose \"Open terminal in Dev Container\".", de: "Dev-Container-Konfiguration erstellt: .devcontainer/devcontainer.json ({kind}). Prüfe sie und wähle dann „Terminal im Dev-Container öffnen“.", ru: "Конфигурация Dev Container создана: .devcontainer/devcontainer.json ({kind}). Проверьте её и выберите «Открыть терминал в Dev Container».", ar: "تم إنشاء إعداد Dev Container: .devcontainer/devcontainer.json ({kind}). راجعه ثم اختر «فتح الطرفية في Dev Container».", es: "Configuración de Dev Container creada: .devcontainer/devcontainer.json ({kind}). Revísala y elige «Abrir terminal en Dev Container».", fr: "Configuration Dev Container créée : .devcontainer/devcontainer.json ({kind}). Vérifie-la puis choisis « Ouvrir le terminal dans le Dev Container ».", az: "Dev Container konfiqurasiyası yaradıldı: .devcontainer/devcontainer.json ({kind}). Yoxla, sonra «Terminalı Dev Container-də aç» seç.",
  },
  'dcExists': {
    tr: "Zaten var: .devcontainer/devcontainer.json (üzerine yazılmadı).", en: "Already exists: .devcontainer/devcontainer.json (not overwritten).", de: "Existiert bereits: .devcontainer/devcontainer.json (nicht überschrieben).", ru: "Уже существует: .devcontainer/devcontainer.json (не перезаписано).", ar: "موجود بالفعل: .devcontainer/devcontainer.json (لم يُستبدل).", es: "Ya existe: .devcontainer/devcontainer.json (no se sobrescribió).", fr: "Existe déjà : .devcontainer/devcontainer.json (non écrasé).", az: "Artıq var: .devcontainer/devcontainer.json (üzərinə yazılmadı).",
  },
  'dcNoConfig': {
    tr: "Yapılandırma yok. Önce \"Dev Container yapılandırması oluştur\"u çalıştır.", en: "No configuration. Run \"Create Dev Container configuration\" first.", de: "Keine Konfiguration. Führe zuerst „Dev-Container-Konfiguration erstellen“ aus.", ru: "Конфигурации нет. Сначала выполните «Создать конфигурацию Dev Container».", ar: "لا يوجد إعداد. نفّذ أولًا «إنشاء إعداد Dev Container».", es: "No hay configuración. Ejecuta primero «Crear configuración de Dev Container».", fr: "Pas de configuration. Lance d'abord « Créer la configuration Dev Container ».", az: "Konfiqurasiya yoxdur. Əvvəlcə «Dev Container konfiqurasiyası yarat» işlət.",
  },
  'dcInvalid': {
    tr: "devcontainer.json okunamadı ya da güvenli değil ({e}). Yalnız hazır bir \"image\" (örn. node:22) desteklenir; Dockerfile, features ve mounts yok sayılır.", en: "devcontainer.json could not be read or is unsafe ({e}). Only a prebuilt \"image\" (e.g. node:22) is supported; Dockerfile, features and mounts are ignored.", de: "devcontainer.json nicht lesbar oder unsicher ({e}). Nur ein fertiges „image“ (z. B. node:22) wird unterstützt; Dockerfile, Features und Mounts werden ignoriert.", ru: "devcontainer.json не удалось прочитать или он небезопасен ({e}). Поддерживается только готовый «image» (например, node:22); Dockerfile, features и mounts игнорируются.", ar: "تعذّرت قراءة devcontainer.json أو أنه غير آمن ({e}). يُدعم فقط «image» جاهز (مثل node:22)؛ يتم تجاهل Dockerfile وfeatures وmounts.", es: "No se pudo leer devcontainer.json o no es seguro ({e}). Solo se admite una «image» ya construida (p. ej. node:22); Dockerfile, features y mounts se ignoran.", fr: "devcontainer.json illisible ou non sûr ({e}). Seule une « image » prête (ex. node:22) est prise en charge ; Dockerfile, features et mounts sont ignorés.", az: "devcontainer.json oxunmadı və ya təhlükəlidir ({e}). Yalnız hazır «image» (məs. node:22) dəstəklənir; Dockerfile, features və mounts nəzərə alınmır.",
  },
  'dcNeedTrust': {
    tr: "Kapsayıcıyı yalnız güvendiğin klasörde çalıştırabilirsin. Önce klasöre güven ver.", en: "You can run the container only in a folder you trust. Trust the folder first.", de: "Der Container kann nur in einem vertrauenswürdigen Ordner gestartet werden. Vertraue dem Ordner zuerst.", ru: "Контейнер можно запускать только в доверенной папке. Сначала доверьте папку.", ar: "يمكنك تشغيل الحاوية فقط في مجلد تثق به. امنح المجلد الثقة أولًا.", es: "Solo puedes ejecutar el contenedor en una carpeta de confianza. Confía primero en la carpeta.", fr: "Tu ne peux lancer le conteneur que dans un dossier de confiance. Fais d'abord confiance au dossier.", az: "Konteyneri yalnız etibar etdiyin qovluqda işlədə bilərsən. Əvvəlcə qovluğa etibar et.",
  },
  'dcBadPath': {
    tr: "Klasör yolu kapsayıcı komutu için güvenli değil (özel karakter var).", en: "The folder path is not safe for a container command (special characters).", de: "Der Ordnerpfad ist für den Container-Befehl nicht sicher (Sonderzeichen).", ru: "Путь к папке небезопасен для команды контейнера (спецсимволы).", ar: "مسار المجلد غير آمن لأمر الحاوية (أحرف خاصة).", es: "La ruta de la carpeta no es segura para el comando del contenedor (caracteres especiales).", fr: "Le chemin du dossier n'est pas sûr pour la commande du conteneur (caractères spéciaux).", az: "Qovluq yolu konteyner əmri üçün təhlükəsiz deyil (xüsusi simvollar).",
  },
  'dcConfirm': {
    tr: "Docker şu kapsayıcıyı başlatacak:\n\n{cmd}\n\nYalnız bu klasör /workspace olarak bağlanır; ayrıcalık verilmez. İmaj ilk seferde internetten indirilebilir. Devam edilsin mi?", en: "Docker will start this container:\n\n{cmd}\n\nOnly this folder is mounted as /workspace; no extra privileges. The image may be downloaded from the internet the first time. Continue?", de: "Docker startet diesen Container:\n\n{cmd}\n\nNur dieser Ordner wird als /workspace eingebunden; keine zusätzlichen Rechte. Das Image wird beim ersten Mal ggf. aus dem Internet geladen. Fortfahren?", ru: "Docker запустит этот контейнер:\n\n{cmd}\n\nКак /workspace монтируется только эта папка; без дополнительных привилегий. При первом запуске образ может скачиваться из интернета. Продолжить?", ar: "سيشغّل Docker هذه الحاوية:\n\n{cmd}\n\nيتم ربط هذا المجلد فقط كـ /workspace دون صلاحيات إضافية. قد يُنزَّل الإطار من الإنترنت في المرة الأولى. هل تتابع؟", es: "Docker iniciará este contenedor:\n\n{cmd}\n\nSolo esta carpeta se monta como /workspace; sin privilegios extra. La imagen puede descargarse de internet la primera vez. ¿Continuar?", fr: "Docker va démarrer ce conteneur :\n\n{cmd}\n\nSeul ce dossier est monté en /workspace ; aucun privilège supplémentaire. L'image peut être téléchargée depuis Internet la première fois. Continuer ?", az: "Docker bu konteyneri işə salacaq:\n\n{cmd}\n\nYalnız bu qovluq /workspace kimi qoşulur; əlavə imtiyaz yoxdur. İmic ilk dəfə internetdən yüklənə bilər. Davam edilsin?",
  },
} satisfies Record<string, Dict>;

export type DcTextKey = keyof typeof DC_TEXT;

registerTexts(DC_TEXT);
