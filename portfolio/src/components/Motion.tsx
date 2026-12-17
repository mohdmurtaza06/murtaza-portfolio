import { Fragment, useEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from 'react';
import { useReveal, usePrefersReducedMotion } from '../hooks';
import Emblem from './Emblem';

/** Fades/slides children in once visible. */
export function Reveal({ as: Tag = 'div', children, className = '', delay = 0, style }: {
  as?: ElementType; children: ReactNode; className?: string; delay?: number; style?: CSSProperties;
}) {
  const ref = useReveal<HTMLElement>();
  return (
    <Tag ref={ref} className={`rv ${className}`} style={{ ...style, '--d': `${delay}ms` } as CSSProperties}>
      {children}
    </Tag>
  );
}

/** Masked, staggered text reveal: each word rises out of its own clip mask. */
export function SplitText({ text, as: Tag = 'span', className = '', delay = 0, stagger = 60 }: {
  text: string; as?: ElementType; className?: string; delay?: number; stagger?: number;
}) {
  const ref = useReveal<HTMLElement>(0.3);
  const words = text.split(' ');
  return (
    <Tag ref={ref} className={`split ${className}`} aria-label={text}>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="split-mask" aria-hidden="true">
            <span className="split-word" style={{ '--d': `${delay + i * stagger}ms` } as CSSProperties}>{w}</span>
          </span>
          {i < words.length - 1 ? ' ' : ''}
        </Fragment>
      ))}
    </Tag>
  );
}

/** Chapter marker: index, line wipe and label. Gives every section the same narrative frame. */
export function Chapter({ n, label, title }: { n: string; label: string; title: string }) {
  const ref = useReveal<HTMLDivElement>();
  return (
    <div ref={ref} className="chapter">
      <Emblem size={16} ring={false} className="chapter-emblem" />
      <span className="chapter-n">{n}</span>
      <span className="chapter-line" />
      <span className="chapter-label">{label}</span>
      <span className="chapter-title">{title}</span>
    </div>
  );
}

/** Element drifts toward the pointer while hovered (fine pointers only). */
export function Magnetic({ children, strength = 0.35, className = '' }: { children: ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = usePrefersReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced || !window.matchMedia('(pointer: fine)').matches) return;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - (r.left + r.width / 2)) * strength;
      const y = (e.clientY - (r.top + r.height / 2)) * strength;
      el.style.transform = `translate(${x}px, ${y}px)`;
    };
    const leave = () => { el.style.transform = ''; };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
    };
  }, [reduced, strength]);
  return <span ref={ref} className={`magnetic ${className}`}>{children}</span>;
}
