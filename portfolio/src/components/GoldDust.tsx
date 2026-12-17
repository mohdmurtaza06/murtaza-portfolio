import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '../hooks';

/** Slow-drifting gold motes behind the content sections. Few particles, capped DPR,
 *  paused when the tab is hidden; static under reduced motion. */
export default function GoldDust() {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = usePrefersReducedMotion();
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let W = 0, H = 0, raf = 0;
    type P = { x: number; y: number; r: number; vx: number; vy: number; a: number; tw: number };
    let ps: P[] = [];
    const size = () => {
      W = window.innerWidth; H = window.innerHeight;
      c.width = W * dpr; c.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min((W * H) / 26000, W < 700 ? 28 : 60));
      ps = Array.from({ length: n }, () => ({
        x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.4 + .4,
        vx: (Math.random() - .5) * .08, vy: -(Math.random() * .12 + .03), a: Math.random() * .5 + .2, tw: Math.random() * 6.28,
      }));
    };
    const draw = (t: number) => {
      ctx.clearRect(0, 0, W, H);
      for (const p of ps) {
        if (!reduced) {
          p.x += p.vx; p.y += p.vy;
          if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
          if (p.x < -10) p.x = W + 10; if (p.x > W + 10) p.x = -10;
        }
        const tw = .55 + .45 * Math.sin(t * .0012 + p.tw);
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
        g.addColorStop(0, `rgba(220, 222, 225, ${p.a * tw * .8})`);
        g.addColorStop(1, 'rgba(187, 165, 139, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2); ctx.fill();
      }
    };
    const loop = (t: number) => { draw(t); raf = requestAnimationFrame(loop); };
    const start = () => { cancelAnimationFrame(raf); if (reduced) draw(0); else if (!document.hidden) raf = requestAnimationFrame(loop); };
    size(); start();
    window.addEventListener('resize', size);
    document.addEventListener('visibilitychange', start);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', size); document.removeEventListener('visibilitychange', start); };
  }, [reduced]);
  return <canvas ref={ref} className="gold-dust" aria-hidden="true" />;
}
