import type { UiLang } from '../i18n/uiText';

// Bağlayıcı (connector) kataloğu: yalnız satıcının kendi yayımladığı UZAK MCP adresleri. Uygulama bu adreslere bağlanır; veri ve
// hesap satıcıda kalır (yurt dışı olabilir). Adresler satıcı belgelerinden/kaynaklardan derlendi; değişirse bağlantı hata verir ve
// kullanıcı özel bağlayıcı olarak güncel adresi ekleyebilir. Uydurma/ağ dışı giriş yok: "Bağlan" gerçek MCP + OAuth akışını başlatır.

export type ConnCat = 'dev' | 'work' | 'data' | 'design' | 'finance' | 'ai';
export const CONN_CATS: ConnCat[] = ['dev', 'work', 'data', 'design', 'finance', 'ai'];

export interface Connector {
  /** Yapılandırmada sunucu adı olur (NAME_RE: harf/rakam/._-, ≤ 40). */
  id: string;
  name: string;
  cat: ConnCat;
  url: string;
  /** Yalnız belirteç (PAT) ile giriş: değer `${input:…}` ile başlarken sorulur, diske yazılmaz. */
  token?: { input: string };
  desc: Record<UiLang, string>;
}

const d = (tr: string, en: string, de: string, ru: string, ar: string, es: string, fr: string, az: string): Record<UiLang, string> => ({ tr, en, de, ru, ar, es, fr, az });

