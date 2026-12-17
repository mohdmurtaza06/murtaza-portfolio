import { papers, ongoing, type Paper } from '../data';
import { openDossier } from '../router';
import { Chapter, Reveal, SplitText } from './Motion';
import { ArrowUpRight } from './Icons';

export function Status({ s }: { s: Paper['status'] }) {
  return <span className={`st ${s === 'Published' ? 'st--pub' : s === 'Accepted' ? 'st--acc' : 'st--live'}`}><i aria-hidden="true" />{s === 'Accepted' ? 'ACCEPTED · DASA 2026' : s.toUpperCase()}</span>;
}

function Row({ p, i }: { p: Paper; i: number }) {
  return (
    <Reveal as="li" className="arc-row" delay={i * 70}>
      <button onClick={() => openDossier('research', p.id)} data-cursor="OPEN FILE" aria-label={`Open dossier: ${p.title}`}>
        <span className="arc-code">{p.code}</span>
        <span className="arc-main">
          <span className="arc-title">{p.title}</span>
          <span className="arc-venue">
            {p.venue ? <>{p.venue}{p.meta ? ` · ${p.meta[0]}` : ''}</> : p.pending ?? p.note ?? ''}
          </span>
          {p.cite && <span className="arc-cite">{p.cite}</span>}
          <span className="arc-focus">{p.focus.slice(0, 4).map((f) => <i key={f}>{f}</i>)}</span>
        </span>
        <span className="arc-side">
          <Status s={p.status} />
          <span className="arc-open">Open dossier <ArrowUpRight size={14} /></span>
        </span>
      </button>
    </Reveal>
  );
}

export default function Research() {
  return (
    <section id="research" className="sec research">
      <div className="research-light" aria-hidden="true" />
      <div className="wrap">
        <Chapter n="02" label="RESEARCH" title="Publications & ongoing work" />
        <div className="research-head">
          <h2 className="display"><SplitText text="RESEARCH" /><br /><SplitText text="ARCHIVE" className="outline" delay={120} /></h2>
          <Reveal className="research-meta" delay={200}>
            <dl>
              <div><dt>PUBLISHED</dt><dd>{String(papers.length).padStart(2, '0')}</dd></div>
              <div><dt>ONGOING</dt><dd className="ice">{String(ongoing.length).padStart(2, '0')}</dd></div>
            </dl>
            <p>Optimization, explainable and fair ML, and the security of agentic AI. Each file opens a full dossier: abstract, method, findings and limitations.</p>
          </Reveal>
        </div>

        <h3 className="arc-h"><span>PUBLISHED</span>Papers</h3>
        <ol className="archive">{papers.map((p, i) => <Row key={p.id} p={p} i={i} />)}</ol>

        <h3 className="arc-h arc-h--ongoing"><span>IN PROGRESS</span>Ongoing research</h3>
        <ol className="archive archive--ongoing">{ongoing.map((p, i) => <Row key={p.id} p={p} i={i} />)}</ol>
      </div>
    </section>
  );
}
