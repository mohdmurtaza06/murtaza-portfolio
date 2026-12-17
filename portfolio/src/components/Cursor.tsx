import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '../hooks';

/** Precision dot + trailing reticle. Elements with data-cursor="LABEL" show a text label. Native cursor stays visible. */
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const d = dot.current, r = ring.current, l = label.current;
    if (!d || !r || !l || reduced || !window.matchMedia('(pointer: fine)').matches) return;
    let x = -100, y = -100, tx = -100, ty = -100, raf = 0;
    const move = (e: PointerEvent) => {
      tx = e.clientX; ty = e.clientY;
      d.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
      const t = (e.target as HTMLElement).closest<HTMLElement>('[data-cursor], a, button');
      const txt = t?.dataset.cursor ?? '';
      r.classList.toggle('is-hover', !!t);
      r.classList.toggle('has-label', !!txt);
      l.textContent = txt;
      document.body.classList.add('cursor-on');
    };
    const loop = () => {
      x += (tx - x) * 0.18; y += (ty - y) * 0.18;
      r.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    const leave = () => document.body.classList.remove('cursor-on');
    raf = requestAnimationFrame(loop);
    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerleave', leave);
    };
  }, [reduced]);

  return (
    <>
      <div ref={dot} className="cur-dot" aria-hidden="true" />
      <div ref={ring} className="cur-ring" aria-hidden="true"><span ref={label} /></div>
    </>
  );
}
