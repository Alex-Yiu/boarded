// Flag-inspired header bands for stubs, drawn for a wide 360 × 30 strip.
// Each pattern is a simplified take on the destination country's flag,
// laid out so the logo pill (left) and route pill (right) stay readable.
import type { ReactNode } from 'react';

const W = 360, H = 30;

function stripesH(colors: string[], weights?: number[]) {
  const w = weights ?? colors.map(() => 1);
  const total = w.reduce((a, b) => a + b, 0);
  let y = 0;
  return colors.map((c, i) => { const h = (w[i] / total) * H; const r = <rect key={i} x="0" y={y} width={W} height={h + .3} fill={c} />; y += h; return r; });
}
function stripesV(colors: string[], width = W, weights?: number[]) {
  const w = weights ?? colors.map(() => 1);
  const total = w.reduce((a, b) => a + b, 0);
  let x = 0;
  return colors.map((c, i) => { const ww = (w[i] / total) * width; const r = <rect key={i} x={x} y="0" width={ww + .3} height={H} fill={c} />; x += ww; return r; });
}
const star = (cx: number, cy: number, r: number, fill: string, key?: string | number) => {
  const p = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * .42 : r;
    return `${(cx + rr * Math.cos(a)).toFixed(2)},${(cy + rr * Math.sin(a)).toFixed(2)}`;
  }).join(' ');
  return <polygon key={key} points={p} fill={fill} />;
};
const crossNordic = (bg: string, outer: string, inner?: string, x = 112) => (
  <>
    <rect width={W} height={H} fill={bg} />
    <rect x={x - 6} y="0" width="12" height={H} fill={outer} /><rect x="0" y="9" width={W} height="12" fill={outer} />
    {inner && <><rect x={x - 3} y="0" width="6" height={H} fill={inner} /><rect x="0" y="12" width={W} height="6" fill={inner} /></>}
  </>
);
const union = (w: number) => (
  <g>
    <rect width={w} height={H} fill="#012169" />
    <path d={`M0,0 L${w},${H} M${w},0 L0,${H}`} stroke="#fff" strokeWidth="6" />
    <path d={`M0,0 L${w},${H} M${w},0 L0,${H}`} stroke="#C8102E" strokeWidth="2" />
    <path d={`M${w / 2},0 V${H} M0,${H / 2} H${w}`} stroke="#fff" strokeWidth="9" />
    <path d={`M${w / 2},0 V${H} M0,${H / 2} H${w}`} stroke="#C8102E" strokeWidth="5" />
  </g>
);

interface FlagDef { accent: string; draw: () => ReactNode }

