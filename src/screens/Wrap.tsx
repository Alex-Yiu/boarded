import { animate, AnimatePresence, motion, useAnimationFrame, useMotionValue, useTransform } from 'framer-motion';
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { StubBack, StubFront } from '../components/StubCard';
import { Icon } from '../components/ui';
import { usePhotoUrl } from '../components/usePhotoUrl';
import { cityName, getAirport } from '../lib/airports';
import { routeKm } from '../lib/geo';
import { possessive } from '../lib/name';
import { nodeToPng, shareOrDownload, toStory } from '../lib/share';
import { buildWrap, formatKm, SEAT_PERSONALITY, type Wrap as WrapData } from '../lib/stats';
import { THEMES } from '../lib/themes';
import type { Stub } from '../lib/types';
import { Sticker } from '../stickers/Sticker';
import { Motif, type MotifKind } from '../components/Motif';

const SLIDE_MS = 6500;
const INK = '#111216', CREAM = '#fbfaf6', RED = '#e5432f', GOLD = '#f0be45', TEAL = '#138a7e';

/* ---------- motion helpers ---------- */
function CountUp({ to, decimals = 0 }: { to: number; decimals?: number }) {
  const v = useMotionValue(0);
  const text = useTransform(v, n => n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }));
  useEffect(() => { const c = animate(v, to, { duration: 1.6, ease: [0.2, 0.8, 0.2, 1] }); return c.stop; }, [to, v]);
  return <motion.span>{text}</motion.span>;
}
const rise = (d = 0) => ({ initial: { y: 28, opacity: 0 }, animate: { y: 0, opacity: 1 }, transition: { delay: d, duration: .8, ease: [0.2, 0.8, 0.2, 1] as const } });
const fade = (d = 0) => ({ initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { delay: d, duration: .8 } });
const pop = (d = 0, r = 0) => ({ initial: { scale: 0, rotate: r - 25 }, animate: { scale: 1, rotate: r }, transition: { delay: d, type: 'spring' as const, stiffness: 260, damping: 16 } });

/* ---------- backdrop: solid colour + a quiet travel detail ---------- */
interface Back { base: string; motif: MotifKind; mo?: number }
function Backdrop({ base, motif, mo, fg }: Back & { fg: string }) {
  return <div className="aura" style={{ background: base }}><Motif kind={motif} color={fg} opacity={mo ?? .09} /></div>;
}

interface SlideDef { key: string; back: Back; fg: string; hi: string; body: ReactNode; noAuto?: boolean }

/* ---------- graphics ---------- */
/**
 * How far around the Earth you flew: a globe that turns in place (meridians drawn
 * from a rotating angle, clipped to the sphere) inside a progress ring, with a
 * plane flying the ring up to your distance.
 */
function EarthRing({ fraction }: { fraction: number }) {
  const laps = Math.floor(fraction), part = fraction - laps;
  const done = laps >= 1 && part < .01 ? 1 : part; // exactly round the world: full ring
  const R = 92, C = 2 * Math.PI * R, g = 46;
  const ring = `M110,${110 - R} a${R},${R} 0 1,1 0,${2 * R} a${R},${R} 0 1,1 0,-${2 * R}`;
  const [phase, setPhase] = useState(0);
  useAnimationFrame(t => setPhase((t / 6000) % 1));
  const meridians = [0, 1, 2, 3, 4, 5].map(i => {
    const a = ((i / 6 + phase) % 1) * Math.PI; // 0..π across the visible face
    return { rx: Math.abs(Math.cos(a)) * g, side: Math.cos(a) >= 0 ? 1 : -1, front: Math.sin(a) };
  });
  return (
    <svg viewBox="0 0 220 220" width="220" height="220" aria-hidden style={{ overflow: 'visible' }}>
      <defs><clipPath id="globe-clip"><circle cx="110" cy="110" r={g} /></clipPath></defs>
      <circle cx="110" cy="110" r={R} fill="none" stroke="currentColor" strokeOpacity=".14" strokeWidth="2" />
      {laps >= 1 && done < 1 && <circle cx="110" cy="110" r={R + 9} fill="none" stroke={GOLD} strokeOpacity=".45" strokeWidth="1.5" />}
      <motion.path d={ring} fill="none" stroke={GOLD} strokeWidth="4" strokeLinecap="round"
        strokeDasharray={C} initial={{ strokeDashoffset: C }} animate={{ strokeDashoffset: C * (1 - Math.max(done, .015)) }}
        transition={{ delay: .5, duration: 2, ease: [0.3, 0.7, 0.2, 1] }} />
      <motion.g style={{ offsetPath: `path("${ring}")`, offsetRotate: 'auto' } as CSSProperties}
        initial={{ offsetDistance: '0%' }} animate={{ offsetDistance: `${Math.max(done, .015) * 100}%` }} transition={{ delay: .5, duration: 2, ease: [0.3, 0.7, 0.2, 1] }}>
        <circle r="11" fill={GOLD} />
        <path transform="translate(-6.5 -4.6) scale(.42) translate(-10 0)" d="M33 12c0-1.2-1.4-2-3-2h-5.5L19 2.5h-2.6l3 7.5h-5.2L12 7.2h-2l1.4 4.8L10 16.8h2l2.2-2.8h5.2l-3 7.5H19l5.5-7.5H30c1.6 0 3-.8 3-2Z" fill={INK} />
      </motion.g>
      {/* globe */}
      <circle cx="110" cy="110" r={g} fill="currentColor" fillOpacity=".06" stroke="currentColor" strokeOpacity=".55" strokeWidth="1.4" />
      <g clipPath="url(#globe-clip)" fill="none" stroke="currentColor" strokeWidth="1.1">
        {[-.66, -.33, 0, .33, .66].map(k => <ellipse key={k} cx="110" cy={110 + k * g} rx={g * Math.sqrt(1 - k * k)} ry={g * Math.sqrt(1 - k * k) * .18} strokeOpacity=".3" />)}
        {meridians.map((m, i) => (
          <path key={i} strokeOpacity={.18 + .37 * m.front}
            d={`M110,${110 - g} A${Math.max(m.rx, .01)},${g} 0 0,${m.side > 0 ? 1 : 0} 110,${110 + g}`} />
        ))}
      </g>
      <circle cx="96" cy="94" r="14" fill="#fff" fillOpacity=".05" />
    </svg>
  );
}

