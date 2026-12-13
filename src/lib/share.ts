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

/**
 * Put a captured slide onto an exact 1080 × 1920 story canvas, filling it edge to edge.
 * The slide is laid out at 9:16 before capture, so this only scales it (and trims a stray pixel).
 */
export async function toStory(slide: Blob, background: string, W = 1080, H = 1920): Promise<Blob> {
  const img = await createImageBitmap(slide);
  const scale = Math.max(W / img.width, H / img.height);
  const w = Math.round(img.width * scale), h = Math.round(img.height * scale);
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, W, H);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, Math.round((W - w) / 2), Math.round((H - h) / 2), w, h);
  img.close();
  return new Promise((res, rej) => canvas.toBlob(b => (b ? res(b) : rej(new Error('Could not make the image'))), 'image/png'));
}
