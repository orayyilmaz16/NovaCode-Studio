# Değişiklik günlüğü (otomatik)

`scripts/doc-sync.mjs` her Claude turu sonunda yazar; **elle düzenleme**. Yeniden üretilen [[STATE]] gibi koddan türer, ama yalnız son 40 tur tutulur.
İstem metni kaydedilmez (KVKK/gizli bilgi); yalnız dosya yolları, alanlar ve belge durumu. Kural: [[doc-sync]]. Neden/karar için [[DECISIONS]], kullanıcı notu için [[CHANGELOG]].

## 08.12.2026 21:05 · fix/agent-window-hide-dock
<!-- sig:c2NyaXB0cy90ZXN0cy9lbnZpcm9ubWVudHMudGVz -->
- Alan: [[actions/testing|testing]], [[actions/ui-design|ui-design]], [[actions/terminal|terminal]]
- Kod (6): `scripts/tests/environments.test.cjs`, `src/components/AgentSidePanes.tsx`, `src/components/AgentTerminal.tsx`, `src/components/AgentWindow.tsx`, `src/services/agentPaneUtils.ts`, `src/services/agentTerminals.ts`
- Belge (5): `AGENT.md`, `CHANGELOG.md`, `docs/brain/DECISIONS.md`, `docs/brain/actions/terminal.md`, `docs/brain/actions/ui-design.md`
- Durum: ✓ belgelendi

## 08.12.2026 21:00 · feat/agent-window-ui-polish
<!-- sig:c3JjL2NvbXBvbmVudHMvQWdlbnRXaW5kb3cudHN4 -->
- Alan: [[actions/ui-design|ui-design]]
- Kod (1): `src/components/AgentWindow.tsx`
- Belge (2): `AGENT.md`, `CHANGELOG.md`
- Durum: ✓ belgelendi

## 08.12.2026 20:58 · feat/agent-window-ui-polish
<!-- sig:c3JjL3N0eWxlLmNzcyx8LEFHRU5ULm1kLENIQU5H -->
- Alan: [[actions/motion|motion]]
- Kod (1): `src/style.css`
- Belge (3): `AGENT.md`, `CHANGELOG.md`, `docs/brain/actions/motion.md`
- Durum: ✓ belgelendi

## 08.12.2026 20:50 · main
<!-- sig:c2NyaXB0cy90ZXN0cy9hZ2VudC13aW5kb3cudGVz -->
- Alan: [[actions/testing|testing]], [[actions/ui-design|ui-design]], [[actions/motion|motion]]
- Kod (5): `scripts/tests/agent-window.test.cjs`, `src/components/AgentSidePanes.tsx`, `src/components/AgentWindow.tsx`, `src/components/RailSection.tsx`, `src/style.css`
- Belge (5): `AGENT.md`, `CHANGELOG.md`, `docs/brain/actions/motion.md`, `docs/wiki/AI-Assistant.md`, `docs/wiki/Yapay-Zeka-Asistani.md`
- Durum: ⚠ eksik belge: README.md

## 08.12.2026 20:45 · auto/20261207-092529
<!-- sig:c3JjL2NvbXBvbmVudHMvQWdlbnRTaWRlUGFuZXMu -->
- Alan: [[actions/ui-design|ui-design]], [[actions/motion|motion]]
- Kod (3): `src/components/AgentSidePanes.tsx`, `src/components/AgentWindow.tsx`, `src/style.css`
- Belge (3): `AGENT.md`, `CHANGELOG.md`, `docs/brain/actions/motion.md`
- Durum: ✓ belgelendi

## 08.12.2026 13:50 · auto/20261207-092529
<!-- sig:c3JjL2NvbXBvbmVudHMvQWdlbnRGaWxlVmlldy50 -->
- Alan: [[actions/ui-design|ui-design]], [[actions/i18n|i18n]], [[actions/motion|motion]]
- Kod (4): `src/components/AgentFileView.tsx`, `src/components/AgentWindow.tsx`, `src/i18n/uiTextAgentWin.ts`, `src/style.css`
- Belge (5): `AGENT.md`, `CHANGELOG.md`, `docs/brain/actions/ui-design.md`, `docs/wiki/AI-Assistant.md`, `docs/wiki/Yapay-Zeka-Asistani.md`
- Durum: ✓ belgelendi