/** Slim top-down airliner in brand colours; seats of your type highlighted, one marked "you". */
function SeatPlane({ pick }: { pick: 'window' | 'aisle' | 'middle' }) {
  const cols = [131.5, 137.5, 143.5, 151.5, 157.5, 163.5];
  const hi = { window: [0, 5], middle: [1, 4], aisle: [2, 3] }[pick];
  const rows = Array.from({ length: 30 }, (_, r) => 76 + r * 8.6).filter(y => y < 172 || y > 246); // over-wing exits left clear
  const youRow = 6, youCol = hi[1];
  const line = { stroke: INK, strokeOpacity: .5, strokeWidth: .9, strokeLinejoin: 'round' as const };
  return (
    <svg viewBox="0 0 300 440" style={{ width: '100%', maxWidth: 300, height: 'auto', display: 'block', margin: '0 auto' }} aria-hidden>
      <defs>
        <linearGradient id="fus" x1="0" x2="1"><stop offset="0" stopColor="#dcd6ca" /><stop offset=".35" stopColor="#fffdf8" /><stop offset=".65" stopColor="#fffdf8" /><stop offset="1" stopColor="#d9d3c6" /></linearGradient>
        <linearGradient id="wng" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fbf8f1" /><stop offset="1" stopColor="#e2dccf" /></linearGradient>
      </defs>
      {/* wings */}
      <path d="M131,168 L12,276 Q8,284 17,285 L131,238 Z" fill="url(#wng)" {...line} />
      <path d="M169,168 L288,276 Q292,284 283,285 L169,238 Z" fill="url(#wng)" {...line} />
      <path d="M131,171 L14,278" stroke={RED} strokeWidth="3" strokeLinecap="round" />
      <path d="M169,171 L286,278" stroke={RED} strokeWidth="3" strokeLinecap="round" />
      <path d="M60,252 l3,8 M90,238 l3,8 M240,252 l-3,8 M210,238 l-3,8" stroke={INK} strokeOpacity=".3" strokeWidth=".8" />
      {/* engines */}
      {[[86, 205], [202, 205]].map(([x, y]) => (
        <g key={x}>
          <rect x={x} y={y} width="12" height="34" rx="5" fill="url(#fus)" {...line} />
          <ellipse cx={x + 6} cy={y + 2.5} rx="5" ry="2" fill="#bfb8aa" />
        </g>
      ))}
      {/* tailplane */}
      <path d="M140,372 L92,410 Q89,416 96,417 L141,401 Z" fill="url(#wng)" {...line} />
      <path d="M160,372 L208,410 Q211,416 204,417 L159,401 Z" fill="url(#wng)" {...line} />
      <path d="M140,374 L93,411 M160,374 L207,411" stroke={RED} strokeWidth="2.4" strokeLinecap="round" />
      {/* fuselage */}
      <path d="M150,8 C162,8 171,32 171,62 L171,330 C171,372 160,410 153,430 L147,430 C140,410 129,372 129,330 L129,62 C129,32 138,8 150,8 Z" fill="url(#fus)" {...line} />
      <path d="M150,382 L150,430" stroke={RED} strokeWidth="3.2" strokeLinecap="round" />
      <path d="M141,34 Q150,27 159,34 L157,39 Q150,35 143,39 Z" fill={INK} fillOpacity=".75" />
      {/* seats */}
      {rows.map((y, r) => cols.map((x, c) => {
        const on = hi.includes(c);
        return (
          <motion.rect key={`${r}-${c}`} x={x} y={y} width="5" height="6" rx="1.4"
            initial={{ opacity: 0 }} animate={{ opacity: on ? 1 : .22, fill: on ? RED : INK }}
            transition={{ delay: .2 + r * .025, duration: .4, fill: { delay: .8 + r * .03 } }}
/>
        );
      }))}
      <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.8 }}>
        <motion.circle cx={cols[youCol] + 2.5} cy={rows[youRow] + 3} r="7" fill="none" stroke={RED} strokeWidth="1.2"
          animate={{ r: [6, 13, 6], opacity: [1, 0, 1] }} transition={{ repeat: Infinity, duration: 2, delay: 2 }} />
        <path d={`M${cols[youCol] + 8},${rows[youRow] + 3} H232`} stroke={INK} strokeWidth=".9" strokeDasharray="2 3" />
        <rect x="234" y={rows[youRow] - 6} width="36" height="18" rx="9" fill={INK} />
        <text x="252" y={rows[youRow] + 6.5} textAnchor="middle" fontFamily="'Martian Mono', monospace" fontSize="8.5" fontWeight={600} letterSpacing="1" fill={CREAM}>YOU</text>
      </motion.g>
    </svg>
  );
}