export const FLAGS: Record<string, FlagDef> = {
  US: { accent: '#0A3161', draw: () => (<>
    {stripesH(Array.from({ length: 13 }, (_, i) => (i % 2 ? '#fff' : '#B31942')))}
    <rect width="62" height={(7 / 13) * H} fill="#0A3161" />
    {Array.from({ length: 15 }, (_, i) => <circle key={i} cx={6 + (i % 5) * 12.5 + (Math.floor(i / 5) % 2) * 6} cy={3.6 + Math.floor(i / 5) * 4.8} r="1.1" fill="#fff" />)}
  </>) },
  PH: { accent: '#0038A8', draw: () => (<>
    {stripesH(['#0038A8', '#CE1126'])}
    <polygon points={`0,0 26,15 0,30`} fill="#fff" />
    <circle cx="8" cy="15" r="3.2" fill="#FCD116" />
    {Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; return <line key={i} x1={8 + 4 * Math.cos(a)} y1={15 + 4 * Math.sin(a)} x2={8 + 6 * Math.cos(a)} y2={15 + 6 * Math.sin(a)} stroke="#FCD116" strokeWidth="1" />; })}
    {star(2.6, 3.4, 1.8, '#FCD116')}{star(2.6, 26.6, 1.8, '#FCD116')}{star(21, 15, 1.8, '#FCD116')}
  </>) },
  JP: { accent: '#BC002D', draw: () => (<><rect width={W} height={H} fill="#fff" /><circle cx="150" cy="15" r="10" fill="#BC002D" /></>) },
  KR: { accent: '#003478', draw: () => (<>
    <rect width={W} height={H} fill="#fff" />
    <g transform="translate(150 15)">
      <circle r="9" fill="#003478" />
      <path d="M-9,0 A9,9 0 0,1 9,0 A4.5,4.5 0 0,1 0,0 A4.5,4.5 0 0,0 -9,0Z" fill="#CD2E3A" />
    </g>
    {[[124, 7], [176, 23], [124, 23], [176, 7]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${i % 2 ? 56 : -56})`}>{[-2.4, 0, 2.4].map(o => <rect key={o} x="-4" y={o - .7} width="8" height="1.4" fill="#000" />)}</g>)}
  </>) },
  SG: { accent: '#EF3340', draw: () => (<>
    {stripesH(['#EF3340', '#fff'])}
    <circle cx="11" cy="7.5" r="5" fill="#fff" /><circle cx="13" cy="7.5" r="4.4" fill="#EF3340" />
    {[[18, 4.6], [21.5, 6.8], [20.2, 10.6], [15.8, 10.6], [14.5, 6.8]].map(([x, y], i) => star(x, y, 1.1, '#fff', i))}
  </>) },
  CN: { accent: '#EE1C25', draw: () => (<><rect width={W} height={H} fill="#EE1C25" />{star(10, 9, 5, '#FFFF00')}{[[19, 4], [22, 8], [22, 13], [19, 16]].map(([x, y], i) => star(x, y, 1.6, '#FFFF00', i))}</>) },
  HK: { accent: '#DE2910', draw: () => (<><rect width={W} height={H} fill="#DE2910" />{[0, 72, 144, 216, 288].map(a => <ellipse key={a} cx="150" cy="10" rx="2.6" ry="5" fill="#fff" transform={`rotate(${a} 150 15)`} />)}</>) },
  TW: { accent: '#000095', draw: () => (<><rect width={W} height={H} fill="#FE0000" /><rect width="40" height="15" fill="#000095" /><circle cx="20" cy="7.5" r="4" fill="#fff" /></>) },
  MO: { accent: '#00785E', draw: () => (<><rect width={W} height={H} fill="#00785E" /><circle cx="150" cy="15" r="7" fill="none" stroke="#fff" strokeWidth="1.5" />{star(150, 6, 2, '#FBD116')}</>) },
  VN: { accent: '#DA251D', draw: () => (<><rect width={W} height={H} fill="#DA251D" />{star(150, 15.5, 10, '#FFFF00')}</>) },
  TH: { accent: '#2D2A4A', draw: () => (<>{stripesH(['#A51931', '#F4F5F8', '#2D2A4A', '#F4F5F8', '#A51931'], [1, 1, 2, 1, 1])}</>) },
  ID: { accent: '#CE1126', draw: () => (<>{stripesH(['#CE1126', '#fff'])}</>) },
  MY: { accent: '#010066', draw: () => (<>
    {stripesH(Array.from({ length: 14 }, (_, i) => (i % 2 ? '#fff' : '#CC0001')))}
    <rect width="54" height={H * 8 / 14} fill="#010066" />
    <circle cx="17" cy="8.5" r="5.5" fill="#FFCC00" /><circle cx="19" cy="8.5" r="4.8" fill="#010066" />{star(30, 8.5, 4, '#FFCC00')}
  </>) },
  KH: { accent: '#032EA1', draw: () => (<>{stripesH(['#032EA1', '#E00025', '#E00025', '#032EA1'])}<path d="M140,20 h20 v-3 h-2 l-1,-6 l-2,3 l-1,-5 l-2,4 l-2,-4 l-1,5 l-2,-3 l-1,6 h-2z" fill="#fff" /></>) },
  LA: { accent: '#002868', draw: () => (<>{stripesH(['#CE1126', '#002868', '#002868', '#CE1126'])}<circle cx="150" cy="15" r="6" fill="#fff" /></>) },
  MM: { accent: '#34B233', draw: () => (<>{stripesH(['#FECB00', '#34B233', '#EA2839'])}{star(150, 16, 11, '#fff')}</>) },
  BN: { accent: '#000', draw: () => (<><rect width={W} height={H} fill="#F7E017" /><polygon points="0,6 360,26 360,30 0,14" fill="#fff" /><polygon points="0,14 360,30 360,34 0,20" fill="#000" /></>) },
  NP: { accent: '#DC143C', draw: () => (<>
    <rect width={W} height={H} fill="#DC143C" /><rect width={W} height="2.4" fill="#003893" /><rect y={H - 2.4} width={W} height="2.4" fill="#003893" />
    <circle cx="14" cy="11" r="3.2" fill="#fff" /><circle cx="14" cy="9.4" r="3" fill="#DC143C" /><circle cx="14" cy="21" r="3.4" fill="#fff" />
  </>) },
  IN: { accent: '#000080', draw: () => (<>{stripesH(['#FF9933', '#fff', '#138808'])}<circle cx="150" cy="15" r="4" fill="none" stroke="#000080" strokeWidth="1" /><circle cx="150" cy="15" r=".9" fill="#000080" /></>) },
  MV: { accent: '#007E3A', draw: () => (<><rect width={W} height={H} fill="#D21034" /><rect x="10" y="6" width="340" height="18" fill="#007E3A" /><circle cx="150" cy="15" r="5" fill="#fff" /><circle cx="152" cy="15" r="4.2" fill="#007E3A" /></>) },
  AE: { accent: '#00732F', draw: () => (<>{stripesH(['#00732F', '#fff', '#000'])}<rect width="36" height={H} fill="#FF0000" /></>) },
  QA: { accent: '#8A1538', draw: () => (<><rect width={W} height={H} fill="#8A1538" /><path d={`M0,0 H22 ${Array.from({ length: 9 }, (_, i) => `L30,${(i + .5) * (H / 9)} L22,${(i + 1) * (H / 9)}`).join(' ')} H0Z`} fill="#fff" /></>) },
  SA: { accent: '#006C35', draw: () => (<><rect width={W} height={H} fill="#006C35" /><rect x="130" y="20" width="40" height="1.6" rx=".8" fill="#fff" /></>) },
  TR: { accent: '#E30A17', draw: () => (<><rect width={W} height={H} fill="#E30A17" /><circle cx="146" cy="15" r="7" fill="#fff" /><circle cx="148" cy="15" r="5.6" fill="#E30A17" />{star(157, 15, 3, '#fff')}</>) },
  GB: { accent: '#012169', draw: () => union(W) },
  AU: { accent: '#012169', draw: () => (<><rect width={W} height={H} fill="#012169" />{union(54)}{[[150, 8], [170, 20], [190, 11], [205, 22], [125, 22]].map(([x, y], i) => star(x, y, 2.2, '#fff', i))}</>) },
  NZ: { accent: '#00247D', draw: () => (<><rect width={W} height={H} fill="#00247D" />{union(54)}{[[150, 9], [165, 18], [140, 21], [156, 25]].map(([x, y], i) => <g key={i}>{star(x, y, 2.6, '#fff')}{star(x, y, 1.8, '#CC142B')}</g>)}</>) },
  FJ: { accent: '#68BFE5', draw: () => (<><rect width={W} height={H} fill="#68BFE5" />{union(54)}</>) },
  CA: { accent: '#D80621', draw: () => (<>{stripesV(['#D80621', '#fff', '#D80621'], W, [1, 2, 1])}<path d="M180,24 l-.6,-4 -4,1 1,-2 -4,-3 1.5,-.5 -1,-3 2.5,.5 .5,-1.5 2.5,2.5 -1,-5 1.5,1 1.6,-3.5 1.6,3.5 1.5,-1 -1,5 2.5,-2.5 .5,1.5 2.5,-.5 -1,3 1.5,.5 -4,3 1,2 -4,-1 -.6,4z" fill="#D80621" /></>) },
  MX: { accent: '#006847', draw: () => (<>{stripesV(['#006847', '#fff', '#CE1126'])}<circle cx="180" cy="15" r="4" fill="#8C5A2B" /></>) },
  BR: { accent: '#009C3B', draw: () => (<><rect width={W} height={H} fill="#009C3B" /><polygon points="150,2 205,15 150,28 95,15" fill="#FFDF00" /><circle cx="150" cy="15" r="7" fill="#002776" /></>) },
  FR: { accent: '#002654', draw: () => stripesV(['#002654', '#fff', '#CE1126']) },
  IT: { accent: '#009246', draw: () => stripesV(['#009246', '#fff', '#CE2B37']) },
  IE: { accent: '#169B62', draw: () => stripesV(['#169B62', '#fff', '#FF883E']) },
  BE: { accent: '#000', draw: () => stripesV(['#000', '#FAE042', '#ED2939']) },
  DE: { accent: '#DD0000', draw: () => stripesH(['#000', '#DD0000', '#FFCE00']) },
  NL: { accent: '#21468B', draw: () => stripesH(['#AE1C28', '#fff', '#21468B']) },
  AT: { accent: '#ED2939', draw: () => stripesH(['#ED2939', '#fff', '#ED2939']) },
  RU: { accent: '#0039A6', draw: () => stripesH(['#fff', '#0039A6', '#D52B1E']) },
  ES: { accent: '#AA151B', draw: () => stripesH(['#AA151B', '#F1BF00', '#AA151B'], [1, 2, 1]) },
  PT: { accent: '#006600', draw: () => (<>{stripesV(['#006600', '#FF0000'], W, [2, 3])}<circle cx="144" cy="15" r="7" fill="#FFCC00" /></>) },
  GR: { accent: '#0D5EAF', draw: () => (<>{stripesH(Array.from({ length: 9 }, (_, i) => (i % 2 ? '#fff' : '#0D5EAF')))}<rect width="40" height={H * 5 / 9} fill="#0D5EAF" /><rect x="17" width="6" height={H * 5 / 9} fill="#fff" /><rect y={H * 2 / 9} width="40" height={H / 9} fill="#fff" /></>) },
  CH: { accent: '#DA291C', draw: () => (<><rect width={W} height={H} fill="#DA291C" /><rect x="146" y="6" width="8" height="18" fill="#fff" /><rect x="141" y="11" width="18" height="8" fill="#fff" /></>) },
  SE: { accent: '#006AA7', draw: () => crossNordic('#006AA7', '#FECC00') },
  NO: { accent: '#BA0C2F', draw: () => crossNordic('#BA0C2F', '#fff', '#00205B') },
  DK: { accent: '#C8102E', draw: () => crossNordic('#C8102E', '#fff') },
  FI: { accent: '#002F6C', draw: () => crossNordic('#fff', '#002F6C') },
  IS: { accent: '#02529C', draw: () => crossNordic('#02529C', '#fff', '#DC1E35') },
  GU: { accent: '#00297B', draw: () => (<><rect width={W} height={H} fill="#C62139" /><rect x="0" y="2" width={W} height="26" fill="#00297B" /><ellipse cx="150" cy="15" rx="5" ry="8" fill="#6CBEE5" stroke="#C62139" strokeWidth="1" /></>) },
  PW: { accent: '#4AADD6', draw: () => (<><rect width={W} height={H} fill="#4AADD6" /><circle cx="140" cy="15" r="8" fill="#FFDE00" /></>) },
};

/** Flag band for a country, or null when we don't have a design for it yet. */
export function flagFor(country?: string): FlagDef | null {
  return (country && FLAGS[country]) || null;
}

/** The band, sized to the whole stub width; `offset` shifts it for the tear-off half so the pattern continues. */
export function FlagBand({ country, offsetEm = 0 }: { country: string; offsetEm?: number }) {
  const f = FLAGS[country];
  if (!f) return null;
  return (
    <svg className="flag-band" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMinYMid slice" style={{ left: `${-offsetEm}em` }} aria-hidden>
      {f.draw()}
    </svg>
  );
}
