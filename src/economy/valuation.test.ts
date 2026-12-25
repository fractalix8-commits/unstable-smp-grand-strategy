import { describe, expect, it } from 'vitest';
import { createBaseMarket, getItemDefinition, validateItemCatalog } from './catalog';
import { calculateNetWorthTP, valueCurrency, valueGoods } from './valuation';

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
    expect(calculateNetWorthTP({ diamond: 1 }, { diamond: 2, coal: 5 }, market)).toBe(305);
  });

  it('rejects non-currency items in the currency purse', () => {
    expect(() => valueCurrency({ iron_ingot: 2 } as never)).toThrow('not a currency denomination');
  });
});
