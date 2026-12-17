import { useEffect, useState } from 'react';

/** Minimal hash router for detail dossiers: #/research/<id> and #/operations/<id>.
 *  Section anchors (#research, #identity…) are left to the browser. Refresh-safe and back-button aware. */
export type Route = { kind: 'research' | 'operations'; id: string } | null;

function parse(): Route {
  const m = window.location.hash.match(/^#\/(research|operations)\/([\w-]+)$/);
  return m ? { kind: m[1] as 'research' | 'operations', id: m[2] } : null;
}

export function useRoute() {
  const [route, setRoute] = useState<Route>(() => (typeof window === 'undefined' ? null : parse()));
  useEffect(() => {
    const on = () => setRoute(parse());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}

export const dossierHref = (kind: 'research' | 'operations', id: string) => `#/${kind}/${id}`;

/** Close a dossier: go back if we came from inside the site, else return to its section. */
export function closeDossier(section: string) {
  if (history.state?.fromSite) history.back();
  else {
    history.replaceState(null, '', `#${section}`);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    document.getElementById(section)?.scrollIntoView();
  }
}

export function openDossier(kind: 'research' | 'operations', id: string) {
  history.pushState({ fromSite: true }, '', dossierHref(kind, id));
  window.dispatchEvent(new HashChangeEvent('hashchange'));
}