## 08.12.2026 13:47 · auto/20261207-092529
<!-- sig:c3JjL0FnZW50QXBwLnRzeCxzcmMvQXBwLnRzeCxz -->
- Alan: [[actions/ui-design|ui-design]], [[actions/i18n|i18n]]
- Kod (5): `src/AgentApp.tsx`, `src/App.tsx`, `src/components/AgentWindow.tsx`, `src/i18n/uiTextAgentWin.ts`, `src/components/AgentFileView.tsx`
- Belge (5): `AGENT.md`, `CHANGELOG.md`, `docs/brain/actions/ui-design.md`, `docs/wiki/AI-Assistant.md`, `docs/wiki/Yapay-Zeka-Asistani.md`
- Durum: ✓ belgelendi

## 08.12.2026 12:47 · auto/20261207-092529
<!-- sig:c2NyaXB0cy90ZXN0cy90ZXJtaW5hbC1tZW51LnRl -->
- Alan: [[actions/terminal|terminal]], [[actions/ui-design|ui-design]]
- Kod (3): `scripts/tests/terminal-menu.test.cjs`, `src/components/AgentWindow.tsx`, `src/components/PaneSwitcher.tsx`
- Belge (3): `AGENT.md`, `CHANGELOG.md`, `docs/brain/actions/ai-assistant.md`
- Durum: ✓ belgelendi

## 08.12.2026 12:45 · auto/20261207-092529
<!-- sig:c2NyaXB0cy90ZXN0cy9jdXN0b21pemF0aW9ucy50 -->
- Alan: [[actions/testing|testing]], [[actions/terminal|terminal]], [[actions/ui-design|ui-design]], [[actions/motion|motion]]
- Kod (5): `scripts/tests/customizations.test.cjs`, `scripts/tests/terminal-menu.test.cjs`, `src/components/AgentWindow.tsx`, `src/components/Menu.tsx`, `src/style.css`
- Belge (3): `AGENT.md`, `CHANGELOG.md`, `docs/brain/actions/ai-assistant.md`
- Durum: ✓ belgelendi

## 08.12.2026 12:41 · auto/20261207-092529
<!-- sig:c2NyaXB0cy90ZXN0cy90ZXJtaW5hbC1tZW51LnRl -->
- Alan: [[actions/terminal|terminal]], [[actions/ui-design|ui-design]], [[actions/ai-assistant|ai-assistant]]
- Kod (5): `scripts/tests/terminal-menu.test.cjs`, `src/components/LocationPicker.tsx`, `src/components/ModelMenu.tsx`, `src/components/ThinkingMenu.tsx`, `src/services/exclusiveMenu.ts`
- Belge (4): `AGENT.md`, `CHANGELOG.md`, `docs/brain/DECISIONS.md`, `docs/brain/actions/ai-assistant.md`
- Durum: ✓ belgelendi

## 08.12.2026 12:39 · auto/20261207-092529
<!-- sig:c2NyaXB0cy90ZXN0cy9sb2NhdGlvbi1waWNrZXIu -->
- Alan: [[actions/testing|testing]], [[actions/terminal|terminal]], [[actions/ai-assistant|ai-assistant]], [[actions/motion|motion]], [[actions/ui-design|ui-design]]
- Kod (5): `scripts/tests/location-picker.test.cjs`, `scripts/tests/terminal-menu.test.cjs`, `src/components/AIAssistant.tsx`, `src/style.css`, `src/components/AgentHeroDiagram.tsx`
- Belge (4): `AGENT.md`, `CHANGELOG.md`, `docs/brain/DECISIONS.md`, `docs/brain/actions/ai-assistant.md`
- Durum: ✓ belgelendi

