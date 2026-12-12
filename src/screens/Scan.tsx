import { motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { Icon, Sheet, TopBar } from '../components/ui';
import { getAirport, searchAirports, type Airport } from '../lib/airports';
import { BcbpError, parseBcbp } from '../lib/bcbp';
import { draftsFromPass, type Draft } from '../lib/draft';
import { randomSampleBcbp } from '../lib/sample';
import { readImage, readImageFile, warmUpScanner } from '../lib/scan';
import type { CabinClass } from '../lib/types';

type CamState = 'idle' | 'starting' | 'live' | 'denied' | 'unavailable';

export function Scan({ onBack, onDrafts }: { onBack: () => void; onDrafts: (d: Draft[]) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [cam, setCam] = useState<CamState>('idle');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [manual, setManual] = useState(false);
  const doneRef = useRef(false);

  const handleText = (text: string, source: 'scan' | 'sample') => {
    try {
      const drafts = draftsFromPass(parseBcbp(text), source);
      doneRef.current = true;
      stopCamera();
      navigator.vibrate?.(40);
      onDrafts(drafts);
      return true;
    } catch (e) {
      setError(e instanceof BcbpError ? `${e.message} Try another code, or enter it by hand.` : 'Could not read that barcode.');
      return false;
    }
  };

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  };

  const startCamera = async () => {
    setError(null);
    if (!navigator.mediaDevices?.getUserMedia) { setCam('unavailable'); return; }
    setCam('starting');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false });
      streamRef.current = stream;
      const v = videoRef.current!;
      v.srcObject = stream;
      await v.play();
      setCam('live');
    } catch (e) {
      setCam((e as DOMException)?.name === 'NotAllowedError' ? 'denied' : 'unavailable');
    }
  };

  // Read frames from the camera a few times a second.
  useEffect(() => {
    if (cam !== 'live') return;
    let stop = false;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
    const loop = async () => {
      while (!stop && !doneRef.current) {
        const v = videoRef.current;
        if (v && v.videoWidth) {
          canvas.width = v.videoWidth; canvas.height = v.videoHeight;
          ctx.drawImage(v, 0, 0);
          try {
            const text = await readImage(ctx.getImageData(0, 0, canvas.width, canvas.height));
            if (text && !stop) { if (handleText(text, 'scan')) return; }
          } catch { /* keep trying */ }
        }
        await new Promise(r => setTimeout(r, 250));
      }
    };
    loop();
    return () => { stop = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cam]);

  useEffect(() => { warmUpScanner(); startCamera(); return stopCamera; }, []);

  const onFile = async (f: File | undefined) => {
    if (!f) return;
    setBusy(true); setError(null);
    try {
      const text = await readImageFile(f);
      if (!text) setError("Couldn't find a barcode in that image. Crop closer to the barcode, or enter the flight by hand.");
      else handleText(text, 'scan');
    } catch {
      setError("Couldn't open that image.");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = ''; // the image itself is not kept
    }
  };

  return (
    <div>
      <TopBar title="Scan a pass" onBack={() => { stopCamera(); onBack(); }} />
      <div className="scan-view">
        <video ref={videoRef} playsInline muted style={{ opacity: cam === 'live' ? 1 : 0 }} />
        {cam === 'live' && (
          <>
            <div className="scan-frame" />
            <motion.div className="scan-laser" initial={{ top: '34%' }} animate={{ top: ['34%', '60%', '34%'] }} transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }} />
            <div className="scan-msg">Fit the barcode inside the frame</div>
          </>
        )}
        {cam !== 'live' && (
          <div className="scan-off">
            <div style={{ opacity: .6 }}><Icon name="camera" size={34} /></div>
            <div style={{ fontWeight: 700 }}>
              {cam === 'starting' ? 'Starting the camera…'
                : cam === 'denied' ? 'Camera access is off. You can still upload a screenshot.'
                : cam === 'unavailable' ? 'No camera here. Upload a screenshot instead.'
                : 'Camera is off'}
            </div>
            {(cam === 'denied' || cam === 'idle') && <button className="btn small light" onClick={startCamera}>Turn on camera</button>}
          </div>
        )}
      </div>

      {error && <div className="error" role="alert">{error}</div>}

      <div className="scan-actions">
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={e => onFile(e.target.files?.[0])} />
        <button className="btn secondary block" onClick={() => fileRef.current?.click()} disabled={busy}>
          <Icon name="upload" /> {busy ? 'Reading…' : 'Upload screenshot'}
        </button>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 18 }}>
          <button className="link" onClick={() => { stopCamera(); setCam('idle'); setManual(true); }}>Enter manually</button>
          <button className="link" onClick={() => handleText(randomSampleBcbp(), 'sample')}>Try a sample pass</button>
        </div>
      </div>

      <div className="tips muted panel">
        <b style={{ color: 'var(--ink)' }}>Tips for a clean read</b>
        <ul>
          <li>Paper pass: flat, good light, no glare on the barcode.</li>
          <li>Mobile pass: screenshot it with the brightness up, then upload.</li>
          <li>Works with the square or the long barcode (Aztec, QR, PDF417).</li>
        </ul>
      </div>

      <Sheet open={manual} onClose={() => { setManual(false); startCamera(); }}>
        <ManualEntry onDone={d => { stopCamera(); setManual(false); onDrafts([d]); }} />
      </Sheet>
    </div>
  );
}

