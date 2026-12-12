// Hand-drawn character stickers. Flat SVG, bold ink lines, duotone palettes,
// rubber-hose eyes. The die-cut white border, drop shadow and paper grain are
// added by <Sticker> with an SVG filter, so each drawing stays simple.
import type { ReactNode } from 'react';

type P = string; // unique id prefix for gradients inside one sticker instance

const W = '#fffaf0';

function Eye({ x, y, rx = 6, ry = 7.5, px = 0, py = 0, ink, lid }: {
  x: number; y: number; rx?: number; ry?: number; px?: number; py?: number; ink: string; lid?: string;
}) {
  return (
    <g>
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#fff" stroke={ink} strokeWidth={2.2} />
      <ellipse cx={x + px} cy={y + py} rx={rx * 0.52} ry={ry * 0.58} fill={ink} />
      <circle cx={x + px - rx * 0.2} cy={y + py - ry * 0.28} r={rx * 0.18} fill="#fff" />
      {lid && (
        <path d={`M${x - rx - 0.6},${y + 0.5} A${rx + 0.6},${ry + 0.6} 0 0 1 ${x + rx + 0.6},${y + 0.5} Z`}
          fill={lid} stroke={ink} strokeWidth={2.2} strokeLinejoin="round" />
      )}
    </g>
  );
}

function Grad({ id, a, b, x2 = 0.4, y2 = 1 }: { id: string; a: string; b: string; x2?: number; y2?: number }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2={x2} y2={y2}>
      <stop offset="0" stopColor={a} />
      <stop offset="1" stopColor={b} />
    </linearGradient>
  );
}

function Sparkle({ x, y, s = 6, fill, ink }: { x: number; y: number; s?: number; fill: string; ink: string }) {
  const k = s * 0.28;
  return (
    <path d={`M${x},${y - s} Q${x + k},${y - k} ${x + s},${y} Q${x + k},${y + k} ${x},${y + s} Q${x - k},${y + k} ${x - s},${y} Q${x - k},${y - k} ${x},${y - s} Z`}
      fill={fill} stroke={ink} strokeWidth={1.6} strokeLinejoin="round" />
  );
}

const line = (ink: string, w = 2.4) => ({ stroke: ink, strokeWidth: w, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const });

/* ---------------- TROPICAL ---------------- */
const T = { ink: '#0b4f49', teal: '#14a394', tealL: '#5fd6c6', tealD: '#0c7a70', sand: '#f6dba6', sandD: '#e0b36e', coral: '#ff6b57', cream: W };

function Coconut(p: P) {
  const { ink } = T;
  return (
    <>
      <defs>
        <Grad id={`${p}b`} a={T.tealL} b={T.tealD} x2={0.6} />
      </defs>
      {/* straw */}
      <path d="M64,48 L84,14 Q86,10 92,12 L100,16" fill="none" {...line(ink, 10)} />
      <path d="M64,48 L84,14 Q86,10 92,12 L100,16" fill="none" stroke={T.coral} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M64,48 L84,14 Q86,10 92,12 L100,16" fill="none" stroke={W} strokeWidth={6} strokeDasharray="3 5" />
      {/* body */}
      <ellipse cx="58" cy="72" rx="40" ry="35" fill={`url(#${p}b)`} {...line(ink, 2.6)} />
      <ellipse cx="58" cy="47" rx="23" ry="7.5" fill={T.cream} {...line(ink, 2.2)} />
      <ellipse cx="58" cy="47.5" rx="15" ry="4.2" fill="#d8f3ea" />
      <path d="M28,64 Q30,54 38,50" fill="none" stroke={W} strokeWidth={3.2} strokeLinecap="round" opacity={0.75} />
      {/* face */}
      <Eye x={46} y={74} px={1.6} py={-0.8} ink={ink} />
      <Eye x={68} y={74} px={1.6} py={-0.8} ink={ink} />
      <ellipse cx="37" cy="86" rx="6" ry="3.5" fill={T.coral} opacity={0.6} />
      <ellipse cx="78" cy="86" rx="6" ry="3.5" fill={T.coral} opacity={0.6} />
      <path d="M52,86 Q58,95 64,86 Z" fill={ink} {...line(ink, 2)} />
      <path d="M55,89.5 Q58,92 61,89.5" fill={T.coral} />
      {/* hibiscus */}
      <g transform="translate(94 62)">
        {[0, 72, 144, 216, 288].map(a => (
          <ellipse key={a} cx="0" cy="-8" rx="6" ry="8" fill={T.coral} {...line(ink, 1.8)} transform={`rotate(${a})`} />
        ))}
        <circle r="3.6" fill={T.sand} {...line(ink, 1.6)} />
      </g>
    </>
  );
}

