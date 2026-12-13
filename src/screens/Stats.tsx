import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Count, TopBar } from '../components/ui';
import { MAX_PART, saveShowOnShares, saveTravelerParts, useTraveler } from '../lib/name';
import { saveAutoTrips, useAutoTrips } from '../lib/trips';
import { downloadBlob, exportBackup, importBackup } from '../lib/backup';
import { EARTH_CIRCUMFERENCE_KM } from '../lib/geo';
import { BADGES, totals, yearOf } from '../lib/stats';
import type { Badge, Stub } from '../lib/types';
import { Sticker } from '../stickers/Sticker';
import { wrapOpen } from './Collection';

export function Stats({ stubs, badges, year, setYear, onBack, onWrap, notify, onPrivacy, showNameOnShares }: {
  travelerName: string; showNameOnShares: boolean;
  stubs: Stub[]; badges: Badge[]; year: number | 'all'; setYear: (y: number | 'all') => void;
  onBack: () => void; onWrap: (y: number) => void; notify: (t: string) => void; onPrivacy: () => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const autoTrips = useAutoTrips();
  const [busy, setBusy] = useState(false);
  const now = new Date();
  const years = [...new Set([now.getFullYear(), ...stubs.map(yearOf)])].sort((a, b) => b - a);
  const list = year === 'all' ? stubs : stubs.filter(s => yearOf(s) === year);
  const t = totals(list);
  const unlocked = new Map(badges.map(b => [b.id, b.unlockedAt]));

  return (
    <div>
      <TopBar title="Stats & badges" onBack={onBack} />
      <div className="tabs" style={{ marginBottom: 18 }}>
        {[...years, 'all' as const].map(y => <button key={y} className={`tab ${y === year ? 'on' : ''}`} onClick={() => setYear(y)}>{y === 'all' ? 'ALL' : y}{y === year && <motion.span layoutId="stats-u" className="tab-u" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}</button>)}
      </div>

      <div className="tiles">
        <div className="tile red"><div className="n"><Count to={t.flights} /></div><div className="l">Flights</div></div>
        <div className="tile yellow"><div className="n"><Count to={t.km} /></div><div className="l">km flown (about)</div></div>
        <div className="tile"><div className="n"><Count to={t.airports.length} /></div><div className="l">Airports</div></div>
        <div className="tile"><div className="n"><Count to={t.countries.length} /></div><div className="l">Countries</div></div>
      </div>
      <p className="hint" style={{ margin: '10px 4px 0' }}>
        That's {((t.km / EARTH_CIRCUMFERENCE_KM) * 100).toFixed(t.km < 4000 ? 1 : 0)}% of the way around the Earth. Distances are straight lines between airports, so the real number is a little higher.
      </p>

      {year !== 'all' && (
        <button className="btn block" style={{ marginTop: 22 }} disabled={!wrapOpen(year) || !list.length} onClick={() => onWrap(year)}>
          Open your {year} Travel Wrap
        </button>
      )}
      {year !== 'all' && !wrapOpen(year) && <p className="hint" style={{ textAlign: 'center' }}>Your {year} Wrap opens on 1 December.</p>}
      {year !== 'all' && wrapOpen(year) && !list.length && <p className="hint" style={{ textAlign: 'center' }}>Add a flight from {year} to get a Wrap.</p>}

      <div className="section-title"><h2 className="h2">Badges</h2><span className="eyebrow">{unlocked.size}/{BADGES.length}</span></div>
      <div className="badges">
        {BADGES.map(b => {
          const on = unlocked.has(b.id);
          return (
            <div key={b.id} className={`badge ${on ? '' : 'locked'}`}>
              <div className="ico">{b.sticker ? <Sticker id={b.sticker} size={50} style={on ? undefined : { filter: 'grayscale(1)' }} /> : <span className="medal">{b.short}</span>}</div>
              <div><div className="t">{b.title}</div><div className="d">{b.description}{b.sticker ? ' · rare sticker' : ''}</div></div>
            </div>
          );
        })}
      </div>

      <div className="section-title"><h2 className="h2">Your name</h2></div>
      <div className="card" style={{ display: 'grid', gap: 14 }}>
        <NameFields notify={notify} />
        <label className="switch">
          <input type="checkbox" checked={showNameOnShares} onChange={e => saveShowOnShares(e.target.checked)} />
          <span><b>Show my name on shared images</b><br /><span className="hint">Off: shared stubs and your Wrap card stay anonymous.</span></span>
        </label>
      </div>

      <div className="section-title"><h2 className="h2">Trips</h2></div>
      <div className="card">
        <label className="switch">
          <input type="checkbox" checked={autoTrips} onChange={e => saveAutoTrips(e.target.checked)} />
          <span><b>Group flights into trips automatically</b><br /><span className="hint">Connecting flights stack into one trip, like Manila → Tokyo → Seoul → Manila. Off: only trips you make yourself.</span></span>
        </label>
      </div>

      <div className="section-title"><h2 className="h2">Backup</h2></div>
      <div className="card" style={{ display: 'grid', gap: 12 }}>
        <p style={{ margin: 0, fontSize: 15, color: 'var(--ink-2)' }}>Everything lives on this phone only. Save one backup file to move your collection to a new phone, or keep it safe if the browser is cleared.</p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button className="btn small" disabled={busy || !stubs.length} onClick={async () => {
            setBusy(true);
            downloadBlob(await exportBackup(), `boarded-backup-${new Date().toISOString().slice(0, 10)}.json`);
            setBusy(false); notify('Backup saved');
          }}>Save backup file</button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={async e => {
            const f = e.target.files?.[0]; if (!f) return;
            try { const n = await importBackup(f); notify(`Restored ${n} stub${n === 1 ? '' : 's'}`); }
            catch (err) { notify((err as Error).message); }
            e.target.value = '';
          }} />
          <button className="btn small secondary" onClick={() => fileRef.current?.click()}>Restore from file</button>
        </div>
      </div>

      <div style={{ textAlign: 'center', marginTop: 30 }}>
        <button className="link" onClick={onPrivacy}>Privacy</button>
        <p className="hint" style={{ margin: '4px 0 0' }}>Boarded v1 · No accounts, no server, no tracking.<br />Airport data: OurAirports (public domain).</p>
      </div>
    </div>
  );
}

function NameFields({ notify }: { notify: (t: string) => void }) {
  const { first, last, name } = useTraveler();
  const save = (f: string, l: string) => {
    if (f.trim() === first && l.trim() === last) return;
    saveTravelerParts(f, l); notify(f.trim() || l.trim() ? 'Name saved' : 'Name removed');
  };
  return (
    <div className="field">
      <label>Printed on your stubs</label>
      <div className="grid2" key={`${first}|${last}`}>
        <input className="input code" aria-label="First name" defaultValue={first} maxLength={MAX_PART} placeholder="First name"
          onBlur={e => save(e.target.value, last)} />
        <input className="input code" aria-label="Last name" defaultValue={last} maxLength={MAX_PART} placeholder="Last name"
          onBlur={e => save(first, e.target.value)} />
      </div>
      <div className="hint">{name ? <>Prints as <b style={{ fontFamily: 'var(--f-display)', fontWeight: 800, letterSpacing: '.03em', color: 'var(--ink)' }}>{name}</b>, airline style. </> : null}You type this yourself. The name in the barcode is never read or kept.</div>
    </div>
  );
}