function countryNameFor(stubs: Stub[], country: string) {
  for (const s of stubs) for (const c of [s.from, s.to]) { const a = getAirport(c); if (a?.country === country) return a.countryName; }
  return country;
}

/** A small map of the year: real airport positions, arcs for each route, drawn in one by one. */
function RouteMap({ stubs }: { stubs: Stub[] }) {
  const pts = new Map<string, { x: number; y: number }>();
  const codes = [...new Set(stubs.flatMap(s => [s.from, s.to]))].filter(c => getAirport(c));
  if (!codes.length) return null;
  const lon = codes.map(c => getAirport(c)!.lon), lat = codes.map(c => getAirport(c)!.lat);
  const W = 330, H = 160, pad = 24;
  const lo0 = Math.min(...lon), lo1 = Math.max(...lon), la0 = Math.min(...lat), la1 = Math.max(...lat);
  const spanLo = Math.max(lo1 - lo0, 8), spanLa = Math.max(la1 - la0, 6);
  const midLo = (lo0 + lo1) / 2, midLa = (la0 + la1) / 2;
  for (const c of codes) {
    const a = getAirport(c)!;
    pts.set(c, { x: W / 2 + ((a.lon - midLo) / spanLo) * (W - pad * 2), y: H / 2 - ((a.lat - midLa) / spanLa) * (H - pad * 2) });
  }
  const routes = [...new Map(stubs.map(s => [[s.from, s.to].sort().join('-'), s])).values()].filter(s => pts.has(s.from) && pts.has(s.to)).slice(-10);
  const arc = (a: { x: number; y: number }, b: { x: number; y: number }) => {
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, d = Math.hypot(b.x - a.x, b.y - a.y);
    return `M${a.x},${a.y} Q${mx},${my - Math.max(18, d * .35)} ${b.x},${b.y}`;
  };
  const last = routes[routes.length - 1];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }} aria-hidden>
      {routes.map((s, i) => (
        <motion.path key={s.id} d={arc(pts.get(s.from)!, pts.get(s.to)!)} fill="none" stroke={CREAM} strokeOpacity=".5" strokeWidth="1.3"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: .5 + i * .18, duration: 1, ease: 'easeInOut' }} />
      ))}
      {last && (
        <motion.g initial={{ offsetDistance: '0%', opacity: 0 }} animate={{ offsetDistance: '100%', opacity: [0, 1, 1, 0] }}
          transition={{ delay: .8 + routes.length * .18, duration: 2.6, ease: 'easeInOut', repeat: Infinity, repeatDelay: 1.2 }}
          style={{ offsetPath: `path("${arc(pts.get(last.from)!, pts.get(last.to)!)}")`, offsetRotate: 'auto' } as CSSProperties}>
          <path d="M8 0c0-.6-.7-1-1.5-1H4.2L1.5-4.6H.2L1.6-1H-.9L-2-2.4h-1l.7 2.4L-3 2.4h1L-.9 1h2.5L.2 4.6h1.3L4.2 1h2.3C7.3 1 8 .6 8 0Z" fill={GOLD} transform="scale(1.7)" />
        </motion.g>
      )}
      {[...pts].map(([c, p], i, all) => {
        const crowded = all.slice(0, i).some(([, q]) => Math.hypot(q.x - p.x, q.y - p.y) < 22);
        return (
          <motion.g key={c} initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: .3 + i * .06 }} style={{ transformOrigin: `${p.x}px ${p.y}px` }}>
            <circle cx={p.x} cy={p.y} r="7" fill={GOLD} fillOpacity=".2" />
            <circle cx={p.x} cy={p.y} r="2.8" fill={GOLD} />
            {!crowded && <text x={p.x} y={p.y + 16} textAnchor="middle" fontFamily="'Martian Mono', monospace" fontSize="8" letterSpacing=".8" fill={CREAM} fillOpacity=".75">{c}</text>}
          </motion.g>
        );
      })}
    </svg>
  );
}

function MonthBars({ stubs, hi }: { stubs: Stub[]; hi: string }) {
  const counts = new Array(12).fill(0);
  for (const s of stubs) counts[+s.date.slice(5, 7) - 1]++;
  const max = Math.max(...counts, 1);
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, minmax(0,1fr))', gap: 6, alignItems: 'end', height: 130, width: '100%' }}>
      {counts.map((c, i) => (
        <div key={i} style={{ display: 'grid', gap: 6, justifyItems: 'center' }}>
          <motion.div initial={{ height: 0 }} animate={{ height: Math.max(4, (c / max) * 100) }} transition={{ delay: .6 + i * .05, type: 'spring', stiffness: 120, damping: 14 }}
            style={{ width: '100%', borderRadius: 4, background: c === max ? hi : 'rgba(251,250,246,.2)' }} />
          <span style={{ fontFamily: 'var(--f-mono)', fontSize: 9, opacity: .55 }}>{'JFMAMJJASOND'[i]}</span>
        </div>
      ))}
    </div>
  );
}

