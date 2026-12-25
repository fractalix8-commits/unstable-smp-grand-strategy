import { describe, expect, it } from 'vitest';
import { createBaseMarket } from './catalog';
import { executeTrade } from './trade';
import { valueCurrency, valueGoods } from './valuation';

describe('item trading', () => {
  it('transfers goods and TP without creating or destroying value', () => {
    const market = createBaseMarket();
    market.diamond = 28;
    const buyer = { goods: {}, currency: { diamond: 1, coal: 0 } };
    const seller = { goods: { diamond: 2 }, currency: { diamond: 0, coal: 0 } };
    const before = valueGoods(buyer.goods, market) + valueGoods(seller.goods, market)
      + valueCurrency(buyer.currency) + valueCurrency(seller.currency);
    const result = executeTrade(buyer, seller, { itemId: 'diamond', quantity: 1 }, market);
    const after = valueGoods(result.buyer.goods, market) + valueGoods(result.seller.goods, market)
      + valueCurrency(result.buyer.currency) + valueCurrency(result.seller.currency);
    expect(result.totalTP).toBe(28);
    expect(result.buyer.goods.diamond).toBe(1);
    expect(result.seller.goods.diamond).toBe(1);
    expect(valueCurrency(result.buyer.currency)).toBe(72);
    expect(valueCurrency(result.seller.currency)).toBe(28);
    expect(after).toBe(before);
  });

  it('rejects trades with insufficient currency or stock', () => {
    const market = createBaseMarket();
    expect(() => executeTrade(
      { goods: {}, currency: { coal: 1 } },
      { goods: { elytra: 1 }, currency: {} },
      { itemId: 'elytra', quantity: 1 },
      market
    )).toThrow('Insufficient currency');
    expect(() => executeTrade(
      { goods: {}, currency: { diamond: 2 } },
      { goods: {}, currency: {} },
      { itemId: 'elytra', quantity: 1 },
      market
    )).toThrow('Seller has insufficient goods');
  });
});
