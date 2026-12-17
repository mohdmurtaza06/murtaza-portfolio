import { useCallback, useState } from 'react';
import Cursor from './components/Cursor';
import GoldDust from './components/GoldDust';
import Nav from './components/Nav';
import Hero from './components/Hero';
import Board from './components/Board';
import Identity from './components/Identity';
import Research from './components/Research';
import Operations from './components/Operations';
import Dossier from './components/Dossier';
import Mission from './components/Mission';
import { Field, Arsenal, Achievements, Personnel, Transmission } from './components/Sections';
import { useRoute } from './router';

export default function App() {
  const [ready, setReady] = useState(false);
  const [replay, setReplay] = useState(0);
  const done = useCallback(() => setReady(true), []);
  const route = useRoute();
  return (
    <>
      <a href="#identity" className="skip">Skip to content</a>
      <div className="grain" aria-hidden="true" />
      <div className="atmos" aria-hidden="true" />
      <GoldDust />
      <Cursor />
      <Nav ready={ready} onReplay={() => setReplay((r) => r + 1)} />
      <main aria-hidden={route ? true : undefined}>
        <Hero onReady={done} replay={replay} />
        <Board />
        <Identity />
        <Research />
        <Operations />
        <Field />
        <Arsenal />
        <Achievements />
        <Personnel />
        <Mission />
        <Transmission />
      </main>
      <Dossier route={route} />
    </>
  );
}
