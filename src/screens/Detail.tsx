import { motion } from 'framer-motion';
import { useRef, useState } from 'react';
import { StubBack, StubFront } from '../components/StubCard';
import { Tilt } from '../components/Tilt';
import { Icon, Sheet, TopBar } from '../components/ui';
import { db } from '../lib/db';
import { routeKm } from '../lib/geo';
import { nodeToPng, shareOrDownload } from '../lib/share';
import { formatKm, isInternational } from '../lib/stats';
import { getAirport } from '../lib/airports';
import type { Stub } from '../lib/types';
import { joinToPrevious, type Trip } from '../lib/trips';

export function Detail({ stub, trip, prevFlight, nextFlight, serial, travelerName, showNameOnShares, onBack, onEdit, notify }: {
  stub: Stub; trip?: Trip; prevFlight?: Stub; nextFlight?: Stub; serial?: number; travelerName: string; showNameOnShares: boolean; onBack: () => void; onEdit: () => void; notify: (t: string) => void;
}) {
  const [flipped, setFlipped] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const name = stub.travelerName || travelerName;
  const nameShown = capturing && !showNameOnShares ? undefined : name;
  const frontRef = useRef<HTMLDivElement>(null);
  const km = routeKm(stub.from, stub.to);
  const from = getAirport(stub.from), to = getAirport(stub.to);

  const share = async () => {
    if (!frontRef.current) return;
    setSharing(true);
    try {
      // Leave the name off the image unless the user allowed it in settings.
      setCapturing(true);
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      const blob = await nodeToPng(frontRef.current);
      setCapturing(false);
      const r = await shareOrDownload(blob, `boarded-${stub.from}-${stub.to}.png`, `${stub.from} → ${stub.to} ✈️ #boarded`);
      if (r === 'downloaded') notify('Stub image saved');
    } catch { notify('Could not make the image'); }
    setCapturing(false);
    setSharing(false);
  };

  return (
    <div>
      <TopBar title={`${stub.from} → ${stub.to}`} onBack={onBack} />

      <div className="flip" style={{ marginTop: 18, padding: '0 4px' }} onClick={() => setFlipped(f => !f)}>
        <motion.div className="flip-inner" animate={{ rotateY: flipped ? 180 : 0 }} transition={{ type: 'spring', stiffness: 160, damping: 18 }}>
          <div className="flip-face" style={{ padding: '18px 8px 0' }}>
            <Tilt max={7}>
              <div ref={frontRef} style={{ padding: '22px 14px 12px', margin: '-22px -14px -12px' }}>
                <StubFront stub={stub} serial={serial} name={nameShown} />
              </div>
            </Tilt>
          </div>
          <div className="flip-face flip-back" style={{ padding: '18px 8px 0' }}><StubBack stub={stub} /></div>
        </motion.div>
      </div>
      <p className="hint" style={{ textAlign: 'center' }}>Tap the stub to flip it{name && !showNameOnShares ? ' · your name is left off shared images' : ''}</p>

      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', margin: '14px 0 22px' }}>
        <button className="btn small secondary" onClick={() => setFlipped(f => !f)}><Icon name="flip" size={18} /> Flip</button>
        <button className="btn small" onClick={share} disabled={sharing}><Icon name="share" size={18} /> {sharing ? 'Making…' : 'Share'}</button>
        <button className="btn small secondary" onClick={onEdit}><Icon name="edit" size={18} /> Edit</button>
      </div>

      <div className="card" style={{ display: 'grid', gap: 10 }}>
        <Row k="From" v={from ? `${from.name}, ${from.countryName}` : stub.from} />
        <Row k="To" v={to ? `${to.name}, ${to.countryName}` : stub.to} />
        <Row k="Distance" v={km ? `about ${formatKm(km)} km` : '—'} />
        <Row k="Type" v={isInternational(stub) ? 'International ✦' : 'Domestic'} />
        <Row k="Added by" v={stub.source === 'manual' ? 'Typing it in' : stub.source === 'sample' ? 'Sample pass' : 'Scanning the barcode'} />
      </div>

      {trip ? (
        <div className="card trip-card">
          <div className="k">Trip</div>
          <div className="v">{trip.name}</div>
          <div className="s">{trip.dates} · {trip.stubs.map(s => s.from).concat(trip.stubs[trip.stubs.length - 1].to).join(' → ')}</div>
        </div>
      ) : (prevFlight || nextFlight) && (
        <div className="card trip-card">
          <div className="k">Make it a trip</div>
          <div className="s">Group this flight with the one before or after it.</div>
          <div className="trip-actions" style={{ marginTop: 10 }}>
            {prevFlight && <button className="chip" onClick={async () => { await joinToPrevious(stub.id); notify('Added to a trip'); }}>+ With {prevFlight.from}–{prevFlight.to} · {short(prevFlight.date)}</button>}
            {nextFlight && <button className="chip" onClick={async () => { await joinToPrevious(nextFlight.id); notify('Added to a trip'); }}>+ With {nextFlight.from}–{nextFlight.to} · {short(nextFlight.date)}</button>}
          </div>
        </div>
      )}

      <div style={{ textAlign: 'center', marginTop: 18 }}>
        <button className="link" style={{ color: 'var(--red-d)' }} onClick={() => setConfirmDelete(true)}><Icon name="trash" size={16} /> Delete this stub</button>
      </div>

      <Sheet open={confirmDelete} onClose={() => setConfirmDelete(false)}>
        <div style={{ display: 'grid', gap: 14 }}>
          <h2 className="h2">Delete {stub.from} → {stub.to}?</h2>
          <p className="muted" style={{ margin: 0 }}>The stub, its photo and note will be gone from this phone. This can't be undone unless you have a backup.</p>
          <button className="btn block" onClick={async () => { await db.stubs.delete(stub.id); notify('Stub deleted'); onBack(); }}>Delete stub</button>
          <button className="btn secondary block" onClick={() => setConfirmDelete(false)}>Keep it</button>
        </div>
      </Sheet>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
      <span className="eyebrow" style={{ paddingTop: 3 }}>{k}</span>
      <span style={{ fontWeight: 650, textAlign: 'right' }}>{v}</span>
    </div>
  );
}

const short = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
