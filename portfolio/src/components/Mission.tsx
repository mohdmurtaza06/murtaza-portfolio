import { mission } from '../data';
import { Chapter, Reveal, SplitText } from './Motion';

export default function Mission() {
  return (
    <section id="mission" className="sec mission">
      <div className="mission-beam" aria-hidden="true" />
      <div className="wrap">
        <Chapter n="07" label="MY MISSION" title="Direction" />
        <h2 className="mission-line">
          <SplitText text={mission.line[0]} stagger={50} />
          <br />
          <SplitText text={mission.line[1]} className="mission-accent" delay={250} stagger={50} />
        </h2>
        <ol className="mission-pillars">
          {mission.pillars.map(([k, v], i) => (
            <Reveal as="li" key={k} delay={i * 120}>
              <span className="mp-n">0{i + 1}</span>
              <h3>{k}</h3>
              <p>{v}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