## 08.12.2026 12:32 · auto/20261207-092529
<!-- sig:c2NyaXB0cy90ZXN0cy90ZXJtaW5hbC1tZW51LnRl -->
- Alan: [[actions/terminal|terminal]], [[actions/ui-design|ui-design]], [[actions/motion|motion]]
- Kod (3): `scripts/tests/terminal-menu.test.cjs`, `src/components/AgentWindow.tsx`, `src/style.css`
- Belge (4): `AGENT.md`, `CHANGELOG.md`, `docs/brain/DECISIONS.md`, `docs/brain/actions/terminal.md`
- Durum: ✓ belgelendi

## 08.12.2026 12:25 · auto/20261207-092529
<!-- sig:c2NyaXB0cy90ZXN0cy9sYXlvdXQtbWVudS50ZXN0 -->
- Alan: [[actions/testing|testing]], [[actions/ui-design|ui-design]], [[actions/terminal|terminal]], [[actions/i18n|i18n]]
- Kod (8): `scripts/tests/layout-menu.test.cjs`, `src/App.tsx`, `src/components/AgentTerminal.tsx`, `src/components/AgentWindow.tsx`, `src/components/PtyView.tsx`, `src/i18n/uiTextAgentWin.ts`, `scripts/tests/terminal-menu.test.cjs`, `src/services/terminalMenu.ts`
- Belge (7): `AGENT.md`, `CHANGELOG.md`, `docs/brain/DECISIONS.md`, `docs/brain/actions/i18n.md`, `docs/brain/actions/terminal.md`, `docs/wiki/AI-Assistant.md`, `docs/wiki/Yapay-Zeka-Asistani.md`
- Durum: ✓ belgelendi

## 08.12.2026 12:12 · auto/20261207-092529
<!-- sig:c3JjL2NvbXBvbmVudHMvQWdlbnRTaWRlUGFuZXMu -->
- Alan: [[actions/ui-design|ui-design]], [[actions/i18n|i18n]], [[actions/motion|motion]], [[actions/terminal|terminal]]
- Kod (5): `src/components/AgentSidePanes.tsx`, `src/components/AgentWindow.tsx`, `src/i18n/uiTextAgentWin.ts`, `src/style.css`, `src/components/AgentTerminal.tsx`
- Belge (6): `AGENT.md`, `CHANGELOG.md`, `docs/brain/actions/ai-assistant.md`, `docs/brain/actions/ui-design.md`, `docs/wiki/AI-Assistant.md`, `docs/wiki/Yapay-Zeka-Asistani.md`
- Durum: ✓ belgelendi

## 08.12.2026 12:05 · auto/20261207-092529
<!-- sig:c2NyaXB0cy90ZXN0cy9hZ2VudC13aW5kb3cudGVz -->
- Alan: [[actions/testing|testing]], [[actions/ui-design|ui-design]]
- Kod (2): `scripts/tests/agent-window.test.cjs`, `src/components/AgentWindow.tsx`
- Belge (3): `AGENT.md`, `CHANGELOG.md`, `docs/brain/actions/ui-design.md`
- Durum: ✓ belgelendi

## 08.12.2026 12:02 · auto/20261207-092529
<!-- sig:c3JjL0FwcC50c3gsfCxBR0VOVC5tZCxDSEFOR0VM -->
- Alan: [[actions/ui-design|ui-design]]
- Kod (1): `src/App.tsx`
- Belge (3): `AGENT.md`, `CHANGELOG.md`, `docs/brain/actions/ui-design.md`
- Durum: ✓ belgelendi

## 08.12.2026 08:14 · auto/20261207-092529
<!-- sig:c3JjL2NvbXBvbmVudHMvQWdlbnRXaW5kb3cudHN4 -->
- Alan: [[actions/ui-design|ui-design]], [[actions/motion|motion]]
- Kod (4): `src/components/AgentWindow.tsx`, `src/components/CustomizationsWindow.tsx`, `src/components/RailSection.tsx`, `src/style.css`
- Belge (7): `AGENT.md`, `CHANGELOG.md`, `docs/brain/DECISIONS.md`, `docs/brain/actions/motion.md`, `docs/brain/actions/ui-design.md`, `docs/wiki/AI-Assistant.md`, `docs/wiki/Yapay-Zeka-Asistani.md`
- Durum: ✓ belgelendi

