import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { FlagBand, flagFor } from '../components/Flag';
import { StubFront } from '../components/StubCard';
import { Icon, Sheet } from '../components/ui';
import { getAirport } from '../lib/airports';
import { groupTrips, joinToPrevious, renameTrip, splitBefore, useAutoTrips, useTripEdits, type Group, type Trip } from '../lib/trips';
import { yearOf } from '../lib/stats';
import type { Stub } from '../lib/types';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function wrapOpen(year: number, now = new Date()) {
  return year < now.getFullYear() || (year === now.getFullYear() && now.getMonth() === 11);
}

interface Props {
  stubs: Stub[];
  serials: Map<string, number>;
  travelerName: string;
  year: number;
  setYear: (y: number) => void;
  onOpen: (id: string) => void;
  onStats: () => void;
  onWrap: (y: number) => void;
  backupDue: boolean;
  onBackup: () => void;
}

export function Collection({ stubs, serials, travelerName, year, setYear, onOpen, onStats, onWrap, backupDue, onBackup }: Props) {
  const now = new Date();
  const years = [...new Set([now.getFullYear(), ...stubs.map(yearOf)])].sort((a, b) => b - a);
  const inYear = stubs.filter(s => yearOf(s) === year);
  const edits = useTripEdits();
  const autoTrips = useAutoTrips();
  const [openTrip, setOpenTrip] = useState<string | null>(null);
  const [renaming, setRenaming] = useState<Trip | null>(null);
  // Trips and single flights, oldest first; each trip sits in the month it started. Shown newest first.
  const groups = groupTrips(inYear, edits, autoTrips);
  const firstOf = (g: Group) => g.kind === 'trip' ? g.trip.stubs[0] : g.stub;
  const byMonth = new Map<number, { g: Group; i: number }[]>();
  groups.map((g, i) => ({ g, i })).reverse().forEach(x => { const m = +firstOf(x.g).date.slice(5, 7) - 1; byMonth.set(m, [...(byMonth.get(m) ?? []), x]); });
  const neighbour = (g: Group) => g.kind === 'trip' ? `${g.trip.name} trip` : `${g.stub.from}–${g.stub.to}`;
  // Focus mode: while a trip is open, everything else fades back until you're done with it.
  const focused = openTrip && groups.some(g => g.kind === 'trip' && g.trip.id === openTrip) ? openTrip : null;
  useEffect(() => {
    document.body.classList.toggle('trip-focus', !!focused);
    if (!focused) return;
    const el = document.querySelector(`[data-trip="${focused}"]`);
    const r = el?.getBoundingClientRect();
    if (r && (r.top < 70 || r.top > window.innerHeight * .45)) el!.scrollIntoView({ behavior: 'smooth', block: 'start' });
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpenTrip(null); };
    window.addEventListener('keydown', esc);
    return () => { window.removeEventListener('keydown', esc); document.body.classList.remove('trip-focus'); };
  }, [focused]);
  const flights = (list: { g: Group }[]) => list.reduce((n, { g }) => n + (g.kind === 'trip' ? g.trip.stubs.length : 1), 0);

  return (
    <div className={`coll ${focused ? 'focusing' : ''}`} onClickCapture={e => {
      // Tapping anywhere outside the open trip just closes it.
      if (focused && !(e.target as HTMLElement).closest('.stack-item.trip.open')) { e.stopPropagation(); e.preventDefault(); setOpenTrip(null); }
    }}>
      <div className="topbar">
        <div className="wordmark" style={{ fontSize: 22 }}>Boarded<i>.</i></div>
        <button className="icon-btn" onClick={onStats} aria-label="Stats and badges"><Icon name="chart" /></button>
      </div>

      <div className="tabs" role="tablist">
        {years.map(y => (
          <button key={y} role="tab" aria-selected={y === year} className={`tab ${y === year ? 'on' : ''}`} onClick={() => setYear(y)}>{y}{y === year && <motion.span layoutId="year-u" className="tab-u" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}</button>
        ))}
      </div>

      {inYear.length > 0 && wrapOpen(year, now) && (
        <motion.button className="wrap-banner" onClick={() => onWrap(year)} initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
          <div style={{ flex: 1 }}>
            <div className="t">Your {year} <em>Travel Wrap</em> is ready</div>
            <div className="s">{inYear.length} flight{inYear.length === 1 ? '' : 's'} · tap to open</div>
          </div>
          <span className="go"><Icon name="arrow" size={18} /></span>
        </motion.button>
      )}

      {backupDue && (
        <div className="card nudge">
          <span style={{ flex: 1 }}>Your stubs live only on this phone. Save a backup now and then.</span>
          <button className="btn small secondary" onClick={onBackup}>Back up</button>
        </div>
      )}

      {inYear.length === 0 ? (
        <div className="empty">
          <div className="slot-outline">{year}</div>
          <h2 className="h2">No stubs in {year} yet</h2>
          <p className="muted" style={{ maxWidth: '30ch', margin: '10px auto 0' }}>Scan a paper pass or a screenshot of a mobile one, and it turns into a stub here.</p>
        </div>
      ) : (
        [...byMonth].map(([m, list]) => (
          <motion.section className={`month ${list.some(({ g }) => g.kind === 'trip' && g.trip.id === focused) ? 'has-focus' : ''}`} key={`${year}-${m}`} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: .6, ease: [0.2, 0.8, 0.2, 1] }}>
            <div className="month-label"><span className="m">{MONTHS[m]}</span><span className="n">{flights(list)} FLIGHT{flights(list) > 1 ? 'S' : ''}</span></div>
            <div className="stack">
              {list.map(({ g, i: gi }, i) => g.kind === 'trip' ? (
                <TripStack key={g.trip.id} trip={g.trip} index={i} open={focused === g.trip.id} onDone={() => setOpenTrip(null)}
                  onToggle={() => setOpenTrip(o => o === g.trip.id ? null : g.trip.id)}
                  serials={serials} travelerName={travelerName} onOpen={onOpen} onRename={() => setRenaming(g.trip)}
                  prev={gi > 0 ? neighbour(groups[gi - 1]) : undefined} next={gi < groups.length - 1 ? neighbour(groups[gi + 1]) : undefined}
                  onJoinPrev={async () => { await joinToPrevious(g.trip.id); setOpenTrip(firstOf(groups[gi - 1]).id); }} onJoinNext={() => joinToPrevious(firstOf(groups[gi + 1]).id)} />
              ) : ((s: Stub) => (
                <motion.button key={s.id} className="stack-item" onClick={() => onOpen(s.id)}
                  style={{ zIndex: i, rotate: i % 2 ? 0.5 : -0.5 }}
                  initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.07, type: 'spring', stiffness: 160, damping: 20 }}
                  whileHover={{ y: -10, rotate: 0, transition: { type: 'spring', stiffness: 300, damping: 20 } }} whileTap={{ scale: 0.97 }}>
                  <StubFront stub={s} serial={serials.get(s.id)} name={s.travelerName || travelerName} />
                </motion.button>
              ))(g.stub))}
            </div>
          </motion.section>
        ))
      )}

      <RenameSheet trip={renaming} onClose={() => setRenaming(null)} />
    </div>
  );
}

