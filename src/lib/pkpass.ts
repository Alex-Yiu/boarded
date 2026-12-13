// Apple Wallet passes (.pkpass) are zip files. The boarding-pass barcode is stored as text in
// pass.json, so we can read it directly: no image decoding, and it works every time.
// Uses the browser's built-in DecompressionStream, so this adds no library to the app.

export class PassFileError extends Error {}

export function isWalletFile(f: File) {
  return /\.pkpass(es)?$/i.test(f.name) || /pkpass/i.test(f.type);
}

/** Returns the barcode text of each boarding pass in a .pkpass (or .pkpasses bundle). */
export async function readWalletFile(f: Blob): Promise<string[]> {
  const files = unzipIndex(new Uint8Array(await f.arrayBuffer()));
  const pass = files.get('pass.json');
  if (pass) return [barcodeFromPassJson(await pass())];
  // A .pkpasses bundle is a zip of .pkpass files (one per flight).
  const inner = [...files.keys()].filter(n => /\.pkpass$/i.test(n)).sort();
  if (!inner.length) throw new PassFileError("That file isn't an Apple Wallet pass.");
  const out: string[] = [];
  for (const name of inner) out.push(...(await readWalletFile(new Blob([(await files.get(name)!()).slice()]))));
  return out;
}

function barcodeFromPassJson(bytes: Uint8Array): string {
  let json: { barcodes?: { message?: string }[]; barcode?: { message?: string } };
  try { json = JSON.parse(new TextDecoder().decode(bytes).replace(/^﻿/, '')); }
  catch { throw new PassFileError("Couldn't read that Wallet pass."); }
  const msg = json.barcodes?.find(b => b.message)?.message ?? json.barcode?.message;
  if (!msg) throw new PassFileError("This Wallet pass has no barcode to read.");
  return msg;
}

/* ---------- minimal zip reader (central directory + stored/deflate entries) ---------- */
function unzipIndex(buf: Uint8Array): Map<string, () => Promise<Uint8Array>> {
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) {
    if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new PassFileError("That file isn't an Apple Wallet pass.");
  const count = dv.getUint16(eocd + 10, true);
  let p = dv.getUint32(eocd + 16, true);
  const out = new Map<string, () => Promise<Uint8Array>>();
  const dec = new TextDecoder();
  for (let n = 0; n < count; n++) {
    if (dv.getUint32(p, true) !== 0x02014b50) break;
    const method = dv.getUint16(p + 10, true);
    const size = dv.getUint32(p + 20, true);
    const nameLen = dv.getUint16(p + 28, true), extraLen = dv.getUint16(p + 30, true), commentLen = dv.getUint16(p + 32, true);
    const local = dv.getUint32(p + 42, true);
    const name = dec.decode(buf.subarray(p + 46, p + 46 + nameLen));
    p += 46 + nameLen + extraLen + commentLen;
    const start = local + 30 + dv.getUint16(local + 26, true) + dv.getUint16(local + 28, true);
    const data = buf.subarray(start, start + size);
    out.set(name, async () => {
      if (method === 0) return data;
      if (method !== 8) throw new PassFileError("Couldn't open that Wallet pass.");
      if (typeof DecompressionStream === 'undefined') throw new PassFileError('This browser is too old to open Wallet passes. Upload a screenshot of the pass instead.');
      const stream = new Blob([data.slice()]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      return new Uint8Array(await new Response(stream).arrayBuffer());
    });
  }
  return out;
}