## 08.12.2026 08:04 · auto/20261207-092529
<!-- sig:c2NyaXB0cy90ZXN0cy9hZ2VudC13aW5kb3cudGVz -->
- Alan: [[actions/testing|testing]], [[actions/ui-design|ui-design]], [[actions/i18n|i18n]]
- Kod (7): `scripts/tests/agent-window.test.cjs`, `src/components/AgentWindow.tsx`, `src/i18n/uiText.ts`, `scripts/tests/customizations.test.cjs`, `src/components/CustomizationsWindow.tsx`, `src/i18n/uiTextCustom.ts`, `src/services/customizations.ts`
- Belge (6): `AGENT.md`, `CHANGELOG.md`, `docs/brain/DECISIONS.md`, `docs/brain/actions/ai-assistant.md`, `docs/wiki/AI-Assistant.md`, `docs/wiki/Yapay-Zeka-Asistani.md`
- Durum: ✓ belgelendi

## 08.12.2026 07:53 · auto/20261207-092529
<!-- sig:c3JjL2NvbXBvbmVudHMvQWdlbnRXaW5kb3cudHN4 -->
- Alan: [[actions/ui-design|ui-design]]
- Kod (2): `src/components/AgentWindow.tsx`, `src/components/RailSection.tsx`
- Belge (3): `AGENT.md`, `CHANGELOG.md`, `docs/brain/actions/ai-assistant.md`
- Durum: ✓ belgelendi

## 08.12.2026 07:48 · auto/20261207-092529
<!-- sig:c3JjL0FwcC50c3gsfCxBR0VOVC5tZCxDSEFOR0VM -->
- Alan: [[actions/ui-design|ui-design]]
- Kod (1): `src/App.tsx`
- Belge (3): `AGENT.md`, `CHANGELOG.md`, `docs/brain/actions/ai-assistant.md`
- Durum: ✓ belgelendi

## 08.12.2026 07:46 · auto/20261207-092529
<!-- sig:c2NyaXB0cy90ZXN0cy9sb2NhdGlvbi1waWNrZXIu -->
- Alan: [[actions/testing|testing]], [[actions/ui-design|ui-design]]
- Kod (2): `scripts/tests/location-picker.test.cjs`, `src/components/LocationPicker.tsx`
- Belge (3): `AGENT.md`, `CHANGELOG.md`, `docs/brain/actions/ai-assistant.md`
- Durum: ✓ belgelendi

## 08.12.2026 07:18 · auto/20261207-092529
<!-- sig:ZWxlY3Ryb24tbWFpbi5janMsZWxlY3Ryb24tcHJl -->
- Alan: [[actions/security-kvkk|security-kvkk]], [[actions/terminal|terminal]], [[actions/testing|testing]], [[actions/ui-design|ui-design]], [[actions/ai-assistant|ai-assistant]], [[actions/i18n|i18n]]
- Kod (16): `electron-main.cjs`, `electron-preload.cjs`, `electron/terminal/pty.cjs`, `scripts/tests/ai-button.test.cjs`, `src/AgentApp.tsx`, `src/App.tsx`, `src/components/AIAssistant.tsx`, `src/components/AgentSidePanes.tsx`, `src/components/AgentWindow.tsx`, `src/components/LocationPicker.tsx`, `src/i18n/uiTextAi.ts`, `src/types.ts` … (+4)
- Belge (8): `AGENT.md`, `CHANGELOG.md`, `docs/brain/DECISIONS.md`, `docs/brain/actions/ai-assistant.md`, `docs/brain/actions/i18n.md`, `docs/brain/actions/remote-ssh.md`, `docs/wiki/AI-Assistant.md`, `docs/wiki/Yapay-Zeka-Asistani.md`
- Durum: ✓ belgelendi

