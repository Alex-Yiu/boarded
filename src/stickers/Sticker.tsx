import { useId } from 'react';
import { STICKERS } from './art';

/**
 * Renders a sticker with a die-cut white border, a soft drop shadow and a
 * light paper grain, so it looks printed and stuck on by hand.
 */
export function Sticker({ id, size = 96, className, style }: {
  id: string; size?: number; className?: string; style?: React.CSSProperties;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const def = STICKERS[id] ?? STICKERS['default-plane'];
  const f = `dc${uid}`;
  // Flat modern stickers get only a whisper of paper grain.
  const grain = 0.1;
  return (
    <svg viewBox="-10 -10 140 140" width={size} height={size} className={className} style={style}
      role="img" aria-label={def.label}>
      <defs>
        <filter id={f} x="-15%" y="-15%" width="130%" height="135%" colorInterpolationFilters="sRGB">
          <feMorphology in="SourceAlpha" operator="dilate" radius="3.5" result="d" />
          <feGaussianBlur in="d" stdDeviation="2.4" result="db" />
          <feComponentTransfer in="db" result="thick"><feFuncA type="linear" slope="12" intercept="-2.2" /></feComponentTransfer>
          <feFlood floodColor="#fffaf0" />
          <feComposite in2="thick" operator="in" result="white" />
          <feGaussianBlur in="thick" stdDeviation="2.4" result="blur" />
          <feOffset in="blur" dx="1.5" dy="3.5" result="off" />
          <feFlood floodColor="#1d2a4d" floodOpacity="0.3" />
          <feComposite in2="off" operator="in" result="shadow" />
          <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="7" result="noise" />
          <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0.1  0 0 0 0 0.05  0 0 0 0 0.12  0 0 0 -2.6 1.45" result="specks" />
          <feComposite in="specks" in2="SourceAlpha" operator="in" result="grain" />
          <feComponentTransfer in="grain" result="grainSoft"><feFuncA type="linear" slope={grain} /></feComponentTransfer>
          <feMerge>
            <feMergeNode in="shadow" />
            <feMergeNode in="white" />
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="grainSoft" />
          </feMerge>
        </filter>
      </defs>
      <g filter={`url(#${f})`}>{def.draw(`s${uid}`)}</g>
    </svg>
  );
}
