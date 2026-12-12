import { animate, AnimatePresence, motion, useMotionValue, useTransform } from 'framer-motion';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { StubBack, StubFront } from '../components/StubCard';
import { Icon } from '../components/ui';
import { usePhotoUrl } from '../components/usePhotoUrl';
import { cityName, getAirport } from '../lib/airports';
import { routeKm } from '../lib/geo';
import { nodeToPng, shareOrDownload } from '../lib/share';
import { buildWrap, formatKm, SEAT_PERSONALITY, type Wrap as WrapData } from '../lib/stats';
import { THEMES } from '../lib/themes';
import type { Stub } from '../lib/types';
import { Sticker } from '../stickers/Sticker';
import { possessive } from '../lib/name';

const SLIDE_MS = 6500;

function CountUp({ to, decimals = 0 }: { to: number; decimals?: number }) {
  const v = useMotionValue(0);
  const text = useTransform(v, n => n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }));
  useEffect(() => { const c = animate(v, to, { duration: 1.4, ease: [0.2, 0.8, 0.2, 1] }); return c.stop; }, [to, v]);
  return <motion.span>{text}</motion.span>;
}

const rise = (d = 0) => ({ initial: { y: 30, opacity: 0 }, animate: { y: 0, opacity: 1 }, transition: { delay: d, type: 'spring' as const, stiffness: 200, damping: 20 } });
const pop = (d = 0, r = 0) => ({ initial: { scale: 0, rotate: r - 30 }, animate: { scale: 1, rotate: r }, transition: { delay: d, type: 'spring' as const, stiffness: 300, damping: 12 } });

interface SlideDef { key: string; bg: string; fg: string; body: ReactNode; noAuto?: boolean }

