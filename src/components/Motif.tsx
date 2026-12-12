// Quiet travel details for Wrap backgrounds: drawn from Boarded's own pieces
// (globe lines, ticket perforations, gate stamps, runways, contrails, departure boards, squiggles).
import { motion } from 'framer-motion';
import type { CSSProperties } from 'react';

export type MotifKind = 'graticule' | 'ticket' | 'contrails' | 'stamps' | 'runway' | 'squiggle' | 'board';

const VW = 390, VH = 844;

function StampMark({ x, y, r, rot, label }: { x: number; y: number; r: number; rot: number; label: string }) {
  const id = `m${Math.round(x)}${Math.round(y)}`;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <defs><path id={id} d={`M0,0 m-${r * .74},0 a${r * .74},${r * .74} 0 1,1 ${r * 1.48},0 a${r * .74},${r * .74} 0 1,1 -${r * 1.48},0`} /></defs>
      <circle r={r} fill="none" stroke="currentColor" strokeWidth="2" />
      <circle r={r * .55} fill="none" stroke="currentColor" strokeWidth="1.2" />
      <text fontFamily="'Martian Mono', monospace" fontSize={r * .2} fontWeight={600} letterSpacing="1" fill="currentColor"><textPath href={`#${id}`}>{label}</textPath></text>
      <path transform={`rotate(-45) scale(${r / 40}) translate(-18 -12)`} d="M33 12c0-1.2-1.4-2-3-2h-5.5L19 2.5h-2.6l3 7.5h-5.2L12 7.2h-2l1.4 4.8L10 16.8h2l2.2-2.8h5.2l-3 7.5H19l5.5-7.5H30c1.6 0 3-.8 3-2Z" fill="currentColor" />
    </g>
  );
}

