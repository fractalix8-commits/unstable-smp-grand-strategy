import { useMemo, useState } from 'react';
import { ITEM_CATALOG } from '../economy/catalog';
import { calculateNetWorthTP, valueCurrency, valueGoods } from '../economy/valuation';
import { createInitialState } from '../engine/initialState';
import { getItemPriceChange, getPublicTrustLabel, getStabilityLabel, reduceGame } from '../engine/reducer';
import { getDisclosedLore } from '../lore/records';

export default function App() {
  const [state, setState] = useState(() => createInitialState());
  const lore = useMemo(() => getDisclosedLore(1), []);
  const trustLabel = getPublicTrustLabel(state.publicTrust);
  const trustPosition = `${(state.publicTrust + 100) / 2}%`;
  const currencyTP = valueCurrency(state.currencyPurse);
  const goodsTP = valueGoods(state.goodsInventory, state.itemMarketPrices);
  const netWorthTP = calculateNetWorthTP(state.goodsInventory, state.currencyPurse, state.itemMarketPrices);

  return <main className="shell">
    <header className="topbar"><div><div className="eyebrow">ALTERNATE HISTORY SIMULATOR</div><h1>UNSTABLE <span>UNIVERSE</span></h1></div><div className="status"><i/> LOCAL PROTOTYPE</div></header>
    <section className="hero"><div className="eyebrow">CAMPAIGN 001 · EXPLOIT ARC</div><h2>A world on the edge<br/>of a different future.</h2><p>Begin at the opening of the story. Your decisions will create a separate timeline; canonical history remains untouched.</p><div className="actions"><button className="primary" onClick={() => setState(s => reduceGame(s, {type:'ADVANCE_TICK'}))}>Advance day <span>→</span></button><button onClick={() => setState(createInitialState())}>Restart save</button></div></section>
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
    </section>
    <footer>BUILD 0.3.0 · SEED {state.seed} · GOODS AND CURRENCY ARE ACCOUNTED SEPARATELY</footer>
  </main>;
}
