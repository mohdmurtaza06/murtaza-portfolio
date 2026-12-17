import { lazy, Suspense, useEffect, useRef, useState, type CSSProperties } from 'react';
import { profile, papers, socials, mission, mailto } from '../data';
import { openDossier } from '../router';
import { Magnetic } from './Motion';
import Emblem from './Emblem';
import { Mail, socialIcon } from './Icons';
import { usePrefersReducedMotion } from '../hooks';

const CityScene = lazy(() => import('../scene/CityScene'));

function pickMode(): 'cinematic' | 'static' {
  if (typeof window === 'undefined') return 'static';
  const forced = new URLSearchParams(window.location.search).get('scene');
  if (forced === 'cinematic' || forced === 'static') return forced;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = window.matchMedia('(max-width: 800px)').matches;
  const weak = ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) < 4 || (navigator.hardwareConcurrency ?? 8) < 4;
  return reduced || small || weak ? 'static' : 'cinematic';
}

const SCAN = [
  ['SUBJECT', profile.fullName.toUpperCase()],
  ['DESIGNATION', 'CSE STUDENT · MJCET'],
  ['PROFILE', 'AI/ML RESEARCHER'],
  ['FILES', '3 PAPERS · 2 ACTIVE'],
];

/* Tech stack shown as a refined monochrome glyph grid; hover names the tool. */
const STACK: [string, string][] = [
  ['Py', 'Python'], ['Jv', 'Java'], ['C', 'C'], ['JS', 'JavaScript'], ['SQL', 'SQL'],
  ['ML', 'Machine Learning'], ['DL', 'Deep Learning'], ['SK', 'Scikit-learn'], ['NP', 'NumPy'], ['HF', 'Hugging Face'],
  ['LLM', 'LLMs & Generative AI'], ['Re', 'React'], ['Nd', 'Node.js'], ['API', 'FastAPI'], ['</>', 'HTML / CSS'],
  ['My', 'MySQL'], ['Mg', 'MongoDB'], ['AWS', 'AWS'], ['GC', 'Google Cloud'], ['Git', 'Git & GitHub'],
  ['Jp', 'Jupyter Notebook'], ['▲', 'Vercel'],
];

const Ico = {
  cap: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 9l10-5 10 5-10 5z" /><path d="M6 11v5c3 2 9 2 12 0v-5" /></svg>,
  pin: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></svg>,
  cal: <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>,
  bars: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20V12M12 20V5M19 20v-9" /></svg>,
  code: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5" /></svg>,
  trophy: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v5a5 5 0 0 1-10 0z" /><path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3M12 14v4M8 21h8" /></svg>,
};