/* ---------- a trip: one stub with the others peeking out behind it; tap to fan them out ---------- */
function TripStack({ trip, index, open, onDone, onToggle, serials, travelerName, onOpen, onRename, prev, next, onJoinPrev, onJoinNext }: {
  trip: Trip; index: number; open: boolean; onDone: () => void; onToggle: () => void; serials: Map<string, number>; travelerName: string;
  onOpen: (id: string) => void; onRename: () => void; prev?: string; next?: string; onJoinPrev: () => void; onJoinNext: () => void;
}) {
  const [splitting, setSplitting] = useState(false);
  const [cover, ...rest] = trip.stubs;
  const name = (s: Stub) => s.travelerName || travelerName;
  return (
    <motion.div className={`stack-item trip ${open ? 'open' : ''}`} data-trip={trip.id} style={{ zIndex: open ? 50 : index }}
      initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: index * 0.07, type: 'spring', stiffness: 160, damping: 20 }}>
      <button className="trip-head" onClick={() => { setSplitting(false); onToggle(); }} aria-expanded={open}>
        <span className="t">{trip.name}</span>
        <span className="d">{trip.dates} · {trip.stubs.length} flights</span>
        <motion.span className="chev" animate={{ rotate: open ? 180 : 0 }}><Icon name="chevron" size={18} /></motion.span>
      </button>

      {!open ? (
        <motion.button className="trip-cover" onClick={onToggle} whileTap={{ scale: 0.97 }} aria-label={`Open trip: ${trip.name}`}>
          {rest.slice(0, 2).map((s, k) => <Ghost key={s.id} stub={s} depth={k + 1} />).reverse()}
          <StubFront stub={cover} serial={serials.get(cover.id)} name={name(cover)} />
        </motion.button>
      ) : (
        <div className="trip-list">
          {trip.stubs.map((s, k) => (
            <div key={s.id}>
              {k > 0 && splitting && (
                <button className="trip-split" onClick={async () => { await splitBefore(s.id); setSplitting(false); }}>
                  <span /> Split the trip here <span />
                </button>
              )}
              <motion.button className="trip-stub" onClick={() => onOpen(s.id)}
                initial={{ y: -30 * k, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: k * 0.05, type: 'spring', stiffness: 260, damping: 26 }}
                whileTap={{ scale: 0.97 }}>
                <StubFront stub={s} serial={serials.get(s.id)} name={name(s)} />
              </motion.button>
            </div>
          ))}
          <AnimatePresence>
            <motion.div className="trip-actions" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0, transition: { delay: .15 } }}>
              <button className="chip done" onClick={() => { setSplitting(false); onDone(); }}>Done</button>
              <button className="chip" onClick={onRename}><Icon name="edit" size={15} /> Rename</button>
              <button className={`chip ${splitting ? 'on' : ''}`} onClick={() => setSplitting(x => !x)}>{splitting ? 'Cancel split' : 'Split trip'}</button>
              {prev && <button className="chip" onClick={onJoinPrev}>+ Add {prev} before</button>}
              {next && <button className="chip" onClick={onJoinNext}>+ Add {next} after</button>}
            </motion.div>
          </AnimatePresence>
        </div>
      )}
    </motion.div>
  );
}

