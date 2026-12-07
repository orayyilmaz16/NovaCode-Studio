// Ajan penceresi metinleri (8 dil). Pencere ile birlikte gecikmeli yüklenir.
import { registerTexts, type UiLang } from './uiText';

type Dict = Record<UiLang, string>;

export const AGENT_WIN_TEXT = {
  agentWinTitle: {
    tr: "Ajan penceresi", en: "Agent window", de: "Agentenfenster", ru: "Окно агента", ar: "نافذة الوكيل", es: "Ventana del agente", fr: "Fenêtre de l’agent", az: "Agent pəncərəsi",
  },
  agentWinOpen: {
    tr: "Ajan penceresini aç", en: "Open agent window", de: "Agentenfenster öffnen", ru: "Открыть окно агента", ar: "فتح نافذة الوكيل", es: "Abrir ventana del agente", fr: "Ouvrir la fenêtre de l’agent", az: "Agent pəncərəsini aç",
  },
  agentWinOpenIn: {
    tr: "Ajanlarda aç", en: "Open in Agents", de: "In Agenten öffnen", ru: "Открыть в агентах", ar: "فتح في الوكلاء", es: "Abrir en Agentes", fr: "Ouvrir dans Agents", az: "Agentlərdə aç",
  },
  agentWinDock: {
    tr: "Yan panele al", en: "Dock to side panel", de: "In Seitenleiste andocken", ru: "Закрепить в боковой панели", ar: "تثبيت في اللوحة الجانبية", es: "Acoplar al panel lateral", fr: "Ancrer au panneau latéral", az: "Yan panelə yerləşdir",
  },
  agentWinMaximize: {
    tr: "Büyüt", en: "Maximize", de: "Maximieren", ru: "Развернуть", ar: "تكبير", es: "Maximizar", fr: "Agrandir", az: "Böyüt",
  },
  agentWinRestore: {
    tr: "Küçült", en: "Restore", de: "Wiederherstellen", ru: "Восстановить", ar: "استعادة", es: "Restaurar", fr: "Restaurer", az: "Kiçilt",
  },
  agentWinRail: {
    tr: "Ayrıntıları göster/gizle", en: "Show/hide details", de: "Details ein-/ausblenden", ru: "Показать/скрыть сведения", ar: "إظهار/إخفاء التفاصيل", es: "Mostrar/ocultar detalles", fr: "Afficher/masquer les détails", az: "Təfərrüatları göstər/gizlət",
  },
  agentWinAgent: {
    tr: "Ajan", en: "Agent", de: "Agent", ru: "Агент", ar: "الوكيل", es: "Agente", fr: "Agent", az: "Agent",
  },
  agentWinModel: {
    tr: "Model", en: "Model", de: "Modell", ru: "Модель", ar: "النموذج", es: "Modelo", fr: "Modèle", az: "Model",
  },
  agentWinAutonomy: {
    tr: "Otonomi", en: "Autonomy", de: "Autonomie", ru: "Автономность", ar: "الاستقلالية", es: "Autonomía", fr: "Autonomie", az: "Avtonomluq",
  },
  agentWinAutoAsk: {
    tr: "Her işlemde sor", en: "Ask every time", de: "Jedes Mal fragen", ru: "Спрашивать каждый раз", ar: "اسأل في كل مرة", es: "Preguntar siempre", fr: "Toujours demander", az: "Hər dəfə soruş",
  },
  agentWinAutoEdits: {
    tr: "Düzenlemeler onaysız", en: "Edits without approval", de: "Änderungen ohne Freigabe", ru: "Правки без подтверждения", ar: "التعديلات دون موافقة", es: "Ediciones sin aprobación", fr: "Modifications sans validation", az: "Düzəlişlər təsdiqsiz",
  },
  agentWinAutoAuto: {
    tr: "Güvenli komutlar da onaysız", en: "Safe commands too", de: "Auch sichere Befehle", ru: "И безопасные команды", ar: "والأوامر الآمنة أيضًا", es: "También comandos seguros", fr: "Commandes sûres aussi", az: "Təhlükəsiz əmrlər də",
  },
  agentWinLocal: {
    tr: "Yerel çalışır: kod cihazdan çıkmaz", en: "Runs locally: code never leaves the device", de: "Läuft lokal: Code verlässt das Gerät nie", ru: "Работает локально: код не покидает устройство", ar: "يعمل محليًا: لا يغادر الكود جهازك", es: "Funciona en local: el código no sale del equipo", fr: "Fonctionne en local : le code ne quitte pas l’appareil", az: "Lokal işləyir: kod cihazdan çıxmır",
  },
  agentWinMcp: {
    tr: "MCP sunucuları", en: "MCP servers", de: "MCP-Server", ru: "MCP-серверы", ar: "خوادم MCP", es: "Servidores MCP", fr: "Serveurs MCP", az: "MCP serverləri",
  },
  agentWinMcpNone: {
    tr: "Henüz MCP sunucusu yok", en: "No MCP servers yet", de: "Noch keine MCP-Server", ru: "MCP-серверов пока нет", ar: "لا توجد خوادم MCP بعد", es: "Aún no hay servidores MCP", fr: "Aucun serveur MCP pour l’instant", az: "Hələ MCP serveri yoxdur",
  },
  agentWinMcpManage: {
    tr: "MCP sunucularını yönet", en: "Manage MCP servers", de: "MCP-Server verwalten", ru: "Управление MCP-серверами", ar: "إدارة خوادم MCP", es: "Gestionar servidores MCP", fr: "Gérer les serveurs MCP", az: "MCP serverlərini idarə et",
  },
  agentWinTools: {
    tr: "{n} araç", en: "{n} tools", de: "{n} Tools", ru: "Инструментов: {n}", ar: "{n} أداة", es: "{n} herramientas", fr: "{n} outils", az: "{n} alət",
  },
  agentWinStart: {
    tr: "Başlat", en: "Start", de: "Starten", ru: "Запустить", ar: "تشغيل", es: "Iniciar", fr: "Démarrer", az: "Başlat",
  },
  agentWinRestart: {
    tr: "Yeniden başlat", en: "Restart", de: "Neu starten", ru: "Перезапустить", ar: "إعادة التشغيل", es: "Reiniciar", fr: "Redémarrer", az: "Yenidən başlat",
  },
  agentWinNeedFolder: {
    tr: "Ajan için önce bir klasör aç", en: "Open a folder first to use the agent", de: "Öffne zuerst einen Ordner für den Agenten", ru: "Сначала откройте папку для агента", ar: "افتح مجلدًا أولًا لاستخدام الوكيل", es: "Abre una carpeta primero para usar el agente", fr: "Ouvre d’abord un dossier pour utiliser l’agent", az: "Agentdən istifadə üçün əvvəlcə qovluq aç",
  },
} satisfies Record<string, Dict>;

export type AgentWinTextKey = keyof typeof AGENT_WIN_TEXT;

registerTexts(AGENT_WIN_TEXT);