export default function Hero({ onReady, replay }: { onReady: () => void; replay: number }) {
  const [mode] = useState(pickMode);
  const [startAt, setStartAt] = useState(() => {
    try { return sessionStorage.getItem('mm-intro') ? 4.4 : 0; } catch { return 0; }
  });
  const [stage, setStage] = useState(mode === 'static' ? 10 : 0);
  const [skip, setSkip] = useState(false);
  const [key, setKey] = useState(0);
  const [tool, setTool] = useState('');
  const sec = useRef<HTMLElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (!replay) return;
    requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }));
    if (mode === 'cinematic') { setSkip(false); setStartAt(0); setStage(0); setKey((k) => k + 1); }
  }, [replay, mode]);

  useEffect(() => {
    if (stage >= 10) {
      onReady();
      try { sessionStorage.setItem('mm-intro', '1'); } catch { /* private mode */ }
    }
  }, [stage, onReady]);

  useEffect(() => {
    if (stage >= 10) return;
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape' || e.key === 'Enter') setSkip(true); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [stage]);

  useEffect(() => {
    const el = sec.current;
    if (!el || reduced) return;
    let raf = 0, tx = 0, ty = 0, x = 0, y = 0, sc = 0;
    const move = (e: PointerEvent) => { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; };
    const scroll = () => { sc = Math.min(scrollY / innerHeight, 1); };
    const loop = () => {
      x += (tx - x) * .05; y += (ty - y) * .05;
      el.style.setProperty('--mx', x.toFixed(4));
      el.style.setProperty('--my', y.toFixed(4));
      el.style.setProperty('--sc', sc.toFixed(4));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('scroll', scroll, { passive: true });
    return () => { cancelAnimationFrame(raf); window.removeEventListener('pointermove', move); window.removeEventListener('scroll', scroll); };
  }, [reduced]);

  const s = (n: number) => (stage >= n ? 'on' : '');
  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  const published = papers.filter((p) => p.status === 'Published' || p.status === 'Accepted').length;

  return (
    <section id="home" ref={sec} className={`hero hero--${mode} st-${stage}`} aria-label="Opening scene">

      {/* photographic plate (from the reference) with live light on top */}
      <div className={`hero-stage st-${stage}`} aria-hidden="true">
        <div className="hero-push">
          <picture>
            <source media="(max-width: 760px)" srcSet="/img/hero-plate-m.webp" />
            <img className="hero-photo" src="/img/hero-plate.webp" alt="" width={2675} height={1505} decoding="async" fetchPriority="high" />
          </picture>
          <span className="fx fx-beam" />
          <span className="fx fx-screens" />
          {[[51.7, 18.2], [55.1, 39.8], [83.6, 29.6], [89.2, 41.3], [47.4, 57.8], [62.2, 60.5]].map(([x, y], i) => (
            <span key={i} className="fx fx-light" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${i * 1.7}s` } as CSSProperties} />
          ))}
          <div className={`scan ${s(7)}`}>
            <span className="scan-box"><i /><i /><i /><i /><b /></span>
            <dl className="scan-read">
              {SCAN.map(([k, v], i) => (
                <div key={k} style={{ '--i': i } as CSSProperties}><dt>{k}</dt><dd>{v}</dd></div>
              ))}
              <div className="scan-ok" style={{ '--i': SCAN.length } as CSSProperties}><dt>MATCH</dt><dd>IDENTITY CONFIRMED</dd></div>
            </dl>
          </div>
        </div>
      </div>
      <div className="hero-rain">
        <Suspense fallback={null}>
          <CityScene key={key} mode={mode} skip={skip} startAt={startAt} onStage={setStage} />
        </Suspense>
      </div>
      <div className="hero-shade" aria-hidden="true" />

      <div className={`intro-mark ${stage >= 1 && stage < 3 ? 'is-on' : ''} ${stage >= 3 ? 'is-gone' : ''}`} aria-hidden="true">
        <Emblem size={84} draw />
      </div>
      <div className={`bars ${s(4)}`} aria-hidden="true"><i /><i /></div>

      <p className={`hero-quote ${s(9)}`}>&ldquo;{profile.quote}&rdquo;<span aria-hidden="true" /></p>

      <div className="hero-content">
        <p className={`hero-kicker ${s(8)}`}>
          <span className="dim" aria-hidden="true">//</span>
          {profile.roles.map((r, i) => <span key={r}>{i > 0 && <i aria-hidden="true">·</i>}{r}</span>)}
        </p>
        <h1 className={`hero-name ${s(8)}`} aria-label={profile.name}>
          {profile.heroName.map((word, wi) => (
            <span className="hn-row" key={word} aria-hidden="true">
              {word.split('').map((ch, ci) => (
                <span className="hn-ch" key={ci} style={{ '--i': wi * 6 + ci } as CSSProperties}>{ch}</span>
              ))}
              {wi === 1 && <span className="hn-rule" />}
            </span>
          ))}
        </h1>
        <p className={`hero-summary ${s(9)}`}>{profile.summary}</p>
        <div className={`hero-actions ${s(10)}`}>
          <Magnetic>
            <a href="#board" className="cut-btn" data-cursor="OPEN"><span>Explore my work</span><b aria-hidden="true">→</b></a>
          </Magnetic>
        </div>
      </div>

      {/* reference panels */}
      <div className={`hp-row ${s(10)}`}>
        <section className="hp hp--stats" aria-label="Quick stats" style={{ '--i': 0 } as CSSProperties}>
          <h2 className="hp-h">{Ico.bars}Quick stats</h2>
          <ul className="hp-stats">
            {profile.stats.map(([t, k]) => <li key={t}>{Ico[k as 'cap']}<span>{t}</span></li>)}
          </ul>
        </section>

        <section className="hp hp--stack" aria-label="Tech stack" style={{ '--i': 1 } as CSSProperties}>
          <h2 className="hp-h">{Ico.code}Tech stack<span className="hp-tool" aria-live="polite">{tool}</span></h2>
          <ul className="hp-glyphs" onMouseLeave={() => setTool('')}>
            {STACK.map(([g, n]) => (
              <li key={n}>
                <button onMouseEnter={() => setTool(n)} onFocus={() => setTool(n)} onClick={() => go('arsenal')} aria-label={n} title={n}>{g}</button>
              </li>
            ))}
          </ul>
        </section>

        <section className="hp hp--research" aria-label="Research highlights" style={{ '--i': 2 } as CSSProperties}>
          <h2 className="hp-h">{Ico.trophy}Research highlights</h2>
          <ol className="hp-tl">
            <li><button onClick={() => go('research')}>{published} Published Research Papers</button></li>
            <li><button onClick={() => openDossier('research', 'recovery-aware-containment')}>DASA&rsquo;26 — Accepted</button></li>
            <li><button onClick={() => openDossier('research', 'apt29-next-technique')}>APT29 Analysis — Benchmark</button></li>
          </ol>
        </section>
      </div>

      <div className={`hero-foot ${s(10)}`}>
        <button className="hf-mission" onClick={() => go('mission')}>
          <span className="hf-mission-h">{mission.title}</span>
          <span className="hf-mission-t">{mission.line[0]}<br />{mission.line[1]}</span>
        </button>
        <div className="hf-connect">
          <a href="#transmission" className="cut-btn cut-btn--sm"><span>Let&rsquo;s connect</span><b aria-hidden="true">→</b></a>
          <ul>
            {socials.map((so) => {
              const I = socialIcon[so.id];
              return <li key={so.id}><a href={so.href} target="_blank" rel="noopener noreferrer" aria-label={`${so.label} (opens in a new tab)`}><I size={20} /></a></li>;
            })}
            <li><a href={mailto()} aria-label="Email Mohammed"><Mail size={20} /></a></li>
          </ul>
        </div>
      </div>

      {stage < 10 && (
        <button className="skip-intro" onClick={() => setSkip(true)}>SKIP INTRO <span aria-hidden="true">→</span></button>
      )}
    </section>
  );
}
