import { motion } from 'framer-motion';
import { StubFront } from '../components/StubCard';
import { Icon } from '../components/ui';
import { yearOf } from '../lib/stats';
import type { Stub } from '../lib/types';
import { Sticker } from '../stickers/Sticker';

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
        <div className="brand" style={{ fontSize: 40 }}>boarded</div>
        <button className="icon-btn" onClick={onStats} aria-label="Stats and badges"><Icon name="chart" /></button>
      </div>

      <div className="years" role="tablist">
        {years.map(y => (
          <button key={y} role="tab" aria-selected={y === year} className={`year-tab ${y === year ? 'on' : ''}`} onClick={() => setYear(y)}>{y}</button>
        ))}
      </div>

      {inYear.length > 0 && wrapOpen(year, now) && (
        <motion.button className="wrap-banner" onClick={() => onWrap(year)} initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
          <Sticker id="rare-globe" size={58} />
          <div style={{ flex: 1 }}>
            <div className="t">Your {year} Travel Wrap is here</div>
            <div className="s">{inYear.length} flight{inYear.length === 1 ? '' : 's'} · tap to open</div>
          </div>
          <span style={{ fontSize: 22 }}>→</span>
        </motion.button>
      )}

      {backupDue && (
        <div className="card nudge">
          <span style={{ fontSize: 22 }}>💾</span>
          <span style={{ flex: 1 }}>Your stubs live only on this phone. Save a backup file now and then.</span>
          <button className="btn small secondary" onClick={onBackup}>Back up</button>
        </div>
      )}

      {inYear.length === 0 ? (
        <div className="empty">
          <div style={{ display: 'flex', justifyContent: 'center', gap: 0, marginBottom: 6 }}>
            <Sticker id="default-suitcase" size={110} style={{ transform: 'rotate(-8deg)' }} />
            <Sticker id="default-passport" size={100} style={{ transform: 'rotate(9deg)', marginLeft: -20 }} />
          </div>
          <h2 className="h1">No stubs in {year} yet</h2>
          <p className="muted">Scan a boarding pass (paper or a screenshot) and it turns into a stub here.</p>
        </div>
      ) : (
        [...byMonth].map(([m, list]) => (
          <section className="month" key={m}>
            <div className="month-label"><span className="m">{MONTHS[m]}</span><span className="n">{list.length} FLIGHT{list.length > 1 ? 'S' : ''}</span></div>
            <div className="stack">
              {list.map((s, i) => (
                <motion.button key={s.id} className="stack-item" onClick={() => onOpen(s.id)}
                  style={{ zIndex: i, rotate: ((s.stickers[0]?.tilt ?? 0) / 12) * 1.4 }}
                  initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.05 }}
                  whileHover={{ y: -6 }} whileTap={{ scale: 0.98 }}>
                  <StubFront stub={s} serial={serials.get(s.id)} name={s.travelerName || travelerName} />
                </motion.button>
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