function AirportField({ label, value, onChange }: { label: string; value: Airport | null; onChange: (a: Airport | null) => void }) {
  const [q, setQ] = useState(value?.code ?? '');
  const [open, setOpen] = useState(false);
  const results = open ? searchAirports(q) : [];
  return (
    <div className="field" style={{ position: 'relative' }}>
      <label>{label}</label>
      <input className="input" value={q} placeholder="Code or city" autoCapitalize="characters"
        style={{ fontFamily: 'var(--f-display)', fontWeight: 800, fontSize: 22, padding: '9px 13px', textTransform: 'uppercase' }}
        onChange={e => { setQ(e.target.value); setOpen(true); const a = getAirport(e.target.value); onChange(a && e.target.value.length === 3 ? a : null); }}
        onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 150)} />
      {value && !open && <div className="hint">{value.city}, {value.countryName}</div>}
      {results.length > 0 && (
        <div className="suggest" style={{ position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 3 }}>
          {results.map(a => (
            <button key={a.code} type="button" onMouseDown={e => e.preventDefault()} onClick={() => { setQ(a.code); onChange(a); setOpen(false); }}>
              <span className="c">{a.code}</span><span><b>{a.city}</b> <span className="n">{a.name}</span></span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function ManualEntry({ onDone }: { onDone: (d: Draft) => void }) {
  const [from, setFrom] = useState<Airport | null>(null);
  const [to, setTo] = useState<Airport | null>(null);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [flight, setFlight] = useState('');
  const [seat, setSeat] = useState('');
  const [cabin, setCabin] = useState<CabinClass>('Economy');
  const ok = from && to && from.code !== to.code && /^\d{4}-\d{2}-\d{2}$/.test(date);
  return (
    <form onSubmit={e => {
      e.preventDefault();
      if (!ok) return;
      onDone({ from: from!.code, to: to!.code, date, flightNo: flight.toUpperCase().replace(/^([A-Z0-9]{2})\s*(\d)/, '$1 $2').trim(), seat: seat.toUpperCase().trim(), cabinClass: cabin, stickers: [], note: '', source: 'manual' });
    }} style={{ display: 'grid', gap: 14 }}>
      <h2 className="h2">Enter a flight</h2>
      <div className="grid2">
        <AirportField label="From" value={from} onChange={setFrom} />
        <AirportField label="To" value={to} onChange={setTo} />
      </div>
      <div className="field"><label>Date</label><input className="input" type="date" value={date} onChange={e => setDate(e.target.value)} /></div>
      <div className="grid2">
        <div className="field"><label>Flight (optional)</label><input className="input" value={flight} placeholder="PR 2524" onChange={e => setFlight(e.target.value)} /></div>
        <div className="field"><label>Seat (optional)</label><input className="input" value={seat} placeholder="12A" onChange={e => setSeat(e.target.value)} /></div>
      </div>
      <div className="field"><label>Class</label>
        <div className="chips">
          {(['Economy', 'Premium Economy', 'Business', 'First'] as CabinClass[]).map(c => (
            <button type="button" key={c} className={`chip ${cabin === c ? 'on' : ''}`} onClick={() => setCabin(c)}>{c}</button>
          ))}
        </div>
      </div>
      <button className="btn block" disabled={!ok}>Print my stub</button>
    </form>
  );
}