function CollageImg({ blob, i }: { blob: Blob; i: number }) {
  const url = usePhotoUrl(blob);
  return <motion.img src={url} alt="" {...pop(.2 + i * .08, ((i * 37) % 9) - 4)} />;
}

/* ---------- slides ---------- */
function useSlides(w: WrapData, share: ReactNode, name: string, friendly: string): SlideDef[] {
  return useMemo(() => {
    const s: SlideDef[] = [];
    const whose = friendly ? possessive(friendly) : 'Your';

    if (w.quiet) {
      const star = w.stubs[0];
      s.push({
        key: 'one', fg: CREAM, hi: GOLD, back: { base: INK, motif: 'graticule' }, body: (
          <>
            <motion.div className="kicker" {...fade()}>{w.year} · {w.stubs.length === 1 ? 'one flight' : 'two flights'}</motion.div>
            <motion.div className="say" style={{ fontSize: 38, margin: '14px 0 30px' }} {...rise(.1)}>{whose} one big <em>adventure</em></motion.div>
            <motion.div {...rise(.35)} style={{ rotate: -2 }}><StubFront stub={star} name={star.travelerName || name} /></motion.div>
            {star.photo || star.note ? <motion.div {...rise(.6)} style={{ marginTop: 22, rotate: 1.5 }}><StubBack stub={star} /></motion.div> : null}
            {w.stubs[1] && <motion.div className="sub" style={{ marginTop: 22 }} {...fade(.9)}>…and {cityName(w.stubs[1].from)} to {cityName(w.stubs[1].to)}, too.</motion.div>}
          </>
        ),
      });
    } else {
      s.push({
        key: 'intro', fg: CREAM, hi: GOLD, back: { base: INK, motif: 'graticule', mo: .1 }, body: (
          <>
            <motion.div className="kicker" {...fade()}>Boarded · Travel Wrap</motion.div>
            <motion.div className="say" style={{ fontSize: friendly ? 40 : 46, marginTop: 14 }} {...rise(.1)}>{whose} {w.year}<br /><em>in the air</em></motion.div>
            <motion.div {...fade(.3)} style={{ margin: '22px 0 0' }}><RouteMap stubs={w.stubs} /></motion.div>
            <div style={{ position: 'relative', flex: 1, marginTop: 14 }}>
              {w.stubs.slice(-3).map((st, i, arr) => (
                <motion.div key={st.id} style={{ position: 'absolute', left: 0, right: 0, top: i * 44, zIndex: i + 1 }}
                  initial={{ y: 260, rotate: 0, opacity: 0 }} animate={{ y: 0, rotate: (i - (arr.length - 1) / 2) * 3, opacity: 1 }}
                  transition={{ delay: .5 + i * .16, type: 'spring', stiffness: 110, damping: 17 }}>
                  <StubFront stub={st} name={st.travelerName || name} />
                </motion.div>
              ))}
            </div>
          </>
        ),
      });
      s.push({
        key: 'flights', fg: CREAM, hi: GOLD, back: { base: '#d63e2a', motif: 'ticket', mo: .16 }, body: (
          <div className="center">
            <motion.div className="kicker" {...fade()}>This year you boarded</motion.div>
            <div className="big" style={{ fontSize: 230, color: CREAM, marginTop: 18 }}><CountUp to={w.totals.flights} /></div>
            <motion.div className="say" style={{ fontSize: 40, marginTop: 6 }} {...rise(.3)}>flights</motion.div>
            <motion.div className="sub" {...rise(.7)} style={{ marginTop: 22 }}>
              Through <b>{w.totals.airports.length} airports</b> in <b>{w.totals.countries.length} {w.totals.countries.length === 1 ? 'country' : 'countries'}</b>. Every one of them a story.
            </motion.div>
          </div>
        ),
      });
      s.push({
        key: 'km', fg: CREAM, hi: GOLD, back: { base: '#0f2b2d', motif: 'contrails', mo: .12 }, body: (
          <div className="center">
            <motion.div className="kicker" {...fade()}>You flew about</motion.div>
            <div className="big" style={{ fontSize: w.totals.km >= 100000 ? 100 : 124, color: GOLD, marginTop: 18 }}><CountUp to={w.totals.km} /></div>
            <motion.div className="say" style={{ fontSize: 30, marginTop: 10 }} {...rise(.3)}>kilometers in the air</motion.div>
            <motion.div {...fade(.4)} style={{ margin: '26px 0 6px' }}><EarthRing fraction={w.aroundEarth} /></motion.div>
            <motion.div className="sub" {...rise(.9)}>
              {w.aroundEarth >= 1 ? <>That's <b>{w.aroundEarth.toFixed(1)}×</b> around the Earth.</> : <>That's <b>{Math.min(99, Math.max(1, Math.round(w.aroundEarth * 100)))}%</b> of the way around the Earth.</>}
            </motion.div>
          </div>
        ),
      });
      if (w.newAirports.length || w.newCountries.length) s.push({
        key: 'new', fg: INK, hi: TEAL, back: { base: '#f2ede2', motif: 'stamps', mo: .1 }, body: (
          <>
            <motion.div className="kicker" {...fade()}>New on your map</motion.div>
            {w.newCountries.length > 0 && (
              <motion.div {...rise(.1)} style={{ marginTop: 28 }}>
                <div className="big" style={{ fontSize: 170, color: TEAL }}>{w.newCountries.length}</div>
                <div className="say" style={{ fontSize: 34, marginTop: 8 }}>new {w.newCountries.length === 1 ? 'country' : 'countries'}</div>
                <div className="sub" style={{ marginTop: 10 }}>{w.newCountries.map(c => countryNameFor(w.stubs, c)).join(' · ')}</div>
              </motion.div>
            )}
            <motion.div {...rise(.45)} style={{ marginTop: 'auto' }}>
              <div className="kicker" style={{ marginBottom: 12 }}>{w.newAirports.length} first-time airport{w.newAirports.length === 1 ? '' : 's'}</div>
              <div className="place-list">
                {w.newAirports.slice(0, 12).map((a, i) => <motion.span key={a} {...pop(.6 + i * .05, ((i * 7) % 5) - 2)}>{a}</motion.span>)}
              </div>
            </motion.div>
          </>
        ),
      });
      const longest = [...w.stubs].sort((a, b) => routeKm(b.from, b.to) - routeKm(a.from, a.to))[0];
      const repeated = !!w.topRoute && w.topRoute.count >= 2;
      const A = repeated ? w.topRoute!.a : longest.from, B = repeated ? w.topRoute!.b : longest.to;
      s.push({
        key: 'route', fg: INK, hi: RED, back: { base: GOLD, motif: 'runway', mo: .1 }, body: (
          <>
            <motion.div className="kicker" {...fade()}>{repeated ? 'Your top route' : 'Your longest flight'}</motion.div>
            <motion.div {...rise(.15)} className="big" style={{ fontSize: 172, marginTop: 34 }}>{A}</motion.div>
            <motion.div {...fade(.3)} style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '12px 0' }}>
              <motion.div style={{ flex: 1, height: 2, background: RED, originX: 0 }} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: .4, duration: .8 }} />
              <motion.span initial={{ x: -40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: .9, type: 'spring' }} style={{ color: RED, display: 'flex' }}>
                <svg width="26" height="18" viewBox="10 0 26 24"><path d="M33 12c0-1.2-1.4-2-3-2h-5.5L19 2.5h-2.6l3 7.5h-5.2L12 7.2h-2l1.4 4.8L10 16.8h2l2.2-2.8h5.2l-3 7.5H19l5.5-7.5H30c1.6 0 3-.8 3-2Z" fill="currentColor" /></svg>
              </motion.span>
              <motion.div style={{ flex: 1, height: 2, background: RED, originX: 0 }} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 1, duration: .8 }} />
            </motion.div>
            <motion.div {...rise(.45)} className="big" style={{ fontSize: 172, textAlign: 'right' }}>{B}</motion.div>
            <motion.div className="say" style={{ marginTop: 'auto', fontSize: 24 }} {...rise(.7)}>
              {cityName(A)} and {cityName(B)}{repeated ? <>, <em>{w.topRoute!.count} times.</em></> : <>, <em>about {formatKm(routeKm(A, B))} km.</em></>}
            </motion.div>
          </>
        ),
      });
      if (w.seat) {
        const p = SEAT_PERSONALITY[w.seat];
        s.push({
          key: 'seat', fg: INK, hi: RED, back: { base: '#f6e4dc', motif: 'squiggle', mo: .07 }, body: (
            <>
              <motion.div className="kicker" {...fade()}>Your seat personality</motion.div>
              <div style={{ margin: '8px 0 0', flex: 1, minHeight: 0, display: 'grid', placeItems: 'center' }}><SeatPlane pick={w.seat} /></div>
              <motion.div className="say" style={{ fontSize: 34 }} {...rise(.5)}>{p.title.split(' ').slice(0, -1).join(' ')} <em>{p.title.split(' ').slice(-1)}</em></motion.div>
              <motion.div className="sub" style={{ marginTop: 10 }} {...rise(.7)}>{p.line}</motion.div>
            </>
          ),
        });
      }
      if (w.vibe) {
        const t = THEMES[w.vibe];
        s.push({
          key: 'vibe', fg: CREAM, hi: t.accent2, back: { base: t.accent, motif: 'squiggle', mo: .1 }, body: (
            <>
              <motion.div className="kicker" {...fade()}>Your travel vibe</motion.div>
              <div style={{ position: 'relative', height: 300, marginTop: 14 }}>
                {t.stickers.slice(0, 3).map((id, i) => (
                  <motion.div key={id} style={{ position: 'absolute', left: ['0%', '46%', '22%'][i], top: [6, 34, 140][i] }} {...pop(.25 + i * .18, [-9, 10, -3][i])}>
                    <motion.div animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 3 + i * .6, ease: 'easeInOut', delay: 1 + i * .3 }}>
                      <Sticker id={id} size={[160, 140, 156][i]} />
                    </motion.div>
                  </motion.div>
                ))}
              </div>
              <motion.div className="say" style={{ fontSize: 36, marginTop: 'auto' }} {...rise(.9)}>You were a <em>{t.vibe}</em> traveler</motion.div>
              <motion.div className="sub" style={{ marginTop: 12 }} {...rise(1.05)}>Based on where you flew this year.</motion.div>
            </>
          ),
        });
      }
      if (w.busiestMonth) s.push({
        key: 'month', fg: CREAM, hi: GOLD, back: { base: INK, motif: 'board', mo: .1 }, body: (
          <>
            <motion.div className="kicker" {...fade()}>Your busiest month</motion.div>
            <motion.div className="big" style={{ fontSize: Math.min(156, 640 / w.busiestMonth.name.length), color: GOLD, marginTop: 56 }} {...rise(.15)}>{w.busiestMonth.name.toUpperCase()}</motion.div>
            <motion.div className="say" style={{ marginTop: 16, fontSize: 32 }} {...rise(.4)}>{w.busiestMonth.count} flight{w.busiestMonth.count === 1 ? '' : 's'} <em>in one month.</em></motion.div>
            <div style={{ marginTop: 'auto' }}><MonthBars stubs={w.stubs} hi={GOLD} /></div>
          </>
        ),
      });
    }
    if (w.photos.length >= 2) s.push({
      key: 'photos', fg: CREAM, hi: GOLD, back: { base: INK, motif: 'ticket', mo: .08 }, body: (
        <>
          <motion.div className="kicker" {...fade()}>Favorites</motion.div>
          <motion.div className="say" style={{ margin: '14px 0 26px' }} {...rise(.1)}>The year in <em>pictures</em></motion.div>
          <div className="collage">{w.photos.slice(0, 9).map((p, i) => <CollageImg key={i} blob={p} i={i} />)}</div>
        </>
      ),
    });
    s.push({ key: 'share', fg: CREAM, hi: GOLD, noAuto: true, back: { base: '#1c1d22', motif: 'graticule', mo: .08 }, body: share });
    return s;
  }, [w, share, name, friendly]);
}

