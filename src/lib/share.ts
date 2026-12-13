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
 * Fit a captured slide into a 1080 × 1920 Instagram story canvas.
 * The slide keeps its own proportions, sits at the top (its own top padding already clears
 * Instagram's header), and the space around it is filled with the slide's background colour,
 * leaving the bottom ~8% clear for Instagram's reply bar.
 */
export async function toStory(slide: Blob, background: string, W = 1080, H = 1920): Promise<Blob> {
  const img = await createImageBitmap(slide);
  const safeBottom = Math.round(H * 0.08);
  const scale = Math.min(W / img.width, (H - safeBottom) / img.height);
  const w = Math.round(img.width * scale), h = Math.round(img.height * scale);
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, W, H);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, Math.round((W - w) / 2), 0, w, h);
  img.close();
  return new Promise((res, rej) => canvas.toBlob(b => (b ? res(b) : rej(new Error('Could not make the image'))), 'image/png'));
}
