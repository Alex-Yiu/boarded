import { motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { Icon, Sheet, TopBar } from '../components/ui';
import { getAirport, searchAirports, type Airport } from '../lib/airports';
import { BcbpError, parseBcbp } from '../lib/bcbp';
import { draftsFromPass, type Draft } from '../lib/draft';
import { randomSampleBcbp } from '../lib/sample';
import { readImage, readImageFile, warmUpScanner } from '../lib/scan';
import { isWalletFile, PassFileError, readWalletFile } from '../lib/pkpass';
import type { CabinClass } from '../lib/types';
import { carriersFor, destinationsFrom, hasRoute, loadRoutes, originsTo, type RouteIndex } from '../lib/routes';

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

  const [sampling, setSampling] = useState(false);

  const handleText = (text: string | string[], source: 'scan' | 'sample') => {
    try {
      const drafts = (Array.isArray(text) ? text : [text]).flatMap(t => draftsFromPass(parseBcbp(t), source));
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
      if (isWalletFile(f)) { handleText(await readWalletFile(f), 'scan'); return; }
      const text = await readImageFile(f);
      if (!text) setError("Couldn't find a barcode in that image. Use a screenshot or a sharp, well-lit photo with the barcode filling most of it, or enter the flight by hand.");
      else handleText(text, 'scan');
    } catch (e) {
      setError(e instanceof PassFileError ? e.message : "Couldn't open that file. Upload a screenshot, a photo or an Apple Wallet pass.");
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
        <input ref={fileRef} type="file" accept="image/*,.pkpass,.pkpasses,application/vnd.apple.pkpass,application/vnd.apple.pkpasses" hidden onChange={e => onFile(e.target.files?.[0])} />
        <button className="btn secondary block" onClick={() => fileRef.current?.click()} disabled={busy}>
          <Icon name="upload" /> {busy ? 'Reading…' : 'Upload a file'}
        </button>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 18 }}>
          <button className="link" onClick={() => { stopCamera(); setCam('idle'); setManual(true); }}>Enter manually</button>
          <button className="link" disabled={sampling} onClick={async () => {
            setSampling(true); setError(null);
            try { handleText(await randomSampleBcbp(), 'sample'); }
            catch { setError("Couldn't load a sample flight. Check your connection and try again."); }
            finally { setSampling(false); }
          }}>{sampling ? 'Picking a flight…' : 'Try a sample pass'}</button>
        </div>
      </div>

      <div className="tips muted panel">
        <b style={{ color: 'var(--ink)' }}>Tips for a clean read</b>
        <ul>
          <li>Paper pass: flat, good light, no glare on the barcode.</li>
          <li>Mobile pass: screenshot it with the brightness up, then upload.</li>
          <li>Works with the square or the long barcode (Aztec, QR, PDF417).</li>
          <li>Wallet pass: save the .pkpass file from your airline email, or in Wallet tap ⋯ → Share Pass → Save to Files (if your airline allows it), then upload it here.</li>
        </ul>
        <div className="tips-files">
          <b>Files you can upload</b>
          <div className="file-chips"><span>PNG</span><span>JPG</span><span>.pkpass</span></div>
          <p>Screenshots and photos of a boarding pass, or Apple Wallet passes. PDFs aren't supported yet: screenshot the pass instead.</p>
        </div>
      </div>

      <Sheet open={manual} onClose={() => { setManual(false); startCamera(); }}>
        <ManualEntry onDone={d => { stopCamera(); setManual(false); onDrafts([d]); }} />
      </Sheet>
    </div>
  );
}

type Option = { airport: Airport; note?: string; dim?: boolean };

