import { useEffect, useRef, type PointerEvent } from 'react';
import { projects, type Project } from '../data';
import { openDossier } from '../router';
import { Chapter, Magnetic } from './Motion';
import { ProjectVisual } from './Visuals';
import { useMedia, usePrefersReducedMotion } from '../hooks';
import { ArrowUpRight, Github } from './Icons';

function Op({ p, i, total }: { p: Project; i: number; total: number }) {
  const reduced = usePrefersReducedMotion();
  const onMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (reduced || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    e.currentTarget.style.setProperty('--rx', `${-y * 7}deg`);
    e.currentTarget.style.setProperty('--ry', `${x * 9}deg`);
    e.currentTarget.style.setProperty('--lx', `${(x + 0.5) * 100}%`);
    e.currentTarget.style.setProperty('--ly', `${(y + 0.5) * 100}%`);
  };
  const reset = (e: PointerEvent<HTMLButtonElement>) => { e.currentTarget.style.setProperty('--rx', '0deg'); e.currentTarget.style.setProperty('--ry', '0deg'); };
  return (
    <article className="op" aria-labelledby={`op-${p.id}`}>
      <button className="op-frame" onPointerMove={onMove} onPointerLeave={reset} onClick={() => openDossier('operations', p.id)} data-cursor="OPEN" aria-label={`Open mission dossier: ${p.name}`}>
        <span className="op-visual" aria-hidden="true"><ProjectVisual kind={p.visual} /></span>
        <span className="op-glare" aria-hidden="true" />
        <span className="op-code">{p.code}</span>
        <span className="op-count">{String(i + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}</span>
        <span className="op-status">{p.status}</span>
      </button>
      <div className="op-info">
        <p className="op-tag">{p.tagline.toUpperCase()}</p>
        <h3 id={`op-${p.id}`} className="op-name">{p.name}</h3>
        <p className="op-desc">{p.overview}</p>
        <ul className="tags">{p.stack.slice(0, 5).map((t) => <li key={t}>{t}</li>)}</ul>
        <div className="op-links">
          <Magnetic strength={0.2}>
            <button className="btn btn--ice btn--sm" onClick={() => openDossier('operations', p.id)}><span>Case file</span><b aria-hidden="true">→</b></button>
          </Magnetic>
          {p.links.map((l) => (
            <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="btn btn--line btn--sm">
              {l.kind === 'github' && <Github size={15} />}<span>{l.label}</span><ArrowUpRight size={14} />
            </a>
          ))}
        </div>
      </div>
    </article>
  );
}

export default function Operations() {
  const sec = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const wide = useMedia('(min-width: 1100px)');
  const reduced = usePrefersReducedMotion();
  const pinned = wide && !reduced;

  useEffect(() => {
    const s = sec.current, t = track.current;
    if (!s || !t || !pinned) return;
    let raf = 0;
    const measure = () => s.style.setProperty('--dist', String(Math.max(t.scrollWidth - window.innerWidth, 0)));
    const update = () => {
      const r = s.getBoundingClientRect();
      s.style.setProperty('--p', Math.min(Math.max(-r.top / Math.max(r.height - window.innerHeight, 1), 0), 1).toFixed(4));
    };
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); };
    measure(); update();
    const ro = new ResizeObserver(() => { measure(); update(); });
    ro.observe(t);
    window.addEventListener('scroll', on, { passive: true });
    return () => { cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener('scroll', on); };
  }, [pinned]);

  return (
    <section id="operations" ref={sec} className={`sec projects ${pinned ? 'is-pinned' : ''}`}>
      <div className="pin-stage">
        <div className="pin-progress" aria-hidden="true"><i /></div>
        <div ref={track} className="track">
          <div className="op-intro">
            <Chapter n="03" label="PROJECTS" title="Selected work" />
            <h2 className="display op-title">PRO<br /><span className="outline">JECTS</span></h2>
            <p className="op-lede">Systems built from the research. Each file opens a mission dossier with architecture, scope and status.{pinned && <><br /><span className="dim">Scroll to advance →</span></>}</p>
          </div>
          {projects.map((p, i) => <Op key={p.id} p={p} i={i} total={projects.length} />)}
        </div>
      </div>
    </section>
  );
}
