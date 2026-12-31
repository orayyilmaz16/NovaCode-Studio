// App.tsx bölündü (F: büyük dosya bölme): kaynak metni arayan testler App.tsx + ayrılan parçaları birlikte okur.
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..', '..');
const PARTS = ['src/App.tsx', 'src/services/useAppSettings.ts', 'src/services/useLastCommit.ts', 'src/services/useRecentFolders.ts', 'src/services/useAgentWindowBridge.ts', 'src/components/AppStatusBar.tsx', 'src/components/AppFloatingPanels.tsx', 'src/components/AppHeader.tsx', 'src/components/AppOverlays.tsx', 'src/components/AppEditorColumn.tsx', 'src/components/AppSidebar.tsx', 'src/components/AppRightPanels.tsx', 'src/services/useAppEffects.ts'];
const appSource = () => PARTS.map((p) => fs.readFileSync(path.join(root, p), 'utf8')).join('\n');
/** Yalnız App.tsx'in kendi satır sayısı (bölünen parçalar hariç): boyut bütçesi testleri için. */
const appLines = () => fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8').split(/\r?\n/).length;
module.exports = { appSource, appLines, PARTS };
