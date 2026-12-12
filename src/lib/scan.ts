// Barcode reading with ZXing (C++ build, compiled to WebAssembly). Runs entirely in the browser.
import { prepareZXingModule, readBarcodes, type ReaderOptions } from 'zxing-wasm/reader';
import wasmUrl from 'zxing-wasm/reader/zxing_reader.wasm?url';

let ready: Promise<unknown> | null = null;
function init() {
  ready ??= prepareZXingModule({
    overrides: { locateFile: (path: string, prefix: string) => (path.endsWith('.wasm') ? wasmUrl : prefix + path) },
    fireImmediately: true,
  });
  return ready;
}

const OPTIONS: ReaderOptions = {
  formats: ['PDF417', 'Aztec', 'QRCode', 'DataMatrix'],
  tryHarder: true,
  tryRotate: true,
  tryInvert: true,
  tryDownscale: true,
  maxNumberOfSymbols: 1,
};

/** Returns the raw text of the first boarding-pass-like barcode, or null. */
export async function readImage(input: Blob | ImageData): Promise<string | null> {
  await init();
  const results = await readBarcodes(input, OPTIONS);
  const hit = results.find(r => r.isValid && r.text.startsWith('M')) ?? results.find(r => r.isValid);
  return hit?.text ?? null;
}

/** For small screenshots: try again at 2× size, which helps dense PDF417 codes. */
export async function readImageFile(file: Blob): Promise<string | null> {
  const first = await readImage(file);
  if (first) return first;
  const bmp = await createImageBitmap(file);
  const c = document.createElement('canvas');
  c.width = bmp.width * 2; c.height = bmp.height * 2;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close();
  return readImage(ctx.getImageData(0, 0, c.width, c.height));
}

export { init as warmUpScanner };