export const CONNECTORS: Connector[] = [
  { id: 'github', name: 'GitHub', cat: 'dev', url: 'https://api.githubcopilot.com/mcp/', token: { input: 'github_pat' },
    desc: d("Depo, issue ve PR'larını ajanın okuyup yönetmesi için bağla.", 'Let the agent read and manage your repos, issues and pull requests.', 'Lass den Agenten deine Repos, Issues und Pull Requests lesen und verwalten.', 'Позволь агенту читать и управлять репозиториями, issue и pull request.', 'اسمح للوكيل بقراءة المستودعات والمشكلات وطلبات الدمج وإدارتها.', 'Deja que el agente lea y gestione tus repos, issues y pull requests.', "Laisse l'agent lire et gérer tes dépôts, issues et pull requests.", 'Agentə depolarını, issue və pull request-lərini oxumağa və idarə etməyə icazə ver.') },
  { id: 'vercel', name: 'Vercel', cat: 'dev', url: 'https://mcp.vercel.com',
    desc: d('Vercel projelerini ve dağıtımlarını ajanla incele.', 'Inspect Vercel projects and deployments with the agent.', 'Vercel-Projekte und Deployments mit dem Agenten prüfen.', 'Изучай проекты и деплои Vercel через агента.', 'افحص مشاريع Vercel وعمليات النشر عبر الوكيل.', 'Revisa proyectos y despliegues de Vercel con el agente.', "Inspecte projets et déploiements Vercel avec l'agent.", 'Vercel layihə və yerləşdirmələrini agentlə yoxla.') },
  { id: 'cloudflare-docs', name: 'Cloudflare Docs', cat: 'dev', url: 'https://docs.mcp.cloudflare.com/mcp',
    desc: d('Cloudflare dokümanlarında güncel bilgiyi ajanla ara.', 'Search up-to-date Cloudflare documentation with the agent.', 'Aktuelle Cloudflare-Dokumentation mit dem Agenten durchsuchen.', 'Ищи актуальную документацию Cloudflare через агента.', 'ابحث في وثائق Cloudflare المحدّثة عبر الوكيل.', 'Busca documentación actualizada de Cloudflare con el agente.', "Recherche la documentation Cloudflare à jour avec l'agent.", 'Cloudflare sənədlərində aktual məlumatı agentlə axtar.') },
  { id: 'context7', name: 'Context7', cat: 'dev', url: 'https://mcp.context7.com/mcp',
    desc: d('Kütüphane ve çatı dokümanlarının güncel sürümlerini ajana getir.', 'Bring up-to-date library and framework docs to the agent.', 'Aktuelle Bibliotheks- und Framework-Doku für den Agenten bereitstellen.', 'Подтягивай актуальную документацию библиотек и фреймворков.', 'اجلب وثائق المكتبات والأطر المحدّثة إلى الوكيل.', 'Trae al agente documentación actualizada de librerías y frameworks.', "Apporte à l'agent la documentation à jour des bibliothèques et frameworks.", 'Kitabxana və framework sənədlərinin aktual versiyasını agentə gətir.') },
  { id: 'linear', name: 'Linear', cat: 'work', url: 'https://mcp.linear.app/mcp',
    desc: d("Linear'daki görev ve projeleri ara, oluştur, güncelle.", 'Search, create and update issues and projects in Linear.', 'Aufgaben und Projekte in Linear suchen, erstellen und aktualisieren.', 'Ищи, создавай и обновляй задачи и проекты в Linear.', 'ابحث عن المهام والمشاريع في Linear وأنشئها وحدّثها.', 'Busca, crea y actualiza incidencias y proyectos en Linear.', 'Recherche, crée et mets à jour tickets et projets dans Linear.', 'Linear-da tapşırıq və layihələri axtar, yarat, yenilə.') },
  { id: 'notion', name: 'Notion', cat: 'work', url: 'https://mcp.notion.com/mcp',
    desc: d('Notion sayfa ve veritabanlarını ajanla oku, ara, düzenle.', 'Read, search and edit your Notion pages and databases.', 'Notion-Seiten und -Datenbanken lesen, durchsuchen und bearbeiten.', 'Читай, ищи и редактируй страницы и базы Notion.', 'اقرأ صفحات Notion وقواعد بياناتها وابحث فيها وعدّلها.', 'Lee, busca y edita tus páginas y bases de Notion.', 'Lis, recherche et modifie tes pages et bases Notion.', 'Notion səhifə və verilənlər bazalarını oxu, axtar, redaktə et.') },
  { id: 'supabase', name: 'Supabase', cat: 'data', url: 'https://mcp.supabase.com/mcp',
    desc: d("Supabase projelerini, tabloları ve SQL'i ajanla yönet.", 'Manage Supabase projects, tables and SQL with the agent.', 'Supabase-Projekte, Tabellen und SQL mit dem Agenten verwalten.', 'Управляй проектами, таблицами и SQL Supabase через агента.', 'أدر مشاريع Supabase والجداول وSQL عبر الوكيل.', 'Gestiona proyectos, tablas y SQL de Supabase con el agente.', "Gère projets, tables et SQL Supabase avec l'agent.", 'Supabase layihə, cədvəl və SQL-i agentlə idarə et.') },
  { id: 'sentry', name: 'Sentry', cat: 'data', url: 'https://mcp.sentry.dev/mcp',
    desc: d('Sentry hatalarını ve izleri ajanın analiz etmesi için aç.', 'Give the agent access to Sentry errors and traces to analyze.', 'Gib dem Agenten Zugriff auf Sentry-Fehler und Traces zur Analyse.', 'Дай агенту доступ к ошибкам и трассировкам Sentry для анализа.', 'امنح الوكيل وصولاً إلى أخطاء Sentry وتتبعاتها لتحليلها.', 'Da al agente acceso a errores y trazas de Sentry para analizarlos.', "Donne à l'agent accès aux erreurs et traces Sentry pour les analyser.", 'Agentə təhlil üçün Sentry xəta və izlərinə çıxış ver.') },
  { id: 'figma', name: 'Figma', cat: 'design', url: 'https://mcp.figma.com/mcp',
    desc: d('Figma tasarımlarını ajanın koda çevirmesi için aç.', 'Let the agent read Figma designs and turn them into code.', 'Lass den Agenten Figma-Designs lesen und in Code umsetzen.', 'Позволь агенту читать макеты Figma и превращать их в код.', 'اسمح للوكيل بقراءة تصاميم Figma وتحويلها إلى كود.', 'Deja que el agente lea diseños de Figma y los convierta en código.', "Laisse l'agent lire les maquettes Figma et les transformer en code.", 'Agentə Figma dizaynlarını oxuyub koda çevirməyə icazə ver.') },
  { id: 'stripe', name: 'Stripe', cat: 'finance', url: 'https://mcp.stripe.com',
    desc: d('Stripe ödeme, müşteri ve ürün verilerini sorgula.', 'Query Stripe payments, customers and products.', 'Stripe-Zahlungen, Kunden und Produkte abfragen.', 'Запрашивай платежи, клиентов и продукты Stripe.', 'استعلم عن مدفوعات Stripe وعملائها ومنتجاتها.', 'Consulta pagos, clientes y productos de Stripe.', 'Interroge les paiements, clients et produits Stripe.', 'Stripe ödəniş, müştəri və məhsullarını sorğula.') },
  { id: 'huggingface', name: 'Hugging Face', cat: 'ai', url: 'https://huggingface.co/mcp',
    desc: d("Hugging Face model, veri seti ve Space'lerini ara.", 'Search Hugging Face models, datasets and Spaces.', 'Hugging-Face-Modelle, Datensätze und Spaces durchsuchen.', 'Ищи модели, датасеты и Spaces на Hugging Face.', 'ابحث في نماذج Hugging Face ومجموعات البيانات وSpaces.', 'Busca modelos, datasets y Spaces de Hugging Face.', 'Recherche modèles, jeux de données et Spaces Hugging Face.', 'Hugging Face model, verilənlər dəsti və Space-lərini axtar.') },
];