## 08.12.2026 07:08 · auto/20261207-092529
<!-- sig:c2NyaXB0cy90ZXN0cy9hZ2VudC13aW5kb3cudGVz -->
- Alan: [[actions/testing|testing]], [[actions/ai-assistant|ai-assistant]], [[actions/ui-design|ui-design]]
- Kod (3): `scripts/tests/agent-window.test.cjs`, `src/components/AIAssistant.tsx`, `src/components/AgentWindow.tsx`
- Belge (6): `AGENT.md`, `CHANGELOG.md`, `docs/brain/DECISIONS.md`, `docs/brain/actions/ai-assistant.md`, `docs/wiki/AI-Assistant.md`, `docs/wiki/Yapay-Zeka-Asistani.md`
- Durum: ✓ belgelendi

## 08.12.2026 07:03 · auto/20261207-092529
<!-- sig:ZWxlY3Ryb24tbWFpbi5janMsZWxlY3Ryb24tcHJl -->
- Alan: [[actions/security-kvkk|security-kvkk]], [[actions/testing|testing]], [[actions/ui-design|ui-design]], [[actions/ai-assistant|ai-assistant]], [[actions/i18n|i18n]]
- Kod (11): `electron-main.cjs`, `electron-preload.cjs`, `scripts/tests/agent-window.test.cjs`, `src/AgentApp.tsx`, `src/App.tsx`, `src/components/AIAssistant.tsx`, `src/components/AgentWindow.tsx`, `src/i18n/uiTextAi.ts`, `src/types.ts`, `scripts/tests/location-picker.test.cjs`, `src/components/LocationPicker.tsx`
- Belge (7): `AGENT.md`, `CHANGELOG.md`, `docs/brain/DECISIONS.md`, `docs/brain/actions/ai-assistant.md`, `docs/brain/actions/i18n.md`, `docs/wiki/AI-Assistant.md`, `docs/wiki/Yapay-Zeka-Asistani.md`
- Durum: ✓ belgelendi

## 08.12.2026 06:55 · auto/20261207-092529
<!-- sig:c3JjL2NvbXBvbmVudHMvQUlBc3Npc3RhbnQudHN4 -->
- Alan: [[actions/ai-assistant|ai-assistant]], [[actions/i18n|i18n]]
- Kod (2): `src/components/AIAssistant.tsx`, `src/i18n/uiTextAi.ts`
- Belge (4): `AGENT.md`, `CHANGELOG.md`, `docs/brain/actions/ai-assistant.md`, `docs/brain/actions/i18n.md`
- Durum: ✓ belgelendi

## 08.12.2026 06:54 · auto/20261207-092529
<!-- sig:c3JjL2NvbXBvbmVudHMvQWdlbnRXaW5kb3cudHN4 -->
- Alan: [[actions/ui-design|ui-design]]
- Kod (1): `src/components/AgentWindow.tsx`
- Belge (4): `AGENT.md`, `CHANGELOG.md`, `docs/brain/DECISIONS.md`, `docs/brain/actions/ai-assistant.md`
- Durum: ✓ belgelendi

## 08.12.2026 06:52 · auto/20261207-092529
<!-- sig:c3JjL2NvbXBvbmVudHMvQUlBc3Npc3RhbnQudHN4 -->
- Alan: [[actions/ai-assistant|ai-assistant]], [[actions/i18n|i18n]]
- Kod (2): `src/components/AIAssistant.tsx`, `src/i18n/uiTextAi.ts`
- Belge (5): `AGENT.md`, `CHANGELOG.md`, `docs/brain/DECISIONS.md`, `docs/brain/actions/ai-assistant.md`, `docs/brain/actions/i18n.md`
- Durum: ✓ belgelendi