function useSlides(w: WrapData, share: ReactNode, name: string): SlideDef[] {
  return useMemo(() => {
    const s: SlideDef[] = [];
    const ink = 'var(--ink)', cream = 'var(--cream)';
    const last = w.stubs[w.stubs.length - 1];

    if (w.quiet) {
      const star = w.stubs[0];
      s.push({
        key: 'one', bg: 'var(--red)', fg: cream, body: (
          <>
            <motion.div className="kicker" {...rise()}>{w.year} · {w.stubs.length === 1 ? 'one flight' : 'two flights'}</motion.div>
            <motion.div className="say" style={{ fontSize: 46, margin: '10px 0 26px' }} {...rise(0.1)}>Your one big adventure</motion.div>
            <motion.div {...rise(0.3)} style={{ transform: 'rotate(-3deg)' }}><StubFront stub={star} name={star.travelerName || name} /></motion.div>
            {star.photo || star.note ? <motion.div {...rise(0.6)} style={{ marginTop: 22, transform: 'rotate(2deg)' }}><StubBack stub={star} /></motion.div> : null}
            {w.stubs[1] && <motion.div className="sub" style={{ marginTop: 18 }} {...rise(0.8)}>…and {w.stubs[1].from} → {w.stubs[1].to}, too.</motion.div>}
          </>
        ),
      });
    } else {
      s.push({
        key: 'intro', bg: 'var(--red)', fg: cream, body: (
          <>
            <motion.div className="kicker" {...rise()}>Boarded Travel Wrap</motion.div>
            <motion.div className="say" style={{ fontSize: name ? 50 : 58, marginTop: 12 }} {...rise(0.1)}>{name ? possessive(name) : 'Your'} {w.year}<br />in the air</motion.div>
            <div style={{ position: 'relative', flex: 1, marginTop: 20 }}>
              {w.stubs.slice(-3).map((st, i, arr) => (
                <motion.div key={st.id} style={{ position: 'absolute', left: 0, right: 0, top: i * 70 }}
                  initial={{ y: 300, rotate: 0, opacity: 0 }} animate={{ y: 0, rotate: (i - (arr.length - 1) / 2) * 5, opacity: 1 }}
                  transition={{ delay: 0.4 + i * 0.18, type: 'spring', stiffness: 120, damping: 15 }}>
                  <StubFront stub={st} name={st.travelerName || name} />
                </motion.div>
              ))}
            </div>
          </>
        ),
      });
      s.push({
        key: 'flights', bg: 'var(--yellow)', fg: ink, body: (
          <>
            <motion.div className="kicker" {...rise()}>You took</motion.div>
            <div className="big" style={{ fontSize: 210, marginTop: 10 }}><CountUp to={w.totals.flights} /></div>
            <motion.div className="say" {...rise(0.3)}>flights</motion.div>
            <motion.div className="sub" style={{ marginTop: 26 }} {...rise(0.6)}>through <b style={{ fontFamily: 'var(--f-code)', fontSize: 40, fontWeight: 900 }}>{w.totals.airports.length}</b> airports</motion.div>
            <motion.div className="deco" style={{ right: 10, bottom: 60 }} {...pop(0.8, 10)}><Sticker id="default-plane" size={170} /></motion.div>
          </>
        ),
      });
      s.push({
        key: 'km', bg: 'var(--sky)', fg: ink, body: (
          <>
            <motion.div className="kicker" {...rise()}>You flew about</motion.div>
            <div className="big" style={{ fontSize: 120, marginTop: 14 }}><CountUp to={w.totals.km} /></div>
            <motion.div className="say" {...rise(0.3)}>kilometers</motion.div>
            <motion.div className="sub" style={{ marginTop: 26, fontSize: 22 }} {...rise(0.7)}>
              {w.aroundEarth >= 1 ? <>That's <b>{w.aroundEarth.toFixed(1)}×</b> around the Earth.</> : <>That's <b>{Math.max(1, Math.round(w.aroundEarth * 100))}%</b> of the way around the Earth.</>}
            </motion.div>
            <motion.div className="deco" style={{ right: 0, bottom: 40 }} {...pop(0.9, -8)}><Sticker id="rare-globe" size={210} /></motion.div>
          </>
        ),
      });
      if (w.newAirports.length || w.newCountries.length) s.push({
        key: 'new', bg: THEMES.tropical.accent, fg: cream, body: (
          <>
            <motion.div className="kicker" {...rise()}>New on the map</motion.div>
            {w.newCountries.length > 0 && (
              <motion.div {...rise(0.15)} style={{ marginTop: 18 }}>
                <div className="big" style={{ fontSize: 130 }}>{w.newCountries.length}</div>
                <div className="say">new {w.newCountries.length === 1 ? 'country' : 'countries'}</div>
                <div className="sub" style={{ marginTop: 6 }}>{w.newCountries.map(c => getAirport(w.stubs.find(s => getAirport(s.to)?.country === c)?.to ?? '')?.countryName ?? c).join(' · ')}</div>
              </motion.div>
            )}
            <motion.div {...rise(0.45)} style={{ marginTop: 26 }}>
              <div className="say" style={{ fontSize: 30 }}>{w.newAirports.length} first-time airport{w.newAirports.length === 1 ? '' : 's'}</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                {w.newAirports.slice(0, 12).map((a, i) => (
                  <motion.span key={a} {...pop(0.6 + i * 0.06, (i % 3 - 1) * 5)} style={{ fontFamily: 'var(--f-code)', fontWeight: 900, fontSize: 28, background: 'var(--cream)', color: THEMES.tropical.ink, padding: '2px 10px', borderRadius: 10, display: 'inline-block' }}>{a}</motion.span>
                ))}
              </div>
            </motion.div>
          </>
        ),
      });
      const longest = [...w.stubs].sort((a, b) => routeKm(b.from, b.to) - routeKm(a.from, a.to))[0];
      const repeated = w.topRoute && w.topRoute.count >= 2;
      const A = repeated ? w.topRoute!.a : longest.from, B = repeated ? w.topRoute!.b : longest.to;
      s.push({
        key: 'route', bg: 'var(--ink)', fg: cream, body: (
          <>
            <motion.div className="kicker" {...rise()}>{repeated ? 'Your top route' : 'Your longest flight'}</motion.div>
            <motion.div {...rise(0.15)} className="big" style={{ fontSize: 132, color: 'var(--yellow)', marginTop: 28 }}>{A}</motion.div>
            <motion.div {...rise(0.3)} style={{ fontSize: 40, margin: '4px 0' }}>{repeated ? '⇅' : '↓'}</motion.div>
            <motion.div {...rise(0.45)} className="big" style={{ fontSize: 132, color: 'var(--yellow)' }}>{B}</motion.div>
            <motion.div className="sub" style={{ marginTop: 22, fontSize: 20 }} {...rise(0.7)}>
              {cityName(A)} and {cityName(B)}{repeated ? <>, <b>{w.topRoute!.count} times</b>.</> : <>, about <b>{formatKm(routeKm(A, B))} km</b>.</>}
            </motion.div>
          </>
        ),
      });
      if (w.seat) {
        const p = SEAT_PERSONALITY[w.seat];
        s.push({
          key: 'seat', bg: 'var(--pink)', fg: ink, body: (
            <>
              <motion.div className="kicker" {...rise()}>Your seat personality</motion.div>
              <motion.div {...rise(0.2)} style={{ margin: '34px 0 20px' }}><SeatRow pick={w.seat} /></motion.div>
              <motion.div className="say" style={{ fontSize: 50 }} {...rise(0.4)}>{p.title}</motion.div>
              <motion.div className="sub" style={{ marginTop: 14 }} {...rise(0.6)}>{p.line}</motion.div>
              <motion.div className="hint" style={{ marginTop: 'auto' }} {...rise(0.8)}>A fun guess from your seat letters. Planes don't all agree on which letter is the window.</motion.div>
            </>
          ),
        });
      }
      if (w.vibe) {
        const t = THEMES[w.vibe];
        s.push({
          key: 'vibe', bg: t.accent, fg: cream, body: (
            <>
              <motion.div className="kicker" {...rise()}>Your travel vibe</motion.div>
              <div style={{ position: 'relative', height: 300, marginTop: 10 }}>
                {t.stickers.slice(0, 3).map((id, i) => (
                  <motion.div key={id} className="deco" style={{ left: [0, 150, 70][i], top: [10, 30, 140][i] }} {...pop(0.2 + i * 0.2, [-10, 12, -4][i])}>
                    <Sticker id={id} size={[170, 150, 170][i]} />
                  </motion.div>
                ))}
              </div>
              <motion.div className="say" style={{ fontSize: 54 }} {...rise(0.9)}>You were a {t.vibe} traveler</motion.div>
            </>
          ),
        });
      }
      if (w.busiestMonth) s.push({
        key: 'month', bg: 'var(--cream)', fg: ink, body: (
          <>
            <motion.div className="kicker" {...rise()}>Your busiest month</motion.div>
            <motion.div className="big" style={{ fontSize: Math.min(150, 620 / w.busiestMonth.name.length), color: 'var(--red)', marginTop: 40 }} {...rise(0.15)}>{w.busiestMonth.name.toUpperCase()}</motion.div>
            <motion.div className="say" style={{ marginTop: 18 }} {...rise(0.4)}>{w.busiestMonth.count} flight{w.busiestMonth.count === 1 ? '' : 's'}</motion.div>
            <motion.div className="deco" style={{ right: 20, bottom: 50 }} {...pop(0.7, 8)}><Sticker id="default-suitcase" size={170} /></motion.div>
          </>
        ),
      });
    }
    if (w.photos.length >= 2) s.push({
      key: 'photos', bg: '#0e1630', fg: cream, body: (
        <>
          <motion.div className="kicker" {...rise()}>Favorites</motion.div>
          <motion.div className="say" style={{ margin: '10px 0 22px' }} {...rise(0.1)}>The year in pictures</motion.div>
          <Collage photos={w.photos.slice(0, 9)} />
        </>
      ),
    });
    s.push({ key: 'share', bg: 'var(--ink)', fg: cream, noAuto: true, body: share });
    void last;
    return s;
  }, [w, share, name]);
}

