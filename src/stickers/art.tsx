// Modern travel stickers: flat SVG shapes, layered tones, no outlines or faces.
// The die-cut white border, soft shadow and a light paper grain are added by
// <Sticker> with an SVG filter, so each drawing stays simple.
import type { ReactNode } from 'react';
import { Aurora, Beanie, Cabin, Castle, Cocoa, Columns, Flake, Gondola, Lantern, Mitten, OldMap, OldTown, Onsen, Pagoda, Pyramids, Torii } from './packs';

type P = string; // unique id prefix for gradients inside one sticker instance

const W = '#fffaf0';

function Sparkle({ x, y, s = 6, fill, ink }: { x: number; y: number; s?: number; fill: string; ink: string }) {
  const k = s * 0.28;
  return (
    <path d={`M${x},${y - s} Q${x + k},${y - k} ${x + s},${y} Q${x + k},${y + k} ${x},${y + s} Q${x - k},${y + k} ${x - s},${y} Q${x - k},${y - k} ${x},${y - s} Z`}
      fill={fill} stroke={ink} strokeWidth={1.6} strokeLinejoin="round" />
  );
}

const line = (ink: string, w = 2.4) => ({ stroke: ink, strokeWidth: w, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const });

/* ---------------- TROPICAL ---------------- */
// Modern: flat shapes, layered teals, sand and coral, no outlines or faces.
const T = { teal: '#14a394', tealL: '#5fd6c6', tealD: '#0c6f67', deep: '#0b4f5e', sand: '#f6dba6', sandD: '#e2b673', coral: '#ff6b57', coralD: '#e0493a', sky: '#8fd7f0', sun: '#ffc94d', cream: W };

function Coconut(p: P) {
  return (
    <>
      <defs>
        <radialGradient id={`${p}b`} cx=".35" cy=".3" r=".8"><stop offset="0" stopColor={T.tealL} /><stop offset="1" stopColor={T.tealD} /></radialGradient>
      </defs>
      <ellipse cx="58" cy="108" rx="30" ry="3.5" fill={T.deep} opacity=".16" />
      <path d="M66,46 L86,14" stroke={T.coral} strokeWidth="6" strokeLinecap="round" />
      <path d="M66,46 L86,14" stroke="#fff" strokeWidth="6" strokeDasharray="3 5" />
      <path d="M86,14 L98,18" stroke={T.coral} strokeWidth="6" strokeLinecap="round" />
      <circle cx="58" cy="72" r="36" fill={`url(#${p}b)`} />
      <ellipse cx="58" cy="44" rx="23" ry="7" fill={T.cream} />
      <ellipse cx="58" cy="44.6" rx="16" ry="4.2" fill="#d6f2ea" />
      <path d="M30,64 Q32,52 42,46" stroke="#fff" strokeOpacity=".4" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      <path d="M26,82 Q58,96 90,82" stroke={T.deep} strokeOpacity=".18" strokeWidth="2" fill="none" />
      <g transform="translate(92 64)">
        {[0, 72, 144, 216, 288].map(a => <ellipse key={a} cx="0" cy="-7.5" rx="5.5" ry="8" fill={T.coral} transform={`rotate(${a})`} />)}
        <circle r="3.4" fill={T.sun} />
      </g>
    </>
  );
}

function Palm(p: P) {
  return (
    <>
      <defs>
        <linearGradient id={`${p}t`} x1="0" x2="1"><stop offset="0" stopColor={T.sandD} /><stop offset="1" stopColor="#c9964f" /></linearGradient>
      </defs>
      <path d="M10,100 Q60,86 110,100 L110,104 Q110,108 106,108 L14,108 Q10,108 10,104 Z" fill={T.teal} />
      <path d="M18,98 Q60,74 102,98 Z" fill={T.sand} />
      <path d="M50,92 C52,70 56,52 63,36 L71,38 C65,55 62,74 64,92 Z" fill={`url(#${p}t)`} />
      {[80, 68, 56, 46].map((y, i) => <path key={y} d={`M${51 + i * 2.3},${y} L${64 + i * 1.9},${y - 1.5}`} stroke="#b98444" strokeWidth="1.6" strokeLinecap="round" />)}
      {[
        ['M67,36 Q40,20 14,42 Q40,30 66,40 Z', T.teal],
        ['M66,34 Q50,6 24,10 Q50,16 64,38 Z', T.tealL],
        ['M68,33 Q84,4 106,10 Q86,16 70,38 Z', T.teal],
        ['M70,36 Q98,26 110,52 Q90,38 68,41 Z', T.tealD],
      ].map(([d, c], i) => <path key={i} d={d} fill={c} />)}
      <circle cx="63" cy="42" r="5" fill="#7a5a2c" />
      <circle cx="71" cy="43" r="5" fill="#8d6a36" />
      <path d="M22,106 q6,-4 12,0 M78,106 q6,-4 12,0" stroke="#fff" strokeOpacity=".6" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </>
  );
}

