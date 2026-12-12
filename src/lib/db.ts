import Dexie, { type EntityTable } from 'dexie';
import type { Badge, Meta, Stub } from './types';

export const db = new Dexie('boarded') as Dexie & {
  stubs: EntityTable<Stub, 'id'>;
  badges: EntityTable<Badge, 'id'>;
  meta: EntityTable<Meta, 'key'>;
};

db.version(1).stores({
  stubs: 'id, date, createdAt',
  badges: 'id',
  meta: 'key',
});

export const APP_VERSION = '1.0.0';

export async function getMeta<T>(key: string): Promise<T | undefined> {
  return (await db.meta.get(key))?.value as T | undefined;
}
export async function setMeta(key: string, value: unknown) {
  await db.meta.put({ key, value });
}

export function newId(): string {
  return crypto.randomUUID?.() ?? `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`;
}