## 08.12.2026 06:20 · auto/20261207-092529
<!-- sig:ZWxlY3Ryb24tbWFpbi5janMsZWxlY3Ryb24vcmVt -->
- Alan: [[actions/security-kvkk|security-kvkk]], [[actions/ui-design|ui-design]], [[actions/ai-assistant|ai-assistant]], [[actions/i18n|i18n]], [[actions/motion|motion]]
- Kod (11): `electron-main.cjs`, `electron/remote/ssh.cjs`, `src/AgentApp.tsx`, `src/App.tsx`, `src/components/AIAssistant.tsx`, `src/components/AgentWindow.tsx`, `src/i18n/uiTextAgentWin.ts`, `src/style.css`, `src/types.ts`, `src/components/ChatAppearance.tsx`, `src/services/chatPrefs.ts`
- Belge (7): `AGENT.md`, `CHANGELOG.md`, `docs/brain/DECISIONS.md`, `docs/brain/actions/ai-assistant.md`, `docs/brain/actions/remote-ssh.md`, `docs/wiki/AI-Assistant.md`, `docs/wiki/Yapay-Zeka-Asistani.md`
- Durum: ✓ belgelendi

## 07.12.2026 21:03 · auto/20261207-092529
<!-- sig:ZWxlY3Ryb24tcHJlbG9hZC5janMsZWxlY3Ryb24v -->
- Alan: [[actions/security-kvkk|security-kvkk]], [[actions/git-github|git-github]], [[actions/testing|testing]], [[actions/ui-design|ui-design]], [[actions/i18n|i18n]]
- Kod (9): `electron-preload.cjs`, `electron/git/git.cjs`, `scripts/tests/agent-window.test.cjs`, `src/components/AgentRemote.tsx`, `src/components/AgentSidePanes.tsx`, `src/components/AgentWindow.tsx`, `src/i18n/uiTextAgentWin.ts`, `src/types.ts`, `scripts/tests/git-numstat.test.cjs`
- Belge (3): `AGENT.md`, `CHANGELOG.md`, `docs/brain/actions/ai-assistant.md`
- Durum: ✓ belgelendi

## 07.12.2026 20:57 · auto/20261207-092529
<!-- sig:ZWxlY3Ryb24tbWFpbi5janMsZWxlY3Ryb24tcHJl -->
- Alan: [[actions/security-kvkk|security-kvkk]], [[actions/ui-design|ui-design]], [[actions/testing|testing]], [[actions/i18n|i18n]]
- Kod (12): `electron-main.cjs`, `electron-preload.cjs`, `electron/remote/ssh.cjs`, `scripts/tests/agent-window.test.cjs`, `scripts/tests/ssh-sftp.test.cjs`, `src/AgentApp.tsx`, `src/App.tsx`, `src/components/AgentSidePanes.tsx`, `src/components/AgentWindow.tsx`, `src/i18n/uiTextAgentWin.ts`, `src/types.ts`, `src/components/AgentRemote.tsx`
- Belge (6): `AGENT.md`, `CHANGELOG.md`, `docs/brain/actions/ai-assistant.md`, `docs/brain/actions/remote-ssh.md`, `docs/wiki/AI-Assistant.md`, `docs/wiki/Yapay-Zeka-Asistani.md`
- Durum: ✓ belgelendi

## 07.12.2026 20:48 · auto/20261207-092529
<!-- sig:c2NyaXB0cy90ZXN0cy9hZ2VudC13aW5kb3cudGVz -->
- Alan: [[actions/testing|testing]], [[actions/ui-design|ui-design]]
- Kod (2): `scripts/tests/agent-window.test.cjs`, `src/components/AgentWindow.tsx`
- Belge (5): `AGENT.md`, `CHANGELOG.md`, `docs/brain/actions/ai-assistant.md`, `docs/wiki/AI-Assistant.md`, `docs/wiki/Yapay-Zeka-Asistani.md`
- Durum: ✓ belgelendi

