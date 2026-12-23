import React from 'react';
import { CsvView } from './CsvView';
import { ImageView } from './ImageView';
import { JsonTreeView } from './JsonTreeView';
import type { ViewerKind } from '../services/viewerKind';

/** CSV/TSV ızgarası, JSON ağacı ve görsel görüntüleyicinin tek giriş noktası (EditorArea'dan tembel yüklenir). Hepsi salt okunur. */
export const DataViewer: React.FC<{ kind: ViewerKind; name: string; text?: string; file?: string; onClose?: () => void }> = ({ kind, name, text = '', file, onClose }) => {
  if (kind === 'csv') return <CsvView text={text} name={name} onClose={onClose ?? (() => undefined)} />;
  if (kind === 'json') return <JsonTreeView text={text} name={name} onClose={onClose ?? (() => undefined)} />;
  if (kind === 'svg') return <ImageView name={name} svgText={text} onClose={onClose} />;
  return <ImageView name={name} file={file} />;
};
