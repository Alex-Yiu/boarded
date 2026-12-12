// End-to-end barcode test: draw a real PDF417 code, read it back with ZXing, parse it.
import { describe, expect, it } from 'vitest';
import bwipjs from 'bwip-js/node';
import { prepareZXingModule, readBarcodes } from 'zxing-wasm/reader';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { parseBcbp } from './bcbp';
import { makeBcbp } from './sample';

const require = createRequire(import.meta.url);

describe('PDF417 boarding pass', () => {
  it('reads and parses a generated pass', async () => {
    const wasm = readFileSync(require.resolve('zxing-wasm/reader/zxing_reader.wasm'));
    await prepareZXingModule({ overrides: { wasmBinary: wasm.buffer.slice(wasm.byteOffset, wasm.byteOffset + wasm.byteLength) as ArrayBuffer }, fireImmediately: true });
    const text = makeBcbp({ from: 'BXU', to: 'MNL', carrier: '5J', flight: '788', julian: 45, compartment: 'Y', seat: '23F' });
    const png = await bwipjs.toBuffer({ bcid: 'pdf417', text, scale: 3, height: 10, columns: 6, paddingwidth: 20, paddingheight: 20, backgroundcolor: 'FFFFFF' });
    const [hit] = await readBarcodes(new Uint8Array(png), { formats: ['PDF417'], tryHarder: true });
    expect(hit?.text).toBe(text);
    expect(parseBcbp(hit.text).legs[0]).toMatchObject({ from: 'BXU', to: 'MNL', seat: '23F' });
  });
});
