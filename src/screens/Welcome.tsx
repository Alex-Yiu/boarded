import { motion } from 'framer-motion';
import { useState } from 'react';
import { StubFront, type StubData } from '../components/StubCard';
import { cleanName, MAX_NAME } from '../lib/name';
import { Tilt } from '../components/Tilt';

const today = new Date();
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const HERO: StubData = {
  from: 'MNL', to: 'ENI', date: iso(today), flightNo: 'PR 2524', seat: '2A', cabinClass: 'Economy',
  stickers: [{ id: 'tropical-coconut', theme: 'tropical', tilt: -8 }, { id: 'tropical-wave', theme: 'tropical', tilt: 9 }],
};

export function Welcome({ onScan, onSample, onPrivacy }: { onScan: (name: string) => void; onSample: (name: string) => void; onPrivacy: () => void }) {
  const [name, setName] = useState('');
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
            <Tilt><StubFront stub={HERO} name={cleanName(name) || undefined} popStickers /></Tilt>
          </motion.div>
        </motion.div>
      </div>

      <div className="field">
        <label htmlFor="welcome-name">Name on your stubs · optional</label>
        <input id="welcome-name" className="input code" value={name} maxLength={MAX_NAME} placeholder="Your name or a nickname"
          autoComplete="given-name" onChange={e => setName(e.target.value)} />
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
