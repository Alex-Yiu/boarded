// Swipe a card left to reveal its actions, like Mail on iPhone. One card open at a time;
// tapping the card or anywhere else closes it. Only left swipes, so the iPhone "back" edge
// swipe never fights it, and vertical scrolling keeps working (pan-y).
import { animate, motion, useMotionValue, useTransform } from 'framer-motion';
import { useEffect, useRef, type ReactNode } from 'react';
import { Icon } from './ui';

export interface SwipeAction { label: string; icon: string; tone?: 'danger'; run: () => void }

const BTN = 78;

export function Swipe({ id, openId, setOpenId, actions, children, bottomInset = '0px' }: {
  id: string; openId: string | null; setOpenId: (id: string | null) => void;
  actions: SwipeAction[]; children: ReactNode; bottomInset?: string;
}) {
  const W = actions.length * BTN + 10;
  const x = useMotionValue(0);
  const reveal = useTransform(x, [-W, -24, 0], [1, 0.4, 0]);
  const open = openId === id;
  const dragged = useRef(false);

  useEffect(() => {
    const c = animate(x, open ? -W : 0, { type: 'spring', stiffness: 420, damping: 38 });
    return () => c.stop();
  }, [open, W, x]);

  // Tap anywhere outside this card closes it.
  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => { if (!(e.target as HTMLElement).closest(`[data-swipe="${id}"]`)) setOpenId(null); };
    document.addEventListener('pointerdown', close, true);
    return () => document.removeEventListener('pointerdown', close, true);
  }, [open, id, setOpenId]);

  return (
    <div className="swipe" data-swipe={id}>
      <motion.div className="swipe-actions" style={{ width: W, bottom: bottomInset, opacity: reveal }} aria-hidden={!open}>
        {actions.map(a => (
          <button key={a.label} className={`swipe-act ${a.tone ?? ''}`} tabIndex={open ? 0 : -1}
            onClick={() => { setOpenId(null); a.run(); }}>
            <Icon name={a.icon} size={20} /><span>{a.label}</span>
          </button>
        ))}
      </motion.div>
      <motion.div className="swipe-body" style={{ x, touchAction: 'pan-y' }}
        drag="x" dragDirectionLock dragMomentum={false} dragConstraints={{ left: -W, right: 0 }} dragElastic={{ left: 0.12, right: 0 }}
        onDragStart={() => { dragged.current = true; }}
        onDragEnd={(_, info) => {
          const go = x.get() < -W / 2 || info.velocity.x < -350;
          if (go) setOpenId(id); else if (open) setOpenId(null);
          animate(x, go ? -W : 0, { type: 'spring', stiffness: 420, damping: 38 });
          setTimeout(() => { dragged.current = false; }, 80);
        }}
        onClickCapture={e => {
          // A swipe isn't a tap; and tapping an open card just closes it.
          if (dragged.current || open) { e.stopPropagation(); e.preventDefault(); if (!dragged.current) setOpenId(null); }
        }}>
        {children}
      </motion.div>
    </div>
  );
}