/* ---------- share card (exported at 1080 × 1920). Highlights only; name only if the user allowed it. ---------- */
function ShareCard({ w, innerRef, name }: { w: WrapData; innerRef: React.Ref<HTMLDivElement>; name?: string }) {
  const theme = w.vibe ? THEMES[w.vibe] : null;
  const seat = w.seat ? SEAT_PERSONALITY[w.seat].title : null;
  const repeated = !!w.topRoute && w.topRoute.count >= 2;
  const longest = [...w.stubs].sort((a, b) => routeKm(b.from, b.to) - routeKm(a.from, a.to))[0];
  const A = repeated ? w.topRoute!.a : longest?.from, B = repeated ? w.topRoute!.b : longest?.to;
  const mono: CSSProperties = { fontFamily: 'var(--f-mono)', fontSize: 8.5, letterSpacing: '.14em', textTransform: 'uppercase' };
  const head: CSSProperties = { fontFamily: 'var(--f-serif)', fontWeight: 700, fontStretch: '125%', letterSpacing: '-.03em' };
  const tile = (n: ReactNode, l: string, bg: string, fg: string) => (
    <div style={{ background: bg, color: fg, borderRadius: 14, padding: '11px 13px 10px' }}>
      <div style={{ fontFamily: 'var(--f-display)', fontWeight: 900, fontSize: 40, lineHeight: .88 }}>{n}</div>
      <div style={{ ...mono, marginTop: 7, opacity: .7 }}>{l}</div>
    </div>
  );
  const traits = [
    theme && ['Vibe', `${theme.vibe} traveler`],
    seat && ['Seat', seat],
    w.newCountries.length > 0 && ['New', `${w.newCountries.length} countr${w.newCountries.length === 1 ? 'y' : 'ies'}`],
  ].filter(Boolean) as [string, string][];
  const PERF = 372;

  return (
    <div className="share-card" ref={innerRef} style={{ background: '#16171c', padding: '26px 18px 18px', color: CREAM }}>
      <Motif kind="graticule" color={CREAM} opacity={.1} />
      <svg viewBox="0 0 360 640" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} aria-hidden>
        <path d="M-20,150 Q170,40 380,120" fill="none" stroke={GOLD} strokeOpacity=".5" strokeWidth="1.3" strokeDasharray="2 6" strokeLinecap="round" />
      </svg>
      <div style={{ position: 'relative', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 4px' }}>
        <div className="wordmark" style={{ fontSize: 15 }}>Boarded<i style={{ color: GOLD }}>.</i></div>
        <div style={{ ...mono, opacity: .8 }}>Travel Wrap · {w.year}</div>
      </div>
      <div style={{ ...head, position: 'relative', fontSize: name ? 25 : 30, lineHeight: 1.04, margin: '22px 4px 0', overflowWrap: 'anywhere', maxWidth: 236 }}>
        {name ? possessive(name) : 'My'} {w.year}<br /><span style={{ color: GOLD }}>in the air</span>
      </div>
      {theme && (
        <div style={{ position: 'absolute', right: 6, top: 52, width: 120, height: 110 }}>
          {theme.stickers.slice(0, 2).map((id, i) => (
            <Sticker key={id} id={id} size={i ? 66 : 84} style={{ position: 'absolute', right: i ? 64 : 0, top: i ? 44 : 0, transform: `rotate(${i ? 10 : -8}deg)` }} />
          ))}
        </div>
      )}

      <div style={{ position: 'relative', marginTop: 'auto', borderRadius: 18, background: '#f6f1e5', backgroundImage: 'var(--grain)', backgroundSize: '128px', color: INK, padding: '14px 14px 0', height: 438,
        WebkitMaskImage: `radial-gradient(circle at 0 ${PERF}px, transparent 10px, #000 10.5px), radial-gradient(circle at 100% ${PERF}px, transparent 10px, #000 10.5px)`,
        WebkitMaskComposite: 'source-in', maskImage: `radial-gradient(circle at 0 ${PERF}px, transparent 10px, #000 10.5px), radial-gradient(circle at 100% ${PERF}px, transparent 10px, #000 10.5px)`, maskComposite: 'intersect' } as CSSProperties}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7 }}>
          {tile(w.totals.flights, w.totals.flights === 1 ? 'Flight' : 'Flights', RED, '#fff')}
          {tile(formatKm(w.totals.km), 'Km, about', GOLD, INK)}
          {tile(w.totals.airports.length, w.totals.airports.length === 1 ? 'Airport' : 'Airports', '#fffdf7', INK)}
          {tile(w.totals.countries.length, w.totals.countries.length === 1 ? 'Country' : 'Countries', '#fffdf7', INK)}
        </div>
        {A && (
          <div style={{ marginTop: 7, background: INK, color: CREAM, borderRadius: 14, padding: '10px 13px 11px' }}>
            <div style={{ ...mono, opacity: .6 }}>{repeated ? `Top route · ${w.topRoute!.count}×` : 'Longest flight'}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 4 }}>
              <span style={{ fontFamily: 'var(--f-display)', fontWeight: 900, fontSize: 38, lineHeight: .9, color: GOLD }}>{A}</span>
              <span style={{ flex: 1, height: 1, background: 'rgba(251,250,246,.35)' }} />
              <svg width="16" height="12" viewBox="10 0 26 24"><path d="M33 12c0-1.2-1.4-2-3-2h-5.5L19 2.5h-2.6l3 7.5h-5.2L12 7.2h-2l1.4 4.8L10 16.8h2l2.2-2.8h5.2l-3 7.5H19l5.5-7.5H30c1.6 0 3-.8 3-2Z" fill={CREAM} /></svg>
              <span style={{ flex: 1, height: 1, background: 'rgba(251,250,246,.35)' }} />
              <span style={{ fontFamily: 'var(--f-display)', fontWeight: 900, fontSize: 38, lineHeight: .9, color: GOLD }}>{B}</span>
            </div>
          </div>
        )}
        <div style={{ marginTop: 10, padding: '0 2px' }}>
          {traits.map(([k, v], i) => (
            <div key={k} style={{ display: 'flex', alignItems: 'baseline', gap: 12, padding: '6px 0', borderTop: i ? '1px solid rgba(22,24,29,.1)' : 'none' }}>
              <span style={{ ...mono, color: 'var(--ink-2)', width: 32, flex: 'none' }}>{k}</span>
              <span style={{ ...head, fontSize: 14, lineHeight: 1.15 }}>{v}</span>
            </div>
          ))}
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: PERF, borderTop: '1.5px dashed rgba(22,24,29,.25)' }} />
        <div style={{ position: 'absolute', left: 16, right: 16, top: PERF + 12, bottom: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <div style={{ ...mono, fontSize: 7.5, color: 'var(--ink-2)', lineHeight: 1.7 }}>Never post your boarding pass.<br />Share your stub instead.</div>
          <div style={{ display: 'flex', gap: 2, height: 28 }}>
            {[3, 1, 2, 1, 3, 2, 1, 1, 3, 1, 2, 2, 1, 3].map((b, i) => <i key={i} style={{ width: b * 1.3, background: INK, opacity: .85 }} />)}
          </div>
        </div>
      </div>
    </div>
  );
}