function Palm(p: P) {
  const { ink } = T;
  return (
    <>
      <defs>
        <Grad id={`${p}l`} a={T.tealL} b={T.tealD} x2={1} y2={0.4} />
        <Grad id={`${p}s`} a={T.sand} b={T.sandD} x2={0} />
      </defs>
      <path d="M14,104 Q60,76 106,104 Z" fill={`url(#${p}s)`} {...line(ink)} />
      <path d="M49,96 C51,72 55,52 62,34 L72,36 C66,54 63,74 65,96 Z" fill={T.sandD} {...line(ink)} />
      {[82, 68, 54, 43].map((y, i) => (
        <path key={y} d={`M${51 + i * 2.2},${y} Q${58 + i * 2.4},${y + 3} ${64 + i * 1.8},${y - 1}`} fill="none" {...line(ink, 1.8)} />
      ))}
      {[
        'M67,36 Q38,22 14,46 Q40,34 66,41 Z',
        'M66,34 Q48,6 22,12 Q48,18 64,38 Z',
        'M68,33 Q82,4 104,10 Q84,18 70,38 Z',
        'M70,36 Q98,26 110,52 Q90,38 68,41 Z',
      ].map((d, i) => (
        <g key={i}>
          <path d={d} fill={`url(#${p}l)`} {...line(ink)} />
        </g>
      ))}
      <path d="M64,37 Q42,30 22,42" fill="none" {...line(T.ink, 1.6)} opacity={0.7} />
      <path d="M70,37 Q92,32 104,46" fill="none" {...line(T.ink, 1.6)} opacity={0.7} />
      <circle cx="62" cy="43" r="5.5" fill={T.tealD} {...line(ink, 2)} />
      <circle cx="71" cy="45" r="5.5" fill={T.tealD} {...line(ink, 2)} />
      {/* little crab buddy */}
      <g transform="translate(86 92)">
        <ellipse rx="10" ry="6.5" fill={T.coral} {...line(ink, 2)} />
        <circle cx="-4" cy="-8" r="3" fill="#fff" {...line(ink, 1.6)} />
        <circle cx="4" cy="-8" r="3" fill="#fff" {...line(ink, 1.6)} />
        <circle cx="-3.6" cy="-7.6" r="1.3" fill={ink} />
        <circle cx="4.4" cy="-7.6" r="1.3" fill={ink} />
        <path d="M-10,-2 q-6,-6 -2,-10 M10,-2 q6,-6 2,-10" fill="none" {...line(ink, 2)} />
      </g>
    </>
  );
}

function Wave(p: P) {
  const { ink } = T;
  return (
    <>
      <defs>
        <Grad id={`${p}w`} a={T.tealL} b={T.tealD} x2={0.3} />
      </defs>
      <path d="M10,106 L10,76 C12,42 42,18 76,18 C102,18 116,38 110,58 C106,72 90,78 81,70 C74,63 78,52 88,54 C84,44 70,42 60,50 C46,62 48,92 72,106 Z"
        fill={`url(#${p}w)`} {...line(ink, 2.6)} />
      <path d="M24,52 C36,30 56,20 78,21" fill="none" stroke={W} strokeWidth={5} strokeLinecap="round" />
      <path d="M87,55 C80,49 72,54 75,61 C78,69 94,70 100,59" fill="none" stroke={W} strokeWidth={3} strokeLinecap="round" />
      <path d="M10,98 q7,-7 14,0 q7,-7 14,0 q7,-7 14,0 q7,-7 14,0" fill="none" stroke={W} strokeWidth={3} strokeLinecap="round" />
      <Eye x={28} y={72} rx={6.5} ry={8} px={2} py={-2} ink={ink} />
      <Eye x={46} y={70} rx={6.5} ry={8} px={2} py={-2} ink={ink} />
      <ellipse cx="37" cy="86" rx="4" ry="4.6" fill={ink} />
      <circle cx="102" cy="84" r="4" fill={W} {...line(ink, 1.8)} />
      <circle cx="110" cy="74" r="2.6" fill={W} {...line(ink, 1.6)} />
      <circle cx="96" cy="94" r="2.4" fill={W} {...line(ink, 1.6)} />
    </>
  );
}

