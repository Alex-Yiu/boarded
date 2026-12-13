import { AnimatePresence, motion } from 'framer-motion';
import { forwardRef, useEffect, useId, useRef, useState } from 'react';
import { cityName, getAirport } from '../lib/airports';
import { FlagBand, flagFor } from './Flag';
import { routeKm } from '../lib/geo';
import { formatKm } from '../lib/stats';
import { themeForAirport } from '../lib/stickers';
import type { PlacedSticker, Stub } from '../lib/types';
import { Sticker } from '../stickers/Sticker';
import { usePhotoUrl } from './usePhotoUrl';

// Where each sticker sits inside the top-right corner zone (in em, zone is 15em × 11.5em).
const SLOTS = [
  { left: 4.2, top: 0, size: 8.4 },
  { left: -0.2, top: 2.8, size: 6.2 },
  { left: 5.4, top: 6.4, size: 5.8 },
];

export type StubData = Pick<Stub, 'from' | 'to' | 'date' | 'flightNo' | 'seat' | 'cabinClass' | 'stickers' | 'travelerName'>;

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
export function stubDate(iso: string) {
  const [y, m, d] = iso.split('-');
  return `${d} ${MONTHS[+m - 1]} ${y.slice(2)}`;
}

/** A gate stamp: "BOARDED" and the month around the ring, a plane in the middle. */
function Stamp({ date, serial }: { date: string; serial?: number }) {
  const id = `ring${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const [y, m] = date.split('-');
  const label = `BOARDED · ${MONTHS[+m - 1]} ${y.slice(2)} · ${serial !== undefined ? `NO.${String(serial).padStart(3, '0')}` : 'BOARDED'} · `;
  return (
    <svg className="stub-stamp" viewBox="0 0 60 60" aria-hidden>
      <defs><path id={id} d="M30,30 m-21,0 a21,21 0 1,1 42,0 a21,21 0 1,1 -42,0" /></defs>
      <circle cx="30" cy="30" r="28" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="30" cy="30" r="15.5" fill="none" stroke="currentColor" strokeWidth="1" />
      <text fontFamily="'Martian Mono', monospace" fontSize="5.6" fontWeight={600} letterSpacing=".6" fill="currentColor">
        <textPath href={`#${id}`} textLength="128">{label}</textPath>
      </text>
      <path transform="translate(30 30) rotate(-45) scale(.42) translate(-18 -12)" d="M33 12c0-1.2-1.4-2-3-2h-5.5L19 2.5h-2.6l3 7.5h-5.2L12 7.2h-2l1.4 4.8L10 16.8h2l2.2-2.8h5.2l-3 7.5H19l5.5-7.5H30c1.6 0 3-.8 3-2Z" fill="currentColor" />
    </svg>
  );
}

/* ---------- departure-board flip ---------- */
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

/** Text that flips letter by letter, like a split-flap departure board, whenever it changes. */
function Flap({ text, delay = 0, step = 60 }: { text: string; delay?: number; step?: number }) {
  // Letters added after the first paint (a longer code or seat) flip in too, instead of popping up.
  const painted = useRef(false);
  useEffect(() => { painted.current = true; }, []);
  return <span className="flap-word">{[...text].map((ch, i) => <FlapChar key={i} ch={ch} from={painted.current ? ' ' : ch} delay={delay + i * 90} step={step} />)}</span>;
}

function FlapChar({ ch, from, delay, step }: { ch: string; from: string; delay: number; step: number }) {
  const [shown, setShown] = useState(from);
  const [tick, setTick] = useState(0);
  const prev = useRef(from);
  useEffect(() => {
    if (prev.current === ch) return;
    prev.current = ch;
    const flips = 5 + Math.floor(Math.random() * 4);
    let n = 0, t = 0;
    const run = () => {
      n++;
      setShown(n >= flips || ch === ' ' ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]);
      setTick(x => x + 1);
      if (n < flips && ch !== ' ') t = window.setTimeout(run, step);
    };
    const start = window.setTimeout(run, delay);
    return () => { clearTimeout(start); clearTimeout(t); };
  }, [ch, delay, step]);
  // The hidden final letter holds the width, so the line doesn't jiggle while letters cycle.
  return <span className="flap"><span className="flap-size">{ch}</span><span key={tick} className={`flap-ch ${tick ? 'flip' : ''} ${shown !== ch ? 'mid' : ''}`}>{shown}</span></span>;
}