export function Wrap({ stubs, year, onClose, notify, travelerName = '', friendlyName = '', showNameOnShares = false }: { stubs: Stub[]; year: number; onClose: () => void; notify: (t: string) => void; travelerName?: string; friendlyName?: string; showNameOnShares?: boolean }) {
  const w = useMemo(() => buildWrap(stubs, year), [stubs, year]);
  const cardRef = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);

  const doShare = async () => {
    if (!cardRef.current) return;
    setBusy(true);
    try {
      const blob = await nodeToPng(cardRef.current, 3);
      const r = await shareOrDownload(blob, `boarded-wrap-${year}.png`, `My ${year} in the air ✈️ #boarded`);
      if (r === 'downloaded') notify('Share card saved');
    } catch { notify('Could not make the image'); }
    setBusy(false);
  };

  const share = (
    <>
      <motion.div className="kicker" {...fade()}>Ready to share</motion.div>
      <div style={{ flex: 1, display: 'grid', placeItems: 'center', minHeight: 0, margin: '14px 0 18px' }}>
        <motion.div initial={{ y: 40, rotate: -4, opacity: 0, scale: .92 }} animate={{ y: 0, rotate: 0, opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 120, damping: 16, delay: .1 }}>
          <ScaledCard><ShareCard w={w} innerRef={cardRef} name={showNameOnShares ? friendlyName : undefined} /></ScaledCard>
        </motion.div>
      </div>
      <div style={{ display: 'grid', gap: 10, position: 'relative', zIndex: 6 }}>
        <motion.button className="btn block light" onClick={doShare} disabled={busy} whileTap={{ scale: .96 }}><Icon name="share" size={18} /> {busy ? 'Preparing…' : 'Share to your story'}</motion.button>
        <p style={{ fontSize: 12, opacity: .55, textAlign: 'center', margin: 0 }}>
          {showNameOnShares && friendlyName ? 'Shows your name, routes and totals. No booking codes.' : 'Routes and totals only. No names or booking codes.'}
        </p>
      </div>
    </>
  );

  // While a slide is being turned into an image, names are left off unless the user allowed them.
  const [capturing, setCapturing] = useState(false);
  const hideNames = capturing && !showNameOnShares;
  const slides = useSlides(w, share, hideNames ? '' : travelerName, hideNames ? '' : friendlyName);
  const [sharingSlide, setSharingSlide] = useState(false);
  const shareSlide = async () => {
    const node = document.querySelector<HTMLDivElement>(`[data-capture="${slide.key}"]`);
    if (!node) return;
    setSharingSlide(true); setCapturing(true);
    // Lay the slide out at exactly 9:16 for the capture, so its background reaches every edge of the story
    // (phones are taller than 9:16; fitting the phone-shaped slide left plain bands down the sides).
    const h = node.clientHeight, sw = Math.round(h * 9 / 16);
    node.classList.add('story');
    node.style.width = `${sw}px`;
    node.style.setProperty('--story-safe', `${Math.round(h * .06)}px`);
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    try {
      const shot = await nodeToPng(node, Math.min(3, 1920 / h));
      const blob = await toStory(shot, slide.back.base);
      const r = await shareOrDownload(blob, `boarded-wrap-${year}-${slide.key}.png`, `My ${year} in the air ✈️ #boarded`);
      if (r === 'downloaded') notify('Slide saved');
    } catch { notify('Could not make the image'); }
    node.classList.remove('story'); node.style.width = ''; node.style.removeProperty('--story-safe');
    setCapturing(false); setSharingSlide(false);
  };
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const go = (d: number) => { setDir(d); setI(x => Math.min(Math.max(x + d, 0), slides.length - 1)); };
  const slide = slides[i];

  useEffect(() => {
    if (slide.noAuto || sharingSlide) return;
    const t = setTimeout(() => go(1), SLIDE_MS);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, sharingSlide]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="wrap">
      <div className="wrap-stage">
        <AnimatePresence mode="popLayout" custom={dir}>
          <motion.div key={slide.key} className="slide" style={{ color: slide.fg, '--hi': slide.hi } as CSSProperties}
            initial={{ opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .96 }} transition={{ duration: .5, ease: [0.2, 0.8, 0.2, 1] }}>
            <div data-capture={slide.key} className="slide-capture">
              <Backdrop {...slide.back} fg={slide.fg} />
              <div className="slide-body">{slide.body}</div>
              {!slide.noAuto && <div className="slide-brand">Boarded<i>.</i> <span>Travel Wrap {year}</span></div>}
            </div>
          </motion.div>
        </AnimatePresence>
        <div className="wrap-bars" style={{ color: slide.fg }}>
          {slides.map((s, k) => (
            <i key={s.key}><motion.b key={`${s.key}-${i}-${sharingSlide}`} initial={{ width: k < i ? '100%' : '0%' }} animate={{ width: k <= i ? '100%' : '0%' }}
              transition={{ duration: k === i && !s.noAuto ? SLIDE_MS / 1000 : 0, ease: 'linear' }} /></i>
          ))}
        </div>
        {sharingSlide && <div className="wrap-saving" style={{ background: slide.back.base, color: slide.fg }}><span>Making your story…</span></div>}
        <button className="icon-btn wrap-close" style={{ color: slide.fg }} onClick={onClose} aria-label="Close Wrap"><Icon name="close" size={20} /></button>
        {!slide.noAuto && <>
          <button className="wrap-tap" style={{ left: 0, width: '35%' }} onClick={() => go(-1)} aria-label="Previous" />
          <button className="wrap-tap" style={{ right: 0, width: '65%' }} onClick={() => go(1)} aria-label="Next" />
        </>}
        {!slide.noAuto && (
          <motion.button className="slide-share" onClick={shareSlide} disabled={sharingSlide} style={{ color: slide.fg }}
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .8 }} whileTap={{ scale: .92 }} aria-label="Share this slide">
            <Icon name="share" size={16} /> {sharingSlide ? 'Saving…' : 'Share'}
          </motion.button>
        )}
        {slide.noAuto && i > 0 && <button className="wrap-tap" style={{ left: 0, width: 48, top: 80, bottom: 160 }} onClick={() => go(-1)} aria-label="Previous" />}
      </div>
    </div>
  );
}

function ScaledCard({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.8);
  useEffect(() => {
    const el = ref.current?.parentElement?.parentElement; if (!el) return;
    const ro = new ResizeObserver(() => setScale(Math.min(1, el.clientWidth / 360, el.clientHeight / 640)));
    ro.observe(el); return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} style={{ width: 360 * scale, height: 640 * scale, borderRadius: 22 * scale, overflow: 'hidden', boxShadow: '0 30px 60px -20px rgba(0,0,0,.7), 0 0 0 1px rgba(255,255,255,.08)' }}>
      <div style={{ transform: `scale(${scale})`, transformOrigin: 'top left', width: 360, height: 640 }}>{children}</div>
    </div>
  );
}