function Collage({ photos }: { photos: Blob[] }) {
  return <div className="collage">{photos.map((p, i) => <CollageImg key={i} blob={p} i={i} />)}</div>;
}
function CollageImg({ blob, i }: { blob: Blob; i: number }) {
  const url = usePhotoUrl(blob);
  return <motion.img src={url} alt="" {...pop(0.2 + i * 0.1, ((i * 37) % 11) - 5)} />;
}

function SeatRow({ pick }: { pick: 'window' | 'aisle' | 'middle' }) {
  const seats = ['window', 'middle', 'aisle', null, 'aisle', 'middle', 'window'] as const;
  return (
    <div style={{ display: 'flex', gap: 6, justifyContent: 'center' }}>
      {seats.map((s, i) => s === null ? <div key={i} style={{ width: 20 }} /> : (
        <motion.div key={i} animate={s === pick ? { y: [0, -10, 0] } : {}} transition={{ repeat: Infinity, duration: 1.4, delay: i * 0.1 }}
          style={{ width: 40, height: 54, borderRadius: '12px 12px 8px 8px', border: '3px solid var(--ink)', background: s === pick ? 'var(--red)' : 'var(--cream)', boxShadow: '0 4px 0 var(--ink)' }} />
      ))}
    </div>
  );
}