/** Flag strip that cross-fades to the next country's flag. */
function FlagSwap({ country, offsetEm = 0 }: { country?: string; offsetEm?: number }) {
  return (
    <AnimatePresence initial={false}>
      <motion.div key={country ?? 'none'} className="flag-swap" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: .5, delay: .15 } }} exit={{ opacity: 0, transition: { duration: .5, delay: .15 } }}>
        {country && <FlagBand country={country} offsetEm={offsetEm} />}
      </motion.div>
    </AnimatePresence>
  );
}

function Bars({ seed }: { seed: string }) {
  // Decorative only: not a real barcode, so a shared stub leaks nothing.
  let h = 0; for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const bars = Array.from({ length: 16 }, (_, i) => ((h >> (i % 24)) & 3) + 1);
  return <div className="stub-bars">{bars.map((w, i) => <i key={i} style={{ width: `${w * 0.13}em` }} />)}</div>;
}

export function Plane() {
  return (
    <svg className="stub-arrow" viewBox="0 0 36 24" fill="none" aria-hidden>
      <path d="M1 12h8M12 12h5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="0.1 4.5" />
      <path d="M33 12c0-1.2-1.4-2-3-2h-5.5L19 2.5h-2.6l3 7.5h-5.2L12 7.2h-2l1.4 4.8L10 16.8h2l2.2-2.8h5.2l-3 7.5H19l5.5-7.5H30c1.6 0 3-.8 3-2Z" fill="currentColor" />
    </svg>
  );
}

interface Props {
  stub: StubData;
  serial?: number;
  /** Name to print as passenger; omit to leave it off (e.g. anonymous share images). */
  name?: string;
  /** Animate stickers popping on (new stub). */
  popStickers?: boolean;
  /** Seconds before stickers pop on (default suits the printing animation). */
  popDelay?: number;
  /** Departure-board mode: when the stub changes, codes and flight details flip letter by letter. */
  board?: boolean;
  onStickerTap?: (index: number) => void;
  selectedSticker?: number | null;
}

export const StubFront = forwardRef<HTMLDivElement, Props>(function StubFront({ stub, serial, name, popStickers, popDelay = 0.9, board, onStickerTap, selectedSticker }, ref) {
  const theme = themeForAirport(stub.to);
  const country = getAirport(stub.to)?.country;
  const flag = flagFor(country);
  const accent = flag?.accent ?? theme.accent;
  const year = stub.date.slice(0, 4);
  const km = routeKm(stub.from, stub.to);
  return (
    <div className="stub-wrap" ref={ref}>
      <div className="stub" style={{ '--accent': accent, '--accent2': theme.accent2 } as React.CSSProperties} data-flag={flag ? '' : undefined}>
        <div className="stub-paper">
          <div className="stub-main">
            <div className="stub-head">
              {board ? <FlagSwap country={flag ? country : undefined} /> : flag && <FlagBand country={country!} />}
              <span className="logo">Boarded</span><span className="kind">{stub.from}–{stub.to}</span>
            </div>
            <div className="stub-body">
              <div className="stub-route">
                <span className="stub-code">{board ? <Flap text={stub.from} /> : stub.from}</span>
                <Plane />
                <span className="stub-code">{board ? <Flap text={stub.to} delay={280} /> : stub.to}</span>
              </div>
              {board ? (
                <AnimatePresence initial={false} mode="wait">
                  <motion.div key={`${stub.from}${stub.to}`} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0, transition: { delay: .5 } }} exit={{ opacity: 0, transition: { duration: .15 } }}>
                    <div className="stub-cities">{cityName(stub.from)} → {cityName(stub.to)}</div>
                    {km > 0 && <div className="stub-km">≈ {formatKm(km)} KM</div>}
                  </motion.div>
                </AnimatePresence>
              ) : <>
                <div className="stub-cities">{cityName(stub.from)} → {cityName(stub.to)}</div>
                {km > 0 && <div className="stub-km">≈ {formatKm(km)} KM</div>}
              </>}
              {name && <div className="stub-pax"><span className="k">Passenger</span><span className="v">{name}</span></div>}
              <div className="stub-fields">
                <div><div className="k">Date</div><div className="v">{stubDate(stub.date)}</div></div>
                <div><div className="k">Flight</div><div className="v">{board ? <Flap text={stub.flightNo || '—'} delay={420} step={45} /> : stub.flightNo || '—'}</div></div>
                <div><div className="k">Seat</div><div className="v">{board ? <Flap text={stub.seat || '—'} delay={560} step={45} /> : stub.seat || '—'}</div></div>
                <div><div className="k">Class</div><div className="v">{shortClass(stub.cabinClass)}</div></div>
              </div>
            </div>
          </div>
          <div className="stub-tear">
            <div className="head">{board ? <FlagSwap country={flag ? country : undefined} offsetEm={27.6} /> : flag && <FlagBand country={country!} offsetEm={27.6} />}</div>
            <Stamp date={stub.date} serial={serial} />
            <div className="stub-year">{year}</div>
            <Bars seed={`${stub.from}${stub.to}${stub.date}`} />
          </div>
        </div>
        <StickerLayer stickers={stub.stickers} pop={popStickers} popDelay={popDelay} onTap={onStickerTap} selected={selectedSticker} />
      </div>
    </div>
  );
});