## 07.12.2026 20:46 · auto/20261207-092529
<!-- sig:ZWxlY3Ryb24vdGVybWluYWwvcHR5LmNqcyxzY3Jp -->
- Alan: [[actions/terminal|terminal]], [[actions/testing|testing]], [[actions/ai-assistant|ai-assistant]], [[actions/ui-design|ui-design]], [[actions/i18n|i18n]]
- Kod (7): `electron/terminal/pty.cjs`, `scripts/tests/agent-window.test.cjs`, `src/components/AIAssistant.tsx`, `src/components/AgentWindow.tsx`, `src/i18n/uiTextAgentWin.ts`, `src/components/AgentSidePanes.tsx`, `src/services/agentAutomations.ts`
- Belge (5): `AGENT.md`, `CHANGELOG.md`, `docs/brain/actions/ai-assistant.md`, `docs/wiki/AI-Assistant.md`, `docs/wiki/Yapay-Zeka-Asistani.md`
- Durum: ✓ belgelendi

## 07.12.2026 20:34 · auto/20261207-092529
<!-- sig:ZWxlY3Ryb24tbWFpbi5janMsZWxlY3Ryb24tcHJl -->
- Alan: [[actions/security-kvkk|security-kvkk]], [[actions/testing|testing]], [[actions/ui-design|ui-design]], [[actions/i18n|i18n]], [[actions/settings|settings]], [[actions/motion|motion]]
- Kod (10): `electron-main.cjs`, `electron-preload.cjs`, `scripts/tests/agent-window.test.cjs`, `scripts/tests/layout-menu.test.cjs`, `src/AgentApp.tsx`, `src/App.tsx`, `src/i18n/uiTextAi.ts`, `src/services/settingsSchema.json`, `src/style.css`, `src/types.ts`
- Belge (6): `AGENT.md`, `CHANGELOG.md`, `docs/brain/DECISIONS.md`, `docs/brain/actions/ui-design.md`, `docs/wiki/AI-Assistant.md`, `docs/wiki/Yapay-Zeka-Asistani.md`
- Durum: ✓ belgelendi

## 07.12.2026 19:48 · auto/20261207-092529
<!-- sig:c3JjL0FwcC50c3gsfCxBR0VOVC5tZCxDSEFOR0VM -->
- Alan: [[actions/ui-design|ui-design]]
- Kod (1): `src/App.tsx`
- Belge (3): `AGENT.md`, `CHANGELOG.md`, `docs/brain/actions/ui-design.md`
- Durum: ✓ belgelendi

## 07.12.2026 14:25 · auto/20261207-092529
<!-- sig:c2NyaXB0cy90ZXN0cy9hZ2VudC13aW5kb3cudGVz -->
- Alan: [[actions/testing|testing]], [[actions/ui-design|ui-design]], [[actions/ai-assistant|ai-assistant]], [[actions/i18n|i18n]]
- Kod (8): `scripts/tests/agent-window.test.cjs`, `src/AgentApp.tsx`, `src/App.tsx`, `src/components/AIAssistant.tsx`, `src/components/AgentPlugins.tsx`, `src/components/AgentWindow.tsx`, `src/i18n/uiTextAgentWin.ts`, `src/services/agentPlugins.ts`
- Belge (7): `AGENT.md`, `CHANGELOG.md`, `docs/brain/DECISIONS.md`, `docs/brain/actions/ai-assistant.md`, `docs/brain/actions/ui-design.md`, `docs/wiki/AI-Assistant.md`, `docs/wiki/Yapay-Zeka-Asistani.md`
- Durum: ✓ belgelendi

## 07.12.2026 14:00 · auto/20261207-092529
<!-- sig:ZWxlY3Ryb24tbWFpbi5janMsc2NyaXB0cy90ZXN0 -->
- Alan: [[actions/security-kvkk|security-kvkk]], [[actions/testing|testing]], [[actions/ui-design|ui-design]], [[actions/i18n|i18n]]
- Kod (6): `electron-main.cjs`, `scripts/tests/agent-window.test.cjs`, `src/AgentApp.tsx`, `src/App.tsx`, `src/components/AgentWindow.tsx`, `src/i18n/uiTextAgentWin.ts`
- Belge (8): `AGENT.md`, `CHANGELOG.md`, `docs/brain/actions/i18n.md`, `docs/brain/actions/security-kvkk.md`, `docs/brain/actions/testing.md`, `docs/brain/actions/ui-design.md`, `docs/wiki/AI-Assistant.md`, `docs/wiki/Yapay-Zeka-Asistani.md`
- Durum: ✓ belgelendi

