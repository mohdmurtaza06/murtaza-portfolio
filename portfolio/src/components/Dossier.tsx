import { useEffect, useRef, useState, type ReactNode } from 'react';
import { papers, ongoing, projects, type Paper, type Project } from '../data';
import { closeDossier, openDossier, type Route } from '../router';
import { Status } from './Research';
import { ProjectVisual, NiftyDiagram } from './Visuals';
import { ArrowUpRight, Github } from './Icons';
import Emblem from './Emblem';

function Block({ k, children, wide }: { k: string; children: ReactNode; wide?: boolean }) {
  return (
    <section className={`dz-block ${wide ? 'dz-block--wide' : ''}`}>
      <h3>{k}</h3>
      {children}
    </section>
  );
}
const List = ({ items }: { items: string[] }) => <ul className="dz-list">{items.map((t) => <li key={t}>{t}</li>)}</ul>;

function PaperBody({ p }: { p: Paper }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => { try { await navigator.clipboard.writeText(p.cite!); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch { /* selectable */ } };
  return (
    <>
      <div className="dz-meta">
        <Status s={p.status} />
        {p.authors && <p><span>AUTHORS</span>{p.authors}</p>}
        {p.venue && <p><span>VENUE</span>{p.venue}</p>}
        {p.meta && <p><span>RECORD</span>{p.meta.join(' · ')}</p>}
        {p.doi && <p><span>DOI</span><a href={`https://doi.org/${p.doi}`} target="_blank" rel="noopener noreferrer">{p.doi}</a></p>}
        {p.pending && <p className="dz-pending"><span>LINK</span>{p.pending}</p>}
      </div>
      {p.cite && (
        <div className="dz-cite">
          <p className="dz-cite-k">CITE THIS PAPER · APA</p>
          <p className="dz-cite-t">{p.cite}</p>
          <button className="btn btn--glass btn--sm" onClick={copy}><span>{copied ? 'Copied' : 'Copy citation'}</span></button>
        </div>
      )}
      <div className="dz-grid">
        {p.abstract && <Block k={p.venue ? 'Abstract' : 'Summary'} wide><p className="dz-lead">{p.abstract}</p></Block>}
        {p.note && <Block k="Note" wide><p>{p.note}</p></Block>}
        {p.problem && <Block k="Research problem"><p>{p.problem}</p></Block>}
        <Block k="Research focus"><ul className="tags">{p.focus.map((f) => <li key={f}>{f}</li>)}</ul></Block>
        {p.methodology && <Block k="Methodology"><List items={p.methodology} /></Block>}
        {p.design && <Block k="Experimental design"><List items={p.design} /></Block>}
        {p.findings && <Block k="Key findings" wide><List items={p.findings} /></Block>}
        {p.limitations && <Block k="Limitations"><List items={p.limitations} /></Block>}
        {p.future && <Block k="Future research"><List items={p.future} /></Block>}
      </div>
      <div className="dz-links">
        {p.links.map((l) => (
          <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="btn btn--line btn--sm">
            {l.href.includes('github.com') && <Github size={15} />}<span>{l.label}</span><ArrowUpRight size={14} />
          </a>
        ))}
        {!p.links.length && <span className="dz-pending-l">{p.pending ?? 'No public link yet.'}</span>}
      </div>
    </>
  );
}

function ProjectBody({ p }: { p: Project }) {
  return (
    <>
      <div className="dz-meta">
        <span className="st st--live"><i aria-hidden="true" />{p.status.toUpperCase()}</span>
        <p><span>FOCUS</span>{p.tagline}</p>
      </div>
      <div className="dz-visual">{p.id === 'nifty-intelligence' ? <NiftyDiagram /> : <ProjectVisual kind={p.visual} />}</div>
      <div className="dz-grid">
        <Block k="Overview" wide><p className="dz-lead">{p.overview}</p></Block>
        <Block k="Problem"><p>{p.problem}</p></Block>
        <Block k="Objectives"><List items={p.objectives} /></Block>
        {p.architecture && (
          <Block k="Architecture" wide>
            <ol className="dz-arch">{p.architecture.map((a, i) => <li key={a.label}><span>{String(i + 1).padStart(2, '0')}</span><b>{a.label}</b>{a.detail}</li>)}</ol>
          </Block>
        )}
        <Block k="Technology"><ul className="tags">{p.stack.map((t) => <li key={t}>{t}</li>)}</ul></Block>
        {p.implementation && <Block k="Implementation"><List items={p.implementation} /></Block>}
        {p.scope && (
          <>
            <Block k="Implemented"><List items={p.scope.implemented} /></Block>
            <Block k="Proposed (not yet built)"><List items={p.scope.proposed} /></Block>
          </>
        )}
        {p.challenges && <Block k="Challenges"><List items={p.challenges} /></Block>}
        <Block k="My contribution"><p>{p.contribution}</p></Block>
        {p.boundaries && <Block k="Scope & boundaries" wide><List items={p.boundaries} /></Block>}
      </div>
      <div className="dz-links">
        {p.links.map((l) => (
          <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className={`btn btn--sm ${l.kind === 'live' ? 'btn--ice' : 'btn--line'}`}>
            {l.kind === 'github' && <Github size={15} />}<span>{l.label}</span><ArrowUpRight size={14} />
          </a>
        ))}
        {!p.links.length && <span className="dz-pending-l">Repository and demo links will be added when public.</span>}
      </div>
    </>
  );
}

/** Full-screen dossier for a paper or project. Routed by hash so refresh and back work. */
export default function Dossier({ route }: { route: Route }) {
  const panel = useRef<HTMLDivElement>(null);
  const all = route?.kind === 'research' ? [...papers, ...ongoing] : projects;
  const idx = route ? all.findIndex((x) => x.id === route.id) : -1;
  const item = idx >= 0 ? all[idx] : null;
  const section = route?.kind === 'research' ? 'research' : 'operations';

  useEffect(() => {
    if (!item) return;
    document.body.style.overflow = 'hidden';
    panel.current?.scrollTo(0, 0);
    panel.current?.querySelector<HTMLElement>('.dz-back')?.focus();
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && closeDossier(section);
    window.addEventListener('keydown', esc);
    const title = document.title;
    document.title = `${'title' in item ? item.title : item.name} — Mohammed Murtaza`;
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', esc); document.title = title; };
  }, [item, section]);

  if (!route) return null;
  if (!item) {
    return (
      <div className="dz" role="dialog" aria-modal="true" aria-label="File not found">
        <div className="dz-panel" ref={panel}>
          <button className="dz-back" onClick={() => closeDossier(section)}>← BACK</button>
          <p className="dz-missing">This file does not exist.</p>
        </div>
      </div>
    );
  }
  const next = all[(idx + 1) % all.length];
  const title = 'title' in item ? item.title : item.name;

  return (
    <div className="dz" role="dialog" aria-modal="true" aria-labelledby="dz-title">
      <div className="dz-panel" ref={panel}>
        <div className="dz-bar">
          <button className="dz-back" onClick={() => closeDossier(section)}>← BACK TO {section === 'research' ? 'RESEARCH' : 'PROJECTS'}</button>
          <span className="dz-code"><Emblem size={16} /> {item.code}</span>
        </div>
        <header className="dz-head">
          <p className="dz-k">{route.kind === 'research' ? 'RESEARCH FILE' : 'CASE FILE'} / {item.code}</p>
          <h2 id="dz-title" className="dz-title">{title}</h2>
        </header>
        {route.kind === 'research' ? <PaperBody p={item as Paper} /> : <ProjectBody p={item as Project} />}
        <footer className="dz-foot">
          <button className="dz-back" onClick={() => closeDossier(section)}>← BACK</button>
          <button className="dz-next" onClick={() => openDossier(route.kind, next.id)}>
            NEXT FILE · {next.code} <ArrowUpRight size={14} />
          </button>
        </footer>
      </div>
    </div>
  );
}