function Sun(p: P) {
  const { ink } = T;
  const rays = Array.from({ length: 12 }, (_, i) => {
    const a = (i * 30 * Math.PI) / 180, w = 0.2;
    const pt = (r: number, d: number) => `${(60 + r * Math.cos(a + d)).toFixed(1)},${(60 + r * Math.sin(a + d)).toFixed(1)}`;
    return `M${pt(32, -w)} Q${pt(46, -w * 0.2)} ${pt(52, 0.05)} Q${pt(44, w * 0.5)} ${pt(32, w)} Z`;
  });
  return (
    <>
      <defs>
        <radialGradient id={`${p}d`} cx="0.38" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#ffe7a8" />
          <stop offset="1" stopColor="#f7ac4a" />
        </radialGradient>
      </defs>
      {rays.map((d, i) => <path key={i} d={d} fill={T.coral} {...line(ink, 2)} />)}
      <circle cx="60" cy="60" r="34" fill={`url(#${p}d)`} {...line(ink, 2.6)} />
      <rect x="34" y="47" width="23" height="15" rx="6" fill={T.teal} {...line(ink, 2.2)} />
      <rect x="63" y="47" width="23" height="15" rx="6" fill={T.teal} {...line(ink, 2.2)} />
      <path d="M57,52 Q60,49 63,52" fill="none" {...line(ink, 2.2)} />
      <path d="M38,52 l6,-3 M67,52 l6,-3" fill="none" stroke={W} strokeWidth={2.4} strokeLinecap="round" />
      <ellipse cx="38" cy="70" rx="5" ry="3" fill={T.coral} opacity={0.7} />
      <ellipse cx="82" cy="70" rx="5" ry="3" fill={T.coral} opacity={0.7} />
      <path d="M50,74 Q62,84 74,71" fill="none" {...line(ink, 2.8)} />
    </>
  );
}

/* ---------------- CITY ---------------- */
const C = { ink: '#1a2031', slate: '#3b4660', slateL: '#6a7898', slateD: '#262e42', yellow: '#ffc83a', yellowD: '#f09a1a', pink: '#ff5fa2', cream: W };

function Taxi(p: P) {
  const { ink } = C;
  return (
    <>
      <defs>
        <Grad id={`${p}y`} a="#ffe07a" b={C.yellowD} x2={0.2} />
        <Grad id={`${p}g`} a={C.slateL} b={C.slateD} x2={0.6} />
      </defs>
      <rect x="44" y="10" width="32" height="13" rx="3.5" fill={C.yellow} {...line(ink, 2.2)} />
      <text x="60" y="20.5" textAnchor="middle" fontFamily="'Big Shoulders Display', sans-serif" fontWeight={900} fontSize="10.5" fill={ink} letterSpacing="1">TAXI</text>
      <path d="M28,52 L37,28 Q39,23 45,23 L75,23 Q81,23 83,28 L92,52 Z" fill={`url(#${p}y)`} {...line(ink, 2.4)} />
      <path d="M35,50 L42,32 Q43,29 46,29 L74,29 Q77,29 78,32 L85,50 Z" fill={`url(#${p}g)`} {...line(ink, 2)} />
      <path d="M47,46 L55,32 M55,46 L61,36" stroke={W} strokeWidth={2.4} strokeLinecap="round" opacity={0.7} />
      <ellipse cx="13" cy="52" rx="6" ry="4.5" fill={C.yellow} {...line(ink, 2)} />
      <ellipse cx="107" cy="52" rx="6" ry="4.5" fill={C.yellow} {...line(ink, 2)} />
      <rect x="15" y="50" width="90" height="38" rx="13" fill={`url(#${p}y)`} {...line(ink, 2.6)} />
      <path d="M17,58 h86" stroke={ink} strokeWidth={4} strokeDasharray="4 4" />
      <Eye x={34} y={70} rx={10} ry={10} px={2.5} py={1.5} ink={ink} />
      <Eye x={86} y={70} rx={10} ry={10} px={-2.5} py={1.5} ink={ink} />
      <path d="M48,70 Q60,86 72,70 Z" fill={ink} {...line(ink, 2)} />
      <path d="M53,76 Q60,82 67,76 Q60,79 53,76 Z" fill={C.pink} />
      <rect x="12" y="85" width="96" height="9" rx="4.5" fill={C.slate} {...line(ink, 2.2)} />
      <rect x="20" y="93" width="17" height="13" rx="4" fill={ink} />
      <rect x="83" y="93" width="17" height="13" rx="4" fill={ink} />
    </>
  );
}