function Wave(_p: P) {
  return (
    <>
      <path d="M8,106 L8,76 C10,42 40,16 76,16 C102,16 116,36 110,58 C106,72 90,78 81,70 C74,63 78,52 88,54 C84,44 70,42 60,50 C46,62 48,92 72,106 Z" fill={T.teal} />
      <path d="M8,106 L8,84 C14,62 30,48 48,46 C40,58 40,86 60,106 Z" fill={T.tealD} />
      <path d="M22,50 C34,28 54,19 77,19" stroke={T.cream} strokeWidth="5" strokeLinecap="round" fill="none" />
      <path d="M87,55 C80,49 72,54 75,61 C78,69 94,70 100,59" stroke={T.cream} strokeWidth="3" strokeLinecap="round" fill="none" />
      {[[30, 40], [40, 32], [54, 26]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2.2" fill={T.cream} />)}
      <path d="M8,100 q7,-6 14,0 q7,-6 14,0 q7,-6 14,0 q7,-6 14,0" stroke={T.cream} strokeOpacity=".8" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <circle cx="104" cy="84" r="3.6" fill={T.tealL} /><circle cx="111" cy="74" r="2.4" fill={T.tealL} />
    </>
  );
}

function Sun(p: P) {
  return (
    <>
      <defs>
        <linearGradient id={`${p}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff9f7a" /><stop offset="1" stopColor="#ffd28a" /></linearGradient>
        <clipPath id={`${p}c`}><circle cx="60" cy="60" r="48" /></clipPath>
      </defs>
      <g clipPath={`url(#${p}c)`}>
        <rect x="0" y="0" width="120" height="120" fill={`url(#${p}s)`} />
        <circle cx="60" cy="68" r="24" fill="#fff3c4" />
        <rect x="0" y="68" width="120" height="60" fill={T.teal} />
        {[76, 84, 92, 100].map((y, i) => <rect key={y} x={44 - i * 6} y={y} width={32 + i * 12} height="2.6" rx="1.3" fill="#fff3c4" opacity={.75 - i * .15} />)}
        <path d="M18,38 q5,-4 10,0 q5,-4 10,0" stroke="#fff" strokeOpacity=".7" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      </g>
      <circle cx="60" cy="60" r="48" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="1.5" transform="translate(60 60) scale(.93) translate(-60 -60)" />
    </>
  );
}

function WhaleShark(p: P) {
  const spots: [number, number, number][] = [[40, 50, 2], [48, 44, 1.6], [56, 50, 2.2], [64, 44, 1.6], [72, 50, 2], [80, 46, 1.6], [46, 56, 1.4], [62, 56, 1.6], [78, 55, 1.4], [88, 51, 1.6], [34, 56, 1.4], [70, 40, 1.2], [56, 40, 1.2]];
  return (
    <>
      <defs>
        <linearGradient id={`${p}w`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3f6c8f" /><stop offset="1" stopColor="#24456a" /></linearGradient>
      </defs>
      <path d="M96,52 L114,30 Q116,28 116,32 L108,58 L116,84 Q116,88 113,86 L96,66 Z" fill="#24456a" />
      <path d="M58,40 L66,22 Q68,19 70,22 L74,40 Z" fill="#2c5478" />
      <path d="M6,60 Q8,36 40,34 L84,36 Q100,40 102,58 Q100,74 84,78 L40,80 Q10,80 6,60 Z" fill={`url(#${p}w)`} />
      <path d="M8,64 Q12,78 40,80 L84,78 Q96,75 100,66 Q70,72 8,64 Z" fill="#e9f1f5" />
      <path d="M8,62 Q20,66 30,62" stroke="#173554" strokeWidth="2" strokeLinecap="round" fill="none" />
      <circle cx="20" cy="52" r="2" fill="#0e2238" />
      {spots.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity=".85" />)}
      {[50, 58, 66].map(x => <path key={x} d={`M${x},60 Q${x + 2},64 ${x},68`} stroke="#fff" strokeOpacity=".5" strokeWidth="1.2" fill="none" />)}
      <path d="M44,74 L36,92 Q35,95 39,94 L56,78 Z" fill="#2c5478" />
      {[[22, 26, 3], [30, 16, 2.2], [16, 14, 1.6]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="none" stroke={T.sky} strokeWidth="1.6" />)}
    </>
  );
}

function Snorkel(p: P) {
  return (
    <>
      <defs>
        <linearGradient id={`${p}g`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#bdeaf8" /><stop offset="1" stopColor="#5cc3e6" /></linearGradient>
      </defs>
      <path d="M90,96 L90,24 Q90,12 100,12 Q108,12 108,20 L108,28" stroke={T.sun} strokeWidth="8" strokeLinecap="round" fill="none" />
      <rect x="103" y="24" width="10" height="7" rx="2" fill={T.coral} />
      <path d="M90,94 Q90,104 80,104 L70,104" stroke={T.sun} strokeWidth="8" strokeLinecap="round" fill="none" />
      <rect x="62" y="98" width="12" height="12" rx="4" fill="#2b3a4a" />
      <path d="M8,62 Q4,52 14,48 L16,58 Z M84,48 Q94,52 92,62 L82,58 Z" fill="#2b3a4a" />
      <path d="M14,46 Q14,34 28,34 L72,34 Q86,34 86,46 L86,70 Q86,82 74,82 L60,82 Q54,82 50,76 Q46,82 40,82 L26,82 Q14,82 14,70 Z" fill={T.coral} />
      <path d="M21,48 Q21,41 29,41 L45,41 Q48,41 48,45 L48,68 Q48,74 42,74 L29,74 Q21,74 21,66 Z" fill={`url(#${p}g)`} />
      <path d="M52,45 Q52,41 56,41 L71,41 Q79,41 79,48 L79,66 Q79,74 71,74 L58,74 Q52,74 52,68 Z" fill={`url(#${p}g)`} />
      <path d="M27,50 L37,44 M58,50 L68,44" stroke="#fff" strokeOpacity=".8" strokeWidth="3" strokeLinecap="round" />
      <path d="M44,76 Q50,82 56,76" fill={T.coralD} />
    </>
  );
}

function Zipline(p: P) {
  return (
    <>
      <defs>
        <linearGradient id={`${p}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={T.sky} /><stop offset="1" stopColor="#d9f3fb" /></linearGradient>
        <clipPath id={`${p}c`}><rect x="10" y="10" width="100" height="100" rx="26" /></clipPath>
      </defs>
      <g clipPath={`url(#${p}c)`}>
        <rect x="10" y="10" width="100" height="100" fill={`url(#${p}s)`} />
        <path d="M10,96 Q30,82 52,92 Q76,80 110,90 L110,110 L10,110 Z" fill={T.teal} />
        <path d="M10,102 Q40,94 70,100 Q90,96 110,100 L110,110 L10,110 Z" fill={T.tealD} />
        <circle cx="88" cy="30" r="8" fill="#fff3c4" />
        {/* cable */}
        <path d="M8,24 L112,70" stroke="#3a4250" strokeWidth="2" />
        {/* trolley + rider */}
        <g transform="translate(58 46) rotate(24)">
          <rect x="-7" y="-5" width="14" height="7" rx="3" fill={T.sun} />
          <circle cx="-3.5" cy="-3" r="2" fill="#3a4250" /><circle cx="3.5" cy="-3" r="2" fill="#3a4250" />
        </g>
        <path d="M58,49 L54,62 M58,49 L63,61" stroke="#3a4250" strokeWidth="1.6" />
        <circle cx="58" cy="65" r="4.5" fill={T.coral} />
        <path d="M53,70 Q58,67 63,70 L64,82 L52,82 Z" fill={T.coral} />
        <path d="M54,82 L50,92 M62,82 L68,90" stroke={T.coralD} strokeWidth="4" strokeLinecap="round" />
        <path d="M14,52 q5,-3 10,0 M30,40 q4,-2.4 8,0" stroke="#fff" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      </g>
      <rect x="10" y="10" width="100" height="100" rx="26" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="1.5" transform="translate(60 60) scale(.93) translate(-60 -60)" />
    </>
  );
}

function Scooter(p: P) {
  return (
    <>
      <defs>
        <linearGradient id={`${p}b`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#45cdbb" /><stop offset="1" stopColor={T.tealD} /></linearGradient>
      </defs>
      <ellipse cx="60" cy="104" rx="50" ry="4" fill={T.deep} opacity=".15" />
      {/* surfboard on a side rack */}
      <g transform="rotate(-14 40 46)">
        <path d="M6,46 Q8,38 22,38 L66,38 Q78,40 78,46 Q78,52 66,54 L22,54 Q8,54 6,46 Z" fill={T.sun} />
        <path d="M12,46 H74" stroke={T.coral} strokeWidth="2.2" strokeLinecap="round" />
      </g>
      <path d="M30,56 L34,66 M52,52 L54,62" stroke="#2b3a4a" strokeWidth="2.4" strokeLinecap="round" />
      {/* rear body + seat */}
      <path d="M12,80 Q12,62 32,60 L60,60 Q68,60 70,68 L72,80 Q72,88 64,88 L20,88 Q12,88 12,80 Z" fill={`url(#${p}b)`} />
      <rect x="22" y="52" width="38" height="10" rx="5" fill="#2b3a4a" />
      <path d="M18,74 Q24,66 36,66" stroke="#fff" strokeOpacity=".35" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      {/* floorboard + front shield */}
      <rect x="62" y="80" width="18" height="6" rx="3" fill="#2b3a4a" />
      <path d="M76,88 L80,48 Q82,38 92,38 L96,38 L92,88 Z" fill={`url(#${p}b)`} />
      <path d="M82,84 L85,50" stroke="#fff" strokeOpacity=".35" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M92,38 L90,24" stroke="#2b3a4a" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M80,24 H100" stroke="#2b3a4a" strokeWidth="4" strokeLinecap="round" />
      <circle cx="97" cy="33" r="4.5" fill="#fff3c4" />
      <path d="M76,82 Q88,74 100,82" stroke={T.tealD} strokeWidth="5" fill="none" strokeLinecap="round" />
      {[28, 88].map(x => (
        <g key={x}>
          <circle cx={x} cy="94" r="11" fill="#2b3a4a" />
          <circle cx={x} cy="94" r="4.5" fill="#d7dce8" />
        </g>
      ))}
      <path d="M2,72 h7 M4,80 h7" stroke={T.tealL} strokeWidth="2.4" strokeLinecap="round" />
    </>
  );
}

/* ---------------- CITY ---------------- */
// City set, modern style: flat shapes, no outlines or faces, a tight dusk palette.
const C = { ink: '#1a2031', slate: '#2c3448', slateL: '#5b6b8f', slateD: '#1c2233', yellow: '#ffc83a', yellowD: '#f2a516', pink: '#ff6f91', peach: '#ffb27a', cream: W };
const PLANE = 'M33 12c0-1.2-1.4-2-3-2h-5.5L19 2.5h-2.6l3 7.5h-5.2L12 7.2h-2l1.4 4.8L10 16.8h2l2.2-2.8h5.2l-3 7.5H19l5.5-7.5H30c1.6 0 3-.8 3-2Z';

function Taxi(p: P) {
  return (
    <>
      <defs>
        <linearGradient id={`${p}y`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffd65c" /><stop offset="1" stopColor={C.yellowD} /></linearGradient>
        <linearGradient id={`${p}g`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#6f80a6" /><stop offset="1" stopColor={C.slate} /></linearGradient>
      </defs>
      <ellipse cx="61" cy="99" rx="48" ry="4.5" fill={C.slateD} opacity=".18" />
      {/* roof light */}
      <rect x="50" y="29" width="24" height="10" rx="3" fill={C.slate} />
      <text x="62" y="37" textAnchor="middle" fontFamily="'Big Shoulders Display', sans-serif" fontWeight={900} fontSize="8.5" letterSpacing="1.2" fill={C.yellow}>TAXI</text>
      {/* body */}
      <path d="M10,84 L10,71 Q10,62 19,60.5 L31,58.5 L41,45 Q44,40.5 50,40.5 L77,40.5 Q83,40.5 87,45.5 L97,58.5 L104,60 Q112,62 112,71 L112,84 Q112,89 107,89 L15,89 Q10,89 10,84 Z" fill={`url(#${p}y)`} />
      <path d="M45,45.5 Q46.6,44 49,44 L58,44 L58,57.5 L36.5,57.5 Z" fill={`url(#${p}g)`} />
      <path d="M62,44 L76,44 Q79.5,44 82,47.5 L89.5,57.5 L62,57.5 Z" fill={`url(#${p}g)`} />
      <path d="M48,55 L54,46.5 M66,55 L71,47.5" stroke="#fff" strokeOpacity=".35" strokeWidth="2.2" strokeLinecap="round" />
      {/* checker band */}
      {Array.from({ length: 22 }, (_, i) => (
        <rect key={i} x={14 + i * 4.1} y={i % 2 ? 66 : 69.5} width="4.1" height="3.5" fill={C.slateD} />
      ))}
      <path d="M60,58 V86" stroke={C.yellowD} strokeWidth="1.2" />
      <rect x="64" y="75" width="7" height="2" rx="1" fill={C.slateD} opacity=".55" />
      <rect x="106" y="63" width="6" height="5" rx="2" fill="#fff6d6" />
      <rect x="10" y="63" width="4" height="6" rx="1.5" fill="#ff5f5f" />
      <rect x="8" y="82" width="106" height="5" rx="2.5" fill={C.slate} />
      {[33, 90].map(x => (
        <g key={x}>
          <circle cx={x} cy="88" r="11" fill={C.slateD} />
          <circle cx={x} cy="88" r="5" fill="#d7dce8" />
          <circle cx={x} cy="88" r="1.8" fill={C.slateD} />
        </g>
      ))}
    </>
  );
}

function Skyline(p: P) {
  const arch = 'M16,104 L16,56 A44,44 0 0 1 104,56 L104,104 Z';
  const lit = (x: number, y: number, k: string) => <rect key={k} x={x} y={y} width="2.6" height="3.4" rx=".6" fill={C.yellow} />;
  return (
    <>
      <defs>
        <linearGradient id={`${p}s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#34406a" /><stop offset=".55" stopColor="#c56b8c" /><stop offset="1" stopColor={C.peach} />
        </linearGradient>
        <clipPath id={`${p}c`}><path d={arch} /></clipPath>
      </defs>
      <path d={arch} fill={`url(#${p}s)`} />
      <g clipPath={`url(#${p}c)`}>
        {[[36, 30], [52, 22], [80, 28], [90, 40], [44, 42]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 2 ? .9 : 1.3} fill="#fff" opacity=".8" />)}
        <circle cx="60" cy="74" r="17" fill="#ffe2a8" opacity=".95" />
        {/* back row */}
        <path d="M16,104 V78 h10 v-6 h8 v10 h8 V68 h10 v36 Z M70,104 V70 h6 v-6 h4 v6 h8 v12 h16 v22 Z" fill="#5b4f7c" opacity=".8" />
        {/* front row */}
        <path d="M16,104 V86 h14 V74 h12 v30 Z" fill={C.slate} />
        <path d="M40,104 V58 l7,-6 l7,6 v46 Z" fill={C.slateD} />
        <path d="M54,104 V80 h14 v24 Z" fill={C.slate} />
        <path d="M66,104 V64 h16 v40 Z" fill={C.slateD} />
        <rect x="73" y="56" width="2" height="8" fill={C.slateD} />
        <path d="M82,104 V84 h22 v20 Z" fill={C.slate} />
        {[62, 68, 74, 80, 86, 92].flatMap((y, r) => [43.5, 48.5].map((x, c) => (r + c) % 3 !== 1 ? lit(x, y, `a${r}${c}`) : null))}
        {[70, 76, 82, 88, 94].flatMap((y, r) => [69.5, 75.5].map((x, c) => (r * 2 + c) % 3 !== 0 ? lit(x, y, `b${r}${c}`) : null))}
        {[90, 96].flatMap((y, r) => [20, 25].map((x, c) => (r + c) % 2 ? lit(x, y, `c${r}${c}`) : null))}
        {[88, 94].flatMap((y, r) => [87, 93, 99].map((x, c) => (r + c) % 2 ? null : lit(x, y, `d${r}${c}`)))}
        <path d="M24,44 q8,-5 16,0" stroke="#fff" strokeOpacity=".45" strokeWidth="1.2" fill="none" />
        <path transform="translate(70 36) scale(.36)" d={PLANE} fill="#fff" opacity=".85" />
      </g>
      <path d={arch} fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="1.5" transform="translate(60 80) scale(.93) translate(-60 -80)" />
    </>
  );
}

function Neon(p: P) {
  const heart = 'M60,66 C36,52 36,32 50,32 C56,32 60,37 60,40 C60,37 64,32 70,32 C84,32 84,52 60,66 Z';
  return (
    <>
      <defs>
        <linearGradient id={`${p}b`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#262e45" /><stop offset="1" stopColor={C.slateD} /></linearGradient>
      </defs>
      <path d="M38,18 V10 M82,18 V10" stroke={C.slateL} strokeWidth="2" strokeLinecap="round" />
      <rect x="14" y="18" width="92" height="88" rx="18" fill={`url(#${p}b)`} />
      <rect x="20" y="24" width="80" height="76" rx="13" fill="none" stroke="#fff" strokeOpacity=".07" strokeWidth="1.5" />
      <path d={heart} fill="none" stroke={C.pink} strokeWidth="14" opacity=".12" strokeLinejoin="round" />
      <path d={heart} fill="none" stroke={C.pink} strokeWidth="9" opacity=".22" strokeLinejoin="round" />
      <path d={heart} fill="none" stroke={C.pink} strokeWidth="5" strokeLinejoin="round" />
      <path d={heart} fill="none" stroke="#ffe3ec" strokeWidth="1.8" strokeLinejoin="round" />
      <g fontFamily="'Big Shoulders Display', sans-serif" fontWeight={800} fontSize="17" letterSpacing="4" textAnchor="middle">
        <text x="61" y="92" fill="none" stroke={C.yellow} strokeWidth="5" opacity=".2">OPEN</text>
        <text x="61" y="92" fill="none" stroke={C.yellow} strokeWidth="1.6">OPEN</text>
        <text x="61" y="92" fill="none" stroke="#fff6d0" strokeWidth=".6">OPEN</text>
      </g>
      <circle cx="26" cy="30" r="1.6" fill={C.slateL} /><circle cx="94" cy="30" r="1.6" fill={C.slateL} />
      <circle cx="26" cy="94" r="1.6" fill={C.slateL} /><circle cx="94" cy="94" r="1.6" fill={C.slateL} />
    </>
  );
}

function Coffee(p: P) {
  return (
    <>
      <defs>
        <linearGradient id={`${p}c`} x1="0" x2="1"><stop offset="0" stopColor="#f2ebdd" /><stop offset=".35" stopColor="#fffdf7" /><stop offset="1" stopColor="#e4dccb" /></linearGradient>
        <linearGradient id={`${p}k`} x1="0" x2="1"><stop offset="0" stopColor="#d9a46e" /><stop offset=".4" stopColor="#e8b986" /><stop offset="1" stopColor="#c48c58" /></linearGradient>
      </defs>
      <ellipse cx="60" cy="110" rx="26" ry="3.5" fill={C.slateD} opacity=".16" />
      <path d="M50,20 c-4,-4 4,-7 0,-12 M62,20 c-4,-4 4,-7 0,-12 M74,20 c-4,-4 4,-7 0,-12" fill="none" stroke={C.slateL} strokeOpacity=".7" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M32,40 L88,40 L81,104 Q80.5,109 75.5,109 L44.5,109 Q39.5,109 39,104 Z" fill={`url(#${p}c)`} />
      <rect x="34" y="23" width="52" height="9" rx="4.5" fill={C.slateL} />
      <rect x="28" y="30" width="64" height="11" rx="5.5" fill={C.slate} />
      <rect x="54" y="24.5" width="14" height="3" rx="1.5" fill={C.slateD} />
      <path d="M34.5,58 L85.5,58 L83,84 L37,84 Z" fill={`url(#${p}k)`} />
      <circle cx="60" cy="71" r="8.5" fill={C.cream} />
      <path transform="translate(60 71) rotate(-45) scale(.3) translate(-21.5 -12)" d={PLANE} fill={C.slate} />
      <path d="M41,92 h38" stroke={C.slateD} strokeOpacity=".12" strokeWidth="1.2" />
      <path d="M78,44 L74,104" stroke="#fff" strokeOpacity=".55" strokeWidth="2" strokeLinecap="round" />
    </>
  );
}

/* ---------------- MOUNTAIN ---------------- */
// Modern: layered greens, icy blues and one warm orange, no outlines or faces.
const M = { forest: '#2c7a4b', forestL: '#5bb27a', forestD: '#1b4d31', mint: '#cfe8b4', snow: '#f4f8fc', ice: '#cfe3f2', iceD: '#8fb7d8', alp: '#4a6f9a', orange: '#ff8a3d', brown: '#9c6440', brownD: '#6f4329', cream: W };

function Peak(p: P) {
  return (
    <>
      <defs>
        <linearGradient id={`${p}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe3bf" /><stop offset="1" stopColor="#fff6e6" /></linearGradient>
        <clipPath id={`${p}c`}><circle cx="60" cy="60" r="48" /></clipPath>
      </defs>
      <g clipPath={`url(#${p}c)`}>
        <rect width="120" height="120" fill={`url(#${p}s)`} />
        <circle cx="80" cy="40" r="10" fill={M.orange} />
        <path d="M0,90 L34,46 L58,74 L80,52 L120,92 L120,120 L0,120 Z" fill={M.forestL} />
        <path d="M34,46 L42,56 L37,54 L32,60 L28,54 Z" fill={M.snow} />
        <path d="M0,100 L26,70 L50,92 L74,66 L120,104 L120,120 L0,120 Z" fill={M.forest} />
        <path d="M0,112 L120,108 L120,120 L0,120 Z" fill={M.forestD} />
        {[[18, 104], [28, 108], [92, 104], [102, 108]].map(([x, y], i) => <path key={i} d={`M${x},${y} l5,-12 l5,12 z`} fill={M.forestD} />)}
      </g>
      <circle cx="60" cy="60" r="48" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="1.5" transform="translate(60 60) scale(.93) translate(-60 -60)" />
    </>
  );
}

function SnowPeak(p: P) {
  return (
    <>
      <defs>
        <linearGradient id={`${p}m`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7fa4cc" /><stop offset="1" stopColor={M.alp} /></linearGradient>
      </defs>
      <ellipse cx="60" cy="106" rx="48" ry="4" fill="#24405f" opacity=".15" />
      <path d="M62,104 L90,52 L118,104 Z" fill={M.iceD} />
      <path d="M90,52 L99,68 L93,64 L88,70 L83,64 Z" fill={M.snow} />
      <path d="M4,104 L50,20 L96,104 Z" fill={`url(#${p}m)`} />
      <path d="M50,20 L96,104 L66,104 Z" fill="#3b5d86" opacity=".55" />
      <path d="M50,20 L66,48 L58,44 L52,52 L45,44 L36,48 Z" fill={M.snow} />
      <path d="M50,20 L66,48 L58,44 Z" fill={M.ice} />
      {[[20, 30], [102, 22], [86, 36], [30, 54]].map(([x, y], i) => (
        <g key={i} stroke="#fff" strokeWidth="1.6" strokeLinecap="round" transform={`translate(${x} ${y})`}>
          <path d="M-4,0 H4 M0,-4 V4 M-3,-3 L3,3 M-3,3 L3,-3" />
        </g>
      ))}
      <path d="M8,104 Q30,96 50,102 Q74,94 116,104 Z" fill={M.snow} />
    </>
  );
}

function Pine(p: P) {
  const tiers = [
    ['M60,44 L20,94 L100,94 Z', 94],
    ['M60,26 L28,70 L92,70 Z', 70],
    ['M60,8 L36,46 L84,46 Z', 46],
  ] as const;
  return (
    <>
      <ellipse cx="60" cy="108" rx="30" ry="3.5" fill={M.forestD} opacity=".2" />
      <rect x="54" y="92" width="12" height="16" rx="2" fill={M.brown} />
      {tiers.map(([d], i) => (
        <g key={i}>
          <path d={d} fill={M.forestL} />
          <path d={d} fill={M.forestD} opacity=".45" clipPath={`url(#${p}h)`} />
        </g>
      ))}
      <defs><clipPath id={`${p}h`}><rect x="60" y="0" width="60" height="120" /></clipPath></defs>
      <path d="M60,8 L52,21 L60,19 L68,21 Z" fill={M.snow} opacity=".9" />
    </>
  );
}

function Boot(p: P) {
  return (
    <>
      <defs>
        <linearGradient id={`${p}b`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#b07a4e" /><stop offset="1" stopColor={M.brownD} /></linearGradient>
      </defs>
      <ellipse cx="62" cy="110" rx="50" ry="3.5" fill={M.brownD} opacity=".18" />
      <path d="M22,96 L22,26 Q22,18 30,18 L56,18 Q64,18 64,26 L64,54 Q64,61 72,63 L98,71 Q108,75 108,86 L108,96 Z" fill={`url(#${p}b)`} />
      <path d="M22,70 L64,70 L64,56 Q66,62 72,63 L98,71 Q108,75 108,86 L108,96 L22,96 Z" fill={M.forest} />
      <rect x="18" y="14" width="50" height="12" rx="6" fill={M.forestD} />
      {[34, 44, 54].map(y => (
        <g key={y}>
          <path d={`M46,${y} L64,${y + 5} M46,${y + 5} L64,${y}`} stroke={M.orange} strokeWidth="3" strokeLinecap="round" />
        </g>
      ))}
      <path d="M64,30 q10,-6 12,-16 M64,30 q14,0 20,-8" fill="none" stroke={M.orange} strokeWidth="3" strokeLinecap="round" />
      <path d="M12,96 L112,96 Q116,96 116,100 L116,104 Q116,108 112,108 L16,108 Q12,108 12,104 Z" fill="#2b2b2b" />
      {[24, 36, 48, 60, 72, 84, 96, 106].map(x => <rect key={x} x={x} y="103" width="5" height="5" fill="#444" />)}
    </>
  );
}

function Fire(p: P) {
  return (
    <>
      <defs>
        <linearGradient id={`${p}o`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffc451" /><stop offset="1" stopColor="#ff5a2e" /></linearGradient>
      </defs>
      <ellipse cx="60" cy="108" rx="44" ry="4" fill={M.brownD} opacity=".2" />
      <rect x="16" y="88" width="88" height="14" rx="7" fill={M.brown} transform="rotate(-12 60 95)" />
      <rect x="16" y="88" width="88" height="14" rx="7" fill={M.brownD} transform="rotate(12 60 95)" />
      <circle cx="21" cy="103" r="5" fill="#d9a073" /><circle cx="99" cy="103" r="5" fill="#d9a073" />
      <path d="M60,8 C70,30 94,40 89,66 C86,84 73,93 60,93 C45,93 31,84 31,66 C31,51 41,45 46,32 C50,45 54,50 56,52 C53,35 55,21 60,8 Z" fill={`url(#${p}o)`} />
      <path d="M60,42 C67,56 77,62 73,76 C70,86 65,90 60,90 C53,90 47,86 47,76 C47,65 56,60 60,42 Z" fill="#ffd36b" />
      <path d="M60,62 C64,70 68,74 66,80 C65,85 62,88 60,88 C57,88 54,85 54,80 C54,74 58,70 60,62 Z" fill="#fff3c4" />
      {[[96, 28, 2.6], [24, 36, 2], [102, 50, 1.6], [18, 58, 1.4]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={M.orange} />)}
    </>
  );
}

function Skis(_p: P) {
  const ski = (rot: number, c: string, c2: string, k: string) => (
    <g key={k} transform={`rotate(${rot} 60 62)`}>
      <path d="M55,108 L55,20 Q55,8 60,6 Q65,8 65,20 L65,108 Q65,112 60,112 Q55,112 55,108 Z" fill={c} />
      <rect x="55" y="40" width="10" height="5" fill={c2} /><rect x="55" y="76" width="10" height="5" fill={c2} />
      <rect x="53" y="56" width="14" height="12" rx="3" fill="#2b3a4a" />
    </g>
  );
  return (
    <>
      <ellipse cx="60" cy="112" rx="38" ry="3" fill="#24405f" opacity=".15" />
      {[[-34, 'a'], [34, 'b']].map(([r, k]) => (
        <g key={k as string} transform={`rotate(${r} 60 62)`}>
          <path d="M60,8 V112" stroke="#9aa6b6" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="60" cy="100" r="6" fill="none" stroke="#2b3a4a" strokeWidth="2" />
          <rect x="57.5" y="8" width="5" height="16" rx="2.5" fill="#2b3a4a" />
        </g>
      ))}
      {ski(-16, '#e5432f', '#fff', 'l')}
      {ski(16, M.snow, M.alp, 'r')}
      <g stroke={M.iceD} strokeWidth="1.8" strokeLinecap="round" transform="translate(98 22)"><path d="M-5,0 H5 M0,-5 V5 M-3.5,-3.5 L3.5,3.5 M-3.5,3.5 L3.5,-3.5" /></g>
      <g stroke={M.iceD} strokeWidth="1.6" strokeLinecap="round" transform="translate(20 30)"><path d="M-4,0 H4 M0,-4 V4 M-3,-3 L3,3 M-3,3 L3,-3" /></g>
    </>
  );
}

function Snowboard(p: P) {
  return (
    <>
      <defs>
        <linearGradient id={`${p}b`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7b6cf0" /><stop offset=".55" stopColor="#4aa3e0" /><stop offset="1" stopColor="#3cc7b0" /></linearGradient>
        <clipPath id={`${p}c`}><rect x="44" y="6" width="32" height="108" rx="16" transform="rotate(32 60 60)" /></clipPath>
      </defs>
      {[[18, 92, 3], [26, 102, 2], [12, 104, 1.6], [34, 108, 1.4], [8, 94, 1.2]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={M.ice} />)}
      <rect x="44" y="6" width="32" height="108" rx="16" fill={`url(#${p}b)`} transform="rotate(32 60 60)" />
      <g clipPath={`url(#${p}c)`}>
        <path d="M0,70 L120,40 L120,50 L0,80 Z" fill="#fff" opacity=".9" />
        <path d="M0,84 L120,54 L120,58 L0,88 Z" fill={M.orange} />
        <path d="M0,30 L120,0" stroke="#fff" strokeOpacity=".35" strokeWidth="8" />
      </g>
      {[[0, -26], [0, 26]].map(([dx, dy], i) => (
        <g key={i} transform={`rotate(32 60 60) translate(${60 + dx} ${60 + dy})`}>
          <rect x="-12" y="-6" width="24" height="12" rx="4" fill="#232a36" />
          <rect x="-9" y="-3" width="18" height="2.4" rx="1.2" fill={M.orange} />
        </g>
      ))}
    </>
  );
}

/* ---------------- CLASSIC (Boarded red) ---------------- */
const D = { red: '#e5432f', redL: '#ff6f5b', redD: '#b8301f', pink: '#ffd3cb', ink: '#16181d', gold: '#f0be45', cream: W };

function Plane(p: P) {
  return (
    <>
      <defs>
        <linearGradient id={`${p}f`} x1="0" x2="1"><stop offset="0" stopColor="#e6ded0" /><stop offset=".4" stopColor="#fffdf8" /><stop offset="1" stopColor="#e2d9c8" /></linearGradient>
      </defs>
      <g transform="rotate(45 60 60)">
        <path d="M54,52 L10,74 Q7,76 10,79 L54,70 Z M66,52 L110,74 Q113,76 110,79 L66,70 Z" fill={D.red} />
        <path d="M55,94 L38,106 Q36,108 39,109 L56,104 Z M65,94 L82,106 Q84,108 81,109 L64,104 Z" fill={D.red} />
        <rect x="26" y="66" width="8" height="14" rx="3.5" fill={D.redD} /><rect x="86" y="66" width="8" height="14" rx="3.5" fill={D.redD} />
        <path d="M60,6 C66,6 69,16 69,28 L69,96 C69,106 64,112 60,116 C56,112 51,106 51,96 L51,28 C51,16 54,6 60,6 Z" fill={`url(#${p}f)`} />
        <path d="M56,18 Q60,14 64,18 L63,21 Q60,19 57,21 Z" fill={D.ink} opacity=".8" />
        <path d="M60,96 V116" stroke={D.red} strokeWidth="3" strokeLinecap="round" />
      </g>
      {[[18, 22], [100, 98]].map(([x, y], i) => <path key={i} d={`M${x - 8},${y} h10 M${x - 4},${y + 6} h10`} stroke={D.red} strokeOpacity=".5" strokeWidth="2.2" strokeLinecap="round" />)}
    </>
  );
}

function Suitcase(p: P) {
  return (
    <>
      <defs>
        <linearGradient id={`${p}r`} x1="0" x2="1"><stop offset="0" stopColor={D.redL} /><stop offset="1" stopColor={D.redD} /></linearGradient>
      </defs>
      <ellipse cx="60" cy="112" rx="34" ry="3" fill={D.ink} opacity=".15" />
      <path d="M50,30 V10 Q50,6 54,6 L66,6 Q70,6 70,10 V30" stroke="#8a8f99" strokeWidth="3.5" fill="none" />
      <rect x="49" y="4" width="22" height="6" rx="3" fill="#2b2f37" />
      <rect x="26" y="28" width="68" height="78" rx="12" fill={`url(#${p}r)`} />
      {[40, 52, 68, 80].map(x => <rect key={x} x={x} y="32" width="2.2" height="70" rx="1.1" fill="#fff" opacity=".22" />)}
      <rect x="26" y="62" width="68" height="4" fill={D.redD} opacity=".5" />
      <circle cx="34" cy="108" r="4.5" fill="#2b2f37" /><circle cx="86" cy="108" r="4.5" fill="#2b2f37" />
      <g transform="rotate(-10 34 46)">
        <path d="M30,32 L30,40" stroke={D.ink} strokeWidth="1.4" />
        <rect x="18" y="40" width="24" height="15" rx="3" fill={D.cream} />
        <path transform="translate(24 43) scale(.4)" d={PLANE} fill={D.red} />
        <rect x="21" y="51" width="18" height="1.6" rx=".8" fill={D.ink} opacity=".3" />
      </g>
    </>
  );
}

function Passport(p: P) {
  return (
    <>
      <defs>
        <linearGradient id={`${p}r`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#c8362a" /><stop offset="1" stopColor="#8f2318" /></linearGradient>
      </defs>
      <g transform="rotate(12 76 30)">
        <path d="M50,8 L104,8 L104,16 a4,4 0 0 0 0,8 L104,44 L50,44 L50,24 a4,4 0 0 0 0,-8 Z" fill={D.cream} />
        <path d="M86,10 V42" stroke={D.ink} strokeOpacity=".25" strokeDasharray="2 2" />
        {[0, 2, 3, 5, 6, 8, 9, 11].map(i => <rect key={i} x={90 + i * 1.6} y="18" width="1" height="18" fill={D.ink} opacity=".7" />)}
        <rect x="56" y="16" width="22" height="3" rx="1.5" fill={D.red} />
        <rect x="56" y="24" width="16" height="2.4" rx="1.2" fill={D.ink} opacity=".25" />
      </g>
      <rect x="20" y="26" width="76" height="86" rx="7" fill={`url(#${p}r)`} />
      <rect x="20" y="26" width="7" height="86" fill="#7a1c13" opacity=".4" />
      <circle cx="61" cy="62" r="15" fill="none" stroke={D.gold} strokeWidth="2.4" />
      <ellipse cx="61" cy="62" rx="6.5" ry="15" fill="none" stroke={D.gold} strokeWidth="2" />
      <path d="M46,62 h30 M48,54 h26 M48,70 h26" stroke={D.gold} strokeWidth="1.8" />
      <rect x="43" y="86" width="36" height="3.6" rx="1.8" fill={D.gold} />
      <rect x="49" y="94" width="24" height="2.6" rx="1.3" fill={D.gold} opacity=".7" />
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
  return (
    <>
      <defs>
        <linearGradient id={`${p}o`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7fd0f5" /><stop offset="1" stopColor="#2a6fd6" /></linearGradient>
        <clipPath id={`${p}c`}><circle cx="60" cy="62" r="38" /></clipPath>
      </defs>
      <ellipse cx="60" cy="62" rx="56" ry="14" fill="none" stroke={G.g2} strokeOpacity=".45" strokeWidth="2" transform="rotate(-18 60 62)" />
      <circle cx="60" cy="62" r="38" fill={`url(#${p}o)`} />
      <g clipPath={`url(#${p}c)`} fill="#5fcf87">
        <path d="M24,40 Q40,30 52,40 Q50,52 38,50 Q30,60 22,56 Z" />
        <path d="M70,30 Q92,34 98,52 Q86,56 80,48 Q70,46 70,30 Z" />
        <path d="M64,82 Q78,76 86,88 Q80,102 66,100 Q58,92 64,82 Z" />
        <path d="M28,70 Q38,66 42,76 Q36,84 28,80 Z" />
        <circle cx="46" cy="46" r="30" fill="#fff" opacity=".08" />
      </g>
      <clipPath id={`${p}f`}><rect x="0" y="62" width="120" height="60" transform="rotate(-18 60 62)" /></clipPath>
      <ellipse cx="60" cy="62" rx="56" ry="14" fill="none" stroke={G.g2} strokeWidth="3" transform="rotate(-18 60 62)" clipPath={`url(#${p}f)`} />
      <path transform="translate(102 38) rotate(-30) scale(.62) translate(-21.5 -12)" d={PLANE} fill={G.g2} />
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
  ['tropical-coconut', 'Coconut drink', 'tropical', Coconut],
  ['tropical-palm', 'Palm island', 'tropical', Palm],
  ['tropical-wave', 'Wave', 'tropical', Wave],
  ['tropical-sun', 'Sunset', 'tropical', Sun],
  ['tropical-whaleshark', 'Whale shark', 'tropical', WhaleShark],
  ['tropical-snorkel', 'Snorkel mask', 'tropical', Snorkel],
  ['tropical-zipline', 'Zip line', 'tropical', Zipline],
  ['tropical-scooter', 'Motorbike', 'tropical', Scooter],
  ['city-taxi', 'Taxi', 'city', Taxi],
  ['city-skyline', 'Skyline', 'city', Skyline],
  ['city-neon', 'Neon heart', 'city', Neon],
  ['city-coffee', 'Coffee to go', 'city', Coffee],
  ['mountain-peak', 'Green peaks', 'mountain', Peak],
  ['mountain-snow', 'Snowy summit', 'mountain', SnowPeak],
  ['mountain-pine', 'Pine', 'mountain', Pine],
  ['mountain-ski', 'Skis', 'mountain', Skis],
  ['mountain-snowboard', 'Snowboard', 'mountain', Snowboard],
  ['mountain-boot', 'Hiking boot', 'mountain', Boot],
  ['mountain-fire', 'Campfire', 'mountain', Fire],
  ['snow-flake', 'Snowflake', 'snow', Flake],
  ['snow-cocoa', 'Hot cocoa', 'snow', Cocoa],
  ['snow-mitten', 'Mitten', 'snow', Mitten],
  ['snow-beanie', 'Beanie', 'snow', Beanie],
  ['snow-cabin', 'Snowy cabin', 'snow', Cabin],
  ['snow-aurora', 'Northern lights', 'snow', Aurora],
  ['snow-gondola', 'Gondola', 'snow', Gondola],
  ['snow-onsen', 'Hot spring', 'snow', Onsen],
  ['historic-pagoda', 'Pagoda', 'historic', Pagoda],
  ['historic-torii', 'Torii gate', 'historic', Torii],
  ['historic-castle', 'Castle', 'historic', Castle],
  ['historic-columns', 'Old temple', 'historic', Columns],
  ['historic-pyramids', 'Pyramids', 'historic', Pyramids],
  ['historic-oldtown', 'Old town', 'historic', OldTown],
  ['historic-lantern', 'Lantern', 'historic', Lantern],
  ['historic-map', 'Old map', 'historic', OldMap],
  ['default-plane', 'Plane', 'default', Plane],
  ['default-suitcase', 'Suitcase', 'default', Suitcase],
  ['default-passport', 'Passport', 'default', Passport],
  ['rare-goldplane', 'Gold plane', 'rare', GoldPlane],
  ['rare-globe', 'Around the world', 'rare', Globe],
  ['rare-medal', '10K medal', 'rare', Medal],
] as const).map(([id, label, theme, draw]) => [id, { id, label, theme, draw }]));
