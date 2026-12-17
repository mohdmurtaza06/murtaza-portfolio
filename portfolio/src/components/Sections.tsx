import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { arsenal, experience, papers, ongoing, projects, profile, cvHref, mailto, socials } from '../data';
import { Chapter, Magnetic, Reveal, SplitText } from './Motion';
import { ArrowUpRight, Copy, Check, Download, Mail, socialIcon } from './Icons';
import Emblem from './Emblem';

/* ── 04 FIELD EXPERIENCE ─────────────────────────────────────────── */
export function Field() {
  return (
    <section id="field" className="sec field">
      <div className="wrap">
        <Chapter n="04" label="EXPERIENCE" title="Internships" />
        <h2 className="display sec-title"><SplitText text="EXPERIENCE" /></h2>
        <ol className="tl">
          {experience.map((e, i) => (
            <Reveal as="li" key={e.org} className={`tl-item ${e.current ? 'is-current' : ''}`} delay={i * 120}>
              <span className="tl-node" aria-hidden="true" />
              <div className="tl-dates">{e.dates}{e.current && <em>CURRENT</em>}</div>
              <div className="tl-body">
                <h3>{e.role}</h3>
                <p className="tl-org">{e.org}{e.place && <span> · {e.place}</span>}</p>
                <p className="tl-sum">{e.summary}</p>
                <ul className="tags">{e.tags.map((t) => <li key={t}>{t}</li>)}</ul>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ── 05 ARSENAL — capability terminal ─────────────────────────────── */
export function Arsenal() {
  const [on, setOn] = useState(0);
  const [hold, setHold] = useState(false);
  const [typed, setTyped] = useState('');
  const ref = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);
  const total = arsenal.reduce((n, g) => n + g.items.length, 0);

  // start once in view; idle auto-cycle through categories unless the visitor is interacting
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: .25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!seen || hold || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => setOn((x) => (x + 1) % arsenal.length), 5200);
    return () => clearInterval(id);
  }, [seen, hold]);
  // command line types itself for each category
  useEffect(() => {
    const cmd = `arsenal --load ${arsenal[on].slug}`;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setTyped(cmd); return; }
    let i = 0;
    setTyped('');
    const id = setInterval(() => { i++; setTyped(cmd.slice(0, i)); if (i >= cmd.length) clearInterval(id); }, 28);
    return () => clearInterval(id);
  }, [on]);

  const g = arsenal[on];
  return (
    <section id="arsenal" ref={ref} className="sec arsenal">
      <div className="wrap">
        <Chapter n="05" label="ARSENAL" title="Technical capability" />
        <div className="ars-head">
          <h2 className="display sec-title"><SplitText text="ARSENAL" /></h2>
          <Reveal as="p" className="ars-lede" delay={150}>{total} tools across {arsenal.length} disciplines, all used in my own work. No ratings — the projects and papers show the depth.</Reveal>
        </div>

        <Reveal className="term" delay={200}>
          <div className="term-bar">
            <span className="term-dots" aria-hidden="true"><i /><i /><i /></span>
            <span className="term-path">mmt@capability:~/arsenal</span>
            <span className="term-status"><i aria-hidden="true" />SYSTEMS NOMINAL</span>
          </div>
          <div className="term-body" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}>
            <nav className="term-index" aria-label="Capability categories" role="tablist">
              {arsenal.map((c, i) => (
                <button key={c.code} role="tab" aria-selected={on === i} aria-controls="term-panel" className={on === i ? 'is-on' : ''} onClick={() => { setOn(i); setHold(true); }} onFocus={() => setHold(true)}>
                  <span className="ti-code">{c.code}</span>
                  <span className="ti-name">{c.group}</span>
                  <span className="ti-count">{String(c.items.length).padStart(2, '0')}</span>
                  <span className="ti-bar" aria-hidden="true"><i style={{ animationDuration: hold ? '0s' : '5.2s' }} key={`${on}-${hold}`} /></span>
                </button>
              ))}
            </nav>
            <div id="term-panel" className="term-panel" role="tabpanel" aria-live="polite">
              <p className="term-cmd"><span className="term-prompt">$</span> {typed}<span className="term-caret" aria-hidden="true" /></p>
              <p className="term-note"><span>// </span>{g.note}</p>
              <ul className="term-grid" key={g.code}>
                {g.items.map(([gl, name], i) => (
                  <li key={name} style={{ '--i': i } as CSSProperties}>
                    <span className="tg-glyph" aria-hidden="true">{gl}</span>
                    <span className="tg-name">{name}</span>
                    <span className="tg-state" aria-hidden="true">ONLINE</span>
                  </li>
                ))}
              </ul>
              <p className="term-foot">{g.code} · {g.items.length} modules loaded · {String(on + 1).padStart(2, '0')}/{String(arsenal.length).padStart(2, '0')}</p>
            </div>
          </div>
        </Reveal>

        {/* full, always-visible index for small screens and scanning */}
        <ul className="ars-all" aria-label="All technologies">
          {arsenal.map((c) => (
            <li key={c.code}><span>{c.group}</span>{c.items.map(([, n]) => n).join(' · ')}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ── 06 ACHIEVEMENTS ─────────────────────────────────────────────── */
export function Achievements() {
  const items = [
    { n: '03', k: 'Published research papers', v: papers.map((p) => p.short).join(' · '), act: () => document.getElementById('research')?.scrollIntoView({ behavior: 'smooth' }) },
    { n: '02', k: 'Internships', v: experience.map((e) => `${e.org} — ${e.role}`).join(' · '), act: () => document.getElementById('field')?.scrollIntoView({ behavior: 'smooth' }) },
    { n: '02', k: 'Ongoing research projects', v: ongoing.map((p) => p.short).join(' · '), act: () => document.getElementById('research')?.scrollIntoView({ behavior: 'smooth' }) },
    { n: '03', k: 'Technical projects', v: projects.map((p) => p.name.replace('Murtaza Labs — ', '')).join(' · '), act: () => document.getElementById('operations')?.scrollIntoView({ behavior: 'smooth' }) },
  ];
  return (
    <section id="achievements" className="sec achievements">
      <div className="wrap">
        <Chapter n="06" label="ACHIEVEMENTS" title="Milestones" />
        <h2 className="display sec-title"><SplitText text="MILESTONES" /></h2>
        <ul className="ach">
          {items.map((a, i) => (
            <Reveal as="li" key={a.k} delay={i * 80}>
              <button onClick={a.act}>
                <span className="ach-n">{a.n}</span>
                <span className="ach-k">{a.k}</span>
                <span className="ach-v">{a.v}</span>
                <ArrowUpRight size={16} />
              </button>
            </Reveal>
          ))}
        </ul>
        <p className="ach-note">Listed only where it can be verified: publication records, employer details provided by me, and public repositories.</p>
      </div>
    </section>
  );
}

/* ── PERSONNEL FILE (CV) ─────────────────────────────────────────── */
export function Personnel() {
  const has = !!profile.resumeUrl;
  return (
    <section id="personnel" className="sec personnel">
      <div className="wrap">
        <Chapter n="CV" label="RÉSUMÉ" title="Curriculum vitae" />
        <div className="pf">
          <div className="pf-side">
            <h2 className="display sec-title"><SplitText text="RÉSUMÉ" /></h2>
            <p className="pf-lede">{has ? 'The complete CV, viewable here and as a PDF download.' : 'A summary is below. The full CV PDF is available on request.'}</p>
            <div className="pf-actions">
              {has ? (
                <>
                  <a href={profile.resumeUrl!} download className="btn btn--ice"><Download size={16} /><span>Download CV (PDF)</span></a>
                  <a href={profile.resumeUrl!} target="_blank" rel="noopener noreferrer" className="btn btn--line"><span>Open in new tab</span><ArrowUpRight size={14} /></a>
                </>
              ) : (
                <a href={cvHref()} className="btn btn--ice"><Mail size={16} /><span>Request CV by email</span></a>
              )}
            </div>
          </div>
          <div className="pf-doc">
            <div className="pf-doc-bar"><span><Emblem size={14} /> FILE · MMT / CV</span><span className={has ? 'ice' : 'warn'}>● {has ? 'AVAILABLE' : 'PENDING UPLOAD'}</span></div>
            {has ? (
              <iframe src={profile.resumeUrl!} title="Curriculum vitae of Mohammed Murtaza" className="pf-frame" loading="lazy" />
            ) : (
              <div className="pf-preview">
                <div><h4>EDUCATION</h4><p><b>B.Tech, Computer Science and Engineering</b> — MJCET, Osmania University · Expected 2028</p></div>
                <div><h4>PUBLICATIONS</h4><ul>{papers.map((p) => <li key={p.id}><b>{p.short}</b>{p.venue ? ` — ${p.venue.replace(/ \(.*\)/, '')}` : ' — publication link pending'}</li>)}</ul></div>
                <div><h4>EXPERIENCE</h4><ul>{experience.map((e) => <li key={e.org}><b>{e.role}</b> — {e.org} · {e.dates}</li>)}</ul></div>
                <div><h4>PROJECTS</h4><p>{projects.map((p) => p.name.replace('Murtaza Labs — ', '')).join(' · ')}</p></div>
                <p className="pf-note">SUMMARY FROM THIS SITE · FULL CV PDF ON REQUEST UNTIL UPLOADED</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── 07 TRANSMISSION ─────────────────────────────────────────────── */
export function Transmission() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(profile.email); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch { /* mailto still works */ }
  };
  return (
    <section id="transmission" className="sec transmission">
      <div className="wrap">
        <Chapter n="08" label="CONTACT" title="Get in touch" />
        <div className="tx">
          <div>
            <h2 className="display tx-title"><SplitText text="LET’S" /><br /><SplitText text="CONNECT." className="ice" delay={120} /></h2>
            <p className="tx-lede">Research collaboration, internships, or a question about my work.</p>
          </div>
          <div className="tx-panel">
            <p className="tx-k">EMAIL</p>
            <div className="tx-mail">
              <a href={mailto()} className="tx-mail-link">{profile.email}</a>
              <button className="ico" onClick={copy} aria-label="Copy email address">{copied ? <Check size={15} /> : <Copy size={15} />}</button>
              <span className="sr-only" aria-live="polite">{copied ? 'Email copied' : ''}</span>
            </div>
            <div className="tx-actions">
              <Magnetic strength={0.2}><a href={mailto()} className="btn btn--ice"><Mail size={16} /><span>Email Me</span></a></Magnetic>
              <a href={cvHref()} className="btn btn--line" {...(profile.resumeUrl ? { download: '' } : {})}><Download size={16} /><span>{profile.resumeUrl ? 'Download CV' : 'Request CV'}</span></a>
            </div>
            <ul className="tx-social">
              {socials.map((s) => {
                const Icon = socialIcon[s.id];
                return (
                  <li key={s.id}>
                    <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={`${s.label} (opens in a new tab)`}>
                      <Icon size={18} /><span>{s.label}</span><em>{s.handle}</em><ArrowUpRight size={14} />
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
      <footer className="foot">
        <div className="foot-row wrap">
          <span className="foot-mark"><Emblem size={20} /> {profile.fullName}</span>
          <span>© {new Date().getFullYear()} · Hyderabad, India</span>
          <a href="#home">RETURN TO OPENING ↑</a>
        </div>
      </footer>
    </section>
  );
}
