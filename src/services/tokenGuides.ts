import { getUiLang, type UiLang } from '../i18n/uiText';

// MCP belirteç (token) rehberi: ${input:…} ile belirteç soran sunucular için "hangi anahtar, nerede, hangi izinle" bilgisi.
// Yalnız bilgi; hiçbir adrese istek atılmaz, adres kullanıcı "Sayfayı aç" deyince tarayıcıda açılır. Belirteç değeri buraya girmez.

const d = (tr: string, en: string, de: string, ru: string, ar: string, es: string, fr: string, az: string): Record<UiLang, string> => ({ tr, en, de, ru, ar, es, fr, az });
const ds = (tr: string[], en: string[], de: string[], ru: string[], ar: string[], es: string[], fr: string[], az: string[]): Record<UiLang, string[]> => ({ tr, en, de, ru, ar, es, fr, az });

export interface TokenGuide {
  /** Oluşturulacak anahtarın tam adı (ürünün kendi arayüzündeki ad). */
  label: string;
  /** Anahtarın üretildiği https sayfa; bilinmiyorsa boş. */
  url: string;
  /** Ürün arayüzündeki yol (kısa). */
  where: string;
  /** Değerin beklenen başlangıçları (yalnız uyarı için; zorunlu değil). */
  prefixes?: string[];
  /** Önerilen en az izin (8 dil). */
  perms?: Record<UiLang, string>;
  /** Karışmaması gereken anahtar türleri (8 dil). */
  notThis?: Record<UiLang, string>;
}

export interface ResolvedGuide extends TokenGuide { name: string; steps: Record<UiLang, string[]>; custom: boolean }

const GITHUB: TokenGuide = {
  label: 'Fine-grained personal access token',
  url: 'https://github.com/settings/personal-access-tokens/new',
  where: 'Settings › Developer settings › Personal access tokens › Fine-grained tokens',
  prefixes: ['github_pat_', 'ghp_'],
  perms: d(
    'Repository permissions: Contents, Issues ve Pull requests = Read and write; Metadata = Read-only (kendiliğinden gelir). Yalnız okumasını istersen hepsini Read-only yap.',
    'Repository permissions: Contents, Issues and Pull requests = Read and write; Metadata = Read-only (added automatically). For read-only use, set all to Read-only.',
    'Repository permissions: Contents, Issues und Pull requests = Read and write; Metadata = Read-only (kommt automatisch). Für reinen Lesezugriff alles auf Read-only stellen.',
    'Repository permissions: Contents, Issues и Pull requests = Read and write; Metadata = Read-only (добавляется автоматически). Для чтения без записи поставь везде Read-only.',
    'Repository permissions: ‏Contents وIssues وPull requests = ‏Read and write؛ وMetadata = ‏Read-only (تُضاف تلقائيًا). للقراءة فقط اجعلها كلها Read-only.',
    'Repository permissions: Contents, Issues y Pull requests = Read and write; Metadata = Read-only (se añade sola). Para solo lectura, pon todo en Read-only.',
    'Repository permissions : Contents, Issues et Pull requests = Read and write ; Metadata = Read-only (ajouté automatiquement). Pour la lecture seule, mets tout en Read-only.',
    'Repository permissions: Contents, Issues və Pull requests = Read and write; Metadata = Read-only (avtomatik əlavə olunur). Yalnız oxumaq üçün hamısını Read-only et.',
  ),
  notThis: d(
    'Client secret, SSH anahtarı, OAuth uygulaması bilgileri ya da GitHub parolan DEĞİL; yalnız "Personal access token".',
    'NOT a client secret, SSH key, OAuth app credentials or your GitHub password; only a "Personal access token".',
    'KEIN Client Secret, SSH-Schlüssel, OAuth-App-Zugang und nicht dein GitHub-Passwort; nur ein „Personal access token“.',
    'НЕ client secret, не SSH-ключ, не данные OAuth-приложения и не пароль GitHub; только «Personal access token».',
    'ليس Client secret ولا مفتاح SSH ولا بيانات تطبيق OAuth ولا كلمة مرور GitHub؛ فقط «Personal access token».',
    'NO es un client secret, clave SSH, credenciales de app OAuth ni tu contraseña de GitHub; solo un «Personal access token».',
    "PAS un client secret, une clé SSH, des identifiants d'app OAuth ni ton mot de passe GitHub ; uniquement un « Personal access token ».",
    'Client secret, SSH açarı, OAuth tətbiqi məlumatları və ya GitHub parolun DEYİL; yalnız “Personal access token”.',
  ),
};

