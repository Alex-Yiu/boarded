import { AnimatePresence, motion } from 'framer-motion';
import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Icon, Toast } from './components/ui';
import { downloadBlob, exportBackup } from './lib/backup';
import { parseBcbp } from './lib/bcbp';
import { db, getMeta, setMeta } from './lib/db';
import { draftsFromPass, type Draft } from './lib/draft';
import { randomSampleBcbp } from './lib/sample';
import { BADGES, earnedBadges } from './lib/stats';
import type { Stub } from './lib/types';
import { Sticker } from './stickers/Sticker';
import { Collection } from './screens/Collection';
import { Detail } from './screens/Detail';
import { NewStub } from './screens/NewStub';
import { Scan } from './screens/Scan';
import { Stats } from './screens/Stats';
import { Welcome } from './screens/Welcome';
import { Boot } from './components/Boot';
import { Privacy } from './screens/Privacy';
import { Wrap } from './screens/Wrap';
import { saveTravelerParts, useTraveler } from './lib/name';
import { groupTrips, useAutoTrips, useTripEdits, type Group } from './lib/trips';
import { yearOf } from './lib/stats';

type Route =
  | { name: 'welcome' } | { name: 'collection' } | { name: 'scan' }
  | { name: 'new'; drafts: Draft[]; editing?: boolean }
  | { name: 'detail'; id: string } | { name: 'stats' } | { name: 'privacy' };

const BACKUP_EVERY_MS = 21 * 86400000;

