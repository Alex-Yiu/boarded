import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from 'framer-motion';
import type { ReactNode } from 'react';

/** Follows the pointer (or finger) with a soft 3D tilt and a moving sheen, like holding a real ticket. */
export function Tilt({ children, max = 9, className }: { children: ReactNode; max?: number; className?: string }) {
  const px = useMotionValue(.5), py = useMotionValue(.5);
  const sx = useSpring(px, { stiffness: 180, damping: 18 }), sy = useSpring(py, { stiffness: 180, damping: 18 });
  const rotateY = useTransform(sx, [0, 1], [-max, max]);
  const rotateX = useTransform(sy, [0, 1], [max * .8, -max * .8]);
  const gx = useTransform(sx, [0, 1], [0, 100]), gy = useTransform(sy, [0, 1], [0, 100]);
  const sheen = useMotionTemplate`radial-gradient(circle at ${gx}% ${gy}%, rgba(255,255,255,.35), transparent 45%)`;
  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width); py.set((e.clientY - r.top) / r.height);
  };
  const reset = () => { px.set(.5); py.set(.5); };
  return (
    <div className={className} style={{ perspective: 900 }} onPointerMove={move} onPointerLeave={reset} onPointerUp={reset} onPointerCancel={reset}>
      <motion.div style={{ rotateX, rotateY, transformStyle: 'preserve-3d', position: 'relative' }}>
        {children}
        <motion.div aria-hidden style={{ position: 'absolute', inset: '8% 0 0 0', borderRadius: 12, background: sheen, mixBlendMode: 'soft-light', pointerEvents: 'none' }} />
      </motion.div>
    </div>
  );
}
