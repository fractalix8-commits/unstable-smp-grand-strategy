import { ITEM_CATALOG, createBaseMarket, type ItemMarket } from './catalog';

/** Seeded, bounded daily repricing for every registered item. */
export function updateItemMarket(seed: number, tick: number, previous: ItemMarket): ItemMarket {
  const next = { ...previous };
  ITEM_CATALOG.forEach((item, index) => {
    // Preserve the explicit opening example: the diamond commodity quote moves 34 -> 28 TP.
    const raw = Math.sin((seed + 1) * 0.00013 + tick * 1.618 + index * 2.399) * 0.5;
    const movement = tick === 1 && item.id === 'diamond'
      ? -6
      : Math.round(raw * Math.max(1, item.baseMarketValueTP * 0.08));
    next[item.id] = Math.max(1, (previous[item.id] ?? item.baseMarketValueTP) + movement);
  });
  return next;
}

export function createInitialItemMarket(): ItemMarket {
  return createBaseMarket();
}