const GITHUB_STEPS = ds(
  [
    'Aşağıdaki "Sayfayı aç" düğmesiyle GitHub\'da yeni token sayfasını aç (gerekirse giriş yap).',
    'Token name: NovaCode yaz. Expiration: 30 ya da 90 gün seç (süresiz seçme). Repository access: All repositories ya da yalnız vereceğin depolar.',
    'Aşağıdaki izinleri işaretle ve "Generate token"a bas.',
    'Çıkan github_pat_ ile başlayan uzun metni kopyala. GitHub bunu yalnız bir kez gösterir; sayfayı kapatırsan yenisini üretirsin.',
    'Aşağıdaki kutuya yapıştırıp "Gönder"e bas. Klasik token (ghp_…) da çalışır: scope olarak repo ve read:org yeterli.',
  ],
  [
    'Use the "Open page" button below to open GitHub\'s new-token page (sign in if asked).',
    'Token name: type NovaCode. Expiration: pick 30 or 90 days (avoid "no expiration"). Repository access: All repositories, or only the repos you want to share.',
    'Tick the permissions below and press "Generate token".',
    'Copy the long text starting with github_pat_. GitHub shows it only once; if you close the page you generate a new one.',
    'Paste it in the box below and press "Send". A classic token (ghp_…) also works: the repo and read:org scopes are enough.',
  ],
  [
    'Öffne mit „Seite öffnen“ unten die Seite für neue Tokens bei GitHub (bei Bedarf anmelden).',
    'Token name: NovaCode eintragen. Expiration: 30 oder 90 Tage wählen (nicht „no expiration“). Repository access: All repositories oder nur die gewünschten Repos.',
    'Die unten genannten Berechtigungen anhaken und „Generate token“ drücken.',
    'Den langen Text kopieren, der mit github_pat_ beginnt. GitHub zeigt ihn nur einmal; nach dem Schließen musst du einen neuen erzeugen.',
    'In das Feld unten einfügen und „Senden“ drücken. Ein klassisches Token (ghp_…) geht auch: die Scopes repo und read:org genügen.',
  ],
  [
    'Кнопкой «Открыть страницу» ниже открой страницу нового токена на GitHub (при необходимости войди).',
    'Token name: введи NovaCode. Expiration: выбери 30 или 90 дней (не «no expiration»). Repository access: All repositories или только нужные репозитории.',
    'Отметь права ниже и нажми «Generate token».',
    'Скопируй длинную строку, начинающуюся с github_pat_. GitHub показывает её один раз; закроешь страницу — создашь новый.',
    'Вставь в поле ниже и нажми «Отправить». Классический токен (ghp_…) тоже подойдёт: достаточно scope repo и read:org.',
  ],
  [
    'افتح صفحة إنشاء رمز جديد في GitHub بزر «فتح الصفحة» أدناه (سجّل الدخول إن طُلب).',
    'Token name: اكتب NovaCode. ‏Expiration: اختر 30 أو 90 يومًا (تجنّب «no expiration»). ‏Repository access: ‏All repositories أو المستودعات التي تريدها فقط.',
    'حدّد الصلاحيات أدناه واضغط «Generate token».',
    'انسخ النص الطويل الذي يبدأ بـ github_pat_. يعرضه GitHub مرة واحدة فقط؛ إن أغلقت الصفحة فأنشئ رمزًا جديدًا.',
    'الصقه في الحقل أدناه واضغط «إرسال». الرمز الكلاسيكي (ghp_…) يعمل أيضًا: يكفي النطاقان repo وread:org.',
  ],
  [
    'Con el botón «Abrir página» de abajo abre la página de nuevo token de GitHub (inicia sesión si lo pide).',
    'Token name: escribe NovaCode. Expiration: elige 30 o 90 días (evita «no expiration»). Repository access: All repositories o solo los repos que quieras compartir.',
    'Marca los permisos de abajo y pulsa «Generate token».',
    'Copia el texto largo que empieza por github_pat_. GitHub lo muestra una sola vez; si cierras la página, genera otro.',
    'Pégalo en el cuadro de abajo y pulsa «Enviar». Un token clásico (ghp_…) también sirve: bastan los scopes repo y read:org.',
  ],
  [
    'Avec le bouton « Ouvrir la page » ci-dessous, ouvre la page de nouveau jeton de GitHub (connecte-toi si besoin).',
    'Token name : saisis NovaCode. Expiration : choisis 30 ou 90 jours (évite « no expiration »). Repository access : All repositories ou seulement les dépôts voulus.',
    'Coche les permissions ci-dessous et clique sur « Generate token ».',
    "Copie le long texte qui commence par github_pat_. GitHub ne l'affiche qu'une fois ; si tu fermes la page, génère-en un autre.",
    'Colle-le dans la zone ci-dessous et clique sur « Envoyer ». Un jeton classique (ghp_…) marche aussi : les scopes repo et read:org suffisent.',
  ],
  [
    'Aşağıdakı “Səhifəni aç” düyməsi ilə GitHub-da yeni token səhifəsini aç (lazım olsa daxil ol).',
    'Token name: NovaCode yaz. Expiration: 30 və ya 90 gün seç (“no expiration” seçmə). Repository access: All repositories və ya yalnız verəcəyin depolar.',
    'Aşağıdakı icazələri işarələ və “Generate token” düyməsinə bas.',
    'github_pat_ ilə başlayan uzun mətni kopyala. GitHub bunu yalnız bir dəfə göstərir; səhifəni bağlasan yenisini yaradarsan.',
    'Aşağıdakı xanaya yapışdır və “Göndər”ə bas. Klassik token (ghp_…) da işləyir: repo və read:org scope-ları kifayətdir.',
  ],
);