export default function App() {
  const stubs = useLiveQuery(() => db.stubs.toArray(), []);
  const badges = useLiveQuery(() => db.badges.toArray(), []) ?? [];
  const onboarded = useLiveQuery(() => getMeta<boolean>('onboarded'), [], 'loading' as const);
  const { name: travelerName, friendly: friendlyName, showOnShares } = useTraveler();
  const lastBackup = useLiveQuery(() => getMeta<number>('lastBackupAt'), []);
  const tripEdits = useTripEdits();
  const autoTrips = useAutoTrips();
  const [stack, setStack] = useState<Route[]>([{ name: 'collection' }]);
  const [year, setYear] = useState(new Date().getFullYear());
  const [statsYear, setStatsYear] = useState<number | 'all'>(new Date().getFullYear());
  const [wrapYear, setWrapYear] = useState<number | null>(null);
  const [welcomePrivacy, setWelcomePrivacy] = useState(false);
  // Preview builds only: always open on the welcome screen so it can be checked even with stubs saved.
  const [peekWelcome, setPeekWelcome] = useState(import.meta.env.MODE === 'single');
  const [toast, setToast] = useState<{ id: number; text: React.ReactNode; icon?: React.ReactNode } | null>(null);
  const toastTimer = useRef<number>(undefined);

  const route = stack[stack.length - 1];
  const push = (r: Route) => { setStack(s => [...s, r]); window.scrollTo({ top: 0 }); };
  const back = () => { setStack(s => (s.length > 1 ? s.slice(0, -1) : [{ name: 'collection' }])); window.scrollTo({ top: 0 }); };
  const reset = (r: Route) => { setStack([{ name: 'collection' }, ...(r.name === 'collection' ? [] : [r])]); window.scrollTo({ top: 0 }); };

  const notify = (text: React.ReactNode, icon?: React.ReactNode, ms = 2600) => {
    clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), text, icon });
    toastTimer.current = window.setTimeout(() => setToast(null), ms);
  };

  // Unlock badges (and their rare stickers) as the collection grows.
  useEffect(() => {
    if (!stubs) return;
    const have = new Set(badges.map(b => b.id));
    const fresh = earnedBadges(stubs).filter(b => !have.has(b.id));
    if (!fresh.length) return;
    db.badges.bulkPut(fresh.map(b => ({ id: b.id, unlockedAt: Date.now() })));
    const b = fresh[fresh.length - 1];
    notify(<span>Badge unlocked: <b>{b.title}</b>{b.sticker ? ' + rare sticker!' : ''}</span>,
      b.sticker ? <Sticker id={b.sticker} size={44} /> : undefined, 4200);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stubs, badges.length]);

  const serials = useMemo(() => {
    const m = new Map<string, number>();
    [...(stubs ?? [])].sort((a, b) => a.date.localeCompare(b.date) || a.createdAt - b.createdAt).forEach((s, i) => m.set(s.id, i + 1));
    return m;
  }, [stubs]);

  const unlockedRare = BADGES.filter(b => b.sticker && badges.some(x => x.id === b.id)).map(b => b.sticker!);

  if (!stubs || onboarded === 'loading') return <Boot />;

  const startSample = async (n = { first: '', last: '' }) => {
    const drafts = draftsFromPass(parseBcbp(await randomSampleBcbp()), 'sample'); // load first, so a slow or failed load leaves the welcome screen as is
    setPeekWelcome(false);
    if (n.first.trim() || n.last.trim()) saveTravelerParts(n.first, n.last);
    setMeta('onboarded', true);
    reset({ name: 'new', drafts });
  };

  if (peekWelcome || (!onboarded && !stubs.length)) {
    if (welcomePrivacy) return <div className="app"><Privacy onBack={() => { setWelcomePrivacy(false); window.scrollTo({ top: 0 }); }} /></div>;
    return <div className="app">
      {peekWelcome && stubs.length > 0 && (
        <div className="peek-bar">
          <PreviewReset count={stubs.length} />
          <button className="peek-skip" onClick={() => setPeekWelcome(false)}>Skip to my stubs →</button>
        </div>
      )}
      <Welcome onPrivacy={() => { setWelcomePrivacy(true); window.scrollTo({ top: 0 }); }} onScan={n => { setPeekWelcome(false); if (n.first.trim() || n.last.trim()) saveTravelerParts(n.first, n.last); setMeta('onboarded', true); reset({ name: 'scan' }); }} onSample={startSample} />
    </div>;
  }

  const backupDue = stubs.length >= 3 && Date.now() - (lastBackup ?? 0) > BACKUP_EVERY_MS;
  const current = route.name === 'detail' ? stubs.find(s => s.id === route.id) : undefined;
  // The trip this stub is in, or the flights either side of it (to make a trip with).
  const tripCtx = (() => {
    if (!current) return {};
    const groups = groupTrips(stubs.filter(s => yearOf(s) === yearOf(current)), tripEdits, autoTrips);
    const i = groups.findIndex(g => g.kind === 'trip' ? g.trip.stubs.includes(current) : g.stub === current);
    const g = groups[i];
    if (g?.kind === 'trip') return { trip: g.trip };
    const edge = (x?: Group, last = false) => !x ? undefined : x.kind === 'trip' ? x.trip.stubs[last ? x.trip.stubs.length - 1 : 0] : x.stub;
    return { prev: edge(groups[i - 1], true), next: edge(groups[i + 1]) };
  })();

  return (
    <div className="app">
      <AnimatePresence mode="wait">
        <motion.div key={stack.length + route.name} initial={{ opacity: 0, x: 36 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ type: 'spring', stiffness: 320, damping: 32, mass: .8 }}>
          {route.name === 'collection' && (
            <Collection stubs={stubs} serials={serials} travelerName={travelerName} year={year} setYear={setYear}
              onOpen={id => push({ name: 'detail', id })} onStats={() => push({ name: 'stats' })}
              onWrap={y => setWrapYear(y)} backupDue={backupDue}
              onBackup={async () => { downloadBlob(await exportBackup(), `boarded-backup-${new Date().toISOString().slice(0, 10)}.json`); notify('Backup saved'); }} />
          )}
          {route.name === 'scan' && <Scan onBack={back} onDrafts={drafts => setStack(s => [...s.slice(0, -1), { name: 'new', drafts }])} />}
          {route.name === 'new' && (
            <NewStub drafts={route.drafts} editing={route.editing} unlockedRare={unlockedRare} travelerName={travelerName} onCancel={back}
              onDone={ids => {
                if (route.editing) { back(); notify('Saved'); return; }
                const first = ids[0] && (stubs.find(s => s.id === ids[0]) as Stub | undefined);
                const y = +(route.drafts[route.drafts.length - 1].date.slice(0, 4));
                setYear(first ? +first.date.slice(0, 4) : y);
                reset({ name: 'collection' });
                notify(ids.length > 1 ? `${ids.length} stubs added` : 'Added to your collection');
              }} />
          )}
          {route.name === 'detail' && current && (
            <Detail stub={current} trip={tripCtx.trip} prevFlight={tripCtx.prev} nextFlight={tripCtx.next} serial={serials.get(current.id)} travelerName={travelerName} showNameOnShares={showOnShares} onBack={back} notify={notify}
              onEdit={() => push({ name: 'new', drafts: [{ ...current }], editing: true })} />
          )}
          {route.name === 'detail' && !current && <div className="empty"><p>That stub is gone.</p><button className="btn" onClick={back}>Back</button></div>}
          {route.name === 'privacy' && <Privacy onBack={back} />}
          {route.name === 'stats' && (
            <Stats onPrivacy={() => push({ name: 'privacy' })} stubs={stubs} badges={badges} travelerName={travelerName} showNameOnShares={showOnShares} year={statsYear} setYear={setStatsYear} onBack={back} onWrap={y => setWrapYear(y)} notify={notify} />
          )}
        </motion.div>
      </AnimatePresence>

      {route.name === 'collection' && (
        <div className="fab-bar">
          <motion.button className="btn" onClick={() => push({ name: 'scan' })} whileTap={{ scale: 0.95 }}>
            <Icon name="scan" size={24} /> Scan a pass
          </motion.button>
        </div>
      )}

      <AnimatePresence>
        {wrapYear !== null && (
          <motion.div key="wrap" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ position: 'fixed', inset: 0, zIndex: 80 }}>
            <Wrap stubs={stubs} year={wrapYear} travelerName={travelerName} friendlyName={friendlyName} showNameOnShares={showOnShares} onClose={() => setWrapYear(null)} notify={notify} />
          </motion.div>
        )}
      </AnimatePresence>
      <Toast toast={toast} />
    </div>
  );
}

/** Preview builds only: erase everything saved in this browser and start over. Asks twice. */
function PreviewReset({ count }: { count: number }) {
  const [sure, setSure] = useState(false);
  useEffect(() => { if (!sure) return; const t = setTimeout(() => setSure(false), 4000); return () => clearTimeout(t); }, [sure]);
  return (
    <button className={`peek-skip ${sure ? 'danger' : ''}`} onClick={async () => {
      if (!sure) { setSure(true); return; }
      await Promise.all(db.tables.map(t => t.clear()));
      location.reload();
    }}>{sure ? `Tap again to erase ${count} stub${count > 1 ? 's' : ''}` : 'Start fresh'}</button>
  );
}