function shortClass(c: string) {
  return ({ Economy: 'ECON', 'Premium Economy': 'PREM', Business: 'BIZ', First: 'FIRST' } as Record<string, string>)[c] ?? '—';
}

function StickerLayer({ stickers, pop, popDelay = 0.9, onTap, selected }: { stickers: PlacedSticker[]; pop?: boolean; popDelay?: number; onTap?: (i: number) => void; selected?: number | null }) {
  return (
    <div className="stub-stickers">
      {stickers.slice(0, 3).map((s, i) => {
        const slot = SLOTS[i];
        const style = { left: `${slot.left}em`, top: `${slot.top}em`, width: `${slot.size}em`, height: `${slot.size}em`, zIndex: i === 0 ? 2 : 1 };
        const outline = selected === i ? { filter: 'drop-shadow(0 0 0.2em #e5432f)' } : {};
        const inner = <span style={{ display: 'block', width: '100%', height: '100%', ...outline }}><Sticker id={s.id} size={100} /></span>;
        if (pop || onTap) {
          return (
            <motion.button key={s.id} type="button" className="slot" style={style} disabled={!onTap}
              onClick={onTap ? (e: React.MouseEvent) => { e.stopPropagation(); onTap(i); } : undefined}
              aria-label={onTap ? 'Remove sticker' : undefined}
              initial={{ scale: 0, rotate: s.tilt - 30, opacity: 0 }}
              animate={{ scale: 1, rotate: s.tilt, opacity: 1, left: style.left, top: style.top, width: style.width, height: style.height }}
              transition={{ type: 'spring', stiffness: 420, damping: 18, delay: pop ? popDelay + i * 0.18 : 0 }}
              whileTap={onTap ? { scale: 0.9 } : undefined}>
              {inner}
            </motion.button>
          );
        }
        return <div key={s.id} className="slot" style={{ ...style, transform: `rotate(${s.tilt}deg)` }}>{inner}</div>;
      })}
    </div>
  );
}

export function StubBack({ stub }: { stub: StubData & Partial<Pick<Stub, 'photo' | 'note'>> }) {
  const url = usePhotoUrl(stub.photo);
  const km = routeKm(stub.from, stub.to);
  return (
    <div className="stub-wrap">
      <div className="stub-back">
        <div className="photo">
          {url ? <img src={url} alt="" /> : <div className="ph">No photo yet</div>}
        </div>
        <div className="right">
          <div className="note">{stub.note || <span style={{ opacity: .45 }}>A few words about this trip…</span>}</div>
          <div className="meta">{stub.from} → {stub.to}<br />{km ? `about ${formatKm(km)} km` : ''}</div>
        </div>
      </div>
    </div>
  );
}