/* ---------- share card: highlights only, no private details ---------- */
function ShareCard({ w, innerRef, name }: { w: WrapData; innerRef: React.Ref<HTMLDivElement>; name?: string }) {
  const theme = w.vibe ? THEMES[w.vibe] : THEMES.default;
  const seat = w.seat ? SEAT_PERSONALITY[w.seat].title : null;
  const route = w.topRoute && w.topRoute.count >= 2 ? `${w.topRoute.a} ⇅ ${w.topRoute.b}` : w.stubs.length ? `${w.stubs[0].from} → ${w.stubs[0].to}` : '';
  const stat = (n: ReactNode, l: string, bg: string, fg = 'var(--ink)') => (
    <div style={{ background: bg, color: fg, border: '3px solid var(--ink)', borderRadius: 16, padding: '8px 12px', boxShadow: '0 4px 0 var(--ink)' }}>
      <div style={{ fontFamily: 'var(--f-code)', fontWeight: 900, fontSize: 44, lineHeight: .9 }}>{n}</div>
      <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, letterSpacing: '.12em', textTransform: 'uppercase', marginTop: 4 }}>{l}</div>
    </div>
  );
  return (
    <div className="share-card" ref={innerRef} style={{ backgroundImage: getComputedStyle(document.body).backgroundImage }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div className="brand" style={{ fontSize: 40 }}>boarded</div>
        <div style={{ fontFamily: 'var(--f-code)', fontWeight: 900, fontSize: 34, color: 'var(--ink)' }}>{w.year}</div>
      </div>
      <div style={{ fontFamily: 'var(--f-brand)', fontSize: name ? 30 : 34, lineHeight: 1, marginTop: 16, overflowWrap: 'anywhere' }}>{name ? possessive(name) : 'My'} {w.year}<br />in the air</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 18 }}>
        {stat(w.totals.flights, w.totals.flights === 1 ? 'flight' : 'flights', 'var(--red)', 'var(--cream)')}
        {stat(formatKm(w.totals.km), 'km, about', 'var(--yellow)')}
        {stat(w.totals.airports.length, w.totals.airports.length === 1 ? 'airport' : 'airports', 'var(--cream)')}
        {stat(w.totals.countries.length, w.totals.countries.length === 1 ? 'country' : 'countries', 'var(--cream)')}
      </div>
      <div style={{ marginTop: 16, background: 'var(--ink)', color: 'var(--cream)', borderRadius: 16, padding: '10px 14px' }}>
        <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, letterSpacing: '.14em', opacity: .8 }}>{w.topRoute && w.topRoute.count >= 2 ? 'TOP ROUTE' : 'FIRST FLIGHT'}</div>
        <div style={{ fontFamily: 'var(--f-code)', fontWeight: 900, fontSize: 40, color: 'var(--yellow)', lineHeight: 1 }}>{route}</div>
      </div>
      <div style={{ marginTop: 14, fontWeight: 700, fontSize: 16, lineHeight: 1.35 }}>
        {w.vibe && <div>✦ {theme.vibe} traveler</div>}
        {seat && <div>✦ {seat}</div>}
        {w.newCountries.length > 0 && <div>✦ {w.newCountries.length} new countr{w.newCountries.length === 1 ? 'y' : 'ies'}</div>}
      </div>
      <div style={{ position: 'absolute', right: -6, bottom: 56, display: 'flex' }}>
        {theme.stickers.slice(0, 2).map((id, i) => <Sticker key={id} id={id} size={i ? 104 : 120} style={{ transform: `rotate(${i ? 10 : -8}deg)`, marginLeft: i ? -26 : 0 }} />)}
      </div>
      <div style={{ marginTop: 'auto', fontFamily: 'var(--f-mono)', fontSize: 9, letterSpacing: '.08em', color: 'var(--ink-2)', maxWidth: 190, lineHeight: 1.5 }}>
        NEVER POST YOUR BOARDING PASS.<br />SHARE YOUR STUB INSTEAD.
      </div>
    </div>
  );
}

