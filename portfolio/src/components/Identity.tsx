import { useMemo, useRef, type CSSProperties } from 'react';
import { education, interests, profile } from '../data';
import { Chapter, Reveal, SplitText } from './Motion';
import { useReveal, useScrollVar } from '../hooks';

/** Generated identity print — an abstract mark instead of a photograph. */
function Print() {
  const ref = useReveal<HTMLDivElement>(0.3);
  const paths = useMemo(() => {
    const out: string[] = [];
    for (let k = 0; k < 22; k++) {
      const r = 10 + k * 7.2, pts: string[] = [];
      for (let a = 0.35 + (k % 3) * 0.12; a <= Math.PI * 2 - 0.4 - (k % 4) * 0.1; a += 0.06) {
        const wob = Math.sin(a * 3 + k * 0.7) * (1.5 + k * 0.12) + Math.sin(a * 7 - k) * 0.9;
        pts.push(`${(170 + Math.cos(a) * (r + wob) * 0.86).toFixed(1)},${(200 + Math.sin(a) * (r + wob) * 1.08).toFixed(1)}`);
      }
      out.push('M' + pts.join(' L'));
    }
    return out;
  }, []);
  return (
    <div ref={ref} className="print" aria-hidden="true">
      <svg viewBox="0 0 340 400">
        {paths.map((d, i) => <path key={i} d={d} style={{ '--d': `${i * 45}ms` } as CSSProperties} className={i === 9 ? 'hot' : ''} />)}
        <line x1="0" y1="200" x2="340" y2="200" className="scanline" />
      </svg>
      <span className="print-tag">ID-PRINT / MMT-28</span>
    </div>
  );
}

const fields: [string, string][] = [
  ['NAME', profile.fullName],
  ['PROGRAMME', education.degree],
  ['INSTITUTION', education.school],
  ['UNIVERSITY', education.university],
  ['STAGE', education.stage],
];

export default function Identity() {
  const sec = useRef<HTMLElement>(null);
  useScrollVar(sec);
  const fileRef = useReveal<HTMLDListElement>(0.3);
  return (
    <section id="identity" ref={sec} className="sec identity">
      <div className="wrap">
        <Chapter n="01" label="PERSONNEL FILE" title="About" />
        <div className="id-top">
          <h2 className="display id-title" aria-label="Personnel file">
            <span className="parallax" style={{ '--k': -50 } as CSSProperties}>PERSONNEL</span>
            <span className="parallax outline" style={{ '--k': 40 } as CSSProperties}>FILE</span>
          </h2>
          <Print />
        </div>

        <div className="id-grid">
          <div className="id-statement">
            <SplitText as="p" className="serif-lg" stagger={26}
              text="I work where intelligent systems meet questions of trust — how a model reaches its decision, how stable it is, and how it behaves when someone tries to break it." />
            <div className="id-body">
              <Reveal as="p" delay={150}>
                I&apos;m a third-year Computer Science and Engineering student at MJCET, Osmania University. Much of my AI work
                so far has been research: three published papers, each asking a measurable question rather than chasing a
                headline number — when optimizers fail as problems become ill-conditioned, how a credit model can be
                explained and audited for fairness, and how multi-agent LLM systems can contain a compromised agent and
                still recover.
              </Reveal>
              <Reveal as="p" delay={250}>
                I pair that with building. NIFTY Intelligence runs a scheduled prediction pipeline that logs and later
                verifies its own forecasts; my APT29 benchmark is packaged with tests and reproducible conditions. I care
                about results that can be checked.
              </Reveal>
              <Reveal as="p" delay={350}>
                My current work moves toward agentic and security-critical AI: reliability of LLM agents in security
                operations, and ranking adversary techniques from attack sequences. The aim is to contribute research that
                holds up, and to turn it into systems people can actually use.
              </Reveal>
            </div>
          </div>

          <aside className="file" aria-label="Personnel record">
            <div className="file-head"><span>RECORD · MMT</span><span className="ice">● ACTIVE</span></div>
            <dl ref={fileRef} className="file-list">
              {fields.map(([k, v], i) => (
                <div key={k} style={{ '--d': `${200 + i * 110}ms` } as CSSProperties}>
                  <dt>{k}</dt>
                  <dd><span className="redact" aria-hidden="true" />{v}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>

        <Reveal className="id-interests">
          <h3 className="mini-h">Areas of research, practice and interest</h3>
          <ul>{interests.map((t) => <li key={t}>{t}</li>)}</ul>
        </Reveal>
      </div>
    </section>
  );
}
