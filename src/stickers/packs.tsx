// Snow and Historic sticker packs. Same rules as art.tsx: flat shapes, layered tones,
// no outlines or faces, no SVG filters. 120 × 120 drawing box.
type P = string;
const W = '#fffaf0';

/* ---------------- SNOW ---------------- */
// Icy blues, deep navy and one warm berry red.
export const S = { ice: '#dcefff', iceM: '#a9d0f0', iceD: '#6fa3d6', blue: '#3d6fb6', navy: '#1f3561', navyD: '#14213d', berry: '#e2506b', berryD: '#b8344f', cocoa: '#7a4a32', cocoaL: '#a4673f', wood: '#b0733f', woodD: '#7a4527', gold: '#ffcf5a', snow: '#f7fbff', cream: W };

export function Flake(p: P) {
  return (
    <>
      <defs><linearGradient id={`${p}a`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={S.iceD} /><stop offset="1" stopColor={S.blue} /></linearGradient></defs>
      <ellipse cx="60" cy="110" rx="26" ry="3.5" fill={S.navy} opacity=".14" />
      <g transform="translate(60 58)">
        {[0, 60, 120, 180, 240, 300].map(a => (
          <g key={a} transform={`rotate(${a})`}>
            <rect x="-4.5" y="-47" width="9" height="47" rx="4.5" fill={`url(#${p}a)`} />
            <path d="M0,-31 L-12,-42 M0,-31 L12,-42 M0,-17 L-9,-25 M0,-17 L9,-25" stroke={a % 120 ? S.iceD : S.blue} strokeWidth="6" strokeLinecap="round" fill="none" />
          </g>
        ))}
        <circle r="13" fill={S.navy} />
        <path d="M0,-7 L6,-3.5 L6,3.5 L0,7 L-6,3.5 L-6,-3.5 Z" fill={S.ice} />
      </g>
      <path d="M56,14 L56,30" stroke="#fff" strokeOpacity=".6" strokeWidth="2.4" strokeLinecap="round" />
    </>
  );
}

export function Cocoa(p: P) {
  return (
    <>
      <defs>
        <linearGradient id={`${p}m`} x1="0" x2="1"><stop offset="0" stopColor={S.berryD} /><stop offset=".35" stopColor={S.berry} /><stop offset="1" stopColor={S.berryD} /></linearGradient>
      </defs>
      <ellipse cx="58" cy="110" rx="34" ry="3.5" fill={S.navy} opacity=".15" />
      <path d="M46,26 c-5,-5 5,-8 0,-14 M60,24 c-5,-5 5,-8 0,-14 M74,26 c-5,-5 5,-8 0,-14" fill="none" stroke={S.iceD} strokeWidth="2.6" strokeLinecap="round" />
      <path d="M84,52 h8 a16,16 0 0 1 0,32 h-8" fill="none" stroke={S.berryD} strokeWidth="9" />
      <path d="M26,40 L88,40 L84,100 Q83.5,108 75,108 L39,108 Q30.5,108 30,100 Z" fill={`url(#${p}m)`} />
      <ellipse cx="57" cy="40" rx="31" ry="7" fill={S.cocoa} />
      <ellipse cx="57" cy="41.5" rx="27" ry="4.5" fill={S.cocoaL} />
      {[[44, 37, -12], [56, 35, 8], [67, 38, -4]].map(([x, y, r], i) => (
        <rect key={i} x={x - 5} y={y - 5} width="10" height="10" rx="3" fill={S.snow} transform={`rotate(${r} ${x} ${y})`} />
      ))}
      <path d="M30,62 L84,62 L83,76 L31,76 Z" fill={S.snow} />
      {[36, 46, 56, 66, 76].map(x => <path key={x} d={`M${x},69 l4,-4 l4,4 l-4,4 Z`} fill={S.berry} />)}
      <path d="M80,46 L77,100" stroke="#fff" strokeOpacity=".45" strokeWidth="2.4" strokeLinecap="round" />
    </>
  );
}

export function Mitten(p: P) {
  return (
    <>
      <defs><linearGradient id={`${p}g`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#5f8fd0" /><stop offset="1" stopColor={S.blue} /></linearGradient></defs>
      <ellipse cx="62" cy="112" rx="30" ry="3.5" fill={S.navy} opacity=".15" />
      <g transform="rotate(-10 60 60)">
        <ellipse cx="34" cy="62" rx="11" ry="19" fill={S.navyD} transform="rotate(-30 34 62)" />
        <ellipse cx="34" cy="62" rx="11" ry="19" fill={`url(#${p}g)`} transform="rotate(-30 34 62) translate(1.5 0)" />
        <path d="M40,94 L40,44 Q40,16 64,16 Q88,16 88,44 L88,94 Z" fill={`url(#${p}g)`} />
        <path d="M40,58 L88,58 L88,72 L40,72 Z" fill={S.snow} />
        {[46, 56, 66, 76].map(x => <path key={x} d={`M${x},65 l4,-4 l4,4 l-4,4 Z`} fill={S.berry} />)}
        <rect x="36" y="90" width="56" height="20" rx="6" fill={S.berry} />
        {[44, 52, 60, 68, 76, 84].map(x => <path key={x} d={`M${x},94 V106`} stroke={S.berryD} strokeWidth="3" strokeLinecap="round" />)}
        <path d="M80,26 Q86,34 86,46" stroke="#fff" strokeOpacity=".5" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      </g>
    </>
  );
}

export function Beanie(p: P) {
  return (
    <>
      <defs><linearGradient id={`${p}b`} x1="0" x2="1"><stop offset="0" stopColor={S.berryD} /><stop offset=".4" stopColor={S.berry} /><stop offset="1" stopColor={S.berryD} /></linearGradient></defs>
      <ellipse cx="60" cy="108" rx="40" ry="3.5" fill={S.navy} opacity=".15" />
      <circle cx="60" cy="24" r="14" fill={S.snow} />
      <circle cx="55" cy="20" r="4" fill="#fff" />
      <path d="M22,84 Q22,34 60,34 Q98,34 98,84 Z" fill={`url(#${p}b)`} />
      <path d="M27,62 Q60,54 93,62 L95,72 Q60,64 25,72 Z" fill={S.snow} />
      {[40, 52, 64, 76].map(x => <circle key={x} cx={x + 2} cy="64" r="2.6" fill={S.blue} />)}
      <rect x="16" y="80" width="88" height="24" rx="10" fill={S.navy} />
      {[26, 36, 46, 56, 66, 76, 86, 96].map(x => <path key={x} d={`M${x - 2},85 V99`} stroke={S.navyD} strokeWidth="3.4" strokeLinecap="round" />)}
      <path d="M36,46 Q44,40 54,38" stroke="#fff" strokeOpacity=".45" strokeWidth="2.6" fill="none" strokeLinecap="round" />
    </>
  );
}

export function Cabin(p: P) {
  return (
    <>
      <defs>
        <linearGradient id={`${p}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={S.navyD} /><stop offset="1" stopColor={S.blue} /></linearGradient>
        <clipPath id={`${p}c`}><circle cx="60" cy="60" r="48" /></clipPath>
      </defs>
      <g clipPath={`url(#${p}c)`}>
        <rect width="120" height="120" fill={`url(#${p}s)`} />
        {[[24, 30], [40, 20], [86, 24], [98, 42], [70, 16]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.6" fill="#fff" opacity=".8" />)}
        <path d="M74,40 c-4,-4 3,-7 -1,-12 c-3,-4 3,-6 0,-10" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="3" strokeLinecap="round" />
        {[[16, 96, 1], [104, 96, 1.1]].map(([x, y, k], i) => (
          <g key={i} transform={`translate(${x} ${y}) scale(${k})`}>
            <path d="M0,-40 L-14,-12 L14,-12 Z M0,-28 L-17,2 L17,2 Z" fill="#163a35" />
            <path d="M0,-40 L-6,-28 L6,-28 Z" fill={S.snow} />
          </g>
        ))}
        <rect x="70" y="40" width="8" height="16" fill={S.woodD} />
        <path d="M34,66 L60,44 L86,66 L86,96 L34,96 Z" fill={S.wood} />
        {[72, 80, 88].map(y => <path key={y} d={`M36,${y} H84`} stroke={S.woodD} strokeWidth="1.6" opacity=".5" />)}
        <path d="M26,70 L60,40 L94,70 L88,72 L60,48 L32,72 Z" fill={S.snow} />
        <rect x="50" y="70" width="20" height="16" rx="2" fill={S.gold} />
        <path d="M60,70 V86 M50,78 H70" stroke={S.woodD} strokeWidth="2" />
        <path d="M0,96 Q30,88 60,96 Q90,88 120,96 L120,120 L0,120 Z" fill={S.snow} />
        <path d="M0,104 Q40,98 70,106 Q96,100 120,104 L120,120 L0,120 Z" fill={S.ice} />
      </g>
      <circle cx="60" cy="60" r="48" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="1.5" transform="translate(60 60) scale(.93) translate(-60 -60)" />
    </>
  );
}

export function Aurora(p: P) {
  return (
    <>
      <defs>
        <linearGradient id={`${p}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0d1a33" /><stop offset="1" stopColor="#1f3d63" /></linearGradient>
        <linearGradient id={`${p}a`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#64f0c2" stopOpacity="0" /><stop offset=".55" stopColor="#64f0c2" stopOpacity=".85" /><stop offset="1" stopColor="#2fd39b" stopOpacity=".2" /></linearGradient>
        <linearGradient id={`${p}b`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b48cff" stopOpacity="0" /><stop offset=".6" stopColor="#b48cff" stopOpacity=".7" /><stop offset="1" stopColor="#64f0c2" stopOpacity=".1" /></linearGradient>
        <clipPath id={`${p}c`}><circle cx="60" cy="60" r="48" /></clipPath>
      </defs>
      <g clipPath={`url(#${p}c)`}>
        <rect width="120" height="120" fill={`url(#${p}s)`} />
        {[[20, 40], [34, 22], [52, 30], [88, 18], [100, 38], [76, 28]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.5" fill="#fff" opacity=".85" />)}
        <path d="M-4,30 Q30,10 56,34 Q80,56 124,26 L124,74 Q86,94 56,72 Q30,52 -4,74 Z" fill={`url(#${p}b)`} />
        <path d="M-4,44 Q26,22 54,46 Q82,70 124,40 L124,78 Q84,100 54,80 Q26,60 -4,82 Z" fill={`url(#${p}a)`} />
        <path d="M0,92 L22,70 L36,82 L58,60 L84,86 L100,74 L120,90 L120,120 L0,120 Z" fill="#14294a" />
        <path d="M58,60 L66,68 L60,67 L55,72 L51,67 Z" fill={S.snow} />
        {[[14, 104], [26, 108], [94, 104], [106, 108]].map(([x, y], i) => <path key={i} d={`M${x},${y} l6,-16 l6,16 z`} fill="#0b1830" />)}
        <path d="M0,106 Q40,100 70,108 Q96,102 120,106 L120,120 L0,120 Z" fill={S.ice} />
      </g>
      <circle cx="60" cy="60" r="48" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="1.5" transform="translate(60 60) scale(.93) translate(-60 -60)" />
    </>
  );
}

export function Gondola(p: P) {
  return (
    <>
      <defs><linearGradient id={`${p}g`} x1="0" x2="1"><stop offset="0" stopColor={S.berry} /><stop offset="1" stopColor={S.berryD} /></linearGradient></defs>
      <ellipse cx="60" cy="112" rx="28" ry="3.5" fill={S.navy} opacity=".15" />
      <path d="M6,26 L114,12" stroke={S.navy} strokeWidth="3.4" strokeLinecap="round" />
      <circle cx="60" cy="19" r="6" fill={S.navy} />
      <path d="M60,19 V44" stroke={S.navy} strokeWidth="4" strokeLinecap="round" />
      <rect x="44" y="40" width="32" height="8" rx="3" fill={S.navy} />
      <rect x="30" y="46" width="60" height="58" rx="12" fill={`url(#${p}g)`} />
      <path d="M34,48 Q60,40 86,48 L84,52 Q60,46 36,52 Z" fill={S.snow} />
      <rect x="37" y="56" width="20" height="24" rx="4" fill={S.ice} />
      <rect x="63" y="56" width="20" height="24" rx="4" fill={S.ice} />
      <path d="M39,58 L49,58 L39,70 Z M65,58 L75,58 L65,70 Z" fill="#fff" opacity=".6" />
      <rect x="30" y="88" width="60" height="6" fill={S.berryD} />
      <text x="60" y="102" textAnchor="middle" fontFamily="'Big Shoulders Display', sans-serif" fontWeight={900} fontSize="9" letterSpacing="1" fill={W}>Nº 07</text>
    </>
  );
}

export function Onsen(p: P) {
  return (
    <>
      <defs>
        <linearGradient id={`${p}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#cfe0f2" /><stop offset="1" stopColor="#eef5fb" /></linearGradient>
        <linearGradient id={`${p}w`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7fd3cf" /><stop offset="1" stopColor="#3aa6a8" /></linearGradient>
        <clipPath id={`${p}c`}><circle cx="60" cy="60" r="48" /></clipPath>
      </defs>
      <g clipPath={`url(#${p}c)`}>
        <rect width="120" height="120" fill={`url(#${p}s)`} />
        {[[24, 26], [44, 18], [80, 22], [96, 40], [30, 46], [70, 36]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2" fill="#fff" />)}
        <path d="M0,70 L28,46 L46,60 L70,40 L100,62 L120,54 L120,120 L0,120 Z" fill="#8aa7c4" />
        <path d="M70,40 L80,48 L72,47 L66,52 L62,47 Z M28,46 L35,52 L29,51 L24,55 Z" fill="#fff" />
        <path d="M0,76 Q60,64 120,76 L120,120 L0,120 Z" fill={S.snow} />
        <ellipse cx="60" cy="92" rx="40" ry="14" fill={`url(#${p}w)`} />
        <path d="M30,90 Q60,84 90,90" stroke="#fff" strokeOpacity=".5" strokeWidth="2" fill="none" strokeLinecap="round" />
        {[[22, 86, 10], [98, 88, 11], [36, 104, 9], [84, 104, 10], [60, 108, 8]].map(([x, y, r], i) => (
          <g key={i}><ellipse cx={x} cy={y} rx={r} ry={r * .7} fill="#6b7480" /><path d={`M${x - r * .8},${y - r * .3} Q${x},${y - r * .9} ${x + r * .8},${y - r * .3}`} fill="#fff" /></g>
        ))}
        {[46, 60, 74].map((x, i) => <path key={x} d={`M${x},82 c-5,-6 5,-10 0,-16 c-4,-5 4,-8 0,-13`} fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity={i === 1 ? 1 : .8} />)}
      </g>
      <circle cx="60" cy="60" r="48" fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="1.5" transform="translate(60 60) scale(.93) translate(-60 -60)" />
    </>
  );
}

/* ---------------- HISTORIC ---------------- */
// Warm stone, terracotta, temple red, jade and old gold.
export const H = { stone: '#eedfc3', stoneM: '#d7bf98', stoneD: '#b49a70', terra: '#cf6a3f', terraD: '#9e4726', red: '#d2402e', redD: '#a12c1f', jade: '#2f8f7b', jadeD: '#1f6355', gold: '#eab547', goldD: '#c68b1f', ink: '#3b2a1e', sky: '#fbe3bd', cream: W };

export function Pagoda() {
  const tiers = [{ y: 40, w: 40 }, { y: 64, w: 54 }, { y: 88, w: 68 }];
  return (
    <>
      <ellipse cx="60" cy="112" rx="40" ry="3.5" fill={H.ink} opacity=".16" />
      <path d="M60,6 V24" stroke={H.goldD} strokeWidth="3" strokeLinecap="round" />
      {[10, 15, 20].map(y => <ellipse key={y} cx="60" cy={y} rx="4.5" ry="1.8" fill={H.gold} />)}
      {tiers.map(({ y, w }, i) => (
        <g key={i}>
          <rect x={60 - w / 2 + 6} y={y - 2} width={w - 12} height={i === 2 ? 18 : 14} fill={H.stone} />
          <rect x={60 - w / 2 + 6} y={y - 2} width={(w - 12) / 2} height={i === 2 ? 18 : 14} fill={H.stoneM} opacity=".5" transform={`translate(${(w - 12) / 2} 0)`} />
          {i === 2 ? <path d="M54,104 V96 Q60,90 66,96 V104 Z" fill={H.redD} />
            : [-1, 1].map(k => <rect key={k} x={60 + k * 9 - 3} y={y + 2} width="6" height="7" rx="1" fill={H.redD} />)}
          <path d={`M${60 - w / 2 - 10},${y - 2} Q${60 - w / 2},${y - 4} ${60 - w / 4},${y - 12} L${60 + w / 4},${y - 12} Q${60 + w / 2},${y - 4} ${60 + w / 2 + 10},${y - 2} Q${60 + w / 2 + 4},${y + 2} ${60 + w / 2 - 4},${y + 1} L${60 - w / 2 + 4},${y + 1} Q${60 - w / 2 - 4},${y + 2} ${60 - w / 2 - 10},${y - 2} Z`} fill={H.red} />
          <path d={`M60,${y - 12} L${60 + w / 4},${y - 12} Q${60 + w / 2},${y - 4} ${60 + w / 2 + 10},${y - 2} Q${60 + w / 2 + 4},${y + 2} ${60 + w / 2 - 4},${y + 1} L60,${y + 1} Z`} fill={H.redD} opacity=".45" />
        </g>
      ))}
      <rect x="20" y="104" width="80" height="7" rx="2" fill={H.stoneD} />
    </>
  );
}

export function Castle() {
  return (
    <>
      <ellipse cx="60" cy="110" rx="44" ry="3.5" fill={H.ink} opacity=".16" />
      <path d="M34,8 V22" stroke={H.ink} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M35,8 L48,11 L35,15 Z" fill={H.red} />
      <path d="M40,60 L40,46 h6 v6 h6 v-6 h6 v6 h6 v-6 h6 v6 h6 v-6 h4 V60 Z" fill={H.stoneM} />
      <rect x="40" y="56" width="40" height="50" fill={H.stone} />
      {[[20, 44, 26], [74, 44, 26]].map(([x, y, w], i) => (
        <g key={i}>
          <rect x={x} y={y} width={w} height={106 - y} fill={i ? H.stoneM : H.stone} />
          <path d={`M${x - 4},${y + 1} L${x + w / 2},${y - 26} L${x + w + 4},${y + 1} Z`} fill={H.terra} />
          <path d={`M${x + w / 2},${y - 26} L${x + w + 4},${y + 1} L${x + w / 2},${y + 1} Z`} fill={H.terraD} opacity=".5" />
          <path d={`M${x + w / 2 - 3},${y + 16} v-4 a3,3 0 0 1 6,0 v4 Z`} fill={H.ink} />
        </g>
      ))}
      <path d="M50,106 V88 a10,10 0 0 1 20,0 V106 Z" fill={H.ink} />
      <path d="M53,106 V89 a7,7 0 0 1 14,0 V106" fill="none" stroke={H.terraD} strokeWidth="1.6" />
      <rect x="55" y="64" width="10" height="12" rx="5" fill={H.ink} />
      {[66, 76, 86, 96].map(y => <path key={y} d={`M40,${y} h40`} stroke={H.stoneD} strokeWidth="1" opacity=".35" />)}
      <rect x="14" y="104" width="92" height="5" rx="2" fill={H.stoneD} />
    </>
  );
}

export function Columns() {
  return (
    <>
      <ellipse cx="60" cy="112" rx="46" ry="3.5" fill={H.ink} opacity=".16" />
      <circle cx="84" cy="34" r="16" fill={H.gold} />
      <path d="M14,40 L60,16 L106,40 Z" fill={H.stone} />
      <path d="M60,16 L106,40 L60,40 Z" fill={H.stoneM} opacity=".55" />
      <path d="M28,36 L60,22 L92,36 Z" fill={H.stoneM} />
      <rect x="12" y="40" width="96" height="10" rx="1.5" fill={H.stoneM} />
      {[18, 30, 42, 54, 66, 78, 90].map(x => <rect key={x} x={x} y="43" width="6" height="4" fill={H.stoneD} opacity=".6" />)}
      {[20, 42, 64, 86].map(x => (
        <g key={x}>
          <rect x={x - 2} y="50" width="18" height="5" fill={H.stone} />
          <rect x={x} y="55" width="14" height="38" fill={H.stone} />
          <path d={`M${x + 4.5},57 V91 M${x + 9.5},57 V91`} stroke={H.stoneD} strokeWidth="1.4" opacity=".55" />
          <rect x={x + 9} y="55" width="5" height="38" fill={H.stoneM} opacity=".5" />
        </g>
      ))}
      <rect x="10" y="93" width="100" height="7" fill={H.stoneM} />
      <rect x="4" y="100" width="112" height="8" rx="1.5" fill={H.stoneD} />
    </>
  );
}

export function Pyramids(p: P) {
  return (
    <>
      <defs>
        <linearGradient id={`${p}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffd08a" /><stop offset="1" stopColor="#fff1d8" /></linearGradient>
        <clipPath id={`${p}c`}><circle cx="60" cy="60" r="48" /></clipPath>
      </defs>
      <g clipPath={`url(#${p}c)`}>
        <rect width="120" height="120" fill={`url(#${p}s)`} />
        <circle cx="34" cy="40" r="11" fill={H.terra} />
        <path d="M70,34 L108,90 L32,90 Z" fill={H.gold} />
        <path d="M70,34 L108,90 L76,90 Z" fill={H.goldD} />
        <path d="M30,60 L52,90 L8,90 Z" fill={H.gold} />
        <path d="M30,60 L52,90 L34,90 Z" fill={H.goldD} />
        {[70, 78].map(y => <path key={y} d={`M${70 - (y - 34) * .68},${y} L${70 + (y - 34) * .1},${y}`} stroke={H.goldD} strokeWidth="1.2" opacity=".5" />)}
        <path d="M0,88 Q40,80 70,90 Q96,82 120,88 L120,120 L0,120 Z" fill={H.stoneM} />
        <path d="M0,100 Q36,94 64,102 Q94,94 120,100 L120,120 L0,120 Z" fill={H.stone} />
      </g>
      <circle cx="60" cy="60" r="48" fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="1.5" transform="translate(60 60) scale(.93) translate(-60 -60)" />
    </>
  );
}

export function Torii() {
  return (
    <>
      <ellipse cx="60" cy="110" rx="44" ry="3.5" fill={H.ink} opacity=".16" />
      <path d="M8,22 Q60,30 112,22 L110,32 Q60,38 10,32 Z" fill="#2a2320" />
      <path d="M14,32 Q60,38 106,32 L104,40 Q60,44 16,40 Z" fill={H.red} />
      <rect x="22" y="52" width="76" height="8" rx="1" fill={H.red} />
      <rect x="56" y="40" width="8" height="12" fill={H.red} />
      <path d="M29,40 L37,40 L39,100 L27,100 Z" fill={H.red} />
      <path d="M83,40 L91,40 L93,100 L81,100 Z" fill={H.red} />
      <path d="M87,40 L91,40 L93,100 L88,100 Z" fill={H.redD} opacity=".5" />
      <path d="M33,40 L37,40 L39,100 L34,100 Z" fill={H.redD} opacity=".5" />
      <rect x="24" y="98" width="18" height="9" rx="1.5" fill="#2a2320" />
      <rect x="78" y="98" width="18" height="9" rx="1.5" fill="#2a2320" />
    </>
  );
}

export function OldTown() {
  const houses = [
    { x: 10, w: 34, h: 62, roof: 'step', c: H.terra, d: H.terraD },
    { x: 43, w: 34, h: 74, roof: 'bell', c: H.gold, d: H.goldD },
    { x: 76, w: 34, h: 58, roof: 'tri', c: H.jade, d: H.jadeD },
  ];
  return (
    <>
      <ellipse cx="60" cy="110" rx="50" ry="3.5" fill={H.ink} opacity=".16" />
      {houses.map(({ x, w, h, roof, c, d }, i) => {
        const top = 106 - h, mid = x + w / 2;
        const shape = roof === 'step'
          ? `M${x},${top + 14} h5 v-6 h5 v-6 h5 v-6 h4 v6 h5 v6 h5 v6 h5 V106 H${x} Z`
          : roof === 'bell'
            ? `M${x},${top + 16} Q${x + 2},${top + 4} ${mid - 6},${top + 2} Q${mid},${top - 10} ${mid + 6},${top + 2} Q${x + w - 2},${top + 4} ${x + w},${top + 16} V106 H${x} Z`
            : `M${x},${top + 14} L${mid},${top - 4} L${x + w},${top + 14} V106 H${x} Z`;
        return (
          <g key={i}>
            <path d={shape} fill={c} />
            <rect x={x + w - 6} y={top + 10} width="6" height={106 - top - 10} fill={d} opacity=".35" />
            {[0, 1, 2].slice(0, h > 60 ? 3 : 2).map(r => [0, 1].map(k => (
              <rect key={`${r}${k}`} x={x + 6 + k * 14} y={top + 20 + r * 16} width="8" height="10" rx="1" fill={W} />
            )))}
            <path d={`M${mid - 5},106 V${98 - (i === 1 ? 4 : 0)} a5,5 0 0 1 10,0 V106 Z`} fill={H.ink} />
          </g>
        );
      })}
      <rect x="6" y="104" width="108" height="5" rx="2" fill={H.stoneD} />
    </>
  );
}

export function Lantern(p: P) {
  return (
    <>
      <defs>
        <radialGradient id={`${p}l`} cx=".45" cy=".45" r=".7"><stop offset="0" stopColor="#ffd56a" /><stop offset=".55" stopColor={H.red} /><stop offset="1" stopColor={H.redD} /></radialGradient>
      </defs>
      <ellipse cx="60" cy="114" rx="18" ry="3" fill={H.ink} opacity=".14" />
      <path d="M60,4 V20" stroke={H.ink} strokeWidth="2.4" strokeLinecap="round" />
      <rect x="47" y="18" width="26" height="8" rx="3" fill={H.ink} />
      <ellipse cx="60" cy="58" rx="34" ry="34" fill={`url(#${p}l)`} />
      {[-22, -11, 0, 11, 22].map(dx => <path key={dx} d={`M60,25 Q${60 + dx * 1.9},58 60,91`} fill="none" stroke={H.goldD} strokeWidth="1.6" opacity=".55" />)}
      <path d="M30,46 Q60,40 90,46 M28,70 Q60,76 92,70" fill="none" stroke={H.gold} strokeWidth="2.4" opacity=".8" />
      <rect x="47" y="89" width="26" height="8" rx="3" fill={H.ink} />
      <path d="M60,97 V104" stroke={H.gold} strokeWidth="2.4" />
      <path d="M54,104 h12 l-2,10 h-8 Z" fill={H.gold} />
      <path d="M40,40 Q36,54 40,66" stroke="#fff" strokeOpacity=".5" strokeWidth="3" fill="none" strokeLinecap="round" />
    </>
  );
}

export function OldMap() {
  return (
    <>
      <ellipse cx="60" cy="110" rx="48" ry="3.5" fill={H.ink} opacity=".16" />
      <g transform="rotate(-6 60 60)">
        <path d="M18,24 L102,24 L102,94 L18,94 Z" fill={H.stone} />
        <path d="M18,24 L46,30 L74,22 L102,28 L102,94 L74,88 L46,96 L18,90 Z" fill={H.sky} />
        <path d="M46,30 L74,22 L74,88 L46,96 Z" fill={H.stone} opacity=".7" />
        <path d="M28,40 q8,-6 14,2 q6,8 -2,14 q-8,4 -14,-4 Z" fill={H.jade} opacity=".75" />
        <path d="M66,62 q10,-8 20,0 q6,10 -4,14 q-12,4 -16,-4 Z" fill={H.jade} opacity=".75" />
        <path d="M36,52 C44,72 58,46 66,58 S80,72 84,66" fill="none" stroke={H.redD} strokeWidth="2.4" strokeDasharray="4 4" strokeLinecap="round" />
        <path d="M80,62 l8,8 M88,62 l-8,8" stroke={H.red} strokeWidth="3.4" strokeLinecap="round" />
        <g transform="translate(88 38)">
          <circle r="8" fill={W} />
          <path d="M0,-7 L2.4,0 L0,7 L-2.4,0 Z" fill={H.ink} />
          <path d="M0,-7 L2.4,0 L-2.4,0 Z" fill={H.red} />
        </g>
        <rect x="12" y="20" width="8" height="78" rx="4" fill={H.terraD} />
        <rect x="100" y="20" width="8" height="78" rx="4" fill={H.terra} />
      </g>
    </>
  );
}
