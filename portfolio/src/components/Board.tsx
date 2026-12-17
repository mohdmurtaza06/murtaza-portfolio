import type { CSSProperties } from 'react';
import { papers, projects, ongoing } from '../data';
import { openDossier } from '../router';
import { Chapter, Reveal } from './Motion';
import Emblem from './Emblem';

type Pin = { code: string; title: string; sub: string; x: number; y: number; r: number; act: () => void; kind: 'file' | 'paper' | 'op' };

const scrollTo = (id: string) => () => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

/** C. Investigation board — every file is a door into the site. */
export default function Board() {
  const pins: Pin[] = [
    { code: 'ID', title: 'Personnel file', sub: 'MJCET · CSE · 2028', x: 14, y: 22, r: -2, act: scrollTo('identity'), kind: 'file' },
    { code: papers[0].code, title: papers[0].short, sub: 'Published · IJSRT', x: 40, y: 12, r: 1.5, act: () => openDossier('research', papers[0].id), kind: 'paper' },
    { code: papers[1].code, title: papers[1].short, sub: 'Published · IJERT', x: 66, y: 16, r: -1, act: () => openDossier('research', papers[1].id), kind: 'paper' },
    { code: papers[2].code, title: papers[2].short, sub: 'Accepted · DASA 2026', x: 87, y: 30, r: 2, act: () => openDossier('research', papers[2].id), kind: 'paper' },
    { code: projects[0].code, title: projects[0].name, sub: projects[0].status, x: 16, y: 72, r: 1.5, act: () => openDossier('operations', projects[0].id), kind: 'op' },
    { code: ongoing[0].code, title: ongoing[0].short, sub: 'Ongoing research', x: 40, y: 84, r: -1.5, act: () => openDossier('research', ongoing[0].id), kind: 'paper' },
    { code: 'EX', title: 'Experience', sub: 'Bluestock™ · Skill Nexis', x: 64, y: 80, r: 1, act: scrollTo('field'), kind: 'file' },
    { code: 'CV', title: 'Résumé', sub: 'Curriculum vitae', x: 86, y: 70, r: -2, act: scrollTo('personnel'), kind: 'file' },
  ];
  return (
    <section id="board" className="sec board" aria-label="Case board">
      <div className="wrap">
        <Chapter n="00" label="CASE BOARD" title="Select a file" />
        <Reveal className="board-surface">
          <svg className="board-strings" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {pins.map((p, i) => (
              <line key={i} x1="50" y1="48" x2={p.x} y2={p.y} pathLength={1} style={{ '--i': i } as CSSProperties} />
            ))}
          </svg>
          <div className="board-subject">
            <Emblem size={40} />
            <p className="bs-k">SUBJECT</p>
            <p className="bs-n">Mohammed Murtaza</p>
            <p className="bs-r">AI/ML Researcher · Research-driven Engineer</p>
          </div>
          {pins.map((p, i) => (
            <button
              key={p.code}
              className={`pin pin--${p.kind}`}
              style={{ '--x': `${p.x}%`, '--y': `${p.y}%`, '--r': `${p.r}deg`, '--i': i } as CSSProperties}
              onClick={p.act}
              data-cursor="OPEN"
            >
              <span className="pin-tack" aria-hidden="true" />
              <span className="pin-code">{p.code}</span>
              <span className="pin-title">{p.title}</span>
              <span className="pin-sub">{p.sub}</span>
            </button>
          ))}
        </Reveal>
        <p className="board-hint">Every file opens directly — no puzzles. Or use the navigation above.</p>
      </div>
    </section>
  );
}