## 07.12.2026 13:56 · auto/20261207-092529
<!-- sig:ZWxlY3Ryb24tbWFpbi5janMsZWxlY3Ryb24tcHJl -->
- Alan: [[actions/security-kvkk|security-kvkk]], [[actions/testing|testing]], [[actions/ui-design|ui-design]], [[actions/ai-assistant|ai-assistant]], [[actions/i18n|i18n]], [[actions/motion|motion]]
- Kod (14): `electron-main.cjs`, `electron-preload.cjs`, `electron/security/ipc-guard.cjs`, `scripts/tests/agent-window.test.cjs`, `src/App.tsx`, `src/components/AIAssistant.tsx`, `src/components/AgentWindow.tsx`, `src/i18n/uiTextAgentWin.ts`, `src/main.tsx`, `src/style.css`, `src/types.ts`, `src/AgentApp.tsx` … (+2)
- Belge (6): `AGENT.md`, `CHANGELOG.md`, `docs/brain/DECISIONS.md`, `docs/brain/actions/ai-assistant.md`, `docs/wiki/AI-Assistant.md`, `docs/wiki/Yapay-Zeka-Asistani.md`
- Durum: ✓ belgelendi

## 07.12.2026 13:43 · auto/20261207-092529
<!-- sig:c2NyaXB0cy90ZXN0cy9hZ2VudC13aW5kb3cudGVz -->
- Alan: [[actions/testing|testing]], [[actions/ui-design|ui-design]], [[actions/ai-assistant|ai-assistant]], [[actions/i18n|i18n]], [[actions/motion|motion]]
- Kod (7): `scripts/tests/agent-window.test.cjs`, `src/App.tsx`, `src/components/AIAssistant.tsx`, `src/components/AgentWindow.tsx`, `src/i18n/uiTextAgentWin.ts`, `src/services/aiClient.ts`, `src/style.css`
- Belge (3): `AGENT.md`, `CHANGELOG.md`, `docs/brain/actions/ai-assistant.md`
- Durum: ✓ belgelendi

## 07.12.2026 13:39 · auto/20261207-092529
<!-- sig:c3JjL0FwcC50c3gsc3JjL2kxOG4vdWlUZXh0QWdl -->
- Alan: [[actions/ui-design|ui-design]], [[actions/i18n|i18n]], [[actions/motion|motion]]
- Kod (3): `src/App.tsx`, `src/i18n/uiTextAgentWin.ts`, `src/style.css`
- Belge (3): `AGENT.md`, `CHANGELOG.md`, `docs/brain/actions/ai-assistant.md`
- Durum: ✓ belgelendi

## 07.12.2026 13:34 · auto/20261207-092529
<!-- sig:ZWxlY3Ryb24vYWkvYWkuY2pzLHNjcmlwdHMvdGVz -->
- Alan: [[actions/ai-assistant|ai-assistant]], [[actions/testing|testing]], [[actions/ui-design|ui-design]], [[actions/i18n|i18n]], [[actions/motion|motion]]
- Kod (9): `electron/ai/ai.cjs`, `scripts/tests/layout-menu.test.cjs`, `src/App.tsx`, `src/components/AIAssistant.tsx`, `src/i18n/uiText.ts`, `src/style.css`, `scripts/tests/agent-window.test.cjs`, `src/components/AgentWindow.tsx`, `src/i18n/uiTextAgentWin.ts`
- Belge (6): `AGENT.md`, `CHANGELOG.md`, `docs/brain/DECISIONS.md`, `docs/brain/actions/ai-assistant.md`, `docs/wiki/AI-Assistant.md`, `docs/wiki/Yapay-Zeka-Asistani.md`
- Durum: ✓ belgelendi
