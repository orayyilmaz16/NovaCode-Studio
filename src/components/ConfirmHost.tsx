import { useEffect } from 'react';
import { useConfirm } from './ConfirmDialog';
import { setConfirmHandler } from '../services/confirmBridge';

// Görünmez köprü kökü: servis dosyalarının (tasks, testRunStore, useDevContainer, fileOps…) onay isteklerini ortak ConfirmDialog ile gösterir.
export function ConfirmHost() {
  const { confirm, dialog } = useConfirm();
  useEffect(() => setConfirmHandler(confirm), [confirm]);
  return <>{dialog}</>;
}

export default ConfirmHost;