export function Motif({ kind, color, opacity = .09 }: { kind: MotifKind; color: string; opacity?: number }) {
  const style: CSSProperties = { position: 'absolute', inset: 0, width: '100%', height: '100%', color, opacity, pointerEvents: 'none' };
  const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.4 };
  switch (kind) {
    case 'graticule': {
      const cx = VW / 2, cy = VH * 1.05, R = 640;
      return (
        <svg viewBox={`0 0 ${VW} ${VH}`} preserveAspectRatio="xMidYMid slice" style={style} aria-hidden>
          <motion.g animate={{ rotate: [0, 6, 0] }} transition={{ duration: 40, repeat: Infinity, ease: 'easeInOut' }} style={{ transformBox: 'view-box', transformOrigin: `${cx}px ${cy}px` }}>
            <circle cx={cx} cy={cy} r={R} {...line} />
            {[.18, .38, .58, .78, .92].map(k => <ellipse key={k} cx={cx} cy={cy} rx={R * k} ry={R} {...line} />)}
            {[-.75, -.5, -.25].map(k => <ellipse key={k} cx={cx} cy={cy + R * k * .02} rx={R * Math.sqrt(1 - k * k)} ry={R * Math.sqrt(1 - k * k) * .22} {...line} transform={`translate(0 ${R * k})`} />)}
          </motion.g>
        </svg>
      );
    }
    case 'ticket':
      return (
        <svg viewBox={`0 0 ${VW} ${VH}`} preserveAspectRatio="xMidYMid slice" style={style} aria-hidden>
          <path d={`M0,${VH * .72} H${VW}`} {...line} strokeWidth="2" strokeDasharray="7 7" />
          <circle cx="0" cy={VH * .72} r="20" fill="currentColor" /><circle cx={VW} cy={VH * .72} r="20" fill="currentColor" />
          <rect x="22" y="22" width={VW - 44} height={VH - 44} rx="22" {...line} />
          {Array.from({ length: 34 }, (_, i) => <rect key={i} x={VW - 210 + i * 5.4} y={VH - 92} width={[1, 3, 2, 1, 3][i % 5]} height="44" fill="currentColor" />)}
          <text x="40" y={VH - 56} fontFamily="'Martian Mono', monospace" fontSize="12" letterSpacing="3" fill="currentColor">ADMIT ONE · BOARDED</text>
        </svg>
      );
    case 'contrails': {
      const paths = [`M-40,200 Q195,40 430,240`, `M-40,520 Q160,360 430,470`, `M-40,760 Q240,600 430,720`];
      return (
        <svg viewBox={`0 0 ${VW} ${VH}`} preserveAspectRatio="xMidYMid slice" style={style} aria-hidden>
          {paths.map((d, i) => <path key={i} d={d} {...line} strokeWidth="1.6" strokeDasharray={i === 1 ? '0' : '2 8'} strokeLinecap="round" />)}
          <motion.g style={{ offsetPath: `path("${paths[1]}")`, offsetRotate: 'auto' } as CSSProperties}
            initial={{ offsetDistance: '0%' }} animate={{ offsetDistance: '100%' }} transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}>
            <path transform="translate(-22 -12)" d="M33 12c0-1.2-1.4-2-3-2h-5.5L19 2.5h-2.6l3 7.5h-5.2L12 7.2h-2l1.4 4.8L10 16.8h2l2.2-2.8h5.2l-3 7.5H19l5.5-7.5H30c1.6 0 3-.8 3-2Z" fill="currentColor" />
          </motion.g>
        </svg>
      );
    }
    case 'stamps':
      return (
        <svg viewBox={`0 0 ${VW} ${VH}`} preserveAspectRatio="xMidYMid slice" style={style} aria-hidden>
          <StampMark x={330} y={150} r={58} rot={-14} label="BOARDED · ARRIVED · BOARDED · " />
          <StampMark x={60} y={380} r={44} rot={18} label="NEW · PLACE · NEW · PLACE · " />
          <StampMark x={300} y={620} r={70} rot={-6} label="BOARDED · WELCOME · BOARDED · " />
          <rect x="200" y="330" width="120" height="56" rx="8" {...line} strokeWidth="2" transform="rotate(-8 260 358)" />
          <text x="214" y="366" fontFamily="'Big Shoulders Display', sans-serif" fontWeight={900} fontSize="28" fill="currentColor" transform="rotate(-8 260 358)">ARRIVED</text>
        </svg>
      );
    case 'runway':
      return (
        <svg viewBox={`0 0 ${VW} ${VH}`} preserveAspectRatio="xMidYMid slice" style={style} aria-hidden>
          <path d={`M${VW / 2 - 120},0 V${VH} M${VW / 2 + 120},0 V${VH}`} {...line} strokeWidth="3" />
          <motion.g animate={{ y: [0, 120] }} transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}>
            {Array.from({ length: 10 }, (_, i) => <rect key={i} x={VW / 2 - 4} y={-120 + i * 120} width="8" height="60" fill="currentColor" />)}
          </motion.g>
          {Array.from({ length: 8 }, (_, i) => <rect key={i} x={VW / 2 - 108 + i * 28 + (i > 3 ? 20 : 0)} y={20} width="14" height="90" fill="currentColor" />)}
        </svg>
      );
    case 'board':
      return (
        <svg viewBox={`0 0 ${VW} ${VH}`} preserveAspectRatio="xMidYMid slice" style={style} aria-hidden>
          {Array.from({ length: 7 }, (_, r) => Array.from({ length: 8 }, (_, c) => (
            <g key={`${r}-${c}`}>
              <rect x={14 + c * 46} y={300 + r * 46} width="40" height="40" rx="5" {...line} />
              <path d={`M${14 + c * 46},${320 + r * 46} h40`} {...line} strokeWidth="1" />
            </g>
          )))}
        </svg>
      );
    case 'squiggle':
    default:
      return (
        <svg viewBox={`0 0 ${VW} ${VH}`} preserveAspectRatio="xMidYMid slice" style={style} aria-hidden>
          <defs>
            <pattern id="sq" width="300" height="300" patternUnits="userSpaceOnUse">
              <g {...line} strokeWidth="4" strokeLinecap="round">
                <path d="M20 70c22-30 52 8 32 30s-42-10-10-32 64-20 86 2" /><path d="M172 214c26-10 42 26 16 36s-36-26 0-36 52 6 72-16" />
                <path d="M196 52c10 20 42 15 47-5s-26-26-31-5" /><path d="M34 222c16 0 26 20 10 32" />
              </g>
            </pattern>
          </defs>
          <rect width={VW} height={VH} fill="url(#sq)" />
        </svg>
      );
  }
}
