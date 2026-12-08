import { Blocks, Bot, LayoutGrid, PlugZap, Puzzle, ScrollText, Shapes, Sparkles, TerminalSquare, Timer, Webhook, Wrench, type LucideIcon } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAgentWin';
import '../i18n/uiTextCustom';
import type { CustFileKind } from '../services/customizations';

export type Cat = 'overview' | CustFileKind | 'hooks' | 'tools' | 'mcp' | 'plugins' | 'extensions' | 'canvases' | 'automations';

/** Özelleştirme türleri (genel bakış hariç): hem pencere hem sol şeritteki "Daha fazla" listesi bunu kullanır. */
export const CATS: { k: Cat; Icon: LucideIcon; label: () => string; where?: string }[] = [
  { k: 'overview', Icon: LayoutGrid, label: () => t('agentWinOverview') },
  { k: 'agents', Icon: Bot, label: () => t('czAgents'), where: '.claude/agents, .github/agents' },
  { k: 'skills', Icon: Sparkles, label: () => t('czSkills'), where: '.claude/skills/<ad>/SKILL.md' },
  { k: 'commands', Icon: TerminalSquare, label: () => t('czCommands'), where: '.claude/commands, .github/prompts' },
  { k: 'instructions', Icon: ScrollText, label: () => t('czInstr'), where: 'CLAUDE.md, AGENTS.md, .github/instructions' },
  { k: 'hooks', Icon: Webhook, label: () => t('czHooks'), where: '.claude/settings.json' },
  { k: 'tools', Icon: Wrench, label: () => t('czTools') },
  { k: 'mcp', Icon: PlugZap, label: () => t('czMcp') },
  { k: 'plugins', Icon: Puzzle, label: () => t('agentWinPlugins') },
  { k: 'extensions', Icon: Blocks, label: () => t('czExt') },
  { k: 'canvases', Icon: Shapes, label: () => t('czCanvas'), where: '*.canvas' },
  { k: 'automations', Icon: Timer, label: () => t('agentWinAutomations') },
];
