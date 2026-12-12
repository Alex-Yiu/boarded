import { toBlob } from 'html-to-image';
import { downloadBlob } from './backup';

export async function nodeToPng(node: HTMLElement, pixelRatio = 3): Promise<Blob> {
  // Render twice: the first pass warms up fonts and images inside the SVG snapshot.
  await toBlob(node, { pixelRatio: 1, cacheBust: false });
  const blob = await toBlob(node, { pixelRatio, cacheBust: false });
  if (!blob) throw new Error('Could not make the image');
  return blob;
}

export async function shareOrDownload(blob: Blob, filename: string, text: string) {
  const file = new File([blob], filename, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], text }); return 'shared'; }
    catch (e) { if ((e as DOMException).name === 'AbortError') return 'cancelled'; }
  }
  downloadBlob(blob, filename);
  return 'downloaded';
}
