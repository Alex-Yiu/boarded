import { useId } from 'react';
import { STICKERS } from './art';

/**
 * A sticker with a die-cut white border and a soft offset shadow.
 *
 * No SVG filters on purpose: iPhone Safari caches filtered SVG at the size it
 * first painted, so a sticker that pops in (scale 0 → 1) stays a blurry blob.
 * Instead the drawing is painted three times: a shadow copy, a thick white
 * "cut" copy (styled in app.css), and the art on top. Plain vector shapes stay
 * sharp at any size and export cleanly in share images.
 */
export function Sticker({ id, size = 96, className, style }: {
  id: string; size?: number; className?: string; style?: React.CSSProperties;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const def = STICKERS[id] ?? STICKERS['default-plane'];
  return (
    <svg viewBox="-10 -10 140 140" width={size} height={size} className={`sticker ${className ?? ''}`} style={style}
      role="img" aria-label={def.label}>
      <g className="st-shadow" transform="translate(1.2 3.2)" aria-hidden>{def.draw(`h${uid}`)}</g>
      <g className="st-cut" aria-hidden>{def.draw(`c${uid}`)}</g>
      <g>{def.draw(`s${uid}`)}</g>
    </svg>
  );
}
