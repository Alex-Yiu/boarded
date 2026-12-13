import { deflateRawSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { parseBcbp } from './bcbp';
import { PassFileError, readWalletFile } from './pkpass';
import { makeBcbp } from './sample';

/** Builds a small zip like Wallet's: one entry per file, deflated or stored. */
function zip(files: Record<string, Uint8Array>, deflate = true): Uint8Array {
  const enc = new TextEncoder();
  const locals: Uint8Array[] = [], centrals: Uint8Array[] = [];
  let offset = 0;
  for (const [name, raw] of Object.entries(files)) {
    const nm = enc.encode(name);
    const body = deflate ? new Uint8Array(deflateRawSync(raw)) : raw;
    const lh = new DataView(new ArrayBuffer(30));
    lh.setUint32(0, 0x04034b50, true); lh.setUint16(8, deflate ? 8 : 0, true);
    lh.setUint32(18, body.length, true); lh.setUint32(22, raw.length, true); lh.setUint16(26, nm.length, true);
    const ch = new DataView(new ArrayBuffer(46));
    ch.setUint32(0, 0x02014b50, true); ch.setUint16(10, deflate ? 8 : 0, true);
    ch.setUint32(20, body.length, true); ch.setUint32(24, raw.length, true); ch.setUint16(28, nm.length, true); ch.setUint32(42, offset, true);
    locals.push(new Uint8Array(lh.buffer), nm, body); centrals.push(new Uint8Array(ch.buffer), nm);
    offset += 30 + nm.length + body.length;
  }
  const cdSize = centrals.reduce((s, c) => s + c.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, Object.keys(files).length, true); end.setUint16(10, Object.keys(files).length, true);
  end.setUint32(12, cdSize, true); end.setUint32(16, offset, true);
  const parts = [...locals, ...centrals, new Uint8Array(end.buffer)];
  const out = new Uint8Array(parts.reduce((s, p) => s + p.length, 0));
  let p = 0; for (const x of parts) { out.set(x, p); p += x.length; }
  return out;
}

const bcbp = makeBcbp({ from: 'CRK', to: 'ENI', carrier: '5J', flight: '6357', julian: 287, compartment: 'Y', seat: '012A' });
const passJson = (msg: string, legacy = false) => new TextEncoder().encode(JSON.stringify(
  legacy ? { boardingPass: {}, barcode: { message: msg, format: 'PKBarcodeFormatPDF417' } }
    : { boardingPass: {}, barcodes: [{ message: msg, format: 'PKBarcodeFormatQR' }] }));
const icon = new Uint8Array(64).fill(7);

describe('Wallet passes', () => {
  it('reads the boarding-pass barcode from a .pkpass', async () => {
    const [text] = await readWalletFile(new Blob([zip({ 'icon.png': icon, 'pass.json': passJson(bcbp) })]));
    expect(parseBcbp(text).legs[0]).toMatchObject({ from: 'CRK', to: 'ENI' });
  });
  it('handles stored entries and the older single "barcode" field', async () => {
    const [text] = await readWalletFile(new Blob([zip({ 'pass.json': passJson(bcbp, true) }, false)]));
    expect(text).toBe(bcbp);
  });
  it('reads every pass in a .pkpasses bundle', async () => {
    const one = zip({ 'pass.json': passJson(bcbp) });
    const two = zip({ 'pass.json': passJson(bcbp.replace('CRKENI', 'ENICRK')) });
    const texts = await readWalletFile(new Blob([zip({ '1.pkpass': one, '2.pkpass': two }, false)]));
    expect(texts.map(t => parseBcbp(t).legs[0].from)).toEqual(['CRK', 'ENI']);
  });
  it('rejects files that are not passes', async () => {
    await expect(readWalletFile(new Blob(['hello']))).rejects.toBeInstanceOf(PassFileError);
    await expect(readWalletFile(new Blob([zip({ 'a.txt': icon })])) ).rejects.toBeInstanceOf(PassFileError);
  });
});
