import { motion } from 'framer-motion';
import { useState } from 'react';
import { StubFront, type StubData } from '../components/StubCard';
import { MAX_PART, stubName } from '../lib/name';
import { Tilt } from '../components/Tilt';

const today = new Date();
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const HERO: StubData = {
  from: 'CRK', to: 'ENI', date: iso(today), flightNo: 'DG 6021', seat: '2A', cabinClass: 'Economy',
  stickers: [{ id: 'tropical-coconut', theme: 'tropical', tilt: -8 }, { id: 'tropical-wave', theme: 'tropical', tilt: 9 }],
};

type Name = { first: string; last: string };
export function Welcome({ onScan, onSample, onPrivacy }: { onScan: (n: Name) => void; onSample: (n: Name) => void; onPrivacy: () => void }) {
  const [name, setName] = useState<Name>({ first: '', last: '' });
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
            <Tilt><StubFront stub={HERO} name={stubName(name.first, name.last) || undefined} popStickers /></Tilt>
          </motion.div>
        </motion.div>
      </div>

      <div className="field">
        <label>Name on your stubs · optional</label>
        <div className="grid2">
          <input className="input code" aria-label="First name" value={name.first} maxLength={MAX_PART} placeholder="First name"
            autoComplete="given-name" onChange={e => setName(n => ({ ...n, first: e.target.value }))} />
          <input className="input code" aria-label="Last name" value={name.last} maxLength={MAX_PART} placeholder="Last name"
            autoComplete="family-name" onChange={e => setName(n => ({ ...n, last: e.target.value }))} />
        </div>
        <div className="hint">Printed like an airline does it: LAST / FIRST.</div>
      </div>

      <div style={{ display: 'grid', gap: 6, marginTop: 22 }}>
        <button className="btn block" onClick={() => onScan(name)}>Scan your first pass</button>
        <button className="link" onClick={() => onSample(name)}>Try it with a sample pass</button>
      </div>

      <div className="foot">
        <button className="link" style={{ fontSize: 13 }} onClick={onPrivacy}>Privacy</button>
        <span style={{ alignSelf: 'center' }}>·</span>
        <span style={{ alignSelf: 'center' }}>No accounts. No tracking.</span>
      </div>
    </div>
  );
}
