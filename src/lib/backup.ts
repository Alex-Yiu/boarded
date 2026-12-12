import { APP_VERSION, db, getMeta, setMeta } from './db';
import { blobToDataURL, dataURLToBlob } from './photo';
import type { Stub } from './types';

interface BackupFile {
  app: 'boarded'; version: string; exportedAt: string;
  stubs: (Omit<Stub, 'photo'> & { photo?: string })[];
  badges: { id: string; unlockedAt: number }[];
  settings?: { travelerName?: string; showNameOnShares?: boolean };
}

export async function exportBackup(): Promise<Blob> {
  const stubs = await db.stubs.toArray();
  const out: BackupFile = {
    app: 'boarded', version: APP_VERSION, exportedAt: new Date().toISOString(),
    stubs: await Promise.all(stubs.map(async s => ({ ...s, photo: s.photo ? await blobToDataURL(s.photo) : undefined }))),
    badges: await db.badges.toArray(),
    settings: { travelerName: await getMeta<string>('travelerName'), showNameOnShares: await getMeta<boolean>('showNameOnShares') },
  };
  await setMeta('lastBackupAt', Date.now());
  return new Blob([JSON.stringify(out)], { type: 'application/json' });
}

/** Merges into the current collection; stubs with the same id are replaced. */
export async function importBackup(file: Blob): Promise<number> {
  let data: BackupFile;
  try { data = JSON.parse(await file.text()); } catch { throw new Error('That file is not a Boarded backup.'); }
  if (data?.app !== 'boarded' || !Array.isArray(data.stubs)) throw new Error('That file is not a Boarded backup.');
  const stubs: Stub[] = await Promise.all(data.stubs.map(async s => ({ ...s, photo: s.photo ? await dataURLToBlob(s.photo) : undefined })));
  await db.transaction('rw', db.stubs, db.badges, async () => {
    await db.stubs.bulkPut(stubs);
    await db.badges.bulkPut(data.badges ?? []);
  });
  if (data.settings?.travelerName && !(await getMeta<string>('travelerName'))) await setMeta('travelerName', data.settings.travelerName);
  if (data.settings?.showNameOnShares !== undefined) await setMeta('showNameOnShares', data.settings.showNameOnShares);
  await setMeta('lastBackupAt', Date.now());
  return stubs.length;
}

export function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
