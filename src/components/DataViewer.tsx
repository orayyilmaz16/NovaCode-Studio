import React from 'react';
import { CsvView } from './CsvView';
import { ImageView } from './ImageView';
import { JsonStreamView } from './JsonStreamView';
import { JsonTreeView } from './JsonTreeView';
import { OpenApiView } from './OpenApiView';
import { MAX_JSON_BYTES } from '../services/jsonTree';
import type { ViewerKind } from '../services/viewerKind';

/** CSV/TSV ızgarası, JSON ağacı ve görsel görüntüleyicinin tek giriş noktası (EditorArea'dan tembel yüklenir). Hepsi salt okunur.
 *  JSON: ≥5 MB dosya (stream) ya da 2 MB'ı aşan metin için diskteki dosya akışla dizinlenir (JsonStreamView; ana süreç json:open/children). */
export const DataViewer: React.FC<{ kind: ViewerKind; name: string; text?: string; file?: string; onClose?: () => void; stream?: boolean; images?: { name: string; path: string }[] }> = ({ kind, name, text = '', file, onClose, stream, images }) => {
  const close = onClose ?? (() => undefined);
  if (kind === 'openapi') return <OpenApiView text={text} name={name} onClose={close} />;
  if (kind === 'csv') return <CsvView text={text} name={name} onClose={close} />;
  if (kind === 'json') return file && (stream || text.length > MAX_JSON_BYTES) ? <JsonStreamView file={file} name={name} onClose={close} /> : <JsonTreeView text={text} name={name} onClose={close} />;
  if (kind === 'svg') return <ImageView name={name} svgText={text} file={file} onClose={onClose} images={images} />;
  return <ImageView name={name} file={file} images={images} />;
};
