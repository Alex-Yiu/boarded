import { motion } from 'framer-motion';
import { StubFront } from '../components/StubCard';
import { Icon } from '../components/ui';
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
  const inYear = stubs.filter(s => yearOf(s) === year).sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
  const byMonth = new Map<number, Stub[]>();
  for (const s of inYear) { const m = +s.date.slice(5, 7) - 1; byMonth.set(m, [...(byMonth.get(m) ?? []), s]); }

  return (
    <div>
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
          <motion.section className="month" key={`${year}-${m}`} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: .6, ease: [0.2, 0.8, 0.2, 1] }}>
            <div className="month-label"><span className="m">{MONTHS[m]}</span><span className="n">{list.length} FLIGHT{list.length > 1 ? 'S' : ''}</span></div>
            <div className="stack">
              {list.map((s, i) => (
                <motion.button key={s.id} className="stack-item" onClick={() => onOpen(s.id)}
                  style={{ zIndex: i, rotate: i % 2 ? 0.5 : -0.5 }}
                  initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.07, type: 'spring', stiffness: 160, damping: 20 }}
                  whileHover={{ y: -10, rotate: 0, transition: { type: 'spring', stiffness: 300, damping: 20 } }} whileTap={{ scale: 0.97 }}>
                  <StubFront stub={s} serial={serials.get(s.id)} name={s.travelerName || travelerName} />
                </motion.button>
              ))}
            </div>
          </motion.section>
        ))
      )}
    </div>
  );
}