/** Genel şablon için ürün başına yalnız ad, sayfa ve yol; adımlar ortak. */
const SIMPLE: Record<string, TokenGuide> = {
  supabase: { label: 'Personal access token', url: 'https://supabase.com/dashboard/account/tokens', where: 'Account › Access Tokens', prefixes: ['sbp_'] },
  notion: { label: 'Internal integration secret', url: 'https://www.notion.so/profile/integrations', where: 'Settings › Integrations › New integration › Secret', prefixes: ['ntn_', 'secret_'] },
  linear: { label: 'Personal API key', url: 'https://linear.app/settings/account/security', where: 'Settings › Security & access › Personal API keys', prefixes: ['lin_api_'] },
  sentry: { label: 'User auth token', url: 'https://sentry.io/settings/account/api/auth-tokens/', where: 'User settings › Personal tokens' },
  vercel: { label: 'Access token', url: 'https://vercel.com/account/settings/tokens', where: 'Account Settings › Tokens' },
  figma: { label: 'Personal access token', url: 'https://www.figma.com/settings', where: 'Settings › Security › Personal access tokens', prefixes: ['figd_'] },
  cloudflare: { label: 'API token', url: 'https://dash.cloudflare.com/profile/api-tokens', where: 'My Profile › API Tokens' },
  asana: { label: 'Personal access token', url: 'https://app.asana.com/0/my-apps', where: 'My apps › Personal access tokens' },
};