/** The top edge of another stub in the trip, peeking out behind the cover with its flag strip. */
function Ghost({ stub, depth }: { stub: Stub; depth: number }) {
  const country = getAirport(stub.to)?.country;
  return (
    <div className="trip-ghost" style={{ '--d': depth } as React.CSSProperties} aria-hidden>
      <div className="g-head">{flagFor(country) && <FlagBand country={country!} />}</div>
    </div>
  );
}

function RenameSheet({ trip, onClose }: { trip: Trip | null; onClose: () => void }) {
  const [value, setValue] = useState('');
  const [for_, setFor] = useState<string | null>(null);
  if (trip && for_ !== trip.id) { setFor(trip.id); setValue(trip.custom ? trip.name : ''); }
  const save = async (v: string) => { if (trip) await renameTrip(trip.id, v); onClose(); };
  return (
    <Sheet open={!!trip} onClose={onClose}>
      {trip && (
        <form style={{ display: 'grid', gap: 14 }} onSubmit={e => { e.preventDefault(); save(value); }}>
          <h2 className="h2">Name this trip</h2>
          <input className="input" value={value} maxLength={40} autoFocus placeholder={trip.autoName} onChange={e => setValue(e.target.value)} aria-label="Trip name" />
          <p className="hint" style={{ margin: '-6px 0 0' }}>Leave it empty to use “{trip.autoName}”.</p>
          <button className="btn block" type="submit">Save</button>
          {trip.custom && <button className="btn secondary block" type="button" onClick={() => save('')}>Use “{trip.autoName}”</button>}
        </form>
      )}
    </Sheet>
  );
}
