import { useMemo, useState } from 'react';
import { ITEM_CATALOG } from '../economy/catalog';
import { calculateNetWorthTP, valueCurrency, valueGoods } from '../economy/valuation';
import { createInitialState } from '../engine/initialState';
import { getItemPriceChange, getPublicTrustLabel, getStabilityLabel, reduceGame } from '../engine/reducer';
import { getDisclosedLore } from '../lore/records';
import { advanceWorldAutonomy, createOpeningWorld, createWorldFaction, respondToDiplomaticProposal } from '../engine/world';

export default function App() {
  const [state, setState] = useState(() => createInitialState());
  const [world, setWorld] = useState(() => createOpeningWorld());
  const [factionName, setFactionName] = useState('');
  const [factionLeader, setFactionLeader] = useState('spoke');
  const lore = useMemo(() => getDisclosedLore(1), []);
  const trustLabel = getPublicTrustLabel(state.publicTrust);
  const trustPosition = `${(state.publicTrust + 100) / 2}%`;
  const currencyTP = valueCurrency(state.currencyPurse);
  const goodsTP = valueGoods(state.goodsInventory, state.itemMarketPrices);
  const netWorthTP = calculateNetWorthTP(state.goodsInventory, state.currencyPurse, state.itemMarketPrices);

  return <main className="shell">
    <header className="topbar"><div><div className="eyebrow">ALTERNATE HISTORY SIMULATOR</div><h1>UNSTABLE <span>UNIVERSE</span></h1></div><div className="status"><i/> LOCAL PROTOTYPE</div></header>
    <section className="hero"><div className="eyebrow">CAMPAIGN 001 · EXPLOIT ARC</div><h2>A world on the edge<br/>of a different future.</h2><p>Begin at the opening of the story. Your decisions will create a separate timeline; canonical history remains untouched.</p><div className="actions"><button className="primary" onClick={() => { setState(s => reduceGame(s, {type:'ADVANCE_TICK'})); setWorld(w => advanceWorldAutonomy(w)); }}>Advance day <span>→</span></button><button onClick={() => { setState(createInitialState()); setWorld(createOpeningWorld()); }}>Restart save</button></div></section>
    <section className="metrics">
      <article><label>DAY</label><strong>{String(state.day).padStart(3,'0')}</strong><small>Simulation time</small></article>
      <article><label>WORLD STABILITY</label><strong className="qualitative">{getStabilityLabel(state.stability)}</strong><small>Overall condition</small></article>
      <article><label>PUBLIC TRUST</label><strong className="qualitative">{trustLabel}</strong><div className="trust-track" role="img" aria-label={`Public sentiment: ${trustLabel}`}><div className="trust-center"/><div className="trust-marker" style={{ left: trustPosition }}/></div><small>Hostile below neutral · supportive above</small></article>
      <article><label>CURRENCY WALLET</label><strong className="qualitative">{currencyTP.toLocaleString()} TP</strong><small>{state.currencyPurse.diamond ?? 0} diamond notes · {state.currencyPurse.coal ?? 0} coal coins</small></article>
    </section>
    <section className="columns">
      <article className="panel"><div className="panel-head"><div><div className="eyebrow">WORLD CHRONICLE</div><h3>Recent events</h3></div><span className="counter">{state.events.length} EVENTS</span></div>
        <div className="timeline">{[...state.events].reverse().map(event => <div className="event" key={event.id}><div className="dot"/><div><small>DAY {event.tick + 1}</small><h4>{event.title}</h4><p>{event.description}</p></div></div>)}</div>
      </article>
      <article className="panel"><div className="panel-head"><div><div className="eyebrow">UNIVERSAL EXCHANGE</div><h3>All registered item values</h3></div><span className="counter">DAILY MARKET</span></div>
        <p className="muted">Every registered item has a TP market quote. Your goods use fluctuating market value; coal coins and diamond notes use fixed face value.</p>
        <div className="economy-summary"><div><small>GOODS VALUE</small><strong>{goodsTP.toLocaleString()} TP</strong></div><div><small>TOTAL NET WORTH</small><strong>{netWorthTP.toLocaleString()} TP</strong></div></div>
        <div className="mineral-list">{ITEM_CATALOG.map(item => {
          const change = getItemPriceChange(state, item.id);
          const quantity = state.goodsInventory[item.id] ?? 0;
          const isCurrency = item.denominationTP !== undefined;
          return <div className="mineral-row" key={item.id}>
            <div><strong>{item.name}{isCurrency ? ' · currency denomination' : ''}</strong><small>{quantity} held as goods{isCurrency ? ` · face value ${item.denominationTP} TP` : ''}</small></div>
            <div className="mineral-quote"><strong>{state.itemMarketPrices[item.id]} <small>TP / item</small></strong><small className={change > 0 ? 'up' : change < 0 ? 'down' : ''}>{change > 0 ? '+' : ''}{change === 0 ? 'No change' : change + ' today'}</small></div>
          </div>;
        })}</div>
      </article>
      <article className="panel"><div className="eyebrow">CANON REGISTRY</div><h3>Known at the start</h3><p className="muted">Only information disclosed by the opening episode is shown here. The alternate timeline may diverge freely.</p>
        {lore.map(record => <div className="lore" key={record.id}><span className={`tag ${record.evidence.toLowerCase().replace('_','-')}`}>{record.evidence}</span><p>{record.claim}</p><small>{record.sourceLabel}</small></div>)}
      </article>
      <article className="panel"><div className="panel-head"><div><div className="eyebrow">AUTONOMOUS WORLD</div><h3>Opening characters</h3></div><span className="counter">TICK {world.tick}</span></div>
        <p className="muted">These are real character references from a community-maintained opening-episode recap. Their personality baselines are provisional simulation values, not asserted canon.</p>
        {Object.values(world.characters).map(actor => <div className="lore" key={actor.id}>
          <span className="tag community-report">{actor.evidence}</span><p><strong>{actor.displayName}</strong> · {actor.factionId ? world.factions[actor.factionId]?.displayName : 'Unaffiliated'}</p>
          <small>{actor.personalityConfidence.replaceAll('_',' ').toLowerCase()} · influence {actor.influence} · personal stability {actor.personalStability}</small>
        </div>)}
        <p className="muted">Confirmed starting factions: {Object.keys(world.factions).length}. No organization is invented just to fill the map.</p>
        <div className="faction-create">
          <label htmlFor="faction-name">CREATE AN ALTERNATE-HISTORY FACTION</label>
          <input id="faction-name" value={factionName} onChange={event => setFactionName(event.target.value)} placeholder="Organisation name" maxLength={50}/>
          <select value={factionLeader} onChange={event => setFactionLeader(event.target.value)}>
            {Object.values(world.characters).map(actor => <option key={actor.id} value={actor.id}>{actor.displayName}</option>)}
          </select>
          <button disabled={!factionName.trim()} onClick={() => {
            const id = `player-faction-${Object.keys(world.factions).length + 1}`;
            setWorld(current => createWorldFaction(current, {
              id, displayName: factionName.trim(), leaderCharacterId: factionLeader,
              objectives: ['Player-defined political objectives'], influence: 1, stability: 50
            }));
            setFactionName('');
          }}>Establish faction</button>
        </div>
        {Object.values(world.factions).map(faction => <div className="lore" key={faction.id}>
          <p><strong>{faction.displayName}</strong> · led by {world.characters[faction.leaderCharacterId]?.displayName}</p>
          <small>{faction.memberCharacterIds.length} members · stability {faction.stability} · influence {faction.influence}</small>
        </div>)}
      </article>
      <article className="panel"><div className="panel-head"><div><div className="eyebrow">AUTONOMOUS DECISIONS</div><h3>Political activity</h3></div><span className="counter">{world.proposals.filter(p => p.status === 'pending').length} PENDING</span></div>
        {world.decisions.length === 0 ? <p className="muted">Advance time to let characters make independent decisions.</p> : world.decisions.map(decision => <div className="lore" key={decision.actorId}>
          <p><strong>{world.characters[decision.actorId]?.displayName}</strong> · {decision.action.replaceAll('_',' ')}</p><small>{decision.reason}</small>
        </div>)}
        {world.proposals.filter(p => p.status === 'pending').map(proposal => <div className="lore" key={proposal.id}>
          <span className="tag">PENDING DIPLOMACY</span><p>{world.characters[proposal.fromCharacterId]?.displayName} proposes an alliance with {world.characters[proposal.toCharacterId]?.displayName}.</p><small>Waiting for a response · Day {proposal.createdTick + 1}</small>
          <div className="proposal-actions"><button onClick={() => setWorld(w => respondToDiplomaticProposal(w, proposal.id, true))}>Accept</button><button onClick={() => setWorld(w => respondToDiplomaticProposal(w, proposal.id, false))}>Reject</button></div>
        </div>)}
      </article>
    </section>
    <footer>BUILD 0.3.0 · SEED {state.seed} · GOODS AND CURRENCY ARE ACCOUNTED SEPARATELY</footer>
  </main>;
}