export function Wrap({ stubs, year, onClose, notify, travelerName = '', showNameOnShares = false }: { stubs: Stub[]; year: number; onClose: () => void; notify: (t: string) => void; travelerName?: string; showNameOnShares?: boolean }) {
  const w = useMemo(() => buildWrap(stubs, year), [stubs, year]);
  const cardRef = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);

  const doShare = async () => {
    if (!cardRef.current) return;
    setBusy(true);
    try {
      const blob = await nodeToPng(cardRef.current, 3); // 1080 × 1920
      const r = await shareOrDownload(blob, `boarded-wrap-${year}.png`, `My ${year} in the air ✈️ #boarded`);
      if (r === 'downloaded') notify('Share card saved');
    } catch { notify('Could not make the image'); }
    setBusy(false);
  };

  const share = (
    <>
      <motion.div className="kicker" {...rise()}>That's a wrap</motion.div>
      <div style={{ flex: 1, display: 'grid', placeItems: 'center', minHeight: 0, margin: '10px 0' }}>
        <ScaledCard><ShareCard w={w} innerRef={cardRef} name={showNameOnShares ? travelerName : undefined} /></ScaledCard>
      </div>
      <div style={{ display: 'grid', gap: 8, position: 'relative', zIndex: 6 }}>
        <button className="btn block yellow" onClick={doShare} disabled={busy}><Icon name="share" /> {busy ? 'Making your card…' : 'Share my Wrap'}</button>
        <p style={{ fontSize: 12, opacity: .75, textAlign: 'center', margin: 0 }}>{showNameOnShares && travelerName ? 'Shows your name, routes and totals. No booking codes.' : 'Shows routes and totals only. No names, no booking codes.'}</p>
      </div>
    </>
  );

  const slides = useSlides(w, share, travelerName);
  const [i, setI] = useState(0);
  const go = (d: number) => setI(x => { const n = x + d; if (n < 0) return 0; if (n >= slides.length) { return x; } return n; });
  const slide = slides[i];

  useEffect(() => {
    if (slide.noAuto) return;
    const t = setTimeout(() => go(1), SLIDE_MS);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="wrap">
      <div className="wrap-stage">
        <div className="wrap-bars">
          {slides.map((s, k) => (
            <i key={s.key}><motion.b key={`${s.key}-${i}`} initial={{ width: k < i ? '100%' : '0%' }} animate={{ width: k < i ? '100%' : k === i ? '100%' : '0%' }}
              transition={{ duration: k === i && !s.noAuto ? SLIDE_MS / 1000 : 0, ease: 'linear' }} /></i>
          ))}
        </div>
        <button className="icon-btn wrap-close" onClick={onClose} aria-label="Close Wrap"><Icon name="close" /></button>
        <AnimatePresence mode="popLayout">
          <motion.div key={slide.key} className="slide" style={{ background: slide.bg, color: slide.fg }}
            initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.35 }}>
            {slide.body}
          </motion.div>
        </AnimatePresence>
        {!slide.noAuto && <>
          <button className="wrap-tap" style={{ left: 0, width: '35%' }} onClick={() => go(-1)} aria-label="Previous" />
          <button className="wrap-tap" style={{ right: 0, width: '65%' }} onClick={() => go(1)} aria-label="Next" />
        </>}
        {slide.noAuto && i > 0 && <button className="wrap-tap" style={{ left: 0, width: 56, top: 60, bottom: 160 }} onClick={() => go(-1)} aria-label="Previous" />}
      </div>
    </div>
  );
}

function ScaledCard({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.8);
  useEffect(() => {
    const el = ref.current?.parentElement; if (!el) return;
    const ro = new ResizeObserver(() => setScale(Math.min(1, el.clientWidth / 360, el.clientHeight / 640)));
    ro.observe(el); return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} style={{ width: 360 * scale, height: 640 * scale, borderRadius: 18, overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,.4)' }}>
      <div style={{ transform: `scale(${scale})`, transformOrigin: 'top left', width: 360, height: 640 }}>{children}</div>
    </div>
  );
}