function Skyline(p: P) {
  const { ink } = C;
  const win = (x: number, y: number, on: boolean, k: string) => (
    <rect key={k} x={x} y={y} width="5" height="6" rx="1" fill={on ? C.yellow : C.slateD} />
  );
  return (
    <>
      <defs>
        <Grad id={`${p}a`} a={C.slateL} b={C.slate} x2={0} />
        <Grad id={`${p}b`} a="#56627f" b={C.slateD} x2={0} />
      </defs>
      <path d="M100,12 a12,12 0 1 0 8,20 a9,9 0 1 1 -8,-20 Z" fill={C.yellow} {...line(ink, 2)} />
      <Sparkle x={22} y={20} s={5} fill={C.yellow} ink={ink} />
      <Sparkle x={84} y={8} s={3.6} fill={C.yellow} ink={ink} />
      <rect x="12" y="46" width="30" height="58" rx="3" fill={`url(#${p}a)`} {...line(ink, 2.4)} />
      {[52, 62, 72, 82, 92].flatMap((y, r) => [17, 25, 33].map((x, c) => win(x, y, (r + c) % 3 === 0, `a${r}${c}`)))}
      <rect x="74" y="54" width="34" height="50" rx="3" fill={`url(#${p}a)`} {...line(ink, 2.4)} />
      <path d="M74,54 L82,44 L100,44 L108,54" fill={C.slateL} {...line(ink, 2.4)} />
      {[62, 72, 82, 92].flatMap((y, r) => [80, 88, 96].map((x, c) => win(x, y, (r * 2 + c) % 4 === 1, `c${r}${c}`)))}
      <path d="M57,4 v12" {...line(ink, 2.4)} />
      <circle cx="57" cy="4" r="2.6" fill={C.pink} {...line(ink, 1.6)} />
      <rect x="38" y="16" width="38" height="88" rx="4" fill={`url(#${p}b)`} {...line(ink, 2.6)} />
      <rect x="43" y="26" width="13" height="15" rx="3" fill={C.yellow} {...line(ink, 2)} />
      <rect x="59" y="26" width="13" height="15" rx="3" fill={C.yellow} {...line(ink, 2)} />
      <ellipse cx="47" cy="35" rx="3.4" ry="4" fill={ink} />
      <ellipse cx="63" cy="35" rx="3.4" ry="4" fill={ink} />
      <path d="M50,50 Q57,55 64,50" fill="none" stroke={C.yellow} strokeWidth={2.6} strokeLinecap="round" />
      {[62, 74, 86].flatMap((y, r) => [44, 54, 64].map((x, c) => win(x, y, (r + c) % 2 === 0, `b${r}${c}`)))}
      <rect x="8" y="102" width="104" height="7" rx="3.5" fill={ink} />
    </>
  );
}

