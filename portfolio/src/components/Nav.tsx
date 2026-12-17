import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { nav, topNav, cvHref, profile } from '../data';
import { useActiveSection } from '../hooks';
import Emblem from './Emblem';

const ids = ['home', 'board', ...nav.map((n) => n.id), 'personnel'];

/** Fixed navigation. The insignia is the command control: a context-aware panel that can
 *  replay the opening scene, open the personnel file, or reveal the full mission index. */
export default function Nav({ ready, onReplay }: { ready: boolean; onReplay: () => void }) {
  const active = useActiveSection(ids);
  const [cmd, setCmd] = useState(false);
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const on = () => setSolid(window.scrollY > 40);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  useEffect(() => {
    document.body.style.overflow = cmd ? 'hidden' : '';
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setCmd(false);
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [cmd]);

  const go = (id: string) => {
    setCmd(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };
  const atHome = active === 'home' || active === '';
  const atIdentity = active === 'identity';

  return (
    <header className={`nav ${ready ? 'is-ready' : ''} ${solid ? 'is-solid' : ''}`}>
      <div className="nav-frame nav-frame--l">
        <button className="nav-insignia" onClick={() => setCmd(true)} aria-haspopup="dialog" aria-expanded={cmd} aria-label="Open menu" data-cursor="MENU">
          <Emblem size={40} className="nav-emblem" />
        </button>
      </div>

      <nav className="nav-links" aria-label="Primary">
        {topNav.map((n) => {
          const on = active === n.id || (n.id === 'home' && (active === 'board' || active === ''));
          return (
            <a key={n.id} href={`#${n.id}`} className={on ? 'is-active' : ''} aria-current={on ? 'true' : undefined}>{n.label.toUpperCase()}</a>
          );
        })}
      </nav>

      <div className="nav-frame nav-frame--r">
        <span className="nav-online"><i aria-hidden="true" />ONLINE</span>
      </div>

      <button className="nav-burger" aria-label="Open mission index" onClick={() => setCmd(true)}><i /><i /></button>

      {cmd && createPortal(
        <div className="cmd" role="dialog" aria-modal="true" aria-label="Command panel" onClick={() => setCmd(false)}>
          <div className="cmd-inner" onClick={(e) => e.stopPropagation()}>
            <div className="cmd-head">
              <Emblem size={44} draw />
              <div>
                <p className="cmd-k">COMMAND · {atHome ? 'OPENING SCENE' : (nav.find((n) => n.id === active)?.label ?? 'RÉSUMÉ').toUpperCase()}</p>
                <p className="cmd-name">{profile.fullName}</p>
              </div>
              <button className="cmd-close" onClick={() => setCmd(false)} aria-label="Close command panel">CLOSE ✕</button>
            </div>

            <div className="cmd-actions">
              <button className={`cmd-act ${atHome ? 'is-suggested' : ''}`} onClick={() => { setCmd(false); onReplay(); }}>
                <span>A</span>Return to the opening scene
              </button>
              <button className={`cmd-act ${!atIdentity && !atHome ? 'is-suggested' : ''}`} onClick={() => go('identity')}>
                <span>B</span>Open personnel file
              </button>
              <a className="cmd-act" href={cvHref()} {...(profile.resumeUrl ? { download: '' } : {})}>
                <span>C</span>{profile.resumeUrl ? 'Download CV' : 'Request CV by email'}
              </a>
            </div>

            <p className="cmd-k cmd-k--idx">MISSION INDEX</p>
            <nav className="cmd-index" aria-label="Mission index">
              {nav.map((n, i) => (
                <a key={n.id} href={`#${n.id}`} onClick={() => setCmd(false)} className={active === n.id ? 'is-active' : ''} style={{ animationDelay: `${120 + i * 55}ms` }}>
                  <span className="ci-n">{n.n}</span>
                  <span className="ci-l">{n.label}</span>
                </a>
              ))}
              <a href="#personnel" onClick={() => setCmd(false)} style={{ animationDelay: `${120 + nav.length * 55}ms` }}>
                <span className="ci-n">CV</span><span className="ci-l">Résumé</span>
              </a>
            </nav>
          </div>
        </div>,
        document.body,
      )}
    </header>
  );
}
