import { motion } from 'framer-motion';
import { useState } from 'react';
import { MAX_NAME } from '../lib/name';
import { Sticker } from '../stickers/Sticker';

const FLOATERS = [
  { id: 'tropical-coconut', x: 2, y: 30, s: 112, r: -10 },
  { id: 'city-taxi', x: 64, y: 0, s: 120, r: 8 },
  { id: 'mountain-peak', x: 36, y: 120, s: 130, r: -4 },
  { id: 'default-plane', x: 0, y: 170, s: 110, r: 12 },
  { id: 'tropical-wave', x: 68, y: 150, s: 104, r: -8 },
  { id: 'city-neon', x: 30, y: 8, s: 84, r: 14 },
];

export function Welcome({ onScan, onSample }: { onScan: (name: string) => void; onSample: (name: string) => void }) {
  const [name, setName] = useState('');
  return (
    <div className="welcome">
      <div className="hero">
        {FLOATERS.map((f, i) => (
          <motion.div key={f.id} style={{ position: 'absolute', left: `${f.x}%`, top: f.y }}
            initial={{ scale: 0, rotate: f.r - 30 }} animate={{ scale: 1, rotate: f.r, y: [0, -6, 0] }}
            transition={{ scale: { type: 'spring', stiffness: 300, damping: 13, delay: 0.1 + i * 0.09 }, rotate: { type: 'spring', delay: 0.1 + i * 0.09 }, y: { repeat: Infinity, duration: 3 + i * 0.4, ease: 'easeInOut', delay: 1 + i * 0.2 } }}>
            <Sticker id={f.id} size={f.s} />
          </motion.div>
        ))}
      </div>
      <div className="brand logo">boarded</div>
      <p className="pitch">Turn boarding passes<br />into a collection.</p>

      <div className="card privacy">
        <div className="hook">Never post your boarding pass again. Share your stub instead.</div>
        <ul>
          <li><span className="tick">✓</span><span><b>Read on your phone.</b> Nothing is uploaded. There's no server.</span></li>
          <li><span className="tick">✓</span><span><b>Name and booking code thrown away</b> the moment the barcode is read.</span></li>
          <li><span className="tick">✓</span><span><b>Your photo of the pass isn't kept.</b> Only the route, date, flight and seat.</span></li>
        </ul>
      </div>

      <div className="field" style={{ marginTop: 22 }}>
        <label htmlFor="welcome-name">What should we print on your stubs?</label>
        <input id="welcome-name" className="input" value={name} maxLength={MAX_NAME} placeholder="Your name or a nickname (optional)"
          autoComplete="given-name" onChange={e => setName(e.target.value)}
          style={{ fontFamily: 'var(--f-code)', fontWeight: 900, fontSize: 24, textTransform: 'uppercase', padding: '8px 14px' }} />
        <div className="hint">Only on this phone, and you choose whether it shows on anything you share.</div>
      </div>

      <div style={{ display: 'grid', gap: 10, marginTop: 18 }}>
        <button className="btn block" onClick={() => onScan(name)}>Scan your first pass</button>
        <button className="link" onClick={() => onSample(name)}>No pass handy? Try a sample one</button>
      </div>
    </div>
  );
}