function Neon(p: P) {
  const { ink } = C;
  const heart = 'M60,88 C28,68 28,40 47,40 C55,40 60,47 60,51 C60,47 65,40 73,40 C92,40 92,68 60,88 Z';
  return (
    <>
      <defs>
        <filter id={`${p}glow`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3.2" />
        </filter>
      </defs>
      <path d="M40,24 L50,6 M80,24 L70,6" {...line(ink, 2.2)} />
      <rect x="12" y="22" width="96" height="84" rx="16" fill={C.slateD} {...line(ink, 2.6)} />
      <rect x="18" y="28" width="84" height="72" rx="11" fill="none" stroke={C.slate} strokeWidth={2} />
      {[[22, 32], [98, 32], [22, 96], [98, 96]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="2.2" fill={C.slateL} />)}
      <path d={heart} fill="none" stroke={C.pink} strokeWidth={10} opacity={0.75} filter={`url(#${p}glow)`} />
      <path d={heart} fill="none" stroke={C.pink} strokeWidth={6} strokeLinejoin="round" />
      <path d={heart} fill="none" stroke="#ffe0ee" strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M47,60 q4.5,-6 9,0 M64,60 q4.5,-6 9,0" fill="none" stroke={C.yellow} strokeWidth={6} opacity={0.6} filter={`url(#${p}glow)`} />
      <path d="M47,60 q4.5,-6 9,0 M64,60 q4.5,-6 9,0" fill="none" stroke="#fff3c4" strokeWidth={2.6} strokeLinecap="round" />
      <path d="M55,70 q5,4 10,0" fill="none" stroke="#fff3c4" strokeWidth={2.4} strokeLinecap="round" />
    </>
  );
}

function Coffee(p: P) {
  const { ink } = C;
  return (
    <>
      <defs>
        <Grad id={`${p}c`} a="#fffdf6" b="#ecdcc0" x2={1} y2={0} />
      </defs>
      <path d="M48,18 q-7,-6 0,-12 M62,18 q7,-6 0,-12 M76,18 q-7,-6 0,-12" fill="none" {...line(ink, 2.4)} />
      <path d="M30,40 L90,40 L82,104 Q81,109 76,109 L44,109 Q39,109 38,104 Z" fill={`url(#${p}c)`} {...line(ink, 2.6)} />
      <rect x="34" y="21" width="52" height="11" rx="5" fill={C.slateL} {...line(ink, 2.2)} />
      <rect x="25" y="30" width="70" height="12" rx="6" fill={C.slate} {...line(ink, 2.4)} />
      <path d="M33,58 L87,58 L84,86 L36,86 Z" fill={C.yellow} {...line(ink, 2.4)} />
      <Eye x={50} y={70} rx={6} ry={7} px={-1.2} py={0.8} ink={ink} lid={C.yellow} />
      <Eye x={70} y={70} rx={6} ry={7} px={-1.2} py={0.8} ink={ink} lid={C.yellow} />
      <path d="M55,80 Q60,83 65,80" fill="none" {...line(ink, 2.4)} />
      <ellipse cx="42" cy="79" rx="3.6" ry="2.2" fill={C.pink} opacity={0.7} />
      <ellipse cx="78" cy="79" rx="3.6" ry="2.2" fill={C.pink} opacity={0.7} />
      <path d="M42,96 h36" stroke={C.slateL} strokeWidth={2} strokeDasharray="3 3" />
    </>
  );
}

/* ---------------- MOUNTAIN ---------------- */
const M = { ink: '#103b22', forest: '#2c7a4b', forestL: '#5bb27a', forestD: '#17512f', mint: '#cfe8b4', orange: '#ff8a3d', brown: '#b9653a', cream: W };

function Peak(p: P) {
  const { ink } = M;
  return (
    <>
      <defs>
        <Grad id={`${p}f`} a={M.forestL} b={M.forestD} x2={0.5} />
      </defs>
      <path d="M54,102 L86,38 L114,102 Z" fill={M.mint} {...line(ink, 2.4)} />
      <path d="M78,54 L86,38 L94,54 L88,50 L84,56 Z" fill={W} {...line(ink, 2)} />
      <path d="M6,104 L52,20 L98,104 Z" fill={`url(#${p}f)`} {...line(ink, 2.6)} />
      <path d="M52,20 L65,44 L58,39 L52,48 L45,39 L39,44 Z" fill={W} {...line(ink, 2.2)} />
      <path d="M52,20 V4" {...line(ink, 2.4)} />
      <path d="M52,4 L68,9 L52,14 Z" fill={M.orange} {...line(ink, 2)} />
      <Eye x={42} y={72} rx={6.5} ry={7.5} ink={ink} py={1} />
      <Eye x={62} y={72} rx={6.5} ry={7.5} ink={ink} py={1} />
      <path d="M33,61 L47,65 M71,61 L57,65" {...line(ink, 3.2)} />
      <path d="M44,88 q4,-4 8,0 q4,4 8,0" fill="none" {...line(ink, 2.6)} />
      <path d="M20,96 l6,-6 l6,6 M78,96 l6,-6 l6,6" fill="none" stroke={M.mint} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
}

function Pine(p: P) {
  const { ink } = M;
  const tiers = [
    'M18,96 L60,44 L102,96 Q81,103 60,96 Q39,103 18,96 Z',
    'M27,70 L60,26 L93,70 Q76,76 60,70 Q44,76 27,70 Z',
    'M37,46 L60,7 L83,46 Q71,51 60,46 Q49,51 37,46 Z',
  ];
  return (
    <>
      <defs>
        <Grad id={`${p}t`} a={M.forestL} b={M.forestD} x2={0.6} />
      </defs>
      <rect x="53" y="92" width="14" height="16" rx="3" fill={M.brown} {...line(ink, 2.4)} />
      {tiers.map((d, i) => <path key={i} d={d} fill={`url(#${p}t)`} {...line(ink, 2.6)} />)}
      <path d="M36,82 L50,64 M42,56 L54,40 M50,34 L58,22" fill="none" stroke={M.mint} strokeWidth={2.6} strokeLinecap="round" opacity={0.85} />
      <Eye x={52} y={82} rx={5.5} ry={6.5} px={-1.6} py={0.6} ink={ink} />
      <Eye x={68} y={82} rx={5.5} ry={6.5} px={-1.6} py={0.6} ink={ink} />
      <circle cx="78" cy="60" r="3.6" fill={M.orange} {...line(ink, 1.6)} />
      <circle cx="44" cy="40" r="3" fill={M.orange} {...line(ink, 1.6)} />
      <circle cx="86" cy="88" r="3" fill={M.orange} {...line(ink, 1.6)} />
      <Sparkle x={60} y={7} s={6} fill="#ffd257" ink={ink} />
    </>
  );
}

function Boot(p: P) {
  const { ink } = M;
  return (
    <>
      <defs>
        <Grad id={`${p}b`} a={M.forestL} b={M.forestD} x2={0.8} />
      </defs>
      <path d="M22,96 L22,26 Q22,20 28,20 L58,20 Q64,20 64,26 L64,54 Q64,61 72,63 L96,71 Q106,75 106,86 L106,96 Z" fill={`url(#${p}b)`} {...line(ink, 2.6)} />
      <path d="M72,63 L96,71 Q106,75 106,86 L106,96 L82,96 Q82,78 72,63 Z" fill={M.forestD} {...line(ink, 2.2)} />
      <rect x="18" y="14" width="50" height="13" rx="6" fill={M.mint} {...line(ink, 2.4)} />
      {[34, 45, 56].map(y => (
        <g key={y}>
          <path d={`M46,${y} L64,${y + 6} M46,${y + 6} L64,${y}`} stroke={M.orange} strokeWidth={3.2} strokeLinecap="round" />
          <circle cx="46" cy={y} r="2" fill={W} stroke={ink} strokeWidth={1.2} />
          <circle cx="46" cy={y + 6} r="2" fill={W} stroke={ink} strokeWidth={1.2} />
        </g>
      ))}
      <path d="M64,30 q10,-6 12,-16 M64,30 q14,0 20,-8" fill="none" stroke={M.orange} strokeWidth={3} strokeLinecap="round" />
      <path d="M26,88 H102" stroke={W} strokeWidth={1.8} strokeDasharray="4 3" opacity={0.8} />
      <path d="M12,96 L108,96 Q112,96 112,100 L112,104 Q112,108 108,108 L16,108 Q12,108 12,104 Z" fill={M.orange} {...line(ink, 2.4)} />
      {[24, 36, 48, 60, 72, 84, 96].map(x => <path key={x} d={`M${x},101 v5`} {...line(ink, 2)} />)}
    </>
  );
}

function Fire(p: P) {
  const { ink } = M;
  return (
    <>
      <defs>
        <Grad id={`${p}o`} a="#ffc451" b="#ff5a2e" x2={0} />
      </defs>
      <rect x="18" y="88" width="84" height="14" rx="7" fill={M.brown} {...line(ink, 2.4)} transform="rotate(-12 60 95)" />
      <rect x="18" y="88" width="84" height="14" rx="7" fill={M.brown} {...line(ink, 2.4)} transform="rotate(12 60 95)" />
      <circle cx="24" cy="102" r="4.5" fill="#e7a073" {...line(ink, 1.8)} />
      <circle cx="96" cy="102" r="4.5" fill="#e7a073" {...line(ink, 1.8)} />
      <path d="M60,6 C70,30 94,40 89,66 C86,84 73,93 60,93 C45,93 31,84 31,66 C31,51 41,45 46,32 C50,45 54,50 56,52 C53,35 55,21 60,6 Z" fill={`url(#${p}o)`} {...line(ink, 2.6)} />
      <path d="M60,40 C67,54 77,61 73,75 C70,85 65,89 60,89 C53,89 47,85 47,75 C47,64 56,58 60,40 Z" fill="#ffe8a3" {...line(ink, 2)} />
      <Eye x={54.5} y={71} rx={4} ry={5} py={0.6} ink={ink} />
      <Eye x={65.5} y={71} rx={4} ry={5} py={0.6} ink={ink} />
      <path d="M56,80 Q60,84 64,80" fill="none" {...line(ink, 2.2)} />
      <circle cx="96" cy="30" r="3" fill={M.orange} {...line(ink, 1.6)} />
      <circle cx="24" cy="38" r="2.4" fill={M.orange} {...line(ink, 1.4)} />
      <circle cx="100" cy="50" r="2" fill="#ffc451" {...line(ink, 1.2)} />
    </>
  );
}

/* ---------------- DEFAULT (Boarded red) ---------------- */
const D = { ink: '#7a1410', red: '#ff4433', redL: '#ff7d6b', redD: '#d32617', pink: '#ffc6bc', gold: '#ffcf5a', cream: W };

function Plane(p: P) {
  const { ink } = D;
  return (
    <>
      <defs>
        <Grad id={`${p}r`} a={D.redL} b={D.redD} x2={0} />
      </defs>
      <path d="M2,54 h10 M4,64 h8 M2,74 h10" {...line(ink, 2.6)} />
      <path d="M58,47 L68,47 L60,28 L54,28 Z" fill={D.redD} {...line(ink, 2.2)} />
      <path d="M22,50 L14,20 Q13,15 18,15 L27,15 Q31,15 33,19 L46,48 Z" fill={D.redD} {...line(ink, 2.4)} />
      <path d="M14,64 Q14,48 32,47 L84,45 Q110,45 112,61 Q110,76 86,77 L32,77 Q14,77 14,64 Z" fill={`url(#${p}r)`} {...line(ink, 2.6)} />
      <path d="M20,68 L100,68" stroke={W} strokeWidth={4} strokeLinecap="round" />
      {[34, 44, 54].map(x => <circle key={x} cx={x} cy={57} r="3.2" fill={W} {...line(ink, 1.6)} />)}
      <Eye x={88} y={56} rx={7.5} ry={8.5} px={2} py={0} ink={ink} />
      <ellipse cx="100" cy="68" rx="4.5" ry="2.6" fill={D.pink} />
      <path d="M94,71 Q101,76 107,68" fill="none" {...line(ink, 2.4)} />
      <path d="M52,66 L74,66 L58,100 Q56,104 52,104 L45,104 Q41,104 42,100 Z" fill={D.pink} {...line(ink, 2.4)} />
    </>
  );
}

function Suitcase(p: P) {
  const { ink } = D;
  return (
    <>
      <defs>
        <Grad id={`${p}r`} a={D.redL} b={D.redD} x2={0.5} />
      </defs>
      <path d="M46,28 L46,18 Q46,11 53,11 L67,11 Q74,11 74,18 L74,28" fill="none" stroke={ink} strokeWidth={9} strokeLinecap="round" />
      <path d="M46,28 L46,18 Q46,11 53,11 L67,11 Q74,11 74,18 L74,28" fill="none" stroke={D.pink} strokeWidth={4.5} strokeLinecap="round" />
      <rect x="16" y="26" width="88" height="74" rx="13" fill={`url(#${p}r)`} {...line(ink, 2.6)} />
      <rect x="36" y="26" width="7" height="74" fill={D.redD} {...line(ink, 1.8)} />
      <rect x="77" y="26" width="7" height="74" fill={D.redD} {...line(ink, 1.8)} />
      <circle cx="94" cy="42" r="8.5" fill={D.gold} {...line(ink, 2)} />
      <path d="M90,42 h8 M94,38 v8" {...line(ink, 2)} />
      <rect x="20" y="78" width="16" height="11" rx="2" fill={W} {...line(ink, 2)} transform="rotate(-14 28 83)" />
      <Eye x={52} y={58} rx={6} ry={7.5} px={0.5} py={-1} ink={ink} />
      <Eye x={68} y={58} rx={6} ry={7.5} px={0.5} py={-1} ink={ink} />
      <path d="M51,72 Q60,84 69,72 Z" fill={ink} {...line(ink, 2)} />
      <path d="M55,77 Q60,82 65,77 Z" fill={D.pink} />
      <circle cx="30" cy="104" r="5.5" fill={ink} />
      <circle cx="90" cy="104" r="5.5" fill={ink} />
    </>
  );
}

function Passport(p: P) {
  const { ink } = D;
  return (
    <>
      <defs>
        <Grad id={`${p}r`} a={D.redL} b={D.redD} x2={0.7} />
      </defs>
      <g transform="rotate(14 74 22)">
        <path d="M52,8 L96,8 L96,16 a4,4 0 0 0 0,8 L96,40 L52,40 L52,24 a4,4 0 0 0 0,-8 Z" fill={D.pink} {...line(ink, 2.2)} />
        <Eye x={68} y={20} rx={4.5} ry={5.5} px={0.8} py={-0.8} ink={ink} />
        <Eye x={80} y={20} rx={4.5} ry={5.5} px={0.8} py={-0.8} ink={ink} />
        <path d="M70,30 q4,3 8,0" fill="none" {...line(ink, 2)} />
      </g>
      <rect x="22" y="24" width="74" height="86" rx="8" fill={`url(#${p}r)`} {...line(ink, 2.6)} />
      <path d="M30,26 V108" stroke={D.redD} strokeWidth={2} />
      <circle cx="62" cy="58" r="17" fill="none" stroke={D.gold} strokeWidth={3} />
      <ellipse cx="62" cy="58" rx="7.5" ry="17" fill="none" stroke={D.gold} strokeWidth={2.4} />
      <path d="M45,58 h34 M48,49 h28 M48,67 h28" stroke={D.gold} strokeWidth={2.2} />
      <rect x="42" y="84" width="40" height="5" rx="2.5" fill={D.gold} />
      <rect x="48" y="93" width="28" height="4" rx="2" fill={D.gold} opacity={0.8} />
    </>
  );
}

/* ---------------- RARE ---------------- */
const G = { ink: '#6b3f06', g1: '#fff3b0', g2: '#f6b928', g3: '#c47d12' };

function GoldPlane(p: P) {
  return (
    <>
      <defs>
        <linearGradient id={`${p}g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={G.g1} /><stop offset="0.5" stopColor={G.g2} /><stop offset="1" stopColor={G.g3} />
        </linearGradient>
      </defs>
      <circle cx="60" cy="60" r="46" fill="#fff6d6" {...line(G.ink, 2.4)} />
      <circle cx="60" cy="60" r="39" fill="none" stroke={G.g2} strokeWidth={2} strokeDasharray="2 4" />
      <path transform="rotate(42 60 60) translate(0 2)" d="M60,14 Q66,14 66,24 L66,48 L102,68 L102,78 L66,68 L66,90 L77,98 L77,105 L60,101 L43,105 L43,98 L54,90 L54,68 L18,78 L18,68 L54,48 L54,24 Q54,14 60,14 Z"
        fill={`url(#${p}g)`} {...line(G.ink, 2.4)} />
      <Sparkle x={20} y={22} s={8} fill={G.g1} ink={G.ink} />
      <Sparkle x={102} y={96} s={7} fill={G.g1} ink={G.ink} />
      <Sparkle x={100} y={22} s={4.5} fill={G.g2} ink={G.ink} />
    </>
  );
}

function Globe(p: P) {
  const ink = '#16326b';
  return (
    <>
      <defs>
        <radialGradient id={`${p}o`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#8fd8ff" /><stop offset="1" stopColor="#2a6fd6" />
        </radialGradient>
        <clipPath id={`${p}c`}><circle cx="60" cy="62" r="38" /></clipPath>
      </defs>
      <path d="M8,76 Q20,40 60,34" fill="none" stroke={G.g2} strokeWidth={3} strokeDasharray="1 6" strokeLinecap="round" />
      <circle cx="60" cy="62" r="38" fill={`url(#${p}o)`} {...line(ink, 2.6)} />
      <g clipPath={`url(#${p}c)`} fill="#5fcf87" stroke={ink} strokeWidth={2}>
        <path d="M24,40 Q40,30 52,40 Q50,52 38,50 Q30,60 22,56 Z" />
        <path d="M70,30 Q92,34 98,52 Q86,56 80,48 Q70,46 70,30 Z" />
        <path d="M64,82 Q78,76 86,88 Q80,102 66,100 Q58,92 64,82 Z" />
      </g>
      <Eye x={50} y={62} rx={6} ry={7} px={1} py={-1} ink={ink} />
      <Eye x={70} y={62} rx={6} ry={7} px={1} py={-1} ink={ink} />
      <path d="M53,76 Q60,82 67,76" fill="none" {...line(ink, 2.4)} />
      <ellipse cx="60" cy="62" rx="56" ry="14" fill="none" stroke={W} strokeWidth={4.5} transform="rotate(-18 60 62)" />
      <ellipse cx="60" cy="62" rx="56" ry="14" fill="none" stroke={G.g2} strokeWidth={2} transform="rotate(-18 60 62)" />
      <path transform="translate(104 38) rotate(-20) scale(0.28) translate(-60 -60)" d="M60,14 Q66,14 66,24 L66,48 L102,68 L102,78 L66,68 L66,90 L77,98 L77,105 L60,101 L43,105 L43,98 L54,90 L54,68 L18,78 L18,68 L54,48 L54,24 Q54,14 60,14 Z" fill={G.g2} stroke={G.ink} strokeWidth={6} />
    </>
  );
}

function Medal(p: P) {
  return (
    <>
      <defs>
        <linearGradient id={`${p}g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={G.g1} /><stop offset="0.55" stopColor={G.g2} /><stop offset="1" stopColor={G.g3} />
        </linearGradient>
      </defs>
      <path d="M34,8 L56,8 L70,48 L52,54 Z" fill="#ff4433" {...line(G.ink, 2.2)} />
      <path d="M86,8 L64,8 L50,48 L68,54 Z" fill="#2a6fd6" {...line(G.ink, 2.2)} />
      <path d="M42,8 L48,8 L60,42" stroke={W} strokeWidth={3} fill="none" />
      <circle cx="60" cy="76" r="32" fill={`url(#${p}g)`} {...line(G.ink, 2.6)} />
      <circle cx="60" cy="76" r="24" fill="none" stroke={G.ink} strokeWidth={1.6} strokeDasharray="2 3" />
      <text x="60" y="84" textAnchor="middle" fontFamily="'Big Shoulders Display', sans-serif" fontWeight={900} fontSize="24" fill={G.ink}>10K</text>
      <Sparkle x={94} y={56} s={6} fill={G.g1} ink={G.ink} />
    </>
  );
}

export interface StickerDef { id: string; label: string; theme: string; draw: (p: P) => ReactNode }

export const STICKERS: Record<string, StickerDef> = Object.fromEntries(([
  ['tropical-coconut', 'Coco', 'tropical', Coconut],
  ['tropical-palm', 'Palm & crab', 'tropical', Palm],
  ['tropical-wave', 'Wave', 'tropical', Wave],
  ['tropical-sun', 'Cool sun', 'tropical', Sun],
  ['city-taxi', 'Taxi', 'city', Taxi],
  ['city-skyline', 'Skyline', 'city', Skyline],
  ['city-neon', 'Neon heart', 'city', Neon],
  ['city-coffee', 'Coffee to go', 'city', Coffee],
  ['mountain-peak', 'Grumpy peak', 'mountain', Peak],
  ['mountain-pine', 'Pine', 'mountain', Pine],
  ['mountain-boot', 'Hiking boot', 'mountain', Boot],
  ['mountain-fire', 'Campfire', 'mountain', Fire],
  ['default-plane', 'Lil plane', 'default', Plane],
  ['default-suitcase', 'Suitcase', 'default', Suitcase],
  ['default-passport', 'Passport', 'default', Passport],
  ['rare-goldplane', 'Gold plane', 'rare', GoldPlane],
  ['rare-globe', 'Around the world', 'rare', Globe],
  ['rare-medal', '10K medal', 'rare', Medal],
] as const).map(([id, label, theme, draw]) => [id, { id, label, theme, draw }]));
