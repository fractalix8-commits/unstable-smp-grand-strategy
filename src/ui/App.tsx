import { useMemo, useState } from 'react';
import { createInitialState } from '../engine/initialState';
import { reduceGame } from '../engine/reducer';
import { getDisclosedLore } from '../lore/records';

export default function App() {
  const [state, setState] = useState(() => createInitialState());
  const lore = useMemo(() => getDisclosedLore(1), []);
  return <main className="shell">
    <header className="topbar"><div><div className="eyebrow">ALTERNATE HISTORY SIMULATOR</div><h1>UNSTABLE <span>UNIVERSE</span></h1></div><div className="status"><i/> LOCAL PROTOTYPE</div></header>
    <section className="hero"><div className="eyebrow">CAMPAIGN 001 · EXPLOIT ARC</div><h2>A world on the edge<br/>of a different future.</h2><p>Begin at the opening of the story. Your decisions will create a separate timeline; canonical history remains untouched.</p><div className="actions"><button className="primary" onClick={() => setState(s => reduceGame(s, {type:'ADVANCE_TICK'}))}>Advance day <span>→</span></button><button onClick={() => setState(createInitialState())}>Restart save</button></div></section>
    <section className="metrics">
      <article><label>DAY</label><strong>{String(state.day).padStart(3,'0')}</strong><small>Simulation time</small></article>
      <article><label>STABILITY</label><strong>{state.stability}<em>/100</em></strong><small>World stability</small></article>
      <article><label>TREASURY</label><strong>{state.treasury}</strong><small>Abstract credits</small></article>
      <article><label>PUBLIC TRUST</label><strong>{state.publicTrust}<em>/100</em></strong><small>Public confidence</small></article>
    </section>
    <section className="columns">
      <article className="panel"><div className="panel-head"><div><div className="eyebrow">WORLD CHRONICLE</div><h3>Recent events</h3></div><span className="counter">{state.events.length} EVENTS</span></div>
        <div className="timeline">{[...state.events].reverse().map(e => <div className="event" key={e.id}><div className="dot"/><div><small>DAY {e.tick + 1}</small><h4>{e.title}</h4><p>{e.description}</p></div></div>)}</div>
      </article>
      <article className="panel"><div className="eyebrow">CANON REGISTRY</div><h3>Known at the start</h3><p className="muted">Only information disclosed by the opening episode is shown here.</p>
        {lore.map(r => <div className="lore" key={r.id}><span className={`tag ${r.evidence.toLowerCase().replace('_','-')}`}>{r.evidence}</span><p>{r.claim}</p><small>{r.sourceLabel}</small></div>)}
      </article>
    </section>
    <footer>BUILD 0.1.0 · SEED {state.seed} · CANON AND SIMULATION ARE SEPARATE</footer>
  </main>;
}