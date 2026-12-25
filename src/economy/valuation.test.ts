import { describe, expect, it } from 'vitest';
import { createBaseMarket, getItemDefinition, ITEM_CATALOG, validateItemCatalog } from './catalog';
import { calculateNetWorthTP, transferCurrency, valueCurrency, valueGoods } from './valuation';
import { updateItemMarket } from './market';

describe('universal item economy', () => {
  it('requires every catalogued item to have a valid market value', () => {
    expect(() => validateItemCatalog()).not.toThrow();
    expect(getItemDefinition('elytra').baseMarketValueTP).toBeGreaterThan(0);
  });

  it('values goods using the current fluctuating market quote', () => {
    const market = createBaseMarket();
    market.diamond = 28;
    expect(valueGoods({ diamond: 2, coal: 10 }, market)).toBe(66);
  });

  it('values currency by fixed denomination, not commodity market price', () => {
    const market = createBaseMarket();
    market.diamond = 28;
    expect(valueCurrency({ diamond: 2, coal: 5 })).toBe(205);
    expect(calculateNetWorthTP({ diamond: 1 }, { diamond: 2, coal: 5 }, market)).toBe(233);
  });

  it('rejects negative or fractional inventory quantities', () => {
    const market = createBaseMarket();
    expect(() => valueGoods({ iron_ingot: -1 }, market)).toThrow('Invalid goods quantity');
    expect(() => valueCurrency({ coal: 1.5 })).toThrow('Invalid currency quantity');
  });

  it('rejects non-currency items in the currency purse', () => {
    expect(() => valueCurrency({ iron_ingot: 2 } as never)).toThrow('not a currency denomination');
  });

  it('makes exact change while preserving fixed currency purchasing power', () => {
    const result = transferCurrency({ diamond: 2, coal: 5 }, 50);
    expect(result.remainingBalanceTP).toBe(155);
    expect(result.purse).toEqual({ diamond: 1, coal: 55 });
  });

  it('reprices the full registered catalog deterministically', () => {
    const start = createBaseMarket();
    const a = updateItemMarket(42, 1, start);
    const b = updateItemMarket(42, 1, start);
    expect(a).toEqual(b);
    expect(Object.keys(a)).toHaveLength(ITEM_CATALOG.length);
  });
});
