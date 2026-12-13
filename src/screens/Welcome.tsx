import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { StubFront, type StubData } from '../components/StubCard';
import { MAX_PART, stubName } from '../lib/name';
import { Tilt } from '../components/Tilt';

const today = new Date();
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const st = (id: string, tilt: number) => ({ id, theme: id.split('-')[0] as StubData['stickers'][number]['theme'], tilt });
const stub = (from: string, to: string, flightNo: string, seat: string, stickers: StubData['stickers']): StubData =>
  ({ from, to, date: iso(today), flightNo, seat, cabinClass: 'Economy', stickers });

/** Real, currently flown routes (checked against src/data/routes.json), one per flag. */
const HEROES: StubData[] = [
  stub('CRK', 'ENI', 'DG 6021', '2A', [st('tropical-whaleshark', -8), st('tropical-coconut', 9)]),
  stub('MNL', 'LAX', 'PR 102', '44K', [st('city-taxi', 8), st('city-coffee', -6)]),
  stub('CGK', 'DPS', 'GA 404', '21F', [st('tropical-sun', -7), st('tropical-scooter', 10)]),
  stub('LHR', 'MUC', 'LH 2473', '12C', [st('city-coffee', 7), st('city-skyline', -5)]),
  stub('SIN', 'HKG', 'CX 690', '31A', [st('city-neon', -9), st('city-skyline', 8)]),
  stub('MNL', 'NRT', 'PR 428', '18K', [st('city-skyline', 6), st('city-taxi', -8)]),
  stub('GMP', 'CJU', 'KE 1201', '27A', [st('tropical-palm', -6), st('tropical-snorkel', 9)]),
  stub('SYD', 'ZQN', 'QF 121', '9F', [st('mountain-snow', 7), st('mountain-ski', -9)]),
];
const SHUFFLE_MS = 4200;

type Name = { first: string; last: string };
export function Welcome({ onScan, onSample, onPrivacy }: { onScan: (n: Name) => void; onSample: (n: Name) => void | Promise<void>; onPrivacy: () => void }) {
  const [name, setName] = useState<Name>({ first: '', last: '' });
  const [sampling, setSampling] = useState(false);
  const [sampleError, setSampleError] = useState(false);
  const [i, setI] = useState(0);
  const [typing, setTyping] = useState(false);
  const [hidden, setHidden] = useState(false);
  const still = useReducedMotion();
  const next = () => setI(x => (x + 1) % HEROES.length);

  // Flip the board to the next stub every few seconds; pause while typing, in the background, or with Reduce Motion on.
  useEffect(() => {
    if (typing || hidden || still) return;
    const t = setTimeout(next, i === 0 ? SHUFFLE_MS + 1200 : SHUFFLE_MS);
    return () => clearTimeout(t);
  }, [i, typing, hidden, still]);
  useEffect(() => {
    const v = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', v);
    return () => document.removeEventListener('visibilitychange', v);
  }, []);

  const printed = stubName(name.first, name.last) || undefined;
  return (
    <div className="welcome">
      <div className="wordmark" style={{ fontSize: 20 }}>Boarded<i>.</i></div>

      <motion.h1 className="h1" style={{ fontSize: 34, marginTop: 34 }} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .6 }}>
        Turn boarding passes into a <em>collection.</em>
      </motion.h1>
      <motion.p className="lede" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .2, duration: .6 }}>
        Scan a pass and it becomes a ticket stub you keep. Everything stays on your phone.
      </motion.p>

      <div className="stage">
        <motion.div initial={{ y: 30, rotate: 0, opacity: 0 }} animate={{ y: 0, rotate: 2.5, opacity: 1 }} transition={{ delay: .3, type: 'spring', stiffness: 120, damping: 16 }}>
          <motion.div animate={{ y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 4.5, ease: 'easeInOut', delay: 1.6 }}>
            <Tilt>
              <div onClick={next} role="button" aria-label="Show another stub" style={{ cursor: 'pointer' }}>
                <StubFront stub={HEROES[i]} name={printed} board popStickers popDelay={i === 0 ? .9 : .7} />
              </div>
            </Tilt>
          </motion.div>
        </motion.div>
        <div className="deck-dots" aria-hidden>
          {HEROES.map((h, k) => <span key={h.to} className={k === i ? 'on' : ''} />)}
        </div>
      </div>

      <div className="field">
        <label>Name on your stubs · optional</label>
        <div className="grid2">
          <input className="input code" aria-label="First name" value={name.first} maxLength={MAX_PART} placeholder="First name"
            autoComplete="given-name" onFocus={() => setTyping(true)} onBlur={() => setTyping(false)} onChange={e => setName(n => ({ ...n, first: e.target.value }))} />
          <input className="input code" aria-label="Last name" value={name.last} maxLength={MAX_PART} placeholder="Last name"
            autoComplete="family-name" onFocus={() => setTyping(true)} onBlur={() => setTyping(false)} onChange={e => setName(n => ({ ...n, last: e.target.value }))} />
        </div>
        <div className="hint">Printed like an airline does it: LAST / FIRST.</div>
      </div>

      <div style={{ display: 'grid', gap: 6, marginTop: 22 }}>
        <button className="btn block" onClick={() => onScan(name)}>Scan your first pass</button>
        <button className="link" disabled={sampling} onClick={async () => {
          setSampling(true); setSampleError(false);
          try { await onSample(name); } catch { setSampleError(true); } finally { setSampling(false); }
        }}>{sampling ? 'Picking a flight…' : 'Try it with a sample pass'}</button>
        {sampleError && <p className="hint" role="alert" style={{ textAlign: 'center', color: 'var(--red-d)' }}>Couldn't load a sample flight. Check your connection and try again.</p>}
      </div>

      <div className="foot">
        <button className="link" style={{ fontSize: 13 }} onClick={onPrivacy}>Privacy</button>
        <span style={{ alignSelf: 'center' }}>·</span>
        <span style={{ alignSelf: 'center' }}>No accounts. No tracking.</span>
      </div>
    </div>
  );
}