function AirportField({ label, value, onChange, options, placeholder = 'Code or city' }: {
  label: string; value: Airport | null; onChange: (a: Airport | null) => void;
  /** Custom suggestion list (e.g. only airports you can fly to from the chosen origin). */
  options?: (q: string) => Option[];
  placeholder?: string;
}) {
  const [q, setQ] = useState(value?.code ?? '');
  const [open, setOpen] = useState(false);
  useEffect(() => { if (value && value.code !== q.toUpperCase()) setQ(value.code); /* parent picked one */ // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  const results: Option[] = !open ? [] : options ? options(q) : searchAirports(q).map(airport => ({ airport }));
  return (
    <div className="field" style={{ position: 'relative' }}>
      <label>{label}</label>
      <input className="input" value={q} placeholder={placeholder} autoCapitalize="characters"
        style={{ fontFamily: 'var(--f-display)', fontWeight: 800, fontSize: 22, padding: '9px 13px', textTransform: 'uppercase' }}
        onChange={e => { setQ(e.target.value); setOpen(true); const a = getAirport(e.target.value); onChange(a && e.target.value.length === 3 ? a : null); }}
        onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 150)} />
      {value && !open && <div className="hint">{value.city}, {value.countryName}</div>}
      {results.length > 0 && (
        <div className="suggest" style={{ position: 'absolute', top: '100%', zIndex: 3, width: 'min(300px, 86vw)', ...(label === 'To' ? { right: 0 } : { left: 0 }) }}>
          {results.map(({ airport: a, note, dim }) => (
            <button key={a.code} type="button" onMouseDown={e => e.preventDefault()} onClick={() => { setQ(a.code); onChange(a); setOpen(false); }} style={dim ? { opacity: .45 } : undefined}>
              <span className="c">{a.code}</span>
              <span style={{ minWidth: 0 }}><b>{a.city}</b> <span className="n">{note ?? a.name}</span></span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function ManualEntry({ onDone }: { onDone: (d: Draft) => void }) {
  const [routes, setRoutes] = useState<RouteIndex | null>(null);
  useEffect(() => { loadRoutes().then(setRoutes).catch(() => setRoutes(null)); }, []);
  const [from, setFrom] = useState<Airport | null>(null);
  const [to, setTo] = useState<Airport | null>(null);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [flight, setFlight] = useState('');
  const [seat, setSeat] = useState('');
  const [cabin, setCabin] = useState<CabinClass>('Economy');
  const [anyway, setAnyway] = useState(false);
  const flightRef = useRef<HTMLInputElement>(null);

  const both = from && to && from.code !== to.code;
  const direct = !!(routes && both && hasRoute(routes, from!.code, to!.code));
  const airlines = routes && both ? carriersFor(routes, from!.code, to!.code) : [];
  const alternatives = routes && both && !direct ? originsTo(routes, to!.code, from!.code).slice(0, 6) : [];
  const ok = both && /^\d{4}-\d{2}-\d{2}$/.test(date) && (direct || anyway || !routes);
  useEffect(() => setAnyway(false), [from?.code, to?.code]);

  // "To" suggestions: only places with a direct flight from the chosen origin.
  const toOptions = (q: string): Option[] => {
    if (!routes || !from) return searchAirports(q).map(airport => ({ airport }));
    const s = q.trim().toLowerCase();
    const dests = destinationsFrom(routes, from.code)
      .map(d => ({ d, a: getAirport(d.code) }))
      .filter((x): x is { d: typeof x.d; a: Airport } => !!x.a)
      .filter(({ a }) => !s || a.code.toLowerCase().startsWith(s) || a.city.toLowerCase().includes(s) || a.name.toLowerCase().includes(s))
      .slice(0, 7)
      .map(({ d, a }) => ({ airport: a, note: d.carriers.map(c => routes.carriers[c] ?? c).slice(0, 2).join(', ') + (d.carriers.length > 2 ? ` +${d.carriers.length - 2}` : '') }));
    if (dests.length || !s) return dests;
    return searchAirports(q).map(airport => ({ airport, note: 'No direct flight from ' + from.code, dim: true }));
  };

  return (
    <form onSubmit={e => {
      e.preventDefault();
      if (!ok) return;
      onDone({ from: from!.code, to: to!.code, date, flightNo: flight.toUpperCase().replace(/^([A-Z0-9]{2})\s*(\d)/, '$1 $2').trim(), seat: seat.toUpperCase().trim(), cabinClass: cabin, stickers: [], note: '', source: 'manual' });
    }} style={{ display: 'grid', gap: 14 }}>
      <h2 className="h2">Enter a flight</h2>
      <div className="grid2">
        <AirportField label="From" value={from} onChange={setFrom} />
        <AirportField label="To" value={to} onChange={setTo} options={toOptions} placeholder={from ? 'Where to?' : 'Code or city'} />
      </div>

      {both && direct && airlines.length > 0 && (
        <div className="route-ok">
          <span className="eyebrow" style={{ color: '#1d6b4f' }}>✓ Direct flights on this route</span>
          <div className="chips" style={{ marginTop: 8 }}>
            {airlines.map(c => (
              <button type="button" key={c.code} className={`chip ${flight.toUpperCase().startsWith(c.code) ? 'on' : ''}`}
                onClick={() => { setFlight(`${c.code} `); flightRef.current?.focus(); }}>
                <b style={{ fontFamily: 'var(--f-mono)', fontSize: 12, marginRight: 6 }}>{c.code}</b>{c.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {both && routes && !direct && (
        <div className="route-warn" role="status">
          <b>There's no direct flight from {from!.city} to {to!.city} right now.</b>
          {alternatives.length > 0 && <>
            <div style={{ marginTop: 4 }}>Flights to {to!.city} leave from:</div>
            <div className="chips" style={{ marginTop: 8 }}>
              {alternatives.map(c => { const a = getAirport(c)!; return (
                <button type="button" key={c} className="chip" onClick={() => setFrom(a)}>
                  <b style={{ fontFamily: 'var(--f-display)', fontWeight: 900, letterSpacing: '.03em', marginRight: 5 }}>{c}</b>{a.city}
                </button>
              ); })}
            </div>
          </>}
          <label className="anyway"><input type="checkbox" checked={anyway} onChange={e => setAnyway(e.target.checked)} /> It was an older, connecting or charter flight. Add it anyway.</label>
        </div>
      )}

      <div className="field"><label>Date</label><input className="input" type="date" value={date} onChange={e => setDate(e.target.value)} /></div>
      <div className="grid2">
        <div className="field"><label>Flight (optional)</label><input ref={flightRef} className="input" value={flight} placeholder={airlines[0] ? `${airlines[0].code} 123` : 'PR 102'} onChange={e => setFlight(e.target.value)} /></div>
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
      {routes && <p className="hint" style={{ margin: '-4px 0 0', textAlign: 'center' }}>Routes updated {new Date(routes.updated + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>}
    </form>
  );
}