const GENERIC_STEPS = ds(
  [
    '"Sayfayı aç" düğmesiyle {name} sayfasını aç ve giriş yap.',
    'Yeni bir {label} oluştur (yol: {where}). Adı NovaCode olsun; süre sınırı koy ve yalnız gereken en az izni ver.',
    'Oluşturunca çıkan anahtarı kopyala; çoğu servis bunu yalnız bir kez gösterir.',
    'Aşağıdaki kutuya yapıştırıp "Gönder"e bas. Anahtar yalnız bellekte tutulur, diske yazılmaz.',
  ],
  [
    'Use the "Open page" button to open the {name} page and sign in.',
    'Create a new {label} (path: {where}). Name it NovaCode; set an expiry and grant only the minimum permissions needed.',
    'Copy the key it shows; most services show it only once.',
    'Paste it in the box below and press "Send". The key is only kept in memory and never written to disk.',
  ],
  [
    'Öffne mit „Seite öffnen“ die {name}-Seite und melde dich an.',
    'Erzeuge einen neuen {label} (Pfad: {where}). Nenne ihn NovaCode, setze ein Ablaufdatum und vergib nur die nötigsten Rechte.',
    'Kopiere den angezeigten Schlüssel; die meisten Dienste zeigen ihn nur einmal.',
    'Füge ihn unten ein und drücke „Senden“. Der Schlüssel bleibt nur im Speicher und wird nie auf die Platte geschrieben.',
  ],
  [
    'Кнопкой «Открыть страницу» открой страницу {name} и войди.',
    'Создай новый {label} (путь: {where}). Назови его NovaCode, задай срок действия и дай только минимально нужные права.',
    'Скопируй показанный ключ; большинство сервисов показывают его один раз.',
    'Вставь в поле ниже и нажми «Отправить». Ключ хранится только в памяти и не пишется на диск.',
  ],
  [
    'افتح صفحة {name} بزر «فتح الصفحة» وسجّل الدخول.',
    'أنشئ {label} جديدًا (المسار: {where}). سمِّه NovaCode وحدّد مدة صلاحية وامنح أقل الصلاحيات اللازمة فقط.',
    'انسخ المفتاح الظاهر؛ تعرضه معظم الخدمات مرة واحدة فقط.',
    'الصقه في الحقل أدناه واضغط «إرسال». يُحفظ المفتاح في الذاكرة فقط ولا يُكتب على القرص.',
  ],
  [
    'Abre la página de {name} con el botón «Abrir página» e inicia sesión.',
    'Crea un nuevo {label} (ruta: {where}). Llámalo NovaCode, pon una caducidad y da solo los permisos mínimos necesarios.',
    'Copia la clave que aparece; la mayoría de servicios la muestran una sola vez.',
    'Pégala en el cuadro de abajo y pulsa «Enviar». La clave solo se guarda en memoria y nunca se escribe en disco.',
  ],
  [
    'Ouvre la page de {name} avec le bouton « Ouvrir la page » et connecte-toi.',
    'Crée un nouveau {label} (chemin : {where}). Nomme-le NovaCode, fixe une expiration et accorde seulement les permissions minimales.',
    "Copie la clé affichée ; la plupart des services ne la montrent qu'une fois.",
    'Colle-la dans la zone ci-dessous et clique sur « Envoyer ». La clé reste en mémoire uniquement, jamais écrite sur le disque.',
  ],
  [
    '“Səhifəni aç” düyməsi ilə {name} səhifəsini aç və daxil ol.',
    'Yeni {label} yarat (yol: {where}). Adı NovaCode olsun, müddət qoy və yalnız lazım olan ən az icazəni ver.',
    'Görünən açarı kopyala; əksər xidmətlər bunu yalnız bir dəfə göstərir.',
    'Aşağıdakı xanaya yapışdır və “Göndər”ə bas. Açar yalnız yaddaşda saxlanır, diskə yazılmır.',
  ],
);

/** Sunucu adından (yapılandırmadaki ad) rehber çözer; bilinmeyen sunucuda yalnız genel şablon (sayfa adresi yok) döner. */
export function tokenGuideFor(server: string): ResolvedGuide {
  const key = server.toLowerCase();
  if (key === 'github' || key.startsWith('github-')) return { ...GITHUB, name: 'GitHub', steps: GITHUB_STEPS, custom: true };
  const hit = Object.keys(SIMPLE).find((k) => key === k || key.startsWith(`${k}-`));
  if (hit) return { ...SIMPLE[hit], name: hit.charAt(0).toUpperCase() + hit.slice(1), steps: GENERIC_STEPS, custom: false };
  return { label: 'API token', url: '', where: '', name: server, steps: GENERIC_STEPS, custom: false };
}

/** Şablon yer tutucularını doldurur. */
export const fillSteps = (steps: string[], g: { name: string; label: string; where: string }): string[] =>
  steps.map((s) => s.replace('{name}', g.name).replace('{label}', g.label).replace('{where}', g.where || '—'));

export const guideLang = (): UiLang => getUiLang();
