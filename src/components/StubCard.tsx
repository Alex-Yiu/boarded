import { motion } from 'framer-motion';
import { forwardRef } from 'react';
import { cityName } from '../lib/airports';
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

export type StubData = Pick<Stub, 'from' | 'to' | 'date' | 'flightNo' | 'seat' | 'cabinClass' | 'stickers' | 'mood'>;

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
export function stubDate(iso: string) {
  const [y, m, d] = iso.split('-');
  return `${d} ${MONTHS[+m - 1]} ${y.slice(2)}`;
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
  onStickerTap?: (index: number) => void;
  selectedSticker?: number | null;
}

export const StubFront = forwardRef<HTMLDivElement, Props>(function StubFront({ stub, serial, name, popStickers, onStickerTap, selectedSticker }, ref) {
  const theme = themeForAirport(stub.to);
  const year = stub.date.slice(0, 4);
  const km = routeKm(stub.from, stub.to);
  return (
    <div className="stub-wrap" ref={ref}>
      <div className="stub" style={{ '--accent': theme.accent, '--accent2': theme.accent2 } as React.CSSProperties}>
        <div className="stub-main">
          <div className="stub-head"><span className="logo">boarded</span><span>· TICKET STUB</span></div>
          <div className="stub-body">
            <div className="stub-route">
              <span className="stub-code">{stub.from}</span>
              <Plane />
              <span className="stub-code">{stub.to}</span>
            </div>
            <div className="stub-cities">{cityName(stub.from)} → {cityName(stub.to)}</div>
            {km > 0 && <div className="stub-km">≈ {formatKm(km)} KM</div>}
            {name && <div className="stub-pax"><span className="k">Passenger</span><span className="v">{name}</span></div>}
            <div className="stub-fields">
              <div><div className="k">Date</div><div className="v">{stubDate(stub.date)}</div></div>
              <div><div className="k">Flight</div><div className="v">{stub.flightNo || '—'}</div></div>
              <div><div className="k">Seat</div><div className="v">{stub.seat || '—'}</div></div>
              <div><div className="k">Class</div><div className="v">{shortClass(stub.cabinClass)}</div></div>
            </div>
          </div>
        </div>
        <div className="stub-tear">
          <div className="head" />
          {serial !== undefined && <div className="stub-num">№{String(serial).padStart(3, '0')}</div>}
          <div className="stub-mood">{stub.mood || '✈️'}</div>
          <div className="stub-year">{year}</div>
          <Bars seed={`${stub.from}${stub.to}${stub.date}`} />
        </div>
        <StickerLayer stickers={stub.stickers} pop={popStickers} onTap={onStickerTap} selected={selectedSticker} />
      </div>
    </div>
  );
});

function shortClass(c: string) {
  return ({ Economy: 'ECON', 'Premium Economy': 'PREM', Business: 'BIZ', First: 'FIRST' } as Record<string, string>)[c] ?? '—';
}

function StickerLayer({ stickers, pop, onTap, selected }: { stickers: PlacedSticker[]; pop?: boolean; onTap?: (i: number) => void; selected?: number | null }) {
  return (
    <div className="stub-stickers">
      {stickers.slice(0, 3).map((s, i) => {
        const slot = SLOTS[i];
        const style = { left: `${slot.left}em`, top: `${slot.top}em`, width: `${slot.size}em`, height: `${slot.size}em`, zIndex: i === 0 ? 2 : 1 };
        const inner = <Sticker id={s.id} size={100} />;
        const common = {
          className: 'slot', style,
          onClick: onTap ? (e: React.MouseEvent) => { e.stopPropagation(); onTap(i); } : undefined,
          'aria-label': onTap ? 'Swap or remove sticker' : undefined,
        };
        const outline = selected === i ? { filter: 'drop-shadow(0 0 0.25em #ff4433) drop-shadow(0 0 0.25em #ff4433)' } : {};
        return pop ? (
          <motion.button key={`${s.id}-${i}`} type="button" {...common} disabled={!onTap}
            initial={{ scale: 0, rotate: s.tilt - 40, opacity: 0 }}
            animate={{ scale: 1, rotate: s.tilt, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 420, damping: 14, delay: 0.9 + i * 0.22 }}
            whileTap={onTap ? { scale: 0.9 } : undefined}>
            <span style={{ display: 'block', width: '100%', height: '100%', ...outline }}>{inner}</span>
          </motion.button>
        ) : onTap ? (
          <button key={`${s.id}-${i}`} type="button" {...common} style={{ ...style, transform: `rotate(${s.tilt}deg)`, cursor: 'pointer' }}>
            <span style={{ display: 'block', width: '100%', height: '100%', ...outline }}>{inner}</span>
          </button>
        ) : (
          <div key={`${s.id}-${i}`} className="slot" style={{ ...style, transform: `rotate(${s.tilt}deg)` }}>{inner}</div>
        );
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
          <div className="tape" />
          {url ? <img src={url} alt="" /> : <div className="ph">no photo yet</div>}
        </div>
        <div className="right">
          <div className="mood">{stub.mood || '✈️'}</div>
          <div className="note">{stub.note || <span style={{ opacity: .5 }}>a few words about this trip…</span>}</div>
          <div className="meta">{stub.from} → {stub.to}<br />{km ? `about ${formatKm(km)} km` : ''}</div>
        </div>
      </div>
    </div>
  );
}
